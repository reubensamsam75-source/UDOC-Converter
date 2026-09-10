import JSZip from "jszip";

export interface ParsedSlide {
  slideNumber: number;
  title: string;
  bullets: string[];
  paragraphs: string[];
  notes?: string;
  fullText: string;
}

export interface ParsedPresentation {
  fileName: string;
  slidesCount: number;
  slides: ParsedSlide[];
  plainText: string;
  markdown: string;
}

/**
 * Clean and decode XML entities
 */
function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

/**
 * Extract text and structure from a PowerPoint (.pptx) file using JSZip
 */
export async function extractPptxContent(
  base64Data: string,
  fileName: string = "presentation.pptx"
): Promise<ParsedPresentation> {
  const cleanBase64 = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;
  const zip = new JSZip();

  try {
    await zip.loadAsync(cleanBase64, { base64: true });
  } catch (err) {
    throw new Error(`Failed to parse PowerPoint archive: ${err instanceof Error ? err.message : String(err)}`);
  }

  // Find all slide XML files
  const slideFileNames = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)![0], 10);
      const numB = parseInt(b.match(/\d+/)![0], 10);
      return numA - numB;
    });

  if (slideFileNames.length === 0) {
    // Check if there are any xml files in ppt/
    const anySlide = Object.keys(zip.files).filter((n) => n.includes("slide") && n.endsWith(".xml"));
    if (anySlide.length > 0) {
      slideFileNames.push(...anySlide.sort());
    }
  }

  const slides: ParsedSlide[] = [];

  for (let i = 0; i < slideFileNames.length; i++) {
    const slidePath = slideFileNames[i];
    const slideFile = zip.file(slidePath);
    if (!slideFile) continue;

    const xmlText = await slideFile.async("string");

    // Extract all paragraphs (<a:p> ... </a:p>)
    const paragraphMatches = xmlText.match(/<a:p[\s>][\s\S]*?<\/a:p>/gi) || [];
    const extractedParagraphs: string[] = [];

    for (const pXml of paragraphMatches) {
      // Find all text tags (<a:t> ... </a:t>) inside this paragraph
      const tMatches = pXml.match(/<a:t[\s>][\s\S]*?<\/a:t>/gi) || [];
      const lineText = tMatches
        .map((tXml) => {
          const stripped = tXml.replace(/<[^>]+>/g, "");
          return decodeXmlEntities(stripped);
        })
        .join("")
        .trim();

      if (lineText.length > 0) {
        extractedParagraphs.push(lineText);
      }
    }

    // Attempt to extract speaker notes for this slide (if exists)
    let notes = "";
    const slideNum = i + 1;
    const notesFile = zip.file(`ppt/notesSlides/notesSlide${slideNum}.xml`);
    if (notesFile) {
      const notesXml = await notesFile.async("string");
      const noteParas = notesXml.match(/<a:p[\s>][\s\S]*?<\/a:p>/gi) || [];
      const noteLines: string[] = [];
      for (const np of noteParas) {
        const nt = (np.match(/<a:t[\s>][\s\S]*?<\/a:t>/gi) || [])
          .map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, "")))
          .join("")
          .trim();
        // Skip default slide number placeholders in notes
        if (nt.length > 0 && !nt.match(/^\d+$/)) {
          noteLines.push(nt);
        }
      }
      notes = noteLines.join(" ");
    }

    const title = extractedParagraphs.length > 0 ? extractedParagraphs[0] : `Slide ${slideNum}`;
    const bullets = extractedParagraphs.length > 1 ? extractedParagraphs.slice(1) : [];

    slides.push({
      slideNumber: slideNum,
      title,
      bullets,
      paragraphs: extractedParagraphs,
      notes: notes || undefined,
      fullText: extractedParagraphs.join("\n"),
    });
  }

  // If no slides found through regex, try generic text extraction
  if (slides.length === 0) {
    slides.push({
      slideNumber: 1,
      title: "Slide 1",
      bullets: [],
      paragraphs: ["(No text elements identified in presentation slides)"],
      fullText: "No slide text found.",
    });
  }

  // Build clean Plain Text and Markdown representations
  const plainTextParts: string[] = [];
  const markdownParts: string[] = [];

  for (const s of slides) {
    plainTextParts.push(`=== Slide ${s.slideNumber}: ${s.title} ===`);
    if (s.bullets.length > 0) {
      for (const b of s.bullets) {
        plainTextParts.push(`• ${b}`);
      }
    } else if (s.paragraphs.length > 1) {
      for (const p of s.paragraphs.slice(1)) {
        plainTextParts.push(p);
      }
    }
    if (s.notes) {
      plainTextParts.push(`[Speaker Notes: ${s.notes}]`);
    }
    plainTextParts.push(""); // empty line between slides

    markdownParts.push(`## Slide ${s.slideNumber}: ${s.title}`);
    if (s.bullets.length > 0) {
      for (const b of s.bullets) {
        markdownParts.push(`- ${b}`);
      }
    } else if (s.paragraphs.length > 1) {
      for (const p of s.paragraphs.slice(1)) {
        markdownParts.push(p);
      }
    }
    if (s.notes) {
      markdownParts.push(`\n> **Speaker Notes**: ${s.notes}`);
    }
    markdownParts.push("");
  }

  return {
    fileName,
    slidesCount: slides.length,
    slides,
    plainText: plainTextParts.join("\n").trim(),
    markdown: markdownParts.join("\n").trim(),
  };
}

