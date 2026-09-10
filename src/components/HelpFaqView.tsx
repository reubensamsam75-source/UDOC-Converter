import { useState } from "react";
import {
  HelpCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  Sliders,
  Sparkles,
  Zap,
  ShieldCheck,
  Search,
  CheckCircle2,
  HardDrive,
  Download,
  Info,
} from "lucide-react";

interface FAQItem {
  id: string;
  category: "general" | "conversion" | "pdf" | "ai" | "privacy";
  question: string;
  answer: string;
}

export default function HelpFaqView() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<string | null>("faq-1");

  const faqs: FAQItem[] = [
    {
      id: "faq-1",
      category: "privacy",
      question: "Are my uploaded files sent to remote cloud servers?",
      answer:
        "No! UDOC Converter performs 100% client-side file parsing and transformations directly inside your web browser. Your confidential PDFs, images, and data files never leave your device, ensuring maximum privacy and data security.",
    },
    {
      id: "faq-2",
      category: "general",
      question: "Can I use UDOC Converter offline without an internet connection?",
      answer:
        "Yes. Once UDOC Converter is loaded in your browser, all core conversion engines (PDF parser, OCR renderer, Image transformer, CSV/JSON formatter) function completely offline as a Progressive Web App (PWA).",
    },
    {
      id: "faq-3",
      category: "conversion",
      question: "How do I convert multiple files at once?",
      answer:
        "Drag and drop multiple files into the Converter Hub dropzone. Set your desired target format for each file in the queue, then click the 'Batch File Converter' action button to convert all pending files simultaneously.",
    },
    {
      id: "faq-4",
      category: "pdf",
      question: "How does the PDF Page Organizer & Merger work?",
      answer:
        "Select the 'PDF Page Organizer' tool from the Feature Tools tab. You can drag and drop pages to reorder them, rotate individual pages 90 degrees clockwise or counterclockwise, delete unwanted pages, or upload additional PDF files to merge into a single output document.",
    },
    {
      id: "faq-5",
      category: "ai",
      question: "How does the AI Smart Document Extractor work?",
      answer:
        "The AI Smart Extractor analyzes text or tabular documents using structured prompts. You can choose preset templates (e.g., Extract Invoices, Summarize Document, Parse CSV to Key-Value JSON) or enter custom instructions to extract targeted data fields into clean JSON.",
    },
    {
      id: "faq-6",
      category: "conversion",
      question: "How do I convert images to PDF or combine multiple photos into one PDF?",
      answer:
        "You can convert images to PDF in two easy ways: 1) In the Converter Hub queue, set the target format of any PNG, JPG, WebP, or SVG file to 'PDF Document (.pdf)' and click Convert. 2) Open the dedicated 'Image to PDF Studio & Compiler' from the Feature Tools tab to arrange page order, choose page dimensions (Fit, A4, Letter), configure page margins, and compile multiple images into a unified multi-page PDF.",
    },
    {
      id: "faq-translate",
      category: "ai",
      question: "How do I convert the language in a file (for example: English to Tamil)?",
      answer:
        "Open the 'File Language Translator' from the Feature Tools tab or click the 'Translate' button directly on any file row in your queue. Select your source language (or Auto-detect) and target language (such as Tamil தமிழ், Spanish, French, German, Hindi, etc.). You can toggle syntax protection to keep JSON keys, CSV columns, Markdown syntax, or HTML tags intact while translating all prose text. You can live-edit the translation, preview side-by-side, download with a language tag, or save to your conversion results.",
    },
    {
      id: "faq-7",
      category: "conversion",
      question: "What file formats are supported for image & data conversion?",
      answer:
        "UDOC Converter supports image conversions between PNG, JPG, WebP, SVG, and high-res PDF page renders. For data files, it transforms seamlessly between CSV, JSON, XML, YAML, HTML tables, and Markdown formatted text.",
    },
    {
      id: "faq-8",
      category: "general",
      question: "Is there a file size limit for local conversions?",
      answer:
        "Because conversions take place inside your browser's memory, UDOC Converter can comfortably process files up to several hundred megabytes depending on your system RAM. Large PDFs and high-resolution images process in seconds.",
    },
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "all" || faq.category === activeCategory;
    const matchesQuery =
      searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const toggleFaq = (id: string) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10 animate-fade-in" id="help-faq-page">
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 rounded-xl">
              <HelpCircle className="w-5 h-5" />
            </span>
            <h2 className="font-display font-bold text-slate-900 dark:text-slate-100 text-xl tracking-tight">
              Instructions & Frequently Asked Questions
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            Everything you need to know about UDOC Converter: step-by-step conversion workflows, office document editing, PDF organizer guides, and online vs offline execution details.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-blue-50/80 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 p-3 rounded-xl shrink-0">
          <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <div className="text-xs">
            <span className="font-bold text-blue-900 dark:text-blue-200 block">100% In-Browser Privacy</span>
            <span className="text-blue-700 dark:text-blue-300 text-[11px]">No server uploads required</span>
          </div>
        </div>
      </div>

      {/* Moved Section: How Online & Offline Conversions Work */}
      <div className="bg-gradient-to-r from-indigo-50 via-slate-50 to-blue-50 dark:from-indigo-950/50 dark:via-slate-900 dark:to-blue-950/50 border border-indigo-100 dark:border-indigo-900 p-5 rounded-2xl shadow-xs space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-xs">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
              How Online & Offline Conversions Work
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Understanding UDOC Converter's hybrid browser execution architecture
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-indigo-100 dark:border-indigo-900/60 shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Client Local Engine (Offline)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Standard transformations (CSV, JSON, XML, YAML, MD, HTML, Image Resizing, PDF Reordering & ZIP exporters) run 100% in your browser without network latency or data leaves.
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-indigo-100 dark:border-indigo-900/60 shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Online & Offline AI Engine</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              When online, Gemini AI handles deep document extraction and AI translation. When offline, local smart rule parsers execute automatically so your work is never interrupted.
            </p>
          </div>
        </div>
      </div>

      {/* Step-by-Step Instructions Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <h3 className="font-display font-bold text-slate-900 text-base">
            Quick Start Guide & Workflows
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1 */}
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between gap-3 relative overflow-hidden">
            <span className="absolute -right-2 -bottom-2 text-6xl font-extrabold text-slate-100 font-display select-none">
              1
            </span>
            <div className="relative z-10">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm mb-3 shadow-xs">
                1
              </div>
              <h4 className="font-display font-bold text-slate-900 text-sm mb-1">
                Upload & Select Files
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Drag & drop PDFs, images, or data files into the dropzone. Upload single files or batch entire folders into the queue.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600 relative z-10">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Supports 30+ File Formats</span>
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between gap-3 relative overflow-hidden">
            <span className="absolute -right-2 -bottom-2 text-6xl font-extrabold text-slate-100 font-display select-none">
              2
            </span>
            <div className="relative z-10">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-sm mb-3 shadow-xs">
                2
              </div>
              <h4 className="font-display font-bold text-slate-900 text-sm mb-1">
                Choose Output Format
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Select your target format (PDF, PNG, JPG, CSV, JSON, TXT, HTML) or launch dedicated tools like PDF Reorder or AI Extractor.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 relative z-10">
              <Zap className="w-3.5 h-3.5" />
              <span>Instant Conversion Engine</span>
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between gap-3 relative overflow-hidden">
            <span className="absolute -right-2 -bottom-2 text-6xl font-extrabold text-slate-100 font-display select-none">
              3
            </span>
            <div className="relative z-10">
              <div className="w-8 h-8 rounded-lg bg-violet-600 text-white flex items-center justify-center font-bold text-sm mb-3 shadow-xs">
                3
              </div>
              <h4 className="font-display font-bold text-slate-900 text-sm mb-1">
                Preview, Copy & Download
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Inspect converted output in the vertical scrollable preview panel, copy formatted text, or download individual/ZIP archives.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-600 relative z-10">
              <Download className="w-3.5 h-3.5" />
              <span>High-Resolution Outputs</span>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section with Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display font-bold text-slate-900 text-lg">
              Frequently Asked Questions
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any question below to reveal detailed technical explanations.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "all", label: "All Questions" },
            { id: "privacy", label: "Privacy & Security" },
            { id: "conversion", label: "Conversions" },
            { id: "pdf", label: "PDF Tools" },
            { id: "ai", label: "AI & OCR" },
            { id: "general", label: "Offline & PWA" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq) => {
              const isOpen = expandedFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`border rounded-xl transition-all overflow-hidden ${
                    isOpen
                      ? "border-indigo-200 bg-indigo-50/20 shadow-2xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <button
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full p-4 flex items-center justify-between text-left gap-3 cursor-pointer"
                  >
                    <span className="font-display font-semibold text-sm text-slate-800">
                      {faq.question}
                    </span>
                    <span
                      className={`p-1 rounded-lg transition-transform ${
                        isOpen ? "bg-indigo-100 text-indigo-700" : "text-slate-400"
                      }`}
                    >
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100/80 animate-fade-in">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No matching questions found for "{searchQuery}". Try adjusting your search query.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
