export interface ThemePreset {
  id: string;
  name: string;
  category: "New & Trendy" | "Modern" | "Professional" | "Technology" | "Illustration & Creative";
  description: string;
  isNew?: boolean;
  modePreference?: "light" | "dark" | "any";
  previewColors: string[]; // 3 hex colors for card preview
  // Color palette properties
  primaryColor: string;
  primaryHover: string;
  bgLight: string;
  badgeBg: string;
  border: string;
  darkAccent: string;
  darkBg: string;
  deepBg: string;
  gradientFrom: string;
  gradientTo: string;
  // Tailwind badge text helper
  badgeText: string;
}

export const THEME_CATEGORIES = [
  "All",
  "New & Trendy",
  "Modern",
  "Professional",
  "Technology",
  "Illustration & Creative",
] as const;

export type ThemeCategory = (typeof THEME_CATEGORIES)[number];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "modern-indigo",
    name: "Modern Indigo",
    category: "Modern",
    description: "Sleek, balanced indigo and slate palette with high contrast readability.",
    previewColors: ["#4f46e5", "#6366f1", "#e0e7ff"],
    primaryColor: "#4f46e5",
    primaryHover: "#4338ca",
    bgLight: "#f5f3ff",
    badgeBg: "#e0e7ff",
    border: "#c7d2fe",
    darkAccent: "#3730a3",
    darkBg: "#312e81",
    deepBg: "#1e1b4b",
    gradientFrom: "#4f46e5",
    gradientTo: "#7c3aed",
    badgeText: "text-indigo-700 dark:text-indigo-300",
  },
  {
    id: "corporate-navy",
    name: "Executive Corporate Navy",
    category: "Professional",
    description: "Deep navy blue and steel gray tones for executive presentations and official reports.",
    previewColors: ["#1d4ed8", "#3b82f6", "#dbeafe"],
    primaryColor: "#1d4ed8",
    primaryHover: "#1e40af",
    bgLight: "#eff6ff",
    badgeBg: "#dbeafe",
    border: "#bfdbfe",
    darkAccent: "#1e3a8a",
    darkBg: "#172554",
    deepBg: "#0f172a",
    gradientFrom: "#1d4ed8",
    gradientTo: "#0284c7",
    badgeText: "text-blue-800 dark:text-blue-200",
  },
  {
    id: "tech-matrix",
    name: "Cyber Matrix Tech",
    category: "Technology",
    isNew: true,
    description: "Electric cyan and neon emerald accents optimized for dark & developer mode.",
    previewColors: ["#0891b2", "#10b981", "#083344"],
    modePreference: "dark",
    primaryColor: "#0891b2",
    primaryHover: "#0e7490",
    bgLight: "#ecfeff",
    badgeBg: "#cffaff",
    border: "#a5f3fc",
    darkAccent: "#155e75",
    darkBg: "#164e63",
    deepBg: "#083344",
    gradientFrom: "#06b6d4",
    gradientTo: "#10b981",
    badgeText: "text-cyan-800 dark:text-cyan-300",
  },
  {
    id: "creative-illustration",
    name: "Vibrant Illustration Studio",
    category: "Illustration & Creative",
    isNew: true,
    description: "Playful violet, magenta, and warm amber theme inspired by modern digital artwork.",
    previewColors: ["#c026d3", "#8b5cf6", "#fae8ff"],
    primaryColor: "#c026d3",
    primaryHover: "#a21caf",
    bgLight: "#fdf4ff",
    badgeBg: "#fae8ff",
    border: "#f5d0fe",
    darkAccent: "#701a75",
    darkBg: "#4a044e",
    deepBg: "#2e0234",
    gradientFrom: "#d946ef",
    gradientTo: "#8b5cf6",
    badgeText: "text-fuchsia-800 dark:text-fuchsia-300",
  },
  {
    id: "sunrise-amber",
    name: "Sunrise Amber Energy",
    category: "New & Trendy",
    isNew: true,
    description: "Warm amber and coral tones designed to boost focus and daily workspace energy.",
    previewColors: ["#d97706", "#ea580c", "#fef3c7"],
    primaryColor: "#d97706",
    primaryHover: "#b45309",
    bgLight: "#fffbeb",
    badgeBg: "#fef3c7",
    border: "#fde68a",
    darkAccent: "#78350f",
    darkBg: "#451a03",
    deepBg: "#280e02",
    gradientFrom: "#f59e0b",
    gradientTo: "#ea580c",
    badgeText: "text-amber-800 dark:text-amber-300",
  },
  {
    id: "emerald-eco",
    name: "Emerald Eco Tech",
    category: "Technology",
    description: "Calming sage and deep emerald tones for sustainable, clear document processing.",
    previewColors: ["#059669", "#10b981", "#d1fae5"],
    primaryColor: "#059669",
    primaryHover: "#047857",
    bgLight: "#ecfdf5",
    badgeBg: "#d1fae5",
    border: "#a7f3d0",
    darkAccent: "#065f46",
    darkBg: "#064e3b",
    deepBg: "#022c22",
    gradientFrom: "#059669",
    gradientTo: "#10b981",
    badgeText: "text-emerald-800 dark:text-emerald-300",
  },
  {
    id: "electric-violet",
    name: "Electric Purple Ultra",
    category: "New & Trendy",
    isNew: true,
    description: "High-contrast deep purple and violet accents with glowing dark workspace support.",
    previewColors: ["#7c3aed", "#a855f7", "#f3e8ff"],
    primaryColor: "#7c3aed",
    primaryHover: "#6d28d9",
    bgLight: "#faf5ff",
    badgeBg: "#f3e8ff",
    border: "#e9d5ff",
    darkAccent: "#5b21b6",
    darkBg: "#3b0764",
    deepBg: "#240046",
    gradientFrom: "#7c3aed",
    gradientTo: "#ec4899",
    badgeText: "text-purple-800 dark:text-purple-300",
  },
  {
    id: "monochrome-onyx",
    name: "Minimalist Onyx Mono",
    category: "Modern",
    description: "High-contrast neutral grayscale aesthetic focusing purely on content structure.",
    previewColors: ["#27272a", "#52525b", "#e4e4e7"],
    primaryColor: "#27272a",
    primaryHover: "#18181b",
    bgLight: "#f4f4f5",
    badgeBg: "#e4e4e7",
    border: "#d4d4d8",
    darkAccent: "#3f3f46",
    darkBg: "#18181b",
    deepBg: "#09090b",
    gradientFrom: "#27272a",
    gradientTo: "#52525b",
    badgeText: "text-zinc-900 dark:text-zinc-100",
  },
  {
    id: "pro-crimson",
    name: "Editorial Crimson Pro",
    category: "Professional",
    description: "Refined dark rose and burgundy tones suited for publishing and editorial work.",
    previewColors: ["#e11d48", "#be123c", "#ffe4e6"],
    primaryColor: "#e11d48",
    primaryHover: "#be123c",
    bgLight: "#fff1f2",
    badgeBg: "#ffe4e6",
    border: "#fecdd3",
    darkAccent: "#881337",
    darkBg: "#4c0519",
    deepBg: "#2b020d",
    gradientFrom: "#e11d48",
    gradientTo: "#f43f5e",
    badgeText: "text-rose-800 dark:text-rose-300",
  },
  {
    id: "sunset-pop",
    name: "Sunset Gradient Illustration",
    category: "Illustration & Creative",
    isNew: true,
    description: "Rich sunset orange to hot pink tones for modern creative studios.",
    previewColors: ["#ea580c", "#ec4899", "#ffedd5"],
    primaryColor: "#ea580c",
    primaryHover: "#c2410c",
    bgLight: "#fff7ed",
    badgeBg: "#ffedd5",
    border: "#fed7aa",
    darkAccent: "#7c2d12",
    darkBg: "#431407",
    deepBg: "#280a02",
    gradientFrom: "#f97316",
    gradientTo: "#ec4899",
    badgeText: "text-orange-800 dark:text-orange-300",
  },
];