/**
 * Extract text from Word (.docx) file
 */
export async function extractDocxContent(base64Data: string): Promise<string> {
  const cleanBase64 = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;
  const zip = new JSZip();

  try {
    await zip.loadAsync(cleanBase64, { base64: true });
  } catch (err) {
    throw new Error(`Failed to parse Word archive: ${err instanceof Error ? err.message : String(err)}`);
  }

  const docFile = zip.file("word/document.xml");
  if (!docFile) {
    throw new Error("Invalid .docx file: word/document.xml not found.");
  }

  const xmlText = await docFile.async("string");
  const paragraphMatches = xmlText.match(/<w:p[\s>][\s\S]*?<\/w:p>/gi) || [];
  const lines: string[] = [];

  for (const pXml of paragraphMatches) {
    const tMatches = pXml.match(/<w:t[\s>][\s\S]*?<\/w:t>/gi) || [];
    const line = tMatches
      .map((tXml) => decodeXmlEntities(tXml.replace(/<[^>]+>/g, "")))
      .join("")
      .trim();

    if (line.length > 0) {
      lines.push(line);
    }
  }

  return lines.join("\n\n");
}

/**
 * Parse translated presentation text back into structured slides
 */
export function parseTranslatedSlides(text: string): ParsedSlide[] {
  if (!text || !text.trim()) return [];

  // Match slide headers like:
  // === Slide 1: Title === or --- Slide 1: Title --- or ## Slide 1: Title or Slide 1: Title
  const slideRegex = /(?:^|\n)(?:={2,}\s*Slide\s*(\d+)[:\s-]*([^\n=]*)\s*={0,}|-{2,}\s*Slide\s*(\d+)[:\s-]*([^\n-]*)\s*-{0,}|#{1,3}\s*Slide\s*(\d+)[:\s-]*([^\n#]*)|(?:Slide|தாள்|ஸ்லைடு)\s*(\d+)[:\s-]*([^\n]*))/gi;

  const slides: ParsedSlide[] = [];
  const indices: { slideNumber: number; title: string; index: number }[] = [];

  let match: RegExpExecArray | null;
  while ((match = slideRegex.exec(text)) !== null) {
    const num = parseInt(match[1] || match[3] || match[5] || match[7] || "1", 10);
    const rawTitle = (match[2] || match[4] || match[6] || match[8] || "").trim();
    indices.push({
      slideNumber: num,
      title: rawTitle || `Slide ${num}`,
      index: match.index + match[0].length,
    });
  }

  if (indices.length > 0) {
    for (let i = 0; i < indices.length; i++) {
      const current = indices[i];
      const nextIndex = i + 1 < indices.length ? text.indexOf(indices[i + 1].title, current.index) - 10 : text.length;
      const sliceEnd = i + 1 < indices.length ? indices[i + 1].index - 20 : text.length;
      const content = text.slice(current.index, sliceEnd > current.index ? sliceEnd : text.length).trim();

      const lines = content
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith("===") && !l.startsWith("---"));

      const bullets = lines
        .map((l) => l.replace(/^[-•*–—]\s*/, ""))
        .filter((l) => l.length > 0);

      slides.push({
        slideNumber: current.slideNumber,
        title: current.title,
        bullets,
        paragraphs: lines,
        fullText: content,
      });
    }
  } else {
    // Fallback: split by double newlines into logical slide blocks
    const chunks = text.split(/\n{2,}/).map((c) => c.trim()).filter((c) => c.length > 0);
    chunks.forEach((chunk, idx) => {
      const lines = chunk.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
      const title = lines[0] ? lines[0].replace(/^[-#*•\s]+/, "") : `Slide ${idx + 1}`;
      const bullets = lines.slice(1).map((l) => l.replace(/^[-#*•\s]+/, ""));
      slides.push({
        slideNumber: idx + 1,
        title,
        bullets,
        paragraphs: lines,
        fullText: chunk,
      });
    });
  }

  return slides;
}

/**
 * Generate a standalone interactive HTML slide deck
 */
export function generateHtmlSlideDeck(slides: ParsedSlide[], presentationTitle: string = "Presentation"): string {
  const safeTitle = presentationTitle.replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const slidesJson = JSON.stringify(
    slides.map((s) => ({
      slideNumber: s.slideNumber,
      title: s.title,
      bullets: s.bullets,
      notes: s.notes || "",
    }))
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .deck-container {
      width: 100%;
      max-width: 960px;
      aspect-ratio: 16 / 9;
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border: 1px solid #334155;
      border-radius: 20px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      display: flex;
      flex-direction: column;
      padding: 48px;
      position: relative;
      overflow: hidden;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 12px;
      background: rgba(14, 165, 233, 0.15);
      border: 1px solid rgba(14, 165, 233, 0.3);
      color: #38bdf8;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.5px;
      margin-bottom: 24px;
      width: fit-content;
    }
    .slide-title {
      font-size: 36px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.25;
      margin-bottom: 32px;
      border-bottom: 2px solid #334155;
      padding-bottom: 16px;
    }
    .slide-bullets {
      list-style-type: none;
      display: flex;
      flex-direction: column;
      gap: 18px;
      flex: 1;
      overflow-y: auto;
    }
    .slide-bullets li {
      font-size: 20px;
      line-height: 1.5;
      color: #cbd5e1;
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .slide-bullets li::before {
      content: "•";
      color: #0ea5e9;
      font-size: 28px;
      line-height: 1;
      margin-top: -2px;
    }
    .notes-box {
      margin-top: 16px;
      padding: 12px 16px;
      background: rgba(30, 41, 59, 0.7);
      border-left: 3px solid #0ea5e9;
      border-radius: 8px;
      font-size: 14px;
      color: #94a3b8;
    }
    .controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      max-width: 960px;
      margin-top: 16px;
      padding: 0 8px;
    }
    .btn {
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid #475569;
      padding: 10px 20px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .btn:hover { background: #334155; border-color: #64748b; }
    .btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .btn-primary { background: #0284c7; border-color: #0284c7; }
    .btn-primary:hover { background: #0369a1; }
    .counter {
      font-size: 14px;
      font-weight: 600;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="deck-container" id="slideCard">
    <div class="badge" id="slideBadge">Slide 1 of ${slides.length}</div>
    <h1 class="slide-title" id="slideTitle">Loading...</h1>
    <ul class="slide-bullets" id="slideBullets"></ul>
    <div class="notes-box" id="slideNotes" style="display: none;"></div>
  </div>

  <div class="controls">
    <button class="btn" id="prevBtn" onclick="prevSlide()">◀ Previous</button>
    <div class="counter" id="slideCounter">1 / ${slides.length}</div>
    <button class="btn btn-primary" id="nextBtn" onclick="nextSlide()">Next ▶</button>
  </div>

  <script>
    const slides = ${slidesJson};
    let currentIdx = 0;

    function renderSlide() {
      if (!slides || slides.length === 0) return;
      const s = slides[currentIdx];
      document.getElementById('slideBadge').innerText = 'Slide ' + (currentIdx + 1) + ' of ' + slides.length;
      document.getElementById('slideTitle').innerText = s.title || 'Slide ' + (currentIdx + 1);
      
      const bulletsEl = document.getElementById('slideBullets');
      bulletsEl.innerHTML = '';
      if (s.bullets && s.bullets.length > 0) {
        s.bullets.forEach(b => {
          const li = document.createElement('li');
          li.innerText = b;
          bulletsEl.appendChild(li);
        });
      } else {
        const li = document.createElement('li');
        li.innerText = '(Slide title page)';
        bulletsEl.appendChild(li);
      }

      const notesEl = document.getElementById('slideNotes');
      if (s.notes && s.notes.trim()) {
        notesEl.style.display = 'block';
        notesEl.innerText = 'Notes: ' + s.notes;
      } else {
        notesEl.style.display = 'none';
      }

      document.getElementById('slideCounter').innerText = (currentIdx + 1) + ' / ' + slides.length;
      document.getElementById('prevBtn').disabled = currentIdx === 0;
      document.getElementById('nextBtn').disabled = currentIdx === slides.length - 1;
    }

    function nextSlide() {
      if (currentIdx < slides.length - 1) {
        currentIdx++;
        renderSlide();
      }
    }

    function prevSlide() {
      if (currentIdx > 0) {
        currentIdx--;
        renderSlide();
      }
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    });

    renderSlide();
  </script>
</body>
</html>`;
}
