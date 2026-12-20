"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Download, Eye, EyeOff, Loader2, RotateCcw, ScanText, ShieldCheck, Trash2 } from "lucide-react";
import { canvasToBlob, downloadBlob, getExtensionForMime, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

type DetectionKind = "aadhaar" | "pan" | "card" | "phone" | "email" | "upi" | "ifsc" | "manual";

interface RedactItem {
  id: string;
  kind: DetectionKind;
  label: string;
  preview: string;
  /** Normalized 0..1 coordinates on original image */
  x: number;
  y: number;
  w: number;
  h: number;
  enabled: boolean;
}

const KIND_META: Record<DetectionKind, { label: string; color: string }> = {
  aadhaar: { label: "Aadhaar", color: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300" },
  pan: { label: "PAN", color: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300" },
  card: { label: "Card", color: "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300" },
  phone: { label: "Phone", color: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300" },
  email: { label: "Email", color: "bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300" },
  upi: { label: "UPI ID", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300" },
  ifsc: { label: "IFSC", color: "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300" },
  manual: { label: "Manual", color: "bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200" },
};

interface OcrWord {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
}

function maskPreview(val: string, kind: DetectionKind): string {
  const clean = val.trim();
  if (clean.length <= 4) return clean;
  if (kind === "aadhaar") {
    const digits = clean.replace(/\D/g, "");
    return digits.length === 12 ? `XXXX XXXX ${digits.slice(8)}` : clean.slice(0, 2) + "***" + clean.slice(-2);
  }
  return clean.slice(0, 2) + "•".repeat(Math.min(8, Math.max(3, clean.length - 4))) + clean.slice(-2);
}

function unionBbox(words: OcrWord[], imgW: number, imgH: number, padX = 4, padY = 3) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const w of words) {
    x0 = Math.min(x0, w.bbox.x0);
    y0 = Math.min(y0, w.bbox.y0);
    x1 = Math.max(x1, w.bbox.x1);
    y1 = Math.max(y1, w.bbox.y1);
  }
  const rx = Math.max(0, x0 - padX);
  const ry = Math.max(0, y0 - padY);
  const rw = Math.min(imgW - rx, x1 - x0 + padX * 2);
  const rh = Math.min(imgH - ry, y1 - y0 + padY * 2);
  return { x: rx / imgW, y: ry / imgH, w: rw / imgW, h: rh / imgH };
}

function detectSensitiveInLines(
  lines: OcrWord[][],
  imgW: number,
  imgH: number,
  maskAadhaarFirst8: boolean
): RedactItem[] {
  const found: RedactItem[] = [];
  const usedKeys = new Set<string>();
  const addItem = (kind: DetectionKind, raw: string, box: { x: number; y: number; w: number; h: number }) => {
    const key = `${kind}:${Math.round(box.x * 100)}:${Math.round(box.y * 100)}:${Math.round(box.w * 100)}`;
    if (usedKeys.has(key)) return;
    usedKeys.add(key);
    found.push({
      id: `${kind}-${found.length}-${Date.now()}`,
      kind,
      label: KIND_META[kind].label,
      preview: maskPreview(raw, kind),
      ...box,
      enabled: true,
    });
  };

  for (const words of lines) {
    // 1. Multi-word sliding windows for Aadhaar (4-4-4), card numbers (4-4-4-4), and split phones
    for (let i = 0; i < words.length; i++) {
      // Aadhaar: 3 consecutive 4-digit tokens (or with OCR O/l noise fixed mildly on digits check)
      if (i + 2 < words.length) {
        const w0 = words[i].text.replace(/\D/g, "");
        const w1 = words[i + 1].text.replace(/\D/g, "");
        const w2 = words[i + 2].text.replace(/\D/g, "");
        if (w0.length === 4 && w1.length === 4 && w2.length === 4) {
          // Make sure it's not part of a 16-digit card number
          const next = i + 3 < words.length ? words[i + 3].text.replace(/\D/g, "") : "";
          const prev = i - 1 >= 0 ? words[i - 1].text.replace(/\D/g, "") : "";
          if (next.length !== 4 && prev.length !== 4) {
            const targetWords = maskAadhaarFirst8 ? [words[i], words[i + 1]] : [words[i], words[i + 1], words[i + 2]];
            addItem("aadhaar", `${w0} ${w1} ${w2}`, unionBbox(targetWords, imgW, imgH, 5, 4));
            continue;
          }
        }
      }

      // Payment card: 4 consecutive 4-digit blocks
      if (i + 3 < words.length) {
        const g = [words[i], words[i + 1], words[i + 2], words[i + 3]].map((w) => w.text.replace(/\D/g, ""));
        if (g.every((d) => d.length === 4)) {
          addItem("card", g.join(" "), unionBbox(words.slice(i, i + 4), imgW, imgH, 5, 4));
        }
      }

      // Split phone: e.g. +91 98765 43210 or 98765 43210
      if (i + 1 < words.length) {
        const pairDigits = (words[i].text + words[i + 1].text).replace(/\D/g, "");
        if (pairDigits.length === 10 && /^[6-9]/.test(pairDigits) && words[i].text.replace(/\D/g, "").length >= 4) {
          addItem("phone", `${words[i].text} ${words[i + 1].text}`, unionBbox([words[i], words[i + 1]], imgW, imgH));
        } else if (i + 2 < words.length) {
          const triDigits = (words[i].text + words[i + 1].text + words[i + 2].text).replace(/\D/g, "");
          if (
            (triDigits.length === 12 && triDigits.startsWith("91")) ||
            (triDigits.length === 10 && /^[6-9]/.test(triDigits) && words[i].text.replace(/\D/g, "").length >= 2)
          ) {
            addItem("phone", `${words[i].text} ${words[i + 1].text} ${words[i + 2].text}`, unionBbox(words.slice(i, i + 3), imgW, imgH));
          }
        }
      }

      // 2. Single-token checks
      const raw = words[i].text.trim().replace(/^[,.;:()[\]<>]+|[,.;:()[\]<>]+$/g, "");
      if (!raw) continue;
      const digitsOnly = raw.replace(/\D/g, "");

      if (/^[A-Z]{5}\d{4}[A-Z]$/i.test(raw)) {
        addItem("pan", raw.toUpperCase(), unionBbox([words[i]], imgW, imgH));
      } else if (/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(raw)) {
        addItem("ifsc", raw.toUpperCase(), unionBbox([words[i]], imgW, imgH));
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw)) {
        addItem("email", raw, unionBbox([words[i]], imgW, imgH));
      } else if (/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(raw) && !raw.includes(".com")) {
        addItem("upi", raw, unionBbox([words[i]], imgW, imgH));
      } else if (digitsOnly.length === 12 && !raw.startsWith("91") && /^\d{12}$/.test(raw)) {
        const b = unionBbox([words[i]], imgW, imgH);
        if (maskAadhaarFirst8) {
          addItem("aadhaar", raw, { x: b.x, y: b.y, w: b.w * 0.67, h: b.h });
        } else {
          addItem("aadhaar", raw, b);
        }
      } else if (digitsOnly.length >= 13 && digitsOnly.length <= 19 && /^[\d-]+$/.test(raw)) {
        addItem("card", raw, unionBbox([words[i]], imgW, imgH));
      } else if (/^(?:\+?91[-.\s]?)?[6-9]\d{9}$/.test(raw.replace(/[^\d+]/g, ""))) {
        addItem("phone", raw, unionBbox([words[i]], imgW, imgH));
      }
    }
  }
  return found;
}

export function AutoIdRedactorTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("document");
  const [items, setItems] = useState<RedactItem[]>([]);
  const [style, setStyle] = useState<"blackout" | "pixelate">("blackout");
  const [maskAadhaarFirst8, setMaskAadhaarFirst8] = useState(true);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");
  const [scanDone, setScanDone] = useState(false);
  const [showOverlayLabels, setShowOverlayLabels] = useState(true);
  const [ocrError, setOcrError] = useState("");
  const [draftBox, setDraftBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [exportedOnce, setExportedOnce] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startPt = useRef<{ x: number; y: number } | null>(null);
  const rawOcrLinesRef = useRef<OcrWord[][]>([]);
  const ocrScaleRef = useRef<{ w: number; h: number }>({ w: 1, h: 1 });

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name));
    setItems([]);
    setScanDone(false);
    setExportedOnce(false);
    setOcrError("");
    setStatusMsg("");
    rawOcrLinesRef.current = [];
  };

  const runOcrScan = async () => {
    if (!imgEl) return;
    setScanning(true);
    setOcrError("");
    setProgress(5);
    setStatusMsg("Preparing image for on-device OCR...");
    setExportedOnce(false);

    let worker: import("tesseract.js").Worker | null = null;
    try {
      // Scale moderately for crisp OCR speed without blowing RAM
      const maxDim = 1800;
      const maxSide = Math.max(imgEl.naturalWidth, imgEl.naturalHeight);
      const scale = maxSide > maxDim ? maxDim / maxSide : maxSide < 900 ? Math.min(1.8, 1200 / maxSide) : 1;
      const workW = Math.max(1, Math.round(imgEl.naturalWidth * scale));
      const workH = Math.max(1, Math.round(imgEl.naturalHeight * scale));

      const ocrCanvas = document.createElement("canvas");
      ocrCanvas.width = workW;
      ocrCanvas.height = workH;
      const octx = ocrCanvas.getContext("2d")!;
      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, workW, workH);
      octx.filter = "grayscale(1) contrast(1.25)";
      octx.drawImage(imgEl, 0, 0, workW, workH);
      ocrScaleRef.current = { w: workW, h: workH };

      const Tesseract = await import("tesseract.js");
      worker = await Tesseract.createWorker("eng", Tesseract.OEM.LSTM_ONLY, {
        logger: (m) => {
          if (typeof m.progress === "number") {
            setProgress(Math.round(m.progress * 100));
          }
          if (m.status) {
            setStatusMsg(m.status.charAt(0).toUpperCase() + m.status.slice(1) + "...");
          }
        },
      });

      const res = await worker.recognize(ocrCanvas, {}, { text: true, blocks: true });
      const lines: OcrWord[][] = [];
      for (const block of res.data.blocks || []) {
        for (const para of block.paragraphs || []) {
          for (const line of para.lines || []) {
            if (line.words && line.words.length > 0) {
              lines.push(line.words.map((w) => ({ text: w.text, bbox: w.bbox })));
            }
          }
        }
      }

      rawOcrLinesRef.current = lines;
      const detected = detectSensitiveInLines(lines, workW, workH, maskAadhaarFirst8);
      setItems((prev) => {
        const manualOnly = prev.filter((item) => item.kind === "manual");
        return [...detected, ...manualOnly];
      });
      setScanDone(true);
      setStatusMsg(
        detected.length > 0
          ? `Found ${detected.length} sensitive item${detected.length === 1 ? "" : "s"} locally.`
          : "No standard Aadhaar, PAN, phone, email, card, or UPI patterns matched. You can drag boxes manually below."
      );
    } catch (err) {
      setOcrError(
        err instanceof Error
          ? `OCR engine could not initialize (${err.message}). First run requires internet once to cache Tesseract English language data locally; you can also draw blackout boxes manually.`
          : "OCR initialization failed. You can still drag blackout boxes manually."
      );
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch {
          // ignore cleanup failure
        }
      }
      setScanning(false);
    }
  };

  // Recompute Aadhaar box widths live when user switches Mask First 8 vs Full Blackout
  useEffect(() => {
    if (!scanDone || rawOcrLinesRef.current.length === 0) return;
    const { w, h } = ocrScaleRef.current;
    const redetected = detectSensitiveInLines(rawOcrLinesRef.current, w, h, maskAadhaarFirst8);
    setItems((prev) => {
      const manualOnly = prev.filter((item) => item.kind === "manual");
      return [...redetected, ...manualOnly];
    });
  }, [maskAadhaarFirst8, scanDone]);

  const drawCanvas = (canvas: HTMLCanvasElement, source: HTMLImageElement, showGuides: boolean) => {
    const w = source.naturalWidth;
    const h = source.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(source, 0, 0, w, h);

    for (const item of items) {
      const rx = Math.round(item.x * w);
      const ry = Math.round(item.y * h);
      const rw = Math.max(4, Math.round(item.w * w));
      const rh = Math.max(4, Math.round(item.h * h));

      if (item.enabled) {
        if (style === "blackout") {
          ctx.fillStyle = "#000000";
          ctx.fillRect(rx, ry, rw, rh);
        } else {
          const block = Math.max(8, Math.round(Math.min(w, h) * 0.025));
          const sw = Math.max(1, Math.round(rw / block));
          const sh = Math.max(1, Math.round(rh / block));
          const tmp = document.createElement("canvas");
          tmp.width = sw;
          tmp.height = sh;
          const tctx = tmp.getContext("2d")!;
          tctx.imageSmoothingEnabled = false;
          tctx.drawImage(canvas, rx, ry, rw, rh, 0, 0, sw, sh);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(tmp, 0, 0, sw, sh, rx, ry, rw, rh);
          ctx.restore();
        }
      }

      if (showGuides) {
        ctx.save();
        ctx.strokeStyle = item.enabled ? "#10b981" : "#f59e0b";
        ctx.lineWidth = Math.max(2, Math.round(Math.min(w, h) / 400));
        ctx.setLineDash(item.enabled ? [] : [6, 4]);
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.restore();
      }
    }

    if (showGuides && draftBox) {
      const dx = Math.round(Math.min(draftBox.x, draftBox.x + draftBox.w) * w);
      const dy = Math.round(Math.min(draftBox.y, draftBox.y + draftBox.h) * h);
      const dw = Math.round(Math.abs(draftBox.w) * w);
      const dh = Math.round(Math.abs(draftBox.h) * h);
      ctx.save();
      ctx.fillStyle = "rgba(15, 107, 86, 0.25)";
      ctx.fillRect(dx, dy, dw, dh);
      ctx.strokeStyle = "#0f6b56";
      ctx.lineWidth = Math.max(2, Math.round(Math.min(w, h) / 380));
      ctx.strokeRect(dx, dy, dw, dh);
      ctx.restore();
    }
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    drawCanvas(canvasRef.current, imgEl, showOverlayLabels);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgEl, items, style, showOverlayLabels, draftBox]);

  const toNorm = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleDownload = async () => {
    if (!imgEl) return;
    const out = document.createElement("canvas");
    // Export strictly WITHOUT green guide borders — also strips EXIF/GPS via Canvas re-encode
    drawCanvas(out, imgEl, false);
    const blob = await canvasToBlob(out, format, 0.94);
    downloadBlob(blob, `${fileName}-masked.${getExtensionForMime(format)}`);
    setExportedOnce(true);
  };

  const enabledCount = items.filter((i) => i.enabled).length;

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone
          label="Drop an Aadhaar, PAN, invoice, or ID photo to auto-detect & mask sensitive text"
          hint="On-device OCR — your ID image is never uploaded to any server"
          onFiles={handleFiles}
        />
      ) : (
        <div className="space-y-4">
          {/* Controls bar */}
          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={runOcrScan}
                disabled={scanning}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
              >
                {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanText className="w-4 h-4" />}
                {scanning ? `Scanning (${progress}%)…` : scanDone ? "Re-run Auto Scan" : "Auto-Detect IDs & Text"}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStyle("blackout")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    style === "blackout"
                      ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] border-[#171614]"
                      : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                  }`}
                >
                  Solid Blackout (Recommended)
                </button>
                <button
                  type="button"
                  onClick={() => setStyle("pixelate")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    style === "pixelate"
                      ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                      : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                  }`}
                >
                  Coarse Pixelate
                </button>
                <button
                  type="button"
                  onClick={() => setShowOverlayLabels((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]"
                >
                  {showOverlayLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  Guides
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#e5e0d7] dark:border-[#2f2c27] text-xs">
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer text-[#171614] dark:text-[#e7e2d9]">
                <input
                  type="checkbox"
                  checked={maskAadhaarFirst8}
                  onChange={(e) => setMaskAadhaarFirst8(e.target.checked)}
                  className="accent-[#0f6b56] w-4 h-4 rounded"
                />
                Aadhaar KYC mode: mask first 8 digits only (leave last 4 visible)
              </label>
              <span className="inline-flex items-center gap-1.5 text-[#0f6b56] dark:text-[#34d399] font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                EXIF/GPS stripped automatically on export
              </span>
            </div>

            {scanning && (
              <div className="space-y-1.5">
                <div className="w-full h-2 rounded-full bg-[#e5e0d7] dark:bg-[#2f2c27] overflow-hidden">
                  <div className="h-full bg-[#0f6b56] transition-all duration-200" style={{ width: `${Math.max(4, progress)}%` }} />
                </div>
                <p className="text-xs text-[#6f6960] dark:text-[#9e968b]">
                  {statusMsg || "Loading English OCR model once into browser cache…"}
                </p>
              </div>
            )}

            {!scanning && statusMsg && (
              <p className="text-xs font-medium text-[#0f6b56] dark:text-[#34d399]">{statusMsg}</p>
            )}

            {ocrError && (
              <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                {ocrError}
              </div>
            )}
          </div>

          {/* Honest OCR warning */}
          <div className="rounded-xl border border-[#ebd9b8] dark:border-[#533c1b] bg-[#fbf6ea] dark:bg-[#231b11] px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#78350f] dark:text-[#fcd34d]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Always verify visually before sharing:</strong> Local OCR works best on straight printed documents
              and can miss tilted, low-light, stylized, or handwritten text (and does not cover QR codes automatically).
              Drag directly on the image below to add manual blackout boxes over QR codes, photos, or addresses.
            </span>
          </div>

          {/* Workspace layout: canvas + detected items sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 checkerboard-bg rounded-2xl p-3 flex items-center justify-center min-h-[280px]">
              <canvas
                ref={canvasRef}
                onPointerDown={(e) => {
                  const pt = toNorm(e);
                  startPt.current = pt;
                  setDraftBox({ x: pt.x, y: pt.y, w: 0.005, h: 0.005 });
                }}
                onPointerMove={(e) => {
                  if (!startPt.current) return;
                  const pt = toNorm(e);
                  setDraftBox({
                    x: startPt.current.x,
                    y: startPt.current.y,
                    w: pt.x - startPt.current.x,
                    h: pt.y - startPt.current.y,
                  });
                }}
                onPointerUp={() => {
                  if (draftBox && (Math.abs(draftBox.w) > 0.01 || Math.abs(draftBox.h) > 0.01)) {
                    const x = Math.min(draftBox.x, draftBox.x + draftBox.w);
                    const y = Math.min(draftBox.y, draftBox.y + draftBox.h);
                    const w = Math.abs(draftBox.w);
                    const h = Math.abs(draftBox.h);
                    setItems((prev) => [
                      ...prev,
                      {
                        id: `manual-${Date.now()}`,
                        kind: "manual",
                        label: "Manual",
                        preview: "Custom region",
                        x,
                        y,
                        w,
                        h,
                        enabled: true,
                      },
                    ]);
                  }
                  startPt.current = null;
                  setDraftBox(null);
                }}
                className="max-w-full max-h-[540px] cursor-crosshair rounded shadow touch-none"
              />
            </div>

            <div className="rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-4 flex flex-col gap-3 max-h-[560px]">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#171614] dark:text-[#f5f3ef]">
                  Mask Regions ({enabledCount}/{items.length})
                </h3>
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setItems([])}
                    className="text-xs font-medium text-[#6f6960] hover:text-rose-600"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-[#6f6960] dark:text-[#9e968b] leading-relaxed py-6 text-center">
                  Click <strong>Auto-Detect IDs &amp; Text</strong> above to scan with local OCR, or drag rectangles over any QR code, signature, or line manually.
                </p>
              ) : (
                <ul className="space-y-2 overflow-y-auto pr-1 flex-1">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                        item.enabled
                          ? "border-[#b9dfd3] dark:border-[#1f4d3f] bg-[#f4faf8] dark:bg-[#132922]/50"
                          : "border-[#e5e0d7] dark:border-[#2f2c27] opacity-65"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setItems((prev) =>
                            prev.map((x) => (x.id === item.id ? { ...x, enabled: !x.enabled } : x))
                          )
                        }
                        className="flex items-center gap-2 text-left min-w-0 flex-1"
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            item.enabled
                              ? "bg-[#0f6b56] border-[#0f6b56] text-white"
                              : "border-[#c4bdb2] dark:border-[#4b463f]"
                          }`}
                        >
                          {item.enabled && <Check className="w-3 h-3" />}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded font-semibold shrink-0 ${KIND_META[item.kind].color}`}>
                          {item.label}
                        </span>
                        <span className="truncate text-[#4a4640] dark:text-[#cfc9be] font-mono">{item.preview}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                        className="p-1 text-[#8c857a] hover:text-rose-600"
                        aria-label={`Remove ${item.label} box`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {exportedOnce && (
            <div className="rounded-xl border border-[#b9dfd3] dark:border-[#1f4d3f] bg-[#ebf4f1] dark:bg-[#132922] px-4 py-3 text-xs text-[#0b4638] dark:text-[#99f6e4]">
              <strong>Post-export check:</strong> Open your downloaded file and zoom to 100% — verify every sensitive
              digit, name, address line, and QR code is completely covered before sending it on WhatsApp or email.
            </div>
          )}

          {/* Export footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 text-xs font-semibold"
            >
              <option value="image/png">PNG (Sharp Document / Zero Ringing)</option>
              <option value="image/jpeg">JPG (Compact Photo Upload)</option>
            </select>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold transition-colors"
              >
                <Download className="w-4 h-4" /> Download Masked Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setImgEl(null);
                  setItems([]);
                  setScanDone(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> New Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
