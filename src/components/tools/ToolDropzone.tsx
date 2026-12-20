"use client";

import { useEffect, useRef, useState } from "react";
import { Clipboard, ShieldCheck, Upload } from "lucide-react";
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
  label = "Choose files or drop them here",
  hint = "Processed directly in your browser — nothing is uploaded",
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
    // Consume handed files once on mount after homepage quick-drop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      const items = e.clipboardData?.items;
      if (!items) return;
      const pasted: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === "file") {
          const f = item.getAsFile();
          if (f) pasted.push(f);
        }
      }
      if (pasted.length > 0) {
        e.preventDefault();
        onFiles(multiple ? pasted : [pasted[0]]);
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [multiple, onFiles]);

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
        compact ? "p-5" : "p-8 sm:p-12"
      } ${
        dragging
          ? "border-[#0f6b56] bg-[#ebf4f1] dark:bg-[#132922]"
          : "border-[#d8d3ca] dark:border-[#3b3731] bg-[#faf9f7] dark:bg-[#161513] hover:border-[#0f6b56] hover:bg-[#f2f7f5] dark:hover:bg-[#132922]/60"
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
      <div className="mx-auto w-11 h-11 rounded-xl bg-[#ebf4f1] dark:bg-[#132922] text-[#0f6b56] dark:text-[#34d399] flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform">
        <Upload className="w-5 h-5" />
      </div>
      <p className="text-[15px] sm:text-base font-semibold text-[#171614] dark:text-[#f5f3ef]">{label}</p>
      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#6f6960] dark:text-[#9e968b]">
        <span className="inline-flex items-center gap-1.5 text-[#0f6b56] dark:text-[#34d399] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          {hint}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clipboard className="w-3 h-3 shrink-0" />
          or paste with Ctrl+V
        </span>
      </div>
    </div>
  );
}
