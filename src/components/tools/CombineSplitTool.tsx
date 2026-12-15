"use client";

import { useState } from "react";
import { Archive, ArrowDown, ArrowUp, Download, Trash2 } from "lucide-react";
import {
  canvasToBlob,
  downloadAsZip,
  downloadBlob,
  getExtensionForMime,
  loadImageFromFile,
  stripExtension,
} from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface LoadedSlide {
  id: string;
  file: File;
  img: HTMLImageElement;
  url: string;
}

export function CombineSplitTool() {
  const [tab, setTab] = useState<"combine" | "split">("combine");

  // Combine state
  const [slides, setSlides] = useState<LoadedSlide[]>([]);
  const [direction, setDirection] = useState<"horizontal" | "vertical">("horizontal");
  const [normalizeSize, setNormalizeSize] = useState(true);
  const [gap, setGap] = useState(16);
  const [bg, setBg] = useState("#ffffff");
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");

  // Split state
  const [splitImg, setSplitImg] = useState<LoadedSlide | null>(null);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);

  const addCombineFiles = async (files: File[]) => {
    const added: LoadedSlide[] = [];
    for (const f of files) {
      const loaded = await loadImageFromFile(f);
      added.push({ id: `${f.name}-${Date.now()}-${Math.random()}`, file: f, img: loaded.img, url: loaded.objectUrl });
    }
    setSlides((prev) => [...prev, ...added]);
  };

  const moveSlide = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= slides.length) return;
    const copy = [...slides];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked);
    setSlides(copy);
  };

  const exportCombined = async () => {
    if (slides.length === 0) return;
    const dims = slides.map((s) => ({ w: s.img.naturalWidth, h: s.img.naturalHeight }));
    const refW = Math.min(2000, Math.max(...dims.map((d) => d.w)));
    const refH = Math.min(2000, Math.max(...dims.map((d) => d.h)));

    const scaled = slides.map((s) => {
      if (!normalizeSize) return { img: s.img, w: s.img.naturalWidth, h: s.img.naturalHeight };
      if (direction === "horizontal") {
        const w = Math.round((s.img.naturalWidth / s.img.naturalHeight) * refH);
        return { img: s.img, w, h: refH };
      }
      const h = Math.round((s.img.naturalHeight / s.img.naturalWidth) * refW);
      return { img: s.img, w: refW, h };
    });

    const totalW =
      direction === "horizontal"
        ? scaled.reduce((sum, s) => sum + s.w, 0) + gap * (scaled.length + 1)
        : Math.max(...scaled.map((s) => s.w)) + gap * 2;
    const totalH =
      direction === "vertical"
        ? scaled.reduce((sum, s) => sum + s.h, 0) + gap * (scaled.length + 1)
        : Math.max(...scaled.map((s) => s.h)) + gap * 2;

    const canvas = document.createElement("canvas");
    canvas.width = totalW;
    canvas.height = totalH;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, totalW, totalH);

    let cursor = gap;
    for (const s of scaled) {
      if (direction === "horizontal") {
        const y = Math.round((totalH - s.h) / 2);
        ctx.drawImage(s.img, cursor, y, s.w, s.h);
        cursor += s.w + gap;
      } else {
        const x = Math.round((totalW - s.w) / 2);
        ctx.drawImage(s.img, x, cursor, s.w, s.h);
        cursor += s.h + gap;
      }
    }

    const blob = await canvasToBlob(canvas, format, 0.93);
    downloadBlob(blob, `imgtool-combined.${getExtensionForMime(format)}`);
  };

  const handleSplitFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setSplitImg({ id: f.name, file: f, img: loaded.img, url: loaded.objectUrl });
  };

  const exportSplitZip = async () => {
    if (!splitImg) return;
    const w = splitImg.img.naturalWidth;
    const h = splitImg.img.naturalHeight;
    const tileW = Math.floor(w / cols);
    const tileH = Math.floor(h / rows);
    const entries: Array<{ name: string; blob: Blob }> = [];
    const ext = getExtensionForMime(format);
    const base = stripExtension(splitImg.file.name);

    let idx = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const canvas = document.createElement("canvas");
        canvas.width = tileW;
        canvas.height = tileH;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(splitImg.img, c * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH);
        const blob = await canvasToBlob(canvas, format, 0.93);
        entries.push({ name: `${base}-tile-${idx}-r${r + 1}c${c + 1}.${ext}`, blob });
        idx++;
      }
    }

    await downloadAsZip(entries, `${base}-${rows}x${cols}-tiles.zip`);
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setTab("combine")}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold ${tab === "combine" ? "bg-blue-600 text-white" : "text-slate-600 dark:text-slate-300"}`}
        >
          Combine / Merge Photos
        </button>
        <button
          type="button"
          onClick={() => setTab("split")}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold ${tab === "split" ? "bg-blue-600 text-white" : "text-slate-600 dark:text-slate-300"}`}
        >
          Split Photo Into Grid Tiles
        </button>
      </div>

      {tab === "combine" ? (
        <div className="space-y-5">
          <ToolDropzone multiple label="Drop 2 or more images to stitch side-by-side or vertically" onFiles={addCombineFiles} />

          {slides.length > 0 && (
            <>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center gap-4 text-xs">
                <select value={direction} onChange={(e) => setDirection(e.target.value as typeof direction)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                  <option value="horizontal">Side-by-Side (Horizontal)</option>
                  <option value="vertical">Stacked (Vertical)</option>
                </select>

                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" checked={normalizeSize} onChange={(e) => setNormalizeSize(e.target.checked)} className="accent-blue-600" />
                  Match Dimensions Automatically
                </label>

                <label className="flex items-center gap-2 font-semibold">
                  Spacing: {gap}px
                  <input type="range" min={0} max={80} value={gap} onChange={(e) => setGap(Number(e.target.value))} className="w-24 accent-blue-600" />
                </label>

                <label className="flex items-center gap-2 font-semibold">
                  Frame BG:
                  <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
                </label>

                <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>

              <div className="space-y-2">
                {slides.map((s, idx) => (
                  <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-center text-xs font-bold text-slate-400">#{idx + 1}</span>
                      <img src={s.url} alt={s.file.name} className="w-11 h-11 rounded object-cover" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{s.file.name}</p>
                        <p className="text-[11px] text-slate-500">{s.img.naturalWidth} × {s.img.naturalHeight} px</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveSlide(idx, -1)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
                      <button type="button" onClick={() => moveSlide(idx, 1)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
                      <button type="button" onClick={() => setSlides((p) => p.filter((x) => x.id !== s.id))} className="p-1.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40" aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>

              <button type="button" onClick={exportCombined} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                <Download className="w-4 h-4" /> Combine & Download Image
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {!splitImg ? (
            <ToolDropzone label="Drop an image to slice into grid tiles (e.g. Instagram 3×3 or 1×3)" onFiles={handleSplitFile} />
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center gap-4 text-xs">
                <label className="font-semibold">
                  Rows:
                  <input type="number" min={1} max={10} value={rows} onChange={(e) => setRows(Math.max(1, Math.min(10, Number(e.target.value))))} className="ml-2 w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 font-bold" />
                </label>
                <label className="font-semibold">
                  Columns:
                  <input type="number" min={1} max={10} value={cols} onChange={(e) => setCols(Math.max(1, Math.min(10, Number(e.target.value))))} className="ml-2 w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 font-bold" />
                </label>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => { setRows(3); setCols(3); }} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold">3×3 Grid</button>
                  <button type="button" onClick={() => { setRows(1); setCols(3); }} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold">1×3 Carousel</button>
                  <button type="button" onClick={() => { setRows(2); setCols(2); }} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold">2×2 Grid</button>
                </div>
              </div>

              <div className="relative inline-block rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <img src={splitImg.url} alt="Grid preview" className="max-h-[420px] w-auto block" />
                <div
                  className="absolute inset-0 grid pointer-events-none"
                  style={{
                    gridTemplateRows: `repeat(${rows}, 1fr)`,
                    gridTemplateColumns: `repeat(${cols}, 1fr)`,
                  }}
                >
                  {Array.from({ length: rows * cols }).map((_, idx) => (
                    <div key={idx} className="border border-white/80 shadow-inner flex items-center justify-center text-xs font-bold text-white drop-shadow">
                      {idx + 1}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={exportSplitZip} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                  <Archive className="w-4 h-4" /> Download {rows * cols} Tiles as ZIP
                </button>
                <button type="button" onClick={() => setSplitImg(null)} className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">
                  Choose Another Image
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
