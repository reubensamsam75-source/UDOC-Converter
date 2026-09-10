export type ConversionStatus = 'idle' | 'converting' | 'completed' | 'error';

export interface SourceFile {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
  base64: string; // Base64 representation without data: prefix
  dataUrl: string; // Full data URL (useful for previews/images)
  targetFormat: string; // The selected target format for conversion
  status: ConversionStatus;
  progress: number; // For visualization (0 to 100)
  error?: string;
  customPrompt?: string; // AI custom processing prompt
  convertedContent?: string; // Textual content of result
  convertedDataUrl?: string; // Converted file data URL or blob URL
  convertedName?: string; // Filename of the result
  convertedSize?: number; // Size of the converted output
}

export interface FormatCategory {
  id: string;
  name: string;
  extensions: string[];
}

export interface ConversionHistoryItem {
  id: string;
  originalName: string;
  convertedName: string;
  originalFormat: string;
  targetFormat: string;
  timestamp: number;
  content: string;
  dataUrl: string;
  size: number;
}
