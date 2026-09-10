import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Set high limits for file transfers (base64 documents)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy initializer for Gemini client to prevent crashing if the key is missing on startup
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Clean and extract human-readable error messages from Gemini SDK or HTTP errors
function formatGeminiError(error: any): string {
  if (!error) return "Unknown AI error occurred.";
  let raw = "";
  if (typeof error === "string") {
    raw = error;
  } else if (error.message) {
    raw = error.message;
  } else {
    try {
      raw = JSON.stringify(error);
    } catch {
      raw = String(error);
    }
  }

  // Try parsing full JSON error payloads
  try {
    const parsed = JSON.parse(raw);
    if (parsed.error?.message) return parsed.error.message;
    if (parsed.message) return parsed.message;
  } catch {}

  // Try extracting regex substring if wrapped in text
  const jsonMatch = raw.match(/\{[\s\S]*"message"[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.error?.message) return parsed.error.message;
      if (parsed.message) return parsed.message;
    } catch {}
  }

  return raw;
}

// Check if error is due to high demand, rate limiting, or transient service unavailability
function isDemandSpikeOrRetryable(error: any): boolean {
  const status = error?.status || error?.code || error?.error?.code || error?.error?.status;
  if (status === 503 || status === "UNAVAILABLE" || status === 429 || status === "RESOURCE_EXHAUSTED") {
    return true;
  }
  const formatted = formatGeminiError(error).toLowerCase();
  const raw = String(error?.message || "").toLowerCase();
  const text = `${formatted} ${raw}`;
  return (
    text.includes("503") ||
    text.includes("high demand") ||
    text.includes("unavailable") ||
    text.includes("overloaded") ||
    text.includes("resource_exhausted") ||
    text.includes("quota") ||
    text.includes("rate limit") ||
    text.includes("spikes in demand") ||
    text.includes("try again later")
  );
}

// Resilient Gemini generateContent with automatic model fallback and jittered retries
async function generateContentWithSmartFallback(
  ai: GoogleGenAI,
  parts: any[],
  preferredModel?: string
): Promise<{ text: string; modelUsed: string }> {
  // Pool of supported flash models per Gemini API guidelines
  const candidateModels: string[] = [];
  if (preferredModel && preferredModel.trim() && preferredModel !== "auto") {
    candidateModels.push(preferredModel.trim());
  }
  const fallbacks = ["gemini-3.8-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
  for (const m of fallbacks) {
    if (!candidateModels.includes(m)) {
      candidateModels.push(m);
    }
  }

  let lastError: any = null;

  for (const model of candidateModels) {
    // Attempt twice per model before failing over to the next candidate
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        console.log(`[Gemini] Calling ${model} (attempt ${attempt + 1}/2)...`);
        const response = await ai.models.generateContent({
          model,
          contents: parts,
        });

        const text = response.text || "";
        console.log(`[Gemini] Success with model: ${model}`);
        return { text, modelUsed: model };
      } catch (err: any) {
        lastError = err;
        const msg = formatGeminiError(err);
        console.warn(`[Gemini] Model ${model} attempt ${attempt + 1} failed: ${msg}`);

        // If the error is not a transient capacity issue (e.g., bad key, bad request), fail immediately
        if (!isDemandSpikeOrRetryable(err)) {
          throw new Error(msg);
        }

        // Brief delay before second attempt or switching model
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
      }
    }
  }

  const finalMsg = formatGeminiError(lastError);
  throw new Error(`The AI service is currently experiencing temporary high demand (${finalMsg}). Please try again in a few moments.`);
}

// AI-powered file conversion endpoint
app.post(["/api/convert", "/api/convert/ai"], async (req, res) => {
  try {
    const { fileBase64, fileName, mimeType, targetFormat, prompt, customPrompt, model } = req.body;
    const finalPrompt = prompt || customPrompt;

    if (!fileBase64 || !mimeType || !targetFormat) {
      return res.status(400).json({ error: "Missing required parameters: fileBase64, mimeType, or targetFormat." });
    }

    const ai = getGeminiClient();

    // Prepare content parts
    const parts: any[] = [];

    // Check if input is a text-based file or binary (PDF, Image)
    const isTextMime = 
      mimeType.startsWith("text/") || 
      mimeType === "application/json" || 
      mimeType === "application/xml" || 
      mimeType === "application/javascript" ||
      mimeType.includes("yaml") ||
      mimeType.includes("csv") ||
      fileName?.endsWith(".txt") ||
      fileName?.endsWith(".md") ||
      fileName?.endsWith(".csv") ||
      fileName?.endsWith(".json") ||
      fileName?.endsWith(".xml");

    if (isTextMime) {
      // Decode base64 to plain text for direct processing
      const textContent = Buffer.from(fileBase64, "base64").toString("utf-8");
      parts.push({
        text: `Here is the source document content (File Name: ${fileName}):\n\n${textContent}\n\n`
      });
    } else {
      // Pass as binary inlineData (works natively for images and PDFs in Gemini Flash)
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: fileBase64,
        },
      });
    }

    // Set up conversion instructions
    let instruction = `You are an expert document and file conversion system.
Your goal is to parse and convert the provided document into the "${targetFormat}" format.

Requirements:
1. Output ONLY the converted file content.
2. DO NOT wrap the output in markdown code blocks like \`\`\`csv or \`\`\`json or \`\`\`xml, unless the requested targetFormat is markdown (md) itself. Give me the raw content suitable for saving directly into a file.
3. Keep the file structurally sound, matching the visual layouts or data relationships of the source.
4. Do not include any chat commentary, conversational padding, explanations, or greeting messages.`;

    if (finalPrompt && finalPrompt.trim().length > 0) {
      instruction += `\n\nAdditional Custom Instruction: Follow this instruction carefully while converting: "${finalPrompt}"`;
    }

    parts.push({ text: instruction });

    const { text: resultText, modelUsed } = await generateContentWithSmartFallback(
      ai,
      parts,
      model
    );

    res.json({
      success: true,
      convertedContent: resultText,
      content: resultText,
      modelUsed,
    });
  } catch (error: any) {
    console.error("Gemini Conversion Error:", error);
    const cleanMsg = formatGeminiError(error);
    const isSpike = isDemandSpikeOrRetryable(error);
    res.status(isSpike ? 503 : 500).json({
      success: false,
      error: cleanMsg,
      isDemandSpike: isSpike,
    });
  }
});

