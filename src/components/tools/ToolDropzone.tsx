"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, UploadCloud } from "lucide-react";
import { consumePendingToolFiles } from "@/lib/quickFileHandoff";

interface ToolDropzoneProps {
  accept?: string;
  multiple?: boolean;
  label?: string;
  hint?: string;
  onFiles: (files: File[]) => void;
  compact?: boolean;
}

export function ToolDropzone({
  accept = "image/*,.heic,.heif",
  multiple = false,
  label = "Drop files here or click to browse",
  hint = "Processed 100% locally in browser RAM — zero server upload",
  onFiles,
  compact = false,
}: ToolDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const handed = consumePendingToolFiles();
    if (handed.length > 0) {
      onFiles(multiple ? handed : [handed[0]]);
    }
    // Run once when tool workstation mounts after homepage Quick Drop handoff
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelected = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleSelected(e.dataTransfer.files);
      }}
      className={`group cursor-pointer rounded-2xl border-2 border-dashed transition-all text-center ${
        compact ? "p-5" : "p-8 sm:p-11"
      } ${
        dragging
          ? "border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 scale-[1.01]"
          : "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/20"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleSelected(e.target.files);
          e.target.value = "";
        }}
      />
      <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
        <UploadCloud className="w-6 h-6" />
      </div>
      <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{label}</p>
      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>{hint}</span>
      </p>
    </div>
  );
}
