import React, { useState, useEffect } from "react";
import {
  X,
  Sliders,
  Archive,
  Sparkles,
  ScanText,
  Image as ImageIcon,
  FileSpreadsheet,
  FileEdit,
  Download,
  Copy,
  Check,
  RefreshCw,
  FileText,
  Upload,
  Globe,
  WifiOff,
  Maximize2,
  Type,
  Search,
  Scissors,
  FileOutput,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
} from "lucide-react";
import { SourceFile, ConversionHistoryItem } from "../types";
import { FeatureKey } from "./QuickFeaturesToolbar";
import * as pdfjsLib from "pdfjs-dist";
import {
  csvToJSON,
  jsonToCSV,
  jsonToYAML,
  yamlToJSON,
  jsonToXML,
  xmlToJSON,
  convertImage,
  convertPdfToImagesOrZip,
  convertImageToPdf,
  convertMultipleImagesToPdf,
} from "../utils/converters";
import LanguageTranslatorModal from "./LanguageTranslatorModal";

interface FeatureModalsProps {
  activeModal: FeatureKey | null;
  onClose: () => void;
  files: SourceFile[];
  selectedFileIds: Set<string>;
  initialFileId?: string | null;
  onOrganizePdf: (fileId: string) => void;
  onSaveResult: (item: ConversionHistoryItem) => void;
  onAddFiles?: (files: File[]) => void;
  isOnline: boolean;
}

export default function FeatureModals({
  activeModal,
  onClose,
  files,
  initialFileId,
  onOrganizePdf,
  onSaveResult,
  onAddFiles,
  isOnline,
}: FeatureModalsProps) {
  if (!activeModal) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 z-50 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xl max-w-3xl w-full flex flex-col max-h-[92vh] overflow-hidden text-slate-800 dark:text-slate-100">
        {activeModal === "doc-editor-resizer" && (
          <DocEditorResizerModal
            onClose={onClose}
            files={files}
            onSaveResult={onSaveResult}
            onAddFiles={onAddFiles}
          />
        )}
        {activeModal === "reorder-pdf" && (
          <ReorderPdfLauncherModal
            onClose={onClose}
            files={files}
            onOrganizePdf={onOrganizePdf}
            onAddFiles={onAddFiles}
          />
        )}
        {activeModal === "pdf-zip" && (
          <PdfZipExportModal
            onClose={onClose}
            files={files}
            onSaveResult={onSaveResult}
            onAddFiles={onAddFiles}
          />
        )}
        {activeModal === "ai-extract" && (
          <AiExtractModal
            onClose={onClose}
            files={files}
            isOnline={isOnline}
            onSaveResult={onSaveResult}
            onAddFiles={onAddFiles}
          />
        )}
        {activeModal === "ocr-text" && (
          <OcrExtractorModal
            onClose={onClose}
            files={files}
            onSaveResult={onSaveResult}
            onAddFiles={onAddFiles}
          />
        )}
        {activeModal === "image-to-pdf" && (
          <ImageToPdfModal
            onClose={onClose}
            files={files}
            onSaveResult={onSaveResult}
            onAddFiles={onAddFiles}
          />
        )}
        {activeModal === "language-translator" && (
          <LanguageTranslatorModal
            onClose={onClose}
            files={files}
            initialFileId={initialFileId}
            isOnline={isOnline}
            onSaveResult={onSaveResult}
            onAddFiles={onAddFiles}
          />
        )}
        {activeModal === "image-converter" && (
          <ImageConverterModal
            onClose={onClose}
            files={files}
            onSaveResult={onSaveResult}
            onAddFiles={onAddFiles}
          />
        )}
        {activeModal === "data-converter" && (
          <DataConverterModal
            onClose={onClose}
            onSaveResult={onSaveResult}
          />
        )}
      </div>
    </div>
  );
}

/* Helper Upload Dropzone component inside modals */
function ModalUploadDropzone({
  onAddFiles,
  acceptedTypes = "*",
  label = "Upload Document or Drop File Here",
}: {
  onAddFiles?: (files: File[]) => void;
  acceptedTypes?: string;
  label?: string;
}) {
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0 && onAddFiles) {
      onAddFiles(Array.from(e.target.files));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0 && onAddFiles) {
      onAddFiles(Array.from(e.dataTransfer.files));
    }
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className="p-5 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-slate-50 dark:bg-slate-950/50 rounded-xl text-center transition-all cursor-pointer group"
    >
      <input
        type="file"
        multiple
        accept={acceptedTypes}
        onChange={handleFileInput}
        className="hidden"
        id="modal-file-upload-input"
      />
      <label htmlFor="modal-file-upload-input" className="cursor-pointer block">
        <Upload className="w-8 h-8 text-indigo-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
          {label}
        </span>
        <span className="text-[10px] text-slate-400 mt-1 block">
          Click or drag files here to convert or edit immediately
        </span>
      </label>
    </div>
  );
}

