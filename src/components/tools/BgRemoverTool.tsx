"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Loader2, RotateCcw, Sparkles, Wand2 } from "lucide-react";
import { canvasToBlob, downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ToolDropzone } from "./ToolDropzone";

const SOLID_SWATCHES = [
  { id: "transparent", label: "Transparent" },
  { id: "#ffffff", label: "White" },
  { id: "#0f172a", label: "Charcoal" },
  { id: "#dbeafe", label: "Passport Blue" },
  { id: "#3b82f6", label: "Royal Blue" },
  { id: "#ef4444", label: "Studio Red" },
  { id: "#10b981", label: "Emerald" },
  { id: "#f59e0b", label: "Amber" },
  { id: "#8b5cf6", label: "Violet" },
];

const GRADIENT_SWATCHES = [
  { id: "grad-sunset", label: "Sunset", c1: "#ff6b6b", c2: "#ffd93d" },
  { id: "grad-ocean", label: "Ocean", c1: "#2563eb", c2: "#06b6d4" },
  { id: "grad-forest", label: "Forest", c1: "#059669", c2: "#84cc16" },
  { id: "grad-purple", label: "Violet", c1: "#7c3aed", c2: "#ec4899" },
  { id: "grad-midnight", label: "Midnight", c1: "#0f172a", c2: "#334155" },
];