// AI-powered document & file language translation endpoint (e.g., English to Tamil, etc.)
app.post("/api/translate", async (req, res) => {
  try {
    const {
      fileBase64,
      fileName,
      mimeType,
      sourceLanguage = "Auto-detect",
      targetLanguage = "Tamil",
      preserveFormatting = true,
      customNotes,
      model,
      extractedText,
    } = req.body;

    if (!fileBase64 || !targetLanguage) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameters: fileBase64 or targetLanguage.",
      });
    }

    const ai = getGeminiClient();
    const parts: any[] = [];

    if (extractedText && typeof extractedText === "string" && extractedText.trim().length > 0) {
      parts.push({
        text: `Here is the source presentation/document text from file "${fileName || "document"}":\n\n${extractedText}\n\n`,
      });
    } else {
      const isTextMime =
        mimeType?.startsWith("text/") ||
        mimeType === "application/json" ||
        mimeType === "application/xml" ||
        mimeType === "application/javascript" ||
        mimeType?.includes("yaml") ||
        mimeType?.includes("csv") ||
        fileName?.endsWith(".txt") ||
        fileName?.endsWith(".md") ||
        fileName?.endsWith(".csv") ||
        fileName?.endsWith(".json") ||
        fileName?.endsWith(".xml") ||
        fileName?.endsWith(".yaml") ||
        fileName?.endsWith(".yml") ||
        fileName?.endsWith(".html") ||
        fileName?.endsWith(".srt") ||
        fileName?.endsWith(".vtt");

      if (isTextMime) {
        const textContent = Buffer.from(fileBase64, "base64").toString("utf-8");
        parts.push({
          text: `Here is the source document content from file "${fileName || "document"}":\n\n${textContent}\n\n`,
        });
      } else {
        parts.push({
          inlineData: {
            mimeType: mimeType || "application/pdf",
            data: fileBase64,
          },
        });
      }
    }

    let instruction = `You are a professional multilingual document and technical translator.
Translate the document content from ${sourceLanguage === "Auto-detect" ? "the automatically detected source language" : sourceLanguage} into ${targetLanguage}.

Strict Requirements:
1. Translate accurately and fluently into ${targetLanguage}, preserving cultural clarity, formal tone, and context.
2. File Structure & Syntax Preservation:
   - If the file is a presentation (.pptx) or contains slides (e.g. "=== Slide 1: [Title] ===" or "## Slide 1"):
     Maintain the slide headers and slide separation clearly (e.g. "=== Slide 1: [Translated Title] ==="). Translate all slide titles, bullet points, paragraphs, and speaker notes accurately into ${targetLanguage}.
   - If the file is JSON: Translate only string values intended for human reading. Preserve all object keys, numbers, booleans, and valid JSON structure.
   - If the file is CSV or TSV: Translate cell contents while maintaining all column commas/delimiters, headers, and rows.
   - If the file is HTML or XML: Translate inner text and title/alt attributes. Retain all tag names, attributes, and element markup.
   - If the file is Markdown: Retain all markdown formatting (#, *, -, [], (), code blocks, tables) translating only the prose text.
   - If the file is Subtitles (.srt/.vtt): Preserve timecode lines (e.g. 00:01:20,000 --> 00:01:23,000) and numbering. Translate only the dialog.
3. Output format:
   - Output ONLY the raw translated document content ready to be saved directly into a file.
   - DO NOT wrap the output in markdown backticks (\`\`\`...) unless the original file format was Markdown (.md).
   - DO NOT include greetings, conversational padding, or translation commentary.`;

    if (customNotes && customNotes.trim().length > 0) {
      instruction += `\n\nAdditional user instruction: "${customNotes.trim()}"`;
    }

    parts.push({ text: instruction });

    const { text: translatedContent, modelUsed } = await generateContentWithSmartFallback(
      ai,
      parts,
      model
    );

    res.json({
      success: true,
      translatedContent,
      targetLanguage,
      fileName,
      modelUsed,
    });
  } catch (error: any) {
    console.error("Gemini Translation Error:", error);
    const cleanMsg = formatGeminiError(error);
    const isSpike = isDemandSpikeOrRetryable(error);
    res.status(isSpike ? 503 : 500).json({
      success: false,
      error: cleanMsg,
      isDemandSpike: isSpike,
    });
  }
});

// Support standard Vite client integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
