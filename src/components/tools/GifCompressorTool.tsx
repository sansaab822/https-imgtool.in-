"use client";

import { useEffect, useState } from "react";
import { Download, Loader2, RotateCcw } from "lucide-react";
import { decompressFrames, parseGIF } from "gifuct-js";
import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface DecodedGif {
  name: string;
  origBytes: number;
  width: number;
  height: number;
  origUrl: string;
  frames: Array<{ canvas: HTMLCanvasElement; delay: number }>;
}

export function GifCompressorTool() {
  const [source, setSource] = useState<DecodedGif | null>(null);
  const [scalePct, setScalePct] = useState(80);
  const [maxColors, setMaxColors] = useState(64);
  const [frameSkip, setFrameSkip] = useState(1); // 1 = keep all, 2 = every 2nd, 3 = every 3rd
  const [busy, setBusy] = useState(false);
  const [decoding, setDecoding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<{ blob: Blob; url: string; width: number; height: number; frameCount: number } | null>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setDecoding(true);
    setErrorMsg("");
    setResult(null);

    try {
      const buf = await f.arrayBuffer();
      const gif = parseGIF(buf);
      const decoded = decompressFrames(gif, true);
      if (decoded.length === 0) {
        setErrorMsg("No frames found in this GIF file. Please check that it is a valid animated GIF.");
        setDecoding(false);
        return;
      }

      const w = gif.lsd.width;
      const h = gif.lsd.height;
      const compCanvas = document.createElement("canvas");
      compCanvas.width = w;
      compCanvas.height = h;
      const compCtx = compCanvas.getContext("2d")!;

      const patchCanvas = document.createElement("canvas");
      const patchCtx = patchCanvas.getContext("2d")!;

      const frames: Array<{ canvas: HTMLCanvasElement; delay: number }> = [];
      for (let i = 0; i < decoded.length; i++) {
        const frame = decoded[i];
        const prev = i > 0 ? decoded[i - 1] : null;
        if (prev && prev.disposalType === 2) {
          compCtx.clearRect(prev.dims.left, prev.dims.top, prev.dims.width, prev.dims.height);
        }

        patchCanvas.width = frame.dims.width;
        patchCanvas.height = frame.dims.height;
        const imgData = new ImageData(new Uint8ClampedArray(frame.patch), frame.dims.width, frame.dims.height);
        patchCtx.putImageData(imgData, 0, 0);
        compCtx.drawImage(patchCanvas, frame.dims.left, frame.dims.top);

        // Snapshot full composited frame
        const snap = document.createElement("canvas");
        snap.width = w;
        snap.height = h;
        snap.getContext("2d")!.drawImage(compCanvas, 0, 0);
        frames.push({ canvas: snap, delay: Math.max(20, frame.delay || 100) });
      }

      const origUrl = URL.createObjectURL(f);
      setSource((prev) => {
        if (prev?.origUrl) URL.revokeObjectURL(prev.origUrl);
        return {
          name: stripExtension(f.name),
          origBytes: f.size,
          width: w,
          height: h,
          origUrl,
          frames,
        };
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? `Could not decode GIF: ${err.message}` : "Unable to read GIF binary.");
    } finally {
      setDecoding(false);
    }
  };

  useEffect(() => {
    if (!source) return;
    let cancelled = false;

    const encode = async () => {
      setBusy(true);
      setProgress(0);
      const outW = Math.max(32, Math.round((source.width * scalePct) / 100));
      const outH = Math.max(32, Math.round((source.height * scalePct) / 100));

      const workCanvas = document.createElement("canvas");
      workCanvas.width = outW;
      workCanvas.height = outH;
      const wctx = workCanvas.getContext("2d", { willReadFrequently: true })!;

      const encoder = GIFEncoder();
      const selected: Array<{ canvas: HTMLCanvasElement; delay: number }> = [];

      for (let i = 0; i < source.frames.length; i++) {
        if (i % frameSkip === 0) {
          selected.push({ canvas: source.frames[i].canvas, delay: source.frames[i].delay });
        } else if (selected.length > 0) {
          selected[selected.length - 1].delay += source.frames[i].delay;
        }
      }

      for (let i = 0; i < selected.length; i++) {
        if (cancelled) return;
        wctx.clearRect(0, 0, outW, outH);
        wctx.imageSmoothingEnabled = true;
        wctx.imageSmoothingQuality = "high";
        wctx.drawImage(selected[i].canvas, 0, 0, outW, outH);

        const imgData = wctx.getImageData(0, 0, outW, outH);
        const palette = quantize(imgData.data, maxColors, { format: maxColors <= 64 ? "rgb444" : "rgb565" });
        const index = applyPalette(imgData.data, palette, maxColors <= 64 ? "rgb444" : "rgb565");

        encoder.writeFrame(index, outW, outH, {
          palette,
          delay: selected[i].delay,
          repeat: 0,
        });

        if (i % 4 === 0 || i === selected.length - 1) {
          setProgress(Math.round(((i + 1) / selected.length) * 100));
          // Yield to paint progress smoothly
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      encoder.finish();
      const bytes = encoder.bytes();
      if (cancelled) return;
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "image/gif" });
      const url = URL.createObjectURL(blob);
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { blob, url, width: outW, height: outH, frameCount: selected.length };
      });
      setBusy(false);
    };

    const t = setTimeout(encode, 180);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [source, scalePct, maxColors, frameSkip]);

  const savedPct = source && result ? Math.round((1 - result.blob.size / source.origBytes) * 100) : 0;

  return (
    <div className="space-y-6">
      {!source ? (
        <div className="space-y-3">
          <ToolDropzone
            accept="image/gif,.gif"
            label="Drop an animated .GIF to shrink file size using width, FPS & color controls"
            hint="Decoded & re-encoded completely inside your browser with gifenc"
            onFiles={handleFiles}
          />
          {decoding && (
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0f6b56]">
              <Loader2 className="w-4 h-4 animate-spin" /> Decoding GIF animation frames in RAM…
            </div>
          )}
          {errorMsg && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 rounded-lg px-3 py-2 border border-rose-200 dark:border-rose-900">
              {errorMsg}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* 3 real levers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 text-xs">
            <label className="space-y-1.5 font-semibold">
              <span className="flex justify-between">
                <span>1. Resize Width</span>
                <span className="text-[#0f6b56] dark:text-[#34d399]">
                  {scalePct}% ({Math.round((source.width * scalePct) / 100)}×{Math.round((source.height * scalePct) / 100)} px)
                </span>
              </span>
              <input
                type="range"
                min={30}
                max={100}
                step={5}
                value={scalePct}
                onChange={(e) => setScalePct(Number(e.target.value))}
                className="w-full accent-[#0f6b56]"
              />
              <span className="text-[11px] font-normal text-[#6f6960] dark:text-[#9e968b] block">
                Usually gives the biggest KB reduction per pixel.
              </span>
            </label>

            <div className="space-y-1.5 font-semibold">
              <span>2. Frame Rate (Skip Frames)</span>
              <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                {[
                  { v: 1, label: "All FPS" },
                  { v: 2, label: "Half FPS" },
                  { v: 3, label: "1/3 FPS" },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => setFrameSkip(opt.v)}
                    className={`py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                      frameSkip === opt.v
                        ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                        : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-normal text-[#6f6960] dark:text-[#9e968b] block">
                Sums dropped delays so total playback speed stays identical.
              </span>
            </div>

            <div className="space-y-1.5 font-semibold">
              <span>3. Color Palette</span>
              <div className="grid grid-cols-5 gap-1 pt-0.5">
                {[256, 128, 64, 32, 16].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setMaxColors(c)}
                    className={`py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                      maxColors === c
                        ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                        : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-normal text-[#6f6960] dark:text-[#9e968b] block">
                64 colors works cleanly for UI recordings &amp; memes.
              </span>
            </div>
          </div>

          {/* Side-by-side live comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Original GIF</span>
                <span className="font-mono text-[#6f6960] dark:text-[#9e968b]">
                  {formatBytes(source.origBytes)} · {source.frames.length} frames
                </span>
              </div>
              <div className="checkerboard-bg rounded-lg p-3 flex items-center justify-center min-h-[190px]">
                <img src={source.origUrl} alt="Original GIF" className="max-h-60 rounded object-contain" />
              </div>
            </div>

            <div className="rounded-xl border border-[#b9dfd3] dark:border-[#1f4d3f] bg-white dark:bg-[#1b1a18] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Compressed Output</span>
                <span className="font-mono text-[#0f6b56] dark:text-[#34d399]">
                  {result ? `${formatBytes(result.blob.size)} · ${result.frameCount} frames` : "Encoding…"}
                </span>
              </div>
              <div className="checkerboard-bg rounded-lg p-3 flex items-center justify-center min-h-[190px]">
                {busy ? (
                  <div className="flex flex-col items-center gap-2 text-xs text-[#0f6b56]">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Encoding locally ({progress}%)…</span>
                  </div>
                ) : (
                  result && <img src={result.url} alt="Compressed GIF" className="max-h-60 rounded object-contain" />
                )}
              </div>
            </div>
          </div>

          {/* Summary & actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] px-4 py-3">
            <div className="text-xs sm:text-sm font-semibold">
              {result ? (
                savedPct > 0 ? (
                  <span className="text-[#0f6b56] dark:text-[#34d399]">
                    Saved {savedPct}% ({formatBytes(source.origBytes)} → {formatBytes(result.blob.size)})
                  </span>
                ) : (
                  <span className="text-amber-800 dark:text-amber-300">
                    Output is larger ({formatBytes(result.blob.size)}) — try smaller width, Half FPS, or 32 colors.
                  </span>
                )
              ) : (
                <span>Preparing compression…</span>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!result || busy}
                onClick={() => result && downloadBlob(result.blob, `${source.name}-compressed.gif`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold disabled:opacity-50"
              >
                <Download className="w-4 h-4" /> Download Compressed GIF
              </button>
              <button
                type="button"
                onClick={() => {
                  setSource(null);
                  setResult(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> New GIF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
