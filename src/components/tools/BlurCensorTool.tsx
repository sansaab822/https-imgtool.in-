"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw, Undo2 } from "lucide-react";
import { canvasToBlob, downloadBlob, getExtensionForMime, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface RedactBox {
  x: number;
  y: number;
  w: number;
  h: number;
  mode: "blur" | "pixelate" | "blackout";
  strength: number;
}

export function BlurCensorTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("redacted-photo");
  const [mode, setMode] = useState<RedactBox["mode"]>("pixelate");
  const [strength, setStrength] = useState(18);
  const [boxes, setBoxes] = useState<RedactBox[]>([]);
  const [draftBox, setDraftBox] = useState<RedactBox | null>(null);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startPt = useRef<{ x: number; y: number } | null>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
    setBoxes([]);
    setDraftBox(null);
  };

  const applyBoxesToCanvas = (canvas: HTMLCanvasElement, source: HTMLImageElement, allBoxes: RedactBox[]) => {
    const w = source.naturalWidth;
    const h = source.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(source, 0, 0, w, h);

    for (const box of allBoxes) {
      const rx = Math.round(Math.min(box.x, box.x + box.w) * w);
      const ry = Math.round(Math.min(box.y, box.y + box.h) * h);
      const rw = Math.max(4, Math.round(Math.abs(box.w) * w));
      const rh = Math.max(4, Math.round(Math.abs(box.h) * h));

      if (box.mode === "blackout") {
        ctx.fillStyle = "#000000";
        ctx.fillRect(rx, ry, rw, rh);
      } else if (box.mode === "pixelate") {
        const block = Math.max(6, Math.round((Math.min(w, h) * box.strength) / 400));
        const sw = Math.max(1, Math.round(rw / block));
        const sh = Math.max(1, Math.round(rh / block));
        const tmp = document.createElement("canvas");
        tmp.width = sw;
        tmp.height = sh;
        const tctx = tmp.getContext("2d")!;
        tctx.imageSmoothingEnabled = false;
        tctx.drawImage(canvas, rx, ry, rw, rh, 0, 0, sw, sh);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, sw, sh, rx, ry, rw, rh);
        ctx.restore();
      } else {
        const tmp = document.createElement("canvas");
        tmp.width = rw;
        tmp.height = rh;
        const tctx = tmp.getContext("2d")!;
        tctx.filter = `blur(${Math.max(4, Math.round(box.strength * 1.1))}px)`;
        tctx.drawImage(source, rx, ry, rw, rh, 0, 0, rw, rh);
        ctx.drawImage(tmp, rx, ry);
      }
    }
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const list = draftBox ? [...boxes, draftBox] : boxes;
    applyBoxesToCanvas(canvasRef.current, imgEl, list);
  }, [imgEl, boxes, draftBox]);

  const toNormCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleDownload = async () => {
    if (!imgEl) return;
    const out = document.createElement("canvas");
    applyBoxesToCanvas(out, imgEl, boxes);
    const blob = await canvasToBlob(out, format, 0.93);
    downloadBlob(blob, `${fileName}-redacted.${getExtensionForMime(format)}`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a photo or ID screenshot to blur or black-out sensitive areas" onFiles={handleFiles} />
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {([
                { id: "pixelate", label: "Mosaic Pixelate" },
                { id: "blur", label: "Smooth Blur" },
                { id: "blackout", label: "Solid Blackout (Safest)" },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    mode === m.id
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode !== "blackout" && (
              <label className="flex items-center gap-2 text-xs font-semibold">
                Intensity ({strength}):
                <input type="range" min={6} max={45} value={strength} onChange={(e) => setStrength(Number(e.target.value))} className="accent-blue-600" />
              </label>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={boxes.length === 0}
                onClick={() => setBoxes((b) => b.slice(0, -1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
              <button
                type="button"
                disabled={boxes.length === 0}
                onClick={() => setBoxes([])}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
              >
                Clear Boxes
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click and drag rectangles directly over faces, license plates, or ID digits below:
          </p>

          <div className="checkerboard-bg rounded-2xl p-3 flex justify-center">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                const pt = toNormCoords(e);
                startPt.current = pt;
                setDraftBox({ x: pt.x, y: pt.y, w: 0.01, h: 0.01, mode, strength });
              }}
              onPointerMove={(e) => {
                if (!startPt.current) return;
                const pt = toNormCoords(e);
                setDraftBox({
                  x: startPt.current.x,
                  y: startPt.current.y,
                  w: pt.x - startPt.current.x,
                  h: pt.y - startPt.current.y,
                  mode,
                  strength,
                });
              }}
              onPointerUp={() => {
                if (draftBox && (Math.abs(draftBox.w) > 0.008 || Math.abs(draftBox.h) > 0.008)) {
                  setBoxes((prev) => [...prev, draftBox]);
                }
                startPt.current = null;
                setDraftBox(null);
              }}
              className="max-w-full max-h-[500px] cursor-crosshair rounded shadow touch-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold"
            >
              <option value="image/png">PNG (Sharp Screenshot)</option>
              <option value="image/jpeg">JPG (Compact Photo)</option>
            </select>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Download Privacy-Safe Image
              </button>
              <button
                type="button"
                onClick={() => setImgEl(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> New Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
