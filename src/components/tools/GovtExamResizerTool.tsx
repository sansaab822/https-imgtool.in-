"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, RotateCcw } from "lucide-react";
import { canvasToBlob, compressCanvasToTargetKb, downloadBlob, formatBytes, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface ExamPreset {
  id: string;
  label: string;
  w: number;
  h: number;
  minKb: number;
  maxKb: number;
  note: string;
}

const EXAM_PRESETS: ExamPreset[] = [
  { id: "ssc-photo", label: "SSC (CGL/CHSL/GD/MTS) Photo", w: 413, h: 531, minKb: 20, maxKb: 48, note: "3.5 × 4.5 cm (20–50 KB)" },
  { id: "ibps-photo", label: "IBPS / SBI PO & Clerk Photo", w: 200, h: 230, minKb: 20, maxKb: 48, note: "200 × 230 px (20–50 KB)" },
  { id: "ibps-sign", label: "IBPS / SBI / RRB Signature", w: 140, h: 60, minKb: 10, maxKb: 19, note: "140 × 60 px (10–20 KB)" },
  { id: "upsc-photo", label: "UPSC CSE / NDA / CDS Photo", w: 550, h: 550, minKb: 20, maxKb: 280, note: "350×350 to 1000×1000 px" },
  { id: "neet-photo", label: "NTA NEET / JEE Passport Photo", w: 413, h: 531, minKb: 12, maxKb: 190, note: "Passport ratio (10–200 KB)" },
  { id: "neet-postcard", label: "NTA NEET 4×6 Postcard Photo", w: 1200, h: 1800, minKb: 50, maxKb: 190, note: "4×6 in (10–200 KB)" },
  { id: "gate-photo", label: "GATE / IIT JAM Photo", w: 480, h: 640, minKb: 10, maxKb: 190, note: "3.5 × 4.5 cm (480×640 px)" },
  { id: "rrb-photo", label: "RRB NTPC / Railway Photo", w: 320, h: 410, minKb: 20, maxKb: 65, note: "35 × 45 mm (20–70 KB)" },
  { id: "custom", label: "Custom Exam Specification", w: 350, h: 450, minKb: 10, maxKb: 48, note: "Enter exact px & KB" },
];

export function GovtExamResizerTool() {
  const [presetId, setPresetId] = useState("ssc-photo");
  const [customW, setCustomW] = useState(350);
  const [customH, setCustomH] = useState(450);
  const [customMaxKb, setCustomMaxKb] = useState(48);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.05);
  const [offsetY, setOffsetY] = useState(0);
  const [addDateStrip, setAddDateStrip] = useState(false);
  const [candName, setCandName] = useState("");
  const [candDate, setCandDate] = useState("2026-12-10");
  const [savedSummary, setSavedSummary] = useState("");
  const previewRef = useRef<HTMLCanvasElement>(null);

  const preset = EXAM_PRESETS.find((p) => p.id === presetId) || EXAM_PRESETS[0];
  const targetW = presetId === "custom" ? customW : preset.w;
  const targetH = presetId === "custom" ? customH : preset.h;
  const maxKb = presetId === "custom" ? customMaxKb : preset.maxKb;

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setSavedSummary("");
  };

  const renderExamCanvas = (): HTMLCanvasElement => {
    const c = document.createElement("canvas");
    c.width = targetW;
    c.height = targetH;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);

    if (imgEl) {
      const stripH = addDateStrip ? Math.round(targetH * 0.16) : 0;
      const photoH = targetH - stripH;
      const scale = Math.max(targetW / imgEl.naturalWidth, photoH / imgEl.naturalHeight) * zoom;
      const dw = imgEl.naturalWidth * scale;
      const dh = imgEl.naturalHeight * scale;
      ctx.drawImage(imgEl, (targetW - dw) / 2, (photoH - dh) / 2 + (offsetY / 100) * photoH, dw, dh);

      if (addDateStrip) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, photoH, targetW, stripH);
        ctx.fillStyle = "#0f172a";
        const [y, m, d] = candDate.split("-");
        const dmy = d && m && y ? `${d}-${m}-${y}` : candDate;
        const lines = [candName.trim().toUpperCase(), `DOP: ${dmy}`].filter(Boolean);
        const fontPx = Math.max(11, Math.round(stripH * (lines.length > 1 ? 0.36 : 0.48)));
        ctx.font = `700 ${fontPx}px Arial, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (lines.length === 2) {
          ctx.fillText(lines[0], targetW / 2, photoH + stripH * 0.34, targetW - 10);
          ctx.fillText(lines[1], targetW / 2, photoH + stripH * 0.72, targetW - 10);
        } else {
          ctx.fillText(lines[0], targetW / 2, photoH + stripH / 2, targetW - 10);
        }
      }
    }
    return c;
  };

  useEffect(() => {
    if (!imgEl || !previewRef.current) return;
    const c = renderExamCanvas();
    const pv = previewRef.current;
    pv.width = c.width;
    pv.height = c.height;
    pv.getContext("2d")!.drawImage(c, 0, 0);
  });

  const handleExport = async () => {
    const c = renderExamCanvas();
    let { blob } = await compressCanvasToTargetKb(c, "image/jpeg", maxKb, false, "#ffffff");
    // Ensure minimum KB floor if tiny graphic falls below preset.minKb
    if (blob.size < preset.minKb * 1024) {
      blob = await canvasToBlob(c, "image/jpeg", 1.0);
    }
    setSavedSummary(`${targetW}×${targetH} px · ${formatBytes(blob.size)}`);
    downloadBlob(blob, `${presetId}-${targetW}x${targetH}.jpg`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {EXAM_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPresetId(p.id);
              setSavedSummary("");
            }}
            className={`p-3 rounded-xl border text-left transition-colors ${
              presetId === p.id
                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400"
            }`}
          >
            <p className="text-xs font-bold">{p.label}</p>
            <p className={`text-[11px] mt-0.5 ${presetId === p.id ? "text-blue-100" : "text-slate-500"}`}>{p.note}</p>
          </button>
        ))}
      </div>

      {presetId === "custom" && (
        <div className="grid grid-cols-3 gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 text-xs">
          <label className="font-semibold">
            Width (px)
            <input type="number" min={50} max={2400} value={customW} onChange={(e) => setCustomW(Math.max(50, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-bold" />
          </label>
          <label className="font-semibold">
            Height (px)
            <input type="number" min={50} max={2400} value={customH} onChange={(e) => setCustomH(Math.max(50, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-bold" />
          </label>
          <label className="font-semibold">
            Max KB
            <input type="number" min={5} max={1000} value={customMaxKb} onChange={(e) => setCustomMaxKb(Math.max(5, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-bold" />
          </label>
        </div>
      )}

      {!imgEl ? (
        <ToolDropzone label="Drop your candidate photo or signature to format for this exam" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="checkerboard-bg rounded-2xl p-6 flex flex-col items-center gap-3">
            <canvas ref={previewRef} className="max-w-full max-h-[360px] rounded border border-slate-300 dark:border-slate-700 bg-white shadow-sm" />
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Target: {targetW} × {targetH} px (Max {maxKb} KB)
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            <label className="block font-semibold">
              Zoom Framing: {zoom.toFixed(2)}×
              <input type="range" min={0.65} max={2.0} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>
            <label className="block font-semibold">
              Vertical Shift: {offsetY}%
              <input type="range" min={-35} max={35} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={addDateStrip} onChange={(e) => setAddDateStrip(e.target.checked)} className="accent-blue-600" />
              Add Name & Date of Photograph strip at bottom
            </label>

            {addDateStrip && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  placeholder="Candidate Name (optional)"
                  value={candName}
                  onChange={(e) => setCandName(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                />
                <input
                  type="date"
                  value={candDate}
                  onChange={(e) => setCandDate(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                />
              </div>
            )}

            {savedSummary && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Ready: {savedSummary}</span>
              </div>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={handleExport} className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                <Download className="w-4 h-4" /> Download Exam JPEG
              </button>
              <button type="button" onClick={() => setImgEl(null)} className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold inline-flex items-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" /> New
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
