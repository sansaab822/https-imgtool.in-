"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { canvasToBlob, downloadBlob, getExtensionForMime, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

type ArtStyle = "sketch" | "pixel" | "popart" | "halftone";

export function ImageToArtTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("artwork");
  const [style, setStyle] = useState<ArtStyle>("sketch");
  const [intensity, setIntensity] = useState(12);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
  };

  const renderArt = (canvas: HTMLCanvasElement, source: HTMLImageElement, scale = 1) => {
    const w = Math.max(40, Math.round(source.naturalWidth * scale));
    const h = Math.max(40, Math.round(source.naturalHeight * scale));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;

    if (style === "pixel") {
      const block = Math.max(3, Math.round((Math.min(w, h) * intensity) / 380));
      const sw = Math.max(4, Math.round(w / block));
      const sh = Math.max(4, Math.round(h / block));
      const tmp = document.createElement("canvas");
      tmp.width = sw;
      tmp.height = sh;
      tmp.getContext("2d")!.drawImage(source, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, sw, sh, 0, 0, w, h);
      return;
    }

    ctx.drawImage(source, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const src = imgData.data;

    if (style === "popart") {
      const levels = Math.max(2, Math.min(8, Math.round(9 - intensity / 4)));
      const step = 255 / (levels - 1);
      for (let i = 0; i < src.length; i += 4) {
        src[i] = Math.round(Math.round(src[i] / step) * step);
        src[i + 1] = Math.round(Math.round(src[i + 1] / step) * step);
        src[i + 2] = Math.round(Math.round(src[i + 2] / step) * step);
      }
      ctx.putImageData(imgData, 0, 0);
      return;
    }

    if (style === "halftone") {
      const cell = Math.max(5, Math.round((Math.min(w, h) * intensity) / 450));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#0f172a";
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          const i = (Math.min(h - 1, y + Math.floor(cell / 2)) * w + Math.min(w - 1, x + Math.floor(cell / 2))) * 4;
          const lum = (0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]) / 255;
          const radius = ((1 - lum) * cell) / 1.9;
          if (radius > 0.4) {
            ctx.beginPath();
            ctx.arc(x + cell / 2, y + cell / 2, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      return;
    }

    // Graphite Pencil Sketch (Sobel edge inversion)
    const gray = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const p = i * 4;
      gray[i] = 0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2];
    }
    const out = new Uint8ClampedArray(src.length);
    const gain = 0.6 + intensity / 18;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const gx =
          -gray[(y - 1) * w + (x - 1)] + gray[(y - 1) * w + (x + 1)] -
          2 * gray[y * w + (x - 1)] + 2 * gray[y * w + (x + 1)] -
          gray[(y + 1) * w + (x - 1)] + gray[(y + 1) * w + (x + 1)];
        const gy =
          -gray[(y - 1) * w + (x - 1)] - 2 * gray[(y - 1) * w + x] - gray[(y - 1) * w + (x + 1)] +
          gray[(y + 1) * w + (x - 1)] + 2 * gray[(y + 1) * w + x] + gray[(y + 1) * w + (x + 1)];
        const mag = Math.min(255, Math.hypot(gx, gy) * gain);
        const val = Math.max(0, Math.min(255, 255 - mag));
        const idx = (y * w + x) * 4;
        out[idx] = val;
        out[idx + 1] = val;
        out[idx + 2] = val;
        out[idx + 3] = 255;
      }
    }
    ctx.putImageData(new ImageData(out, w, h), 0, 0);
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const scale = Math.min(1, 720 / Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
    renderArt(canvasRef.current, imgEl, scale);
  });

  const handleDownload = async () => {
    if (!imgEl) return;
    const full = document.createElement("canvas");
    const scale = Math.min(1, 1800 / Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
    renderArt(full, imgEl, scale);
    const blob = await canvasToBlob(full, format, 0.94);
    downloadBlob(blob, `${fileName}-${style}.${getExtensionForMime(format)}`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a photo to transform into Sketch, Pixel Art, Pop-Art, or Halftone" onFiles={handleFiles} />
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {([
                { id: "sketch", label: "Pencil Sketch" },
                { id: "pixel", label: "8-Bit Pixel Art" },
                { id: "popart", label: "Pop-Art Posterize" },
                { id: "halftone", label: "Comic Halftone" },
              ] as const).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyle(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                    style === s.id
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold">
              Intensity / Size: {intensity}
              <input type="range" min={4} max={30} value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} className="accent-blue-600" />
            </label>
          </div>

          <div className="checkerboard-bg rounded-2xl p-4 flex justify-center">
            <canvas ref={canvasRef} className="max-w-full max-h-[460px] rounded shadow bg-white" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold">
              <option value="image/png">PNG (Crisp Lines)</option>
              <option value="image/jpeg">JPG</option>
            </select>
            <div className="flex gap-2">
              <button type="button" onClick={handleDownload} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                <Download className="w-4 h-4" /> Save Artwork
              </button>
              <button type="button" onClick={() => setImgEl(null)} className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">
                <RotateCcw className="w-3.5 h-3.5" /> New Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
