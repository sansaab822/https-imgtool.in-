"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Download, Redo2, RotateCcw, Undo2 } from "lucide-react";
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
  const [undone, setUndone] = useState<RedactBox[]>([]);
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
    setUndone([]);
    setDraftBox(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        setBoxes((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          setUndone((u) => [...u, last]);
          return prev.slice(0, -1);
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {([
                { id: "pixelate", label: "Mosaic Pixelate" },
                { id: "blur", label: "Gaussian Blur" },
                { id: "blackout", label: "Solid Blackout (Irreversible)" },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    mode === m.id
                      ? m.id === "blackout"
                        ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] border-[#171614]"
                        : "bg-[#0f6b56] text-white border-[#0f6b56]"
                      : "bg-white dark:bg-[#1b1a18] border-[#e5e0d7] dark:border-[#2f2c27]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode !== "blackout" && (
              <label className="flex items-center gap-2 text-xs font-semibold">
                Strength ({strength}):
                <input type="range" min={6} max={45} value={strength} onChange={(e) => setStrength(Number(e.target.value))} className="accent-[#0f6b56]" />
              </label>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={boxes.length === 0}
                onClick={() => {
                  const last = boxes[boxes.length - 1];
                  if (last) setUndone((u) => [...u, last]);
                  setBoxes((b) => b.slice(0, -1));
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold disabled:opacity-40"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
              <button
                type="button"
                disabled={undone.length === 0}
                onClick={() => {
                  const last = undone[undone.length - 1];
                  if (!last) return;
                  setBoxes((b) => [...b, last]);
                  setUndone((u) => u.slice(0, -1));
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold disabled:opacity-40"
              >
                <Redo2 className="w-3.5 h-3.5" /> Redo
              </button>
              <button
                type="button"
                disabled={boxes.length === 0}
                onClick={() => {
                  setBoxes([]);
                  setUndone([]);
                }}
                className="px-3 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold disabled:opacity-40"
              >
                Clear ({boxes.length})
              </button>
            </div>
          </div>

          {mode !== "blackout" && (
            <div className="rounded-xl border border-[#ebd9b8] dark:border-[#533c1b] bg-[#fbf6ea] dark:bg-[#231b11] px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#78350f] dark:text-[#fcd34d]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Honest security note:</strong> Blur and small pixel blocks soften faces, but short printed
                numbers (Aadhaar, PAN, OTP, license plates) can still leak guessable patterns. Pick{" "}
                <strong>Solid Blackout</strong> whenever hiding confidential IDs. Export also strips EXIF metadata.
              </span>
            </div>
          )}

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
                  setUndone([]);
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
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Download Redacted Image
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
