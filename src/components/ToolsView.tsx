import React from "react";
import {
  Zap,
  Sliders,
  Archive,
  Sparkles,
  ScanText,
  Image as ImageIcon,
  FileSpreadsheet,
  FileEdit,
  ArrowRight,
  FileOutput,
  Languages,
} from "lucide-react";
import { FeatureKey } from "./QuickFeaturesToolbar";

interface ToolsViewProps {
  onOpenTool: (toolKey: FeatureKey) => void;
  queueCount: number;
}

export default function ToolsView({ onOpenTool }: ToolsViewProps) {
  const tools = [
    {
      key: "doc-editor-resizer" as FeatureKey,
      title: "Document Text Editor & File Resizer",
      subtitle: "Text Editor & Canvas Resizer",
      description:
        "Directly edit document text from PDF, TXT, MD, CSV, HTML files with formatting tools, or resize image dimensions, crop, and adjust quality scale.",
      icon: FileEdit,
      color: "bg-emerald-600 text-white",
      badge: "Editor & Studio",
      badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      key: "reorder-pdf" as FeatureKey,
      title: "PDF Page Organizer & Merger",
      subtitle: "Visual PDF Studio",
      description:
        "Drag-and-drop page reordering, page deletion, 90° rotations, and multi-file PDF merging directly in your browser canvas.",
      icon: Sliders,
      color: "bg-indigo-600 text-white",
      badge: "PDF Studio",
      badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
    },
    {
      key: "image-to-pdf" as FeatureKey,
      title: "Image to PDF Studio & Compiler",
      subtitle: "Photos & Graphics to PDF",
      description:
        "Convert single images or compile multiple PNG, JPG, WebP, and SVG images into clean, high-definition multi-page PDF documents with custom page sizing (A4, Letter, Fit) and margin controls.",
      icon: FileOutput,
      color: "bg-rose-600 text-white",
      badge: "PDF Creator",
      badgeColor: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
    },
    {
      key: "language-translator" as FeatureKey,
      title: "File & Document Language Translator",
      subtitle: "English to Tamil & Multilingual AI",
      description:
        "Translate complete document files (TXT, MD, PDF, JSON, CSV, HTML, Subtitles) across languages (e.g., English to Tamil, Spanish, Hindi, French, Japanese). Preserves file structure, JSON keys, CSV columns, and Markdown formatting.",
      icon: Languages,
      color: "bg-teal-600 text-white",
      badge: "Translator AI",
      badgeColor: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
    },
    {
      key: "pdf-zip" as FeatureKey,
      title: "PDF to High-Res Image ZIP Exporter",
      subtitle: "HD Document Archiver",
      description:
        "Render PDF pages into crystal-clear 4x high-definition images (PNG/JPG) and automatically download them packaged in a single ZIP archive.",
      icon: Archive,
      color: "bg-violet-600 text-white",
      badge: "ZIP Packager",
      badgeColor: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
    },
    {
      key: "ai-extract" as FeatureKey,
      title: "AI Smart Document Extractor",
      subtitle: "Deep AI Field Parsing",
      description:
        "Extract specific tabular rows, key deadlines, or custom structured JSON objects using tailored Gemini AI prompts or offline fallbacks.",
      icon: Sparkles,
      color: "bg-amber-500 text-white",
      badge: "AI Engine",
      badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      key: "ocr-text" as FeatureKey,
      title: "OCR Text & Table Extractor",
      subtitle: "Optical Scanning",
      description:
        "Instantly parse raw text paragraphs, plain content, and tabular data out of scanned document images and PDF pages.",
      icon: ScanText,
      color: "bg-blue-600 text-white",
      badge: "OCR Engine",
      badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    },
    {
      key: "image-converter" as FeatureKey,
      title: "Image Format Converter",
      subtitle: "PNG, JPG, WebP, SVG",
      description:
        "Convert image files with client HTML5 canvas rendering, quality scaling controls, and live transparency preservation.",
      icon: ImageIcon,
      color: "bg-pink-600 text-white",
      badge: "Graphics",
      badgeColor: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
    },
    {
      key: "data-converter" as FeatureKey,
      title: "Structured Data Converter",
      subtitle: "CSV, JSON, XML, YAML",
      description:
        "Bidirectionally translate structured datasets between CSV spreadsheets, JSON objects, XML schemas, and YAML configuration files.",
      icon: FileSpreadsheet,
      color: "bg-teal-600 text-white",
      badge: "Data Matrix",
      badgeColor: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in" id="tools-view">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 md:p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-2xl">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base md:text-lg">
              Specialized Feature Tools Studio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Launch dedicated popup workspaces with full title details and live file editing
            </p>
          </div>
        </div>
        <span className="text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-full border border-indigo-100 dark:border-indigo-800">
          9 Full Studio Tools
        </span>
      </div>

      {/* Grid of Tool Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tools.map((tool) => {
          const IconComp = tool.icon;
          return (
            <div
              key={tool.key}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4 group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl shadow-xs ${tool.color}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-sm">
                        {tool.title}
                      </h3>
                      <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        {tool.subtitle}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${tool.badgeColor}`}
                  >
                    {tool.badge}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                  {tool.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  onClick={() => onOpenTool(tool.key)}
                  className="text-xs font-semibold px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-white rounded-xl flex items-center gap-1.5 transition-all shadow-2xs group-hover:bg-indigo-600 cursor-pointer"
                  id={`launch-tool-${tool.key}`}
                >
                  <span>Launch Tool</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
