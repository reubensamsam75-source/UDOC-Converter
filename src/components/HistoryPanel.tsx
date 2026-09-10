import { Clock, Download, Trash2, FileText, CheckCircle } from "lucide-react";
import { ConversionHistoryItem } from "../types";

interface HistoryPanelProps {
  history: ConversionHistoryItem[];
  onSelect: (item: ConversionHistoryItem) => void;
  onDownload: (item: ConversionHistoryItem) => void;
  onClear: () => void;
  activeId?: string;
}

export default function HistoryPanel({
  history,
  onSelect,
  onDownload,
  onClear,
  activeId,
}: HistoryPanelProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full min-h-[300px]" id="history-panel">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          <h3 className="font-display font-medium text-slate-800 text-sm">Conversion History</h3>
        </div>
        {history.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-rose-600 hover:text-rose-700 font-medium transition-colors flex items-center gap-1"
            title="Clear History"
            id="clear-history-btn"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[400px] md:max-h-[500px]">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <FileText className="w-8 h-8 text-slate-300 stroke-[1.5] mb-2" />
            <p className="text-xs text-slate-400 font-sans">No conversions this session.</p>
            <p className="text-[10px] text-slate-400 mt-1">Converted files will appear here for instant download.</p>
          </div>
        ) : (
          history.map((item) => {
            const isActive = activeId === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onSelect(item)}
                className={`group p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-3 text-left ${
                  isActive
                    ? "bg-indigo-50/70 border-indigo-200"
                    : "bg-white border-gray-100 hover:border-indigo-100 hover:bg-slate-50/50"
                }`}
                id={`history-item-${item.id}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-indigo-600 bg-indigo-50 px-1 py-0.2 rounded shrink-0">
                      {item.targetFormat}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-auto font-mono">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <h4 className="text-xs font-medium text-slate-700 truncate" title={item.convertedName}>
                    {item.convertedName}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                    from {item.originalName}
                  </p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownload(item);
                  }}
                  className="p-1.5 rounded-md bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-400 transition-all opacity-100 group-hover:scale-105"
                  title="Download File"
                  id={`history-dl-${item.id}`}
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {history.length > 0 && (
        <div className="p-3 border-t border-gray-50 bg-slate-50/30 text-center text-[10px] text-slate-400">
          Showing {history.length} active conversion{history.length > 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
