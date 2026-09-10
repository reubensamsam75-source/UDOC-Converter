import React from "react";
import {
  Sliders,
  Archive,
  Sparkles,
  ScanText,
  Image as ImageIcon,
  FileSpreadsheet,
  FileEdit,
  Zap,
  FileOutput,
  Languages,
} from "lucide-react";
import { SourceFile } from "../types";

export type FeatureKey =
  | "reorder-pdf"
  | "pdf-zip"
  | "image-to-pdf"
  | "language-translator"
  | "ai-extract"
  | "ocr-text"
  | "image-converter"
  | "data-converter"
  | "doc-editor-resizer";

interface QuickFeaturesToolbarProps {
  files: SourceFile[];
  onOpenFeatureModal: (featureKey: FeatureKey) => void;
  isProcessing: boolean;
}

export default function QuickFeaturesToolbar({
  files,
  onOpenFeatureModal,
}: QuickFeaturesToolbarProps) {
  const features = [
    {
      key: "doc-editor-resizer" as FeatureKey,
      title: "Document Editor & Resizer",
      description:
        "Edit text in PDF, TXT, MD, CSV, HTML files live, or adjust image dimensions and file sizes.",
      icon: FileEdit,
      colorClass: "bg-emerald-600 text-white",
      cardClass:
        "bg-emerald-50/50 hover:bg-emerald-100/60 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-100",
      badgeText: "Editor & Canvas",
    },
    {
      key: "reorder-pdf" as FeatureKey,
      title: "PDF Organizer & Merger",
      description:
        "Reorder, rotate, delete individual PDF pages or combine multiple PDF files into one.",
      icon: Sliders,
      colorClass: "bg-indigo-600 text-white",
      cardClass:
        "bg-indigo-50/50 hover:bg-indigo-100/60 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 border-indigo-200/80 dark:border-indigo-800/60 text-indigo-950 dark:text-indigo-100",
      badgeText: "PDF Studio",
    },
    {
      key: "image-to-pdf" as FeatureKey,
      title: "Image to PDF Converter",
      description:
        "Combine single or multiple images (PNG, JPG, WebP, SVG) into clean, high-definition PDF documents.",
      icon: FileOutput,
      colorClass: "bg-rose-600 text-white",
      cardClass:
        "bg-rose-50/50 hover:bg-rose-100/60 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border-rose-200/80 dark:border-rose-800/60 text-rose-950 dark:text-rose-100",
      badgeText: "Image to PDF",
    },
    {
      key: "language-translator" as FeatureKey,
      title: "File Language Translator",
      description:
        "Translate document text and file content between languages (e.g., English to Tamil, Spanish, Hindi, etc.).",
      icon: Languages,
      colorClass: "bg-teal-600 text-white",
      cardClass:
        "bg-teal-50/50 hover:bg-teal-100/60 dark:bg-teal-950/20 dark:hover:bg-teal-950/40 border-teal-200/80 dark:border-teal-800/60 text-teal-950 dark:text-teal-100",
      badgeText: "Multilingual AI",
    },
    {
      key: "pdf-zip" as FeatureKey,
      title: "PDF to High-Res ZIP",
      description:
        "Render PDF pages into crystal-clear HD images and package all pages into a downloadable ZIP.",
      icon: Archive,
      colorClass: "bg-violet-600 text-white",
      cardClass:
        "bg-violet-50/50 hover:bg-violet-100/60 dark:bg-violet-950/20 dark:hover:bg-violet-950/40 border-violet-200/80 dark:border-violet-800/60 text-violet-950 dark:text-violet-100",
      badgeText: "ZIP Packager",
    },
    {
      key: "ai-extract" as FeatureKey,
      title: "AI Smart Extractor",
      description:
        "Extract structured JSON data, table rows, or custom key fields using AI instructions.",
      icon: Sparkles,
      colorClass: "bg-amber-500 text-white",
      cardClass:
        "bg-amber-50/50 hover:bg-amber-100/60 dark:bg-amber-950/20 dark:hover:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/60 text-amber-950 dark:text-amber-100",
      badgeText: "AI Engine",
    },
    {
      key: "ocr-text" as FeatureKey,
      title: "OCR Text Extractor",
      description:
        "Extract plain text, paragraphs, and tables from scanned document images and PDF files.",
      icon: ScanText,
      colorClass: "bg-blue-600 text-white",
      cardClass:
        "bg-blue-50/50 hover:bg-blue-100/60 dark:bg-blue-950/20 dark:hover:bg-blue-950/40 border-blue-200/80 dark:border-blue-800/60 text-blue-950 dark:text-blue-100",
      badgeText: "OCR Scanner",
    },
    {
      key: "image-converter" as FeatureKey,
      title: "Image Converter",
      description:
        "Convert graphics between PNG, JPG, WebP, and SVG formats with quality optimization.",
      icon: ImageIcon,
      colorClass: "bg-pink-600 text-white",
      cardClass:
        "bg-pink-50/50 hover:bg-pink-100/60 dark:bg-pink-950/20 dark:hover:bg-pink-950/40 border-pink-200/80 dark:border-pink-800/60 text-pink-950 dark:text-pink-100",
      badgeText: "Graphics",
    },
    {
      key: "data-converter" as FeatureKey,
      title: "Structured Data Matrix",
      description:
        "Translate tabular datasets seamlessly between CSV, JSON, XML, and YAML configuration formats.",
      icon: FileSpreadsheet,
      colorClass: "bg-teal-600 text-white",
      cardClass:
        "bg-teal-50/50 hover:bg-teal-100/60 dark:bg-teal-950/20 dark:hover:bg-teal-950/40 border-teal-200/80 dark:border-teal-800/60 text-teal-950 dark:text-teal-100",
      badgeText: "CSV / JSON",
    },
  ];

  return (
    <div
      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-4 shadow-xs flex flex-col gap-3.5 animate-fade-in"
      id="quick-features-toolbar"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-lg">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-display font-bold text-slate-800 dark:text-slate-200 text-sm tracking-tight">
              Feature Tools
            </h4>
            <p className="text-[11px] text-slate-400 font-sans">
              Select a specialized tool to open its popup workspace
            </p>
          </div>
        </div>
        <span className="text-[11px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold px-2 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-800">
          9 Tools
        </span>
      </div>

      {/* Compact Grid of Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {features.map((feat) => {
          const IconComp = feat.icon;
          return (
            <button
              key={feat.key}
              onClick={() => onOpenFeatureModal(feat.key)}
              className={`p-2.5 border rounded-xl flex flex-col justify-between gap-2 text-left transition-all duration-150 group cursor-pointer hover:shadow-sm ${feat.cardClass}`}
              id={`feature-btn-${feat.key}`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div
                  className={`p-1.5 rounded-md shadow-2xs group-hover:scale-105 transition-transform shrink-0 ${feat.colorClass}`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700 px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-300 shrink-0">
                  {feat.badgeText}
                </span>
              </div>

              <div>
                <h5 className="font-display font-bold text-xs text-slate-900 dark:text-slate-100 leading-snug">
                  {feat.title}
                </h5>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                  {feat.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
