import React, { useState } from "react";
import {
  History,
  Search,
  Trash2,
  Download,
  FileText,
  Clock,
  Filter,
  Eye,
  Copy,
  Check,
  HardDrive,
} from "lucide-react";
import { ConversionHistoryItem } from "../types";

interface HistoryViewProps {
  history: ConversionHistoryItem[];
  onSelectResult: (item: ConversionHistoryItem) => void;
  onDownload: (item: ConversionHistoryItem) => void;
  onClearHistory: () => void;
}

export default function HistoryView({
  history,
  onSelectResult,
  onDownload,
  onClearHistory,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFormatFilter, setSelectedFormatFilter] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.convertedName.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedFormatFilter === "all") return matchesSearch;
    return matchesSearch && item.targetFormat.toLowerCase() === selectedFormatFilter.toLowerCase();
  });

  const handleCopyContent = (item: ConversionHistoryItem) => {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const totalBytes = history.reduce((acc, curr) => acc + (curr.size || 0), 0);
  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div className="space-y-6 animate-fade-in" id="history-view">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-slate-900 text-lg">
              Conversion History Archive
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review, copy, or re-download any previously converted document
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end md:self-auto">
          <div className="bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs font-mono text-slate-600">
            <HardDrive className="w-3.5 h-3.5 text-slate-400" />
            <span>Storage: {formatSize(totalBytes)}</span>
          </div>

          <button
            onClick={onClearHistory}
            disabled={history.length === 0}
            className="text-xs font-semibold px-3 py-2 text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Archive
          </button>
        </div>
      </div>

      {/* Filters & Search Controls */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversions by file name..."
            className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 bg-slate-50/50 focus:bg-white"
          />
        </div>

        {/* Format Selector Pills */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          {["all", "json", "csv", "pdf", "zip", "png", "txt"].map((fmt) => (
            <button
              key={fmt}
              onClick={() => setSelectedFormatFilter(fmt)}
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg uppercase tracking-wider transition-all shrink-0 ${
                selectedFormatFilter === fmt
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* History Grid */}
      {filteredHistory.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center justify-center">
          <History className="w-12 h-12 text-slate-300 stroke-[1.5] mb-3" />
          <h3 className="font-display font-semibold text-slate-800 text-sm">
            {history.length === 0 ? "No Conversion History Yet" : "No Matching Records Found"}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            {history.length === 0
              ? "Convert files in the Converter Hub to automatically archive and preview them here."
              : "Try adjusting your search query or format filter above."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3 group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                    .{item.targetFormat}
                  </span>
                </div>

                <h4
                  className="font-display font-semibold text-xs text-slate-900 truncate mb-1"
                  title={item.convertedName}
                >
                  {item.convertedName}
                </h4>
                <p className="text-[11px] text-slate-400 truncate">
                  From: {item.originalName} (.{item.originalFormat})
                </p>

                <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-2 font-mono">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>{new Date(item.timestamp).toLocaleString()}</span>
                  <span>• {formatSize(item.size || 0)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                <button
                  onClick={() => onSelectResult(item)}
                  className="flex-1 text-xs font-semibold py-1.5 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg flex items-center justify-center gap-1 transition-all"
                  title="Preview document result"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </button>

                <button
                  onClick={() => handleCopyContent(item)}
                  className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-all"
                  title="Copy text content"
                >
                  {copiedId === item.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  onClick={() => onDownload(item)}
                  className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all shadow-2xs"
                  title="Download File"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
