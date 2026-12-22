"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Download, Loader2, RotateCcw } from "lucide-react";
import { setJpegDpi } from "@/lib/binaryTools";
import { compressCanvasToTargetKb, downloadBlob, formatBytes, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

function cleanSignatureCanvas(img: HTMLImageElement, strength: number): HTMLCanvasElement {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Estimate bright paper median luminance using grid sample
  const lumSamples: number[] = [];
  const step = Math.max(1, Math.floor((w * h) / 6000));
  for (let i = 0; i < d.length; i += step * 4) {
    lumSamples.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
  }
  lumSamples.sort((a, b) => a - b);
  const paperLum = lumSamples[Math.floor(lumSamples.length * 0.85)] || 225;
  const cutoff = Math.max(95, paperLum - strength);

  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    if (lum >= cutoff) {
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
    } else {
      // Darken ink smoothly for crisp print/form legibility
      const t = Math.max(0, Math.min(1, lum / cutoff));
      const factor = t * t * 0.72;
      d[i] = Math.round(d[i] * factor);
      d[i + 1] = Math.round(d[i + 1] * factor);
      d[i + 2] = Math.round(d[i + 2] * factor);
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

const PRESETS = [
  { id: "exam-vertical", label: "Standard Exam (350×550 px · 50 KB)", w: 350, h: 550, layout: "vertical" as const, kb: 48, dpi: 200 },
  { id: "hd-vertical", label: "High-Res (413×680 px · 95 KB)", w: 413, h: 680, layout: "vertical" as const, kb: 95, dpi: 300 },
  { id: "side-by-side", label: "Side-by-Side (600×300 px · 50 KB)", w: 600, h: 300, layout: "horizontal" as const, kb: 48, dpi: 200 },
];

export function PhotoSignJoinerTool() {
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [sign, setSign] = useState<HTMLImageElement | null>(null);
  const [layout, setLayout] = useState<"vertical" | "horizontal">("vertical");
  const [outW, setOutW] = useState(350);
  const [outH, setOutH] = useState(550);
  const [targetKb, setTargetKb] = useState(48);
  const [dpi, setDpi] = useState(200);
  const [cleanSign, setCleanSign] = useState(true);
  const [cleanStrength, setCleanStrength] = useState(45);
  const [showDivider, setShowDivider] = useState(true);
  const [addBorder, setAddBorder] = useState(true);
  const [nameLine, setNameLine] = useState("");
  const [dateLine, setDateLine] = useState("");
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState<{ blob: Blob; url: string } | null>(null);

  const handlePhoto = async (files: File[]) => {
    if (!files[0]) return;
    const loaded = await loadImageFromFile(files[0]);
    setPhoto(loaded.img);
  };

  const handleSign = async (files: File[]) => {
    if (!files[0]) return;
    const loaded = await loadImageFromFile(files[0]);
    setSign(loaded.img);
  };

  useEffect(() => {
    if (!photo || !sign) {
      setOutput(null);
      return;
    }
    let cancelled = false;
    const build = async () => {
      setBusy(true);
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outW, outH);

      const drawCover = (src: HTMLImageElement | HTMLCanvasElement, x: number, y: number, w: number, h: number) => {
        const sw = "naturalWidth" in src ? src.naturalWidth : src.width;
        const sh = "naturalHeight" in src ? src.naturalHeight : src.height;
        const scale = Math.max(w / sw, h / sh);
        const cw = w / scale;
        const ch = h / scale;
        const sx = (sw - cw) / 2;
        const sy = Math.max(0, (sh - ch) * 0.2); // slightly favor top/head
        ctx.drawImage(src, sx, sy, cw, ch, x, y, w, h);
      };

      const drawContain = (src: HTMLImageElement | HTMLCanvasElement, x: number, y: number, w: number, h: number, pad = 6) => {
        const sw = "naturalWidth" in src ? src.naturalWidth : src.width;
        const sh = "naturalHeight" in src ? src.naturalHeight : src.height;
        const availW = Math.max(4, w - pad * 2);
        const availH = Math.max(4, h - pad * 2);
        const scale = Math.min(availW / sw, availH / sh);
        const dw = sw * scale;
        const dh = sh * scale;
        ctx.drawImage(src, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      };

      const signSrc: HTMLImageElement | HTMLCanvasElement = cleanSign ? cleanSignatureCanvas(sign, cleanStrength) : sign;
      const hasNameDate = Boolean(nameLine.trim() || dateLine.trim());
      const stripH = hasNameDate ? Math.round(outH * (layout === "vertical" ? 0.11 : 0.16)) : 0;

      if (layout === "vertical") {
        const signBoxH = Math.round(outH * 0.24);
        const photoBoxH = outH - signBoxH - stripH;
        drawCover(photo, 0, 0, outW, photoBoxH);

        if (hasNameDate) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, photoBoxH, outW, stripH);
          ctx.fillStyle = "#111111";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const fontSize = Math.max(10, Math.round(outW * 0.045));
          ctx.font = `700 ${fontSize}px sans-serif`;
          if (nameLine.trim() && dateLine.trim()) {
            ctx.fillText(nameLine.trim(), outW / 2, photoBoxH + stripH * 0.34);
            ctx.font = `600 ${Math.max(9, fontSize - 2)}px sans-serif`;
            ctx.fillText(dateLine.trim(), outW / 2, photoBoxH + stripH * 0.72);
          } else {
            ctx.fillText((nameLine || dateLine).trim(), outW / 2, photoBoxH + stripH * 0.52);
          }
        }

        const signY = photoBoxH + stripH;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, signY, outW, signBoxH);
        drawContain(signSrc, 0, signY, outW, signBoxH, 8);

        if (showDivider) {
          ctx.strokeStyle = "#171614";
          ctx.lineWidth = Math.max(1.5, Math.round(outH / 320));
          ctx.beginPath();
          ctx.moveTo(0, signY);
          ctx.lineTo(outW, signY);
          ctx.stroke();
        }
      } else {
        const photoW = Math.round(outW * 0.44);
        const signW = outW - photoW;
        const bodyH = outH - stripH;
        drawCover(photo, 0, 0, photoW, bodyH);
        drawContain(signSrc, photoW, 0, signW, bodyH, 10);

        if (showDivider) {
          ctx.strokeStyle = "#171614";
          ctx.lineWidth = Math.max(1.5, Math.round(outW / 380));
          ctx.beginPath();
          ctx.moveTo(photoW, 0);
          ctx.lineTo(photoW, bodyH);
          ctx.stroke();
        }

        if (hasNameDate) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, bodyH, outW, stripH);
          ctx.fillStyle = "#111111";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `700 ${Math.max(11, Math.round(outH * 0.055))}px sans-serif`;
          ctx.fillText([nameLine.trim(), dateLine.trim()].filter(Boolean).join(" · "), outW / 2, bodyH + stripH / 2);
        }
      }

      if (addBorder) {
        ctx.strokeStyle = "#171614";
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, outW - 2, outH - 2);
      }

      const compressed = await compressCanvasToTargetKb(canvas, "image/jpeg", targetKb, false, "#ffffff");
      const rawBytes = new Uint8Array(await compressed.blob.arrayBuffer());
      const patched = setJpegDpi(rawBytes, dpi);
      if (cancelled) return;
      const finalBlob = new Blob([patched.buffer as ArrayBuffer], { type: "image/jpeg" });
      const url = URL.createObjectURL(finalBlob);
      setOutput((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { blob: finalBlob, url };
      });
      setBusy(false);
    };
    const t = setTimeout(build, 180);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [photo, sign, layout, outW, outH, targetKb, dpi, cleanSign, cleanStrength, showDivider, addBorder, nameLine, dateLine]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f6b56] dark:text-[#34d399]">
            1. Passport Photograph
          </p>
          {photo ? (
            <div className="rounded-xl border border-[#b9dfd3] bg-[#f4faf8] dark:bg-[#132922]/60 p-3 flex items-center justify-between text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[#0f6b56] dark:text-[#34d399]">
                <CheckCircle2 className="w-4 h-4" /> Photo ready ({photo.naturalWidth}×{photo.naturalHeight} px)
              </span>
              <button type="button" onClick={() => setPhoto(null)} className="text-[#6f6960] hover:text-rose-600 underline">
                Change
              </button>
            </div>
          ) : (
            <ToolDropzone compact label="Upload Passport Photo" hint="Local RAM only" onFiles={handlePhoto} />
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f6b56] dark:text-[#34d399]">
            2. Signature Scan / Phone Photo
          </p>
          {sign ? (
            <div className="rounded-xl border border-[#b9dfd3] bg-[#f4faf8] dark:bg-[#132922]/60 p-3 flex items-center justify-between text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[#0f6b56] dark:text-[#34d399]">
                <CheckCircle2 className="w-4 h-4" /> Signature ready ({sign.naturalWidth}×{sign.naturalHeight} px)
              </span>
              <button type="button" onClick={() => setSign(null)} className="text-[#6f6960] hover:text-rose-600 underline">
                Change
              </button>
            </div>
          ) : (
            <ToolDropzone compact label="Upload Handwritten Signature" hint="Auto-whitens grey paper" onFiles={handleSign} />
          )}
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setOutW(p.w);
              setOutH(p.h);
              setLayout(p.layout);
              setTargetKb(p.kb);
              setDpi(p.dpi);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] hover:border-[#0f6b56]"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Settings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 text-xs">
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            {(["vertical", "horizontal"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLayout(l)}
                className={`py-1.5 rounded-lg border font-semibold ${
                  layout === l
                    ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                    : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                }`}
              >
                {l === "vertical" ? "Top / Bottom" : "Side-by-Side"}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 font-semibold">
            <label>
              Width (px)
              <input type="number" min={120} max={2000} value={outW} onChange={(e) => setOutW(Math.max(120, Math.min(2000, Number(e.target.value) || 350)))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5" />
            </label>
            <label>
              Height (px)
              <input type="number" min={120} max={2000} value={outH} onChange={(e) => setOutH(Math.max(120, Math.min(2000, Number(e.target.value) || 550)))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5" />
            </label>
          </div>
        </div>

        <div className="space-y-2 font-semibold">
          <div className="grid grid-cols-2 gap-2">
            <label>
              Max Size (KB)
              <input type="number" min={10} max={500} value={targetKb} onChange={(e) => setTargetKb(Math.max(10, Math.min(500, Number(e.target.value) || 48)))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5" />
            </label>
            <label>
              DPI Header
              <select value={dpi} onChange={(e) => setDpi(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2 py-1.5">
                <option value={150}>150 DPI</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 font-medium cursor-pointer pt-1">
            <input type="checkbox" checked={cleanSign} onChange={(e) => setCleanSign(e.target.checked)} className="accent-[#0f6b56]" />
            Auto-whiten signature paper
          </label>
          {cleanSign && (
            <input type="range" min={15} max={90} value={cleanStrength} onChange={(e) => setCleanStrength(Number(e.target.value))} className="w-full accent-[#0f6b56]" />
          )}
        </div>

        <div className="space-y-2">
          <label className="block font-semibold">
            Optional Name / Date Strip
            <input type="text" placeholder="Candidate Name (optional)" value={nameLine} onChange={(e) => setNameLine(e.target.value)} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-normal" />
          </label>
          <input type="text" placeholder="DOP e.g. 23-12-2026 (optional)" value={dateLine} onChange={(e) => setDateLine(e.target.value)} className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5" />
          <div className="flex gap-4 pt-0.5">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={showDivider} onChange={(e) => setShowDivider(e.target.checked)} className="accent-[#0f6b56]" /> Divider
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={addBorder} onChange={(e) => setAddBorder(e.target.checked)} className="accent-[#0f6b56]" /> Outer border
            </label>
          </div>
        </div>
      </div>

      {/* Output Preview */}
      {photo && sign && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="checkerboard-bg rounded-xl p-4 flex items-center justify-center min-h-[240px]">
            {busy ? (
              <Loader2 className="w-6 h-6 animate-spin text-[#0f6b56]" />
            ) : (
              output && <img src={output.url} alt="Combined photo and signature preview" className="max-h-72 shadow rounded bg-white" />
            )}
          </div>
          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-5 space-y-3">
            <p className="text-sm font-semibold">Combined Exam Ready File</p>
            <p className="text-xs text-[#6f6960] dark:text-[#9e968b]">
              Dimensions: <strong>{outW} × {outH} px</strong> · Density: <strong>{dpi} DPI</strong> · Format: <strong>JPG</strong>
            </p>
            <p className="text-lg font-bold text-[#0f6b56] dark:text-[#34d399]">
              {output ? formatBytes(output.blob.size) : "Calculating…"}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={!output || busy}
                onClick={() => output && downloadBlob(output.blob, `photo-signature-${outW}x${outH}.jpg`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold disabled:opacity-50"
              >
                <Download className="w-4 h-4" /> Download Joined JPG
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhoto(null);
                  setSign(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