export function BgRemoverTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState("");
  const [cutoutBlob, setCutoutBlob] = useState<Blob | null>(null);
  const [displayUrl, setDisplayUrl] = useState("");
  const [engine, setEngine] = useState<"ai" | "chroma">("ai");
  const [busy, setBusy] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [progress, setProgress] = useState(0);

  // Chroma studio options (for white-bg / logo quick mode)
  const [chromaMode, setChromaMode] = useState<"flood" | "global">("flood");
  const [tolerance, setTolerance] = useState(32);

  // Backdrop & Export options
  const [bgValue, setBgValue] = useState("transparent");
  const [customHex, setCustomHex] = useState("#6366f1");
  const [feather, setFeather] = useState(0);
  const [format, setFormat] = useState<"image/png" | "image/webp" | "image/jpeg">("image/png");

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

  const runRemoval = useCallback(
    async (file: File, activeEngine: "ai" | "chroma") => {
      setBusy(true);
      setCutoutBlob(null);
      setProgress(12);
      setStatusText(
        activeEngine === "ai"
          ? "Loading client-side AI neural segmentation model..."
          : "Removing uniform backdrop via flood-fill..."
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
            setStatusText("Neural runtime unavailable — applying smart canvas edge cutout...");
            result = await runChromaCutout(file);
          }
        } else {
          result = await runChromaCutout(file);
        }
        setProgress(100);
        setCutoutBlob(result);
        setStatusText("Cutout ready!");
      } finally {
        if (timer) clearInterval(timer);
        setBusy(false);
      }
    },
    [runChromaCutout]
  );

  const composeDisplay = useCallback(
    async (blob: Blob) => {
      const url = URL.createObjectURL(blob);
      const img = await new Promise<HTMLImageElement>((res) => {
        const i = new Image();
        i.onload = () => res(i);
        i.src = url;
      });
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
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
        tmp.width = c.width;
        tmp.height = c.height;
        const tctx = tmp.getContext("2d")!;
        tctx.drawImage(img, 0, 0);
        const id = tctx.getImageData(0, 0, c.width, c.height);
        const d = id.data;
        for (let i = 3; i < d.length; i += 4) {
          if (d[i] > 0 && d[i] < 255) d[i] = Math.max(0, d[i] - feather * 5);
        }
        tctx.putImageData(id, 0, 0);
        ctx.drawImage(tmp, 0, 0);
      } else {
        ctx.drawImage(img, 0, 0);
      }
      URL.revokeObjectURL(url);

      const finalBlob = await canvasToBlob(c, format, 0.94);
      setDisplayUrl(URL.createObjectURL(finalBlob));
      return finalBlob;
    },
    [bgValue, customHex, feather, format]
  );

  useEffect(() => {
    if (cutoutBlob && !busy) {
      composeDisplay(cutoutBlob);
    }
  }, [cutoutBlob, bgValue, customHex, feather, format, busy, composeDisplay]);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSourceFile(f);
    const loaded = await loadImageFromFile(f);
    setOrigUrl(loaded.objectUrl);
    setDisplayUrl("");
    setBgValue("transparent");
    await runRemoval(f, engine);
  };

  const handleDownload = async () => {
    if (!cutoutBlob || !sourceFile) return;
    const finalBlob = await composeDisplay(cutoutBlob);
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
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
            engine === "ai"
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          }`}
        >
          <Sparkles className="w-4 h-4" /> AI Neural Cutout (Portraits &amp; Objects)
        </button>
        <button
          type="button"
          onClick={() => {
            setEngine("chroma");
            if (sourceFile) runRemoval(sourceFile, "chroma");
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
            engine === "chroma"
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          }`}
        >
          <Wand2 className="w-4 h-4" /> Instant White/Solid BG Stripper (Logos)
        </button>
      </div>

      {!sourceFile ? (
        <ToolDropzone label="Drop a portrait, product photo, or logo to remove its background" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-3">
            {busy ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-12 text-center space-y-4">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto" />
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{statusText}</p>
                <div className="max-w-sm mx-auto h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-slate-500">Runs inside browser WebAssembly — zero images leave your device.</p>
              </div>
            ) : displayUrl && origUrl ? (
              <div className="space-y-2">
                <BeforeAfterSlider
                  beforeUrl={origUrl}
                  afterUrl={displayUrl}
                  beforeLabel="Original"
                  afterLabel="Cutout"
                  checkerboard={bgValue === "transparent"}
                />
                <p className="text-xs text-slate-500 text-center">Drag the center handle left or right to compare edges.</p>
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            {engine === "chroma" && (
              <div className="space-y-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex gap-2">
                  <button type="button" onClick={() => setChromaMode("flood")} className={`flex-1 py-1.5 rounded-lg font-semibold ${chromaMode === "flood" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
                    Edge Flood
                  </button>
                  <button type="button" onClick={() => setChromaMode("global")} className={`flex-1 py-1.5 rounded-lg font-semibold ${chromaMode === "global" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
                    Global Color
                  </button>
                </div>
                <label className="block font-semibold">
                  Tolerance: {tolerance}
                  <input type="range" min={8} max={85} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
                </label>
                <button type="button" onClick={() => runRemoval(sourceFile, "chroma")} className="w-full py-1.5 rounded-lg bg-slate-800 text-white font-semibold">
                  Re-Run Chroma Cutout
                </button>
              </div>
            )}

            <div>
              <p className="font-bold mb-2">Solid Backdrops</p>
              <div className="flex flex-wrap gap-2">
                {SOLID_SWATCHES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    title={s.label}
                    onClick={() => setBgValue(s.id)}
                    className={`w-7 h-7 rounded-lg border-2 transition-transform ${
                      bgValue === s.id ? "border-blue-600 scale-110" : "border-slate-300 dark:border-slate-700"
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
              <p className="font-bold mb-2">Studio Gradients</p>
              <div className="grid grid-cols-5 gap-2">
                {GRADIENT_SWATCHES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    title={g.label}
                    onClick={() => setBgValue(g.id)}
                    className={`h-7 rounded-lg border-2 ${bgValue === g.id ? "border-blue-600 scale-105" : "border-transparent"}`}
                    style={{ background: `linear-gradient(135deg, ${g.c1}, ${g.c2})` }}
                  />
                ))}
              </div>
            </div>

            <label className="block font-semibold">
              Edge Smoothness / Feather: {feather}
              <input type="range" min={0} max={16} value={feather} onChange={(e) => setFeather(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>

            <div>
              <label className="block font-semibold mb-1">Download Format</label>
              <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                <option value="image/png">PNG (Transparent / Lossless)</option>
                <option value="image/webp">WebP (Compact + Transparent)</option>
                <option value="image/jpeg">JPG (Solid Backdrop)</option>
              </select>
            </div>

            <button type="button" disabled={busy || !cutoutBlob} onClick={handleDownload} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold">
              <Download className="w-4 h-4" /> Download Result
            </button>

            <button
              type="button"
              onClick={() => {
                setSourceFile(null);
                setCutoutBlob(null);
                setDisplayUrl("");
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Try Another Photo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
