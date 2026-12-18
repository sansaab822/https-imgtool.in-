"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { canvasToBlob, downloadBlob, getExtensionForMime, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ToolDropzone } from "./ToolDropzone";

type EnhanceCategory = "portrait" | "object" | "scenery" | "pets" | "text";

const PRESET_PROFILES: Record<
  EnhanceCategory,
  { label: string; contrast: number; saturate: number; brightness: number; usmAmount: number; denoiseRadius: number; sigmaColor: number }
> = {
  portrait: { label: "Portrait (Smooth Skin + Crisp Eyes)", contrast: 1.07, saturate: 1.05, brightness: 1.02, usmAmount: 1.6, denoiseRadius: 2, sigmaColor: 42 },
  object: { label: "Product / Object (Razor Edges)", contrast: 1.1, saturate: 1.08, brightness: 1.02, usmAmount: 2.1, denoiseRadius: 1, sigmaColor: 28 },
  scenery: { label: "Scenery & Landscape (Vivid Clarity)", contrast: 1.12, saturate: 1.14, brightness: 1.02, usmAmount: 1.9, denoiseRadius: 1, sigmaColor: 26 },
  pets: { label: "Pets & Fur Detail", contrast: 1.08, saturate: 1.06, brightness: 1.02, usmAmount: 1.8, denoiseRadius: 2, sigmaColor: 34 },
  text: { label: "Text & Scanned Document", contrast: 1.24, saturate: 0.85, brightness: 1.03, usmAmount: 2.6, denoiseRadius: 1, sigmaColor: 50 },
};

function runBilateralDenoise(src: Uint8ClampedArray, w: number, h: number, radius: number, sigmaColor: number) {
  if (radius <= 0) return src;
  const out = new Uint8ClampedArray(src.length);
  const invSigma2 = 1 / (2 * sigmaColor * sigmaColor);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r0 = src[i], g0 = src[i + 1], b0 = src[i + 2];
      let sr = 0, sg = 0, sb = 0, wSum = 0;
      for (let dy = -radius; dy <= radius; dy++) {
        const ny = Math.min(h - 1, Math.max(0, y + dy));
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = Math.min(w - 1, Math.max(0, x + dx));
          const j = (ny * w + nx) * 4;
          const dr = src[j] - r0, dg = src[j + 1] - g0, db = src[j + 2] - b0;
          const weight = Math.exp(-(dr * dr + dg * dg + db * db) * invSigma2);
          sr += src[j] * weight;
          sg += src[j + 1] * weight;
          sb += src[j + 2] * weight;
          wSum += weight;
        }
      }
      out[i] = sr / wSum;
      out[i + 1] = sg / wSum;
      out[i + 2] = sb / wSum;
      out[i + 3] = src[i + 3];
    }
  }
  return out;
}

function runUnsharpPass(src: Uint8ClampedArray, w: number, h: number, amount: number, threshold = 3) {
  const out = new Uint8ClampedArray(src);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const center = src[i + c];
        const avg =
          (src[((y - 1) * w + x) * 4 + c] +
            src[((y + 1) * w + x) * 4 + c] +
            src[(y * w + x - 1) * 4 + c] +
            src[(y * w + x + 1) * 4 + c]) *
          0.25;
        const diff = center - avg;
        if (Math.abs(diff) > threshold) {
          out[i + c] = Math.max(0, Math.min(255, Math.round(center + diff * amount)));
        }
      }
    }
  }
  return out;
}

export function ImageEnhancerTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [origUrl, setOrigUrl] = useState("");
  const [outUrl, setOutUrl] = useState("");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [fileName, setFileName] = useState("enhanced");
  const [category, setCategory] = useState<EnhanceCategory>("portrait");
  const [upscale2x, setUpscale2x] = useState(false);
  const [strength, setStrength] = useState(100);
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  const [busy, setBusy] = useState(false);

  const processEnhancement = useCallback(
    async (source: HTMLImageElement) => {
      setBusy(true);
      await new Promise((r) => setTimeout(r, 20));
      const prof = PRESET_PROFILES[category];
      const maxProcess = upscale2x ? 1800 : 1600;
      const baseScale = Math.min(1, maxProcess / Math.max(source.naturalWidth, source.naturalHeight));
      const scale = upscale2x ? Math.min(2, baseScale * 1.8) : baseScale;
      const w = Math.max(2, Math.round(source.naturalWidth * scale));
      const h = Math.max(2, Math.round(source.naturalHeight * scale));

      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      const mult = strength / 100;
      const contrastPct = Math.round(100 + (prof.contrast - 1) * 100 * mult);
      const satPct = Math.round(100 + (prof.saturate - 1) * 100 * mult);
      const brightPct = Math.round(100 + (prof.brightness - 1) * 100 * mult);

      ctx.filter = `contrast(${contrastPct}%) saturate(${satPct}%) brightness(${brightPct}%)`;
      ctx.drawImage(source, 0, 0, w, h);
      ctx.filter = "none";

      const imgData = ctx.getImageData(0, 0, w, h);
      const denoised = runBilateralDenoise(
        imgData.data,
        w,
        h,
        w * h > 1600000 ? 1 : prof.denoiseRadius,
        prof.sigmaColor
      );
      const sharpened = runUnsharpPass(denoised, w, h, prof.usmAmount * mult, category === "text" ? 0 : 2);
      ctx.putImageData(new ImageData(sharpened, w, h), 0, 0);

      const blob = await canvasToBlob(c, format, 0.94);
      setOutBlob(blob);
      setOutUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
      setBusy(false);
    },
    [category, upscale2x, strength, format]
  );

  useEffect(() => {
    if (imgEl) {
      processEnhancement(imgEl);
    }
  }, [imgEl, processEnhancement]);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setFileName(stripExtension(f.name));
    setOrigUrl(loaded.objectUrl);
    setImgEl(loaded.img);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {(Object.keys(PRESET_PROFILES) as EnhanceCategory[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={`px-3 py-2.5 rounded-xl border text-xs font-bold capitalize transition-colors ${
              category === key
                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400"
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      {!imgEl ? (
        <ToolDropzone label="Drop a soft photo, portrait, or document scan to restore clarity" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-2">
            {busy || !outUrl ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-14 text-center space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Applying bilateral surface denoise &amp; multi-scale unsharp mask...
                </p>
              </div>
            ) : (
              <BeforeAfterSlider
                beforeUrl={origUrl}
                afterUrl={outUrl}
                beforeLabel="Original"
                afterLabel={`Enhanced (${category})`}
              />
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>{PRESET_PROFILES[category].label}</span>
            </div>

            <label className="block font-semibold">
              Restoration Strength: {strength}%
              <input type="range" min={30} max={150} value={strength} onChange={(e) => setStrength(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={upscale2x} onChange={(e) => setUpscale2x(e.target.checked)} className="accent-blue-600" />
              Enable HD Upscale + Post-Sharpen
            </label>

            <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/webp">WebP</option>
            </select>

            <button
              type="button"
              disabled={!outBlob || busy}
              onClick={() => outBlob && downloadBlob(outBlob, `${fileName}-enhanced.${getExtensionForMime(format)}`)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Download Enhanced Image
            </button>

            <button type="button" onClick={() => setImgEl(null)} className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
              <RotateCcw className="w-3.5 h-3.5" /> New Photo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
