"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Download,
  FileImage,
  Loader2,
  Package,
  RotateCcw,
  Scan,
  Sparkles,
} from "lucide-react";
import { PDFDocument, degrees } from "pdf-lib";
import { downloadBlob, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

interface NormBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

type HandleDir = "move" | "draw" | "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";

const FULL_BOX: NormBox = { x: 0, y: 0, w: 1, h: 1 };

function clampBox(b: NormBox): NormBox {
  const w = Math.max(0.03, Math.min(1, b.w));
  const h = Math.max(0.03, Math.min(1, b.h));
  const x = Math.max(0, Math.min(1 - w, b.x));
  const y = Math.max(0, Math.min(1 - h, b.y));
  return { x, y, w, h };
}

function detectContentBounds(canvas: HTMLCanvasElement, padPct: number, threshold = 242): NormBox {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx || w === 0 || h === 0) return { x: 0.04, y: 0.04, w: 0.92, h: 0.92 };

  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  // Step by 2 pixels for fast scanning even on high-res PDF pages
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      const a = data[i + 3];
      if (a < 20) continue;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (lum < threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  if (!found || maxX <= minX || maxY <= minY) {
    return { x: 0.04, y: 0.04, w: 0.92, h: 0.92 };
  }

  const pad = padPct / 100;
  return clampBox({
    x: minX / w - pad,
    y: minY / h - pad,
    w: (maxX - minX) / w + pad * 2,
    h: (maxY - minY) / h + pad * 2,
  });
}

export function PdfCropTool() {
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("cropped");
  const [numPages, setNumPages] = useState(0);
  const [pageIdx, setPageIdx] = useState(1);
  const [pagePtSize, setPagePtSize] = useState({ w: 595, h: 842 });
  const [previewUrl, setPreviewUrl] = useState("");
  const [cropMap, setCropMap] = useState<Record<number, NormBox>>({});
  const [crop, setCrop] = useState<NormBox>({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 });
  const [padPct, setPadPct] = useState(1.5);
  const [scope, setScope] = useState<"all" | "current" | "odd" | "even" | "auto-each">("all");
  const [exportStatus, setExportStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{
    mode: HandleDir;
    startX: number;
    startY: number;
    orig: NormBox;
  } | null>(null);

  const updateCurrentCrop = useCallback(
    (next: NormBox) => {
      const clamped = clampBox(next);
      setCrop(clamped);
      setCropMap((m) => ({ ...m, [pageIdx]: clamped }));
    },
    [pageIdx]
  );

  const renderPagePreview = useCallback(
    async (bytes: Uint8Array, pNum: number, autoTrimFirst = false) => {
      setBusy(true);
      setExportStatus("");
      const pdfjs = await getPdfJs();
      const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
      const page = await doc.getPage(pNum);
      const baseVp = page.getViewport({ scale: 1 });
      setPagePtSize({ w: baseVp.width, h: baseVp.height });

      const scale = Math.min(1.65, 1100 / Math.max(baseVp.width, baseVp.height));
      const vp = page.getViewport({ scale });
      const c = document.createElement("canvas");
      c.width = Math.round(vp.width);
      c.height = Math.round(vp.height);
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;

      offscreenRef.current = c;
      setPreviewUrl(c.toDataURL("image/png"));
      setNumPages(doc.numPages);

      if (autoTrimFirst) {
        const autoBox = detectContentBounds(c, padPct);
        setCrop(autoBox);
        setCropMap((prev) => ({ ...prev, [pNum]: autoBox }));
      } else {
        setCropMap((prev) => {
          const saved = prev[pNum];
          if (saved) setCrop(saved);
          return prev;
        });
      }
      setBusy(false);
    },
    [padPct]
  );

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFileName(stripExtension(f.name));
    const bytes = new Uint8Array(await f.arrayBuffer());
    setRawBytes(bytes);
    setCropMap({});
    setPageIdx(1);
    await renderPagePreview(bytes, 1, true);
  };

  useEffect(() => {
    if (rawBytes) {
      renderPagePreview(rawBytes, pageIdx, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIdx]);

  // Mouse & Touch Interactive Pointer Handling
  useEffect(() => {
    const toNorm = (clientX: number, clientY: number) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
      };
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current || !stageRef.current) return;
      const { mode, startX, startY, orig } = dragRef.current;
      const pt = toNorm(e.clientX, e.clientY);
      const dx = pt.x - startX;
      const dy = pt.y - startY;

      if (mode === "draw") {
        const x = Math.min(startX, pt.x);
        const y = Math.min(startY, pt.y);
        const w = Math.max(0.03, Math.abs(pt.x - startX));
        const h = Math.max(0.03, Math.abs(pt.y - startY));
        updateCurrentCrop({ x, y, w, h });
        return;
      }

      if (mode === "move") {
        updateCurrentCrop({
          ...orig,
          x: Math.max(0, Math.min(1 - orig.w, orig.x + dx)),
          y: Math.max(0, Math.min(1 - orig.h, orig.y + dy)),
        });
        return;
      }

      let x = orig.x;
      let y = orig.y;
      let w = orig.w;
      let h = orig.h;

      if (mode.includes("w")) {
        const nextX = Math.max(0, Math.min(orig.x + orig.w - 0.03, orig.x + dx));
        w = orig.w + (orig.x - nextX);
        x = nextX;
      }
      if (mode.includes("e")) {
        w = Math.max(0.03, Math.min(1 - orig.x, orig.w + dx));
      }
      if (mode.includes("n")) {
        const nextY = Math.max(0, Math.min(orig.y + orig.h - 0.03, orig.y + dy));
        h = orig.h + (orig.y - nextY);
        y = nextY;
      }
      if (mode.includes("s")) {
        h = Math.max(0.03, Math.min(1 - orig.y, orig.h + dy));
      }

      updateCurrentCrop({ x, y, w, h });
    };

    const onUp = () => {
      dragRef.current = null;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [updateCurrentCrop]);

  const startDrag = (mode: HandleDir, e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = {
      mode,
      startX: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      startY: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      orig: { ...crop },
    };
  };

  const applyPreset = (preset: "auto" | "flipkart" | "meesho" | "amazon" | "top-half" | "bottom-half" | "full") => {
    if (preset === "auto") {
      if (offscreenRef.current) {
        updateCurrentCrop(detectContentBounds(offscreenRef.current, padPct));
      }
      return;
    }
    if (preset === "flipkart") {
      // Flipkart A4 PDFs place the shipping label in top ~46% and invoice below
      updateCurrentCrop({ x: 0.25, y: 0.02, w: 0.5, h: 0.46 });
      return;
    }
    if (preset === "meesho") {
      // Meesho shipping labels typically sit cleanly across the top half width
      updateCurrentCrop({ x: 0.02, y: 0.02, w: 0.96, h: 0.5 });
      return;
    }
    if (preset === "amazon") {
      // Amazon EasyShip label generally occupies upper half tightly framed
      updateCurrentCrop({ x: 0.03, y: 0.03, w: 0.94, h: 0.48 });
      return;
    }
    if (preset === "top-half") {
      updateCurrentCrop({ x: 0, y: 0, w: 1, h: 0.5 });
      return;
    }
    if (preset === "bottom-half") {
      updateCurrentCrop({ x: 0, y: 0.5, w: 1, h: 0.5 });
      return;
    }
    updateCurrentCrop(FULL_BOX);
  };

  const autoDetectAllPages = async (): Promise<Record<number, NormBox>> => {
    if (!rawBytes) return {};
    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: rawBytes.slice() }).promise;
    const detected: Record<number, NormBox> = {};
    for (let pNum = 1; pNum <= doc.numPages; pNum++) {
      setExportStatus(`Scanning whitespace bounds on page ${pNum} of ${doc.numPages}...`);
      const page = await doc.getPage(pNum);
      const vp = page.getViewport({ scale: 0.7 });
      const c = document.createElement("canvas");
      c.width = Math.round(vp.width);
      c.height = Math.round(vp.height);
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
      detected[pNum] = detectContentBounds(c, padPct);
    }
    setCropMap(detected);
    if (detected[pageIdx]) setCrop(detected[pageIdx]);
    return detected;
  };

  const exportCroppedPdf = async () => {
    if (!rawBytes) return;
    setBusy(true);
    setExportStatus("Applying vector CropBox in memory...");

    try {
      let autoMap: Record<number, NormBox> = {};
      if (scope === "auto-each") {
        autoMap = await autoDetectAllPages();
      }

      const pdf = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
      const pages = pdf.getPages();

      pages.forEach((p, idx) => {
        const pNum = idx + 1;
        if (scope === "current" && pNum !== pageIdx) return;
        if (scope === "odd" && pNum % 2 === 0) return;
        if (scope === "even" && pNum % 2 === 1) return;

        const targetCrop =
          scope === "auto-each" ? autoMap[pNum] || crop : scope === "current" ? cropMap[pNum] || crop : crop;

        const box = p.getCropBox() || p.getMediaBox();
        // PDF coordinates start bottom-left; rotate-safe conversion for standard 0/90/180/270 pages
        const rot = ((p.getRotation().angle % 360) + 360) % 360;
        let nx = box.x + targetCrop.x * box.width;
        let ny = box.y + (1 - (targetCrop.y + targetCrop.h)) * box.height;
        let nw = targetCrop.w * box.width;
        let nh = targetCrop.h * box.height;

        if (rot === 90) {
          nx = box.x + targetCrop.y * box.width;
          ny = box.y + targetCrop.x * box.height;
          nw = targetCrop.h * box.width;
          nh = targetCrop.w * box.height;
        } else if (rot === 180) {
          nx = box.x + (1 - (targetCrop.x + targetCrop.w)) * box.width;
          ny = box.y + targetCrop.y * box.height;
        } else if (rot === 270) {
          nx = box.x + (1 - (targetCrop.y + targetCrop.h)) * box.width;
          ny = box.y + (1 - (targetCrop.x + targetCrop.w)) * box.height;
          nw = targetCrop.h * box.width;
          nh = targetCrop.w * box.height;
        }

        nw = Math.max(18, nw);
        nh = Math.max(18, nh);
        p.setCropBox(nx, ny, nw, nh);
        p.setMediaBox(nx, ny, nw, nh);
        if (rot !== 0) p.setRotation(degrees(rot));
      });

      const outBytes = await pdf.save();
      downloadBlob(new Blob([new Uint8Array(outBytes)], { type: "application/pdf" }), `${fileName}-cropped.pdf`);
      setExportStatus(`Saved cropped PDF (${scope === "auto-each" ? "auto-trimmed each page" : scope}).`);
    } catch (err) {
      setExportStatus(err instanceof Error ? err.message : "Could not crop this PDF.");
    }
    setBusy(false);
  };

  const exportCurrentPageAs300DpiPng = async () => {
    if (!rawBytes) return;
    setBusy(true);
    setExportStatus("Rendering 300 DPI PNG cutout of selected region...");
    try {
      const pdfjs = await getPdfJs();
      const doc = await pdfjs.getDocument({ data: rawBytes.slice() }).promise;
      const page = await doc.getPage(pageIdx);
      const vp = page.getViewport({ scale: 300 / 72 });
      const full = document.createElement("canvas");
      full.width = Math.round(vp.width);
      full.height = Math.round(vp.height);
      const fctx = full.getContext("2d")!;
      fctx.fillStyle = "#ffffff";
      fctx.fillRect(0, 0, full.width, full.height);
      await page.render({ canvasContext: fctx, viewport: vp, canvas: full }).promise;

      const sx = Math.round(crop.x * full.width);
      const sy = Math.round(crop.y * full.height);
      const sw = Math.max(8, Math.round(crop.w * full.width));
      const sh = Math.max(8, Math.round(crop.h * full.height));
      const out = document.createElement("canvas");
      out.width = sw;
      out.height = sh;
      out.getContext("2d")!.drawImage(full, sx, sy, sw, sh, 0, 0, sw, sh);

      out.toBlob((blob) => {
        if (blob) downloadBlob(blob, `${fileName}-p${pageIdx}-crop-300dpi.png`);
      }, "image/png");
      setExportStatus(`Saved ${sw} × ${sh} px PNG cutout.`);
    } catch {
      setExportStatus("Failed to export high-DPI PNG.");
    }
    setBusy(false);
  };

  // Output physical dimensions in mm & inches (72 pt = 1 inch = 25.4 mm)
  const outPtW = Math.round(crop.w * pagePtSize.w);
  const outPtH = Math.round(crop.h * pagePtSize.h);
  const outInW = (outPtW / 72).toFixed(2);
  const outInH = (outPtH / 72).toFixed(2);
  const outMmW = Math.round((outPtW / 72) * 25.4);
  const outMmH = Math.round((outPtH / 72) * 25.4);

  const handles: Array<{ dir: HandleDir; cls: string }> = [
    { dir: "nw", cls: "-top-1.5 -left-1.5 cursor-nwse-resize" },
    { dir: "n", cls: "-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize" },
    { dir: "ne", cls: "-top-1.5 -right-1.5 cursor-nesw-resize" },
    { dir: "e", cls: "top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize" },
    { dir: "se", cls: "-bottom-1.5 -right-1.5 cursor-nwse-resize" },
    { dir: "s", cls: "-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize" },
    { dir: "sw", cls: "-bottom-1.5 -left-1.5 cursor-nesw-resize" },
    { dir: "w", cls: "top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize" },
  ];

  return (
    <div className="space-y-5">
      {!rawBytes ? (
        <ToolDropzone
          accept="application/pdf,.pdf"
          label="Drop a PDF to crop by mouse drag, auto-trim whitespace, or extract courier labels"
          hint="Auto-detects content bounds + Flipkart, Meesho, Amazon thermal presets — zero uploads"
          onFiles={handleFiles}
        />
      ) : (
        <>
          {/* Quick Automation & Seller Presets Strip */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-3">
            <button
              type="button"
              onClick={() => applyPreset("auto")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-xs font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Trim Whitespace
            </button>
            <button
              type="button"
              onClick={() => applyPreset("flipkart")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1b1a18] border border-[#d8d3ca] dark:border-[#2f2c27] hover:border-[#0f6b56] text-xs font-medium"
            >
              <Package className="w-3.5 h-3.5 text-[#0f6b56]" /> Flipkart Label
            </button>
            <button
              type="button"
              onClick={() => applyPreset("meesho")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1b1a18] border border-[#d8d3ca] dark:border-[#2f2c27] hover:border-[#0f6b56] text-xs font-medium"
            >
              <Package className="w-3.5 h-3.5 text-[#0f6b56]" /> Meesho 4×6
            </button>
            <button
              type="button"
              onClick={() => applyPreset("amazon")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1b1a18] border border-[#d8d3ca] dark:border-[#2f2c27] hover:border-[#0f6b56] text-xs font-medium"
            >
              <Package className="w-3.5 h-3.5 text-[#0f6b56]" /> Amazon Label
            </button>
            <button
              type="button"
              onClick={() => applyPreset("top-half")}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1b1a18] border border-[#d8d3ca] dark:border-[#2f2c27] hover:border-[#0f6b56] text-xs font-medium"
            >
              Top Half
            </button>
            <button
              type="button"
              onClick={() => applyPreset("bottom-half")}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1b1a18] border border-[#d8d3ca] dark:border-[#2f2c27] hover:border-[#0f6b56] text-xs font-medium"
            >
              Bottom Half
            </button>
            <button
              type="button"
              onClick={() => applyPreset("full")}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1b1a18] border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-medium text-[#6f6960]"
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Interactive Mouse-Drag PDF Stage */}
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#4a4640] dark:text-[#cfc9bf]">
                  <Crosshair className="w-3.5 h-3.5 text-[#0f6b56]" />
                  Drag anywhere on the page to draw a crop box, or drag the 8 corner/edge handles.
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pageIdx <= 1 || busy}
                    onClick={() => setPageIdx((p) => p - 1)}
                    className="px-2.5 py-1 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] disabled:opacity-40 inline-flex items-center gap-1 font-medium"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <span className="font-semibold text-[#171614] dark:text-[#f5f3ef]">
                    {pageIdx} / {numPages}
                  </span>
                  <button
                    type="button"
                    disabled={pageIdx >= numPages || busy}
                    onClick={() => setPageIdx((p) => p + 1)}
                    className="px-2.5 py-1 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] disabled:opacity-40 inline-flex items-center gap-1 font-medium"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="checkerboard-bg rounded-2xl p-4 sm:p-6 flex justify-center overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27]">
                {busy && !previewUrl ? (
                  <div className="py-24 flex items-center gap-2 text-sm text-[#0f6b56] font-semibold">
                    <Loader2 className="w-4 h-4 animate-spin" /> Rendering PDF page...
                  </div>
                ) : (
                  <div
                    ref={stageRef}
                    onPointerDown={(e) => startDrag("draw", e)}
                    className="relative inline-block shadow-md select-none touch-none cursor-crosshair bg-white"
                  >
                    <img
                      src={previewUrl}
                      alt={`PDF page ${pageIdx} crop canvas`}
                      draggable={false}
                      className="max-h-[540px] w-auto block pointer-events-none"
                    />

                    {/* Interactive Crop Selection Box */}
                    <div
                      onPointerDown={(e) => startDrag("move", e)}
                      style={{
                        left: `${crop.x * 100}%`,
                        top: `${crop.y * 100}%`,
                        width: `${crop.w * 100}%`,
                        height: `${crop.h * 100}%`,
                        boxShadow: "0 0 0 9999px rgba(23, 22, 20, 0.48)",
                      }}
                      className="absolute border-2 border-[#0f6b56] cursor-move"
                    >
                      {/* Corner dimension pill */}
                      <span className="absolute -top-6 left-0 px-1.5 py-0.5 rounded bg-[#171614] text-white text-[10px] font-mono font-semibold whitespace-nowrap pointer-events-none">
                        {outMmW} × {outMmH} mm ({outInW}×{outInH}&quot;)
                      </span>

                      {handles.map((h) => (
                        <span
                          key={h.dir}
                          onPointerDown={(e) => startDrag(h.dir, e)}
                          className={`absolute w-3.5 h-3.5 bg-white border-2 border-[#0f6b56] rounded-sm shadow-sm ${h.cls}`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Precision Controls Panel */}
            <div className="lg:col-span-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-5 space-y-5 text-xs">
              <div className="rounded-lg bg-white dark:bg-[#1b1a18] border border-[#e5e0d7] dark:border-[#2f2c27] p-3 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6f6960]">Selected Output Size</p>
                <p className="text-base font-bold text-[#171614] dark:text-[#f5f3ef]">
                  {outMmW} × {outMmH} mm
                </p>
                <p className="text-[11.5px] text-[#6f6960]">
                  {outInW} × {outInH} in · {outPtW} × {outPtH} pt
                </p>
              </div>

              <label className="block font-semibold text-[#171614] dark:text-[#f5f3ef]">
                Auto-Trim Breathing Padding: {padPct}%
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={0.5}
                  value={padPct}
                  onChange={(e) => setPadPct(Number(e.target.value))}
                  className="w-full accent-[#0f6b56] mt-1.5"
                />
              </label>

              {/* Exact Numeric Box Coordinates */}
              <div className="grid grid-cols-2 gap-2.5">
                <label className="font-medium text-[#57534e]">
                  Left (%)
                  <input
                    type="number"
                    min={0}
                    max={95}
                    value={Math.round(crop.x * 100)}
                    onChange={(e) => updateCurrentCrop({ ...crop, x: Number(e.target.value) / 100 })}
                    className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-semibold text-[#171614] dark:text-[#f5f3ef]"
                  />
                </label>
                <label className="font-medium text-[#57534e]">
                  Top (%)
                  <input
                    type="number"
                    min={0}
                    max={95}
                    value={Math.round(crop.y * 100)}
                    onChange={(e) => updateCurrentCrop({ ...crop, y: Number(e.target.value) / 100 })}
                    className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-semibold text-[#171614] dark:text-[#f5f3ef]"
                  />
                </label>
                <label className="font-medium text-[#57534e]">
                  Width (%)
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={Math.round(crop.w * 100)}
                    onChange={(e) => updateCurrentCrop({ ...crop, w: Number(e.target.value) / 100 })}
                    className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-semibold text-[#171614] dark:text-[#f5f3ef]"
                  />
                </label>
                <label className="font-medium text-[#57534e]">
                  Height (%)
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={Math.round(crop.h * 100)}
                    onChange={(e) => updateCurrentCrop({ ...crop, h: Number(e.target.value) / 100 })}
                    className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-semibold text-[#171614] dark:text-[#f5f3ef]"
                  />
                </label>
              </div>

              <div>
                <label className="block font-semibold text-[#171614] dark:text-[#f5f3ef] mb-1.5">
                  Apply Crop To
                </label>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value as typeof scope)}
                  className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 font-semibold text-[#171614] dark:text-[#f5f3ef]"
                >
                  <option value="all">Same box on All {numPages} Pages</option>
                  <option value="auto-each">Smart Auto-Trim Each Page Independently</option>
                  <option value="current">Current Page ({pageIdx}) Only</option>
                  <option value="odd">Odd Pages Only (1, 3, 5…)</option>
                  <option value="even">Even Pages Only (2, 4, 6…)</option>
                </select>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => autoDetectAllPages()}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#0f6b56] text-[#0f6b56] dark:text-[#34d399] font-semibold hover:bg-[#ebf4f1] dark:hover:bg-[#132922] disabled:opacity-50"
              >
                <Scan className="w-3.5 h-3.5" /> Scan All Pages Auto-Bounds
              </button>

              {exportStatus && (
                <p className="text-[11.5px] text-[#0f6b56] dark:text-[#34d399] font-medium bg-[#ebf4f1] dark:bg-[#132922] rounded-lg px-3 py-2">
                  {exportStatus}
                </p>
              )}

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={exportCroppedPdf}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] disabled:opacity-50 text-white text-sm font-semibold"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  Download Cropped PDF
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={exportCurrentPageAs300DpiPng}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] font-semibold"
                >
                  <FileImage className="w-3.5 h-3.5" /> Export Page {pageIdx} Crop as 300 DPI PNG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRawBytes(null);
                    setPreviewUrl("");
                    setExportStatus("");
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] font-semibold text-[#57534e]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Open Another PDF
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
