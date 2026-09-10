import React from "react";
import {
  Home,
  History,
  Zap,
  BookOpen,
  Settings,
  Layers,
  Globe,
  WifiOff,
  ChevronLeft,
  ChevronRight,
  HardDrive,
  HelpCircle,
  FileEdit,
  Sparkles,
  FileOutput,
} from "lucide-react";

export type NavTab = "home" | "history" | "editor" | "tools" | "cheat-sheet" | "help" | "settings";

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  historyCount: number;
  queueCount: number;
  isOnline: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  activeTab,
  onTabChange,
  historyCount,
  queueCount,
  isOnline,
  collapsed,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  const navItems = [
    {
      id: "home" as NavTab,
      label: "Converter Hub",
      icon: Home,
      badge: queueCount > 0 ? queueCount : undefined,
      badgeColor: "bg-indigo-600 text-white",
      description: "Dropzone & queue",
    },
    {
      id: "editor" as NavTab,
      label: "Office & Document Editor",
      icon: FileEdit,
      badge: "Word/XLSX",
      badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
      description: "Word, Excel, PPT & Text",
    },
    {
      id: "history" as NavTab,
      label: "Conversion History",
      icon: History,
      badge: historyCount > 0 ? historyCount : undefined,
      badgeColor: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      description: "Past outputs & records",
    },
    {
      id: "tools" as NavTab,
      label: "Feature Tools",
      icon: Zap,
      badge: "7 Tools",
      badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
      description: "PDF, OCR, AI & Data",
    },
    {
      id: "cheat-sheet" as NavTab,
      label: "Format Matrix",
      icon: BookOpen,
      badge: "Guide",
      badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
      description: "Supported formats",
    },
    {
      id: "help" as NavTab,
      label: "Instructions & FAQ",
      icon: HelpCircle,
      badge: "Help",
      badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
      description: "Guide & FAQs",
    },
    {
      id: "settings" as NavTab,
      label: "Settings & Cache",
      icon: Settings,
      description: "Offline PWA & Storage",
    },
  ];

  return (
    <aside
      className={`bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between transition-all duration-300 z-20 shrink-0 h-full md:h-screen md:sticky md:top-0 ${
        collapsed ? "w-16 md:w-20" : "w-64"
      }`}
      id="main-sidebar"
    >
      {/* Top Branding Section */}
      <div>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between min-h-[65px]">
          {!collapsed ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2.5 overflow-hidden">
                {/* Logo Icon before name (no background box) */}
                <FileOutput className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <div className="truncate">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h2 className="font-display font-bold text-slate-900 dark:text-slate-100 text-sm tracking-tight">
                      UDOC
                    </h2>
                    <span className="px-2 py-0.5 text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 rounded-full shrink-0">
                      AI Powered
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium truncate">
                    Document & File Studio
                  </p>
                </div>
              </div>

              {onCloseMobile && (
                <button
                  onClick={onCloseMobile}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg md:hidden"
                  title="Close Menu"
                  id="mobile-close-sidebar-btn"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
            </div>
          ) : (
            <FileOutput className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mx-auto shrink-0" />
          )}

          <button
            onClick={onToggleCollapse}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg hidden md:block cursor-pointer"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            id="toggle-sidebar-btn"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Item Links */}
        <nav className="p-2.5 space-y-1.5" id="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all text-left cursor-pointer group ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-xs font-semibold"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
                title={collapsed ? `${item.label} - ${item.description}` : undefined}
                id={`nav-item-${item.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                    }`}
                  />
                  {!collapsed && (
                    <div className="truncate">
                      <span className="text-xs font-medium block truncate">
                        {item.label}
                      </span>
                      <span
                        className={`text-[10px] block truncate ${
                          isActive ? "text-indigo-100" : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {item.description}
                      </span>
                    </div>
                  )}
                </div>

                {!collapsed && item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ml-1 ${
                      isActive ? "bg-white/20 text-white" : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Status Indicator Footer */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
        {!collapsed ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 p-2 rounded-xl text-xs">
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                ) : (
                  <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                )}
                <span className="font-semibold text-slate-700 dark:text-slate-200 text-[11px]">
                  {isOnline ? "Cloud Online" : "Offline PWA"}
                </span>
              </div>
              {isOnline ? (
                <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              )}
            </div>

            <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-between px-1 font-mono">
              <span className="flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-slate-400" />
                Browser Engine
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Active</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center p-1" title={isOnline ? "Cloud Online" : "Offline Mode"}>
            {isOnline ? (
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
