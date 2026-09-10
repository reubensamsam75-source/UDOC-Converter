import React, { useState, useEffect } from "react";
import { SourceFile } from "../types";
import { File, Trash2, Sparkles, X, Sliders, Check, Languages } from "lucide-react";

interface FileRowProps {
  file: SourceFile;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onTargetFormatChange: (id: string, format: string) => void;
  onCustomPromptChange: (id: string, prompt: string) => void;
  onRemove: (id: string) => void;
  onConvertSingle: (id: string) => void | Promise<void>;
  onOrganizePdf?: (id: string) => void;
  onTranslateFile?: (id: string) => void;
}

const FileRow: React.FC<FileRowProps> = ({
  file,
  isSelected,
  onToggleSelect,
  onTargetFormatChange,
  onCustomPromptChange,
  onRemove,
  onConvertSingle,
  onOrganizePdf,
  onTranslateFile,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval: any;
    if (file.status === "converting") {
      setProgress(15);
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 95) {
            return prev;
          }
          const increment = prev < 50 ? 12 : prev < 75 ? 6 : 2;
          return Math.min(prev + increment, 95);
        });
      }, 150);
    } else if (file.status === "completed") {
      setProgress(100);
    } else {
      setProgress(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [file.status]);

  // Determine smart suggestions based on input format
  const getSuggestedFormats = (ext: string): { label: string; value: string; isAi?: boolean }[] => {
    const e = ext.toLowerCase();
    const isImage = ["png", "jpg", "jpeg", "webp", "svg"].includes(e);

    const common = [
      { label: "Translate to Tamil தமிழ் (AI)", value: "translate-tamil", isAi: true },
      { label: "AI Custom Transformation", value: "custom-ai", isAi: true }
    ];

    if (e === "pptx" || e === "ppt") {
      return [
        { label: "Translate to Tamil தமிழ் (AI)", value: "translate-tamil", isAi: true },
        { label: "Interactive HTML Presentation (.html)", value: "html", isAi: true },
        { label: "Convert to Markdown Slides (.md)", value: "md", isAi: true },
        { label: "Extract Slide Text & Notes (.txt)", value: "txt", isAi: true },
        { label: "Extract Structured JSON (.json)", value: "json", isAi: true },
        { label: "AI Custom Transformation", value: "custom-ai", isAi: true }
      ];
    }
    if (e === "docx" || e === "doc") {
      return [
        { label: "Translate to Tamil தமிழ் (AI)", value: "translate-tamil", isAi: true },
        { label: "HTML Document (.html)", value: "html", isAi: true },
        { label: "Markdown Document (.md)", value: "md", isAi: true },
        { label: "Plain Text (.txt)", value: "txt", isAi: true },
        { label: "AI Custom Transformation", value: "custom-ai", isAi: true }
      ];
    }

    if (e === "csv") {
      return [
        { label: "JSON", value: "json" },
        { label: "YAML", value: "yaml" },
        { label: "XML", value: "xml" },
        { label: "HTML Table", value: "html" },
        { label: "Markdown Table", value: "md" },
        ...common
      ];
    }
    if (e === "json") {
      return [
        { label: "CSV", value: "csv" },
        { label: "YAML", value: "yaml" },
        { label: "XML", value: "xml" },
        { label: "Markdown List", value: "md" },
        ...common
      ];
    }
    if (e === "xml") {
      return [
        { label: "JSON", value: "json" },
        { label: "YAML", value: "yaml" },
        { label: "CSV", value: "csv" },
        ...common
      ];
    }
    if (e === "yaml" || e === "yml") {
      return [
        { label: "JSON", value: "json" },
        { label: "XML", value: "xml" },
        { label: "CSV", value: "csv" },
        ...common
      ];
    }
    if (e === "md" || e === "markdown") {
      return [
        { label: "HTML File", value: "html" },
        { label: "Plain Text", value: "txt" },
        { label: "JSON Structure", value: "json" },
        ...common
      ];
    }
    if (e === "html" || e === "htm") {
      return [
        { label: "Markdown", value: "md" },
        { label: "Plain Text", value: "txt" },
        ...common
      ];
    }
    if (isImage) {
      const imgFormats = [
        { label: "PDF Document (.pdf)", value: "pdf" },
        { label: "PNG Image", value: "png" },
        { label: "JPG Image", value: "jpg" },
        { label: "WebP Image", value: "webp" },
      ].filter(f => f.value !== e);
      return [
        ...imgFormats,
        { label: "Extract Text (AI OCR)", value: "txt", isAi: true },
        { label: "Extract Structured Data (AI JSON)", value: "json", isAi: true },
        ...common
      ];
    }
    if (e === "pdf") {
      return [
        { label: "High-Res PNG ZIP", value: "zip" },
        { label: "Convert to Plain Text (AI)", value: "txt", isAi: true },
        { label: "Convert to Markdown (AI)", value: "md", isAi: true },
        { label: "Extract CSV Table (AI)", value: "csv", isAi: true },
        { label: "Extract Structured JSON (AI)", value: "json", isAi: true },
      ];
    }

    return [
      { label: "Plain Text", value: "txt" },
      { label: "Markdown", value: "md" },
      { label: "JSON File", value: "json" },
      ...common
    ];
  };

  const rawSuggestions = getSuggestedFormats(file.extension);
  const suggestions = rawSuggestions.filter(
    (item, index, self) => index === self.findIndex((t) => t.value === item.value)
  );

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const isAiRequired =
    file.targetFormat === "custom-ai" ||
    (file.extension.toLowerCase() === "pdf" && file.targetFormat !== "zip") ||
    suggestions.find(s => s.value === file.targetFormat)?.isAi;

  return (
    <div
      className={`p-3.5 rounded-xl border transition-all ${
        isSelected
          ? "ring-2 ring-indigo-500/20 border-indigo-400 bg-indigo-50/10"
          : file.status === "converting"
          ? "border-indigo-400 bg-indigo-50/20"
          : file.status === "completed"
          ? "border-emerald-200 bg-emerald-50/10"
          : file.status === "error"
          ? "border-rose-200 bg-rose-50/10"
          : "border-slate-100 bg-white hover:border-slate-200"
      }`}
      id={`file-row-${file.id}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left Side: Checkbox, Icon, & File Info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Checkbox for file row selection */}
          <button
            type="button"
            onClick={() => onToggleSelect(file.id)}
            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
              isSelected
                ? "bg-indigo-600 border-indigo-600 text-white shadow-2xs"
                : "bg-white border-slate-300 hover:border-slate-400 text-transparent"
            }`}
            title={isSelected ? "Deselect file" : "Select file"}
            id={`checkbox-${file.id}`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </button>

          {/* File Format Icon */}
          <div className="p-2 bg-slate-100 border border-slate-200/60 text-slate-600 rounded-lg shrink-0">
            <File className="w-4 h-4" />
          </div>

          {/* File Metadata & Status */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs font-semibold text-slate-800 truncate max-w-[160px] sm:max-w-xs md:max-w-md" title={file.name}>
                {file.name}
              </h4>
              <span className="text-[10px] bg-slate-100 text-slate-600 font-mono font-medium px-1.5 py-0.5 rounded uppercase">
                {file.extension}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {formatSize(file.size)}
              </span>
            </div>

            {/* Error or Completion status message */}
            {file.status === "error" && (
              <p className="text-[11px] text-rose-600 mt-0.5 font-medium bg-rose-50 px-2 py-0.5 rounded inline-block">
                Error: {file.error || "Conversion failed"}
              </p>
            )}
            {file.status === "completed" && (
              <p className="text-[11px] text-emerald-600 mt-0.5 font-medium bg-emerald-50 px-2 py-0.5 rounded inline-block">
                Successfully converted
              </p>
            )}
            {file.status === "converting" && (
              <div className="flex flex-col gap-1 mt-1.5 w-full max-w-[200px]">
                <div className="flex items-center justify-between text-[10px] font-semibold text-indigo-600 font-mono">
                  <span className="animate-pulse">Processing...</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/40 relative">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full transition-all duration-300 ease-out shadow-[0_0_8px_rgba(99,102,241,0.3)]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Format Selector & Actions */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
          {/* Target Format Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 hidden sm:inline">To</span>
            <select
              value={file.targetFormat}
              onChange={(e) => onTargetFormatChange(file.id, e.target.value)}
              disabled={file.status === "converting"}
              className="text-xs font-medium border border-slate-200 rounded-lg px-2 py-1 bg-white text-slate-700 outline-none focus:border-indigo-500 cursor-pointer shadow-2xs"
              id={`select-format-${file.id}`}
            >
              {suggestions.map((sug) => (
                <option key={sug.value} value={sug.value}>
                  {sug.isAi ? "✨ " : ""}{sug.label}
                </option>
              ))}
            </select>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1">
            {file.extension.toLowerCase() === "pdf" && onOrganizePdf && (
              <button
                onClick={() => onOrganizePdf(file.id)}
                disabled={file.status === "converting"}
                className="text-xs font-semibold px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/60 rounded-lg flex items-center gap-1 transition-all"
                title="Reorder or delete PDF pages"
                id={`organize-pdf-btn-${file.id}`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Organize</span>
              </button>
            )}

            {onTranslateFile && (
              <button
                onClick={() => onTranslateFile(file.id)}
                disabled={file.status === "converting"}
                className="text-xs font-semibold px-2 py-1 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800 rounded-lg flex items-center gap-1 transition-all"
                title="Translate file language (e.g. English to Tamil, etc.)"
                id={`translate-file-btn-${file.id}`}
              >
                <Languages className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Translate</span>
              </button>
            )}

            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`p-1.5 rounded-lg border transition-all ${
                showAdvanced || file.customPrompt
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-slate-50 text-slate-500 border-slate-200/60 hover:bg-slate-100"
              }`}
              title="Advanced AI prompt & instructions"
              id={`toggle-advanced-${file.id}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onConvertSingle(file.id)}
              disabled={file.status === "converting"}
              className="text-xs font-semibold px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1 shadow-2xs"
              id={`convert-btn-${file.id}`}
            >
              Convert
            </button>

            <button
              onClick={() => onRemove(file.id)}
              disabled={file.status === "converting"}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors hover:bg-slate-100"
              title="Remove File"
              id={`remove-btn-${file.id}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Advanced AI prompt panel */}
      {(showAdvanced || file.customPrompt) && (
        <div className="mt-2.5 pt-2.5 border-t border-dashed border-slate-200 bg-amber-50/40 p-2.5 rounded-lg flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-xs font-medium text-amber-900">Custom AI Instructions</span>
            </div>
            {isAiRequired ? (
              <span className="text-[10px] bg-amber-200/60 text-amber-900 px-1.5 py-0.2 rounded font-medium">
                AI required
              </span>
            ) : (
              <button
                onClick={() => {
                  onCustomPromptChange(file.id, "");
                  setShowAdvanced(false);
                }}
                className="text-amber-800 hover:text-amber-950 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <textarea
            value={file.customPrompt || ""}
            onChange={(e) => onCustomPromptChange(file.id, e.target.value)}
            disabled={file.status === "converting"}
            placeholder="E.g. 'Extract only summary key points into clean JSON format'..."
            className="w-full text-xs p-2 border border-amber-200 rounded-md outline-none bg-white focus:ring-1 focus:ring-amber-400 focus:border-amber-400 placeholder:text-amber-700/40"
            rows={2}
            id={`custom-prompt-${file.id}`}
          />
        </div>
      )}
    </div>
  );
};

export default FileRow;
