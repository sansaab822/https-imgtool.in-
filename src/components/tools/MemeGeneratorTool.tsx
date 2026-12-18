"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { canvasToBlob, downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function MemeGeneratorTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("meme");
  const [topText, setTopText] = useState("WHEN YOUR PHOTO PASSES");
  const [bottomText, setBottomText] = useState("THE 50KB UPLOAD CHECK FIRST TRY");
  const [styleMode, setStyleMode] = useState<"classic" | "modern-bar">("classic");
  const [fontScale, setFontScale] = useState(7);
  const [textColor, setTextColor] = useState("#ffffff");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
  };

  const paintMeme = (canvas: HTMLCanvasElement, source: HTMLImageElement) => {
    const w = source.naturalWidth;
    const h = source.naturalHeight;
    const barH = styleMode === "modern-bar" && topText.trim() ? Math.round(h * 0.18) : 0;

    canvas.width = w;
    canvas.height = h + barH;
    const ctx = canvas.getContext("2d")!;

    if (barH > 0) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, barH);
    }
    ctx.drawImage(source, 0, barH, w, h);

    const fontPx = Math.max(18, Math.round((w * fontScale) / 100));
    ctx.font = `900 ${fontPx}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = "center";

    const drawWrapped = (raw: string, startY: number, isModernBar = false) => {
      if (!raw.trim()) return;
      const words = raw.trim().split(/\s+/);
      const lines: string[] = [];
      let line = "";
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > w * 0.9 && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);

      ctx.lineWidth = Math.max(2, fontPx * 0.13);
      ctx.lineJoin = "round";
      ctx.fillStyle = isModernBar ? "#0f172a" : textColor;
      ctx.strokeStyle = strokeColor;

      lines.forEach((ln, idx) => {
        const y = startY + idx * (fontPx * 1.12);
        if (!isModernBar) ctx.strokeText(ln, w / 2, y);
        ctx.fillText(ln, w / 2, y);
      });
    };

    if (barH > 0) {
      ctx.textBaseline = "middle";
      drawWrapped(topText, barH * 0.45, true);
    } else {
      ctx.textBaseline = "top";
      drawWrapped(topText.toUpperCase(), Math.max(14, h * 0.04));
      ctx.textBaseline = "bottom";
      drawWrapped(bottomText.toUpperCase(), h - Math.max(14, h * 0.04));
    }
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    paintMeme(canvasRef.current, imgEl);
  });

  const handleDownload = async () => {
    if (!imgEl) return;
    const out = document.createElement("canvas");
    paintMeme(out, imgEl);
    const blob = await canvasToBlob(out, "image/jpeg", 0.93);
    downloadBlob(blob, `${fileName}-meme.jpg`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop any meme template or photo to add custom captions" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 checkerboard-bg rounded-2xl p-4 flex justify-center">
            <canvas ref={canvasRef} className="max-w-full max-h-[480px] rounded shadow" />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            <div className="flex gap-2">
              <button type="button" onClick={() => setStyleMode("classic")} className={`flex-1 py-1.5 rounded-lg font-semibold ${styleMode === "classic" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
                Classic Top/Bottom
              </button>
              <button type="button" onClick={() => setStyleMode("modern-bar")} className={`flex-1 py-1.5 rounded-lg font-semibold ${styleMode === "modern-bar" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
                White Header Strip
              </button>
            </div>

            <label className="block font-semibold">
              {styleMode === "modern-bar" ? "Caption Header Text" : "Top Text"}
              <input value={topText} onChange={(e) => setTopText(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-bold" />
            </label>

            {styleMode === "classic" && (
              <label className="block font-semibold">
                Bottom Text
                <input value={bottomText} onChange={(e) => setBottomText(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-bold" />
              </label>
            )}

            <label className="block font-semibold">
              Font Size: {fontScale}%
              <input type="range" min={3} max={14} value={fontScale} onChange={(e) => setFontScale(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            {styleMode === "classic" && (
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center justify-between font-semibold">
                  <span>Fill</span>
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-7 h-7 rounded" />
                </label>
                <label className="flex items-center justify-between font-semibold">
                  <span>Outline</span>
                  <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-7 h-7 rounded" />
                </label>
              </div>
            )}

            <button type="button" onClick={handleDownload} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              <Download className="w-4 h-4" /> Download Meme JPG
            </button>
            <button type="button" onClick={() => setImgEl(null)} className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
              <RotateCcw className="w-3.5 h-3.5" /> Change Template
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
