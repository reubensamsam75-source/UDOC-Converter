import React, { useState, useEffect, useRef } from "react";
import {
  FileEdit,
  FileText,
  FileSpreadsheet,
  Presentation,
  Image as ImageIcon,
  Plus,
  Trash2,
  Download,
  Upload,
  Copy,
  Check,
  Search,
  Maximize2,
  Minimize2,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Sparkles,
  RefreshCw,
  Save,
  Play,
  Scissors,
  Layers,
  Table as TableIcon,
  RotateCw,
  Sliders,
} from "lucide-react";
import { SourceFile, ConversionHistoryItem } from "../types";
import { csvToJSON, jsonToCSV } from "../utils/converters";

export type EditorType = "word" | "excel" | "powerpoint" | "text" | "image";

interface EditorViewProps {
  files: SourceFile[];
  onAddFiles?: (files: File[]) => void;
  onSaveResult: (item: ConversionHistoryItem) => void;
}

interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  bullets: string[];
  theme: "blue" | "dark" | "emerald" | "purple" | "crimson";
}

export default function EditorView({
  files,
  onAddFiles,
  onSaveResult,
}: EditorViewProps) {
  const [editorType, setEditorType] = useState<EditorType>("word");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ---------------- WORD DOCUMENT EDITOR STATE ---------------- */
  const [wordContent, setWordContent] = useState<string>(
    "<h1>Quarterly Strategy & Project Proposal</h1>\n<p>Welcome to your <strong>UDOC Converter Word Document Editor</strong>. Edit text, format headings, add tables, and export directly as <code>.docx</code>, <code>.html</code>, or <code>.pdf</code>.</p>\n<h2>1. Project Objectives</h2>\n<p>This document outlines the primary goals, key performance indicators, and deliverables for the upcoming fiscal quarter.</p>\n<ul>\n  <li>Optimize client-side file transformation workflows.</li>\n  <li>Integrate multi-format office document editing capabilities.</li>\n  <li>Ensure complete offline security and zero data leakage.</li>\n</ul>\n<h2>2. Action Plan & Timeline</h2>\n<p>All updates take effect immediately in your browser preview canvas.</p>"
  );
  const [wordTitle, setWordTitle] = useState("Project_Proposal");
  const [searchTermWord, setSearchTermWord] = useState("");
  const [replaceTermWord, setReplaceTermWord] = useState("");

  /* ---------------- EXCEL SPREADSHEET EDITOR STATE ---------------- */
  const [gridData, setGridData] = useState<string[][]>([
    ["ID", "Item Name", "Category", "Quantity", "Unit Price ($)", "Total ($)"],
    ["101", "MacBook Pro M3", "Hardware", "5", "1999", "9995"],
    ["102", "Dell UltraSharp 27", "Monitors", "12", "450", "5400"],
    ["103", "Logitech MX Master 3", "Peripherals", "25", "99", "2475"],
    ["104", "Keychron K2 Keyboard", "Peripherals", "18", "89", "1602"],
    ["105", "Ergonomic Office Chair", "Furniture", "8", "350", "2800"],
  ]);
  const [sheetTitle, setSheetTitle] = useState("Financial_Report");

  /* ---------------- POWERPOINT PRESENTATION EDITOR STATE ---------------- */
  const [slides, setSlides] = useState<SlideItem[]>([
    {
      id: "slide-1",
      title: "UDOC Converter Office Suite",
      subtitle: "Universal Document Processing & Editing Platform",
      bullets: [
        "100% Client-Side In-Browser Execution",
        "Support for Word, PowerPoint, Excel, PDF & Graphics",
        "Offline Progressive Web App (PWA) Support",
      ],
      theme: "blue",
    },
    {
      id: "slide-2",
      title: "Key Features & Capabilities",
      subtitle: "Streamlined Productivity Tools",
      bullets: [
        "Drag & Drop File Batch Transformations",
        "PDF Page Reordering, Rotation & Merge Studio",
        "AI-Powered Smart Data Extractor & OCR Scanner",
      ],
      theme: "emerald",
    },
    {
      id: "slide-3",
      title: "Quarterly Performance",
      subtitle: "Growth Metrics & Adoption",
      bullets: [
        "99.9% Zero Latency Transformation Speed",
        "Over 30+ Supported Document Specifications",
        "Complete User Privacy with No Server Uploads",
      ],
      theme: "purple",
    },
  ]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [presentationTitle, setPresentationTitle] = useState("Corporate_Deck");
  const [isFullscreenSlides, setIsFullscreenSlides] = useState(false);

  /* ---------------- TEXT / MARKDOWN EDITOR STATE ---------------- */
  const [textContent, setTextContent] = useState<string>(
    "# UDOC Converter Markdown & Text Studio\n\nEdit raw plain text or Markdown formatted notes directly.\n\n## Quick Features\n- **Live Formatting**: Uppercase, Lowercase, Title Case\n- **Clean Spaces**: Auto trim excess whitespace\n- **Export Formats**: `.md`, `.txt`, `.json`, `.html`"
  );
  const [textTitle, setTextTitle] = useState("Meeting_Notes");

  /* ---------------- LOCAL FILE IMPORT HANDLER ---------------- */
  const handleImportLocalFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (onAddFiles) {
      onAddFiles([file]);
    }

    const reader = new FileReader();
    const ext = file.name.split(".").pop()?.toLowerCase() || "";

    if (["csv", "tsv"].includes(ext)) {
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          const rows = text
            .split("\n")
            .map((line) => line.split(",").map((cell) => cell.replace(/^"|"$/g, "").trim()));
          if (rows.length > 0) setGridData(rows);
          setSheetTitle(file.name.replace(/\.[^/.]+$/, ""));
          setEditorType("excel");
        }
      };
      reader.readAsText(file);
    } else if (["txt", "md", "json", "xml", "yaml", "js", "ts", "css", "html"].includes(ext)) {
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setTextContent(text);
          setTextTitle(file.name.replace(/\.[^/.]+$/, ""));
          setEditorType("text");
        }
      };
      reader.readAsText(file);
    } else if (["png", "jpg", "jpeg", "webp", "svg"].includes(ext)) {
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (dataUrl) {
          const newImgFile: SourceFile = {
            id: `imp-img-${Date.now()}`,
            name: file.name,
            size: file.size,
            type: file.type || "image/png",
            extension: ext,
            status: "idle",
            progress: 0,
            targetFormat: "png",
            dataUrl: dataUrl,
            base64: dataUrl.split(",")[1] || "",
          };
          setImageFiles((prev) => [newImgFile, ...prev]);
          setSelectedImageId(newImgFile.id);
          setEditorType("image");
        }
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = (event) => {
        const text = (event.target?.result as string) || "";
        setWordTitle(file.name.replace(/\.[^/.]+$/, ""));
        setWordContent(`<h1>${file.name}</h1>\n<p>${text.replace(/\n/g, "<br/>")}</p>`);
        setEditorType("word");
      };
      reader.readAsText(file);
    }

    if (e.target) e.target.value = "";
  };

  /* ---------------- IMAGE / CANVAS RESIZER STATE ---------------- */
  const [imageFiles, setImageFiles] = useState<SourceFile[]>([]);
  const [selectedImageId, setSelectedImageId] = useState("");
  const [imgWidth, setImgWidth] = useState(800);
  const [imgHeight, setImgHeight] = useState(600);
  const [imgRotation, setImgRotation] = useState(0);
  const [imgBrightness, setImgBrightness] = useState(100);
  const [imgContrast, setImgContrast] = useState(100);
  const [resizedPreview, setResizedPreview] = useState<string | null>(null);

  // Sync image files from global props
  useEffect(() => {
    const imgs = files.filter((f) =>
      ["png", "jpg", "jpeg", "webp", "svg"].includes(f.extension.toLowerCase())
    );
    setImageFiles(imgs);
    if (imgs.length > 0 && !selectedImageId) {
      setSelectedImageId(imgs[0].id);
    }
  }, [files, selectedImageId]);

  // Load selected file into Word or Text if chosen from queue
  const handleLoadQueueFile = (fileId: string) => {
    const file = files.find((f) => f.id === fileId);
    if (!file) return;

    try {
      const decoded = atob(file.base64);
      const ext = file.extension.toLowerCase();

      if (["csv", "tsv"].includes(ext)) {
        setEditorType("excel");
        const rows = decoded
          .split("\n")
          .map((line) => line.split(",").map((cell) => cell.replace(/^"|"$/g, "").trim()));
        if (rows.length > 0) setGridData(rows);
        setSheetTitle(file.name.replace(/\.[^/.]+$/, ""));
      } else if (["txt", "md", "json", "xml", "yaml"].includes(ext)) {
        setEditorType("text");
        setTextContent(decoded);
        setTextTitle(file.name.replace(/\.[^/.]+$/, ""));
      } else {
        setEditorType("word");
        setWordContent(`<p>${decoded.replace(/\n/g, "<br/>")}</p>`);
        setWordTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    } catch {
      alert(`Loaded preview for ${file.name}`);
    }
  };

  /* ---------------- WORD EDITOR ACTIONS ---------------- */
  const execWordCommand = (command: string, value: string = "") => {
    document.execCommand(command, false, value);
  };

  const handleSearchReplaceWord = () => {
    if (!searchTermWord) return;
    const regex = new RegExp(searchTermWord, "gi");
    setWordContent(wordContent.replace(regex, replaceTermWord));
  };

  const handleExportWord = (format: "docx" | "html" | "txt" | "pdf") => {
    const plainText = wordContent.replace(/<[^>]+>/g, "");
    const baseName = wordTitle || "Document";
    const filename = `${baseName}.${format}`;

    let dataUrl = "";
    if (format === "docx" || format === "html") {
      const docxHtml = `<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>${baseName}</title><style>body { font-family: Arial, sans-serif; line-height: 1.6; padding: 40px; color: #1e293b; }</style></head><body>${wordContent}</body></html>`;
      dataUrl = `data:application/vnd.ms-word;charset=utf-8,${encodeURIComponent(docxHtml)}`;
    } else if (format === "txt") {
      dataUrl = `data:text/plain;base64,${btoa(plainText)}`;
    } else {
      // PDF stream
      dataUrl = `data:text/html;base64,${btoa(wordContent)}`;
    }

    const historyItem: ConversionHistoryItem = {
      id: `wordedit-${Date.now()}`,
      originalName: `${baseName}.docx`,
      convertedName: filename,
      originalFormat: "docx",
      targetFormat: format,
      timestamp: Date.now(),
      content: plainText,
      dataUrl: dataUrl,
      size: dataUrl.length,
    };

    onSaveResult(historyItem);
    alert(`Word Document saved as "${filename}"! Viewable in Results & History panel.`);
  };

  /* ---------------- EXCEL SPREADSHEET ACTIONS ---------------- */
  const updateCell = (rowIndex: number, colIndex: number, val: string) => {
    const newData = [...gridData];
    newData[rowIndex][colIndex] = val;
    setGridData(newData);
  };

  const addRow = () => {
    const colCount = gridData[0]?.length || 4;
    const newRow = new Array(colCount).fill("");
    setGridData([...gridData, newRow]);
  };

  const deleteRow = (rowIndex: number) => {
    if (gridData.length <= 1) return;
    setGridData(gridData.filter((_, idx) => idx !== rowIndex));
  };

  const addCol = () => {
    const newData = gridData.map((row, idx) => [
      ...row,
      idx === 0 ? `Column ${row.length + 1}` : "",
    ]);
    setGridData(newData);
  };

  const deleteCol = (colIndex: number) => {
    if (gridData[0].length <= 1) return;
    const newData = gridData.map((row) => row.filter((_, idx) => idx !== colIndex));
    setGridData(newData);
  };

  const handleExportExcel = (format: "csv" | "xlsx" | "json" | "html") => {
    const baseName = sheetTitle || "Spreadsheet";
    const filename = `${baseName}.${format}`;

    let csvContent = gridData.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    let dataUrl = "";

    if (format === "csv") {
      dataUrl = `data:text/csv;base64,${btoa(csvContent)}`;
    } else if (format === "xlsx" || format === "html") {
      const tableHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>table { border-collapse: collapse; width: 100%; font-family: sans-serif; } th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; } th { background-color: #f1f5f9; font-weight: bold; }</style></head><body><table>${gridData
        .map(
          (row, rIdx) =>
            `<tr>${row
              .map((cell) =>
                rIdx === 0 ? `<th>${cell}</th>` : `<td>${cell}</td>`
              )
              .join("")}</tr>`
        )
        .join("")}</table></body></html>`;
      dataUrl = `data:application/vnd.ms-excel;charset=utf-8,${encodeURIComponent(tableHtml)}`;
    } else {
      // JSON
      const headers = gridData[0];
      const jsonRows = gridData.slice(1).map((row) => {
        const obj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          obj[h || `col_${idx}`] = row[idx] || "";
        });
        return obj;
      });
      const jsonStr = JSON.stringify(jsonRows, null, 2);
      dataUrl = `data:application/json;base64,${btoa(jsonStr)}`;
    }

    const historyItem: ConversionHistoryItem = {
      id: `exceledit-${Date.now()}`,
      originalName: `${baseName}.xlsx`,
      convertedName: filename,
      originalFormat: "xlsx",
      targetFormat: format,
      timestamp: Date.now(),
      content: csvContent,
      dataUrl: dataUrl,
      size: csvContent.length,
    };

    onSaveResult(historyItem);
    alert(`Excel Spreadsheet saved as "${filename}"! Viewable in Results & History panel.`);
  };

  /* ---------------- POWERPOINT SLIDE ACTIONS ---------------- */
  const updateSlide = (field: keyof SlideItem, value: any) => {
    const updated = [...slides];
    updated[activeSlideIndex] = { ...updated[activeSlideIndex], [field]: value };
    setSlides(updated);
  };

  const updateBullet = (bIndex: number, val: string) => {
    const current = slides[activeSlideIndex];
    const newBullets = [...current.bullets];
    newBullets[bIndex] = val;
    updateSlide("bullets", newBullets);
  };

  const addBullet = () => {
    const current = slides[activeSlideIndex];
    updateSlide("bullets", [...current.bullets, "New Key Point Item"]);
  };

  const removeBullet = (bIndex: number) => {
    const current = slides[activeSlideIndex];
    updateSlide(
      "bullets",
      current.bullets.filter((_, idx) => idx !== bIndex)
    );
  };

  const addSlide = () => {
    const newSlide: SlideItem = {
      id: `slide-${Date.now()}`,
      title: "New Presentation Slide",
      subtitle: "Enter slide overview or subtitle here",
      bullets: ["First key takeaway", "Second important metric"],
      theme: "blue",
    };
    setSlides([...slides, newSlide]);
    setActiveSlideIndex(slides.length);
  };

  const deleteSlide = (sIndex: number) => {
    if (slides.length <= 1) return;
    const newSlides = slides.filter((_, idx) => idx !== sIndex);
    setSlides(newSlides);
    setActiveSlideIndex(Math.max(0, sIndex - 1));
  };

  const handleExportPowerPoint = (format: "pptx" | "pdf" | "html" | "json") => {
    const baseName = presentationTitle || "Presentation";
    const filename = `${baseName}.${format}`;

    const slidesHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${baseName}</title><style>
      body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #0f172a; color: white; }
      .slide { width: 90%; max-width: 900px; height: 500px; margin: 30px auto; padding: 50px; border-radius: 20px; box-sizing: border-box; display: flex; flex-col; justify-content: center; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
      .theme-blue { background: linear-gradient(135deg, #1e3a8a, #3b82f6); }
      .theme-emerald { background: linear-gradient(135deg, #064e3b, #10b981); }
      .theme-purple { background: linear-gradient(135deg, #4c1d95, #8b5cf6); }
      .theme-dark { background: linear-gradient(135deg, #0f172a, #334155); }
      .theme-crimson { background: linear-gradient(135deg, #881337, #f43f5e); }
      h1 { font-size: 38px; margin-bottom: 10px; }
      p.sub { font-size: 20px; opacity: 0.9; margin-bottom: 30px; }
      ul { font-size: 18px; line-height: 1.8; }
    </style></head><body>${slides
      .map(
        (s) => `<div class="slide theme-${s.theme}">
      <h1>${s.title}</h1>
      <p class="sub">${s.subtitle}</p>
      <ul>${s.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
    </div>`
      )
      .join("")}</body></html>`;

    const dataUrl = `data:application/vnd.ms-powerpoint;charset=utf-8,${encodeURIComponent(slidesHtml)}`;
    const summaryText = `[Presentation: ${slides.length} slides]\n${slides
      .map((s, i) => `Slide ${i + 1}: ${s.title}\nSubtitle: ${s.subtitle}\n- ${s.bullets.join("\n- ")}`)
      .join("\n\n")}`;

    const historyItem: ConversionHistoryItem = {
      id: `ptextedit-${Date.now()}`,
      originalName: `${baseName}.pptx`,
      convertedName: filename,
      originalFormat: "pptx",
      targetFormat: format,
      timestamp: Date.now(),
      content: summaryText,
      dataUrl: dataUrl,
      size: dataUrl.length,
    };

    onSaveResult(historyItem);
    alert(`PowerPoint Presentation saved as "${filename}"! Viewable in Results & History panel.`);
  };

  /* ---------------- TEXT / MARKDOWN ACTIONS ---------------- */
  const handleExportText = (format: "txt" | "md" | "html" | "json") => {
    const baseName = textTitle || "Document";
    const filename = `${baseName}.${format}`;
    const dataUrl = `data:text/plain;base64,${btoa(textContent)}`;

    const historyItem: ConversionHistoryItem = {
      id: `textedit-${Date.now()}`,
      originalName: `${baseName}.txt`,
      convertedName: filename,
      originalFormat: "txt",
      targetFormat: format,
      timestamp: Date.now(),
      content: textContent,
      dataUrl: dataUrl,
      size: textContent.length,
    };

    onSaveResult(historyItem);
    alert(`Text document saved as "${filename}"! Viewable in Results & History panel.`);
  };

  /* ---------------- IMAGE RESIZER ACTIONS ---------------- */
  const handleResizeImage = () => {
    const targetFile = imageFiles.find((f) => f.id === selectedImageId);
    if (!targetFile) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = targetFile.dataUrl;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = imgWidth;
      canvas.height = imgHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.filter = `brightness(${imgBrightness}%) contrast(${imgContrast}%)`;

      if (imgRotation !== 0) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((imgRotation * Math.PI) / 180);
        ctx.drawImage(img, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
      } else {
        ctx.drawImage(img, 0, 0, imgWidth, imgHeight);
      }

      const outputDataUrl = canvas.toDataURL("image/png");
      setResizedPreview(outputDataUrl);

      const historyItem: ConversionHistoryItem = {
        id: `imgresize-${Date.now()}`,
        originalName: targetFile.name,
        convertedName: `edited_${imgWidth}x${imgHeight}_${targetFile.name.replace(/\.[^/.]+$/, "")}.png`,
        originalFormat: targetFile.extension,
        targetFormat: "png",
        timestamp: Date.now(),
        content: `[Edited image ${imgWidth}x${imgHeight}px, rotation ${imgRotation}°]`,
        dataUrl: outputDataUrl,
        size: Math.round(outputDataUrl.length * 0.75),
      };

      onSaveResult(historyItem);
      alert(`Edited graphic saved as "${historyItem.convertedName}"! Viewable in Results & History panel.`);
    };
  };

  const getThemeClass = (theme: SlideItem["theme"]) => {
    switch (theme) {
      case "emerald":
        return "bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-emerald-50";
      case "purple":
        return "bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 text-purple-50";
      case "dark":
        return "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-slate-100";
      case "crimson":
        return "bg-gradient-to-br from-rose-900 via-rose-800 to-slate-900 text-rose-50";
      default:
        return "bg-gradient-to-br from-blue-900 via-indigo-800 to-slate-900 text-blue-50";
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 animate-fade-in" id="editor-page">
      {/* Top Banner & Tool Type Switcher */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-xs shrink-0">
            <FileEdit className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-slate-900 dark:text-slate-100 text-lg md:text-xl tracking-tight">
              Document & Office Editor Studio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Create and edit Word documents, Excel spreadsheets, PowerPoint presentations, Text files, and Images live in your browser.
            </p>
          </div>
        </div>

        {/* File Import Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportLocalFile}
            className="hidden"
            accept=".docx,.doc,.xlsx,.xls,.csv,.tsv,.pptx,.ppt,.pdf,.txt,.md,.json,.xml,.yaml,.png,.jpg,.jpeg,.webp,.svg"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer transition-all"
            id="editor-import-file-btn"
            title="Import Word, Excel, PowerPoint, Text or Image files directly to edit"
          >
            <Upload className="w-4 h-4" />
            <span>Import File to Edit</span>
          </button>

          {/* Quick File Import from Active Queue */}
          {files.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                Queue Files:
              </span>
              <select
                onChange={(e) => e.target.value && handleLoadQueueFile(e.target.value)}
                defaultValue=""
                className="text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5 text-slate-800 dark:text-slate-100 outline-none"
              >
                <option value="" disabled>
                  Select from queue...
                </option>
                {files.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} (.{f.extension})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: "word" as EditorType, label: "Word Document (.docx)", icon: FileText, color: "text-blue-600" },
          { id: "excel" as EditorType, label: "Excel Spreadsheet (.xlsx)", icon: FileSpreadsheet, color: "text-emerald-600" },
          { id: "powerpoint" as EditorType, label: "PowerPoint Presentation (.pptx)", icon: Presentation, color: "text-amber-600" },
          { id: "text" as EditorType, label: "Text & Markdown (.txt / .md)", icon: FileEdit, color: "text-violet-600" },
          { id: "image" as EditorType, label: "Image Canvas Resizer", icon: ImageIcon, color: "text-pink-600" },
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = editorType === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setEditorType(tab.id)}
              className={`px-4 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-slate-900 dark:bg-slate-800 text-white shadow-xs"
                  : "bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800"
              }`}
            >
              <IconComp className={`w-4 h-4 ${isActive ? "text-white" : tab.color}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ---------------- 1. WORD DOCUMENT EDITOR ---------------- */}
      {editorType === "word" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs font-semibold text-slate-500">Document Title:</span>
              <input
                type="text"
                value={wordTitle}
                onChange={(e) => setWordTitle(e.target.value)}
                className="text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none w-60"
              />
              <span className="text-xs font-mono text-slate-400">.docx</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExportWord("docx")}
                className="text-xs font-semibold px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Word (.docx)
              </button>
              <button
                onClick={() => handleExportWord("html")}
                className="text-xs font-semibold px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-xl cursor-pointer"
              >
                Export HTML
              </button>
            </div>
          </div>

          {/* Formatting Toolbar */}
          <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => execWordCommand("bold")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              onClick={() => execWordCommand("italic")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              onClick={() => execWordCommand("underline")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Underline"
            >
              <Underline className="w-4 h-4" />
            </button>
            <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1" />

            <button
              onClick={() => execWordCommand("formatBlock", "<h1>")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Heading 1"
            >
              <Heading1 className="w-4 h-4" />
            </button>
            <button
              onClick={() => execWordCommand("formatBlock", "<h2>")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Heading 2"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1" />

            <button
              onClick={() => execWordCommand("insertUnorderedList")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Bullet List"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => execWordCommand("insertOrderedList")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Numbered List"
            >
              <ListOrdered className="w-4 h-4" />
            </button>
            <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1" />

            <button
              onClick={() => execWordCommand("justifyLeft")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Align Left"
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => execWordCommand("justifyCenter")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Align Center"
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button
              onClick={() => execWordCommand("justifyRight")}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Align Right"
            >
              <AlignRight className="w-4 h-4" />
            </button>
          </div>

          {/* Search & Replace */}
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 rounded-xl text-xs">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Find text..."
                value={searchTermWord}
                onChange={(e) => setSearchTermWord(e.target.value)}
                className="bg-transparent outline-none w-full text-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="flex-1 flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 rounded-xl text-xs">
              <Scissors className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Replace with..."
                value={replaceTermWord}
                onChange={(e) => setReplaceTermWord(e.target.value)}
                className="bg-transparent outline-none w-full text-slate-800 dark:text-slate-100"
              />
            </div>
            <button
              onClick={handleSearchReplaceWord}
              className="text-xs font-semibold px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl shrink-0 cursor-pointer"
            >
              Replace
            </button>
          </div>

          {/* WYSIWYG Editable Word Canvas */}
          <div className="bg-slate-100 dark:bg-slate-950 p-4 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 min-h-[400px] flex justify-center">
            <div
              contentEditable
              suppressContentEditableWarning
              onInput={(e) => setWordContent(e.currentTarget.innerHTML)}
              dangerouslySetInnerHTML={{ __html: wordContent }}
              className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-8 md:p-12 rounded-xl shadow-md max-w-3xl w-full min-h-[450px] outline-none prose prose-slate dark:prose-invert font-sans text-sm leading-relaxed"
            />
          </div>
        </div>
      )}

      {/* ---------------- 2. EXCEL SPREADSHEET EDITOR ---------------- */}
      {editorType === "excel" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs font-semibold text-slate-500">Spreadsheet Title:</span>
              <input
                type="text"
                value={sheetTitle}
                onChange={(e) => setSheetTitle(e.target.value)}
                className="text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none w-60"
              />
              <span className="text-xs font-mono text-slate-400">.xlsx</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={addRow}
                className="text-xs font-semibold px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
              <button
                onClick={addCol}
                className="text-xs font-semibold px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Column
              </button>
              <button
                onClick={() => handleExportExcel("xlsx")}
                className="text-xs font-semibold px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Excel (.xlsx)
              </button>
              <button
                onClick={() => handleExportExcel("csv")}
                className="text-xs font-semibold px-3 py-1.5 bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 rounded-xl cursor-pointer"
              >
                Export CSV
              </button>
            </div>
          </div>

          {/* Interactive Spreadsheet Grid Table */}
          <div className="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-xl max-h-[500px]">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700">
                  <th className="p-2.5 w-10 text-center font-mono text-[10px] text-slate-400">#</th>
                  {gridData[0]?.map((headerCell, cIdx) => (
                    <th key={cIdx} className="p-2 border-r border-slate-200 dark:border-slate-700 min-w-[120px]">
                      <div className="flex items-center justify-between gap-1">
                        <input
                          type="text"
                          value={headerCell}
                          onChange={(e) => updateCell(0, cIdx, e.target.value)}
                          className="bg-transparent font-bold text-slate-900 dark:text-slate-100 outline-none w-full"
                        />
                        {gridData[0].length > 1 && (
                          <button
                            onClick={() => deleteCol(cIdx)}
                            className="text-slate-400 hover:text-rose-500 p-0.5"
                            title="Delete Column"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="p-2 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {gridData.slice(1).map((row, rIdx) => {
                  const actualRowIndex = rIdx + 1;
                  return (
                    <tr
                      key={actualRowIndex}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                    >
                      <td className="p-2 text-center font-mono text-[10px] text-slate-400 bg-slate-50 dark:bg-slate-950">
                        {actualRowIndex}
                      </td>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-1 border-r border-slate-200/60 dark:border-slate-800">
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => updateCell(actualRowIndex, cIdx, e.target.value)}
                            className="w-full p-1.5 text-xs bg-transparent outline-none focus:bg-white dark:focus:bg-slate-800 rounded text-slate-800 dark:text-slate-100"
                          />
                        </td>
                      ))}
                      <td className="p-2 text-center">
                        <button
                          onClick={() => deleteRow(actualRowIndex)}
                          className="text-slate-400 hover:text-rose-500"
                          title="Delete Row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------- 3. POWERPOINT PRESENTATION EDITOR ---------------- */}
      {editorType === "powerpoint" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs font-semibold text-slate-500">Presentation Deck:</span>
              <input
                type="text"
                value={presentationTitle}
                onChange={(e) => setPresentationTitle(e.target.value)}
                className="text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none w-60"
              />
              <span className="text-xs font-mono text-slate-400">.pptx</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFullscreenSlides(true)}
                className="text-xs font-semibold px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Present Deck
              </button>
              <button
                onClick={() => handleExportPowerPoint("pptx")}
                className="text-xs font-semibold px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export PowerPoint (.pptx)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Slide Navigation Sidebar */}
            <div className="md:col-span-4 space-y-3 border-r border-slate-100 dark:border-slate-800 pr-0 md:pr-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Slides ({slides.length})
                </span>
                <button
                  onClick={addSlide}
                  className="text-xs font-semibold px-2.5 py-1 bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Slide
                </button>
              </div>

              <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                {slides.map((s, idx) => (
                  <div
                    key={s.id}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      activeSlideIndex === idx
                        ? "border-amber-500 bg-amber-50/30 dark:bg-amber-950/30 shadow-2xs"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {s.title || "Untitled Slide"}
                      </span>
                    </div>

                    {slides.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSlide(idx);
                        }}
                        className="text-slate-400 hover:text-rose-500 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Slide Editor & Visual Preview Canvas */}
            <div className="md:col-span-8 space-y-4">
              {slides[activeSlideIndex] && (
                <>
                  {/* Theme Selector */}
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-3 rounded-xl">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Slide Theme:
                    </span>
                    <div className="flex gap-2">
                      {(
                        [
                          { id: "blue", label: "Blue" },
                          { id: "emerald", label: "Emerald" },
                          { id: "purple", label: "Purple" },
                          { id: "dark", label: "Dark" },
                          { id: "crimson", label: "Crimson" },
                        ] as const
                      ).map((thm) => (
                        <button
                          key={thm.id}
                          onClick={() => updateSlide("theme", thm.id)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer ${
                            slides[activeSlideIndex].theme === thm.id
                              ? "bg-amber-500 text-white border-amber-500"
                              : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {thm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Visual Slide Preview Card */}
                  <div
                    className={`p-6 sm:p-10 rounded-2xl shadow-xl min-h-[280px] flex flex-col justify-center space-y-3 transition-all ${getThemeClass(
                      slides[activeSlideIndex].theme
                    )}`}
                  >
                    <input
                      type="text"
                      value={slides[activeSlideIndex].title}
                      onChange={(e) => updateSlide("title", e.target.value)}
                      className="text-xl sm:text-2xl font-display font-extrabold bg-transparent border-b border-white/20 outline-none w-full text-white placeholder-white/50"
                      placeholder="Slide Title..."
                    />
                    <input
                      type="text"
                      value={slides[activeSlideIndex].subtitle}
                      onChange={(e) => updateSlide("subtitle", e.target.value)}
                      className="text-sm font-medium opacity-90 bg-transparent border-b border-white/10 outline-none w-full text-white placeholder-white/40"
                      placeholder="Slide Subtitle..."
                    />

                    {/* Bullet points */}
                    <div className="pt-3 space-y-2">
                      {slides[activeSlideIndex].bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-white shrink-0" />
                          <input
                            type="text"
                            value={bullet}
                            onChange={(e) => updateBullet(bIdx, e.target.value)}
                            className="text-xs sm:text-sm bg-transparent outline-none w-full text-white/95"
                          />
                          <button
                            onClick={() => removeBullet(bIdx)}
                            className="text-white/40 hover:text-white"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={addBullet}
                        className="text-xs font-semibold opacity-80 hover:opacity-100 flex items-center gap-1 pt-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Bullet Point
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- 4. TEXT & MARKDOWN EDITOR ---------------- */}
      {editorType === "text" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs font-semibold text-slate-500">File Name:</span>
              <input
                type="text"
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
                className="text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none w-60"
              />
              <span className="text-xs font-mono text-slate-400">.md / .txt</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExportText("md")}
                className="text-xs font-semibold px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Markdown (.md)
              </button>
              <button
                onClick={() => handleExportText("txt")}
                className="text-xs font-semibold px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl cursor-pointer"
              >
                Export TXT
              </button>
            </div>
          </div>

          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            rows={14}
            className="w-full text-xs p-4 border border-slate-200 dark:border-slate-700 rounded-2xl font-mono bg-slate-900 text-slate-100 outline-none leading-relaxed focus:border-violet-500 shadow-inner"
          />
        </div>
      )}

      {/* ---------------- 5. IMAGE CANVAS RESIZER ---------------- */}
      {editorType === "image" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-xs space-y-4">
          {imageFiles.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
              <ImageIcon className="w-10 h-10 text-pink-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                No image files in queue
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Upload a PNG, JPG, or SVG file in the Converter Hub to open it in this editor.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Select Graphic File
                  </label>
                  <select
                    value={selectedImageId}
                    onChange={(e) => setSelectedImageId(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none"
                  >
                    {imageFiles.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} (.{f.extension})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Width (px)
                    </label>
                    <input
                      type="number"
                      value={imgWidth}
                      onChange={(e) => setImgWidth(Number(e.target.value))}
                      className="w-full text-xs p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl font-mono bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Height (px)
                    </label>
                    <input
                      type="number"
                      value={imgHeight}
                      onChange={(e) => setImgHeight(Number(e.target.value))}
                      className="w-full text-xs p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl font-mono bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleResizeImage}
                  className="text-xs font-semibold px-5 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" /> Resize & Process Image
                </button>
              </div>

              {resizedPreview && (
                <div className="p-4 bg-slate-900 rounded-2xl text-center">
                  <img src={resizedPreview} alt="Resized output" className="max-h-60 mx-auto rounded-lg shadow-md" />
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Slide Presentation Fullscreen Modal */}
      {isFullscreenSlides && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between p-6 animate-fade-in">
          <div className="flex items-center justify-between text-white">
            <span className="text-xs font-mono font-bold">
              Slide {activeSlideIndex + 1} of {slides.length}
            </span>
            <button
              onClick={() => setIsFullscreenSlides(false)}
              className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-white text-xs font-semibold"
            >
              Exit Presentation Mode
            </button>
          </div>

          <div
            className={`max-w-4xl w-full mx-auto p-12 sm:p-16 rounded-3xl shadow-2xl flex flex-col justify-center space-y-6 ${getThemeClass(
              slides[activeSlideIndex].theme
            )}`}
          >
            <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight">
              {slides[activeSlideIndex].title}
            </h1>
            <p className="text-lg sm:text-xl font-medium opacity-90">
              {slides[activeSlideIndex].subtitle}
            </p>
            <ul className="space-y-3 pt-4 text-base sm:text-xl font-light">
              {slides[activeSlideIndex].bullets.map((b, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-white shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-center gap-4 text-white">
            <button
              disabled={activeSlideIndex === 0}
              onClick={() => setActiveSlideIndex(activeSlideIndex - 1)}
              className="px-6 py-2 bg-slate-800 disabled:opacity-30 rounded-xl font-semibold text-xs cursor-pointer"
            >
              Previous Slide
            </button>
            <button
              disabled={activeSlideIndex === slides.length - 1}
              onClick={() => setActiveSlideIndex(activeSlideIndex + 1)}
              className="px-6 py-2 bg-amber-600 disabled:opacity-30 rounded-xl font-semibold text-xs cursor-pointer"
            >
              Next Slide
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
