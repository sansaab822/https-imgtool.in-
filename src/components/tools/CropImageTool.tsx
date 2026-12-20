"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import {
  canvasToBlob,
  downloadBlob,
  getExtensionForMime,
  loadImageFromFile,
  stripExtension,
} from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

const RATIOS: Array<{ label: string; ratio: number | null }> = [
  { label: "Freehand", ratio: null },
  { label: "1:1 Square", ratio: 1 },
  { label: "4:5 Instagram", ratio: 4 / 5 },
  { label: "16:9 Wide", ratio: 16 / 9 },
  { label: "3:2 Photo", ratio: 3 / 2 },
  { label: "35:45 Passport", ratio: 35 / 45 },
];

export function CropImageTool({ circleDefault = false }: { circleDefault?: boolean }) {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("cropped-photo");
  const [ratio, setRatio] = useState<number | null>(circleDefault ? 1 : null);
  const [shape, setShape] = useState<"rect" | "circle" | "rounded">(circleDefault ? "circle" : "rect");
  const [cornerPct, setCornerPct] = useState(20);
  const [borderPx, setBorderPx] = useState(0);
  const [borderColor, setBorderColor] = useState("#ffffff");
  const [angleDeg, setAngleDeg] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">(
    circleDefault ? "image/png" : "image/png"
  );

  // Crop box in normalized [0..1] coordinates relative to source image
  const [crop, setCrop] = useState({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const containerRef = useRef<HTMLDivElement>(null);
  const dragMode = useRef<null | "move" | "nw" | "ne" | "sw" | "se">(null);
  const dragStart = useRef({ clientX: 0, clientY: 0, orig: { x: 0, y: 0, w: 0, h: 0 } });

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
    setAngleDeg(0);
    if (circleDefault) {
      applyRatioPreset(1, loaded.width, loaded.height);
    } else {
      setCrop({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
    }
  };

  const applyRatioPreset = (r: number | null, natW?: number, natH?: number) => {
    setRatio(r);
    if (!r) return;
    const wPx = natW || imgEl?.naturalWidth || 1000;
    const hPx = natH || imgEl?.naturalHeight || 1000;
    const imgAspect = wPx / hPx;
    let nw = 0.8;
    let nh = (nw * imgAspect) / r;
    if (nh > 0.86) {
      nh = 0.86;
      nw = (nh * r) / imgAspect;
    }
    setCrop({
      x: Math.max(0, (1 - nw) / 2),
      y: Math.max(0, (1 - nh) / 2),
      w: Math.min(1, nw),
      h: Math.min(1, nh),
    });
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragMode.current || !containerRef.current || !imgEl) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dx = (e.clientX - dragStart.current.clientX) / rect.width;
      const dy = (e.clientY - dragStart.current.clientY) / rect.height;
      const o = dragStart.current.orig;
      const imgAspect = imgEl.naturalWidth / imgEl.naturalHeight;

      if (dragMode.current === "move") {
        setCrop({
          ...o,
          x: Math.min(Math.max(0, o.x + dx), 1 - o.w),
          y: Math.min(Math.max(0, o.y + dy), 1 - o.h),
        });
        return;
      }

      let nx = o.x;
      let ny = o.y;
      let nw = o.w;
      let nh = o.h;

      if (dragMode.current.includes("e")) nw = Math.max(0.08, Math.min(1 - o.x, o.w + dx));
      if (dragMode.current.includes("s")) nh = Math.max(0.08, Math.min(1 - o.y, o.h + dy));
      if (dragMode.current.includes("w")) {
        const maxShift = o.w - 0.08;
        const shift = Math.max(-o.x, Math.min(maxShift, dx));
        nx = o.x + shift;
        nw = o.w - shift;
      }
      if (dragMode.current.includes("n")) {
        const maxShift = o.h - 0.08;
        const shift = Math.max(-o.y, Math.min(maxShift, dy));
        ny = o.y + shift;
        nh = o.h - shift;
      }

      const activeRatio = shape === "circle" ? 1 : ratio;
      if (activeRatio) {
        nh = (nw * imgAspect) / activeRatio;
        if (ny + nh > 1) {
          nh = 1 - ny;
          nw = (nh * activeRatio) / imgAspect;
        }
      }

      setCrop({ x: nx, y: ny, w: nw, h: nh });
    };

    const onUp = () => {
      dragMode.current = null;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [imgEl, ratio, shape]);

  const exportCropped = async () => {
    if (!imgEl) return;
    const sx = Math.round(crop.x * imgEl.naturalWidth);
    const sy = Math.round(crop.y * imgEl.naturalHeight);
    const sw = Math.max(2, Math.round(crop.w * imgEl.naturalWidth));
    const sh = Math.max(2, Math.round(crop.h * imgEl.naturalHeight));

    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d")!;

    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sw, sh);
    }

    ctx.save();
    if (shape === "circle") {
      ctx.beginPath();
      ctx.arc(sw / 2, sh / 2, Math.min(sw, sh) / 2, 0, Math.PI * 2);
      ctx.clip();
    } else if (shape === "rounded") {
      const r = (Math.min(sw, sh) * cornerPct) / 100;
      ctx.beginPath();
      ctx.roundRect(0, 0, sw, sh, r);
      ctx.clip();
    }
    if (angleDeg !== 0) {
      // Straighten around the center of the selected crop region with slight zoom so edges stay filled
      const rad = (angleDeg * Math.PI) / 180;
      const cx = sx + sw / 2;
      const cy = sy + sh / 2;
      const zoom = 1 + Math.abs(Math.sin(rad)) * 0.35;
      ctx.translate(sw / 2, sh / 2);
      ctx.rotate(rad);
      ctx.scale(zoom, zoom);
      ctx.drawImage(imgEl, -cx, -cy);
    } else {
      ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, sw, sh);
    }
    ctx.restore();

    if (borderPx > 0 && shape !== "rect") {
      const scaledBorder = Math.max(1, (Math.min(sw, sh) * borderPx) / 200);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = scaledBorder;
      ctx.beginPath();
      if (shape === "circle") {
        ctx.arc(sw / 2, sh / 2, Math.min(sw, sh) / 2 - scaledBorder / 2, 0, Math.PI * 2);
      } else {
        const r = (Math.min(sw, sh) * cornerPct) / 100;
        ctx.roundRect(scaledBorder / 2, scaledBorder / 2, sw - scaledBorder, sh - scaledBorder, r);
      }
      ctx.stroke();
    }

    const blob = await canvasToBlob(canvas, format, 0.94);
    downloadBlob(blob, `${fileName}-${shape === "circle" ? "circle" : "cropped"}.${getExtensionForMime(format)}`);
  };

  const outW = imgEl ? Math.round(crop.w * imgEl.naturalWidth) : 0;
  const outH = imgEl ? Math.round(crop.h * imgEl.naturalHeight) : 0;

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop an image to crop or cut into a circle" onFiles={handleFile} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShape("rect")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  shape === "rect" ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110]" : "bg-white dark:bg-[#1b1a18] border border-[#e5e0d7] dark:border-[#2f2c27]"
                }`}
              >
                Rectangle
              </button>
              <button
                type="button"
                onClick={() => {
                  setShape("circle");
                  applyRatioPreset(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  shape === "circle" ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110]" : "bg-white dark:bg-[#1b1a18] border border-[#e5e0d7] dark:border-[#2f2c27]"
                }`}
              >
                Circle Avatar
              </button>
              <button
                type="button"
                onClick={() => setShape("rounded")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  shape === "rounded" ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110]" : "bg-white dark:bg-[#1b1a18] border border-[#e5e0d7] dark:border-[#2f2c27]"
                }`}
              >
                Rounded Corners
              </button>
            </div>

            {shape !== "circle" && (
              <div className="flex flex-wrap gap-1.5">
                {RATIOS.map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => applyRatioPreset(r.ratio)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                      ratio === r.ratio
                        ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                        : "bg-white dark:bg-[#1b1a18] border-[#e5e0d7] dark:border-[#2f2c27]"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] px-4 py-3 text-xs bg-white dark:bg-[#1b1a18]">
            <label className="flex items-center gap-3 font-semibold text-[#4a4640] dark:text-[#cfc9bf]">
              <span>Straighten: {angleDeg > 0 ? `+${angleDeg}°` : `${angleDeg}°`}</span>
              <input
                type="range"
                min={-15}
                max={15}
                step={0.5}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-36 accent-[#0f6b56]"
              />
              {angleDeg !== 0 && (
                <button type="button" onClick={() => setAngleDeg(0)} className="text-[#0f6b56] underline">
                  Reset
                </button>
              )}
            </label>

            <label className="flex items-center gap-2 font-medium text-[#57534e] dark:text-[#cfc9bf] cursor-pointer">
              <input
                type="checkbox"
                checked={showGrid}
                onChange={(e) => setShowGrid(e.target.checked)}
                className="accent-[#0f6b56] rounded"
              />
              Rule-of-thirds grid
            </label>
          </div>

          {shape !== "rect" && (
            <div className="flex flex-wrap items-center gap-5 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs">
              {shape === "rounded" && (
                <label className="flex items-center gap-2 font-semibold">
                  Radius: {cornerPct}%
                  <input type="range" min={4} max={48} value={cornerPct} onChange={(e) => setCornerPct(Number(e.target.value))} className="accent-blue-600" />
                </label>
              )}
              <label className="flex items-center gap-2 font-semibold">
                Ring Border: {borderPx}%
                <input type="range" min={0} max={12} value={borderPx} onChange={(e) => setBorderPx(Number(e.target.value))} className="accent-blue-600" />
              </label>
              {borderPx > 0 && (
                <label className="flex items-center gap-2 font-semibold">
                  Ring Color:
                  <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
                </label>
              )}
            </div>
          )}

          {/* Interactive Crop Viewport */}
          <div className="checkerboard-bg rounded-2xl p-4 flex justify-center overflow-hidden">
            <div ref={containerRef} className="relative inline-block max-w-full select-none touch-none">
              <img
                src={imgEl.src}
                alt="Crop workspace"
                style={{
                  transform: angleDeg !== 0 ? `rotate(${angleDeg}deg) scale(${1 + Math.abs(Math.sin((angleDeg * Math.PI) / 180)) * 0.35})` : undefined,
                }}
                className="max-h-[480px] w-auto block pointer-events-none rounded transition-transform duration-75"
              />
              {/* Dark overlay outside crop */}
              <div
                onPointerDown={(e) => {
                  dragMode.current = "move";
                  dragStart.current = { clientX: e.clientX, clientY: e.clientY, orig: { ...crop } };
                }}
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                  boxShadow: "0 0 0 9999px rgba(23, 22, 20, 0.56)",
                  borderRadius: shape === "circle" ? "9999px" : shape === "rounded" ? `${cornerPct}%` : "0px",
                }}
                className="absolute border-2 border-white cursor-move"
              >
                {showGrid && shape !== "circle" && (
                  <div className="absolute inset-0 pointer-events-none">
                    <span className="absolute left-1/3 top-0 bottom-0 w-px bg-white/45" />
                    <span className="absolute left-2/3 top-0 bottom-0 w-px bg-white/45" />
                    <span className="absolute top-1/3 left-0 right-0 h-px bg-white/45" />
                    <span className="absolute top-2/3 left-0 right-0 h-px bg-white/45" />
                  </div>
                )}
                {(["nw", "ne", "sw", "se"] as const).map((corner) => (
                  <span
                    key={corner}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      dragMode.current = corner;
                      dragStart.current = { clientX: e.clientX, clientY: e.clientY, orig: { ...crop } };
                    }}
                    className={`absolute w-4 h-4 bg-[#0f6b56] border-2 border-white rounded-full ${
                      corner === "nw"
                        ? "-top-2 -left-2 cursor-nwse-resize"
                        : corner === "ne"
                        ? "-top-2 -right-2 cursor-nesw-resize"
                        : corner === "sw"
                        ? "-bottom-2 -left-2 cursor-nesw-resize"
                        : "-bottom-2 -right-2 cursor-nwse-resize"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
              Output: <span className="text-slate-900 dark:text-white font-bold">{outW} × {outH} px</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-semibold"
              >
                <option value="image/png">PNG (Lossless / Transparent)</option>
                <option value="image/webp">WebP (Transparent & Compact)</option>
                <option value="image/jpeg">JPG (Solid Fill)</option>
              </select>

              <button
                type="button"
                onClick={exportCropped}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Download Cropped Image
              </button>

              <button
                type="button"
                onClick={() => setImgEl(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> New Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
