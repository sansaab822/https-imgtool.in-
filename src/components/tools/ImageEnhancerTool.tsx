"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eye, RotateCcw } from "lucide-react";
import { canvasToBlob, downloadBlob, getExtensionForMime, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function ImageEnhancerTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("enhanced");
  const [sharpen, setSharpen] = useState(35);
  const [contrast, setContrast] = useState(14);
  const [brightness, setBrightness] = useState(6);
  const [vibrance, setVibrance] = useState(10);
  const [showOriginal, setShowOriginal] = useState(false);
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
  };

  const applyEnhance = (canvas: HTMLCanvasElement, source: HTMLImageElement, scale = 1, bypass = false) => {
    const w = Math.max(1, Math.round(source.naturalWidth * scale));
    const h = Math.max(1, Math.round(source.naturalHeight * scale));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;

    if (bypass) {
      ctx.drawImage(source, 0, 0, w, h);
      return;
    }

    ctx.filter = `contrast(${100 + contrast}%) brightness(${100 + brightness}%) saturate(${100 + vibrance}%)`;
    ctx.drawImage(source, 0, 0, w, h);
    ctx.filter = "none";

    if (sharpen > 0) {
      const amount = sharpen / 100;
      const imgData = ctx.getImageData(0, 0, w, h);
      const src = imgData.data;
      const out = new Uint8ClampedArray(src);

      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          for (let c = 0; c < 3; c++) {
            const center = src[i + c];
            const neighbors =
              (src[((y - 1) * w + x) * 4 + c] +
                src[((y + 1) * w + x) * 4 + c] +
                src[(y * w + x - 1) * 4 + c] +
                src[(y * w + x + 1) * 4 + c]) *
              0.25;
            out[i + c] = center + (center - neighbors) * amount * 1.4;
          }
        }
      }
      ctx.putImageData(new ImageData(out, w, h), 0, 0);
    }
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const scale = Math.min(1, 760 / Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
    applyEnhance(canvasRef.current, imgEl, scale, showOriginal);
  });

  const handleDownload = async () => {
    if (!imgEl) return;
    const full = document.createElement("canvas");
    applyEnhance(full, imgEl, 1, false);
    const blob = await canvasToBlob(full, format, 0.94);
    downloadBlob(blob, `${fileName}-enhanced.${getExtensionForMime(format)}`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a soft scan or photo to sharpen & balance clarity" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-3">
            <div className="checkerboard-bg rounded-2xl p-4 flex justify-center">
              <canvas ref={canvasRef} className="max-w-full max-h-[460px] rounded shadow-sm" />
            </div>
            <button
              type="button"
              onPointerDown={() => setShowOriginal(true)}
              onPointerUp={() => setShowOriginal(false)}
              onPointerLeave={() => setShowOriginal(false)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              <Eye className="w-3.5 h-3.5" /> Hold to Compare Original
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-3.5 text-xs">
            <label className="block font-semibold">
              Edge Sharpness: {sharpen}%
              <input type="range" min={0} max={100} value={sharpen} onChange={(e) => setSharpen(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>
            <label className="block font-semibold">
              Clarity / Contrast: +{contrast}%
              <input type="range" min={-20} max={60} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>
            <label className="block font-semibold">
              Brightness Lift: {brightness >= 0 ? `+${brightness}` : brightness}%
              <input type="range" min={-25} max={40} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>
            <label className="block font-semibold">
              Color Vibrance: {vibrance >= 0 ? `+${vibrance}` : vibrance}%
              <input type="range" min={-30} max={50} value={vibrance} onChange={(e) => setVibrance(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>

            <button type="button" onClick={handleDownload} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              <Download className="w-4 h-4" /> Export Enhanced Image
            </button>
            <button type="button" onClick={() => setImgEl(null)} className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
              <RotateCcw className="w-3.5 h-3.5" /> New Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
