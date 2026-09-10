import React, { useState, useEffect } from "react";
import {
  Settings,
  HardDrive,
  Globe,
  WifiOff,
  Trash2,
  Check,
  RefreshCw,
  Info,
  Layers,
  Palette,
  Sparkles,
  FileOutput,
} from "lucide-react";
import ThemeSelector from "./ThemeSelector";
import { ThemePreset } from "../lib/themes";

interface SettingsViewProps {
  isOnline: boolean;
  historyCount: number;
  onClearHistory: () => void;
  onClearQueue: () => void;
  currentThemePreset: ThemePreset;
  onSelectThemePreset: (preset: ThemePreset) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function SettingsView({
  isOnline,
  historyCount,
  onClearHistory,
  onClearQueue,
  currentThemePreset,
  onSelectThemePreset,
  isDarkMode,
  onToggleDarkMode,
}: SettingsViewProps) {
  const [swRegistered, setSwRegistered] = useState(false);
  const [storageUsage, setStorageUsage] = useState<string>("Calculating...");
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        setSwRegistered(regs.length > 0);
      });
    }

    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then((est) => {
        const usedMb = ((est.usage || 0) / (1024 * 1024)).toFixed(2);
        const totalMb = ((est.quota || 0) / (1024 * 1024)).toFixed(0);
        setStorageUsage(`${usedMb} MB used of ${totalMb} MB available`);
      });
    } else {
      setStorageUsage("Local Storage Enabled");
    }
  }, []);

  const handleClearAllStorage = () => {
    if (window.confirm("Are you sure you want to clear all conversion history and reset local storage?")) {
      localStorage.clear();
      onClearHistory();
      onClearQueue();
      setClearedNotice(true);
      setTimeout(() => setClearedNotice(false), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="settings-view">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-100 text-slate-700 rounded-2xl">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-slate-900 text-lg">
              Settings & Cache Management
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage local browser storage, PWA service worker status, and network connectivity
            </p>
          </div>
        </div>
      </div>

      {/* Theme Categories & Customization Studio */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-fuchsia-50 dark:bg-fuchsia-950/50 text-fuchsia-600 dark:text-fuchsia-400 rounded-2xl">
              <Palette className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
                <span>Theme Gallery & Customization</span>
                <span className="text-[10px] bg-fuchsia-100 dark:bg-fuchsia-900/60 text-fuchsia-800 dark:text-fuchsia-300 font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Categories
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Explore preset theme styles across <strong>New & Trendy</strong>, <strong>Modern</strong>, <strong>Professional</strong>, <strong>Technology</strong>, and <strong>Illustration & Creative</strong> categories.
              </p>
            </div>
          </div>
        </div>

        <ThemeSelector
          currentPreset={currentThemePreset}
          onSelectPreset={onSelectThemePreset}
          isDarkMode={isDarkMode}
          onToggleDarkMode={onToggleDarkMode}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Network & Engine Status Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Globe className="w-5 h-5 text-indigo-600" />
            <h3 className="font-display font-bold text-slate-900 text-sm">
              Network & PWA Engine Status
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800 block">Network Connection</span>
                <span className="text-[11px] text-slate-500">
                  {isOnline ? "Connected to Cloud AI backend services" : "Offline mode — running local client engine"}
                </span>
              </div>
              {isOnline ? (
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full flex items-center gap-1 text-[11px]">
                  <Globe className="w-3 h-3" /> Online
                </span>
              ) : (
                <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-full flex items-center gap-1 text-[11px]">
                  <WifiOff className="w-3 h-3" /> Offline
                </span>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800 block">PWA Offline Cache</span>
                <span className="text-[11px] text-slate-500">
                  {swRegistered ? "Service Worker registered for instant offline loading" : "Service Worker ready for PWA offline operation"}
                </span>
              </div>
              <span className="bg-indigo-100 text-indigo-800 font-bold px-2.5 py-1 rounded-full text-[11px]">
                {swRegistered ? "Active" : "Ready"}
              </span>
            </div>
          </div>
        </div>

        {/* Local Storage & Cache Controls */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <HardDrive className="w-5 h-5 text-slate-700" />
            <h3 className="font-display font-bold text-slate-900 text-sm">
              Local Browser Storage
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-800 block mb-1">Storage Usage Estimate</span>
              <span className="font-mono text-slate-600 block">{storageUsage}</span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Archived history items: {historyCount}
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                onClick={handleClearAllStorage}
                className="text-xs font-semibold px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl flex items-center gap-2 shadow-2xs transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Reset & Clear Local Storage
              </button>

              {clearedNotice && (
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 animate-fade-in">
                  <Check className="w-4 h-4" /> Storage Reset!
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* About Application Information */}
      <div className="bg-indigo-50/50 rounded-2xl p-5 border border-indigo-100/80 flex items-start gap-3">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-950 space-y-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <FileOutput className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <h4 className="font-bold text-slate-900 dark:text-slate-100">UDOC Converter v2.0</h4>
            <span className="px-2 py-0.5 text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 rounded-full shrink-0">
              AI Powered
            </span>
          </div>
          <p className="text-indigo-900/80 leading-relaxed">
            Designed for seamless online and offline file conversions. Powered by high-speed client WebAssembly, HTML5 Canvas, PDF.js, and Google Gemini AI for advanced extraction and transformations.
          </p>
        </div>
      </div>
    </div>
  );
}