export function applyThemePreset(presetId: string) {
  const preset = THEME_PRESETS.find((p) => p.id === presetId) || THEME_PRESETS[0];
  const root = document.documentElement;

  // Set CSS variables for theme and direct Tailwind color mapping
  root.style.setProperty("--theme-primary", preset.primaryColor);
  root.style.setProperty("--theme-primary-hover", preset.primaryHover);
  root.style.setProperty("--theme-bg-light", preset.bgLight);
  root.style.setProperty("--theme-badge-bg", preset.badgeBg);
  root.style.setProperty("--theme-border", preset.border);
  root.style.setProperty("--theme-dark-accent", preset.darkAccent);
  root.style.setProperty("--theme-dark-bg", preset.darkBg);
  root.style.setProperty("--theme-deep-bg", preset.deepBg);
  root.style.setProperty("--theme-grad-from", preset.gradientFrom);
  root.style.setProperty("--theme-grad-to", preset.gradientTo);

  // Directly override Tailwind's --color-indigo-* properties dynamically
  root.style.setProperty("--color-indigo-600", preset.primaryColor);
  root.style.setProperty("--color-indigo-700", preset.primaryHover);
  root.style.setProperty("--color-indigo-500", preset.primaryColor);
  root.style.setProperty("--color-indigo-50", preset.bgLight);
  root.style.setProperty("--color-indigo-100", preset.badgeBg);
  root.style.setProperty("--color-indigo-200", preset.border);
  root.style.setProperty("--color-indigo-800", preset.darkAccent);
  root.style.setProperty("--color-indigo-900", preset.darkBg);
  root.style.setProperty("--color-indigo-950", preset.deepBg);

  root.setAttribute("data-theme-preset", preset.id);

  localStorage.setItem("unicon_theme_preset", preset.id);
  return preset;
}

export function getStoredThemePreset(): ThemePreset {
  const savedId = localStorage.getItem("unicon_theme_preset");
  return THEME_PRESETS.find((p) => p.id === savedId) || THEME_PRESETS[0];
}
