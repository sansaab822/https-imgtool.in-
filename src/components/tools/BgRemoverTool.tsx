"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { canvasToBlob, downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function BgRemoverTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("cutout");
  const [mode, setMode] = useState<"flood" | "global">("flood");
  const [tolerance, setTolerance] = useState(32);
  const [feather, setFeather] = useState(8);
  const [targetColor, setTargetColor] = useState<[number, number, number]>([255, 255, 255]);
  const [replaceBg, setReplaceBg] = useState<"transparent" | "white" | "blue" | "custom">("transparent");
  const [customHex, setCustomHex] = useState("#e0f2fe");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));

    // Sample top-left pixel as default background seed
    const c = document.createElement("canvas");
    c.width = loaded.width;
    c.height = loaded.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(loaded.img, 0, 0);
    const p = ctx.getImageData(0, 0, 1, 1).data;
    setTargetColor([p[0], p[1], p[2]]);
  };

  const processCutout = (canvas: HTMLCanvasElement, source: HTMLImageElement) => {
    const w = source.naturalWidth;
    const h = source.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(source, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const [tr, tg, tb] = targetColor;
    const maxDist = tolerance * 2.2;
    const softSpan = Math.max(1, feather * 2.2);

    const colorDist = (idx: number) =>
      Math.hypot(d[idx] - tr, d[idx + 1] - tg, d[idx + 2] - tb);

    if (mode === "global") {
      for (let i = 0; i < d.length; i += 4) {
        const dist = colorDist(i);
        if (dist <= maxDist) {
          d[i + 3] = 0;
        } else if (dist <= maxDist + softSpan) {
          const factor = (dist - maxDist) / softSpan;
          d[i + 3] = Math.round(d[i + 3] * factor);
        }
      }
    } else {
      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const tryPush = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const pos = y * w + x;
        if (visited[pos]) return;
        visited[pos] = 1;
        queue[tail++] = pos;
      };

      for (let x = 0; x < w; x++) {
        tryPush(x, 0);
        tryPush(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        tryPush(0, y);
        tryPush(w - 1, y);
      }

      while (head < tail) {
        const pos = queue[head++];
        const idx = pos * 4;
        const dist = colorDist(idx);
        if (dist <= maxDist) {
          d[idx + 3] = 0;
          const x = pos % w;
          const y = (pos - x) / w;
          tryPush(x + 1, y);
          tryPush(x - 1, y);
          tryPush(x, y + 1);
          tryPush(x, y - 1);
        } else if (dist <= maxDist + softSpan) {
          const factor = (dist - maxDist) / softSpan;
          d[idx + 3] = Math.round(d[idx + 3] * factor);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    if (replaceBg !== "transparent") {
      const fill =
        replaceBg === "white" ? "#ffffff" : replaceBg === "blue" ? "#dbeafe" : customHex;
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      const octx = out.getContext("2d")!;
      octx.fillStyle = fill;
      octx.fillRect(0, 0, w, h);
      octx.drawImage(canvas, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(out, 0, 0);
    }
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    processCutout(canvasRef.current, imgEl);
  });

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!imgEl || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.min(imgEl.naturalWidth - 1, Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * imgEl.naturalWidth)));
    const y = Math.min(imgEl.naturalHeight - 1, Math.max(0, Math.round(((e.clientY - rect.top) / rect.height) * imgEl.naturalHeight)));
    const tmp = document.createElement("canvas");
    tmp.width = imgEl.naturalWidth;
    tmp.height = imgEl.naturalHeight;
    const tctx = tmp.getContext("2d")!;
    tctx.drawImage(imgEl, 0, 0);
    const p = tctx.getImageData(x, y, 1, 1).data;
    setTargetColor([p[0], p[1], p[2]]);
  };

  const handleDownload = async () => {
    if (!imgEl) return;
    const out = document.createElement("canvas");
    processCutout(out, imgEl);
    const mime = replaceBg === "transparent" ? "image/png" : "image/jpeg";
    const blob = await canvasToBlob(out, mime, 0.94);
    downloadBlob(blob, `${fileName}-${replaceBg === "transparent" ? "transparent.png" : "new-bg.jpg"}`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a logo, product shot, or studio portrait to remove background" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-2">
            <p className="text-xs text-slate-500">
              Tip: Click directly on any background pixel in the preview to target that exact shade.
            </p>
            <div className="checkerboard-bg rounded-2xl p-4 flex justify-center">
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="max-w-full max-h-[460px] cursor-crosshair rounded shadow-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Target BG Color:</span>
              <span
                className="inline-flex items-center gap-2 font-mono text-[11px]"
              >
                <span
                  className="w-5 h-5 rounded border border-slate-400"
                  style={{ backgroundColor: `rgb(${targetColor.join(",")})` }}
                />
                rgb({targetColor.join(", ")})
              </span>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => setMode("flood")} className={`flex-1 py-1.5 rounded-lg font-semibold ${mode === "flood" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
                Edge Flood Fill
              </button>
              <button type="button" onClick={() => setMode("global")} className={`flex-1 py-1.5 rounded-lg font-semibold ${mode === "global" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
                Global Color Key
              </button>
            </div>

            <label className="block font-semibold">
              Color Tolerance: {tolerance}
              <input type="range" min={4} max={85} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <label className="block font-semibold">
              Edge Feathering: {feather}
              <input type="range" min={0} max={25} value={feather} onChange={(e) => setFeather(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <div>
              <label className="block font-semibold mb-1">Replacement Backdrop</label>
              <select value={replaceBg} onChange={(e) => setReplaceBg(e.target.value as typeof replaceBg)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                <option value="transparent">Transparent (PNG)</option>
                <option value="white">Pure White (#FFFFFF)</option>
                <option value="blue">Light Passport Blue</option>
                <option value="custom">Custom Color...</option>
              </select>
              {replaceBg === "custom" && (
                <input type="color" value={customHex} onChange={(e) => setCustomHex(e.target.value)} className="mt-2 w-full h-9 rounded cursor-pointer" />
              )}
            </div>

            <button type="button" onClick={handleDownload} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              <Download className="w-4 h-4" /> Download {replaceBg === "transparent" ? "PNG" : "JPG"}
            </button>
            <button type="button" onClick={() => setImgEl(null)} className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
              <RotateCcw className="w-3.5 h-3.5" /> New Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
