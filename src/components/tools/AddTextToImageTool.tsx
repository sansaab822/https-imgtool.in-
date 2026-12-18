"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Plus, Trash2, Type } from "lucide-react";
import { canvasToBlob, downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface TextLayer {
  id: string;
  text: string;
  xPct: number;
  yPct: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  bgColor: string;
  bgEnabled: boolean;
  strokeColor: string;
  strokeWidth: number;
  rotation: number;
  bold: boolean;
}

const DEFAULT_LAYER: TextLayer = {
  id: "layer-1",
  text: "Your Headline Here",
  xPct: 50,
  yPct: 82,
  fontSize: 48,
  fontFamily: "Inter, system-ui, sans-serif",
  color: "#ffffff",
  bgColor: "#0f172a",
  bgEnabled: true,
  strokeColor: "#000000",
  strokeWidth: 0,
  rotation: 0,
  bold: true,
};

export function AddTextToImageTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("annotated");
  const [layers, setLayers] = useState<TextLayer[]>([DEFAULT_LAYER]);
  const [activeId, setActiveId] = useState<string>(DEFAULT_LAYER.id);
  const [mime, setMime] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const activeLayer = layers.find((l) => l.id === activeId) || layers[0];

  const updateActive = (patch: Partial<TextLayer>) => {
    setLayers((prev) => prev.map((l) => (l.id === activeLayer.id ? { ...l, ...patch } : l)));
  };

  const addLayer = () => {
    const id = `layer-${Date.now()}`;
    const newLayer: TextLayer = {
      ...DEFAULT_LAYER,
      id,
      text: "New Callout",
      yPct: 30,
      bgColor: "#2563eb",
    };
    setLayers((prev) => [...prev, newLayer]);
    setActiveId(id);
  };

  const deleteActive = () => {
    if (layers.length <= 1) return;
    const filtered = layers.filter((l) => l.id !== activeLayer.id);
    setLayers(filtered);
    setActiveId(filtered[0].id);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    canvas.width = imgEl.naturalWidth;
    canvas.height = imgEl.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(imgEl, 0, 0);

    const baseScale = Math.max(1, imgEl.naturalWidth / 900);

    for (const layer of layers) {
      const lines = (layer.text || "").split("\n");
      const px = (layer.xPct / 100) * canvas.width;
      const py = (layer.yPct / 100) * canvas.height;
      const fontPx = Math.round(layer.fontSize * baseScale);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.font = `${layer.bold ? "800" : "500"} ${fontPx}px ${layer.fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const lineHeight = fontPx * 1.24;
      const maxWidth = Math.max(...lines.map((ln) => ctx.measureText(ln).width), 40);
      const totalHeight = lines.length * lineHeight;

      if (layer.bgEnabled) {
        const padX = fontPx * 0.48;
        const padY = fontPx * 0.28;
        const rw = maxWidth + padX * 2;
        const rh = totalHeight + padY * 2;
        const r = Math.min(18 * baseScale, rh / 2);
        ctx.fillStyle = layer.bgColor;
        ctx.beginPath();
        ctx.roundRect(-rw / 2, -rh / 2, rw, rh, r);
        ctx.fill();
      }

      lines.forEach((ln, idx) => {
        const ly = (idx - (lines.length - 1) / 2) * lineHeight;
        if (layer.strokeWidth > 0) {
          ctx.lineWidth = layer.strokeWidth * baseScale;
          ctx.strokeStyle = layer.strokeColor;
          ctx.lineJoin = "round";
          ctx.strokeText(ln, 0, ly);
        }
        ctx.fillStyle = layer.color;
        ctx.fillText(ln, 0, ly);
      });

      ctx.restore();
    }
  }, [imgEl, layers]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    updateActive({ xPct: Math.round(xPct), yPct: Math.round(yPct) });
  };

  const exportImage = async () => {
    if (!canvasRef.current) return;
    const blob = await canvasToBlob(canvasRef.current, mime, 0.94);
    const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
    downloadBlob(blob, `${fileName}-text.${ext}`);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone
        label="Drop a photo, thumbnail, or graphic to overlay custom text & callout badges"
        hint="Click anywhere on the image preview to place the selected text layer"
        onFiles={async (files) => {
          const f = files[0];
          if (!f) return;
          const loaded = await loadImageFromFile(f);
          setImgEl(loaded.img);
          setFileName(stripExtension(f.name));
        }}
      />

      {imgEl && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {layers.map((l, idx) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setActiveId(l.id)}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold ${l.id === activeLayer.id ? "bg-blue-600 text-white" : "bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300"}`}
                  >
                    Layer {idx + 1}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={addLayer} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
                {layers.length > 1 && (
                  <button type="button" onClick={deleteActive} className="p-1.5 rounded-lg bg-rose-50 text-rose-600" aria-label="Remove layer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <label className="block">
              <span className="font-semibold block mb-1">Text (supports multi-line)</span>
              <textarea
                rows={2}
                value={activeLayer.text}
                onChange={(e) => updateActive({ text: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-semibold block mb-1">Font Family</span>
                <select
                  value={activeLayer.fontFamily}
                  onChange={(e) => updateActive({ fontFamily: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2"
                >
                  <option value="Inter, system-ui, sans-serif">Modern Sans</option>
                  <option value="Georgia, serif">Editorial Serif</option>
                  <option value="Impact, Arial Black, sans-serif">Bold Impact</option>
                  <option value="'Courier New', monospace">Typewriter Mono</option>
                </select>
              </label>

              <label className="block">
                <span className="font-semibold block mb-1">Size ({activeLayer.fontSize}px)</span>
                <input
                  type="range"
                  min={16}
                  max={130}
                  value={activeLayer.fontSize}
                  onChange={(e) => updateActive({ fontSize: Number(e.target.value) })}
                  className="w-full accent-blue-600 mt-2"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2">
                <span className="font-semibold">Text Color</span>
                <input type="color" value={activeLayer.color} onChange={(e) => updateActive({ color: e.target.value })} className="w-7 h-7 rounded cursor-pointer" />
              </label>
              <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2">
                <span className="font-semibold">Badge Fill</span>
                <div className="flex items-center gap-1.5">
                  <input type="checkbox" checked={activeLayer.bgEnabled} onChange={(e) => updateActive({ bgEnabled: e.target.checked })} />
                  <input type="color" value={activeLayer.bgColor} onChange={(e) => updateActive({ bgColor: e.target.value })} className="w-7 h-7 rounded cursor-pointer" />
                </div>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-semibold block mb-1">Outline Width ({activeLayer.strokeWidth})</span>
                <input
                  type="range"
                  min={0}
                  max={12}
                  value={activeLayer.strokeWidth}
                  onChange={(e) => updateActive({ strokeWidth: Number(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </label>
              <label className="block">
                <span className="font-semibold block mb-1">Rotation ({activeLayer.rotation}deg)</span>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={activeLayer.rotation}
                  onChange={(e) => updateActive({ rotation: Number(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-900">
              <select
                value={mime}
                onChange={(e) => setMime(e.target.value as "image/png" | "image/jpeg" | "image/webp")}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 font-semibold"
              >
                <option value="image/png">PNG (Crisp Text)</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
              <button
                type="button"
                onClick={exportImage}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Export Image
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Type className="w-4 h-4 text-blue-600" /> Click anywhere on the canvas below to reposition the active layer.
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 flex justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="max-h-[520px] max-w-full rounded-lg cursor-crosshair object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
