"use client";

import { useEffect, useState } from "react";
import { Check, CheckCircle2, Copy, Download, RotateCw, RotateCcw } from "lucide-react";
import { setJpegDpi } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob, formatBytes, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

function padJpegCom(bytes: Uint8Array, targetBytes: number): Uint8Array {
  if (bytes.length >= targetBytes || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  let rem = targetBytes - bytes.length;
  const segs: Uint8Array[] = [];
  while (rem > 4) {
    const payloadLen = Math.min(65500, rem - 4);
    const seg = new Uint8Array(4 + payloadLen);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    const len = payloadLen + 2;
    seg[2] = (len >> 8) & 0xff;
    seg[3] = len & 0xff;
    seg.fill(0x20, 4);
    segs.push(seg);
    rem -= seg.length;
  }
  const out = new Uint8Array(bytes.length + segs.reduce((a, s) => a + s.length, 0));
  out.set(bytes.slice(0, 2), 0);
  let off = 2;
  for (const s of segs) {
    out.set(s, off);
    off += s.length;
  }
  out.set(bytes.slice(2), off);
  return out;
}

const MODES = {
  declaration: {
    label: "IBPS / SBI Handwritten Declaration",
    w: 800,
    h: 400,
    minKb: 50,
    maxKb: 100,
    dpi: 200,
    grayscale: false,
    note: "Official spec: 800 × 400 px (10 × 5 cm), 50–100 KB, JPG, white unlined paper, black ink.",
  },
  thumb: {
    label: "Left Thumb Impression (LTI)",
    w: 240,
    h: 240,
    minKb: 20,
    maxKb: 50,
    dpi: 200,
    grayscale: false,
    note: "Official spec: 240 × 240 px (3 × 3 cm), 20–50 KB, JPG, black or blue ink on white paper.",
  },
  signature: {
    label: "Exam Signature (IBPS / SSC)",
    w: 140,
    h: 60,
    minKb: 10,
    maxKb: 20,
    dpi: 200,
    grayscale: true,
    note: "Official spec: 140 × 60 px, 10–20 KB, JPG, dark ink on clean white paper.",
  },
} as const;

export function HandwrittenDeclarationTool() {
  const [mode, setMode] = useState<keyof typeof MODES>("declaration");
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("declaration");
  const [rotation, setRotation] = useState(0);
  const [whiten, setWhiten] = useState(true);
  const [threshold, setThreshold] = useState(42);
  const [candidateName, setCandidateName] = useState("YOUR FULL NAME");
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; url: string; passed: boolean } | null>(null);

  const spec = MODES[mode];
  const declText = `I, ${candidateName.trim() || "[Your Name]"}, hereby declare that all the information submitted by me in the application form is correct, true and valid. I will present the supporting documents as and when required.`;

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
    setRotation(0);
  };

  useEffect(() => {
    if (!imgEl) {
      setResult(null);
      return;
    }
    let cancelled = false;
    const run = async () => {
      // Draw rotated source first
      const rCanvas = document.createElement("canvas");
      const swap = rotation % 180 !== 0;
      rCanvas.width = swap ? imgEl.naturalHeight : imgEl.naturalWidth;
      rCanvas.height = swap ? imgEl.naturalWidth : imgEl.naturalHeight;
      const rctx = rCanvas.getContext("2d")!;
      rctx.fillStyle = "#ffffff";
      rctx.fillRect(0, 0, rCanvas.width, rCanvas.height);
      rctx.translate(rCanvas.width / 2, rCanvas.height / 2);
      rctx.rotate((rotation * Math.PI) / 180);
      rctx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2);

      // Fit cleanly inside target spec canvas with white margin
      const out = document.createElement("canvas");
      out.width = spec.w;
      out.height = spec.h;
      const ctx = out.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, spec.w, spec.h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const pad = Math.round(Math.min(spec.w, spec.h) * 0.04);
      const scale = Math.min((spec.w - pad * 2) / rCanvas.width, (spec.h - pad * 2) / rCanvas.height);
      const dw = rCanvas.width * scale;
      const dh = rCanvas.height * scale;
      ctx.drawImage(rCanvas, (spec.w - dw) / 2, (spec.h - dh) / 2, dw, dh);

      if (whiten) {
        const imgData = ctx.getImageData(0, 0, spec.w, spec.h);
        const d = imgData.data;
        const samples: number[] = [];
        for (let i = 0; i < d.length; i += 16) {
          samples.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
        }
        samples.sort((a, b) => a - b);
        const paper = samples[Math.floor(samples.length * 0.85)] || 225;
        const cut = Math.max(90, paper - threshold);
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum >= cut) {
            d[i] = 255;
            d[i + 1] = 255;
            d[i + 2] = 255;
          } else if (spec.grayscale) {
            const g = Math.max(0, Math.round((lum / cut) * 140));
            d[i] = g;
            d[i + 1] = g;
            d[i + 2] = g;
          } else {
            const factor = Math.pow(lum / cut, 1.45) * 0.85;
            d[i] = Math.round(d[i] * factor);
            d[i + 1] = Math.round(d[i + 1] * factor);
            d[i + 2] = Math.round(d[i + 2] * factor);
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      // Target safe midpoint inside [minKb, maxKb]
      const minBytes = Math.round(spec.minKb * 1024 * 1.06);
      const maxBytes = Math.round(spec.maxKb * 1000 * 0.96); // decimal KB cushion
      let lo = 0.2;
      let hi = 0.98;
      let best = await canvasToBlob(out, "image/jpeg", 0.9);

      if (best.size > maxBytes) {
        for (let i = 0; i < 8; i++) {
          const mid = (lo + hi) / 2;
          const cand = await canvasToBlob(out, "image/jpeg", mid);
          if (cand.size <= maxBytes) {
            best = cand;
            lo = mid;
          } else {
            hi = mid;
          }
        }
      } else {
        const highQ = await canvasToBlob(out, "image/jpeg", 0.96);
        best = highQ.size <= maxBytes ? highQ : best;
      }

      let bytes = setJpegDpi(new Uint8Array(await best.arrayBuffer()), spec.dpi);
      if (bytes.length < minBytes) {
        bytes = padJpegCom(bytes, minBytes);
      }
      if (cancelled) return;
      const finalBlob = new Blob([bytes.buffer as ArrayBuffer], { type: "image/jpeg" });
      const kb = finalBlob.size / 1024;
      const url = URL.createObjectURL(finalBlob);
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { blob: finalBlob, url, passed: kb >= spec.minKb && kb <= spec.maxKb };
      });
    };
    const t = setTimeout(run, 140);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [imgEl, mode, rotation, whiten, threshold, spec.w, spec.h, spec.minKb, spec.maxKb, spec.dpi, spec.grayscale]);

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {(Object.keys(MODES) as Array<keyof typeof MODES>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setMode(k)}
            className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
              mode === k
                ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                : "bg-[#faf9f7] dark:bg-[#161513] border-[#e5e0d7] dark:border-[#2f2c27] hover:border-[#0f6b56]"
            }`}
          >
            <p className="text-xs font-semibold">{MODES[k].label}</p>
            <p className={`text-[11px] mt-0.5 ${mode === k ? "text-emerald-100" : "text-[#6f6960] dark:text-[#9e968b]"}`}>
              {MODES[k].w}×{MODES[k].h} px · {MODES[k].minKb}–{MODES[k].maxKb} KB
            </p>
          </button>
        ))}
      </div>

      {/* Reference IBPS Declaration Text Box */}
      {mode === "declaration" && (
        <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#171614] dark:text-[#f5f3ef]">
              Standard IBPS / SBI Declaration Text (Copy for handwriting on white paper)
            </p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(declText);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] text-[11px] font-semibold"
            >
              {copied ? <Check className="w-3 h-3 text-[#0f6b56]" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copied" : "Copy text"}
            </button>
          </div>
          <input
            type="text"
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            placeholder="Type your name to preview"
            className="w-full sm:w-72 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-1.5 text-xs"
          />
          <p className="text-xs leading-relaxed text-[#4a4640] dark:text-[#cfc9bf] bg-white dark:bg-[#1b1a18] rounded-lg border border-[#ece7de] dark:border-[#26231f] p-3 font-medium">
            &ldquo;{declText}&rdquo;
          </p>
        </div>
      )}

      {!imgEl ? (
        <ToolDropzone
          label={`Drop your ${mode === "thumb" ? "Left Thumb Impression" : mode === "signature" ? "Signature" : "Handwritten Declaration"} photo`}
          hint={spec.note}
          onFiles={handleFiles}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 text-xs">
            <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={whiten} onChange={(e) => setWhiten(e.target.checked)} className="accent-[#0f6b56]" />
              Remove paper shadow &amp; boost ink
            </label>
            {whiten && (
              <label className="flex items-center gap-2 font-semibold">
                Cleanup ({threshold})
                <input type="range" min={12} max={85} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="accent-[#0f6b56]" />
              </label>
            )}
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] font-semibold"
            >
              <RotateCw className="w-3.5 h-3.5" /> Rotate 90°
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="checkerboard-bg rounded-xl p-4 flex items-center justify-center min-h-[210px]">
              {result && <img src={result.url} alt="Formatted exam upload" className="max-h-60 rounded border border-stone-300 shadow bg-white" />}
            </div>

            <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0f6b56] dark:text-[#34d399]">
                <CheckCircle2 className="w-4.5 h-4.5" />
                {result?.passed ? "Ready for portal upload" : "Check specs below"}
              </div>
              <ul className="space-y-1.5 text-[#4a4640] dark:text-[#cfc9bf]">
                <li>Pixels: <strong>{spec.w} × {spec.h} px</strong> ✓</li>
                <li>File size: <strong>{result ? formatBytes(result.blob.size) : "—"}</strong> (target {spec.minKb}–{spec.maxKb} KB)</li>
                <li>DPI header: <strong>{spec.dpi} DPI JFIF JPG</strong> ✓</li>
                <li>Privacy: <strong>Zero server upload</strong> ✓</li>
              </ul>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  disabled={!result}
                  onClick={() => result && downloadBlob(result.blob, `${fileName}-${mode}-${spec.w}x${spec.h}.jpg`)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
                >
                  <Download className="w-4 h-4" /> Download Compliant JPG
                </button>
                <button
                  type="button"
                  onClick={() => setImgEl(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> New Scan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
