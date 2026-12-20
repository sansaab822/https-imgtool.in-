"use client";

import { useState } from "react";
import { Archive, Download, Loader2, Lock, Unlock } from "lucide-react";
import { setJpegDpi, setPngDpi } from "@/lib/binaryTools";
import {
  canvasToBlob,
  compressCanvasToTargetKb,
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
  outW?: number;
  outH?: number;
}

const SOCIAL_PRESETS = [
  { label: "IG Post (1080×1350)", w: 1080, h: 1350 },
  { label: "IG Square (1080×1080)", w: 1080, h: 1080 },
  { label: "YouTube Thumb (1280×720)", w: 1280, h: 720 },
  { label: "OG Card (1200×630)", w: 1200, h: 630 },
  { label: "Full HD (1920×1080)", w: 1920, h: 1080 },
];

type ResizeUnit = "px" | "longest" | "percent" | "print";
type PrintUnit = "cm" | "mm" | "in";

function printToPx(val: number, unit: PrintUnit, dpi: number): number {
  const inches = unit === "in" ? val : unit === "cm" ? val / 2.54 : val / 25.4;
  return Math.max(10, Math.round(inches * dpi));
}

export function ImageResizerTool() {
  const [items, setItems] = useState<ResizeItem[]>([]);
  const [unit, setUnit] = useState<ResizeUnit>("px");
  const [targetW, setTargetW] = useState(1080);
  const [targetH, setTargetH] = useState(1080);
  const [longestPx, setLongestPx] = useState(1600);
  const [printW, setPrintW] = useState(3.5);
  const [printH, setPrintH] = useState(4.5);
  const [printUnit, setPrintUnit] = useState<PrintUnit>("cm");
  const [printDpi, setPrintDpi] = useState(300);
  const [percent, setPercent] = useState(50);
  const [lockRatio, setLockRatio] = useState(true);
  const [fitMode, setFitMode] = useState<"fill" | "fit" | "stretch">("fill");
  const [cropAnchor, setCropAnchor] = useState<"top" | "center" | "bottom">("top");
  const [padColor, setPadColor] = useState("#ffffff");
  const [maxKbCap, setMaxKbCap] = useState(0); // 0 = no cap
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
      let dstW = targetW;
      let dstH = targetH;

      if (unit === "percent") {
        dstW = Math.max(1, Math.round((width * percent) / 100));
        dstH = Math.max(1, Math.round((height * percent) / 100));
      } else if (unit === "longest") {
        const scale = longestPx / Math.max(width, height);
        dstW = Math.max(1, Math.round(width * scale));
        dstH = Math.max(1, Math.round(height * scale));
      } else if (unit === "print") {
        dstW = printToPx(printW, printUnit, printDpi);
        dstH = printToPx(printH, printUnit, printDpi);
      } else if (lockRatio && items.length > 1) {
        dstH = Math.max(1, Math.round((dstW / width) * height));
      }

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

      if (fitMode === "stretch" || unit === "percent" || unit === "longest" || (unit === "px" && lockRatio && items.length > 1)) {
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
        const dy = cropAnchor === "top" ? 0 : cropAnchor === "bottom" ? dstH - drawH : (dstH - drawH) / 2;
        ctx.drawImage(img, (dstW - drawW) / 2, dy, drawW, drawH);
      }

      URL.revokeObjectURL(objectUrl);

      let outBlob: Blob;
      if (maxKbCap > 0 && format !== "image/png") {
        const res = await compressCanvasToTargetKb(canvas, format, maxKbCap, false, padColor);
        outBlob = res.blob;
      } else {
        outBlob = await canvasToBlob(canvas, format, quality / 100);
      }

      // Stamp authentic binary DPI headers when Print mode is selected
      if (unit === "print" && (format === "image/jpeg" || format === "image/png")) {
        const raw = new Uint8Array(await outBlob.arrayBuffer());
        const tagged = format === "image/jpeg" ? setJpegDpi(raw, printDpi) : setPngDpi(raw, printDpi);
        outBlob = new Blob([new Uint8Array(tagged)], { type: format });
      }

      const outUrl = URL.createObjectURL(outBlob);
      const ext = getExtensionForMime(format);
      outList.push({
        ...item,
        outBlob,
        outUrl,
        outW: dstW,
        outH: dstH,
        outName: `${stripExtension(item.file.name)}-${dstW}x${dstH}${unit === "print" ? `-${printDpi}dpi` : ""}.${ext}`,
      });
    }

    setItems(outList);
    setBusy(false);
  };

  const completed = items.filter((i) => i.outBlob && i.outName);

  return (
    <div className="space-y-6">
      <ToolDropzone
        multiple
        label="Drop images to resize by pixels, longest side, %, or physical print cm/mm @ DPI"
        hint="Smart face-safe top anchor + optional KB cap + authentic 300/600 DPI header patch"
        onFiles={handleFiles}
      />

      <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-lg bg-white dark:bg-[#1b1a18] p-1 border border-[#e5e0d7] dark:border-[#2f2c27]">
            {([
              { id: "px", label: "Pixels" },
              { id: "longest", label: "Longest Side" },
              { id: "print", label: "Print cm/mm + DPI" },
              { id: "percent", label: "%" },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setUnit(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  unit === tab.id ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110]" : "text-[#57534e]"
                }`}
              >
                {tab.label}
              </button>
            ))}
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
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1b1a18] border border-[#e5e0d7] dark:border-[#2f2c27] text-[11px] font-medium hover:border-[#0f6b56]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {unit === "px" && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <label className="block text-xs font-semibold">
              Width (px)
              <input type="number" min={1} max={12000} value={targetW} onChange={(e) => updateW(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 text-sm font-bold" />
            </label>
            <label className="block text-xs font-semibold">
              Height (px)
              <input type="number" min={1} max={12000} value={targetH} onChange={(e) => updateH(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 text-sm font-bold" />
            </label>
            <button
              type="button"
              onClick={() => setLockRatio((p) => !p)}
              className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold ${
                lockRatio ? "bg-[#ebf4f1] border-[#0f6b56] text-[#0f6b56]" : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca]"
              }`}
            >
              {lockRatio ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              {lockRatio ? "Aspect Locked" : "Unlocked"}
            </button>
            <label className="block text-xs font-semibold">
              Fit Mode
              <select value={fitMode} onChange={(e) => setFitMode(e.target.value as typeof fitMode)} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 text-xs font-semibold">
                <option value="fill">Fill (Smart Crop)</option>
                <option value="fit">Fit (Full Image + Pad)</option>
                <option value="stretch">Stretch Exact</option>
              </select>
            </label>
          </div>
        )}

        {unit === "longest" && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span>Longest Edge (keeps portrait &amp; landscape orientation):</span>
              <input type="number" min={64} max={8000} value={longestPx} onChange={(e) => setLongestPx(Math.max(64, Number(e.target.value)))} className="w-24 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-bold" />
              <span>px</span>
              {[800, 1080, 1200, 1600, 1920, 2560].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setLongestPx(v)}
                  className={`px-2 py-1 rounded border ${longestPx === v ? "bg-[#0f6b56] text-white border-[#0f6b56]" : "bg-white dark:bg-[#1b1a18] border-[#e5e0d7]"}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}

        {unit === "print" && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end text-xs">
            <label className="font-semibold">
              Width
              <input type="number" step="0.1" min={0.5} max={100} value={printW} onChange={(e) => setPrintW(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-bold" />
            </label>
            <label className="font-semibold">
              Height
              <input type="number" step="0.1" min={0.5} max={100} value={printH} onChange={(e) => setPrintH(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-bold" />
            </label>
            <label className="font-semibold">
              Unit
              <select value={printUnit} onChange={(e) => setPrintUnit(e.target.value as PrintUnit)} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-semibold">
                <option value="cm">cm</option>
                <option value="mm">mm</option>
                <option value="in">inches</option>
              </select>
            </label>
            <label className="font-semibold">
              DPI Header
              <select value={printDpi} onChange={(e) => setPrintDpi(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-semibold">
                <option value={150}>150 DPI</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI</option>
                <option value={600}>600 DPI</option>
              </select>
            </label>
            <div className="rounded-lg bg-white dark:bg-[#1b1a18] border border-[#e5e0d7] dark:border-[#2f2c27] px-3 py-1.5">
              <p className="text-[10px] uppercase text-[#6f6960]">Pixels</p>
              <p className="font-bold text-[#0f6b56]">
                {printToPx(printW, printUnit, printDpi)} × {printToPx(printH, printUnit, printDpi)}
              </p>
            </div>
          </div>
        )}

        {unit === "percent" && (
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Scale Percentage</span>
              <span className="text-[#0f6b56]">{percent}%</span>
            </div>
            <input type="range" min={10} max={200} value={percent} onChange={(e) => setPercent(Number(e.target.value))} className="w-full accent-[#0f6b56]" />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
          <label className="flex items-center gap-2 font-semibold">
            Format:
            <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-medium">
              <option value="image/jpeg">JPG</option>
              <option value="image/webp">WebP</option>
              <option value="image/png">PNG</option>
            </select>
          </label>

          {fitMode === "fill" && (unit === "px" || unit === "print") && (
            <label className="flex items-center gap-2 font-semibold">
              Crop Focus:
              <select value={cropAnchor} onChange={(e) => setCropAnchor(e.target.value as typeof cropAnchor)} className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-medium">
                <option value="top">Top (Protect Heads/Faces)</option>
                <option value="center">Center</option>
                <option value="bottom">Bottom</option>
              </select>
            </label>
          )}

          {format !== "image/png" && (
            <label className="flex items-center gap-2 font-semibold">
              Max KB (optional):
              <input
                type="number"
                min={0}
                max={5000}
                value={maxKbCap}
                onChange={(e) => setMaxKbCap(Math.max(0, Number(e.target.value)))}
                placeholder="0 = off"
                className="w-20 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2 py-1.5 font-bold"
              />
            </label>
          )}

          {fitMode === "fit" && (
            <label className="flex items-center gap-2 font-semibold">
              Pad:
              <input type="color" value={padColor} onChange={(e) => setPadColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
            </label>
          )}

          {maxKbCap === 0 && (
            <label className="flex items-center gap-2 font-semibold">
              Quality: {quality}%
              <input type="range" min={50} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-24 accent-[#0f6b56]" />
            </label>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={items.length === 0 || busy}
            onClick={runResize}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] disabled:opacity-50 text-white text-sm font-semibold"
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] text-sm font-semibold"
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
              className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img src={item.outUrl || item.previewUrl} alt={item.file.name} className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#e5e0d7]" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{item.file.name}</p>
                  <p className="text-[11px] text-[#6f6960]">
                    {item.origW}×{item.origH} ({formatBytes(item.file.size)})
                    {item.outBlob && (
                      <span className="text-[#0f6b56] font-semibold">
                        {" "}→ {item.outW}×{item.outH} ({formatBytes(item.outBlob.size)})
                      </span>
                    )}
                  </p>
                </div>
              </div>
              {item.outBlob && item.outName && (
                <button
                  type="button"
                  onClick={() => downloadBlob(item.outBlob!, item.outName!)}
                  className="px-3 py-1.5 rounded-lg bg-[#0f6b56] text-white text-xs font-semibold shrink-0 inline-flex items-center gap-1"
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
