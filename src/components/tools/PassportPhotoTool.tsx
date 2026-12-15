"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { setJpegDpi, setPngDpi } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob, formatBytes, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

const COUNTRY_SPECS = [
  { id: "in", label: "India Passport / Visa (35 × 45 mm)", wPx: 413, hPx: 531 },
  { id: "us", label: "USA Passport / DS-160 (2 × 2 in)", wPx: 600, hPx: 600 },
  { id: "uk", label: "UK / Schengen Europe (35 × 45 mm)", wPx: 413, hPx: 531 },
  { id: "jp", label: "Japan Visa (45 × 45 mm)", wPx: 531, hPx: 531 },
];

export function PassportPhotoTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [specId, setSpecId] = useState("in");
  const [sheet, setSheet] = useState<"single" | "4x6" | "a4">("4x6");
  const [zoom, setZoom] = useState(1.1);
  const [offsetY, setOffsetY] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [cutGuides, setCutGuides] = useState(true);
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const previewRef = useRef<HTMLCanvasElement>(null);

  const spec = COUNTRY_SPECS.find((s) => s.id === specId) || COUNTRY_SPECS[0];

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setZoom(1.05);
    setOffsetX(0);
    setOffsetY(0);
  };

  const renderSinglePhoto = (): HTMLCanvasElement => {
    const c = document.createElement("canvas");
    c.width = spec.wPx;
    c.height = spec.hPx;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, c.width, c.height);

    if (imgEl) {
      const baseScale = Math.max(c.width / imgEl.naturalWidth, c.height / imgEl.naturalHeight) * zoom;
      const drawW = imgEl.naturalWidth * baseScale;
      const drawH = imgEl.naturalHeight * baseScale;
      const dx = (c.width - drawW) / 2 + (offsetX / 100) * c.width;
      const dy = (c.height - drawH) / 2 + (offsetY / 100) * c.height;
      ctx.drawImage(imgEl, dx, dy, drawW, drawH);
    }
    return c;
  };

  const renderSheetCanvas = (): HTMLCanvasElement => {
    const single = renderSinglePhoto();
    if (sheet === "single") return single;

    const sheetW = sheet === "4x6" ? 1800 : 2480;
    const sheetH = sheet === "4x6" ? 1200 : 3508;
    const out = document.createElement("canvas");
    out.width = sheetW;
    out.height = sheetH;
    const ctx = out.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sheetW, sheetH);

    const gap = 24;
    const cols = Math.floor((sheetW - gap) / (spec.wPx + gap));
    const rows = Math.floor((sheetH - gap) / (spec.hPx + gap));
    const totalGridW = cols * spec.wPx + (cols - 1) * gap;
    const totalGridH = rows * spec.hPx + (rows - 1) * gap;
    const startX = Math.round((sheetW - totalGridW) / 2);
    const startY = Math.round((sheetH - totalGridH) / 2);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = startX + c * (spec.wPx + gap);
        const y = startY + r * (spec.hPx + gap);
        ctx.drawImage(single, x, y);
        if (cutGuides) {
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, spec.wPx, spec.hPx);
        }
      }
    }
    return out;
  };

  useEffect(() => {
    if (!imgEl || !previewRef.current) return;
    const sheetCanvas = renderSheetCanvas();
    const pCanvas = previewRef.current;
    const scale = Math.min(1, 640 / Math.max(sheetCanvas.width, sheetCanvas.height));
    pCanvas.width = Math.round(sheetCanvas.width * scale);
    pCanvas.height = Math.round(sheetCanvas.height * scale);
    const pctx = pCanvas.getContext("2d")!;
    pctx.drawImage(sheetCanvas, 0, 0, pCanvas.width, pCanvas.height);
  });

  const handleDownload = async () => {
    const out = renderSheetCanvas();
    const mime = format === "jpeg" ? "image/jpeg" : "image/png";
    const blob = await canvasToBlob(out, mime, 0.95);
    const arr = new Uint8Array(await blob.arrayBuffer());
    const tagged = format === "jpeg" ? setJpegDpi(arr, 300) : setPngDpi(arr, 300);
    const safeBytes = new Uint8Array(tagged);
    const finalBlob = new Blob([safeBytes], { type: mime });
    downloadBlob(finalBlob, `passport-${specId}-${sheet}-300dpi.${format === "jpeg" ? "jpg" : "png"}`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a front-facing portrait for Passport Photo & Print Sheet" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-4 flex justify-center">
              <canvas ref={previewRef} className="max-w-full max-h-[480px] rounded shadow" />
            </div>
            <p className="text-xs text-slate-500">
              Output embedded at true 300 DPI ({sheet === "single" ? `${spec.wPx}×${spec.hPx} px` : sheet === "4x6" ? "1800×1200 px (4×6 in)" : "2480×3508 px (A4)"}).
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold mb-1">Country / Visa Standard</label>
              <select value={specId} onChange={(e) => setSpecId(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                {COUNTRY_SPECS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">Output Layout</label>
              <select value={sheet} onChange={(e) => setSheet(e.target.value as typeof sheet)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                <option value="4x6">4×6 Inch Photo Lab Sheet (Multi-Copy)</option>
                <option value="a4">A4 Printable Sheet (Multi-Copy)</option>
                <option value="single">Single Digital Photo Only</option>
              </select>
            </div>

            <label className="block font-semibold">
              Zoom: {zoom.toFixed(2)}×
              <input type="range" min={0.7} max={2.4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>
            <label className="block font-semibold">
              Horizontal Adjust: {offsetX}%
              <input type="range" min={-35} max={35} value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>
            <label className="block font-semibold">
              Vertical Adjust: {offsetY}%
              <input type="range" min={-35} max={35} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <div className="flex items-center justify-between">
              <span className="font-semibold">Padding / Backdrop:</span>
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
            </div>

            {sheet !== "single" && (
              <label className="flex items-center gap-2 font-semibold">
                <input type="checkbox" checked={cutGuides} onChange={(e) => setCutGuides(e.target.checked)} className="accent-blue-600" />
                Show subtle scissor cut lines
              </label>
            )}

            <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
              <option value="jpeg">JPG (300 DPI Embedded)</option>
              <option value="png">PNG (300 DPI Embedded)</option>
            </select>

            <button type="button" onClick={handleDownload} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              <Download className="w-4 h-4" /> Download 300 DPI {sheet === "single" ? "Photo" : "Print Sheet"}
            </button>

            <button type="button" onClick={() => setImgEl(null)} className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
              <RotateCcw className="w-3.5 h-3.5" /> Change Portrait
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
