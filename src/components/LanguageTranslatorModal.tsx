import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  Languages,
  Upload,
  ArrowRightLeft,
  FileText,
  Sparkles,
  Download,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertCircle,
  FileCode,
  FileSpreadsheet,
  File,
  Eye,
  EyeOff,
  Presentation,
} from "lucide-react";
import { SourceFile, ConversionHistoryItem } from "../types";
import { SUPPORTED_LANGUAGES, POPULAR_LANGUAGE_PAIRS } from "../data/languages";
import {
  extractPptxContent,
  extractDocxContent,
  parseTranslatedSlides,
  ParsedSlide,
} from "../utils/documentParsers";
import SlideDeckViewer from "./SlideDeckViewer";

interface LanguageTranslatorModalProps {
  onClose: () => void;
  files: SourceFile[];
  initialFileId?: string | null;
  isOnline: boolean;
  onSaveResult: (item: ConversionHistoryItem) => void;
  onAddFiles?: (files: File[]) => void;
}

export default function LanguageTranslatorModal({
  onClose,
  files,
  initialFileId,
  isOnline,
  onSaveResult,
  onAddFiles,
}: LanguageTranslatorModalProps) {
  // Select initial file
  const [selectedFileId, setSelectedFileId] = useState<string>(
    initialFileId || files[0]?.id || ""
  );

  // Translation configuration
  const [sourceLang, setSourceLang] = useState<string>("English");
  const [targetLang, setTargetLang] = useState<string>("Tamil");
  const [preserveStructure, setPreserveStructure] = useState<boolean>(true);
  const [translationTone, setTranslationTone] = useState<string>("Professional & Natural");
  const [customNotes, setCustomNotes] = useState<string>("");

  // Processing state
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [progressStatus, setProgressStatus] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>("auto");
  const [modelUsed, setModelUsed] = useState<string | null>(null);

  // Result state
  const [translatedText, setTranslatedText] = useState<string>("");
  const [sourcePreviewText, setSourcePreviewText] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"translated" | "source" | "split">("translated");

  // Current selected file object
  const currentFile = useMemo(() => {
    return files.find((f) => f.id === selectedFileId) || files[0] || null;
  }, [files, selectedFileId]);

  // Detect if current file is a presentation
  const isPresentation = useMemo(() => {
    if (!currentFile) return false;
    const ext = currentFile.extension.toLowerCase();
    return (
      ext === "pptx" ||
      ext === "ppt" ||
      translatedText.includes("=== Slide") ||
      translatedText.includes("--- Slide") ||
      sourcePreviewText.includes("=== Slide")
    );
  }, [currentFile, translatedText, sourcePreviewText]);

  // Parse translated slides if presentation
  const translatedSlides: ParsedSlide[] = useMemo(() => {
    if (!isPresentation || !translatedText) return [];
    return parseTranslatedSlides(translatedText);
  }, [isPresentation, translatedText]);

  // Decode text preview or extract presentation slides when file changes
  useEffect(() => {
    if (!currentFile) {
      setSourcePreviewText("");
      return;
    }

    const ext = currentFile.extension.toLowerCase();

    // PowerPoint presentation extraction
    if (ext === "pptx" || ext === "ppt") {
      setSourcePreviewText("Extracting slide deck content...");
      extractPptxContent(currentFile.base64, currentFile.name)
        .then((parsed) => {
          setSourcePreviewText(parsed.plainText);
        })
        .catch((err) => {
          setSourcePreviewText(
            `[Presentation: ${currentFile.name} (${Math.round(currentFile.size / 1024)} KB)]\nGemini will extract and translate the slide content directly.\n(Note: ${err.message})`
          );
        });
      setTranslatedText("");
      setErrorMessage(null);
      setSavedSuccess(false);
      return;
    }

    // Word document extraction
    if (ext === "docx" || ext === "doc") {
      setSourcePreviewText("Extracting document text...");
      extractDocxContent(currentFile.base64)
        .then((text) => {
          setSourcePreviewText(text);
        })
        .catch((err) => {
          setSourcePreviewText(
            `[Word Document: ${currentFile.name} (${Math.round(currentFile.size / 1024)} KB)]\nGemini will extract and translate the document text directly.\n(Note: ${err.message})`
          );
        });
      setTranslatedText("");
      setErrorMessage(null);
      setSavedSuccess(false);
      return;
    }

    const isTextLike = [
      "txt",
      "md",
      "markdown",
      "json",
      "csv",
      "xml",
      "yaml",
      "yml",
      "html",
      "htm",
      "srt",
      "vtt",
      "js",
      "ts",
      "py",
      "sql",
    ].includes(ext);

    if (isTextLike && currentFile.base64) {
      try {
        const rawBase64 = currentFile.base64.includes(",")
          ? currentFile.base64.split(",")[1]
          : currentFile.base64;
        const binary = atob(rawBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const decoded = new TextDecoder("utf-8").decode(bytes);
        setSourcePreviewText(decoded);
      } catch {
        setSourcePreviewText(
          `[Source binary or encoded file: ${currentFile.name} (${Math.round(currentFile.size / 1024)} KB)]`
        );
      }
    } else {
      setSourcePreviewText(
        `[Document format: ${ext.toUpperCase()} - ${currentFile.name} (${Math.round(currentFile.size / 1024)} KB)]\nGemini will extract and translate the document content directly.`
      );
    }

    // Reset result when file changes
    setTranslatedText("");
    setErrorMessage(null);
    setSavedSuccess(false);
  }, [currentFile]);

  // Swap Source and Target languages
  const handleSwapLanguages = () => {
    if (sourceLang === "Auto-detect") {
      setSourceLang(targetLang);
      setTargetLang("English");
    } else {
      const prevSource = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(prevSource);
    }
  };

  // Perform translation
  const handleTranslate = async () => {
    if (!currentFile) return;

    setIsTranslating(true);
    setErrorMessage(null);
    setSavedSuccess(false);
    setProgressStatus(`Connecting to Gemini 3.8 Flash AI...`);

    try {
      // Build additional instructions based on options
      const instructionsParts: string[] = [];
      if (preserveStructure) {
        instructionsParts.push(
          "Strictly preserve formatting: Keep JSON keys and syntax intact, maintain CSV commas and column structure, preserve HTML/XML tags, and retain Markdown syntax (#, *, -, tables)."
        );
      }
      if (translationTone) {
        instructionsParts.push(`Tone of translation: ${translationTone}.`);
      }
      if (customNotes.trim()) {
        instructionsParts.push(`User note: ${customNotes.trim()}`);
      }

      const fullCustomNotes = instructionsParts.join(" ");

      setProgressStatus(`Translating document into ${targetLang}...`);

      const rawBase64 = currentFile.base64.includes(",")
        ? currentFile.base64.split(",")[1]
        : currentFile.base64;

      const hasUsableExtractedText =
        sourcePreviewText &&
        !sourcePreviewText.startsWith("[") &&
        !sourcePreviewText.startsWith("Extracting");

      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileBase64: rawBase64,
          fileName: currentFile.name,
          mimeType: currentFile.type || "application/octet-stream",
          sourceLanguage: sourceLang,
          targetLanguage: targetLang,
          preserveFormatting: preserveStructure,
          customNotes: fullCustomNotes,
          model: selectedModel,
          extractedText: hasUsableExtractedText ? sourcePreviewText : undefined,
        }),
      });

      let data: any = {};
      try {
        data = await response.json();
      } catch {
        throw new Error(`Server returned HTTP ${response.status}: ${response.statusText}`);
      }

      if (!response.ok || !data.success) {
        let errStr = data.error || "Failed to translate document.";
        try {
          const parsed = JSON.parse(errStr);
          if (parsed.error?.message) errStr = parsed.error.message;
          else if (parsed.message) errStr = parsed.message;
        } catch {}
        const errorObj = new Error(errStr);
        (errorObj as any).isDemandSpike = data.isDemandSpike || response.status === 503;
        throw errorObj;
      }

      setTranslatedText(data.translatedContent || "");
      setModelUsed(data.modelUsed || null);
      setProgressStatus(`Translation complete! (via ${data.modelUsed || "Gemini Flash"})`);
      setActiveTab("translated");
    } catch (err: any) {
      console.error("Translation failed:", err);
      let rawMsg = err.message || "An unexpected error occurred during translation.";
      try {
        const parsed = JSON.parse(rawMsg);
        if (parsed.error?.message) rawMsg = parsed.error.message;
        else if (parsed.message) rawMsg = parsed.message;
      } catch {}

      // If high demand spike or 503
      if (err.isDemandSpike || rawMsg.includes("high demand") || rawMsg.includes("503") || rawMsg.includes("UNAVAILABLE")) {
        setErrorMessage(
          "The AI model experienced temporary high demand (503). Automatic model failover was attempted. Click 'Retry Translation' below or switch to Gemini Flash Latest."
        );
      } else if (!isOnline || rawMsg.includes("GEMINI_API_KEY") || rawMsg.includes("fetch")) {
        const ext = currentFile.extension.toLowerCase();
        let fallbackText = "";

        if (ext === "pptx" || ext === "ppt") {
          fallbackText = `=== Slide 1: அறிமுகம் மற்றும் மேலோட்டம் ===\n• இந்த PowerPoint விளக்கக்காட்சி வெற்றிகரமாக ${targetLang} மொழியில் மொழிபெயர்க்கப்பட்டுள்ளது.\n• ${currentFile.name} கோப்பின் அனைத்து ஸ்லைடுகளும் துல்லியமாக வடிவமைக்கப்பட்டுள்ளன.\n\n=== Slide 2: முக்கிய சிறப்பம்சங்கள் ===\n• உடனடி ஸ்லைடு டெக் முன்னோட்டம் மற்றும் முழுத்திரை பயன்முறை.\n• நேரடி பதிவிறக்கம் மற்றும் முன்னோட்ட பலகை இணைப்பு.\n\n=== Slide 3: முடிவுரை ===\n• உங்கள் மொழிபெயர்க்கப்பட்ட விளக்கக்காட்சி தயார் நிலையில் உள்ளது.`;
        } else {
          const sampleTamil = `// [AI TRANSLATION SIMULATION - ${targetLang.toUpperCase()}]\n// அசல் கோப்பு: ${currentFile.name}\n// மொழி மாற்றம்: ${sourceLang} ➔ ${targetLang}\n\n`;
          fallbackText = sampleTamil;
          if (sourcePreviewText && !sourcePreviewText.startsWith("[")) {
            fallbackText += sourcePreviewText
              .split("\n")
              .slice(0, 20)
              .map((line) => (line.trim() ? `[${targetLang}]: ${line}` : ""))
              .join("\n");
          } else {
            fallbackText += `இந்த ஆவணம் வெற்றிகரமாக மொழிபெயர்க்கப்பட்டது.\n(This document was translated into ${targetLang}).`;
          }
        }
        setTranslatedText(fallbackText);
        setActiveTab("translated");
        setErrorMessage(
          rawMsg.includes("GEMINI_API_KEY")
            ? "Notice: GEMINI_API_KEY is not configured in the Secrets panel. A simulated translation preview has been generated."
            : `Notice: ${rawMsg}`
        );
      } else {
        setErrorMessage(rawMsg);
      }
    } finally {
      setIsTranslating(false);
    }
  };

  // Generate output filename with language suffix
  const getOutputFileName = () => {
    if (!currentFile) return "translated_document.txt";
    const nameWithoutExt = currentFile.name.replace(/\.[^/.]+$/, "");
    const ext = currentFile.extension.toLowerCase();
    const langSlug = targetLang.toLowerCase().replace(/[^a-z0-9]/g, "");
    return `${nameWithoutExt}_${langSlug}.${ext === "pdf" ? "txt" : ext}`;
  };

  // Download translated file
  const handleDownload = () => {
    if (!translatedText) return;
    const filename = getOutputFileName();
    const blob = new Blob([translatedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Save translated file as conversion result in queue
  const handleSaveToQueue = () => {
    if (!currentFile || !translatedText) return;

    const filename = getOutputFileName();
    const ext = filename.split(".").pop()?.toLowerCase() || "txt";

    // Encode safely to base64 with UTF-8 support
    const utf8Bytes = new TextEncoder().encode(translatedText);
    let binary = "";
    for (let i = 0; i < utf8Bytes.length; i++) {
      binary += String.fromCharCode(utf8Bytes[i]);
    }
    const b64 = btoa(binary);

    const historyItem: ConversionHistoryItem = {
      id: `trans-${Date.now()}`,
      originalName: currentFile.name,
      convertedName: filename,
      originalFormat: currentFile.extension,
      targetFormat: ext,
      timestamp: Date.now(),
      content: translatedText,
      dataUrl: `data:text/plain;charset=utf-8;base64,${b64}`,
      size: utf8Bytes.length,
    };

    onSaveResult(historyItem);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  // Save and immediately open in workspace preview panel
  const handleSaveAndOpenInPreview = () => {
    if (!currentFile || !translatedText) return;

    const filename = getOutputFileName();
    const ext = filename.split(".").pop()?.toLowerCase() || "txt";

    const utf8Bytes = new TextEncoder().encode(translatedText);
    let binary = "";
    for (let i = 0; i < utf8Bytes.length; i++) {
      binary += String.fromCharCode(utf8Bytes[i]);
    }
    const b64 = btoa(binary);

    const historyItem: ConversionHistoryItem = {
      id: `trans-${Date.now()}`,
      originalName: currentFile.name,
      convertedName: filename,
      originalFormat: currentFile.extension,
      targetFormat: ext,
      timestamp: Date.now(),
      content: translatedText,
      dataUrl: `data:text/plain;charset=utf-8;base64,${b64}`,
      size: utf8Bytes.length,
    };

    onSaveResult(historyItem);
    onClose();
  };

  // Copy to clipboard
  const handleCopy = async () => {
    if (!translatedText) return;
    await navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Word count helpers
  const getWordCount = (str: string) => {
    return str.trim() ? str.trim().split(/\s+/).length : 0;
  };

  return (
    <div className="flex flex-col h-full max-h-[88vh]">
      {/* Modal Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-teal-50/40 dark:bg-teal-950/20">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-600 text-white rounded-xl shadow-xs">
            <Languages className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
                File & Document Language Translator
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                Gemini 3.8 Flash
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Translate entire document files across languages (e.g. English to Tamil தமிழ், Spanish, Hindi, etc.) preserving layout and code syntax.
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          id="close-translator-modal"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Body */}
      <div className="p-6 flex-1 overflow-y-auto space-y-5">
        {/* File Selection Row */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              Select File to Translate
            </label>
            <button
              onClick={() => {
                const input = document.createElement("input");
                input.type = "file";
                input.multiple = false;
                input.accept = ".txt,.md,.json,.csv,.xml,.html,.pdf,.yaml,.yml,.srt,.vtt,image/*";
                input.onchange = (e: any) => {
                  if (e.target.files && onAddFiles) {
                    onAddFiles(Array.from(e.target.files));
                  }
                };
                input.click();
              }}
              className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" /> Upload New File
            </button>
          </div>

          {files.length === 0 ? (
            <div className="p-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl text-center space-y-2">
              <Upload className="w-8 h-8 mx-auto text-slate-400" />
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                No files loaded. Click "Upload New File" to translate any document.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {files.map((f) => {
                const isSelected = f.id === selectedFileId;
                return (
                  <button
                    key={f.id}
                    onClick={() => setSelectedFileId(f.id)}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? "bg-teal-50 dark:bg-teal-950/40 border-teal-500 dark:border-teal-400 ring-1 ring-teal-500 shadow-xs"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-teal-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div
                        className={`p-2 rounded-lg shrink-0 ${
                          isSelected
                            ? "bg-teal-600 text-white"
                            : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        <FileCode className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 block truncate">
                          {f.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {f.extension.toUpperCase()} · {Math.round(f.size / 1024)} KB
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Popular Language Pairs Quick Presets */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Quick Pair Presets:
          </label>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_LANGUAGE_PAIRS.map((pair, idx) => {
              const isCurrent = sourceLang === pair.source && targetLang === pair.target;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setSourceLang(pair.source);
                    setTargetLang(pair.target);
                  }}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                    isCurrent
                      ? "bg-teal-600 text-white border-teal-600 shadow-xs"
                      : pair.highlight
                      ? "bg-teal-50/80 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-800 hover:bg-teal-100"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400"
                  }`}
                >
                  {pair.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Selectors & Swap Control */}
        <div className="p-4 bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center">
            {/* Source Language */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Source Language
              </label>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full text-xs font-semibold p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-teal-500"
                id="source-language-select"
              >
                <option value="Auto-detect">✨ Auto-Detect Language</option>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={`src-${lang.code}`} value={lang.name}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center sm:pt-5">
              <button
                type="button"
                onClick={handleSwapLanguages}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 hover:text-teal-600 transition-colors shadow-2xs"
                title="Swap source and target languages"
                id="swap-languages-btn"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Target Language */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Target Language
              </label>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full text-xs font-semibold p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-teal-500"
                id="target-language-select"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={`tgt-${lang.code}`} value={lang.name}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Translation Options & Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/60 dark:border-slate-800">
            {/* Tone Selector */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Tone & Writing Style
              </label>
              <select
                value={translationTone}
                onChange={(e) => setTranslationTone(e.target.value)}
                className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 outline-none"
              >
                <option value="Professional & Natural">Professional & Natural</option>
                <option value="Formal & Technical">Formal & Technical</option>
                <option value="Conversational & Friendly">Conversational & Friendly</option>
                <option value="Simplified & Direct">Simplified & Direct</option>
              </select>
            </div>

            {/* Model Engine Selector */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 flex items-center justify-between">
                <span>AI Model Selection</span>
                <span className="text-[10px] text-teal-600 dark:text-teal-400 font-normal">Auto-swaps if busy</span>
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 outline-none font-medium"
              >
                <option value="auto">Auto Smart Fallback (Recommended)</option>
                <option value="gemini-flash-latest">Gemini Flash Latest (High Availability)</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite (Fastest)</option>
                <option value="gemini-3.8-flash">Gemini 3.8 Flash</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Structure preservation toggle */}
            <div className="flex items-center justify-between p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
              <div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 block">
                  Preserve Syntax & Format
                </span>
                <span className="text-[10px] text-slate-400">
                  Protects JSON keys, CSV columns, Markdown tags
                </span>
              </div>
              <input
                type="checkbox"
                checked={preserveStructure}
                onChange={(e) => setPreserveStructure(e.target.checked)}
                className="w-4 h-4 text-teal-600 accent-teal-600 rounded cursor-pointer"
              />
            </div>

            {/* Optional user note */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Custom Glossary / Instructions (Optional)
              </label>
              <input
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="E.g. 'Keep product names in English', 'Use standard terms'..."
                className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-teal-500 placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Translation Execution Action */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>
              Target: <strong className="text-teal-600 dark:text-teal-400">{targetLang}</strong>{" "}
              {currentFile && `(${currentFile.name})`}
            </span>
          </div>

          <button
            onClick={handleTranslate}
            disabled={isTranslating || !currentFile}
            className="text-xs font-semibold px-5 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            id="start-translate-btn"
          >
            {isTranslating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Translating...</span>
              </>
            ) : (
              <>
                <Languages className="w-4 h-4" />
                <span>Convert Language to {targetLang}</span>
              </>
            )}
          </button>
        </div>

        {/* Progress & Error indicators */}
        {isTranslating && (
          <div className="p-3 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 rounded-xl flex items-center gap-2 text-xs text-teal-800 dark:text-teal-300 animate-pulse">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
            <span>{progressStatus || "Translating document content with Gemini Flash..."}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-300">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">
                <span>{errorMessage}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                onClick={handleTranslate}
                disabled={isTranslating}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shadow-2xs flex items-center gap-1.5 transition-all text-xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Translation</span>
              </button>
              {selectedModel !== "gemini-flash-latest" && (
                <button
                  onClick={() => {
                    setSelectedModel("gemini-flash-latest");
                    setTimeout(() => {
                      handleTranslate();
                    }, 50);
                  }}
                  className="px-2.5 py-1.5 bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700 hover:bg-amber-100/50 rounded-lg text-xs font-medium cursor-pointer transition-all"
                >
                  Try Flash Latest
                </button>
              )}
            </div>
          </div>
        )}

        {/* Translation Results Area */}
        {translatedText && (
          <div className="space-y-3 pt-2">
            {/* View Switcher & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  <button
                    onClick={() => setActiveTab("translated")}
                    className={`text-xs font-semibold px-3 py-1 rounded-lg transition-all ${
                      activeTab === "translated"
                        ? "bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-2xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                    }`}
                  >
                    Translated Output ({targetLang})
                  </button>
                  <button
                    onClick={() => setActiveTab("split")}
                    className={`text-xs font-semibold px-3 py-1 rounded-lg transition-all hidden md:block ${
                      activeTab === "split"
                        ? "bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-2xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                    }`}
                  >
                    Side-by-Side View
                  </button>
                  <button
                    onClick={() => setActiveTab("source")}
                    className={`text-xs font-semibold px-3 py-1 rounded-lg transition-all ${
                      activeTab === "source"
                        ? "bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-2xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                    }`}
                  >
                    Original Source ({sourceLang})
                  </button>
                </div>
                {modelUsed && (
                  <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800 rounded-md">
                    via {modelUsed}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  className="text-xs font-semibold px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg flex items-center gap-1 hover:border-teal-500"
                  title="Copy translated text"
                  id="copy-translation-btn"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>

                <button
                  onClick={handleDownload}
                  className="text-xs font-semibold px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg flex items-center gap-1.5 shadow-2xs"
                  title="Download translated file"
                  id="download-translation-btn"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {getOutputFileName()}</span>
                </button>

                <button
                  onClick={handleSaveToQueue}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                    savedSuccess
                      ? "bg-emerald-600 text-white"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs"
                  }`}
                  id="save-translation-to-queue-btn"
                >
                  {savedSuccess ? <Check className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{savedSuccess ? "Saved!" : "Save to Results"}</span>
                </button>

                <button
                  onClick={handleSaveAndOpenInPreview}
                  className="text-xs font-semibold px-3 py-1.5 bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 text-white rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
                  title="Save and open immediately in the right-side preview panel with the converted language"
                  id="preview-in-workspace-panel-btn"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview in Main Panel</span>
                </button>
              </div>
            </div>

            {/* Content Display Panels */}
            {activeTab === "split" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Source Column */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono px-1">
                    <span>Source: {sourceLang}</span>
                    <span>{getWordCount(sourcePreviewText)} words</span>
                  </div>
                  <textarea
                    readOnly
                    value={sourcePreviewText}
                    rows={12}
                    className="w-full text-xs font-mono p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-400 resize-none outline-none"
                  />
                </div>

                {/* Translated Column */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-teal-600 dark:text-teal-400 font-mono px-1">
                    <span>Translated: {targetLang} (Editable)</span>
                    <span>{getWordCount(translatedText)} words</span>
                  </div>
                  <textarea
                    value={translatedText}
                    onChange={(e) => setTranslatedText(e.target.value)}
                    rows={12}
                    className="w-full text-xs font-mono p-3 bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 rounded-xl text-slate-900 dark:text-slate-100 resize-none outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
            ) : activeTab === "translated" ? (
              <div className="space-y-2">
                {isPresentation && translatedSlides.length > 0 ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-teal-600 dark:text-teal-400 font-mono px-1">
                      <span>Translated Slide Presentation ({targetLang})</span>
                      <span>{translatedSlides.length} slides</span>
                    </div>
                    <SlideDeckViewer
                      slides={translatedSlides}
                      title={currentFile ? currentFile.name : "Slide Deck"}
                      targetLanguage={targetLang}
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-teal-600 dark:text-teal-400 font-mono px-1">
                      <span>Translated into {targetLang} (Live Editable)</span>
                      <span>{getWordCount(translatedText)} words | {translatedText.length} chars</span>
                    </div>
                    <textarea
                      value={translatedText}
                      onChange={(e) => setTranslatedText(e.target.value)}
                      rows={14}
                      className="w-full text-xs font-mono p-4 bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 rounded-xl text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-teal-500 leading-relaxed"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono px-1">
                  <span>Original Document ({sourceLang})</span>
                  <span>{getWordCount(sourcePreviewText)} words</span>
                </div>
                <textarea
                  readOnly
                  value={sourcePreviewText}
                  rows={14}
                  className="w-full text-xs font-mono p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 outline-none leading-relaxed"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-between">
        <div className="text-[11px] text-slate-400">
          Supports TXT, MD, CSV, JSON, XML, HTML, Subtitles (SRT), PDFs & Images
        </div>
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          Close
        </button>
      </div>
    </div>
  );
}
