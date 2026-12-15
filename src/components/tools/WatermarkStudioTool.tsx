"use client";

import { useEffect, useRef, useState } from "react";
import { Archive, Download, Loader2 } from "lucide-react";
import {
  canvasToBlob,
  downloadAsZip,
  downloadBlob,
  getExtensionForMime,
  loadImageFromFile,
  stripExtension,
} from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function WatermarkStudioTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [previewImg, setPreviewImg] = useState<HTMLImageElement | null>(null);
  const [wmType, setWmType] = useState<"text" | "logo">("text");
  const [text, setText] = useState("© imgtool.in — Proof Copy");
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [layout, setLayout] = useState<"corner" | "center" | "tiled">("tiled");
  const [opacity, setOpacity] = useState(32);
  const [scalePct, setScalePct] = useState(5);
  const [angle, setAngle] = useState(-30);
  const [color, setColor] = useState("#ffffff");
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Array<{ name: string; blob: Blob }>>([]);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleSourceFiles = async (selected: File[]) => {
    setFiles((prev) => [...prev, ...selected]);
    setResults([]);
    if (!previewImg && selected[0]) {
      const loaded = await loadImageFromFile(selected[0]);
      setPreviewImg(loaded.img);
    }
  };

  const handleLogoFile = async (selected: File[]) => {
    if (!selected[0]) return;
    const loaded = await loadImageFromFile(selected[0]);
    setLogoImg(loaded.img);
    setWmType("logo");
  };

  const paintWatermarked = (canvas: HTMLCanvasElement, source: HTMLImageElement) => {
    const w = source.naturalWidth;
    const h = source.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(source, 0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = opacity / 100;
    const fontSize = Math.max(14, Math.round((Math.min(w, h) * scalePct) / 100));
    ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = color;
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.shadowBlur = Math.max(2, fontSize * 0.12);

    const drawStamp = (cx: number, cy: number, rotDeg: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rotDeg * Math.PI) / 180);
      if (wmType === "logo" && logoImg) {
        const logoW = Math.max(30, (w * scalePct * 2.5) / 100);
        const logoH = (logoW / logoImg.naturalWidth) * logoImg.naturalHeight;
        ctx.drawImage(logoImg, -logoW / 2, -logoH / 2, logoW, logoH);
      } else {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text || "Watermark", 0, 0);
      }
      ctx.restore();
    };

    if (layout === "corner") {
      const pad = Math.max(20, w * 0.05);
      if (wmType === "logo" && logoImg) {
        const logoW = Math.max(30, (w * scalePct * 2.2) / 100);
        const logoH = (logoW / logoImg.naturalWidth) * logoImg.naturalHeight;
        ctx.drawImage(logoImg, w - logoW - pad, h - logoH - pad, logoW, logoH);
      } else {
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText(text || "Watermark", w - pad, h - pad);
      }
    } else if (layout === "center") {
      drawStamp(w / 2, h / 2, angle);
    } else {
      const stepX = Math.max(140, w * 0.34);
      const stepY = Math.max(100, h * 0.25);
      for (let y = -h * 0.2; y < h * 1.2; y += stepY) {
        for (let x = -w * 0.2; x < w * 1.2; x += stepX) {
          drawStamp(x, y, angle);
        }
      }
    }
    ctx.restore();
  };

  useEffect(() => {
    if (!previewImg || !previewCanvasRef.current) return;
    paintWatermarked(previewCanvasRef.current, previewImg);
  });

  const processBatch = async () => {
    if (files.length === 0) return;
    setBusy(true);
    const out: Array<{ name: string; blob: Blob }> = [];
    const ext = getExtensionForMime(format);
    for (const f of files) {
      const { img, objectUrl } = await loadImageFromFile(f);
      const c = document.createElement("canvas");
      paintWatermarked(c, img);
      URL.revokeObjectURL(objectUrl);
      const blob = await canvasToBlob(c, format, 0.92);
      out.push({ name: `${stripExtension(f.name)}-watermarked.${ext}`, blob });
    }
    setResults(out);
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone multiple label="Drop one or multiple photos to watermark in batch" onFiles={handleSourceFiles} />

      {files.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-3">
            <div className="checkerboard-bg rounded-2xl p-4 flex justify-center">
              <canvas ref={previewCanvasRef} className="max-w-full max-h-[440px] rounded shadow-sm" />
            </div>
            <p className="text-xs text-slate-500">{files.length} image(s) queued in batch.</p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-3.5 text-xs">
            <div className="flex gap-2">
              <button type="button" onClick={() => setWmType("text")} className={`flex-1 py-1.5 rounded-lg font-semibold ${wmType === "text" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
                Text Mark
              </button>
              <button type="button" onClick={() => setWmType("logo")} className={`flex-1 py-1.5 rounded-lg font-semibold ${wmType === "logo" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
                PNG Logo
              </button>
            </div>

            {wmType === "text" ? (
              <div className="space-y-2">
                <label className="block font-semibold">Watermark Text</label>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
                />
                <label className="flex items-center justify-between font-semibold">
                  <span>Text Color</span>
                  <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
                </label>
              </div>
            ) : (
              <div>
                <ToolDropzone compact label="Select Transparent Logo PNG" hint="Logo overlays locally" onFiles={handleLogoFile} />
              </div>
            )}

            <div>
              <label className="block font-semibold mb-1">Placement Pattern</label>
              <select value={layout} onChange={(e) => setLayout(e.target.value as typeof layout)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                <option value="tiled">Diagonal Tiled Grid</option>
                <option value="center">Center Single Stamp</option>
                <option value="corner">Bottom-Right Corner</option>
              </select>
            </div>

            <label className="block font-semibold">
              Opacity: {opacity}%
              <input type="range" min={10} max={95} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <label className="block font-semibold">
              Scale: {scalePct}%
              <input type="range" min={2} max={14} value={scalePct} onChange={(e) => setScalePct(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            {layout !== "corner" && (
              <label className="block font-semibold">
                Angle: {angle}°
                <input type="range" min={-60} max={60} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
              </label>
            )}

            <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>

            <button
              type="button"
              disabled={busy}
              onClick={processBatch}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Apply Watermark ({files.length} files)
            </button>

            {results.length === 1 && (
              <button
                type="button"
                onClick={() => downloadBlob(results[0].blob, results[0].name)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Download Image
              </button>
            )}

            {results.length > 1 && (
              <button
                type="button"
                onClick={() => downloadAsZip(results, "imgtool-watermarked-batch.zip")}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                <Archive className="w-4 h-4" /> Download Batch ZIP ({results.length})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
