"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, Eraser, Film, Lock, Minimize2, Scissors, ShieldCheck, Sparkles, UploadCloud, Zap } from "lucide-react";
import { formatBytes } from "@/lib/canvasHelpers";
import { setPendingToolFiles } from "@/lib/quickFileHandoff";

const SHOWCASE_DEMOS = [
  {
    id: "compress",
    label: "Smart Compression",
    href: "/image-compressor",
    image: "/images/tools/image-compressor-example.png",
    title: "Shrink Photos by 80% or Hit Exact 20KB–50KB Caps",
    caption: "Binary-search solver retains sharp eyes and signatures under strict exam and web portal KB limits.",
  },
  {
    id: "bg",
    label: "AI Background Removal",
    href: "/bg-remover",
    image: "/images/tools/bg-remover-example.png",
    title: "Neural On-Device Cutout + Instant Backdrop Studio",
    caption: "On-device ISNet segmentation strips studio walls cleanly into transparent PNGs with optional gradients.",
  },
  {
    id: "enhance",
    label: "Bilateral Enhancement",
    href: "/image-enhancer",
    image: "/images/tools/image-enhancer-example.png",
    title: "De-Noise Low-Light Scans & Sharpen Details",
    caption: "Edge-preserving luminance smoothing with Portrait, Scenery, Pet, and Text profiles.",
  },
  {
    id: "passport",
    label: "Passport & A4 Sheets",
    href: "/passport-size-photo",
    image: "/images/tools/passport-photo-example.png",
    title: "India 35x45mm, US 2x2\" & 300 DPI Exam Print Tiles",
    caption: "Generate ready-to-print A4/4x6 sheets or embed binary 300 DPI headers for PAN and govt portals.",
  },
];

export function HomeQuickDrop() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewThumb, setPreviewThumb] = useState<string>("");
  const [activeShowcase, setActiveShowcase] = useState(SHOWCASE_DEMOS[0].id);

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
      return [
        { label: "Extract Video Frames", href: "/extract-frames-from-video", icon: Film },
      ];
    }
    if (name.endsWith(".gif") || first.type === "image/gif") {
      return [
        { label: "Split GIF Frames", href: "/split-gif", icon: Film },
        { label: "Compress / Optimize", href: "/image-compressor", icon: Minimize2 },
        { label: "Crop GIF Frame", href: "/crop-image", icon: Scissors },
      ];
    }
    return [
      { label: "Compress Under 50KB", href: "/compress-image-to-50kb", icon: Zap },
      { label: "AI Remove Background", href: "/bg-remover", icon: Eraser },
      { label: "Smart Enhancer", href: "/image-enhancer", icon: Sparkles },
      { label: "Vectorize to SVG", href: "/vectorize-image", icon: Sparkles },
      { label: "AES-256 Lock Photo", href: "/protect-image", icon: Lock },
      { label: "Passport / 300 DPI", href: "/passport-size-photo", icon: ShieldCheck },
    ];
  }, [selectedFiles]);

  const launchTool = (href: string) => {
    if (selectedFiles.length > 0) {
      setPendingToolFiles(selectedFiles);
    }
    router.push(href);
  };

  const currentShowcase = SHOWCASE_DEMOS.find((s) => s.id === activeShowcase) || SHOWCASE_DEMOS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Universal Direct File Drop Launcher */}
      <div className="lg:col-span-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Quick Studio Dropzone
            </span>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Stays inside RAM
            </span>
          </div>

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
              handleFiles(e.dataTransfer.files);
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-7 text-center transition-all ${
              dragging
                ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/30"
                : "border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/40 hover:border-blue-500"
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
              <>
                <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Drop any Image, GIF, PDF, or Video here
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Hand off straight into Compressor, AI BG Remover, Vectorizer, AES Locker, or PDF tools
                </p>
              </>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-4 text-left">
                {previewThumb ? (
                  <img src={previewThumb} alt="Selected file preview" className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs shrink-0">
                    {selectedFiles.length} FILE
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {selectedFiles[0].name} {selectedFiles.length > 1 ? `(+${selectedFiles.length - 1} more)` : ""}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Total Size: {formatBytes(selectedFiles.reduce((a, f) => a + f.size, 0))} · Pick an action below
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {quickActions.length > 0 ? (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Launch workspace with your file pre-loaded:
            </p>
            <div className="flex flex-wrap gap-2">
              {quickActions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.href}
                    type="button"
                    onClick={() => launchTool(act.href)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {act.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">AI Background Remover</span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">PNG to SVG Vector</span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">3D Text &amp; SVG STL</span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">AES-256 Locker</span>
          </div>
        )}
      </div>

      {/* Real Visual Before/After Showcase */}
      <div className="lg:col-span-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {SHOWCASE_DEMOS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => setActiveShowcase(demo.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  activeShowcase === demo.id
                    ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {demo.label}
              </button>
            ))}
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 aspect-[16/9]">
            <img
              src={currentShowcase.image}
              alt={currentShowcase.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{currentShowcase.title}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{currentShowcase.caption}</p>
          </div>
          <button
            type="button"
            onClick={() => router.push(currentShowcase.href)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shrink-0 hover:opacity-90"
          >
            Open Tool <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
