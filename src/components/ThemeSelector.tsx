import React, { useState } from "react";
import {
  THEME_PRESETS,
  THEME_CATEGORIES,
  ThemeCategory,
  ThemePreset,
  applyThemePreset,
} from "../lib/themes";
import { Palette, Check, Sparkles, Moon, Sun, Layers, Compass } from "lucide-react";

interface ThemeSelectorProps {
  currentPreset: ThemePreset;
  onSelectPreset: (preset: ThemePreset) => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  compact?: boolean;
}

export default function ThemeSelector({
  currentPreset,
  onSelectPreset,
  isDarkMode,
  onToggleDarkMode,
  compact = false,
}: ThemeSelectorProps) {
  const [activeCategory, setActiveCategory] = useState<ThemeCategory>("All");

  const filteredPresets =
    activeCategory === "All"
      ? THEME_PRESETS
      : THEME_PRESETS.filter((p) => p.category === activeCategory);

  const handleSelect = (preset: ThemePreset) => {
    applyThemePreset(preset.id);
    onSelectPreset(preset);
  };

  return (
    <div className="space-y-5" id="theme-selector-container">
      {/* Category Tabs */}
      <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-200/80 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none max-w-full">
          {THEME_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {cat === "New & Trendy" && <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
                {cat === "Illustration & Creative" && <Palette className="w-3.5 h-3.5 text-fuchsia-400" />}
                {cat === "Technology" && <Layers className="w-3.5 h-3.5 text-cyan-400" />}
                {cat === "Professional" && <Compass className="w-3.5 h-3.5 text-blue-400" />}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {onToggleDarkMode && (
          <button
            onClick={onToggleDarkMode}
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all shrink-0"
            title="Toggle Light / Dark Mode"
          >
            {isDarkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Preset Cards Grid */}
      <div
        className={`grid ${
          compact ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
        } gap-4`}
      >
        {filteredPresets.map((preset) => {
          const isSelected = currentPreset.id === preset.id;
          return (
            <div
              key={preset.id}
              onClick={() => handleSelect(preset)}
              className={`group relative bg-white dark:bg-slate-900 rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "border-slate-900 dark:border-slate-100 ring-2 ring-slate-900/20 dark:ring-slate-100/20 shadow-md"
                  : "border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs hover:shadow-xs"
              }`}
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${preset.badgeBg} ${preset.badgeText}`}
                  >
                    {preset.category}
                  </span>
                  {preset.isNew && (
                    <span className="bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full flex items-center gap-0.5 shadow-2xs">
                      <Sparkles className="w-2.5 h-2.5" /> NEW
                    </span>
                  )}
                </div>

                {/* Theme Name */}
                <h4 className="font-display font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center justify-between">
                  <span>{preset.name}</span>
                  {isSelected && (
                    <span className="p-1 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-full shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </h4>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {preset.description}
                </p>
              </div>

              {/* Color Swatches Preview */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {preset.previewColors.map((color, idx) => (
                    <span
                      key={idx}
                      className="w-5 h-5 rounded-full border border-black/10 dark:border-white/10 shadow-2xs"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <span
                  className={`text-[11px] font-semibold transition-colors ${
                    isSelected
                      ? "text-slate-900 dark:text-slate-100 font-bold"
                      : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                  }`}
                >
                  {isSelected ? "Active Theme" : "Apply"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
