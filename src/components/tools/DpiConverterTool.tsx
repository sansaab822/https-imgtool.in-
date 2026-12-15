"use client";

import { useState } from "react";
import { CheckCircle2, Download, Gauge } from "lucide-react";
import { detectImageDpi, setJpegDpi, setPngDpi } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob, formatBytes, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function DpiConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [currentDpi, setCurrentDpi] = useState<{ dpiX: number; dpiY: number; source: string } | null>(null);
  const [targetDpi, setTargetDpi] = useState(300);
  const [outputFmt, setOutputFmt] = useState<"jpeg" | "png">("jpeg");

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const buf = new Uint8Array(await f.arrayBuffer());
    const detected = detectImageDpi(buf);
    const loaded = await loadImageFromFile(f);
    URL.revokeObjectURL(loaded.objectUrl);

    setFile(f);
    setRawBytes(buf);
    setDims({ w: loaded.width, h: loaded.height });
    setCurrentDpi(detected);
    if (f.name.toLowerCase().endsWith(".png")) setOutputFmt("png");
    else setOutputFmt("jpeg");
  };

  const handleDownload = async () => {
    if (!file || !rawBytes) return;
    const lower = file.name.toLowerCase();
    const isJpeg = lower.endsWith(".jpg") || lower.endsWith(".jpeg") || file.type === "image/jpeg";
    const isPng = lower.endsWith(".png") || file.type === "image/png";

    let patched: Uint8Array;
    let mime: string;
    let ext: string;

    if (outputFmt === "jpeg" && isJpeg) {
      patched = setJpegDpi(rawBytes, targetDpi);
      mime = "image/jpeg";
      ext = "jpg";
    } else if (outputFmt === "png" && isPng) {
      patched = setPngDpi(rawBytes, targetDpi);
      mime = "image/png";
      ext = "png";
    } else {
      const loaded = await loadImageFromFile(file);
      const canvas = document.createElement("canvas");
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext("2d")!;
      if (outputFmt === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(loaded.img, 0, 0);
      URL.revokeObjectURL(loaded.objectUrl);
      mime = outputFmt === "jpeg" ? "image/jpeg" : "image/png";
      const blob = await canvasToBlob(canvas, mime, 0.94);
      const arr = new Uint8Array(await blob.arrayBuffer());
      patched = outputFmt === "jpeg" ? setJpegDpi(arr, targetDpi) : setPngDpi(arr, targetDpi);
      ext = outputFmt === "jpeg" ? "jpg" : "png";
    }

    const outBytes = new Uint8Array(patched);
    downloadBlob(new Blob([outBytes], { type: mime }), `${stripExtension(file.name)}-${targetDpi}dpi.${ext}`);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone label="Drop a JPG, PNG, WebP, or HEIC file to inspect & set true binary DPI" onFiles={handleFiles} />

      {file && dims && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-slate-400 font-semibold uppercase">File & Size</p>
              <p className="font-bold text-sm mt-1 truncate">{file.name}</p>
              <p className="text-slate-500">{formatBytes(file.size)}</p>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-slate-400 font-semibold uppercase">Pixel Dimensions</p>
              <p className="font-bold text-sm mt-1">{dims.w} × {dims.h} px</p>
              <p className="text-slate-500">
                At {targetDpi} DPI: {(dims.w / targetDpi).toFixed(2)}″ × {(dims.h / targetDpi).toFixed(2)}″
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-slate-400 font-semibold uppercase">Embedded DPI Tag</p>
              <p className="font-bold text-sm mt-1 inline-flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-blue-600" />
                {currentDpi ? `${currentDpi.dpiX} DPI` : "Not set (defaults to 72/96)"}
              </p>
              <p className="text-slate-500">{currentDpi ? currentDpi.source : "No JFIF/pHYs density header"}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Target DPI Header</label>
              <div className="flex flex-wrap gap-2">
                {[72, 150, 200, 300, 600].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setTargetDpi(d)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                      targetDpi === d
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {d} DPI
                  </button>
                ))}
                <input
                  type="number"
                  min={36}
                  max={2400}
                  value={targetDpi}
                  onChange={(e) => setTargetDpi(Math.max(36, Number(e.target.value)))}
                  className="w-24 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Output Format</label>
              <select
                value={outputFmt}
                onChange={(e) => setOutputFmt(e.target.value as typeof outputFmt)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold"
              >
                <option value="jpeg">JPG (JFIF APP0 Header Patch)</option>
                <option value="png">PNG (pHYs CRC32 Header Patch)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Preserves lossless image bytes when format matches source!
            </span>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Download {targetDpi} DPI File
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
