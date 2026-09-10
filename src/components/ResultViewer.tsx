import { useState, useEffect } from "react";
import { Download, Copy, Check, Eye, Code, Table, Maximize2, Minimize2, Presentation } from "lucide-react";
import { csvToHTMLTable, markdownToHTML } from "../utils/converters";
import { parseTranslatedSlides, ParsedSlide } from "../utils/documentParsers";
import SlideDeckViewer from "./SlideDeckViewer";

interface ResultViewerProps {
  originalName: string;
  originalExtension: string;
  convertedName: string;
  targetFormat: string;
  convertedContent: string;
  convertedDataUrl?: string;
  onDownload: () => void;
}

export default function ResultViewer({
  originalName,
  originalExtension,
  convertedName,
  targetFormat,
  convertedContent,
  onDownload,
}: ResultViewerProps) {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Detect if this is a presentation or slide deck
  const isPresentation =
    originalExtension.toLowerCase() === "pptx" ||
    originalExtension.toLowerCase() === "ppt" ||
    targetFormat.toLowerCase() === "pptx" ||
    targetFormat.toLowerCase() === "ppt" ||
    targetFormat.toLowerCase() === "slides" ||
    convertedName.toLowerCase().includes(".pptx") ||
    convertedContent.includes("=== Slide") ||
    convertedContent.includes("--- Slide") ||
    convertedContent.includes("## Slide 1");

  const presentationSlides: ParsedSlide[] = isPresentation
    ? parseTranslatedSlides(convertedContent)
    : [];

  const isHtmlSupported =
    isPresentation || ["html", "md", "csv"].includes(targetFormat.toLowerCase());

  // Reset tab selection when conversion content changes
  useEffect(() => {
    if (isPresentation || ["html", "md", "csv"].includes(targetFormat.toLowerCase())) {
      setActiveTab("preview");
    } else {
      setActiveTab("code");
    }
  }, [convertedContent, targetFormat, isPresentation]);

  const handleCopy = () => {
    navigator.clipboard.writeText(convertedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render content in the preview tab
  const renderPreview = () => {
    const fmt = targetFormat.toLowerCase();
    try {
      if (isPresentation && presentationSlides.length > 0) {
        return (
          <SlideDeckViewer
            slides={presentationSlides}
            title={convertedName}
            originalFileName={originalName}
          />
        );
      }
      if (fmt === "html") {
        return (
          <div 
            className="prose prose-slate dark:prose-invert max-w-none p-3 sm:p-4 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-auto border border-slate-100 dark:border-slate-800 rounded-xl"
            dangerouslySetInnerHTML={{ __html: convertedContent }}
          />
        );
      }
      if (fmt === "md") {
        const html = markdownToHTML(convertedContent);
        return (
          <div 
            className="prose prose-slate dark:prose-invert max-w-none p-3 sm:p-4 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-auto border border-slate-100 dark:border-slate-800 rounded-xl"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }
      if (fmt === "csv") {
        const tableHtml = csvToHTMLTable(convertedContent);
        return (
          <div 
            className="overflow-auto text-slate-800 dark:text-slate-100"
            dangerouslySetInnerHTML={{ __html: tableHtml }}
          />
        );
      }
    } catch (err) {
      return (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs rounded-lg border border-rose-100 dark:border-rose-900">
          Could not build dynamic preview of content: {String(err)}
        </div>
      );
    }
    return null;
  };

  const contentViewer = (
    <div className={`p-2.5 bg-white dark:bg-slate-900 overflow-hidden flex flex-col ${isFullscreen ? "flex-1 h-full" : "max-h-[600px]"}`}>
      {activeTab === "preview" && isHtmlSupported ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 sm:p-4 overflow-y-auto shadow-2xs">
          {renderPreview()}
        </div>
      ) : (
        <div className="font-mono text-xs rounded-xl p-3 sm:p-4 overflow-y-auto border border-slate-800 bg-slate-900 text-slate-100 selection:bg-indigo-600 selection:text-white shadow-2xs max-h-[500px]">
          <pre className="text-left whitespace-pre overflow-x-auto leading-relaxed">
            {convertedContent}
          </pre>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col" id="result-viewer">
        {/* Header Controls */}
        <div className="p-3 sm:p-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-t-xl">
          <div className="min-w-0 shrink">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[10px] uppercase font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-800 shrink-0">
                {targetFormat}
              </span>
              <h3 className="font-display font-semibold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate max-w-[130px] sm:max-w-[200px]" title={convertedName}>
                {convertedName}
              </h3>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate max-w-[220px]">
              From {originalName} ({originalExtension.toUpperCase()})
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {isHtmlSupported && (
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-700">
                <button
                  onClick={() => setActiveTab("preview")}
                  className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-md font-medium transition-all cursor-pointer ${
                    activeTab === "preview"
                      ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  id="view-mode-preview"
                >
                  {isPresentation ? (
                    <Presentation className="w-3.5 h-3.5" />
                  ) : targetFormat === "csv" ? (
                    <Table className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isPresentation
                      ? "Slide Deck"
                      : targetFormat === "csv"
                      ? "Table"
                      : "Preview"}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("code")}
                  className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-md font-medium transition-all cursor-pointer ${
                    activeTab === "code"
                      ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  id="view-mode-code"
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>Raw</span>
                </button>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsFullscreen(true)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-all cursor-pointer"
                title="Full Screen Preview"
                id="fullscreen-preview-btn"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleCopy}
                className="p-1.5 sm:px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all flex items-center gap-1 text-xs font-medium cursor-pointer"
                title="Copy Content"
                id="copy-to-clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-[11px] text-emerald-600 font-semibold hidden sm:inline">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-[11px] hidden sm:inline">Copy</span>
                  </>
                )}
              </button>

              <button
                onClick={onDownload}
                className="px-2.5 sm:px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all flex items-center gap-1 text-xs font-semibold shadow-xs cursor-pointer"
                title="Download Converted File"
                id="download-result-btn"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="text-[11px] hidden sm:inline">Download</span>
              </button>
            </div>
          </div>
        </div>

        {/* Code Editor / Preview Body */}
        {contentViewer}
      </div>

      {/* Full Screen Overlay Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm p-3 md:p-6 flex flex-col justify-center items-center animate-fade-in" id="fullscreen-modal">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs uppercase font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-md">
                  {targetFormat}
                </span>
                <div>
                  <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 text-base">
                    {convertedName}
                  </h3>
                  <p className="text-xs text-slate-400">Full Screen Preview & Code Inspection</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-500" />}
                  {copied ? "Copied" : "Copy Content"}
                </button>
                <button
                  onClick={onDownload}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="p-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-200 rounded-lg transition-all ml-2"
                  title="Close Full Screen"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col bg-white dark:bg-slate-900 p-4">
              {activeTab === "preview" && isHtmlSupported ? (
                <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 overflow-y-auto shadow-xs">
                  {renderPreview()}
                </div>
              ) : (
                <div className="flex-1 font-mono text-xs rounded-xl p-5 overflow-y-auto border bg-slate-900 border-slate-800 text-slate-100">
                  <pre className="text-left whitespace-pre overflow-x-auto leading-relaxed">
                    {convertedContent}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
