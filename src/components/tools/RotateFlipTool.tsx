"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from "lucide-react";
import { canvasToBlob, downloadBlob, getExtensionForMime, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function RotateFlipTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("rotated-image");
  const [angle, setAngle] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [bgFill, setBgFill] = useState("#ffffff");
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  const previewRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
    setAngle(0);
    setFlipH(false);
    setFlipV(false);
  };

  const renderToCanvas = (canvas: HTMLCanvasElement, source: HTMLImageElement, targetScale = 1) => {
    const rad = (angle * Math.PI) / 180;
    const w = source.naturalWidth * targetScale;
    const h = source.naturalHeight * targetScale;
    const absCos = Math.abs(Math.cos(rad));
    const absSin = Math.abs(Math.sin(rad));
    const outW = Math.max(1, Math.round(w * absCos + h * absSin));
    const outH = Math.max(1, Math.round(w * absSin + h * absCos));

    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d")!;
    if (format === "image/jpeg") {
      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, outW, outH);
    }
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(source, -w / 2, -h / 2, w, h);
  };

  useEffect(() => {
    if (!imgEl || !previewRef.current) return;
    const maxDim = 560;
    const scale = Math.min(1, maxDim / Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
    renderToCanvas(previewRef.current, imgEl, scale);
  });

  const handleDownload = async () => {
    if (!imgEl) return;
    const fullCanvas = document.createElement("canvas");
    renderToCanvas(fullCanvas, imgEl, 1);
    const blob = await canvasToBlob(fullCanvas, format, 0.93);
    downloadBlob(blob, `${fileName}-rotated.${getExtensionForMime(format)}`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a photo to rotate or mirror flip" onFiles={handleFiles} />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setAngle((a) => a - 90)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <RotateCcw className="w-3.5 h-3.5" /> -90° Left
              </button>
              <button type="button" onClick={() => setAngle((a) => a + 90)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <RotateCw className="w-3.5 h-3.5" /> +90° Right
              </button>
              <button type="button" onClick={() => setAngle((a) => a + 180)} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                180° Flip
              </button>
              <button type="button" onClick={() => setFlipH((f) => !f)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold ${flipH ? "bg-blue-600 text-white border-blue-600" : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"}`}>
                <FlipHorizontal2 className="w-3.5 h-3.5" /> Mirror Horizontal
              </button>
              <button type="button" onClick={() => setFlipV((f) => !f)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold ${flipV ? "bg-blue-600 text-white border-blue-600" : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"}`}>
                <FlipVertical2 className="w-3.5 h-3.5" /> Flip Vertical
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Fine Straighten Angle</span>
                <span className="text-blue-600">{angle}°</span>
              </div>
              <input type="range" min={-180} max={180} step={0.5} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-blue-600" />
            </div>
          </div>

          <div className="checkerboard-bg rounded-2xl p-4 flex justify-center">
            <canvas ref={previewRef} className="max-w-full max-h-[420px] rounded shadow-sm" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold">
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG (Transparent Edges)</option>
                <option value="image/webp">WebP</option>
              </select>
              {format === "image/jpeg" && (
                <label className="flex items-center gap-1.5 text-xs font-semibold">
                  Edge Fill:
                  <input type="color" value={bgFill} onChange={(e) => setBgFill(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
                </label>
              )}
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={handleDownload} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                <Download className="w-4 h-4" /> Save Upright Image
              </button>
              <button type="button" onClick={() => setImgEl(null)} className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
