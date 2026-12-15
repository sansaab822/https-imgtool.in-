"use client";

import { useState } from "react";
import { Archive, Download, Loader2, Lock, Unlock } from "lucide-react";
import {
  canvasToBlob,
  downloadAsZip,
  downloadBlob,
  formatBytes,
  getExtensionForMime,
  loadImageFromFile,
  stripExtension,
} from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface ResizeItem {
  id: string;
  file: File;
  origW: number;
  origH: number;
  previewUrl: string;
  outBlob?: Blob;
  outUrl?: string;
  outName?: string;
}

const SOCIAL_PRESETS = [
  { label: "IG Post (1080×1350)", w: 1080, h: 1350 },
  { label: "IG Square (1080×1080)", w: 1080, h: 1080 },
  { label: "YouTube Thumb (1280×720)", w: 1280, h: 720 },
  { label: "OG Blog Card (1200×630)", w: 1200, h: 630 },
  { label: "Full HD (1920×1080)", w: 1920, h: 1080 },
];

export function ImageResizerTool() {
  const [items, setItems] = useState<ResizeItem[]>([]);
  const [unit, setUnit] = useState<"px" | "percent">("px");
  const [targetW, setTargetW] = useState(1080);
  const [targetH, setTargetH] = useState(1080);
  const [percent, setPercent] = useState(50);
  const [lockRatio, setLockRatio] = useState(true);
  const [fitMode, setFitMode] = useState<"fit" | "fill" | "stretch">("fill");
  const [padColor, setPadColor] = useState("#ffffff");
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  const [quality, setQuality] = useState(90);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    const added: ResizeItem[] = [];
    for (const file of files) {
      const loaded = await loadImageFromFile(file);
      added.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        origW: loaded.width,
        origH: loaded.height,
        previewUrl: loaded.objectUrl,
      });
    }
    setItems((prev) => {
      const next = [...prev, ...added];
      if (prev.length === 0 && added[0]) {
        setTargetW(added[0].origW);
        setTargetH(added[0].origH);
      }
      return next;
    });
  };

  const firstAspect = items[0] ? items[0].origW / Math.max(1, items[0].origH) : 1;

  const updateW = (w: number) => {
    const safeW = Math.max(1, w);
    setTargetW(safeW);
    if (lockRatio && items[0]) {
      setTargetH(Math.max(1, Math.round(safeW / firstAspect)));
    }
  };

  const updateH = (h: number) => {
    const safeH = Math.max(1, h);
    setTargetH(safeH);
    if (lockRatio && items[0]) {
      setTargetW(Math.max(1, Math.round(safeH * firstAspect)));
    }
  };

  const runResize = async () => {
    if (items.length === 0) return;
    setBusy(true);
    const outList: ResizeItem[] = [];

    for (const item of items) {
      const { img, width, height, objectUrl } = await loadImageFromFile(item.file);
      const dstW = unit === "percent" ? Math.max(1, Math.round((width * percent) / 100)) : targetW;
      const dstH =
        unit === "percent"
          ? Math.max(1, Math.round((height * percent) / 100))
          : lockRatio && items.length > 1
          ? Math.max(1, Math.round((dstW / width) * height))
          : targetH;

      const canvas = document.createElement("canvas");
      canvas.width = dstW;
      canvas.height = dstH;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (format === "image/jpeg" || fitMode === "fit") {
        ctx.fillStyle = padColor;
        ctx.fillRect(0, 0, dstW, dstH);
      }

      if (fitMode === "stretch" || (unit === "percent") || (lockRatio && items.length > 1)) {
        ctx.drawImage(img, 0, 0, dstW, dstH);
      } else if (fitMode === "fit") {
        const scale = Math.min(dstW / width, dstH / height);
        const drawW = width * scale;
        const drawH = height * scale;
        ctx.drawImage(img, (dstW - drawW) / 2, (dstH - drawH) / 2, drawW, drawH);
      } else {
        const scale = Math.max(dstW / width, dstH / height);
        const drawW = width * scale;
        const drawH = height * scale;
        ctx.drawImage(img, (dstW - drawW) / 2, (dstH - drawH) / 2, drawW, drawH);
      }

      URL.revokeObjectURL(objectUrl);
      const outBlob = await canvasToBlob(canvas, format, quality / 100);
      const outUrl = URL.createObjectURL(outBlob);
      const ext = getExtensionForMime(format);
      outList.push({
        ...item,
        outBlob,
        outUrl,
        outName: `${stripExtension(item.file.name)}-${dstW}x${dstH}.${ext}`,
      });
    }

    setItems(outList);
    setBusy(false);
  };

  const completed = items.filter((i) => i.outBlob && i.outName);

  return (
    <div className="space-y-6">
      <ToolDropzone multiple label="Drop images to resize (Single or Batch)" onFiles={handleFiles} />

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-white dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setUnit("px")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                unit === "px" ? "bg-blue-600 text-white" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Exact Pixels
            </button>
            <button
              type="button"
              onClick={() => setUnit("percent")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                unit === "percent" ? "bg-blue-600 text-white" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Percentage Scale
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SOCIAL_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setUnit("px");
                  setLockRatio(false);
                  setTargetW(p.w);
                  setTargetH(p.h);
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] font-medium hover:border-blue-500"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {unit === "px" ? (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold mb-1">Width (px)</label>
              <input
                type="number"
                min={1}
                max={12000}
                value={targetW}
                onChange={(e) => updateW(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Height (px)</label>
              <input
                type="number"
                min={1}
                max={12000}
                value={targetH}
                onChange={(e) => updateH(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <button
                type="button"
                onClick={() => setLockRatio((p) => !p)}
                className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${
                  lockRatio
                    ? "bg-blue-50 dark:bg-blue-950/60 border-blue-400 text-blue-700 dark:text-blue-300"
                    : "bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700"
                }`}
              >
                {lockRatio ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                {lockRatio ? "Aspect Locked" : "Unlocked"}
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Scaling Mode</label>
              <select
                value={fitMode}
                onChange={(e) => setFitMode(e.target.value as typeof fitMode)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold"
              >
                <option value="fill">Fill (Center Crop)</option>
                <option value="fit">Fit (Keep Full Image + Pad)</option>
                <option value="stretch">Stretch Exact</option>
              </select>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Scale Percentage</span>
              <span className="text-blue-600">{percent}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={200}
              value={percent}
              onChange={(e) => setPercent(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold">Format:</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>

          {fitMode === "fit" && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold">Pad Color:</span>
              <input type="color" value={padColor} onChange={(e) => setPadColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold">Quality: {quality}%</span>
            <input type="range" min={50} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-24 accent-blue-600" />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={items.length === 0 || busy}
            onClick={runResize}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            Resize {items.length || ""} Image{items.length === 1 ? "" : "s"}
          </button>

          {completed.length > 1 && (
            <button
              type="button"
              onClick={() =>
                downloadAsZip(
                  completed.map((c) => ({ name: c.outName!, blob: c.outBlob! })),
                  "imgtool-resized.zip"
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> Download ZIP ({completed.length})
            </button>
          )}
        </div>
      </div>

      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img src={item.outUrl || item.previewUrl} alt={item.file.name} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{item.file.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Orig: {item.origW}×{item.origH}px ({formatBytes(item.file.size)})
                    {item.outBlob && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {" "}→ {formatBytes(item.outBlob.size)}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              {item.outBlob && item.outName && (
                <button
                  type="button"
                  onClick={() => downloadBlob(item.outBlob!, item.outName!)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold shrink-0 inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Save
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
