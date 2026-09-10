import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload, File, AlertCircle } from "lucide-react";

interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
}

export default function FileDropzone({ onFilesSelected }: FileDropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
        isDragActive
          ? "border-indigo-500 bg-indigo-50/40 scale-[0.99]"
          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
      }`}
      onClick={onButtonClick}
      id="file-dropzone"
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileInput}
        id="file-input-field"
      />

      <div className="flex flex-col items-center justify-center gap-3">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
          <Upload className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <p className="font-display font-medium text-slate-800 text-sm">
            Drag & drop files here, or <span className="text-indigo-600 underline">browse</span>
          </p>
          <p className="text-xs text-slate-400 font-sans mt-1">
            Supports PDF, CSV, JSON, XML, YAML, MD, HTML, TXT, PNG, JPG, WebP, SVG
          </p>
        </div>
        <div className="mt-2 flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-100 rounded-full text-[10px] text-amber-700 font-medium">
          <AlertCircle className="w-3 h-3 text-amber-600" />
          Supports multi-file batch conversions & AI-powered transformations!
        </div>
      </div>
    </div>
  );
}
