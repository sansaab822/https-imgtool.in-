"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eraser, Eye, Loader2, Paintbrush, RotateCcw, Sparkles, Wand2 } from "lucide-react";
import { canvasToBlob, downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ToolDropzone } from "./ToolDropzone";

const SOLID_SWATCHES = [
  { id: "transparent", label: "Transparent" },
  { id: "#ffffff", label: "White" },
  { id: "#171614", label: "Charcoal" },
  { id: "#dbeafe", label: "Passport Blue" },
  { id: "#0f6b56", label: "Studio Pine" },
  { id: "#ef4444", label: "Studio Red" },
  { id: "#f59e0b", label: "Amber" },
  { id: "#f3f0ea", label: "Warm Paper" },
];

const GRADIENT_SWATCHES = [
  { id: "grad-stone", label: "Stone", c1: "#e7e5e4", c2: "#fafaf9" },
  { id: "grad-pine", label: "Forest", c1: "#0f6b56", c2: "#6ee7b7" },
  { id: "grad-ocean", label: "Ocean", c1: "#1d4ed8", c2: "#38bdf8" },
  { id: "grad-sunset", label: "Warm", c1: "#ea580c", c2: "#fde047" },
  { id: "grad-night", label: "Night", c1: "#171614", c2: "#44403c" },
];

function trimTransparentBounds(src: HTMLCanvasElement, pad = 10): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const data = src.getContext("2d")!.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return src;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(w - sx, maxX - minX + pad * 2);
  const sh = Math.min(h - sy, maxY - minY + pad * 2);
  const out = document.createElement("canvas");
  out.width = sw;
  out.height = sh;
  out.getContext("2d")!.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);
  return out;
}

