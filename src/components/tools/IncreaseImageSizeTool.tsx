"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw } from "lucide-react";
import { setJpegDpi } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob, formatBytes, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

/**
 * Appends standard JPEG COM (0xFFFE) comment segments right before SOS/EOI so fixed-pixel
 * exam uploads (e.g. 200x230 px) satisfy minimum KB rules while remaining 100% valid JPEG.
 */
function padJpegWithCommentSegments(bytes: Uint8Array, targetBytes: number): Uint8Array {
  if (bytes.length >= targetBytes) return bytes;
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;

  // Insert valid COM segments immediately after SOI (0xFFD8)
  const extraNeeded = targetBytes - bytes.length;
  const maxPayloadPerSeg = 65500;
  const segments: Uint8Array[] = [];
  let remaining = extraNeeded;

  while (remaining > 0) {
    // Segment overhead: 2 (marker 0xFF 0xFE) + 2 (length field) = 4 bytes
    if (remaining <= 4) break;
    const payloadLen = Math.min(maxPayloadPerSeg, remaining - 4);
    const segLen = payloadLen + 2;
    const seg = new Uint8Array(4 + payloadLen);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (segLen >> 8) & 0xff;
    seg[3] = segLen & 0xff;
    // Fill with printable ASCII space (0x20) — harmless standard JPEG comment bytes
    seg.fill(0x20, 4);
    segments.push(seg);
    remaining -= seg.length;
  }

  const totalExtra = segments.reduce((a, s) => a + s.length, 0);
  const out = new Uint8Array(bytes.length + totalExtra);
  out.set(bytes.slice(0, 2), 0);
  let off = 2;
  for (const s of segments) {
    out.set(s, off);
    off += s.length;
  }
  out.set(bytes.slice(2), off);
  return out;
}

const PRESETS = [
  { id: "ssc-photo", label: "SSC Photo (20–50 KB)", targetKb: 32, minKb: 20, maxKb: 50 },
  { id: "ibps-photo", label: "IBPS Photo (20–50 KB)", targetKb: 30, minKb: 20, maxKb: 50 },
  { id: "ibps-sign", label: "IBPS Signature (10–20 KB)", targetKb: 15, minKb: 10, maxKb: 20 },
  { id: "upsc-photo", label: "UPSC Photo (20–300 KB)", targetKb: 60, minKb: 20, maxKb: 300 },
  { id: "neet-post", label: "NEET Photo (10–200 KB)", targetKb: 50, minKb: 10, maxKb: 200 },
];

