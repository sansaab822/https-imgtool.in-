"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, RotateCcw } from "lucide-react";
import { setJpegDpi } from "@/lib/binaryTools";
import { compressCanvasToTargetKb, downloadBlob, formatBytes, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

const PAN_MODES = [
  { id: "uti-photo", label: "UTIITSL Photo (213×213px · 300 DPI · <30KB)", w: 213, h: 213, dpi: 300, maxKb: 28, cleanInk: false },
  { id: "uti-sign", label: "UTIITSL Signature (1063×472px · 600 DPI · <60KB)", w: 1063, h: 472, dpi: 600, maxKb: 55, cleanInk: true },
  { id: "nsdl-photo", label: "Protean NSDL Photo (197×276px · 200 DPI · <50KB)", w: 197, h: 276, dpi: 200, maxKb: 46, cleanInk: false },
  { id: "nsdl-sign", label: "Protean NSDL Signature (354×157px · 200 DPI · <50KB)", w: 354, h: 157, dpi: 200, maxKb: 45, cleanInk: true },
] as const;

export function PanCardTool() {
  const [modeId, setModeId] = useState<(typeof PAN_MODES)[number]["id"]>("uti-photo");
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [cleanPaper, setCleanPaper] = useState(false);
  const [threshold, setThreshold] = useState(195);
  const [resultInfo, setResultInfo] = useState<{ blob: Blob; sizeStr: string } | null>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);

  const spec = PAN_MODES.find((m) => m.id === modeId) || PAN_MODES[0];

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setCleanPaper(spec.cleanInk);
    setResultInfo(null);
  };

  const buildCanvas = (): HTMLCanvasElement => {
    const c = document.createElement("canvas");
    c.width = spec.w;
    c.height = spec.h;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, spec.w, spec.h);

    if (imgEl) {
      const base = spec.cleanInk
        ? Math.min(spec.w / imgEl.naturalWidth, spec.h / imgEl.naturalHeight) * zoom
        : Math.max(spec.w / imgEl.naturalWidth, spec.h / imgEl.naturalHeight) * zoom;
      const dw = imgEl.naturalWidth * base;
      const dh = imgEl.naturalHeight * base;
      ctx.drawImage(imgEl, (spec.w - dw) / 2, (spec.h - dh) / 2, dw, dh);

      if (cleanPaper) {
        const data = ctx.getImageData(0, 0, spec.w, spec.h);
        const px = data.data;
        for (let i = 0; i < px.length; i += 4) {
          const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          if (lum >= threshold) {
            px[i] = 255;
            px[i + 1] = 255;
            px[i + 2] = 255;
          } else {
            const dark = Math.max(0, Math.round(lum * 0.45));
            px[i] = dark;
            px[i + 1] = dark;
            px[i + 2] = dark;
          }
        }
        ctx.putImageData(data, 0, 0);
      }
    }
    return c;
  };

  useEffect(() => {
    if (!imgEl || !previewRef.current) return;
    const c = buildCanvas();
    const pv = previewRef.current;
    pv.width = c.width;
    pv.height = c.height;
    pv.getContext("2d")!.drawImage(c, 0, 0);
  });

  const generatePanFile = async () => {
    if (!imgEl) return;
    const canvas = buildCanvas();
    const { blob } = await compressCanvasToTargetKb(canvas, "image/jpeg", spec.maxKb, false, "#ffffff");
    const arr = new Uint8Array(await blob.arrayBuffer());
    const tagged = setJpegDpi(arr, spec.dpi);
    const outBlob = new Blob([new Uint8Array(tagged)], { type: "image/jpeg" });
    setResultInfo({ blob: outBlob, sizeStr: formatBytes(outBlob.size) });
    downloadBlob(outBlob, `pan-${spec.id}-${spec.dpi}dpi.jpg`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {PAN_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setModeId(m.id);
              setCleanPaper(m.cleanInk);
              setResultInfo(null);
            }}
            className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
              modeId === m.id
                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {!imgEl ? (
        <ToolDropzone label="Drop your PAN Photo or Signature scan" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="checkerboard-bg rounded-2xl p-6 flex flex-col items-center justify-center gap-3">
            <canvas ref={previewRef} className="max-w-full max-h-[340px] border border-slate-300 dark:border-slate-700 rounded shadow-sm bg-white" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Exact Output: {spec.w} × {spec.h} px @ {spec.dpi} DPI (Max {spec.maxKb} KB)
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            <label className="block font-semibold">
              Framing Zoom: {zoom.toFixed(2)}×
              <input type="range" min={0.6} max={2.0} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={cleanPaper} onChange={(e) => setCleanPaper(e.target.checked)} className="accent-blue-600" />
              Clean grey paper shadow & darken signature ink
            </label>

            {cleanPaper && (
              <label className="block font-semibold">
                Paper White Cutoff: {threshold}
                <input type="range" min={120} max={240} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
              </label>
            )}

            {resultInfo && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Saved {spec.w}×{spec.h}px JPEG at {spec.dpi} DPI ({resultInfo.sizeStr})</span>
              </div>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={generatePanFile} className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                <Download className="w-4 h-4" /> Download PAN {spec.cleanInk ? "Signature" : "Photo"}
              </button>
              <button type="button" onClick={() => setImgEl(null)} className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold inline-flex items-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
