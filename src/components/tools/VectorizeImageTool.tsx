"use client";

import { useState } from "react";
import { Check, Copy, Download, Loader2, Sparkles } from "lucide-react";
import { downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ToolDropzone } from "./ToolDropzone";

interface Point {
  x: number;
  y: number;
}

function rdpSimplify(pts: Point[], epsilon: number): Point[] {
  if (pts.length <= 3) return pts;
  const first = pts[0];
  const last = pts[pts.length - 1];
  let maxDist = 0;
  let index = 0;
  const dx = last.x - first.x;
  const dy = last.y - first.y;
  const denom = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < pts.length - 1; i++) {
    const dist = Math.abs(dy * pts[i].x - dx * pts[i].y + last.x * first.y - last.y * first.x) / denom;
    if (dist > maxDist) {
      maxDist = dist;
      index = i;
    }
  }
  if (maxDist > epsilon) {
    const left = rdpSimplify(pts.slice(0, index + 1), epsilon);
    const right = rdpSimplify(pts.slice(index), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [first, last];
}

// Trace directed boundary edges of a binary mask into closed polygon loops
function traceBinaryMaskToPath(mask: Uint8Array, w: number, h: number, scale: number, simplifyEps: number): string {
  const edgeMap = new Map<string, Point[]>();
  const addEdge = (x1: number, y1: number, x2: number, y2: number) => {
    const key = `${x1},${y1}`;
    const list = edgeMap.get(key) || [];
    list.push({ x: x2, y: y2 });
    edgeMap.set(key, list);
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (y === 0 || !mask[(y - 1) * w + x]) addEdge(x, y, x + 1, y);
      if (x === w - 1 || !mask[y * w + (x + 1)]) addEdge(x + 1, y, x + 1, y + 1);
      if (y === h - 1 || !mask[(y + 1) * w + x]) addEdge(x + 1, y + 1, x, y + 1);
      if (x === 0 || !mask[y * w + (x - 1)]) addEdge(x, y + 1, x, y);
    }
  }

  let pathStr = "";
  for (const [startKey, targets] of edgeMap.entries()) {
    while (targets.length > 0) {
      const [sx, sy] = startKey.split(",").map(Number);
      const startPt: Point = { x: sx, y: sy };
      const firstNext = targets.pop()!;
      const poly: Point[] = [startPt];
      let curr = firstNext;
      let prev = startPt;
      let guard = 0;

      while ((curr.x !== startPt.x || curr.y !== startPt.y) && guard < 120000) {
        guard++;
        poly.push(curr);
        const currKey = `${curr.x},${curr.y}`;
        const candidates = edgeMap.get(currKey);
        if (!candidates || candidates.length === 0) break;

        // Prefer straight continuation or right turn on boundary crossings
        let chosenIdx = 0;
        const dxIn = curr.x - prev.x;
        const dyIn = curr.y - prev.y;
        let bestDot = -2;
        for (let i = 0; i < candidates.length; i++) {
          const ndx = candidates[i].x - curr.x;
          const ndy = candidates[i].y - curr.y;
          const dot = dxIn * ndx + dyIn * ndy;
          if (dot > bestDot) {
            bestDot = dot;
            chosenIdx = i;
          }
        }
        const [next] = candidates.splice(chosenIdx, 1);
        prev = curr;
        curr = next;
      }

      if (poly.length >= 4) {
        const simplified = simplifyEps > 0 ? rdpSimplify(poly, simplifyEps) : poly;
        if (simplified.length >= 3) {
          pathStr +=
            "M" +
            simplified.map((p) => `${(p.x * scale).toFixed(1)} ${(p.y * scale).toFixed(1)}`).join("L") +
            "Z";
        }
      }
    }
  }
  return pathStr;
}

