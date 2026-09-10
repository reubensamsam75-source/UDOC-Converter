export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  popular?: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", popular: true },
  { code: "en", name: "English", nativeName: "English", popular: true },
  { code: "es", name: "Spanish", nativeName: "Español", popular: true },
  { code: "fr", name: "French", nativeName: "Français", popular: true },
  { code: "de", name: "German", nativeName: "Deutsch", popular: true },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", popular: true },
  { code: "ja", name: "Japanese", nativeName: "日本語", popular: true },
  { code: "zh", name: "Chinese (Simplified)", nativeName: "简体中文", popular: true },
  { code: "ar", name: "Arabic", nativeName: "العربية", popular: true },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", popular: true },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", popular: true },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
  { code: "ur", name: "Urdu", nativeName: "اردو" },
  { code: "pt", name: "Portuguese", nativeName: "Português" },
  { code: "ru", name: "Russian", nativeName: "Русский" },
  { code: "it", name: "Italian", nativeName: "Italiano" },
  { code: "ko", name: "Korean", nativeName: "한국어" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt" },
  { code: "th", name: "Thai", nativeName: "ไทย" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia" },
  { code: "pl", name: "Polish", nativeName: "Polski" },
  { code: "sv", name: "Swedish", nativeName: "Svenska" },
  { code: "el", name: "Greek", nativeName: "Ελληνικά" },
  { code: "he", name: "Hebrew", nativeName: "עברית" },
];

export const POPULAR_LANGUAGE_PAIRS = [
  { source: "English", target: "Tamil", label: "English ➔ Tamil (தமிழ்)", highlight: true },
  { source: "Tamil", target: "English", label: "Tamil ➔ English", highlight: true },
  { source: "English", target: "Spanish", label: "English ➔ Spanish" },
  { source: "English", target: "Hindi", label: "English ➔ Hindi (हिन्दी)" },
  { source: "English", target: "French", label: "English ➔ French" },
  { source: "English", target: "German", label: "English ➔ German" },
  { source: "English", target: "Japanese", label: "English ➔ Japanese (日本語)" },
  { source: "English", target: "Telugu", label: "English ➔ Telugu (తెలుగు)" },
];
