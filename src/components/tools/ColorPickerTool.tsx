"use client";

import { useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

function toHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function relLuminance(hex: string) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lin = [r, g, b].map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(hex1: string, hex2: string) {
  const l1 = relLuminance(hex1);
  const l2 = relLuminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function ColorPickerTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [picked, setPicked] = useState({ hex: "#2563EB", rgb: "rgb(37, 99, 235)", hsl: "hsl(221, 83%, 53%)" });
  const [palette, setPalette] = useState<string[]>([]);
  const [fgColor, setFgColor] = useState("#0F172A");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [copied, setCopied] = useState<string | null>(null);

  const copyVal = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(val);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // ignore
    }
  };

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);

    // Extract dominant quantized palette
    const c = document.createElement("canvas");
    const size = 96;
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(loaded.img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const qr = Math.round(data[i] / 32) * 32;
      const qg = Math.round(data[i + 1] / 32) * 32;
      const qb = Math.round(data[i + 2] / 32) * 32;
      const key = `${qr},${qg},${qb}`;
      const existing = buckets.get(key);
      if (existing) {
        existing.count++;
        existing.r += data[i];
        existing.g += data[i + 1];
        existing.b += data[i + 2];
      } else {
        buckets.set(key, { count: 1, r: data[i], g: data[i + 1], b: data[i + 2] });
      }
    }

    const sorted = Array.from(buckets.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
      .map((b) =>
        toHex(Math.round(b.r / b.count), Math.round(b.g / b.count), Math.round(b.b / b.count))
      );
    setPalette(sorted);
    if (sorted[0]) setPicked({ hex: sorted[0], rgb: sorted[0], hsl: sorted[0] });
  };

  const sampleAtClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!imgEl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(imgEl.naturalWidth - 1, Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * imgEl.naturalWidth)));
    const y = Math.min(imgEl.naturalHeight - 1, Math.max(0, Math.round(((e.clientY - rect.top) / rect.height) * imgEl.naturalHeight)));
    const c = document.createElement("canvas");
    c.width = imgEl.naturalWidth;
    c.height = imgEl.naturalHeight;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(imgEl, 0, 0);
    const p = ctx.getImageData(x, y, 1, 1).data;
    const hex = toHex(p[0], p[1], p[2]);
    setPicked({ hex, rgb: `rgb(${p[0]}, ${p[1]}, ${p[2]})`, hsl: rgbToHsl(p[0], p[1], p[2]) });
  };

  const ratio = contrastRatio(fgColor, bgColor);

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a photo, UI screenshot, or logo to pick colors & extract palettes" onFiles={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-2">
            <p className="text-xs text-slate-500">Click anywhere on the image below to inspect exact pixel HEX, RGB, and HSL codes.</p>
            <div className="checkerboard-bg rounded-2xl p-4 flex justify-center">
              <img
                src={imgEl.src}
                alt="Color sampling canvas"
                onClick={sampleAtClick}
                className="max-w-full max-h-[450px] cursor-crosshair rounded shadow-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl border border-slate-300 shadow-inner shrink-0" style={{ backgroundColor: picked.hex }} />
              <div className="min-w-0 flex-1 space-y-1 text-xs">
                {[picked.hex, picked.rgb, picked.hsl].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => copyVal(val)}
                    className="w-full flex items-center justify-between px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-[11px] hover:border-blue-500"
                  >
                    <span className="truncate">{val}</span>
                    {copied === val ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {palette.length > 0 && (
              <div>
                <p className="text-xs font-bold mb-2">Extracted Dominant Palette</p>
                <div className="grid grid-cols-3 gap-2">
                  {palette.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => copyVal(hex)}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-950 text-center"
                    >
                      <div className="h-8 w-full" style={{ backgroundColor: hex }} />
                      <span className="block py-1 font-mono text-[10px] font-semibold">
                        {copied === hex ? "Copied!" : hex}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2 text-xs">
              <p className="font-bold">WCAG Contrast Check</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 font-medium">
                  <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-6 h-6 rounded" />
                  <span>Text: {fgColor}</span>
                </label>
                <label className="flex items-center gap-2 font-medium">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-6 h-6 rounded" />
                  <span>BG: {bgColor}</span>
                </label>
              </div>
              <div className="rounded-xl p-2.5 text-center font-bold border border-slate-200 dark:border-slate-700" style={{ backgroundColor: bgColor, color: fgColor }}>
                Ratio {ratio.toFixed(2)}:1 — {ratio >= 7 ? "AAA Pass" : ratio >= 4.5 ? "AA Pass" : "Low Contrast"}
              </div>
            </div>

            <button type="button" onClick={() => setImgEl(null)} className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">
              <RotateCcw className="w-3.5 h-3.5" /> New Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