export function IncreaseImageSizeTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("photo");
  const [origBytes, setOrigBytes] = useState(0);
  const [origDims, setOrigDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [targetKb, setTargetKb] = useState(30);
  const [mode, setMode] = useState<"natural" | "exact">("exact");
  const [keepDimensions, setKeepDimensions] = useState(true);
  const [dpi, setDpi] = useState(300);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; url: string; width: number; height: number; paddedBytes: number } | null>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
    setOrigBytes(f.size);
    setOrigDims({ w: loaded.width, h: loaded.height });
    setTargetKb(Math.max(20, Math.round((f.size / 1024) * 2)));
    setResult(null);
  };

  useEffect(() => {
    if (!imgEl) return;
    let cancelled = false;

    const run = async () => {
      setBusy(true);
      const targetBytes = Math.max(4096, Math.round(targetKb * 1024));
      let workW = origDims.w;
      let workH = origDims.h;

      const buildJpeg = async (w: number, h: number, quality: number) => {
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(w));
        c.height = Math.max(1, Math.round(h));
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(imgEl, 0, 0, c.width, c.height);
        const rawBlob = await canvasToBlob(c, "image/jpeg", quality);
        const arr = new Uint8Array(await rawBlob.arrayBuffer());
        return setJpegDpi(arr, dpi);
      };

      // First try max clean quality at original dimensions
      let bytes = await buildJpeg(workW, workH, 0.99);

      // If user allowed upscaling and image is still under target, upscale gradually up to 4x (max 4000px)
      if (!keepDimensions && bytes.length < targetBytes) {
        let scale = 1.15;
        while (bytes.length < targetBytes && scale <= 4.0 && Math.max(origDims.w, origDims.h) * scale <= 4000) {
          workW = Math.round(origDims.w * scale);
          workH = Math.round(origDims.h * scale);
          bytes = await buildJpeg(workW, workH, 0.98);
          scale += 0.25;
        }
      }

      // If image is actually LARGER than targetKb (e.g. Q99 pushed 12 KB photo up to 90 KB), binary-search downward!
      if (bytes.length > targetBytes) {
        let lo = 0.25;
        let hi = 0.99;
        let best = bytes;
        for (let i = 0; i < 8; i++) {
          const mid = (lo + hi) / 2;
          const cand = await buildJpeg(workW, workH, mid);
          if (cand.length <= targetBytes) {
            best = cand;
            lo = mid;
          } else {
            hi = mid;
          }
        }
        bytes = best;
      }

      let paddedBytes = 0;
      if (mode === "exact" && bytes.length < targetBytes) {
        const beforePad = bytes.length;
        bytes = padJpegWithCommentSegments(bytes, targetBytes);
        paddedBytes = bytes.length - beforePad;
      }

      if (cancelled) return;
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "image/jpeg" });
      const url = URL.createObjectURL(blob);
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { blob, url, width: workW, height: workH, paddedBytes };
      });
      setBusy(false);
    };

    const timer = setTimeout(run, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [imgEl, origDims.w, origDims.h, targetKb, mode, keepDimensions, dpi]);

  const outKb = result ? result.blob.size / 1024 : 0;
  const hitTarget = result ? Math.abs(outKb - targetKb) <= 1.2 : false;

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone
          label="Drop a small photo or signature (e.g. 8 KB) to raise its KB cleanly"
          hint="100% browser-side — ideal for SSC, IBPS, UPSC & PAN minimum KB limits"
          onFiles={handleFiles}
        />
      ) : (
        <div className="space-y-5">
          {/* Presets */}
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setTargetKb(p.targetKb)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  targetKb === p.targetKb
                    ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                    : "bg-[#faf9f7] dark:bg-[#161513] border-[#e5e0d7] dark:border-[#2f2c27] hover:border-[#0f6b56]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4">
            <label className="space-y-1.5 text-xs font-semibold">
              <span className="flex justify-between">
                <span>Target Size</span>
                <span className="text-[#0f6b56] dark:text-[#34d399]">{targetKb} KB</span>
              </span>
              <input
                type="number"
                min={5}
                max={2000}
                value={targetKb}
                onChange={(e) => setTargetKb(Math.max(5, Math.min(2000, Number(e.target.value) || 20)))}
                className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 text-sm font-semibold"
              />
              <input
                type="range"
                min={10}
                max={250}
                value={Math.min(250, targetKb)}
                onChange={(e) => setTargetKb(Number(e.target.value))}
                className="w-full accent-[#0f6b56]"
              />
            </label>

            <div className="space-y-2 text-xs">
              <span className="font-semibold block">KB Sizing Method</span>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="inc-mode"
                  checked={mode === "exact"}
                  onChange={() => setMode("exact")}
                  className="mt-0.5 accent-[#0f6b56]"
                />
                <span>
                  <strong>Exact target (standard JPEG COM)</strong> — hits your exact KB cleanly even at fixed exam dimensions.
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="inc-mode"
                  checked={mode === "natural"}
                  onChange={() => setMode("natural")}
                  className="mt-0.5 accent-[#0f6b56]"
                />
                <span>
                  <strong>Natural pixels only</strong> — boosts JPEG quality &amp; DPI metadata without comment bytes.
                </span>
              </label>
            </div>

            <div className="space-y-2.5 text-xs">
              <label className="flex items-center justify-between font-semibold">
                <span>DPI Header</span>
                <select
                  value={dpi}
                  onChange={(e) => setDpi(Number(e.target.value))}
                  className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1 text-xs font-semibold"
                >
                  <option value={96}>96 DPI</option>
                  <option value={200}>200 DPI (PAN / Forms)</option>
                  <option value={300}>300 DPI (Print / Passport)</option>
                  <option value={600}>600 DPI</option>
                </select>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepDimensions}
                  onChange={(e) => setKeepDimensions(e.target.checked)}
                  className="mt-0.5 accent-[#0f6b56]"
                />
                <span>Keep original pixel dimensions ({origDims.w}×{origDims.h} px)</span>
              </label>
            </div>
          </div>

          {/* Preview + telemetry */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="checkerboard-bg rounded-xl p-4 flex items-center justify-center min-h-[220px]">
              {busy ? (
                <Loader2 className="w-6 h-6 animate-spin text-[#0f6b56]" />
              ) : (
                result && <img src={result.url} alt="Resized preview" className="max-h-64 rounded shadow object-contain" />
              )}
            </div>

            <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-5 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-[#faf9f7] dark:bg-[#161513] p-3">
                  <p className="text-[#6f6960] dark:text-[#9e968b]">Original</p>
                  <p className="text-base font-bold mt-0.5">{formatBytes(origBytes)}</p>
                  <p className="text-[11px] text-[#8c857a]">{origDims.w} × {origDims.h} px</p>
                </div>
                <div className="rounded-lg bg-[#ebf4f1] dark:bg-[#132922] p-3">
                  <p className="text-[#0f6b56] dark:text-[#34d399]">New Output</p>
                  <p className="text-base font-bold text-[#0b4638] dark:text-[#ccfbf1] mt-0.5">
                    {result ? formatBytes(result.blob.size) : "—"}
                  </p>
                  <p className="text-[11px] text-[#0f6b56] dark:text-[#5eead4]">
                    {result ? `${result.width} × ${result.height} px · ${dpi} DPI` : "Calculating…"}
                  </p>
                </div>
              </div>

              {result && (
                <div
                  className={`flex items-start gap-2 rounded-lg p-2.5 text-xs ${
                    hitTarget || outKb >= targetKb * 0.9
                      ? "bg-[#ebf4f1] dark:bg-[#132922]/70 text-[#0b4638] dark:text-[#99f6e4]"
                      : "bg-[#fbf6ea] dark:bg-[#231b11] text-[#78350f] dark:text-[#fcd34d]"
                  }`}
                >
                  {hitTarget || outKb >= targetKb * 0.9 ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>
                    {result.paddedBytes > 0
                      ? `Added ${formatBytes(result.paddedBytes)} of standard JPEG COM metadata bytes to match ${targetKb} KB without changing pixel clarity.`
                      : outKb >= targetKb * 0.9
                        ? `Reached ${outKb.toFixed(1)} KB cleanly using pure image quality & DPI metadata.`
                        : `Natural max at ${origDims.w}×${origDims.h} px is ${outKb.toFixed(1)} KB. Switch to Exact target mode or uncheck Keep dimensions to reach ${targetKb} KB.`}
                  </span>
                </div>
              )}

              <p className="text-[11px] text-[#6f6960] dark:text-[#9e968b] leading-relaxed">
                <strong>Honest technical note:</strong> Raising file size in KB does <em>not</em> create missing camera
                detail—it prevents strict exam portals from rejecting sharp, small scans (e.g., 12 KB signatures when a
                form demands 20–50 KB).
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={!result || busy}
                  onClick={() => result && downloadBlob(result.blob, `${fileName}-${targetKb}kb.jpg`)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold disabled:opacity-50"
                >
                  <Download className="w-4 h-4" /> Download {targetKb} KB JPG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImgEl(null);
                    setResult(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> New Image
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