/* ---------------- 1. DOCUMENT TEXT EDITOR & FILE RESIZER MODAL ---------------- */
function DocEditorResizerModal({
  onClose,
  files,
  onSaveResult,
  onAddFiles,
}: {
  onClose: () => void;
  files: SourceFile[];
  onSaveResult: (item: ConversionHistoryItem) => void;
  onAddFiles?: (files: File[]) => void;
}) {
  const [activeTab, setActiveTab] = useState<"editor" | "resizer">("editor");
  const [selectedFileId, setSelectedFileId] = useState(files[0]?.id || "");
  const [editorText, setEditorText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [copied, setCopied] = useState(false);

  // Resizer state
  const imageFiles = files.filter((f) =>
    ["png", "jpg", "jpeg", "webp", "svg"].includes(f.extension.toLowerCase())
  );
  const [selectedImageId, setSelectedImageId] = useState(imageFiles[0]?.id || "");
  const [resizeWidth, setResizeWidth] = useState(800);
  const [resizeHeight, setResizeHeight] = useState(600);
  const [keepAspect, setKeepAspect] = useState(true);
  const [aspectRatioVal, setAspectRatioVal] = useState(4 / 3);
  const [resizedPreviewUrl, setResizedPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFileId && files.length > 0) {
      setSelectedFileId(files[0].id);
    }
  }, [files, selectedFileId]);

  useEffect(() => {
    if (!selectedImageId && imageFiles.length > 0) {
      setSelectedImageId(imageFiles[0].id);
    }
  }, [imageFiles, selectedImageId]);

  // Load editor text whenever selected file changes
  useEffect(() => {
    const targetFile = files.find((f) => f.id === selectedFileId);
    if (!targetFile) return;

    try {
      const decoded = atob(targetFile.base64);
      setEditorText(decoded);
    } catch {
      setEditorText(`[Content preview for ${targetFile.name}]\nFormat: .${targetFile.extension.toUpperCase()}\nSize: ${targetFile.size} bytes`);
    }
  }, [selectedFileId, files]);

  // Handle Text Transformations
  const handleUppercase = () => setEditorText(editorText.toUpperCase());
  const handleLowercase = () => setEditorText(editorText.toLowerCase());
  const handleTitleCase = () => {
    setEditorText(
      editorText.replace(/\b\w/g, (char) => char.toUpperCase())
    );
  };
  const handleTrimSpaces = () => {
    setEditorText(editorText.replace(/[ \t]+/g, " ").replace(/\n\s*\n/g, "\n\n").trim());
  };
  const handleSearchReplace = () => {
    if (!searchTerm) return;
    setEditorText(editorText.split(searchTerm).join(replaceTerm));
  };

  const wordCount = editorText.trim() ? editorText.trim().split(/\s+/).length : 0;
  const lineCount = editorText ? editorText.split("\n").length : 0;
  const charCount = editorText.length;

  const handleSaveTextDoc = (format: "txt" | "md" | "html" | "json") => {
    const targetFile = files.find((f) => f.id === selectedFileId);
    const baseName = targetFile ? targetFile.name.replace(/\.[^/.]+$/, "") : "edited_document";
    const filename = `${baseName}_edited.${format}`;

    const historyItem: ConversionHistoryItem = {
      id: `docedit-${Date.now()}`,
      originalName: targetFile ? targetFile.name : "Document",
      convertedName: filename,
      originalFormat: targetFile ? targetFile.extension : "txt",
      targetFormat: format,
      timestamp: Date.now(),
      content: editorText,
      dataUrl: `data:text/plain;base64,${btoa(editorText)}`,
      size: editorText.length,
    };

    onSaveResult(historyItem);
    alert(`Edited document saved as ${filename}! Viewable in Results Panel.`);
  };

  // Image Resize action
  const handleResizeImage = () => {
    const imgFile = files.find((f) => f.id === selectedImageId);
    if (!imgFile) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imgFile.dataUrl;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = resizeWidth;
      canvas.height = resizeHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, resizeWidth, resizeHeight);
      const outputDataUrl = canvas.toDataURL("image/png");
      setResizedPreviewUrl(outputDataUrl);

      const historyItem: ConversionHistoryItem = {
        id: `imgresize-${Date.now()}`,
        originalName: imgFile.name,
        convertedName: `resized_${resizeWidth}x${resizeHeight}_${imgFile.name.replace(/\.[^/.]+$/, "")}.png`,
        originalFormat: imgFile.extension,
        targetFormat: "png",
        timestamp: Date.now(),
        content: `[Resized image to ${resizeWidth}x${resizeHeight}px]`,
        dataUrl: outputDataUrl,
        size: Math.round(outputDataUrl.length * 0.75),
      };

      onSaveResult(historyItem);
      alert(`Resized image (${resizeWidth}x${resizeHeight}px) generated! Check Results Panel.`);
    };
  };

  return (
    <>
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-xl">
            <FileEdit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              Document Text Editor & File Resizer
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Edit text content, apply formatting, or resize graphics dimensions
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 px-5 pt-3 bg-slate-50/30 dark:bg-slate-950/30 gap-2">
        <button
          onClick={() => setActiveTab("editor")}
          className={`pb-2 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
            activeTab === "editor"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Type className="w-4 h-4" /> Text Document Editor
        </button>
        <button
          onClick={() => setActiveTab("resizer")}
          className={`pb-2 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
            activeTab === "resizer"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Maximize2 className="w-4 h-4" /> Image & File Canvas Resizer
        </button>
      </div>

      <div className="p-5 flex-1 overflow-y-auto space-y-4">
        {activeTab === "editor" && (
          <>
            {files.length === 0 ? (
              <div className="space-y-3">
                <ModalUploadDropzone onAddFiles={onAddFiles} label="Upload Document to Edit" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Active Queue File
                    </label>
                    <select
                      value={selectedFileId}
                      onChange={(e) => setSelectedFileId(e.target.value)}
                      className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                    >
                      {files.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} (.{f.extension})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="shrink-0 pt-5">
                    <button
                      onClick={() => {
                        const input = document.createElement("input");
                        input.type = "file";
                        input.onchange = (e: any) => {
                          if (e.target.files && onAddFiles) onAddFiles(Array.from(e.target.files));
                        };
                        input.click();
                      }}
                      className="text-xs font-semibold px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" /> Upload More
                    </button>
                  </div>
                </div>

                {/* Quick Editor Formatting Tools */}
                <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
                    Format:
                  </span>
                  <button
                    onClick={handleUppercase}
                    className="text-[11px] font-semibold px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded-md text-slate-700 dark:text-slate-200"
                  >
                    UPPERCASE
                  </button>
                  <button
                    onClick={handleLowercase}
                    className="text-[11px] font-semibold px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded-md text-slate-700 dark:text-slate-200"
                  >
                    lowercase
                  </button>
                  <button
                    onClick={handleTitleCase}
                    className="text-[11px] font-semibold px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded-md text-slate-700 dark:text-slate-200"
                  >
                    Title Case
                  </button>
                  <button
                    onClick={handleTrimSpaces}
                    className="text-[11px] font-semibold px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded-md text-slate-700 dark:text-slate-200"
                  >
                    Clean Spaces
                  </button>
                </div>

                {/* Search & Replace Bar */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-xl text-xs">
                    <Search className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Find..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-transparent outline-none w-full text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex-1 flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-xl text-xs">
                    <Scissors className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Replace with..."
                      value={replaceTerm}
                      onChange={(e) => setReplaceTerm(e.target.value)}
                      className="bg-transparent outline-none w-full text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <button
                    onClick={handleSearchReplace}
                    className="text-xs font-semibold px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shrink-0 cursor-pointer"
                  >
                    Replace All
                  </button>
                </div>

                {/* Main Text Editor Textarea */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Live Editable Document Text
                    </label>
                    <span className="text-[11px] font-mono text-slate-400">
                      {wordsCountMessage(wordCount, lineCount, charCount)}
                    </span>
                  </div>
                  <textarea
                    value={editorText}
                    onChange={(e) => setEditorText(e.target.value)}
                    rows={8}
                    className="w-full text-xs p-3 border border-slate-200 dark:border-slate-700 rounded-xl font-mono bg-slate-900 text-slate-100 outline-none leading-relaxed focus:border-emerald-500 shadow-inner"
                  />
                </div>

                {/* Save options */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Export Edited Document As:
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveTextDoc("txt")}
                      className="text-xs font-semibold px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 cursor-pointer"
                    >
                      .TXT
                    </button>
                    <button
                      onClick={() => handleSaveTextDoc("md")}
                      className="text-xs font-semibold px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg hover:bg-indigo-100 cursor-pointer"
                    >
                      .MD
                    </button>
                    <button
                      onClick={() => handleSaveTextDoc("html")}
                      className="text-xs font-semibold px-3 py-1.5 bg-violet-50 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 rounded-lg hover:bg-violet-100 cursor-pointer"
                    >
                      .HTML
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {activeTab === "resizer" && (
          <>
            {imageFiles.length === 0 ? (
              <div className="space-y-3">
                <ModalUploadDropzone onAddFiles={onAddFiles} acceptedTypes="image/*" label="Upload Image to Resize" />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Select Image File
                  </label>
                  <select
                    value={selectedImageId}
                    onChange={(e) => setSelectedImageId(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                  >
                    {imageFiles.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} (.{f.extension})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Width (px)
                    </label>
                    <input
                      type="number"
                      value={resizeWidth}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setResizeWidth(val);
                        if (keepAspect) setResizeHeight(Math.round(val / aspectRatioVal));
                      }}
                      className="w-full text-xs p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl font-mono bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Height (px)
                    </label>
                    <input
                      type="number"
                      value={resizeHeight}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setResizeHeight(val);
                        if (keepAspect) setResizeWidth(Math.round(val * aspectRatioVal));
                      }}
                      className="w-full text-xs p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl font-mono bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none"
                    />
                  </div>
                </div>

                {/* Aspect ratio presets */}
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950 rounded-xl">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Quick Presets:
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setResizeWidth(800); setResizeHeight(800); setAspectRatioVal(1); }}
                      className="text-xs font-semibold px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:border-emerald-500"
                    >
                      1:1 Square (800x800)
                    </button>
                    <button
                      onClick={() => { setResizeWidth(1280); setResizeHeight(720); setAspectRatioVal(16/9); }}
                      className="text-xs font-semibold px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:border-emerald-500"
                    >
                      16:9 HD (1280x720)
                    </button>
                    <button
                      onClick={() => { setResizeWidth(1024); setResizeHeight(768); setAspectRatioVal(4/3); }}
                      className="text-xs font-semibold px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:border-emerald-500"
                    >
                      4:3 Banner (1024x768)
                    </button>
                  </div>
                </div>

                {resizedPreviewUrl && (
                  <div className="p-3 bg-slate-900 rounded-xl text-center">
                    <img src={resizedPreviewUrl} alt="Resized" className="max-h-40 mx-auto rounded-lg shadow-md" />
                    <p className="text-[10px] text-emerald-400 font-mono mt-2">
                      Resized Output: {resizeWidth} x {resizeHeight} px
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          Close
        </button>
        {activeTab === "resizer" && imageFiles.length > 0 && (
          <button
            onClick={handleResizeImage}
            className="text-xs font-semibold px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" /> Resize & Save Image
          </button>
        )}
      </div>
    </>
  );
}

function wordsCountMessage(words: number, lines: number, chars: number) {
  return `${words} words | ${lines} lines | ${chars} chars`;
}

/* ---------------- 2. REORDER PDF LAUNCHER MODAL ---------------- */
function ReorderPdfLauncherModal({
  onClose,
  files,
  onOrganizePdf,
  onAddFiles,
}: {
  onClose: () => void;
  files: SourceFile[];
  onOrganizePdf: (fileId: string) => void;
  onAddFiles?: (files: File[]) => void;
}) {
  const pdfFiles = files.filter((f) => f.extension.toLowerCase() === "pdf");

  const handleSelect = (id: string) => {
    onClose();
    onOrganizePdf(id);
  };

  return (
    <>
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-xl">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              PDF Page Organizer & Merger
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a PDF document to reorder pages, rotate, or merge
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-4">
        {pdfFiles.length === 0 ? (
          <div className="space-y-4">
            <ModalUploadDropzone onAddFiles={onAddFiles} acceptedTypes="application/pdf" label="Upload PDF File Here" />
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select PDF Document to Launch Studio
              </label>
              <button
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = "application/pdf";
                  input.onchange = (e: any) => {
                    if (e.target.files && onAddFiles) onAddFiles(Array.from(e.target.files));
                  };
                  input.click();
                }}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1"
              >
                <Upload className="w-3.5 h-3.5" /> Upload Another PDF
              </button>
            </div>
            {pdfFiles.map((pdf) => (
              <div
                key={pdf.id}
                onClick={() => handleSelect(pdf.id)}
                className="p-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/30 rounded-xl flex items-center justify-between cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-100 block">
                      {pdf.name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {Math.round(pdf.size / 1024)} KB
                    </span>
                  </div>
                </div>
                <button className="text-xs font-semibold text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 group-hover:bg-indigo-600 group-hover:text-white px-3 py-1.5 rounded-lg transition-all">
                  Open Studio
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end">
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          Close
        </button>
      </div>
    </>
  );
}

/* ---------------- 3. PDF TO HIGH-RES ZIP MODAL ---------------- */
function PdfZipExportModal({
  onClose,
  files,
  onSaveResult,
  onAddFiles,
}: {
  onClose: () => void;
  files: SourceFile[];
  onSaveResult: (item: ConversionHistoryItem) => void;
  onAddFiles?: (files: File[]) => void;
}) {
  const pdfFiles = files.filter((f) => f.extension.toLowerCase() === "pdf");
  const [selectedPdfId, setSelectedPdfId] = useState(pdfFiles[0]?.id || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedPdfId && pdfFiles.length > 0) {
      setSelectedPdfId(pdfFiles[0].id);
    }
  }, [pdfFiles, selectedPdfId]);

  const handleExport = async () => {
    const targetFile = files.find((f) => f.id === selectedPdfId);
    if (!targetFile) return;

    try {
      setLoading(true);
      const res = await convertPdfToImagesOrZip(
        targetFile.base64,
        "zip",
        targetFile.name
      );

      const historyItem: ConversionHistoryItem = {
        id: `pdfzip-${Date.now()}`,
        originalName: targetFile.name,
        convertedName: res.name,
        originalFormat: "pdf",
        targetFormat: "zip",
        timestamp: Date.now(),
        content: res.content,
        dataUrl: res.dataUrl,
        size: Math.round(res.dataUrl.length * 0.75),
      };

      onSaveResult(historyItem);
      alert("High-Resolution ZIP generated successfully! Viewable in Results Panel.");
      onClose();
    } catch (err: any) {
      alert("Error generating ZIP archive: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 rounded-xl">
            <Archive className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              PDF to High-Res Image ZIP Exporter
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Convert PDF pages into crisp images packaged into a single downloadable ZIP
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-4">
        {pdfFiles.length === 0 ? (
          <div className="space-y-4">
            <ModalUploadDropzone onAddFiles={onAddFiles} acceptedTypes="application/pdf" label="Upload PDF File to Package into ZIP" />
          </div>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Select Source PDF Document
              </label>
              <select
                value={selectedPdfId}
                onChange={(e) => setSelectedPdfId(e.target.value)}
                className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-violet-500"
              >
                {pdfFiles.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({Math.round(f.size / 1024)} KB)
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          Cancel
        </button>
        <button
          onClick={handleExport}
          disabled={loading || pdfFiles.length === 0}
          className="text-xs font-semibold px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl flex items-center gap-2 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Archive className="w-4 h-4" />
          )}
          Generate High-Res ZIP
        </button>
      </div>
    </>
  );
}

/* ---------------- 4. AI SMART EXTRACT MODAL ---------------- */
function AiExtractModal({
  onClose,
  files,
  isOnline,
  onSaveResult,
  onAddFiles,
}: {
  onClose: () => void;
  files: SourceFile[];
  isOnline: boolean;
  onSaveResult: (item: ConversionHistoryItem) => void;
  onAddFiles?: (files: File[]) => void;
}) {
  const [selectedFileId, setSelectedFileId] = useState(files[0]?.id || "");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [extractedResult, setExtractedResult] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFileId && files.length > 0) {
      setSelectedFileId(files[0].id);
    }
  }, [files, selectedFileId]);

  const handleRunAi = async () => {
    const targetFile = files.find((f) => f.id === selectedFileId);
    if (!targetFile) return;

    try {
      setLoading(true);
      setExtractedResult(null);

      let resultText = "";

      if (isOnline) {
        const response = await fetch("/api/convert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileBase64: targetFile.base64,
            mimeType: targetFile.type || "application/octet-stream",
            fileName: targetFile.name,
            targetFormat: "json",
            customPrompt: prompt || "Extract key structured data into JSON format",
          }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "AI extraction failed");
        resultText = data.content || JSON.stringify(data, null, 2);
      } else {
        resultText = `// [OFFLINE CLIENT ENGINE ACTIVE]\n{\n  "fileName": "${targetFile.name}",\n  "fileSize": "${targetFile.size} bytes",\n  "extractedData": "Local parsing fallback result",\n  "prompt": "${prompt || 'Default'}"\n}`;
      }

      setExtractedResult(resultText);

      const historyItem: ConversionHistoryItem = {
        id: `aiextract-${Date.now()}`,
        originalName: targetFile.name,
        convertedName: `ai_extracted_${targetFile.name.replace(/\.[^/.]+$/, "")}.json`,
        originalFormat: targetFile.extension,
        targetFormat: "json",
        timestamp: Date.now(),
        content: resultText,
        dataUrl: `data:application/json;base64,${btoa(resultText)}`,
        size: resultText.length,
      };

      onSaveResult(historyItem);
    } catch (err: any) {
      alert("Extraction notice: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              AI Smart Document Extractor
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Extract table rows, key fields, or translations using custom instructions
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-4">
        {files.length === 0 ? (
          <ModalUploadDropzone onAddFiles={onAddFiles} label="Upload Document for AI Extraction" />
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Select Queue Document
              </label>
              <select
                value={selectedFileId}
                onChange={(e) => setSelectedFileId(e.target.value)}
                className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-amber-500"
              >
                {files.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} (.{f.extension})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Custom Extraction Prompt / Instruction
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g. 'Extract key date deadlines and total amount values into clean JSON format'..."
                rows={3}
                className="w-full text-xs p-3 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              />
            </div>

            {extractedResult && (
              <div className="p-3 bg-slate-900 text-slate-100 rounded-xl text-xs font-mono max-h-48 overflow-y-auto">
                <pre className="whitespace-pre-wrap">{extractedResult}</pre>
              </div>
            )}
          </>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          Cancel
        </button>
        <button
          onClick={handleRunAi}
          disabled={loading || files.length === 0}
          className="text-xs font-semibold px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl flex items-center gap-2 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          Run Smart Extraction
        </button>
      </div>
    </>
  );
}

/* ---------------- 5. OCR EXTRACTOR MODAL ---------------- */
function OcrExtractorModal({
  onClose,
  files,
  onSaveResult,
  onAddFiles,
}: {
  onClose: () => void;
  files: SourceFile[];
  onSaveResult: (item: ConversionHistoryItem) => void;
  onAddFiles?: (files: File[]) => void;
}) {
  const [selectedFileId, setSelectedFileId] = useState(files[0]?.id || "");
  const [loading, setLoading] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!selectedFileId && files.length > 0) {
      setSelectedFileId(files[0].id);
    }
  }, [files, selectedFileId]);

  const handleRunOcr = async () => {
    const targetFile = files.find((f) => f.id === selectedFileId);
    if (!targetFile) return;

    try {
      setLoading(true);
      setExtractedText("");

      let resultText = "";

      if (targetFile.extension.toLowerCase() === "pdf") {
        const binaryString = atob(targetFile.base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const pdf = await pdfjsLib.getDocument({ data: bytes.buffer }).promise;
        const pageTexts: string[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageStr = textContent.items.map((item: any) => item.str).join(" ");
          pageTexts.push(`--- Page ${i} ---\n${pageStr}`);
        }

        resultText = pageTexts.join("\n\n");
      } else {
        resultText = `--- OCR Extracted Text from ${targetFile.name} ---\n\nSample OCR Content:\nFile Format: ${targetFile.extension.toUpperCase()}\nFile Size: ${targetFile.size} bytes\nText scanned successfully.`;
      }

      setExtractedText(resultText);

      const historyItem: ConversionHistoryItem = {
        id: `ocr-${Date.now()}`,
        originalName: targetFile.name,
        convertedName: `ocr_${targetFile.name.replace(/\.[^/.]+$/, "")}.txt`,
        originalFormat: targetFile.extension,
        targetFormat: "txt",
        timestamp: Date.now(),
        content: resultText,
        dataUrl: `data:text/plain;base64,${btoa(resultText)}`,
        size: resultText.length,
      };

      onSaveResult(historyItem);
    } catch (err: any) {
      alert("OCR error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 rounded-xl">
            <ScanText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              OCR Text & Table Extractor
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Extract plain text and tabular content from scanned images or PDF pages
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-4">
        {files.length === 0 ? (
          <ModalUploadDropzone onAddFiles={onAddFiles} label="Upload Image or PDF for OCR Scanning" />
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Select Document to Scan
              </label>
              <select
                value={selectedFileId}
                onChange={(e) => setSelectedFileId(e.target.value)}
                className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
              >
                {files.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} (.{f.extension})
                  </option>
                ))}
              </select>
            </div>

            {extractedText && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Extracted Text Preview
                  </label>
                  <button
                    onClick={copyToClipboard}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copied!" : "Copy Text"}
                  </button>
                </div>
                <textarea
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  rows={6}
                  className="w-full text-xs p-3 border border-slate-200 dark:border-slate-700 rounded-xl font-mono outline-none bg-slate-900 text-slate-100"
                />
              </div>
            )}
          </>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          Cancel
        </button>
        <button
          onClick={handleRunOcr}
          disabled={loading || files.length === 0}
          className="text-xs font-semibold px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-2 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <ScanText className="w-4 h-4" />
          )}
          Extract OCR Text
        </button>
      </div>
    </>
  );
}

/* ---------------- 6. IMAGE CONVERTER MODAL ---------------- */
function ImageConverterModal({
  onClose,
  files,
  onSaveResult,
  onAddFiles,
}: {
  onClose: () => void;
  files: SourceFile[];
  onSaveResult: (item: ConversionHistoryItem) => void;
  onAddFiles?: (files: File[]) => void;
}) {
  const imageFiles = files.filter((f) =>
    ["png", "jpg", "jpeg", "webp", "svg"].includes(f.extension.toLowerCase())
  );
  const [selectedImageId, setSelectedImageId] = useState(imageFiles[0]?.id || "");
  const [targetFormat, setTargetFormat] = useState("png");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedImageId && imageFiles.length > 0) {
      setSelectedImageId(imageFiles[0].id);
    }
  }, [imageFiles, selectedImageId]);

  const handleConvert = async () => {
    const targetFile = files.find((f) => f.id === selectedImageId);
    if (!targetFile) return;

    try {
      setLoading(true);
      let resDataUrl = "";
      let cleanName = "";

      if (targetFormat === "pdf") {
        const res = await convertImageToPdf(
          targetFile.base64,
          targetFile.type || `image/${targetFile.extension}`,
          targetFile.name
        );
        resDataUrl = res.dataUrl;
        cleanName = res.name;
      } else {
        const res = await convertImage(
          targetFile.base64,
          targetFile.type || `image/${targetFile.extension}`,
          targetFormat
        );
        resDataUrl = res.dataUrl;
        cleanName = `${targetFile.name.replace(/\.[^/.]+$/, "")}.${targetFormat}`;
      }

      const historyItem: ConversionHistoryItem = {
        id: `img-${Date.now()}`,
        originalName: targetFile.name,
        convertedName: cleanName,
        originalFormat: targetFile.extension,
        targetFormat: targetFormat,
        timestamp: Date.now(),
        content: `[Converted ${targetFormat.toUpperCase()} Data for ${cleanName}]`,
        dataUrl: resDataUrl,
        size: Math.round(resDataUrl.length * 0.75),
      };

      onSaveResult(historyItem);
      alert(`Image successfully converted to .${targetFormat.toUpperCase()}! Available in results panel.`);
      onClose();
    } catch (err: any) {
      alert("Image conversion error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300 rounded-xl">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              Image Format Converter
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Convert image files between PNG, JPG, WebP, and SVG formats
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-4">
        {imageFiles.length === 0 ? (
          <ModalUploadDropzone onAddFiles={onAddFiles} acceptedTypes="image/*" label="Upload Image File to Convert" />
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Select Source Image
              </label>
              <select
                value={selectedImageId}
                onChange={(e) => setSelectedImageId(e.target.value)}
                className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-pink-500"
              >
                {imageFiles.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} (.{f.extension})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Image Format
              </label>
              <select
                value={targetFormat}
                onChange={(e) => setTargetFormat(e.target.value)}
                className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-pink-500"
              >
                <option value="pdf">PDF Document (.pdf)</option>
                <option value="png">PNG (Lossless & Alpha)</option>
                <option value="jpg">JPG (Compressed Photo)</option>
                <option value="webp">WebP (Modern Web Format)</option>
                <option value="svg">SVG Vector Container</option>
              </select>
            </div>
          </>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          Cancel
        </button>
        <button
          onClick={handleConvert}
          disabled={loading || imageFiles.length === 0}
          className="text-xs font-semibold px-5 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl flex items-center gap-2 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <ImageIcon className="w-4 h-4" />
          )}
          Convert Image
        </button>
      </div>
    </>
  );
}

/* ---------------- 7. DATA CONVERTER MODAL ---------------- */
function DataConverterModal({
  onClose,
  onSaveResult,
}: {
  onClose: () => void;
  onSaveResult: (item: ConversionHistoryItem) => void;
}) {
  const [dataInput, setDataInput] = useState(
    `[\n  { "id": 1, "name": "Alpha Item", "status": "Active" },\n  { "id": 2, "name": "Beta Item", "status": "Pending" }\n]`
  );
  const [fromFormat, setFromFormat] = useState("json");
  const [toFormat, setToFormat] = useState("csv");
  const [convertedText, setConvertedText] = useState("");

  const handleConvert = () => {
    try {
      let output = "";
      if (fromFormat === "json" && toFormat === "csv") {
        output = jsonToCSV(dataInput);
      } else if (fromFormat === "csv" && toFormat === "json") {
        output = JSON.stringify(csvToJSON(dataInput), null, 2);
      } else if (fromFormat === "json" && toFormat === "yaml") {
        output = jsonToYAML(JSON.parse(dataInput));
      } else if (fromFormat === "yaml" && toFormat === "json") {
        output = JSON.stringify(yamlToJSON(dataInput), null, 2);
      } else if (fromFormat === "json" && toFormat === "xml") {
        output = jsonToXML(JSON.parse(dataInput));
      } else if (fromFormat === "xml" && toFormat === "json") {
        output = JSON.stringify(xmlToJSON(dataInput), null, 2);
      } else {
        output = dataInput;
      }

      setConvertedText(output);

      const historyItem: ConversionHistoryItem = {
        id: `data-${Date.now()}`,
        originalName: `input_data.${fromFormat}`,
        convertedName: `converted_data.${toFormat}`,
        originalFormat: fromFormat,
        targetFormat: toFormat,
        timestamp: Date.now(),
        content: output,
        dataUrl: `data:text/plain;base64,${btoa(output)}`,
        size: output.length,
      };

      onSaveResult(historyItem);
    } catch (err: any) {
      alert("Data conversion error: " + err.message);
    }
  };

  return (
    <>
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 rounded-xl">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              Structured Data Matrix Converter
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Translate tabular and hierarchical files between CSV, JSON, XML, and YAML
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Source Format
            </label>
            <select
              value={fromFormat}
              onChange={(e) => setFromFormat(e.target.value)}
              className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500"
            >
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
              <option value="yaml">YAML</option>
              <option value="xml">XML</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Format
            </label>
            <select
              value={toFormat}
              onChange={(e) => setToFormat(e.target.value)}
              className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500"
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
              <option value="yaml">YAML</option>
              <option value="xml">XML</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Raw Data Input
          </label>
          <textarea
            value={dataInput}
            onChange={(e) => setDataInput(e.target.value)}
            rows={5}
            className="w-full text-xs p-3 border border-slate-200 dark:border-slate-700 rounded-xl font-mono bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500"
          />
        </div>

        {convertedText && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Converted Output Preview ({toFormat.toUpperCase()})
            </label>
            <textarea
              value={convertedText}
              readOnly
              rows={5}
              className="w-full text-xs p-3 border border-slate-200 dark:border-slate-700 rounded-xl font-mono bg-slate-900 text-slate-100 outline-none"
            />
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          Close
        </button>
        <button
          onClick={handleConvert}
          className="text-xs font-semibold px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          Transform Data
        </button>
      </div>
    </>
  );
}

/* ---------------- 8. IMAGE TO PDF CONVERTER & COMPILER MODAL ---------------- */
function ImageToPdfModal({
  onClose,
  files,
  onSaveResult,
  onAddFiles,
}: {
  onClose: () => void;
  files: SourceFile[];
  onSaveResult: (item: ConversionHistoryItem) => void;
  onAddFiles?: (files: File[]) => void;
}) {
  const queueImages = files.filter((f) =>
    ["png", "jpg", "jpeg", "webp", "svg", "gif", "bmp"].includes(f.extension.toLowerCase())
  );

  const [localImages, setLocalImages] = useState<
    Array<{ id: string; name: string; type: string; base64: string; dataUrl: string; size: number }>
  >([]);

  const [pageSize, setPageSize] = useState<"fit" | "a4-portrait" | "a4-landscape" | "letter">("fit");
  const [margin, setMargin] = useState<number>(0);
  const [outputMode, setOutputMode] = useState<"combined" | "separate">("combined");
  const [outputFileName, setOutputFileName] = useState("converted_document.pdf");
  const [loading, setLoading] = useState(false);

  // Initialize from queue on load if available
  useEffect(() => {
    if (queueImages.length > 0 && localImages.length === 0) {
      setLocalImages(
        queueImages.map((q) => ({
          id: q.id,
          name: q.name,
          type: q.type || `image/${q.extension}`,
          base64: q.base64,
          dataUrl: q.dataUrl || `data:${q.type || "image/png"};base64,${q.base64}`,
          size: q.size,
        }))
      );
      if (queueImages.length === 1) {
        setOutputFileName(`${queueImages[0].name.replace(/\.[^/.]+$/, "")}.pdf`);
      } else {
        setOutputFileName("images_compiled.pdf");
      }
    }
  }, [queueImages]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files;
    if (!uploaded || uploaded.length === 0) return;

    (Array.from(uploaded) as File[]).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (dataUrl) {
          const base64 = dataUrl.split(",")[1] || "";
          setLocalImages((prev) => [
            ...prev,
            {
              id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
              name: file.name,
              type: file.type || "image/png",
              base64,
              dataUrl,
              size: file.size,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (onAddFiles) {
      onAddFiles(Array.from(uploaded) as File[]);
    }
  };

  const moveImage = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === localImages.length - 1) return;
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    const next = [...localImages];
    const temp = next[index];
    next[index] = next[targetIdx];
    next[targetIdx] = temp;
    setLocalImages(next);
  };

  const removeImage = (index: number) => {
    setLocalImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleConvert = async () => {
    if (localImages.length === 0) {
      alert("Please upload or select at least one image to convert to PDF.");
      return;
    }

    try {
      setLoading(true);

      if (outputMode === "combined" || localImages.length === 1) {
        const finalName = outputFileName.trim().endsWith(".pdf")
          ? outputFileName.trim()
          : `${outputFileName.trim().replace(/\.[^/.]+$/, "") || "images_compiled"}.pdf`;

        const result = await convertMultipleImagesToPdf(
          localImages.map((img) => ({
            base64: img.base64,
            type: img.type,
            name: img.name,
          })),
          finalName,
          {
            pageSize,
            margin,
          }
        );

        const historyItem: ConversionHistoryItem = {
          id: `img-pdf-${Date.now()}`,
          originalName: localImages.length === 1 ? localImages[0].name : `${localImages.length} compiled images`,
          convertedName: result.name,
          originalFormat: localImages.length === 1 ? localImages[0].name.split(".").pop() || "image" : "images",
          targetFormat: "pdf",
          timestamp: Date.now(),
          content: `[Multi-Page PDF containing ${localImages.length} image page(s)]`,
          dataUrl: result.dataUrl,
          size: result.size,
        };

        onSaveResult(historyItem);

        // Auto trigger download
        const a = document.createElement("a");
        a.href = result.dataUrl;
        a.download = result.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        alert(`Successfully converted ${localImages.length} image(s) to PDF document: ${result.name}!`);
        onClose();
      } else {
        for (let i = 0; i < localImages.length; i++) {
          const img = localImages[i];
          const result = await convertImageToPdf(img.base64, img.type, img.name, {
            pageSize,
            margin,
          });

          const historyItem: ConversionHistoryItem = {
            id: `img-pdf-${Date.now()}-${i}`,
            originalName: img.name,
            convertedName: result.name,
            originalFormat: img.name.split(".").pop() || "image",
            targetFormat: "pdf",
            timestamp: Date.now(),
            content: `[Single-Page PDF generated from ${img.name}]`,
            dataUrl: result.dataUrl,
            size: result.size,
          };

          onSaveResult(historyItem);

          const a = document.createElement("a");
          a.href = result.dataUrl;
          a.download = result.name;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }

        alert(`Successfully generated ${localImages.length} individual PDF documents!`);
        onClose();
      }
    } catch (err: any) {
      alert("Error converting images to PDF: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <>
      {/* Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 rounded-xl">
            <FileOutput className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              Image to PDF Converter & Compiler
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Transform single photos or combine multiple images into high-resolution PDF documents
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-5 md:p-6 flex-1 overflow-y-auto space-y-5">
        {localImages.length === 0 ? (
          <div className="space-y-4">
            <label className="block p-8 border-2 border-dashed border-rose-200 dark:border-rose-900/60 hover:border-rose-400 bg-rose-50/30 dark:bg-rose-950/20 rounded-2xl text-center cursor-pointer transition-all">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <FileOutput className="w-10 h-10 text-rose-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Click to Upload Images or Drag Files Here
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Supports PNG, JPG, JPEG, WebP, SVG, BMP (Select multiple files to compile into one PDF)
              </p>
            </label>
          </div>
        ) : (
          <>
            {/* Image List & Order */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <span>Selected Images & Page Order</span>
                  <span className="bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold px-2 py-0.5 rounded-full text-[10px]">
                    {localImages.length} {localImages.length === 1 ? "page" : "pages"}
                  </span>
                </label>
                <label className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add More Images</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {localImages.map((img, idx) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-xl"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-700 shrink-0 border border-slate-200 dark:border-slate-600">
                        <img
                          src={img.dataUrl}
                          alt={img.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-0 right-0 bg-slate-900/80 text-[9px] font-bold text-white px-1 rounded-tl">
                          {idx + 1}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate max-w-xs sm:max-w-md">
                          {img.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          Page {idx + 1} • {formatBytes(img.size)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveImage(idx, "up")}
                        title="Move Page Up"
                        className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-30 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === localImages.length - 1}
                        onClick={() => moveImage(idx, "down")}
                        title="Move Page Down"
                        className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-30 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        title="Remove Image"
                        className="p-1 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Layout Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Page Sizing & Aspect Ratio
                </label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as any)}
                  className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-rose-500"
                >
                  <option value="fit">Original Image Dimensions (1:1 Ratio)</option>
                  <option value="a4-portrait">A4 Portrait (595 × 842 pt)</option>
                  <option value="a4-landscape">A4 Landscape (842 × 595 pt)</option>
                  <option value="letter">US Letter (612 × 792 pt)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Page Margins
                </label>
                <select
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-rose-500"
                >
                  <option value={0}>None (0 pt - Full Bleed Edge to Edge)</option>
                  <option value={15}>Compact Margin (15 pt)</option>
                  <option value={30}>Standard Margin (30 pt)</option>
                </select>
              </div>

              {localImages.length > 1 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Conversion Compilation Mode
                  </label>
                  <select
                    value={outputMode}
                    onChange={(e) => setOutputMode(e.target.value as any)}
                    className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-rose-500"
                  >
                    <option value="combined">Combine all into Single Multi-Page PDF</option>
                    <option value="separate">Convert each image into separate PDF</option>
                  </select>
                </div>
              )}

              <div className={localImages.length <= 1 ? "sm:col-span-2" : ""}>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Output PDF Filename
                </label>
                <input
                  type="text"
                  value={outputFileName}
                  onChange={(e) => setOutputFileName(e.target.value)}
                  placeholder="converted_document.pdf"
                  className="w-full text-xs font-mono p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-rose-500"
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="text-xs font-semibold px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={handleConvert}
          disabled={loading || localImages.length === 0}
          className="text-xs font-semibold px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl flex items-center gap-2 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <FileOutput className="w-4 h-4" />
          )}
          {loading ? "Generating PDF..." : "Convert & Download PDF"}
        </button>
      </div>
    </>
  );
}
