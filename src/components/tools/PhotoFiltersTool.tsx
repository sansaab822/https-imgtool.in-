"use client";

import { useEffect, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { canvasToBlob, downloadBlob, getExtensionForMime, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ToolDropzone } from "./ToolDropzone";

interface FilterState {
  brightness: number;
  contrast: number;
  saturate: number;
  grayscale: number;
  sepia: number;
  hue: number;
  invert: number;
  vignette: number;
}

const NEUTRAL: FilterState = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  hue: 0,
  invert: 0,
  vignette: 0,
};

const PRESETS: Array<{ name: string; values: FilterState }> = [
  { name: "Original", values: NEUTRAL },
  { name: "Classic B&W", values: { ...NEUTRAL, grayscale: 100, contrast: 118 } },
  { name: "Warm Vintage", values: { ...NEUTRAL, sepia: 38, saturate: 112, brightness: 104, vignette: 25 } },
  { name: "Crisp Studio", values: { ...NEUTRAL, contrast: 118, saturate: 112, brightness: 104 } },
  { name: "Doc High-Contrast", values: { ...NEUTRAL, grayscale: 100, contrast: 155, brightness: 108 } },
  { name: "Negative Invert", values: { ...NEUTRAL, invert: 100 } },
];

export function PhotoFiltersTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [srcUrl, setSrcUrl] = useState("");
  const [afterUrl, setAfterUrl] = useState("");
  const [fileName, setFileName] = useState("filtered-photo");
  const [filters, setFilters] = useState<FilterState>(NEUTRAL);
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setSrcUrl(loaded.objectUrl);
    setFileName(stripExtension(f.name));
    setFilters(NEUTRAL);
  };

  const renderCanvas = (canvas: HTMLCanvasElement, source: HTMLImageElement, scale = 1) => {
    const w = Math.max(1, Math.round(source.naturalWidth * scale));
    const h = Math.max(1, Math.round(source.naturalHeight * scale));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;

    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }

    ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) grayscale(${filters.grayscale}%) sepia(${filters.sepia}%) hue-rotate(${filters.hue}deg) invert(${filters.invert}%)`;
    ctx.drawImage(source, 0, 0, w, h);
    ctx.filter = "none";

    if (filters.vignette > 0) {
      const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, `rgba(0,0,0,${(filters.vignette / 100) * 0.8})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
  };

  useEffect(() => {
    if (!imgEl) return;
    const off = document.createElement("canvas");
    const scale = Math.min(1, 800 / Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
    renderCanvas(off, imgEl, scale);
    setAfterUrl(off.toDataURL("image/png"));
  }, [imgEl, filters, format]);

  const handleDownload = async () => {
    if (!imgEl) return;
    const full = document.createElement("canvas");
    renderCanvas(full, imgEl, 1);
    const blob = await canvasToBlob(full, format, 0.93);
    downloadBlob(blob, `${fileName}-filtered.${getExtensionForMime(format)}`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a photo to apply filters & color adjustments" onFiles={handleFiles} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setFilters(p.values)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:border-blue-500"
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            <div className="lg:col-span-2">
              {srcUrl && afterUrl ? (
                <BeforeAfterSlider
                  beforeUrl={srcUrl}
                  afterUrl={afterUrl}
                  beforeLabel="Original"
                  afterLabel="Filtered Preview"
                />
              ) : null}
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-3 text-xs">
              {(
                [
                  { key: "brightness", label: "Brightness", min: 40, max: 180, unit: "%" },
                  { key: "contrast", label: "Contrast", min: 40, max: 200, unit: "%" },
                  { key: "saturate", label: "Saturation", min: 0, max: 200, unit: "%" },
                  { key: "grayscale", label: "Grayscale (B&W)", min: 0, max: 100, unit: "%" },
                  { key: "sepia", label: "Sepia Warmth", min: 0, max: 100, unit: "%" },
                  { key: "hue", label: "Hue Rotate", min: -180, max: 180, unit: "°" },
                  { key: "invert", label: "Invert Colors", min: 0, max: 100, unit: "%" },
                  { key: "vignette", label: "Vignette", min: 0, max: 100, unit: "%" },
                ] as const
              ).map((s) => (
                <div key={s.key}>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>{s.label}</span>
                    <span className="text-blue-600 dark:text-blue-400">
                      {filters[s.key]}
                      {s.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    value={filters[s.key]}
                    onChange={(e) => setFilters((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))}
                    className="w-full accent-blue-600"
                  />
                </div>
              ))}

              <div className="pt-2 flex flex-wrap gap-2">
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as typeof format)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold"
                >
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
                >
                  <Download className="w-4 h-4" /> Export Photo
                </button>
                <button
                  type="button"
                  onClick={() => setImgEl(null)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Open Different Photo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
