import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Download,
  Copy,
  Check,
  Presentation,
  FileText,
  Sparkles,
} from "lucide-react";
import { ParsedSlide, generateHtmlSlideDeck } from "../utils/documentParsers";

interface SlideDeckViewerProps {
  slides: ParsedSlide[];
  title?: string;
  originalFileName?: string;
  targetLanguage?: string;
  onDownloadHtml?: () => void;
}

export default function SlideDeckViewer({
  slides,
  title = "Slide Presentation",
  originalFileName,
  targetLanguage,
}: SlideDeckViewerProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"card" | "list">("card");

  useEffect(() => {
    setCurrentSlideIndex(0);
  }, [slides]);

  if (!slides || slides.length === 0) {
    return (
      <div className="p-8 text-center bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        <Presentation className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          No slides found in this presentation
        </p>
      </div>
    );
  }

  const currentSlide = slides[currentSlideIndex] || slides[0];

  const handleNext = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  const handleCopySlide = () => {
    const text = `${currentSlide.title}\n${currentSlide.bullets.map((b) => `• ${b}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadStandaloneHtml = () => {
    const html = generateHtmlSlideDeck(slides, title);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\.[^/.]+$/, "")}_presentation.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const slideContent = (
    <div className="flex flex-col h-full">
      {/* Slide Presentation Canvas (16:9 ratio feel) */}
      <div className="relative flex-1 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-xl border border-slate-800 min-h-[340px] overflow-hidden">
        {/* Subtle decorative background glow */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Slide Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Slide {currentSlide.slideNumber || currentSlideIndex + 1} of {slides.length}
            </span>
            {targetLanguage && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {targetLanguage}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopySlide}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors text-xs flex items-center gap-1 cursor-pointer"
              title="Copy current slide text"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Slide Deck"}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Slide Body */}
        <div className="relative z-10 flex-1 flex flex-col justify-center my-auto overflow-y-auto max-h-[300px] sm:max-h-[360px] pr-1">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold font-display text-white tracking-tight leading-snug mb-4">
            {currentSlide.title || `Slide ${currentSlide.slideNumber}`}
          </h2>

          {currentSlide.bullets && currentSlide.bullets.length > 0 ? (
            <ul className="space-y-2.5 text-slate-200 text-sm sm:text-base leading-relaxed">
              {currentSlide.bullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-teal-400 font-bold mt-0.5 text-sm shrink-0">✦</span>
                  <span className="font-normal">{bullet}</span>
                </li>
              ))}
            </ul>
          ) : currentSlide.paragraphs && currentSlide.paragraphs.length > 1 ? (
            <div className="space-y-2 text-slate-200 text-sm sm:text-base leading-relaxed">
              {currentSlide.paragraphs.slice(1).map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-xs italic">Presentation title slide</p>
          )}

          {currentSlide.notes && (
            <div className="mt-4 p-2.5 bg-slate-800/60 border-l-2 border-amber-400 rounded-r-lg text-xs text-amber-200/90">
              <span className="font-semibold text-amber-300">Speaker Notes: </span>
              {currentSlide.notes}
            </div>
          )}
        </div>

        {/* Slide Footer Navigation */}
        <div className="relative z-10 pt-3 border-t border-slate-800/80 mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              disabled={currentSlideIndex === 0}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-200 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <button
              onClick={handleNext}
              disabled={currentSlideIndex === slides.length - 1}
              className="px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 disabled:opacity-30 disabled:pointer-events-none text-white text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Slide selector dropdown */}
          <div className="flex items-center gap-2">
            <select
              value={currentSlideIndex}
              onChange={(e) => setCurrentSlideIndex(Number(e.target.value))}
              className="text-xs bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2 py-1 outline-none font-medium cursor-pointer"
            >
              {slides.map((s, idx) => (
                <option key={idx} value={idx}>
                  Slide {idx + 1}: {s.title ? s.title.substring(0, 24) : `Slide ${idx + 1}`}
                  {s.title && s.title.length > 24 ? "..." : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Slide Thumbnails / Jump Bar */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
        {slides.map((s, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlideIndex(idx)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 transition-all cursor-pointer flex items-center gap-1 border ${
              currentSlideIndex === idx
                ? "bg-teal-600 text-white border-teal-500 shadow-xs"
                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            <span>{idx + 1}</span>
            <span className="hidden sm:inline truncate max-w-[90px]">
              {s.title || `Slide ${idx + 1}`}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-2.5">
      {/* Top action bar */}
      <div className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-700">
        <div className="flex items-center gap-2 min-w-0">
          <Presentation className="w-4 h-4 text-teal-600 shrink-0" />
          <div className="truncate">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Interactive Slide Deck
            </span>
            {originalFileName && (
              <span className="text-[10px] text-slate-400 block truncate">
                from {originalFileName}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setViewMode(viewMode === "card" ? "list" : "card")}
            className="p-1.5 px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            title="Toggle View Mode"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{viewMode === "card" ? "All Slides List" : "Slide Deck"}</span>
          </button>

          <button
            onClick={handleDownloadStandaloneHtml}
            className="p-1.5 px-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs cursor-pointer transition-all"
            title="Download as Interactive HTML Presentation"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export HTML Deck</span>
          </button>
        </div>
      </div>

      {viewMode === "card" ? (
        slideContent
      ) : (
        /* All Slides List View */
        <div className="space-y-3 max-h-[460px] overflow-y-auto p-1">
          {slides.map((slide, idx) => (
            <div
              key={idx}
              onClick={() => {
                setCurrentSlideIndex(idx);
                setViewMode("card");
              }}
              className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-teal-500 hover:shadow-xs transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                  Slide {slide.slideNumber || idx + 1}
                </span>
                <span className="text-[10px] text-slate-400">Click to view slide card</span>
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                {slide.title}
              </h3>
              {slide.bullets && slide.bullets.length > 0 && (
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {slide.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-1.5">
                      <span className="text-teal-500">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Modal View */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md p-4 sm:p-8 flex flex-col justify-center items-center animate-fade-in">
          <div className="w-full max-w-5xl h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-400" />
                <h2 className="text-base font-bold">{title}</h2>
              </div>
              <button
                onClick={() => setIsFullscreen(false)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1">{slideContent}</div>
          </div>
        </div>
      )}
    </div>
  );
}