export function BgRemoverTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState("");
  const [cutoutBlob, setCutoutBlob] = useState<Blob | null>(null);
  const [displayUrl, setDisplayUrl] = useState("");
  const [engine, setEngine] = useState<"ai" | "chroma">("ai");
  const [busy, setBusy] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [progress, setProgress] = useState(0);

  const [chromaMode, setChromaMode] = useState<"flood" | "global">("flood");
  const [tolerance, setTolerance] = useState(32);

  const [bgValue, setBgValue] = useState("transparent");
  const [customHex, setCustomHex] = useState("#0f6b56");
  const [feather, setFeather] = useState(0);
  const [autoTrimSubject, setAutoTrimSubject] = useState(false);
  const [format, setFormat] = useState<"image/png" | "image/webp" | "image/jpeg">("image/png");

  // Interactive Erase / Restore brush state
  const [viewMode, setViewMode] = useState<"compare" | "erase" | "restore">("compare");
  const [brushSize, setBrushSize] = useState(28);
  const brushCanvasRef = useRef<HTMLCanvasElement>(null);
  const origImgRef = useRef<HTMLImageElement | null>(null);
  const cutoutCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const paintingRef = useRef(false);

  const runChromaCutout = useCallback(
    async (file: File): Promise<Blob> => {
      const loaded = await loadImageFromFile(file);
      const w = loaded.width;
      const h = loaded.height;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(loaded.img, 0, 0);
      URL.revokeObjectURL(loaded.objectUrl);

      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const tr = d[0], tg = d[1], tb = d[2];
      const maxDist = tolerance * 2.2;
      const distAt = (idx: number) => Math.hypot(d[idx] - tr, d[idx + 1] - tg, d[idx + 2] - tb);

      if (chromaMode === "global") {
        for (let i = 0; i < d.length; i += 4) {
          const dist = distAt(i);
          if (dist <= maxDist) d[i + 3] = 0;
          else if (dist <= maxDist + 16) d[i + 3] = Math.round(d[i + 3] * ((dist - maxDist) / 16));
        }
      } else {
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0, tail = 0;
        const push = (x: number, y: number) => {
          if (x < 0 || y < 0 || x >= w || y >= h) return;
          const pos = y * w + x;
          if (visited[pos]) return;
          visited[pos] = 1;
          queue[tail++] = pos;
        };
        for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
        for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
        while (head < tail) {
          const pos = queue[head++];
          const idx = pos * 4;
          const dist = distAt(idx);
          if (dist <= maxDist) {
            d[idx + 3] = 0;
            const x = pos % w;
            const y = (pos - x) / w;
            push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
          } else if (dist <= maxDist + 16) {
            d[idx + 3] = Math.round(d[idx + 3] * ((dist - maxDist) / 16));
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
      return canvasToBlob(c, "image/png", 1);
    },
    [chromaMode, tolerance]
  );

  const hydrateCutoutCanvas = useCallback(async (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const img = await new Promise<HTMLImageElement>((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.src = url;
    });
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    c.getContext("2d")!.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    cutoutCanvasRef.current = c;
  }, []);

  const runRemoval = useCallback(
    async (file: File, activeEngine: "ai" | "chroma") => {
      setBusy(true);
      setCutoutBlob(null);
      setProgress(15);
      setStatusText(
        activeEngine === "ai"
          ? "Loading client-side segmentation model..."
          : "Removing uniform background via flood-fill..."
      );

      const timer =
        activeEngine === "ai"
          ? setInterval(() => {
              setProgress((p) => (p < 88 ? p + 7 : p));
            }, 1400)
          : null;

      try {
        let result: Blob;
        if (activeEngine === "ai") {
          try {
            const mod = await import("@imgly/background-removal");
            setStatusText("Segmenting subject edges locally in browser RAM...");
            result = await mod.removeBackground(file, {
              model: "isnet_fp16",
              output: { format: "image/png", quality: 0.92 },
            });
          } catch {
            setStatusText("Neural runtime unavailable — applying fast edge-flood fallback...");
            result = await runChromaCutout(file);
          }
        } else {
          result = await runChromaCutout(file);
        }
        await hydrateCutoutCanvas(result);
        setProgress(100);
        setCutoutBlob(result);
        setStatusText("Cutout ready!");
      } finally {
        if (timer) clearInterval(timer);
        setBusy(false);
      }
    },
    [hydrateCutoutCanvas, runChromaCutout]
  );

  const composeDisplay = useCallback(
    async (skipTrim = false) => {
      const src = cutoutCanvasRef.current;
      if (!src) return null;

      const working = !skipTrim && autoTrimSubject ? trimTransparentBounds(src, 12) : src;
      const c = document.createElement("canvas");
      c.width = working.width;
      c.height = working.height;
      const ctx = c.getContext("2d")!;

      if (bgValue !== "transparent") {
        const grad = GRADIENT_SWATCHES.find((g) => g.id === bgValue);
        if (grad) {
          const g = ctx.createLinearGradient(0, 0, c.width, c.height);
          g.addColorStop(0, grad.c1);
          g.addColorStop(1, grad.c2);
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = bgValue === "custom" ? customHex : bgValue;
        }
        ctx.fillRect(0, 0, c.width, c.height);
      } else if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
      }

      if (feather > 0) {
        const tmp = document.createElement("canvas");
        tmp.width = working.width;
        tmp.height = working.height;
        const tctx = tmp.getContext("2d")!;
        tctx.drawImage(working, 0, 0);
        const id = tctx.getImageData(0, 0, tmp.width, tmp.height);
        const d = id.data;
        for (let i = 3; i < d.length; i += 4) {
          if (d[i] > 0 && d[i] < 255) d[i] = Math.max(0, d[i] - feather * 5);
        }
        tctx.putImageData(id, 0, 0);
        ctx.drawImage(tmp, 0, 0);
      } else {
        ctx.drawImage(working, 0, 0);
      }

      const finalBlob = await canvasToBlob(c, format, 0.94);
      setDisplayUrl(URL.createObjectURL(finalBlob));
      return finalBlob;
    },
    [autoTrimSubject, bgValue, customHex, feather, format]
  );

  useEffect(() => {
    if (cutoutBlob && !busy) {
      composeDisplay(true);
      if (brushCanvasRef.current && cutoutCanvasRef.current) {
        const b = brushCanvasRef.current;
        b.width = cutoutCanvasRef.current.width;
        b.height = cutoutCanvasRef.current.height;
        b.getContext("2d")!.drawImage(cutoutCanvasRef.current, 0, 0);
      }
    }
  }, [cutoutBlob, bgValue, customHex, feather, format, busy, viewMode, composeDisplay]);

  const paintBrushAt = (clientX: number, clientY: number) => {
    const viewCv = brushCanvasRef.current;
    const dataCv = cutoutCanvasRef.current;
    if (!viewCv || !dataCv) return;
    const rect = viewCv.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * dataCv.width;
    const y = ((clientY - rect.top) / rect.height) * dataCv.height;

    const dctx = dataCv.getContext("2d")!;
    if (viewMode === "erase") {
      dctx.save();
      dctx.globalCompositeOperation = "destination-out";
      dctx.beginPath();
      dctx.arc(x, y, brushSize, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    } else if (viewMode === "restore" && origImgRef.current) {
      dctx.save();
      dctx.beginPath();
      dctx.arc(x, y, brushSize, 0, Math.PI * 2);
      dctx.clip();
      dctx.drawImage(origImgRef.current, 0, 0, dataCv.width, dataCv.height);
      dctx.restore();
    }

    const vctx = viewCv.getContext("2d")!;
    vctx.clearRect(0, 0, viewCv.width, viewCv.height);
    vctx.drawImage(dataCv, 0, 0);
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSourceFile(f);
    const loaded = await loadImageFromFile(f);
    origImgRef.current = loaded.img;
    setOrigUrl(loaded.objectUrl);
    setDisplayUrl("");
    setBgValue("transparent");
    setViewMode("compare");
    await runRemoval(f, engine);
  };

  const handleDownload = async () => {
    if (!cutoutCanvasRef.current || !sourceFile) return;
    const finalBlob = await composeDisplay(false);
    if (!finalBlob) return;
    const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
    downloadBlob(finalBlob, `${stripExtension(sourceFile.name)}-no-bg.${ext}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setEngine("ai");
            if (sourceFile) runRemoval(sourceFile, "ai");
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
            engine === "ai"
              ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] border-[#171614]"
              : "bg-[#faf9f7] dark:bg-[#161513] border-[#e5e0d7] dark:border-[#2f2c27]"
          }`}
        >
          <Sparkles className="w-4 h-4" /> AI Neural Cutout (Portraits &amp; Products)
        </button>
        <button
          type="button"
          onClick={() => {
            setEngine("chroma");
            if (sourceFile) runRemoval(sourceFile, "chroma");
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
            engine === "chroma"
              ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] border-[#171614]"
              : "bg-[#faf9f7] dark:bg-[#161513] border-[#e5e0d7] dark:border-[#2f2c27]"
          }`}
        >
          <Wand2 className="w-4 h-4" /> Instant Solid BG Stripper (Logos)
        </button>
      </div>

      {!sourceFile ? (
        <ToolDropzone
          label="Drop a portrait, product photo, or logo to remove its background"
          hint="Includes manual Erase / Restore touch-up brush + tight subject auto-crop"
          onFiles={handleFiles}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            {!busy && cutoutBlob && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setViewMode("compare")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md ${
                      viewMode === "compare" ? "bg-[#171614] text-white" : "text-[#57534e]"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" /> Compare
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("erase")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md ${
                      viewMode === "erase" ? "bg-[#0f6b56] text-white" : "text-[#57534e]"
                    }`}
                  >
                    <Eraser className="w-3.5 h-3.5" /> Erase Brush
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("restore")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md ${
                      viewMode === "restore" ? "bg-[#0f6b56] text-white" : "text-[#57534e]"
                    }`}
                  >
                    <Paintbrush className="w-3.5 h-3.5" /> Restore Brush
                  </button>
                </div>

                {viewMode !== "compare" && (
                  <label className="text-xs font-medium text-[#57534e] flex items-center gap-2">
                    Brush: {brushSize}px
                    <input
                      type="range"
                      min={6}
                      max={80}
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="w-24 accent-[#0f6b56]"
                    />
                  </label>
                )}
              </div>
            )}

            {busy ? (
              <div className="rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-12 text-center space-y-4">
                <Loader2 className="w-9 h-9 animate-spin text-[#0f6b56] mx-auto" />
                <p className="text-sm font-semibold">{statusText}</p>
                <div className="max-w-sm mx-auto h-2 rounded-full bg-[#e5e0d7] dark:bg-[#2f2c27] overflow-hidden">
                  <div className="h-full bg-[#0f6b56] transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-[#6f6960]">Runs inside browser WebAssembly — your photo never leaves your device.</p>
              </div>
            ) : viewMode !== "compare" ? (
              <div className="checkerboard-bg rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] p-4 flex justify-center">
                <canvas
                  ref={brushCanvasRef}
                  onPointerDown={(e) => {
                    paintingRef.current = true;
                    paintBrushAt(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (paintingRef.current) paintBrushAt(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => {
                    paintingRef.current = false;
                  }}
                  onPointerLeave={() => {
                    paintingRef.current = false;
                  }}
                  className="max-w-full max-h-[480px] cursor-crosshair rounded touch-none"
                />
              </div>
            ) : displayUrl && origUrl ? (
              <BeforeAfterSlider
                beforeUrl={origUrl}
                afterUrl={displayUrl}
                beforeLabel="Original"
                afterLabel="Cutout"
                checkerboard={bgValue === "transparent"}
              />
            ) : null}
          </div>

          <div className="lg:col-span-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-5 space-y-4 text-xs">
            {engine === "chroma" && (
              <div className="space-y-3 pb-3 border-b border-[#e5e0d7] dark:border-[#2f2c27]">
                <div className="flex gap-2">
                  <button type="button" onClick={() => setChromaMode("flood")} className={`flex-1 py-1.5 rounded-lg font-semibold ${chromaMode === "flood" ? "bg-[#0f6b56] text-white" : "bg-white dark:bg-[#1b1a18] border border-[#d8d3ca]"}`}>
                    Edge Flood
                  </button>
                  <button type="button" onClick={() => setChromaMode("global")} className={`flex-1 py-1.5 rounded-lg font-semibold ${chromaMode === "global" ? "bg-[#0f6b56] text-white" : "bg-white dark:bg-[#1b1a18] border border-[#d8d3ca]"}`}>
                    Global Color
                  </button>
                </div>
                <label className="block font-semibold">
                  Tolerance: {tolerance}
                  <input type="range" min={8} max={85} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-[#0f6b56] mt-1" />
                </label>
                <button type="button" onClick={() => runRemoval(sourceFile, "chroma")} className="w-full py-1.5 rounded-lg bg-[#171614] text-white font-semibold">
                  Re-Run Stripper
                </button>
              </div>
            )}

            <div>
              <p className="font-semibold mb-2">Solid Backdrops</p>
              <div className="flex flex-wrap gap-2">
                {SOLID_SWATCHES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    title={s.label}
                    onClick={() => setBgValue(s.id)}
                    className={`w-7 h-7 rounded-lg border-2 ${
                      bgValue === s.id ? "border-[#0f6b56] scale-110" : "border-[#d8d3ca]"
                    } ${s.id === "transparent" ? "checkerboard-bg" : ""}`}
                    style={s.id !== "transparent" ? { backgroundColor: s.id } : undefined}
                  />
                ))}
                <input
                  type="color"
                  title="Custom hex color"
                  value={customHex}
                  onChange={(e) => {
                    setCustomHex(e.target.value);
                    setBgValue("custom");
                  }}
                  className="w-7 h-7 rounded cursor-pointer"
                />
              </div>
            </div>

            <div>
              <p className="font-semibold mb-2">Studio Gradients</p>
              <div className="grid grid-cols-5 gap-2">
                {GRADIENT_SWATCHES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    title={g.label}
                    onClick={() => setBgValue(g.id)}
                    className={`h-7 rounded-lg border-2 ${bgValue === g.id ? "border-[#0f6b56] scale-105" : "border-transparent"}`}
                    style={{ background: `linear-gradient(135deg, ${g.c1}, ${g.c2})` }}
                  />
                ))}
              </div>
            </div>

            <label className="block font-semibold">
              Edge Feather: {feather}
              <input type="range" min={0} max={16} value={feather} onChange={(e) => setFeather(Number(e.target.value))} className="w-full accent-[#0f6b56] mt-1" />
            </label>

            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={autoTrimSubject}
                onChange={(e) => setAutoTrimSubject(e.target.checked)}
                className="accent-[#0f6b56]"
              />
              Auto-crop empty margin around subject (for listings)
            </label>

            <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 font-semibold">
              <option value="image/png">PNG (Transparent / Lossless)</option>
              <option value="image/webp">WebP (Compact + Transparent)</option>
              <option value="image/jpeg">JPG (Solid Backdrop)</option>
            </select>

            <button type="button" disabled={busy || !cutoutBlob} onClick={handleDownload} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] disabled:opacity-50 text-white text-sm font-semibold">
              <Download className="w-4 h-4" /> Download Cutout
            </button>

            <button
              type="button"
              onClick={() => {
                setSourceFile(null);
                setCutoutBlob(null);
                setDisplayUrl("");
                cutoutCanvasRef.current = null;
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] font-semibold text-[#57534e]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> New Photo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
