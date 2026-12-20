"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, Eraser, Eye, FileCode2, RotateCcw } from "lucide-react";
import {
  canvasToBlob,
  compressCanvasToTargetKb,
  downloadBlob,
  formatBytes,
  loadImageFromFile,
  stripExtension,
} from "@/lib/canvasHelpers";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ToolDropzone } from "./ToolDropzone";

function buildAdaptiveGrayscaleMap(px: Uint8ClampedArray, w: number, h: number, radius: number): Float32Array {
  // Fast integral image for true local shadow equalization (handles uneven yellow room light!)
  const stride = w + 1;
  const sat = new Float64Array(stride * (h + 1));
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      rowSum += lum;
      sat[(y + 1) * stride + (x + 1)] = sat[y * stride + (x + 1)] + rowSum;
    }
  }
  const bg = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h - 1, y + radius);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);
      const count = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum =
        sat[(y1 + 1) * stride + (x1 + 1)] -
        sat[y0 * stride + (x1 + 1)] -
        sat[(y1 + 1) * stride + x0] +
        sat[y0 * stride + x0];
      bg[y * w + x] = sum / count;
    }
  }
  return bg;
}

function canvasToVectorSvg(c: HTMLCanvasElement, fillHex: string): string {
  const w = c.width;
  const h = c.height;
  const ctx = c.getContext("2d")!;
  const data = ctx.getImageData(0, 0, w, h).data;
  // Compact run-length path encoding so SVG is crisp vector, NOT an embedded raster bitmap
  const parts: string[] = [];
  for (let y = 0; y < h; y++) {
    let runStart = -1;
    for (let x = 0; x <= w; x++) {
      const opaque = x < w && data[(y * w + x) * 4 + 3] > 90;
      if (opaque && runStart === -1) {
        runStart = x;
      } else if (!opaque && runStart !== -1) {
        parts.push(`M${runStart},${y}h${x - runStart}v1h-${x - runStart}z`);
        runStart = -1;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path fill="${fillHex}" d="${parts.join("")}"/></svg>`;
}

export function SignatureCleanerTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [srcUrl, setSrcUrl] = useState("");
  const [afterUrl, setAfterUrl] = useState("");
  const [fileName, setFileName] = useState("signature");
  const [algo, setAlgo] = useState<"adaptive" | "global">("adaptive");
  const [cutoff, setCutoff] = useState(185);
  const [shadowSens, setShadowSens] = useState(22);
  const [inkMode, setInkMode] = useState<"black" | "blue" | "original">("black");
  const [angleDeg, setAngleDeg] = useState(0);
  const [autoTrim, setAutoTrim] = useState(true);
  const [outMode, setOutMode] = useState<"transparent-png" | "white-jpg">("transparent-png");
  const [targetKb, setTargetKb] = useState(18);
  const [viewMode, setViewMode] = useState<"compare" | "erase">("compare");
  const [brushSize, setBrushSize] = useState(26);
  const [liveSizeText, setLiveSizeText] = useState("");

  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const eraseCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setSrcUrl(loaded.objectUrl);
    setFileName(stripExtension(f.name));
    setAngleDeg(0);
    maskCanvasRef.current = null;
  };

  const buildCleanedCanvas = useCallback(
    (skipTrimForCompare = false): HTMLCanvasElement => {
      if (!imgEl) return document.createElement("canvas");
      const maxDim = Math.min(1800, Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
      const scale = maxDim / Math.max(1, Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
      const w = Math.max(2, Math.round(imgEl.naturalWidth * scale));
      const h = Math.max(2, Math.round(imgEl.naturalHeight * scale));

      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      if (angleDeg !== 0) {
        ctx.translate(w / 2, h / 2);
        ctx.rotate((angleDeg * Math.PI) / 180);
        ctx.drawImage(imgEl, -w / 2, -h / 2, w, h);
      } else {
        ctx.drawImage(imgEl, 0, 0, w, h);
      }
      ctx.restore();

      const imgData = ctx.getImageData(0, 0, w, h);
      const px = imgData.data;

      const localBg = algo === "adaptive" ? buildAdaptiveGrayscaleMap(px, w, h, Math.max(14, Math.round(Math.min(w, h) * 0.045))) : null;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = y * w + x;
          const i = idx * 4;
          const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          let isPaper = false;
          let strength = 1;

          if (localBg) {
            const diff = localBg[idx] - lum;
            if (diff < shadowSens) {
              isPaper = true;
            } else {
              strength = Math.min(1, (diff - shadowSens) / 28);
            }
          } else {
            if (lum >= cutoff) {
              isPaper = true;
            } else {
              strength = Math.min(1, (cutoff - lum) / 48);
            }
          }

          if (isPaper) {
            px[i + 3] = 0;
          } else {
            px[i + 3] = Math.round(strength * 255);
            if (inkMode === "black") {
              px[i] = 17;
              px[i + 1] = 17;
              px[i + 2] = 17;
            } else if (inkMode === "blue") {
              px[i] = 24;
              px[i + 1] = 68;
              px[i + 2] = 176;
            }
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);

      // Apply manual user eraser brush strokes stored in maskCanvasRef
      if (maskCanvasRef.current) {
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.drawImage(maskCanvasRef.current, 0, 0, w, h);
        ctx.restore();
      }

      // Compute tight ink bounds after manual erasures
      const finalData = ctx.getImageData(0, 0, w, h).data;
      let minX = w, minY = h, maxX = 0, maxY = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (finalData[(y * w + x) * 4 + 3] > 60) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      let resultCanvas = c;
      if (!skipTrimForCompare && autoTrim && maxX > minX && maxY > minY) {
        const pad = 14;
        const sx = Math.max(0, minX - pad);
        const sy = Math.max(0, minY - pad);
        const sw = Math.min(w - sx, maxX - minX + pad * 2);
        const sh = Math.min(h - sy, maxY - minY + pad * 2);
        const trimmed = document.createElement("canvas");
        trimmed.width = sw;
        trimmed.height = sh;
        trimmed.getContext("2d")!.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
        resultCanvas = trimmed;
      }

      if (outMode === "white-jpg") {
        const flat = document.createElement("canvas");
        flat.width = resultCanvas.width;
        flat.height = resultCanvas.height;
        const fctx = flat.getContext("2d")!;
        fctx.fillStyle = "#ffffff";
        fctx.fillRect(0, 0, flat.width, flat.height);
        fctx.drawImage(resultCanvas, 0, 0);
        return flat;
      }

      return resultCanvas;
    },
    [imgEl, algo, cutoff, shadowSens, inkMode, angleDeg, autoTrim, outMode]
  );

  const refreshPreview = useCallback(() => {
    if (!imgEl) return;
    const c = buildCleanedCanvas(true);
    setAfterUrl(c.toDataURL("image/png"));
    if (eraseCanvasRef.current) {
      eraseCanvasRef.current.width = c.width;
      eraseCanvasRef.current.height = c.height;
      eraseCanvasRef.current.getContext("2d")!.drawImage(c, 0, 0);
    }
    const finalOut = buildCleanedCanvas(false);
    finalOut.toBlob(
      (b) => {
        if (b) setLiveSizeText(formatBytes(b.size));
      },
      outMode === "transparent-png" ? "image/png" : "image/jpeg",
      0.92
    );
  }, [imgEl, buildCleanedCanvas, outMode]);

  useEffect(() => {
    refreshPreview();
  }, [refreshPreview, viewMode]);

  const paintEraseAt = (clientX: number, clientY: number) => {
    const cv = eraseCanvasRef.current;
    if (!cv || !imgEl) return;
    const rect = cv.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * cv.width;
    const y = ((clientY - rect.top) / rect.height) * cv.height;

    if (!maskCanvasRef.current) {
      maskCanvasRef.current = document.createElement("canvas");
      maskCanvasRef.current.width = cv.width;
      maskCanvasRef.current.height = cv.height;
    }
    const mctx = maskCanvasRef.current.getContext("2d")!;
    mctx.fillStyle = "#000000";
    mctx.beginPath();
    mctx.arc(x, y, brushSize, 0, Math.PI * 2);
    mctx.fill();

    const pctx = cv.getContext("2d")!;
    pctx.save();
    if (outMode === "transparent-png") {
      pctx.globalCompositeOperation = "destination-out";
      pctx.beginPath();
      pctx.arc(x, y, brushSize, 0, Math.PI * 2);
      pctx.fill();
    } else {
      pctx.fillStyle = "#ffffff";
      pctx.beginPath();
      pctx.arc(x, y, brushSize, 0, Math.PI * 2);
      pctx.fill();
    }
    pctx.restore();
  };

  const handleDownload = async () => {
    const c = buildCleanedCanvas(false);
    if (outMode === "transparent-png") {
      const blob = await canvasToBlob(c, "image/png", 1);
      downloadBlob(blob, `${fileName}-transparent.png`);
    } else {
      const { blob } = await compressCanvasToTargetKb(c, "image/jpeg", targetKb, true, "#ffffff");
      downloadBlob(blob, `${fileName}-exam.jpg`);
    }
  };

  const handleDownloadSvg = () => {
    const c = buildCleanedCanvas(false);
    const fillHex = inkMode === "blue" ? "#1844b0" : "#111111";
    const svg = canvasToVectorSvg(c, fillHex);
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${fileName}-vector.svg`);
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone
          label="Drop a smartphone photo of your signature on white paper"
          hint="Adaptive shadow equalization + manual eraser brush + vector SVG export"
          onFiles={handleFiles}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("compare")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold ${
                    viewMode === "compare" ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110]" : "text-[#57534e]"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Before / After
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("erase")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold ${
                    viewMode === "erase" ? "bg-[#0f6b56] text-white" : "text-[#57534e]"
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" /> Brush Eraser (Clean Specks)
                </button>
              </div>

              {viewMode === "erase" && (
                <div className="flex items-center gap-3 text-xs">
                  <label className="font-medium text-[#57534e]">
                    Brush: {brushSize}px
                    <input
                      type="range"
                      min={6}
                      max={70}
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="ml-2 w-24 accent-[#0f6b56]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      maskCanvasRef.current = null;
                      refreshPreview();
                    }}
                    className="underline text-[#0f6b56] font-semibold"
                  >
                    Reset erasures
                  </button>
                </div>
              )}
            </div>

            {viewMode === "compare" && srcUrl && afterUrl ? (
              <BeforeAfterSlider
                beforeUrl={srcUrl}
                afterUrl={afterUrl}
                beforeLabel="Original Photo"
                afterLabel="Cleaned Ink"
                checkerboard={outMode === "transparent-png"}
              />
            ) : (
              <div className="checkerboard-bg rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] p-4 flex justify-center">
                <canvas
                  ref={eraseCanvasRef}
                  onPointerDown={(e) => {
                    drawingRef.current = true;
                    paintEraseAt(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (drawingRef.current) paintEraseAt(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => {
                    drawingRef.current = false;
                  }}
                  onPointerLeave={() => {
                    drawingRef.current = false;
                  }}
                  className="max-w-full max-h-[440px] cursor-crosshair rounded touch-none bg-transparent"
                />
              </div>
            )}

            {liveSizeText && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0f6b56] dark:text-[#34d399]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Estimated output size: <strong>{liveSizeText}</strong>{" "}
                {outMode === "white-jpg" ? `(will cap cleanly below ${targetKb} KB on export)` : "(alpha transparent PNG)"}
              </p>
            )}
          </div>

          <div className="lg:col-span-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-5 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-white dark:bg-[#1b1a18] p-1 border border-[#e5e0d7] dark:border-[#2f2c27]">
              <button
                type="button"
                onClick={() => setAlgo("adaptive")}
                className={`py-1.5 rounded-md font-semibold ${
                  algo === "adaptive" ? "bg-[#0f6b56] text-white" : "text-[#57534e]"
                }`}
              >
                Auto Shadow
              </button>
              <button
                type="button"
                onClick={() => setAlgo("global")}
                className={`py-1.5 rounded-md font-semibold ${
                  algo === "global" ? "bg-[#0f6b56] text-white" : "text-[#57534e]"
                }`}
              >
                Simple Cutoff
              </button>
            </div>

            {algo === "adaptive" ? (
              <label className="block font-semibold text-[#171614] dark:text-[#f5f3ef]">
                Ink Sensitivity: {shadowSens}
                <input
                  type="range"
                  min={6}
                  max={55}
                  value={shadowSens}
                  onChange={(e) => setShadowSens(Number(e.target.value))}
                  className="w-full accent-[#0f6b56] mt-1"
                />
                <span className="text-[11px] font-normal text-[#6f6960] block mt-0.5">
                  Equalizes uneven room light &amp; dark paper corners automatically.
                </span>
              </label>
            ) : (
              <label className="block font-semibold text-[#171614] dark:text-[#f5f3ef]">
                Paper Threshold: {cutoff}
                <input
                  type="range"
                  min={90}
                  max={245}
                  value={cutoff}
                  onChange={(e) => setCutoff(Number(e.target.value))}
                  className="w-full accent-[#0f6b56] mt-1"
                />
              </label>
            )}

            <label className="block font-semibold text-[#171614] dark:text-[#f5f3ef]">
              Deskew Rotate: {angleDeg > 0 ? `+${angleDeg}°` : `${angleDeg}°`}
              <input
                type="range"
                min={-15}
                max={15}
                step={0.5}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full accent-[#0f6b56] mt-1"
              />
            </label>

            <div>
              <label className="block font-semibold mb-1">Ink Color</label>
              <select
                value={inkMode}
                onChange={(e) => setInkMode(e.target.value as typeof inkMode)}
                className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 font-semibold"
              >
                <option value="black">Pure Black Ink</option>
                <option value="blue">Royal Blue Gel Ink</option>
                <option value="original">Keep Original Ink</option>
              </select>
            </div>

            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={autoTrim}
                onChange={(e) => setAutoTrim(e.target.checked)}
                className="accent-[#0f6b56]"
              />
              Auto-crop blank margins around ink
            </label>

            <div>
              <label className="block font-semibold mb-1">Output Format</label>
              <select
                value={outMode}
                onChange={(e) => setOutMode(e.target.value as typeof outMode)}
                className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 font-semibold"
              >
                <option value="transparent-png">Transparent PNG (PDFs &amp; Docs)</option>
                <option value="white-jpg">White-BG Exam JPEG (&lt;20 KB)</option>
              </select>
            </div>

            {outMode === "white-jpg" && (
              <label className="block font-semibold">
                Max File Size (KB):
                <input
                  type="number"
                  min={5}
                  max={100}
                  value={targetKb}
                  onChange={(e) => setTargetKb(Math.max(5, Number(e.target.value)))}
                  className="ml-2 w-20 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2 py-1 font-bold"
                />
              </label>
            )}

            <button
              type="button"
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Download {outMode === "transparent-png" ? "PNG" : "Exam JPG"}
            </button>

            <button
              type="button"
              onClick={handleDownloadSvg}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] font-semibold"
            >
              <FileCode2 className="w-3.5 h-3.5" /> Export True Vector SVG
            </button>

            <button
              type="button"
              onClick={() => {
                setImgEl(null);
                maskCanvasRef.current = null;
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] font-semibold text-[#57534e]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> New Signature
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
