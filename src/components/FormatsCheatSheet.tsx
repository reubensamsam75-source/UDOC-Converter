import React from "react";
import {
  BookOpen,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  Cpu,
} from "lucide-react";

export default function FormatsCheatSheet() {
  const formatCategories = [
    {
      title: "Structured Data Formats",
      icon: FileSpreadsheet,
      color: "text-teal-600 bg-teal-50",
      badge: "Local Engine",
      formats: [
        { name: "JSON", desc: "JavaScript Object Notation — converts to CSV, XML, YAML, Markdown" },
        { name: "CSV", desc: "Comma Separated Values — converts to JSON, XML, YAML, HTML" },
        { name: "XML", desc: "Extensible Markup Language — converts to JSON, YAML, CSV" },
        { name: "YAML", desc: "YAML Ain't Markup Language — converts to JSON, XML, CSV" },
      ],
    },
    {
      title: "Document & Markup Formats",
      icon: FileText,
      color: "text-indigo-600 bg-indigo-50",
      badge: "Local & AI Engine",
      formats: [
        { name: "PDF", desc: "Portable Document Format — page reordering, high-res ZIP, OCR, AI JSON" },
        { name: "Markdown (.md)", desc: "Lightweight markup — converts to clean HTML or plain TXT" },
        { name: "HTML (.html)", desc: "Web documents — converts to clean Markdown or plain text" },
        { name: "Plain Text (.txt)", desc: "Raw text — converts to JSON structure, Markdown, or HTML" },
      ],
    },
    {
      title: "Graphics & Image Formats",
      icon: ImageIcon,
      color: "text-pink-600 bg-pink-50",
      badge: "HTML5 Canvas & PDF Engine",
      formats: [
        { name: "Image to PDF (.pdf)", desc: "Compile single photos or multi-image batches into high-resolution PDF documents" },
        { name: "PNG", desc: "Lossless raster graphics with alpha channel transparency — converts to PDF/JPG/WebP/SVG" },
        { name: "JPG / JPEG", desc: "Compressed photographic images — converts to PDF/PNG/WebP/SVG" },
        { name: "WebP", desc: "Modern high-efficiency web image standard — converts to PDF/PNG/JPG" },
        { name: "SVG", desc: "Scalable Vector Graphics — exported to PDF or raster image formats" },
      ],
    },
    {
      title: "AI & OCR Extraction Features",
      icon: Cpu,
      color: "text-amber-600 bg-amber-50",
      badge: "Online & Offline AI",
      formats: [
        { name: "File Language Translator", desc: "Translate document text between languages (e.g., English to Tamil தமிழ், Spanish, Hindi, etc.) preserving format and structure" },
        { name: "AI Custom Prompt", desc: "Tailor instructions (e.g., 'Summarize deadlines into JSON') for any document" },
        { name: "OCR Text Extractor", desc: "Extract raw plain text and table content from scanned images or PDFs" },
        { name: "PDF High-Res ZIP", desc: "Export all pages as 4x crystal-clear images in a downloadable ZIP archive" },
      ],
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in" id="cheat-sheet-view">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-slate-900 text-lg">
              Supported Formats & Conversion Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive reference guide for all supported input/output formats and engines
            </p>
          </div>
        </div>
      </div>

      {/* Grid Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {formatCategories.map((cat, idx) => {
          const IconComp = cat.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl ${cat.color}`}>
                    <IconComp className="w-4 h-4" />
                  </div>
                  <h3 className="font-display font-bold text-slate-900 text-sm">
                    {cat.title}
                  </h3>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                  {cat.badge}
                </span>
              </div>

              <div className="space-y-3">
                {cat.formats.map((fmt, fIdx) => (
                  <div
                    key={fIdx}
                    className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">
                        {fmt.name}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {fmt.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
