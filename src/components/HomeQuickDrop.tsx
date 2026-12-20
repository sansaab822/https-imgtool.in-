"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, Eraser, Film, Lock, Minimize2, Scissors, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { formatBytes } from "@/lib/canvasHelpers";
import { setPendingToolFiles } from "@/lib/quickFileHandoff";

export function HomeQuickDrop() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewThumb, setPreviewThumb] = useState<string>("");

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const arr = Array.from(files);
    setSelectedFiles(arr);
    const first = arr[0];
    if (first.type.startsWith("image/")) {
      setPreviewThumb(URL.createObjectURL(first));
    } else {
      setPreviewThumb("");
    }
  };

  const quickActions = useMemo(() => {
    if (selectedFiles.length === 0) return [];
    const first = selectedFiles[0];
    const name = first.name.toLowerCase();
    if (first.type === "application/pdf" || name.endsWith(".pdf")) {
      return [
        { label: "Merge PDFs", href: "/merge-pdf", icon: Scissors },
        { label: "Split Pages", href: "/split-pdf", icon: Scissors },
        { label: "Compress PDF", href: "/compress-pdf", icon: Minimize2 },
        { label: "Crop Margins", href: "/pdf-crop", icon: Scissors },
      ];
    }
    if (first.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(name)) {
      return [{ label: "Extract Video Frames", href: "/extract-frames-from-video", icon: Film }];
    }
    if (name.endsWith(".gif") || first.type === "image/gif") {
      return [
        { label: "Split GIF Frames", href: "/split-gif", icon: Film },
        { label: "Compress GIF", href: "/image-compressor", icon: Minimize2 },
        { label: "Crop Frame", href: "/crop-image", icon: Scissors },
      ];
    }
    return [
      { label: "Compress", href: "/image-compressor", icon: Minimize2 },
      { label: "Under 50 KB", href: "/compress-image-to-50kb", icon: Minimize2 },
      { label: "Crop / Resize", href: "/crop-image", icon: Scissors },
      { label: "Remove Background", href: "/bg-remover", icon: Eraser },
      { label: "Passport Sheet", href: "/passport-size-photo", icon: Sparkles },
      { label: "Lock Photo", href: "/protect-image", icon: Lock },
    ];
  }, [selectedFiles]);

  const launchTool = (href: string) => {
    if (selectedFiles.length > 0) {
      setPendingToolFiles(selectedFiles);
    }
    router.push(href);
  };

  return (
    <div
      id="quick-drop"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`rounded-2xl border transition-all p-5 sm:p-6 ${
        dragging
          ? "border-[#0f6b56] bg-[#ebf4f1] dark:bg-[#132922]"
          : "border-[#dfd9ce] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,.heic,.heif,.pdf,video/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {selectedFiles.length === 0 ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#ebf4f1] dark:bg-[#132922] text-[#0f6b56] dark:text-[#34d399] flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[#171614] dark:text-[#f5f3ef]">
                Drop a photo, HEIC, GIF, PDF, or video to start right away
              </p>
              <p className="text-[13px] text-[#6f6960] dark:text-[#9e968b] flex items-center gap-1.5 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399] shrink-0" />
                Opens locally in this browser tab — zero bytes leave your device.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-[13.5px] font-semibold shrink-0 transition-colors"
          >
            Choose file <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {previewThumb ? (
                <img
                  src={previewThumb}
                  alt="Selected file"
                  className="w-12 h-12 rounded-lg object-cover border border-[#e5e0d7] dark:border-[#2f2c27] shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-[#f2efe9] dark:bg-[#23211e] flex items-center justify-center text-xs font-bold shrink-0">
                  {selectedFiles.length}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#171614] dark:text-[#f5f3ef] truncate">
                  {selectedFiles[0].name}{" "}
                  {selectedFiles.length > 1 ? `(+${selectedFiles.length - 1} more)` : ""}
                </p>
                <p className="text-xs text-[#6f6960] dark:text-[#9e968b]">
                  {formatBytes(selectedFiles.reduce((acc, f) => acc + f.size, 0))} · Pick where to open it:
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedFiles([]);
                setPreviewThumb("");
              }}
              className="text-xs font-medium text-[#6f6960] hover:text-[#171614] dark:hover:text-white underline self-start sm:self-center"
            >
              Clear
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.href}
                  type="button"
                  onClick={() => launchTool(act.href)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {act.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
