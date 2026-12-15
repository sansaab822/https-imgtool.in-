"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, RotateCcw } from "lucide-react";
import { compressCanvasToTargetKb, downloadBlob, formatBytes, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function SscPhotoDateTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("");
  const [showName, setShowName] = useState(true);
  const [dop, setDop] = useState("2026-12-10");
  const [dateFormat, setDateFormat] = useState<"dmy-dash" | "dmy-slash">("dmy-dash");
  const [targetKb, setTargetKb] = useState(44);
  const [savedMsg, setSavedMsg] = useState("");
  const previewRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setSavedMsg("");
  };

  const formatDate = (iso: string) => {
    const [y, m, d] = iso.split("-");
    if (!y || !m || !d) return iso;
    return dateFormat === "dmy-dash" ? `${d}-${m}-${y}` : `${d}/${m}/${y}`;
  };

  const renderCanvas = (): HTMLCanvasElement => {
    const w = 413;
    const h = 531;
    const stripH = 88;
    const photoH = h - stripH;

    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    if (imgEl) {
      const scale = Math.max(w / imgEl.naturalWidth, photoH / imgEl.naturalHeight);
      const dw = imgEl.naturalWidth * scale;
      const dh = imgEl.naturalHeight * scale;
      ctx.drawImage(imgEl, (w - dw) / 2, (photoH - dh) / 2, dw, dh);
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, photoH, w, stripH);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, photoH);
    ctx.lineTo(w, photoH);
    ctx.stroke();

    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const dateLine = `DOP: ${formatDate(dop)}`;

    if (showName && name.trim()) {
      ctx.font = "700 22px Arial, sans-serif";
      ctx.fillText(name.trim().toUpperCase(), w / 2, photoH + 28, w - 20);
      ctx.font = "700 22px Arial, sans-serif";
      ctx.fillText(dateLine, w / 2, photoH + 62, w - 20);
    } else {
      ctx.font = "700 26px Arial, sans-serif";
      ctx.fillText(dateLine, w / 2, photoH + stripH / 2, w - 20);
    }
    return c;
  };

  useEffect(() => {
    if (!imgEl || !previewRef.current) return;
    const c = renderCanvas();
    const pv = previewRef.current;
    pv.width = c.width;
    pv.height = c.height;
    pv.getContext("2d")!.drawImage(c, 0, 0);
  });

  const handleDownload = async () => {
    const c = renderCanvas();
    const { blob } = await compressCanvasToTargetKb(c, "image/jpeg", targetKb, false, "#ffffff");
    setSavedMsg(`Downloaded 413×531 px JPEG (${formatBytes(blob.size)})`);
    downloadBlob(blob, "ssc-photo-with-date.jpg");
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone label="Drop your passport photo to stamp Name & Date of Photograph" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="checkerboard-bg rounded-2xl p-6 flex justify-center">
            <canvas ref={previewRef} className="max-h-[400px] w-auto rounded border border-slate-300 shadow-sm bg-white" />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={showName} onChange={(e) => setShowName(e.target.checked)} className="accent-blue-600" />
              Print Candidate Name above Date
            </label>

            {showName && (
              <div>
                <label className="block font-semibold mb-1">Full Name</label>
                <input
                  placeholder="e.g. RAHUL SHARMA"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold uppercase"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Date of Photo (DOP)</label>
                <input
                  type="date"
                  value={dop}
                  onChange={(e) => setDop(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Format</label>
                <select value={dateFormat} onChange={(e) => setDateFormat(e.target.value as typeof dateFormat)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                  <option value="dmy-dash">DD-MM-YYYY</option>
                  <option value="dmy-slash">DD/MM/YYYY</option>
                </select>
              </div>
            </div>

            <label className="block font-semibold">
              Target File Size: {targetKb} KB (SSC requires 20–50 KB)
              <input type="range" min={22} max={48} value={targetKb} onChange={(e) => setTargetKb(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            {savedMsg && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{savedMsg}</span>
              </div>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={handleDownload} className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                <Download className="w-4 h-4" /> Download SSC Photo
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
