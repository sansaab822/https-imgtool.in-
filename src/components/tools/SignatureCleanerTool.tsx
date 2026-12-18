"use client";

import { useEffect, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { canvasToBlob, compressCanvasToTargetKb, downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ToolDropzone } from "./ToolDropzone";

export function SignatureCleanerTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [srcUrl, setSrcUrl] = useState("");
  const [afterUrl, setAfterUrl] = useState("");
  const [fileName, setFileName] = useState("signature");
  const [cutoff, setCutoff] = useState(185);
  const [inkMode, setInkMode] = useState<"black" | "blue" | "original">("black");
  const [autoTrim, setAutoTrim] = useState(true);
  const [outMode, setOutMode] = useState<"transparent-png" | "white-jpg">("transparent-png");
  const [targetKb, setTargetKb] = useState(18);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setSrcUrl(loaded.objectUrl);
    setFileName(stripExtension(f.name));
  };

  const buildCleanedCanvas = (skipTrimForCompare = false): HTMLCanvasElement => {
    if (!imgEl) return document.createElement("canvas");
    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(imgEl, 0, 0);

    const imgData = ctx.getImageData(0, 0, w, h);
    const px = imgData.data;
    let minX = w, minY = h, maxX = 0, maxY = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        if (lum >= cutoff) {
          px[i + 3] = 0;
        } else {
          const strength = Math.min(1, (cutoff - lum) / 48);
          px[i + 3] = Math.round(strength * 255);
          if (inkMode === "black") {
            px[i] = 15;
            px[i + 1] = 23;
            px[i + 2] = 42;
          } else if (inkMode === "blue") {
            px[i] = 29;
            px[i + 1] = 78;
            px[i + 2] = 216;
          }
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);

    let resultCanvas = c;
    if (!skipTrimForCompare && autoTrim && maxX > minX && maxY > minY) {
      const pad = 16;
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.min(w - sx, maxX - minX + pad * 2);
      const sh = Math.min(h - sy, maxY - minY + pad * 2);
      const trimmed = document.createElement("canvas");
      trimmed.width = sw;
      trimmed.height = sh;
      trimmed.getContext("2d")!.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
      resultCanvas = trimmed;
    }

    if (outMode === "white-jpg") {
      const flat = document.createElement("canvas");
      flat.width = resultCanvas.width;
      flat.height = resultCanvas.height;
      const fctx = flat.getContext("2d")!;
      fctx.fillStyle = "#ffffff";
      fctx.fillRect(0, 0, flat.width, flat.height);
      fctx.drawImage(resultCanvas, 0, 0);
      return flat;
    }

    return resultCanvas;
  };

  useEffect(() => {
    if (!imgEl) return;
    const c = buildCleanedCanvas(true);
    setAfterUrl(c.toDataURL("image/png"));
  }, [imgEl, cutoff, inkMode, outMode]);

  const handleDownload = async () => {
    const c = buildCleanedCanvas(false);
    if (outMode === "transparent-png") {
      const blob = await canvasToBlob(c, "image/png", 1);
      downloadBlob(blob, `${fileName}-transparent.png`);
    } else {
      const { blob } = await compressCanvasToTargetKb(c, "image/jpeg", targetKb, true, "#ffffff");
      downloadBlob(blob, `${fileName}-exam.jpg`);
    }
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop a smartphone photo of your signature on white paper" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2">
            {srcUrl && afterUrl ? (
              <BeforeAfterSlider
                beforeUrl={srcUrl}
                afterUrl={afterUrl}
                beforeLabel="Original Paper Photo"
                afterLabel="Cleaned Ink"
                checkerboard={outMode === "transparent-png"}
              />
            ) : null}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            <label className="block font-semibold">
              Paper Shadow Cutoff: {cutoff}
              <input type="range" min={90} max={245} value={cutoff} onChange={(e) => setCutoff(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <div>
              <label className="block font-semibold mb-1">Ink Color</label>
              <select value={inkMode} onChange={(e) => setInkMode(e.target.value as typeof inkMode)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                <option value="black">Crisp Pure Black Ink</option>
                <option value="blue">Royal Blue Gel Ink</option>
                <option value="original">Preserve Original Ink Color</option>
              </select>
            </div>

            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={autoTrim} onChange={(e) => setAutoTrim(e.target.checked)} className="accent-blue-600" />
              Auto-trim blank outer paper margins
            </label>

            <div>
              <label className="block font-semibold mb-1">Output Mode</label>
              <select value={outMode} onChange={(e) => setOutMode(e.target.value as typeof outMode)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                <option value="transparent-png">Transparent PNG (Docs & PDFs)</option>
                <option value="white-jpg">White-BG Exam JPEG (&lt;20KB)</option>
              </select>
            </div>

            {outMode === "white-jpg" && (
              <label className="block font-semibold">
                Max File Size (KB):
                <input type="number" min={5} max={100} value={targetKb} onChange={(e) => setTargetKb(Math.max(5, Number(e.target.value)))} className="ml-2 w-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 font-bold" />
              </label>
            )}

            <button type="button" onClick={handleDownload} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              <Download className="w-4 h-4" /> Download {outMode === "transparent-png" ? "Transparent PNG" : "Exam JPEG"}
            </button>
            <button type="button" onClick={() => setImgEl(null)} className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
              <RotateCcw className="w-3.5 h-3.5" /> New Signature
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
