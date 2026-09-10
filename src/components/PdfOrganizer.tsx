import React, { useState, useEffect, useRef } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import * as pdfjsLib from "pdfjs-dist";
import JSZip from "jszip";
import {
  File,
  ArrowUp,
  ArrowDown,
  Trash2,
  Check,
  AlertCircle,
  Save,
  Sliders,
  RefreshCw,
  Undo,
  RotateCw,
  ZoomIn,
  Plus,
  Download,
  Archive,
  CheckSquare,
  Square,
  X,
  FileText,
} from "lucide-react";

// Configure pdf.js worker using reliable CDN matching version
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

interface PdfOrganizerProps {
  fileName: string;
  base64Data: string;
  onClose: () => void;
  onSave: (newBase64: string, newSize: number, newName?: string) => void;
}

interface PdfSourceDoc {
  id: string;
  name: string;
  buffer: ArrayBuffer;
  pdfjsDoc: any;
}

interface PageItem {
  id: string;
  sourceDocId: string;
  sourceDocName: string;
  pageIndex: number; // 0-based page index in source PDF
  rotation: number; // 0, 90, 180, 270
}

export default function PdfOrganizer({
  fileName,
  base64Data,
  onClose,
  onSave,
}: PdfOrganizerProps) {
  const [sources, setSources] = useState<PdfSourceDoc[]>([]);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sequenceInput, setSequenceInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);

  // Modal zoom preview state
  const [zoomModalPage, setZoomModalPage] = useState<{
    sourceDocId: string;
    pageIndex: number;
    rotation: number;
    displayIndex: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load initial PDF
  useEffect(() => {
    async function loadInitialPdf() {
      try {
        setLoading(true);
        setError(null);

        const binaryString = atob(base64Data);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const buffer = bytes.buffer;

        // Load pdfjs doc
        const pdfjsDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buffer.slice(0)) }).promise;
        const srcId = `doc-initial-${Date.now()}`;

        const initialSource: PdfSourceDoc = {
          id: srcId,
          name: fileName,
          buffer: buffer,
          pdfjsDoc: pdfjsDoc,
        };

        const count = pdfjsDoc.numPages;
        const initialPages: PageItem[] = Array.from({ length: count }, (_, i) => ({
          id: `page-${srcId}-${i}-${Math.random().toString(36).substring(2, 6)}`,
          sourceDocId: srcId,
          sourceDocName: fileName,
          pageIndex: i,
          rotation: 0,
        }));

        setSources([initialSource]);
        setPages(initialPages);
      } catch (err: any) {
        console.error("Error parsing PDF:", err);
        setError("Could not parse PDF. Make sure it is a valid, unencrypted PDF file.");
      } finally {
        setLoading(false);
      }
    }

    loadInitialPdf();
  }, [base64Data, fileName]);

  // Append extra PDF file for merging
  const handleAddMorePdfs = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    try {
      setLoading(true);
      const filesArr: File[] = Array.from(e.target.files);
      const newSources: PdfSourceDoc[] = [];
      const newPagesToAdd: PageItem[] = [];

      for (const file of filesArr) {
        const buffer = await file.arrayBuffer();
        const pdfjsDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buffer.slice(0)) }).promise;
        const srcId = `doc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

        const sourceDoc: PdfSourceDoc = {
          id: srcId,
          name: file.name,
          buffer: buffer,
          pdfjsDoc: pdfjsDoc,
        };
        newSources.push(sourceDoc);

        for (let i = 0; i < pdfjsDoc.numPages; i++) {
          newPagesToAdd.push({
            id: `page-${srcId}-${i}-${Math.random().toString(36).substring(2, 6)}`,
            sourceDocId: srcId,
            sourceDocName: file.name,
            pageIndex: i,
            rotation: 0,
          });
        }
      }

      setSources((prev) => [...prev, ...newSources]);
      setPages((prev) => [...prev, ...newPagesToAdd]);
    } catch (err: any) {
      alert("Error adding PDF file: " + err.message);
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Reordering helpers
  const movePage = (index: number, direction: "up" | "down") => {
    const newPages = [...pages];
    if (direction === "up" && index > 0) {
      const temp = newPages[index];
      newPages[index] = newPages[index - 1];
      newPages[index - 1] = temp;
    } else if (direction === "down" && index < newPages.length - 1) {
      const temp = newPages[index];
      newPages[index] = newPages[index + 1];
      newPages[index + 1] = temp;
    }
    setPages(newPages);
  };

  const rotatePage = (index: number) => {
    setPages((prev) =>
      prev.map((p, i) =>
        i === index ? { ...p, rotation: (p.rotation + 90) % 360 } : p
      )
    );
  };

  const deletePage = (index: number) => {
    if (pages.length <= 1) {
      alert("A PDF document must contain at least 1 page.");
      return;
    }
    const pageId = pages[index].id;
    setPages((prev) => prev.filter((_, i) => i !== index));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(pageId);
      return next;
    });
  };

  const resetPages = async () => {
    if (sources.length === 0) return;
    const firstSource = sources[0];
    const pdfjsDoc = firstSource.pdfjsDoc;
    const initialPages: PageItem[] = Array.from({ length: pdfjsDoc.numPages }, (_, i) => ({
      id: `page-${firstSource.id}-${i}-${Math.random().toString(36).substring(2, 6)}`,
      sourceDocId: firstSource.id,
      sourceDocName: firstSource.name,
      pageIndex: i,
      rotation: 0,
    }));
    setSources([firstSource]);
    setPages(initialPages);
    setSelectedIds(new Set());
    setSequenceInput("");
  };

  // Selection toggle
  const toggleSelectPage = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllPages = () => {
    if (selectedIds.size === pages.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pages.map((p) => p.id)));
    }
  };

  // Custom Sequence Parsing (e.g., "1, 3, 2, 4-6")
  const applyCustomSequence = () => {
    if (!sequenceInput.trim()) return;

    try {
      const parts = sequenceInput.split(",");
      const targetIndices: number[] = [];
      const totalPages = pages.length;

      for (let part of parts) {
        part = part.trim();
        if (part.includes("-")) {
          const rangeParts = part.split("-");
          const start = parseInt(rangeParts[0].trim(), 10);
          const end = parseInt(rangeParts[1].trim(), 10);

          if (isNaN(start) || isNaN(end)) {
            throw new Error(`Invalid range: ${part}`);
          }

          const step = start <= end ? 1 : -1;
          for (let i = start; step > 0 ? i <= end : i >= end; i += step) {
            const index0 = i - 1;
            if (index0 >= 0 && index0 < totalPages) {
              targetIndices.push(index0);
            }
          }
        } else {
          const pageNum = parseInt(part, 10);
          if (isNaN(pageNum)) {
            throw new Error(`Invalid page number: ${part}`);
          }
          const index0 = pageNum - 1;
          if (index0 >= 0 && index0 < totalPages) {
            targetIndices.push(index0);
          }
        }
      }

      if (targetIndices.length === 0) {
        alert("The custom sequence produced no valid page matches.");
        return;
      }

      const reorderedPages = targetIndices.map((idx, i) => {
        const orig = pages[idx];
        return {
          ...orig,
          id: `page-seq-${i}-${Math.random().toString(36).substring(2, 6)}`,
        };
      });

      setPages(reorderedPages);
      setSelectedIds(new Set());
    } catch (err: any) {
      alert(`Error parsing sequence: ${err.message}. Example format: "1, 3, 2" or "1-4, 6".`);
    }
  };

  // Build and save PDF (All pages or Selected pages)
  const handleSavePdf = async (onlySelected: boolean = false) => {
    try {
      setSaving(true);

      const targetPages = onlySelected
        ? pages.filter((p) => selectedIds.has(p.id))
        : pages;

      if (targetPages.length === 0) {
        alert("No pages selected to export.");
        setSaving(false);
        return;
      }

      const destDoc = await PDFDocument.create();

      // Cache loaded pdf-lib documents
      const pdfLibMap = new Map<string, PDFDocument>();
      for (const src of sources) {
        const doc = await PDFDocument.load(src.buffer.slice(0));
        pdfLibMap.set(src.id, doc);
      }

      for (const p of targetPages) {
        const srcDoc = pdfLibMap.get(p.sourceDocId);
        if (!srcDoc) continue;

        const [copiedPage] = await destDoc.copyPages(srcDoc, [p.pageIndex]);

        if (p.rotation !== 0) {
          const currAngle = copiedPage.getRotation().angle;
          copiedPage.setRotation(degrees((currAngle + p.rotation) % 360));
        }

        destDoc.addPage(copiedPage);
      }

      const pdfBytes = await destDoc.save();

      // Convert bytes to base64
      let binary = "";
      const lenBytes = pdfBytes.byteLength;
      for (let i = 0; i < lenBytes; i++) {
        binary += String.fromCharCode(pdfBytes[i]);
      }
      const newBase64 = btoa(binary);

      const isMultiSource = sources.length > 1;
      const finalName = isMultiSource
        ? `merged_${fileName}`
        : onlySelected
        ? `selected_${fileName}`
        : fileName;

      onSave(newBase64, pdfBytes.byteLength, finalName);
    } catch (err: any) {
      console.error("Failed to build PDF:", err);
      alert("Error saving PDF layout: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Export High-Resolution PNGs in a ZIP file
  const handleExportPngZip = async (onlySelected: boolean = false) => {
    try {
      setExportingZip(true);

      const targetPages = onlySelected
        ? pages.filter((p) => selectedIds.has(p.id))
        : pages;

      if (targetPages.length === 0) {
        alert("No pages selected to export.");
        setExportingZip(false);
        return;
      }

      const zip = new JSZip();
      const sourcesMap = new Map<string, PdfSourceDoc>();
      sources.forEach((s) => sourcesMap.set(s.id, s));

      for (let i = 0; i < targetPages.length; i++) {
        const pageItem = targetPages[i];
        const src = sourcesMap.get(pageItem.sourceDocId);
        if (!src) continue;

        const pdfjsPage = await src.pdfjsDoc.getPage(pageItem.pageIndex + 1);

        // Render at high resolution (scale 3x for crisp output)
        const viewport = pdfjsPage.getViewport({
          scale: 3,
          rotation: pageItem.rotation,
        });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          await pdfjsPage.render({ canvasContext: ctx, viewport }).promise;
          const dataUrl = canvas.toDataURL("image/png");
          const base64Png = dataUrl.split(",")[1];
          zip.file(`page_${i + 1}_highres.png`, base64Png, { base64: true });
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const downloadUrl = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${fileName.replace(/\.pdf$/i, "")}_highres_pngs.zip`;
      link.click();
      URL.revokeObjectURL(downloadUrl);
    } catch (err: any) {
      console.error("Failed to export ZIP:", err);
      alert("Error generating ZIP archive: " + err.message);
    } finally {
      setExportingZip(false);
    }
  };

  const selectedCount = selectedIds.size;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 z-50">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-4xl w-full flex flex-col max-h-[92vh] animate-fade-in overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-slate-800 text-base flex items-center gap-2">
                PDF Page Organizer & High-Res Studio
              </h3>
              <p className="text-xs text-slate-400 font-sans truncate max-w-md">
                {fileName} {sources.length > 1 ? `(+${sources.length - 1} merged file)` : ""}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hidden multi-file upload input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleAddMorePdfs}
          accept="application/pdf"
          multiple
          className="hidden"
        />

        {/* Body Content */}
        {loading ? (
          <div className="flex-1 p-12 flex flex-col items-center justify-center">
            <RefreshCw className="w-9 h-9 text-indigo-600 animate-spin mb-3" />
            <p className="text-sm font-semibold text-slate-700 font-sans">
              Rendering PDF thumbnails & structure...
            </p>
          </div>
        ) : error ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
            <AlertCircle className="w-10 h-10 text-rose-500 mb-2" />
            <p className="text-sm font-semibold text-slate-700">{error}</p>
            <button
              onClick={onClose}
              className="mt-4 text-xs font-semibold px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
            >
              Close
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            {/* Control Bar */}
            <div className="p-3.5 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-2.5 items-center justify-between shrink-0">
              {/* Sequence input */}
              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <input
                  type="text"
                  value={sequenceInput}
                  onChange={(e) => setSequenceInput(e.target.value)}
                  placeholder="Custom Sequence (e.g. 1, 3, 2, 4-6)"
                  className="text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-800 flex-1 outline-none focus:border-indigo-500 font-mono shadow-2xs"
                />
                <button
                  onClick={applyCustomSequence}
                  className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-all shadow-2xs"
                >
                  Reorder
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                  title="Combine another PDF file into this document"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Merge PDF
                </button>

                <button
                  onClick={selectAllPages}
                  className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                >
                  {selectedIds.size === pages.length ? (
                    <CheckSquare className="w-3.5 h-3.5 text-indigo-600" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  {selectedIds.size === pages.length ? "Deselect All" : "Select All"}
                </button>

                <button
                  onClick={resetPages}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                  title="Reset to original document layout"
                >
                  <Undo className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Grid of Pages */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-100/50">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-slate-500">
                  Document Pages ({pages.length} total
                  {selectedCount > 0 ? `, ${selectedCount} selected` : ""})
                </p>
                <span className="text-[10px] text-slate-400 italic">
                  Tip: Rotate, reorder, or select pages to download individually/batch.
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {pages.map((page, index) => {
                  const isSelected = selectedIds.has(page.id);
                  const source = sources.find((s) => s.id === page.sourceDocId);

                  return (
                    <div
                      key={page.id}
                      className={`relative bg-white border rounded-xl p-2.5 flex flex-col items-center shadow-xs transition-all group ${
                        isSelected
                          ? "border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/20"
                          : "border-slate-200 hover:border-indigo-200 hover:shadow-md"
                      }`}
                    >
                      {/* Selection Checkbox Badge */}
                      <button
                        onClick={() => toggleSelectPage(page.id)}
                        className={`absolute top-2 left-2 z-10 w-5 h-5 rounded-md flex items-center justify-center transition-all ${
                          isSelected
                            ? "bg-indigo-600 text-white shadow-2xs"
                            : "bg-slate-900/40 text-white opacity-0 group-hover:opacity-100"
                        }`}
                        title="Toggle selection"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>

                      {/* Display Page Number */}
                      <div className="absolute top-2 right-2 z-10 font-mono text-[10px] font-bold bg-slate-900/70 text-white px-1.5 py-0.5 rounded-md backdrop-blur-2xs">
                        Page {index + 1}
                      </div>

                      {/* Thumbnail Canvas Render */}
                      <div className="w-full h-44 bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden border border-slate-100 my-1 relative">
                        {source && (
                          <PageThumbnailCanvas
                            pdfjsDoc={source.pdfjsDoc}
                            pageIndex={page.pageIndex}
                            rotation={page.rotation}
                          />
                        )}

                        {/* Hover Overlay with Zoom */}
                        <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[1px]">
                          <button
                            onClick={() =>
                              setZoomModalPage({
                                sourceDocId: page.sourceDocId,
                                pageIndex: page.pageIndex,
                                rotation: page.rotation,
                                displayIndex: index + 1,
                              })
                            }
                            className="p-2 bg-white text-slate-800 rounded-full shadow-lg hover:scale-105 transition-transform"
                            title="Zoom Page Preview"
                          >
                            <ZoomIn className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Source Info */}
                      <div className="w-full text-center mt-1">
                        <span className="text-[10px] text-slate-400 truncate block px-1" title={page.sourceDocName}>
                          Src: #{page.pageIndex + 1} {sources.length > 1 ? `(${page.sourceDocName})` : ""}
                        </span>
                      </div>

                      {/* Page Controls Toolbar */}
                      <div className="w-full mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={() => movePage(index, "up")}
                            disabled={index === 0}
                            className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded disabled:opacity-20 transition-all"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => movePage(index, "down")}
                            disabled={index === pages.length - 1}
                            className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded disabled:opacity-20 transition-all"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={() => rotatePage(index)}
                            className="p-1 text-slate-400 hover:text-amber-600 hover:bg-slate-100 rounded transition-all"
                            title="Rotate 90°"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deletePage(index)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded transition-all"
                            title="Delete Page"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer Exports */}
            <div className="p-4 border-t border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <div className="text-xs text-slate-500 font-sans text-center sm:text-left">
                {selectedCount > 0 ? (
                  <span className="font-medium text-indigo-600">
                    {selectedCount} page{selectedCount > 1 ? "s" : ""} selected for export
                  </span>
                ) : (
                  <span>Ready to save updated PDF or export high-res PNGs</span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-end">
                {/* High-Res PNG ZIP Export */}
                <button
                  onClick={() => handleExportPngZip(selectedCount > 0)}
                  disabled={exportingZip || saving}
                  className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50"
                  title="Convert pages to high-resolution PNG images in a ZIP archive"
                >
                  {exportingZip ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-600" />
                  ) : (
                    <Archive className="w-3.5 h-3.5 text-slate-600" />
                  )}
                  {selectedCount > 0 ? "Export Selected as PNG (ZIP)" : "Export All as PNG (ZIP)"}
                </button>

                {/* PDF Save Button */}
                <button
                  onClick={() => handleSavePdf(selectedCount > 0)}
                  disabled={saving || exportingZip}
                  className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Building PDF...
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      {selectedCount > 0 ? "Save Selected PDF" : "Save PDF Layout"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Zoom Modal Preview */}
      {zoomModalPage && (
        <ZoomModal
          sources={sources}
          zoomModalPage={zoomModalPage}
          onClose={() => setZoomModalPage(null)}
        />
      )}
    </div>
  );
}

// Subcomponent: Render PDF page on canvas
function PageThumbnailCanvas({
  pdfjsDoc,
  pageIndex,
  rotation,
}: {
  pdfjsDoc: any;
  pageIndex: number;
  rotation: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    let active = true;

    async function renderThumbnail() {
      if (!pdfjsDoc || !canvasRef.current) return;

      // Cancel any ongoing render task on this canvas before starting a new one
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
        renderTaskRef.current = null;
      }

      try {
        setLoading(true);
        const page = await pdfjsDoc.getPage(pageIndex + 1);
        if (!active || !canvasRef.current) return;

        const viewport = page.getViewport({ scale: 0.35, rotation });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        if (ctx) {
          const task = page.render({ canvasContext: ctx, viewport });
          renderTaskRef.current = task;
          await task.promise;
        }
      } catch (err: any) {
        if (err?.name !== "RenderingCancelledException" && !err?.message?.includes("cancelled")) {
          console.error("Thumbnail render error:", err);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    renderThumbnail();

    return () => {
      active = false;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
        renderTaskRef.current = null;
      }
    };
  }, [pdfjsDoc, pageIndex, rotation]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
          <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
        </div>
      )}
      <canvas ref={canvasRef} className="max-w-full max-h-full object-contain shadow-2xs" />
    </div>
  );
}

// Subcomponent: Zoom Modal Preview
function ZoomModal({
  sources,
  zoomModalPage,
  onClose,
}: {
  sources: PdfSourceDoc[];
  zoomModalPage: {
    sourceDocId: string;
    pageIndex: number;
    rotation: number;
    displayIndex: number;
  };
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    let active = true;

    async function renderZoom() {
      const src = sources.find((s) => s.id === zoomModalPage.sourceDocId);
      if (!src || !canvasRef.current) return;

      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
        renderTaskRef.current = null;
      }

      try {
        const page = await src.pdfjsDoc.getPage(zoomModalPage.pageIndex + 1);
        if (!active || !canvasRef.current) return;

        const viewport = page.getViewport({ scale: 1.2, rotation: zoomModalPage.rotation });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        if (ctx) {
          const task = page.render({ canvasContext: ctx, viewport });
          renderTaskRef.current = task;
          await task.promise;
        }
      } catch (err: any) {
        if (err?.name !== "RenderingCancelledException" && !err?.message?.includes("cancelled")) {
          console.error("Zoom render error:", err);
        }
      }
    }

    renderZoom();

    return () => {
      active = false;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
        renderTaskRef.current = null;
      }
    };
  }, [sources, zoomModalPage]);

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl max-h-[88vh] flex flex-col p-4 shadow-2xl overflow-hidden border border-slate-700">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h4 className="font-display font-bold text-slate-800 text-sm">
            Page {zoomModalPage.displayIndex} Preview
          </h4>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-900 rounded-xl my-2">
          <canvas ref={canvasRef} className="max-w-full max-h-full shadow-2xl rounded" />
        </div>
      </div>
    </div>
  );
}
