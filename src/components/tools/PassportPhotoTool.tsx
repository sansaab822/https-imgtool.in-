"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, Move, RotateCcw, Sparkles } from "lucide-react";
import { setJpegDpi, setPngDpi } from "@/lib/binaryTools";
import {
  canvasToBlob,
  compressCanvasToTargetKb,
  downloadBlob,
  formatBytes,
  loadImageFromFile,
} from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

const COUNTRY_SPECS = [
  { id: "in", label: "India Passport / Visa (35 × 45 mm)", wPx: 413, hPx: 531, dpi: 300 },
  { id: "us", label: "USA Passport / DS-160 / OCI (2 × 2 in)", wPx: 600, hPx: 600, dpi: 300 },
  { id: "eu", label: "UK / Schengen Europe (35 × 45 mm)", wPx: 413, hPx: 531, dpi: 300 },
  { id: "ca", label: "Canada PR / Visa (50 × 70 mm)", wPx: 591, hPx: 827, dpi: 300 },
  { id: "au", label: "Australia Visa (35 × 45 mm)", wPx: 413, hPx: 531, dpi: 300 },
  { id: "jp", label: "Japan Visa (45 × 45 mm)", wPx: 531, hPx: 531, dpi: 300 },
  { id: "pan", label: "PAN Protean / NSDL (213 × 213 px)", wPx: 213, hPx: 213, dpi: 300 },
];

const BACKDROPS = [
  { id: "#ffffff", label: "White" },
  { id: "#f1f5f9", label: "Light Grey" },
  { id: "#dbeafe", label: "Light Blue" },
  { id: "#fef9ef", label: "Cream" },
];

