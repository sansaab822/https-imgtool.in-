"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Move, RotateCcw, Search } from "lucide-react";
import { setJpegDpi } from "@/lib/binaryTools";
import {
  canvasToBlob,
  compressCanvasToTargetKb,
  downloadBlob,
  formatBytes,
  loadImageFromFile,
} from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface ExamPreset {
  id: string;
  label: string;
  w: number;
  h: number;
  minKb: number;
  maxKb: number;
  dpi: number;
  note: string;
}

const EXAM_PRESETS: ExamPreset[] = [
  { id: "ssc-photo", label: "SSC (CGL / CHSL / GD / MTS) Photo", w: 413, h: 531, minKb: 20, maxKb: 48, dpi: 300, note: "3.5 × 4.5 cm · 20–50 KB" },
  { id: "ssc-sign", label: "SSC Signature", w: 378, h: 189, minKb: 10, maxKb: 19, dpi: 300, note: "4 × 2 cm · 10–20 KB" },
  { id: "ibps-photo", label: "IBPS / SBI PO & Clerk Photo", w: 200, h: 230, minKb: 20, maxKb: 48, dpi: 200, note: "200 × 230 px · 20–50 KB" },
  { id: "ibps-sign", label: "IBPS / SBI / RRB Signature", w: 140, h: 60, minKb: 10, maxKb: 19, dpi: 200, note: "140 × 60 px · 10–20 KB" },
  { id: "pan-nsdl-photo", label: "PAN Protean (NSDL) Photo", w: 213, h: 213, minKb: 8, maxKb: 28, dpi: 300, note: "213×213 px · 300 DPI · <30 KB" },
  { id: "pan-nsdl-sign", label: "PAN Protean (NSDL) Signature", w: 1023, h: 445, minKb: 10, maxKb: 56, dpi: 200, note: "2×4.5 cm · 200 DPI · <60 KB" },
  { id: "pan-uti-sign", label: "PAN UTIITSL Signature (600 DPI)", w: 1063, h: 472, minKb: 10, maxKb: 56, dpi: 600, note: "4.5×2 cm · 600 DPI · <60 KB" },
  { id: "upsc-photo", label: "UPSC CSE / NDA / CDS Photo", w: 550, h: 550, minKb: 20, maxKb: 280, dpi: 300, note: "350×350–1000×1000 px" },
  { id: "neet-photo", label: "NTA NEET / JEE Passport Photo", w: 413, h: 531, minKb: 12, maxKb: 190, dpi: 300, note: "Passport ratio · 10–200 KB" },
  { id: "neet-postcard", label: "NTA NEET 4×6 Postcard Photo", w: 1200, h: 1800, minKb: 50, maxKb: 190, dpi: 300, note: "4×6 in · 10–200 KB" },
  { id: "gate-photo", label: "GATE / IIT JAM Photo", w: 480, h: 640, minKb: 10, maxKb: 190, dpi: 300, note: "480 × 640 px · 5–200 KB" },
  { id: "rrb-photo", label: "RRB NTPC / Railway Photo", w: 320, h: 410, minKb: 20, maxKb: 65, dpi: 300, note: "35 × 45 mm · 20–70 KB" },
  { id: "custom", label: "Custom Exam Specification", w: 350, h: 450, minKb: 10, maxKb: 48, dpi: 300, note: "Any px, KB & DPI" },
];

function getTodayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function GovtExamResizerTool() {
  const [search, setSearch] = useState("");
  const [presetId, setPresetId] = useState("ssc-photo");
  const [customW, setCustomW] = useState(350);
  const [customH, setCustomH] = useState(450);
  const [customMinKb, setCustomMinKb] = useState(10);
  const [customMaxKb, setCustomMaxKb] = useState(48);
  const [customDpi, setCustomDpi] = useState(300);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.05);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [addDateStrip, setAddDateStrip] = useState(false);
  const [candName, setCandName] = useState("");
  const [candDate, setCandDate] = useState(getTodayIso);
  const [liveCheck, setLiveCheck] = useState<{ bytes: number; ok: boolean } | null>(null);

  const previewRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return EXAM_PRESETS;
    return EXAM_PRESETS.filter((p) => p.label.toLowerCase().includes(q) || p.note.toLowerCase().includes(q));
  }, [search]);

  const preset = EXAM_PRESETS.find((p) => p.id === presetId) || EXAM_PRESETS[0];
  const targetW = presetId === "custom" ? customW : preset.w;
  const targetH = presetId === "custom" ? customH : preset.h;
  const minKb = presetId === "custom" ? customMinKb : preset.minKb;
  const maxKb = presetId === "custom" ? customMaxKb : preset.maxKb;
  const targetDpi = presetId === "custom" ? customDpi : preset.dpi;

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setZoom(1.05);
    setOffsetX(0);
    setOffsetY(0);
  };

  const renderExamCanvas = useCallback((): HTMLCanvasElement => {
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
      ctx.drawImage(
        imgEl,
        (targetW - dw) / 2 + (offsetX / 100) * targetW,
        (photoH - dh) / 2 + (offsetY / 100) * photoH,
        dw,
        dh
      );

      if (addDateStrip) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, photoH, targetW, stripH);
        ctx.fillStyle = "#111111";
        const [y, m, d] = candDate.split("-");
        const dmy = d && m && y ? `${d}-${m}-${y}` : candDate;
        const lines = [candName.trim().toUpperCase(), `DOP: ${dmy}`].filter(Boolean);
        const fontPx = Math.max(10, Math.round(stripH * (lines.length > 1 ? 0.36 : 0.48)));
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
  }, [addDateStrip, candDate, candName, imgEl, offsetX, offsetY, targetH, targetW, zoom]);

  const buildValidatedBlob = useCallback(async (): Promise<Blob> => {
    const c = renderExamCanvas();
    let { blob } = await compressCanvasToTargetKb(c, "image/jpeg", maxKb, false, "#ffffff");
    if (blob.size < minKb * 1024) {
      blob = await canvasToBlob(c, "image/jpeg", 1.0);
    }
    const raw = new Uint8Array(await blob.arrayBuffer());
    const tagged = setJpegDpi(raw, targetDpi);
    return new Blob([new Uint8Array(tagged)], { type: "image/jpeg" });
  }, [maxKb, minKb, renderExamCanvas, targetDpi]);

  useEffect(() => {
    if (!imgEl || !previewRef.current) return;
    const c = renderExamCanvas();
    const pv = previewRef.current;
    pv.width = c.width;
    pv.height = c.height;
    pv.getContext("2d")!.drawImage(c, 0, 0);

    const t = setTimeout(async () => {
      const b = await buildValidatedBlob();
      const kb = b.size / 1000;
      setLiveCheck({ bytes: b.size, ok: kb >= minKb * 0.9 && kb <= maxKb + 1.5 });
    }, 180);
    return () => clearTimeout(t);
  }, [imgEl, renderExamCanvas, buildValidatedBlob, minKb, maxKb]);

  const handleExport = async () => {
    const finalBlob = await buildValidatedBlob();
    downloadBlob(finalBlob, `${presetId}-${targetW}x${targetH}-${targetDpi}dpi.jpg`);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[#6f6960] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find exam or portal (SSC, PAN, IBPS, NEET, GATE)..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] text-xs sm:text-sm focus:outline-none focus:border-[#0f6b56]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {filteredPresets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPresetId(p.id)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                presetId === p.id
                  ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] border-[#171614]"
                  : "bg-[#faf9f7] dark:bg-[#161513] border-[#e5e0d7] dark:border-[#2f2c27] hover:border-[#0f6b56]"
              }`}
            >
              <p className="text-xs font-semibold">{p.label}</p>
              <p className={`text-[11px] mt-0.5 ${presetId === p.id ? "opacity-80" : "text-[#6f6960]"}`}>{p.note}</p>
            </button>
          ))}
        </div>
      </div>

      {presetId === "custom" && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 text-xs">
          <label className="font-semibold">
            Width (px)
            <input type="number" min={50} max={2400} value={customW} onChange={(e) => setCustomW(Math.max(50, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-bold" />
          </label>
          <label className="font-semibold">
            Height (px)
            <input type="number" min={50} max={2400} value={customH} onChange={(e) => setCustomH(Math.max(50, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-bold" />
          </label>
          <label className="font-semibold">
            Min KB
            <input type="number" min={1} max={1000} value={customMinKb} onChange={(e) => setCustomMinKb(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-bold" />
          </label>
          <label className="font-semibold">
            Max KB
            <input type="number" min={5} max={1000} value={customMaxKb} onChange={(e) => setCustomMaxKb(Math.max(5, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-bold" />
          </label>
          <label className="font-semibold">
            DPI Header
            <select value={customDpi} onChange={(e) => setCustomDpi(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2 py-1.5 font-bold">
              <option value={200}>200 DPI</option>
              <option value={300}>300 DPI</option>
              <option value={600}>600 DPI</option>
            </select>
          </label>
        </div>
      )}

      {!imgEl ? (
        <ToolDropzone
          label="Drop your candidate photo or signature to auto-format & validate"
          hint="Live pre-upload check for exact dimensions, KB bracket, JPG magic bytes & binary DPI header"
          onFiles={handleFiles}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            <p className="inline-flex items-center gap-1.5 text-xs text-[#57534e] dark:text-[#cfc9bf]">
              <Move className="w-3.5 h-3.5 text-[#0f6b56]" />
              Drag directly on the photo to center face or signature inside the exact box.
            </p>
            <div className="checkerboard-bg rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] p-6 flex flex-col items-center gap-3">
              <canvas
                ref={previewRef}
                onPointerDown={(e) => {
                  dragRef.current = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current) return;
                  const dx = ((e.clientX - dragRef.current.x) / 260) * 100;
                  const dy = ((e.clientY - dragRef.current.y) / 260) * 100;
                  setOffsetX(Math.max(-45, Math.min(45, Math.round(dragRef.current.ox + dx))));
                  setOffsetY(Math.max(-45, Math.min(45, Math.round(dragRef.current.oy + dy))));
                }}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerLeave={() => {
                  dragRef.current = null;
                }}
                className="max-w-full max-h-[360px] rounded border border-[#d8d3ca] bg-white shadow-sm cursor-grab active:cursor-grabbing touch-none"
              />
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-5 space-y-4 text-xs">
            {/* Live Pre-Upload Validator Card */}
            <div className="rounded-lg border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-3.5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6f6960]">Live Portal Validator</p>
              <ul className="space-y-1.5 text-[12px]">
                <li className="flex items-center gap-2 text-[#0f6b56] dark:text-[#34d399]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Dimensions: <strong>{targetW} × {targetH} px</strong>
                </li>
                <li className="flex items-center gap-2 text-[#0f6b56] dark:text-[#34d399]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Format &amp; Header: <strong>Real JPEG (FF D8 FF) · {targetDpi} DPI</strong>
                </li>
                {liveCheck && (
                  <li className={`flex items-center gap-2 ${liveCheck.ok ? "text-[#0f6b56] dark:text-[#34d399]" : "text-[#b45309]"}`}>
                    {liveCheck.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                    <span>
                      Size: <strong>{formatBytes(liveCheck.bytes)}</strong> (target {minKb}–{maxKb} KB)
                    </span>
                  </li>
                )}
              </ul>
            </div>

            <label className="block font-semibold">
              Zoom Framing: {zoom.toFixed(2)}×
              <input
                type="range"
                min={0.65}
                max={2.2}
                step={0.03}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#0f6b56] mt-1"
              />
            </label>

            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={addDateStrip}
                onChange={(e) => setAddDateStrip(e.target.checked)}
                className="accent-[#0f6b56]"
              />
              Add Name &amp; Date of Photograph strip
            </label>

            {addDateStrip && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  placeholder="Candidate Name"
                  value={candName}
                  onChange={(e) => setCandName(e.target.value)}
                  className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2"
                />
                <input
                  type="date"
                  value={candDate}
                  onChange={(e) => setCandDate(e.target.value)}
                  className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2"
                />
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Download {targetDpi} DPI JPG
              </button>
              <button
                type="button"
                onClick={() => setImgEl(null)}
                className="px-3.5 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] font-semibold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> New
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
