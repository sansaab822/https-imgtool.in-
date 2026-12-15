"use client";

import { useState } from "react";
import { Archive, Download, Loader2, Trash2 } from "lucide-react";
import {
  canvasToBlob,
  downloadAsZip,
  downloadBlob,
  drawScaledCanvas,
  formatBytes,
  getExtensionForMime,
  loadImageFromFile,
  stripExtension,
} from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface ConvItem {
  id: string;
  file: File;
  width?: number;
  height?: number;
  previewUrl?: string;
  outBlob?: Blob;
  outName?: string;
  error?: string;
}

export function ImageConverterTool({
  defaultTarget = "image/jpeg",
  fromLabel,
}: {
  defaultTarget?: string;
  fromLabel?: string;
}) {
  const [items, setItems] = useState<ConvItem[]>([]);
  const [targetMime, setTargetMime] = useState(defaultTarget);
  const [quality, setQuality] = useState(92);
  const [bgFill, setBgFill] = useState("#ffffff");
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    const added: ConvItem[] = files.map((f) => ({
      id: `${f.name}-${Date.now()}-${Math.random()}`,
      file: f,
    }));
    setItems((prev) => [...prev, ...added]);
  };

  const convertAll = async () => {
    if (items.length === 0) return;
    setBusy(true);
    const ext = getExtensionForMime(targetMime);
    const out: ConvItem[] = [];

    for (const entry of items) {
      try {
        const loaded = await loadImageFromFile(entry.file);
        const bg = targetMime === "image/jpeg" || targetMime === "image/bmp" ? bgFill : undefined;
        const canvas = drawScaledCanvas(loaded.img, loaded.width, loaded.height, bg);
        const blob = await canvasToBlob(canvas, targetMime, quality / 100);
        URL.revokeObjectURL(loaded.objectUrl);
        out.push({
          ...entry,
          width: loaded.width,
          height: loaded.height,
          previewUrl: URL.createObjectURL(blob),
          outBlob: blob,
          outName: `${stripExtension(entry.file.name)}.${ext}`,
          error: undefined,
        });
      } catch (err) {
        out.push({
          ...entry,
          error: err instanceof Error ? err.message : "Conversion failed in browser",
        });
      }
    }

    setItems(out);
    setBusy(false);
  };

  const converted = items.filter((i) => i.outBlob && i.outName);

  return (
    <div className="space-y-6">
      <ToolDropzone
        multiple
        label={
          fromLabel
            ? `Drop ${fromLabel.toUpperCase()} images here (or mixed images)`
            : "Drop images to convert (JPG, PNG, WebP, AVIF, BMP, HEIC)"
        }
        onFiles={handleFiles}
      />

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="font-semibold">Convert To:</span>
            <select
              value={targetMime}
              onChange={(e) => setTargetMime(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold"
            >
              <option value="image/jpeg">JPG (.jpg) — Universal</option>
              <option value="image/png">PNG (.png) — Lossless & Transparent</option>
              <option value="image/webp">WebP (.webp) — Fast Website</option>
              <option value="image/avif">AVIF (.avif) — Next-Gen Web</option>
            </select>
          </div>

          {targetMime !== "image/png" && (
            <label className="flex items-center gap-2 text-xs font-semibold">
              Quality ({quality}%):
              <input type="range" min={45} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-24 accent-blue-600" />
            </label>
          )}

          {targetMime === "image/jpeg" && (
            <label className="flex items-center gap-2 text-xs font-semibold">
              Alpha Fill:
              <input type="color" value={bgFill} onChange={(e) => setBgFill(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
            </label>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={items.length === 0 || busy}
            onClick={convertAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            Convert {items.length || ""} File{items.length === 1 ? "" : "s"}
          </button>

          {converted.length > 1 && (
            <button
              type="button"
              onClick={() =>
                downloadAsZip(
                  converted.map((c) => ({ name: c.outName!, blob: c.outBlob! })),
                  "imgtool-converted.zip"
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> Download ZIP
            </button>
          )}
        </div>
      </div>

      {items.length > 0 && (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.previewUrl ? (
                  <img src={item.previewUrl} alt={item.file.name} className="w-11 h-11 rounded object-cover shrink-0" />
                ) : (
                  <div className="w-11 h-11 rounded bg-slate-100 dark:bg-slate-800 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold truncate">{item.file.name}</p>
                  <p className="text-xs text-slate-500">
                    Input: {formatBytes(item.file.size)}
                    {item.outBlob && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {" "}→ {item.outName} ({formatBytes(item.outBlob.size)})
                      </span>
                    )}
                  </p>
                  {item.error && <p className="text-xs text-rose-600 mt-0.5">{item.error}</p>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {item.outBlob && item.outName && (
                  <button
                    type="button"
                    onClick={() => downloadBlob(item.outBlob!, item.outName!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> Save
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                  className="p-1.5 rounded text-slate-400 hover:text-rose-500"
                  aria-label="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