export function PassportPhotoTool() {
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [bgBusy, setBgBusy] = useState(false);
  const [bgNote, setBgNote] = useState("");
  const [specId, setSpecId] = useState("in");
  const [sheet, setSheet] = useState<"single" | "4x6" | "5x7" | "a4">("4x6");
  const [maxCopies, setMaxCopies] = useState<number>(0); // 0 = auto fill
  const [zoom, setZoom] = useState(1.08);
  const [offsetY, setOffsetY] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [showGuide, setShowGuide] = useState(true);
  const [cutGuides, setCutGuides] = useState(true);
  const [targetKb, setTargetKb] = useState(0); // 0 = best quality
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const [liveInfo, setLiveInfo] = useState("");

  const previewRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const spec = COUNTRY_SPECS.find((s) => s.id === specId) || COUNTRY_SPECS[0];

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setRawFile(f);
    setBgNote("");
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setZoom(1.08);
    setOffsetX(0);
    setOffsetY(0);
  };

  const runLocalBgCleanup = async () => {
    if (!rawFile) return;
    setBgBusy(true);
    setBgNote("Removing background locally in browser RAM...");
    try {
      const mod = await import("@imgly/background-removal");
      const cutout = await mod.removeBackground(rawFile, {
        model: "isnet_fp16",
        output: { format: "image/png", quality: 0.92 },
      });
      const url = URL.createObjectURL(cutout);
      const nextImg = await new Promise<HTMLImageElement>((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = url;
      });
      setImgEl(nextImg);
      setBgNote("Studio background cleared! Choose White, Light Grey, or Light Blue below.");
    } catch {
      // Graceful local corner flood fallback
      if (imgEl) {
        const c = document.createElement("canvas");
        c.width = imgEl.naturalWidth;
        c.height = imgEl.naturalHeight;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(imgEl, 0, 0);
        const id = ctx.getImageData(0, 0, c.width, c.height);
        const d = id.data;
        const tr = d[0], tg = d[1], tb = d[2];
        const w = c.width, h = c.height;
        const visited = new Uint8Array(w * h);
        const q = new Int32Array(w * h);
        let hd = 0, tl = 0;
        const push = (x: number, y: number) => {
          if (x < 0 || y < 0 || x >= w || y >= h) return;
          const p = y * w + x;
          if (visited[p]) return;
          visited[p] = 1;
          q[tl++] = p;
        };
        for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
        for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
        while (hd < tl) {
          const p = q[hd++];
          const i = p * 4;
          const dist = Math.hypot(d[i] - tr, d[i + 1] - tg, d[i + 2] - tb);
          if (dist < 62) {
            d[i + 3] = 0;
            const x = p % w, y = (p - x) / w;
            push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
          }
        }
        ctx.putImageData(id, 0, 0);
        const nextImg = await new Promise<HTMLImageElement>((res) => {
          const i = new Image();
          i.onload = () => res(i);
          i.src = c.toDataURL("image/png");
        });
        setImgEl(nextImg);
        setBgNote("Background cleaned using fast edge-flood (works best on plain walls).");
      }
    }
    setBgBusy(false);
  };

  const renderSinglePhoto = useCallback(
    (includeBiometricGuide = false): HTMLCanvasElement => {
      const c = document.createElement("canvas");
      c.width = spec.wPx;
      c.height = spec.hPx;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, c.width, c.height);

      if (imgEl) {
        const baseScale = Math.max(c.width / imgEl.naturalWidth, c.height / imgEl.naturalHeight) * zoom;
        const drawW = imgEl.naturalWidth * baseScale;
        const drawH = imgEl.naturalHeight * baseScale;
        const dx = (c.width - drawW) / 2 + (offsetX / 100) * c.width;
        const dy = (c.height - drawH) / 2 + (offsetY / 100) * c.height;
        ctx.drawImage(imgEl, dx, dy, drawW, drawH);
      }

      if (includeBiometricGuide) {
        ctx.save();
        // Crown & chin zone guides (70% head target standard)
        ctx.strokeStyle = "rgba(15, 107, 86, 0.85)";
        ctx.lineWidth = Math.max(1.5, c.width * 0.005);
        ctx.setLineDash([6, 4]);
        // Center vertical line
        ctx.beginPath();
        ctx.moveTo(c.width / 2, 0);
        ctx.lineTo(c.width / 2, c.height);
        ctx.stroke();
        // Crown line (~11% from top) & Chin line (~78% from top)
        ctx.beginPath();
        ctx.moveTo(0, c.height * 0.11);
        ctx.lineTo(c.width, c.height * 0.11);
        ctx.moveTo(0, c.height * 0.78);
        ctx.lineTo(c.width, c.height * 0.78);
        ctx.stroke();
        // Eye-level band (35%–44% from top == 56–65% from bottom)
        ctx.fillStyle = "rgba(15, 107, 86, 0.12)";
        ctx.fillRect(0, c.height * 0.34, c.width, c.height * 0.1);
        // Biometric face oval
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(15, 107, 86, 0.9)";
        ctx.beginPath();
        ctx.ellipse(c.width / 2, c.height * 0.44, c.width * 0.27, c.height * 0.31, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      return c;
    },
    [bgColor, imgEl, offsetX, offsetY, spec.hPx, spec.wPx, zoom]
  );

  const renderSheetCanvas = useCallback(
    (includeGuideOnSingle = false): { canvas: HTMLCanvasElement; copies: number } => {
      const single = renderSinglePhoto(includeGuideOnSingle && sheet === "single");
      if (sheet === "single") return { canvas: single, copies: 1 };

      const sheetW = sheet === "4x6" ? 1800 : sheet === "5x7" ? 2100 : 2480;
      const sheetH = sheet === "4x6" ? 1200 : sheet === "5x7" ? 1500 : 3508;
      const out = document.createElement("canvas");
      out.width = sheetW;
      out.height = sheetH;
      const ctx = out.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sheetW, sheetH);

      const gap = 24;
      const cols = Math.floor((sheetW - gap) / (spec.wPx + gap));
      const rows = Math.floor((sheetH - gap) / (spec.hPx + gap));
      const maxFit = cols * rows;
      const copies = maxCopies > 0 ? Math.min(maxFit, maxCopies) : maxFit;
      const totalGridW = cols * spec.wPx + (cols - 1) * gap;
      const totalGridH = rows * spec.hPx + (rows - 1) * gap;
      const startX = Math.round((sheetW - totalGridW) / 2);
      const startY = Math.round((sheetH - totalGridH) / 2);

      let placed = 0;
      for (let r = 0; r < rows && placed < copies; r++) {
        for (let c = 0; c < cols && placed < copies; c++) {
          const x = startX + c * (spec.wPx + gap);
          const y = startY + r * (spec.hPx + gap);
          ctx.drawImage(single, x, y);
          if (cutGuides) {
            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, spec.wPx, spec.hPx);
          }
          placed++;
        }
      }
      return { canvas: out, copies: placed };
    },
    [cutGuides, maxCopies, renderSinglePhoto, sheet, spec.hPx, spec.wPx]
  );

  useEffect(() => {
    if (!imgEl || !previewRef.current) return;
    const { canvas: sc, copies } = renderSheetCanvas(showGuide);
    const pv = previewRef.current;
    const scale = Math.min(1, 680 / Math.max(sc.width, sc.height));
    pv.width = Math.round(sc.width * scale);
    pv.height = Math.round(sc.height * scale);
    pv.getContext("2d")!.drawImage(sc, 0, 0, pv.width, pv.height);

    const dims = `${sc.width} × ${sc.height} px`;
    setLiveInfo(`${dims} · ${copies} ${copies === 1 ? "copy" : "copies"} · ${spec.dpi} DPI embedded`);
  }, [imgEl, renderSheetCanvas, showGuide, spec.dpi]);

  const handleDownload = async () => {
    const { canvas: out } = renderSheetCanvas(false);
    const mime = format === "jpeg" ? "image/jpeg" : "image/png";
    let blob: Blob;
    if (targetKb > 0 && format === "jpeg" && sheet === "single") {
      const res = await compressCanvasToTargetKb(out, "image/jpeg", targetKb, false, bgColor);
      blob = res.blob;
    } else {
      blob = await canvasToBlob(out, mime, 0.94);
    }
    const arr = new Uint8Array(await blob.arrayBuffer());
    const tagged = format === "jpeg" ? setJpegDpi(arr, spec.dpi) : setPngDpi(arr, spec.dpi);
    const finalBlob = new Blob([new Uint8Array(tagged)], { type: mime });
    setLiveInfo(`${out.width} × ${out.height} px · ${formatBytes(finalBlob.size)} · ${spec.dpi} DPI saved`);
    downloadBlob(finalBlob, `passport-${specId}-${sheet}-${spec.dpi}dpi.${format === "jpeg" ? "jpg" : "png"}`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone
          label="Drop a front-facing portrait for Biometric Passport & Print Sheet"
          hint="Drag to frame · biometric oval & eye-line guide · one-click white/blue background · 300 DPI"
          onFiles={handleFiles}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534e] dark:text-[#cfc9bf]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Move className="w-3.5 h-3.5 text-[#0f6b56]" />
                Drag on the photo to reposition; scroll mouse wheel to zoom.
              </span>
              {sheet === "single" && (
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showGuide}
                    onChange={(e) => setShowGuide(e.target.checked)}
                    className="accent-[#0f6b56]"
                  />
                  Biometric eye-line guide
                </label>
              )}
            </div>

            <div className="checkerboard-bg rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] p-5 flex justify-center">
              <canvas
                ref={previewRef}
                onPointerDown={(e) => {
                  dragRef.current = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current) return;
                  const dx = ((e.clientX - dragRef.current.x) / 300) * 100;
                  const dy = ((e.clientY - dragRef.current.y) / 300) * 100;
                  setOffsetX(Math.max(-45, Math.min(45, Math.round(dragRef.current.ox + dx))));
                  setOffsetY(Math.max(-45, Math.min(45, Math.round(dragRef.current.oy + dy))));
                }}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerLeave={() => {
                  dragRef.current = null;
                }}
                onWheel={(e) => {
                  e.preventDefault();
                  setZoom((z) => Math.max(0.65, Math.min(2.6, Number((z - e.deltaY * 0.001).toFixed(2)))));
                }}
                className="max-w-full max-h-[480px] rounded shadow cursor-grab active:cursor-grabbing touch-none bg-white"
              />
            </div>

            <p className="text-xs font-medium text-[#0f6b56] dark:text-[#34d399]">{liveInfo}</p>
            {bgNote && <p className="text-xs text-[#57534e] dark:text-[#cfc9bf]">{bgNote}</p>}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-5 space-y-4 text-xs">
            <div>
              <label className="block font-semibold mb-1 text-[#171614] dark:text-[#f5f3ef]">Country / ID Standard</label>
              <select
                value={specId}
                onChange={(e) => {
                  setSpecId(e.target.value);
                  if (e.target.value === "pan") {
                    setSheet("single");
                    setTargetKb(28);
                  }
                }}
                className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 font-semibold"
              >
                {COUNTRY_SPECS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold mb-1">Layout</label>
                <select
                  value={sheet}
                  onChange={(e) => setSheet(e.target.value as typeof sheet)}
                  className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2 font-semibold"
                >
                  <option value="single">Single Digital</option>
                  <option value="4x6">4×6 Lab Sheet</option>
                  <option value="5x7">5×7 Print Sheet</option>
                  <option value="a4">A4 Full Sheet</option>
                </select>
              </div>
              {sheet !== "single" ? (
                <div>
                  <label className="block font-semibold mb-1">Copies</label>
                  <select
                    value={maxCopies}
                    onChange={(e) => setMaxCopies(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2 font-semibold"
                  >
                    <option value={0}>Fill Sheet (Max)</option>
                    <option value={4}>4 Copies</option>
                    <option value={6}>6 Copies</option>
                    <option value={8}>8 Copies</option>
                    <option value={12}>12 Copies</option>
                    <option value={16}>16 Copies</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block font-semibold mb-1">Max KB (Digital)</label>
                  <select
                    value={targetKb}
                    onChange={(e) => setTargetKb(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2 font-semibold"
                  >
                    <option value={0}>Best Quality</option>
                    <option value={28}>Under 30 KB (PAN)</option>
                    <option value={48}>Under 50 KB (SSC)</option>
                    <option value={95}>Under 100 KB</option>
                  </select>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={bgBusy}
              onClick={runLocalBgCleanup}
              className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg border border-[#0f6b56] text-[#0f6b56] dark:text-[#34d399] font-semibold hover:bg-[#ebf4f1] dark:hover:bg-[#132922] disabled:opacity-50"
            >
              {bgBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {bgBusy ? "Clearing background locally..." : "Auto-Remove Background (Local AI)"}
            </button>

            <div className="space-y-1.5">
              <span className="font-semibold block">Studio Backdrop Color</span>
              <div className="flex items-center gap-2">
                {BACKDROPS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBgColor(b.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium ${
                      bgColor === b.id ? "border-[#0f6b56] bg-white dark:bg-[#1b1a18] ring-1 ring-[#0f6b56]" : "border-[#d8d3ca] dark:border-[#2f2c27]"
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-stone-300" style={{ backgroundColor: b.id }} />
                    {b.label}
                  </button>
                ))}
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer"
                  title="Custom backdrop color"
                />
              </div>
            </div>

            <label className="block font-semibold">
              Zoom: {zoom.toFixed(2)}×
              <input
                type="range"
                min={0.65}
                max={2.6}
                step={0.02}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#0f6b56] mt-1"
              />
            </label>

            {sheet !== "single" && (
              <label className="flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={cutGuides}
                  onChange={(e) => setCutGuides(e.target.checked)}
                  className="accent-[#0f6b56]"
                />
                Include subtle scissor cut guides
              </label>
            )}

            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 font-semibold"
            >
              <option value="jpeg">JPG ({spec.dpi} DPI Embedded)</option>
              <option value="png">PNG ({spec.dpi} DPI Embedded)</option>
            </select>

            <button
              type="button"
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Download {spec.dpi} DPI {sheet === "single" ? "Photo" : "Print Sheet"}
            </button>

            <button
              type="button"
              onClick={() => {
                setImgEl(null);
                setRawFile(null);
                setBgNote("");
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] font-semibold text-[#57534e]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Change Portrait
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