export function VectorizeImageTool() {
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState("");
  const [svgString, setSvgString] = useState("");
  const [svgUrl, setSvgUrl] = useState("");
  const [mode, setMode] = useState<"mono" | "poster">("mono");
  const [threshold, setThreshold] = useState(145);
  const [colorsCount, setColorsCount] = useState(4);
  const [smoothness, setSmoothness] = useState(0.8);
  const [monoInk, setMonoInk] = useState("#0f172a");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fileName, setFileName] = useState("vectorized");

  const vectorize = async (
    file: File,
    vMode = mode,
    vThresh = threshold,
    vColors = colorsCount,
    vSmooth = smoothness,
    vInk = monoInk
  ) => {
    setBusy(true);
    const loaded = await loadImageFromFile(file);
    setSrcUrl(loaded.objectUrl);

    // Work at controlled vector resolution for fast contour tracing + clean scaling
    const maxDim = 420;
    const ratio = Math.min(1, maxDim / Math.max(loaded.width, loaded.height));
    const w = Math.max(32, Math.round(loaded.width * ratio));
    const h = Math.max(32, Math.round(loaded.height * ratio));
    const outScale = Number((loaded.width / w).toFixed(3));

    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(loaded.img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);

    let pathsMarkup = "";

    if (vMode === "mono") {
      const mask = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const a = data[i * 4 + 3];
        const lum = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
        mask[i] = a > 60 && lum < vThresh ? 1 : 0;
      }
      const d = traceBinaryMaskToPath(mask, w, h, outScale, vSmooth);
      if (d) {
        pathsMarkup = `<path d="${d}" fill="${vInk}" fill-rule="evenodd" />`;
      }
    } else {
      // Fast quantile palette binning + per-color binary contour layer
      const buckets = new Map<string, { r: number; g: number; b: number; count: number; indices: number[] }>();
      const step = Math.max(24, Math.round(160 / vColors));
      for (let i = 0; i < w * h; i++) {
        const a = data[i * 4 + 3];
        if (a < 80) continue;
        const r = Math.min(255, Math.round(data[i * 4] / step) * step);
        const g = Math.min(255, Math.round(data[i * 4 + 1] / step) * step);
        const b = Math.min(255, Math.round(data[i * 4 + 2] / step) * step);
        // Skip near-pure white paper background
        if (r > 240 && g > 240 && b > 240) continue;
        const key = `${r},${g},${b}`;
        let entry = buckets.get(key);
        if (!entry) {
          entry = { r, g, b, count: 0, indices: [] };
          buckets.set(key, entry);
        }
        entry.count++;
        entry.indices.push(i);
      }

      const topPalette = [...buckets.values()]
        .sort((a, b) => b.count - a.count)
        .slice(0, vColors);

      // Assign each non-white pixel to nearest palette centroid
      const assigned = new Int16Array(w * h).fill(-1);
      for (let i = 0; i < w * h; i++) {
        if (data[i * 4 + 3] < 80) continue;
        const r = data[i * 4];
        const g = data[i * 4 + 1];
        const b = data[i * 4 + 2];
        if (r > 242 && g > 242 && b > 242) continue;
        let best = 0;
        let bestDist = Infinity;
        for (let p = 0; p < topPalette.length; p++) {
          const pal = topPalette[p];
          const d2 = (r - pal.r) ** 2 + (g - pal.g) ** 2 + (b - pal.b) ** 2;
          if (d2 < bestDist) {
            bestDist = d2;
            best = p;
          }
        }
        assigned[i] = best;
      }

      for (let p = 0; p < topPalette.length; p++) {
        const pal = topPalette[p];
        const mask = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) {
          mask[i] = assigned[i] === p ? 1 : 0;
        }
        const d = traceBinaryMaskToPath(mask, w, h, outScale, vSmooth);
        if (d) {
          const hex = `#${[pal.r, pal.g, pal.b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
          pathsMarkup += `\n  <path d="${d}" fill="${hex}" fill-rule="evenodd" />`;
        }
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${loaded.width} ${loaded.height}" width="${loaded.width}" height="${loaded.height}">\n  ${pathsMarkup}\n</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    setSvgString(svg);
    setSvgUrl(URL.createObjectURL(blob));
    setBusy(false);
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSrcFile(f);
    setFileName(stripExtension(f.name));
    await vectorize(f);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center gap-4 text-xs">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("mono");
              if (srcFile) vectorize(srcFile, "mono", threshold, colorsCount, smoothness, monoInk);
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold ${mode === "mono" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}
          >
            Monochrome Ink Trace
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("poster");
              if (srcFile) vectorize(srcFile, "poster", threshold, colorsCount, smoothness, monoInk);
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold ${mode === "poster" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}
          >
            Multi-Color Vector
          </button>
        </div>

        {mode === "mono" ? (
          <>
            <label className="flex items-center gap-2 font-semibold">
              Threshold: {threshold}
              <input
                type="range"
                min={40}
                max={230}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-24 accent-blue-600"
              />
            </label>
            <label className="flex items-center gap-2 font-semibold">
              Ink
              <input type="color" value={monoInk} onChange={(e) => setMonoInk(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
            </label>
          </>
        ) : (
          <label className="flex items-center gap-2 font-semibold">
            Palette Colors: {colorsCount}
            <input
              type="range"
              min={2}
              max={8}
              value={colorsCount}
              onChange={(e) => setColorsCount(Number(e.target.value))}
              className="w-24 accent-blue-600"
            />
          </label>
        )}

        <label className="flex items-center gap-2 font-semibold">
          Curve Smoothness: {smoothness}
          <input
            type="range"
            min={0.2}
            max={2.4}
            step={0.2}
            value={smoothness}
            onChange={(e) => setSmoothness(Number(e.target.value))}
            className="w-24 accent-blue-600"
          />
        </label>

        {srcFile && (
          <button
            type="button"
            onClick={() => vectorize(srcFile)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5" /> Re-trace SVG
          </button>
        )}
      </div>

      <ToolDropzone
        label="Drop a logo, sketch, icon, or silhouette PNG/JPG to vectorize into SVG"
        hint="Traces true vector paths (&lt;path&gt;) with curve simplification — scales without pixelation"
        onFiles={handleFiles}
      />

      {busy && (
        <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          <Loader2 className="w-4 h-4 animate-spin" /> Tracing vector contours...
        </div>
      )}

      {svgUrl && srcUrl && !busy && (
        <div className="space-y-4">
          <BeforeAfterSlider
            beforeUrl={srcUrl}
            afterUrl={svgUrl}
            beforeLabel="Raster Input"
            afterLabel="Crisp Vector SVG"
            checkerboard
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-500">
              SVG Payload Size: {(svgString.length / 1024).toFixed(1)} KB
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(svgString);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "SVG Copied" : "Copy SVG Code"}
              </button>
              <button
                type="button"
                onClick={() => downloadBlob(new Blob([svgString], { type: "image/svg+xml" }), `${fileName}.svg`)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                <Download className="w-4 h-4" /> Download .SVG Vector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
