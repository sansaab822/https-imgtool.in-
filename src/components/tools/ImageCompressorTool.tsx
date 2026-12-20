"use client";

import { useState } from "react";
import { Archive, CheckCircle2, Download, Eye, Loader2, RotateCcw, Trash2 } from "lucide-react";
import {
  canvasToBlob,
  compressCanvasToTargetKb,
  downloadAsZip,
  downloadBlob,
  drawScaledCanvas,
  formatBytes,
  getExtensionForMime,
  loadImageFromFile,
  stripExtension,
} from "@/lib/canvasHelpers";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ToolDropzone } from "./ToolDropzone";

interface CompressedEntry {
  id: string;
  file: File;
  originalSize: number;
  width: number;
  height: number;
  outWidth?: number;
  outHeight?: number;
  outSize?: number;
  outUrl?: string;
  outBlob?: Blob;
  outName?: string;
  previewUrl: string;
  status: "ready" | "done" | "error";
  error?: string;
}

export function ImageCompressorTool({ initialTargetKb }: { initialTargetKb?: number }) {
  const [items, setItems] = useState<CompressedEntry[]>([]);
  const [mode, setMode] = useState<"quality" | "targetKb">(initialTargetKb ? "targetKb" : "quality");
  const [quality, setQuality] = useState(82);
  const [targetKb, setTargetKb] = useState(initialTargetKb ? Math.max(10, initialTargetKb - 2) : 50);
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [allowDownscale, setAllowDownscale] = useState(true);
  const [format, setFormat] = useState<"image/jpeg" | "image/webp" | "image/png" | "image/avif">("image/jpeg");
  const [inspectId, setInspectId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    const newItems: CompressedEntry[] = [];
    for (const file of files) {
      try {
        const loaded = await loadImageFromFile(file);
        newItems.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          originalSize: file.size,
          width: loaded.width,
          height: loaded.height,
          previewUrl: loaded.objectUrl,
          status: "ready",
        });
      } catch (err) {
        newItems.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          originalSize: file.size,
          width: 0,
          height: 0,
          previewUrl: "",
          status: "error",
          error: err instanceof Error ? err.message : "Failed to decode file",
        });
      }
    }
    setItems((prev) => [...prev, ...newItems]);
  };

  const runCompression = async () => {
    if (items.length === 0) return;
    setBusy(true);
    const updated: CompressedEntry[] = [];

    for (const entry of items) {
      if (entry.status === "error" || !entry.previewUrl) {
        updated.push(entry);
        continue;
      }
      try {
        const { img, width, height, objectUrl } = await loadImageFromFile(entry.file);
        const capScale = maxWidth > 0 && width > maxWidth ? maxWidth / width : 1;
        const drawW = Math.max(1, Math.round(width * capScale));
        const drawH = Math.max(1, Math.round(height * capScale));
        const canvas = drawScaledCanvas(img, drawW, drawH, format === "image/jpeg" ? "#ffffff" : undefined);
        URL.revokeObjectURL(objectUrl);

        let outBlob: Blob;
        let outW = drawW;
        let outH = drawH;

        if (mode === "targetKb" && format !== "image/avif") {
          const res = await compressCanvasToTargetKb(canvas, format, targetKb, allowDownscale, "#ffffff");
          outBlob = res.blob;
          outW = res.width;
          outH = res.height;
        } else {
          outBlob = await canvasToBlob(canvas, format, quality / 100);
        }

        if (entry.outUrl) URL.revokeObjectURL(entry.outUrl);
        const outUrl = URL.createObjectURL(outBlob);
        const ext = getExtensionForMime(format);
        updated.push({
          ...entry,
          outBlob,
          outUrl,
          outSize: outBlob.size,
          outWidth: outW,
          outHeight: outH,
          outName: `${stripExtension(entry.file.name)}-compressed.${ext}`,
          status: "done",
        });
      } catch (err) {
        updated.push({
          ...entry,
          status: "error",
          error: err instanceof Error ? err.message : "Compression failed",
        });
      }
    }
    setItems(updated);
    const firstDone = updated.find((u) => u.status === "done");
    if (firstDone) setInspectId(firstDone.id);
    setBusy(false);
  };

  const doneItems = items.filter((i) => i.status === "done" && i.outBlob && i.outName);
  const inspected = items.find((i) => i.id === inspectId && i.status === "done" && i.outUrl);
  const totalOrig = items.reduce((s, i) => s + i.originalSize, 0);
  const totalOut = doneItems.reduce((s, i) => s + (i.outSize || 0), 0);

  return (
    <div className="space-y-6">
      <ToolDropzone
        multiple
        label="Drop images to compress (JPG, PNG, WebP, AVIF, HEIC)"
        hint="Includes draggable Before / After quality slider & exact KB solver"
        onFiles={handleFiles}
      />

      {/* Controls Bar */}
      <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg bg-white dark:bg-[#1b1a18] p-1 border border-[#e5e0d7] dark:border-[#2f2c27]">
            <button
              type="button"
              onClick={() => setMode("quality")}
              className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                mode === "quality"
                  ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110]"
                  : "text-[#57534e] dark:text-[#cfc9bf] hover:bg-[#f2efe9] dark:hover:bg-[#23211e]"
              }`}
            >
              Quality Slider
            </button>
            <button
              type="button"
              onClick={() => setMode("targetKb")}
              className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                mode === "targetKb"
                  ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110]"
                  : "text-[#57534e] dark:text-[#cfc9bf] hover:bg-[#f2efe9] dark:hover:bg-[#23211e]"
              }`}
            >
              Exact Target KB
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#57534e] dark:text-[#cfc9bf]">
              Max Width:
              <select
                value={maxWidth}
                onChange={(e) => setMaxWidth(Number(e.target.value))}
                className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 text-xs sm:text-sm font-medium text-[#171614] dark:text-[#f5f3ef]"
              >
                <option value={0}>Keep original</option>
                <option value={1920}>1920 px (Full HD)</option>
                <option value={1600}>1600 px (Large Web)</option>
                <option value={1200}>1200 px (Blog / Card)</option>
                <option value={1080}>1080 px (Social)</option>
                <option value={800}>800 px (Compact)</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#57534e] dark:text-[#cfc9bf]">
              Format:
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 text-xs sm:text-sm font-medium text-[#171614] dark:text-[#f5f3ef]"
              >
                <option value="image/jpeg">JPG (Photos &amp; Portals)</option>
                <option value="image/webp">WebP (Websites)</option>
                <option value="image/avif">AVIF (Smallest Web)</option>
                <option value="image/png">PNG (Lossless RGBA)</option>
              </select>
            </label>
          </div>
        </div>

        {mode === "quality" ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="font-semibold text-[#171614] dark:text-[#f5f3ef]">Compression Quality</span>
              <span className="font-bold text-[#0f6b56] dark:text-[#34d399]">{quality}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={95}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-[#0f6b56]"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: "Light (90%)", v: 90 },
                { label: "Balanced (82%)", v: 82 },
                { label: "Strong (68%)", v: 68 },
                { label: "Maximum (48%)", v: 48 },
              ].map((p) => (
                <button
                  key={p.v}
                  type="button"
                  onClick={() => setQuality(p.v)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    quality === p.v
                      ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                      : "bg-white dark:bg-[#1b1a18] border-[#e5e0d7] dark:border-[#2f2c27] text-[#4a4640] dark:text-[#cfc9bf]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#171614] dark:text-[#f5f3ef] mb-1.5">
                Maximum File Size (KB)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min={5}
                  max={5000}
                  value={targetKb}
                  onChange={(e) => setTargetKb(Math.max(5, Number(e.target.value)))}
                  className="w-28 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-1.5 text-sm font-bold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[20, 48, 96, 195, 480, 980].map((kb) => (
                    <button
                      key={kb}
                      type="button"
                      onClick={() => setTargetKb(kb)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                        targetKb === kb
                          ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                          : "bg-white dark:bg-[#1b1a18] border-[#e5e0d7] dark:border-[#2f2c27]"
                      }`}
                    >
                      {kb >= 980 ? "1 MB" : `${kb} KB`}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-1.5 text-[11.5px] text-[#6f6960] dark:text-[#9e968b]">
                Presets leave a slight decimal cushion (e.g. 48 KB for 50 KB portals) so strict 50,000-byte validators pass.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs sm:text-sm text-[#4a4640] dark:text-[#cfc9bf] cursor-pointer pb-1">
              <input
                type="checkbox"
                checked={allowDownscale}
                onChange={(e) => setAllowDownscale(e.target.checked)}
                className="rounded accent-[#0f6b56] w-4 h-4"
              />
              <span>Auto-scale oversized dimensions cleanly to avoid blocking</span>
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={items.length === 0 || busy}
            onClick={runCompression}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] disabled:opacity-50 text-white font-semibold text-sm transition-colors"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{busy ? "Compressing locally..." : `Compress ${items.length || ""} Image${items.length === 1 ? "" : "s"}`}</span>
          </button>

          {doneItems.length > 1 && (
            <button
              type="button"
              onClick={() =>
                downloadAsZip(
                  doneItems.map((i) => ({ name: i.outName!, blob: i.outBlob! })),
                  "imgtool-compressed-images.zip"
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] font-semibold text-sm transition-opacity hover:opacity-90"
            >
              <Archive className="w-4 h-4" />
              <span>Download All ({doneItems.length}) ZIP</span>
            </button>
          )}

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setItems([]);
                setInspectId(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold text-[#57534e] dark:text-[#cfc9bf] hover:bg-[#f2efe9] dark:hover:bg-[#23211e]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Interactive Split-Screen Before/After Inspector */}
      {inspected && inspected.outUrl && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Visual Quality Check: {inspected.file.name}</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              {formatBytes(inspected.originalSize)} → {formatBytes(inspected.outSize || 0)}
            </span>
          </div>
          <BeforeAfterSlider
            beforeUrl={inspected.previewUrl}
            afterUrl={inspected.outUrl}
            beforeLabel={`Original (${formatBytes(inspected.originalSize)})`}
            afterLabel={`Compressed (${formatBytes(inspected.outSize || 0)})`}
          />
        </div>
      )}

      {doneItems.length > 0 && totalOrig > 0 && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Total Saved: {formatBytes(Math.max(0, totalOrig - totalOut))} (
              {Math.max(0, Math.round(((totalOrig - totalOut) / totalOrig) * 100))}% smaller)
            </span>
          </div>
          <span className="text-xs text-emerald-700 dark:text-emerald-400">
            {formatBytes(totalOrig)} → {formatBytes(totalOut)}
          </span>
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => {
            const pct =
              item.outSize && item.originalSize
                ? Math.round(((item.originalSize - item.outSize) / item.originalSize) * 100)
                : 0;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {item.previewUrl ? (
                    <img
                      src={item.outUrl || item.previewUrl}
                      alt={item.file.name}
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-rose-50 dark:bg-rose-950/40 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.file.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {formatBytes(item.originalSize)} ({item.width}×{item.height} px)
                      {item.status === "done" && item.outSize !== undefined && (
                        <>
                          {" → "}
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {formatBytes(item.outSize)} ({item.outWidth}×{item.outHeight} px, {pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`})
                          </span>
                        </>
                      )}
                    </p>
                    {item.error && <p className="text-xs text-rose-600 mt-1">{item.error}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.status === "done" && item.outUrl && (
                    <button
                      type="button"
                      onClick={() => setInspectId(item.id)}
                      className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-xs font-semibold ${
                        inspectId === item.id
                          ? "border-blue-600 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
                          : "border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" /> Compare
                    </button>
                  )}
                  {item.status === "done" && item.outBlob && item.outName && (
                    <button
                      type="button"
                      onClick={() => downloadBlob(item.outBlob!, item.outName!)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
