"use client";

import { useState } from "react";
import { Archive, Download, Loader2 } from "lucide-react";
import { decompressFrames, parseGIF } from "gifuct-js";
import { canvasToBlob, downloadAsZip, downloadBlob, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface GifFrameItem {
  index: number;
  delayMs: number;
  url: string;
  blob: Blob;
  name: string;
}

export function SplitGifTool() {
  const [frames, setFrames] = useState<GifFrameItem[]>([]);
  const [baseName, setBaseName] = useState("animation");
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setFrames([]);
    const base = stripExtension(f.name);
    setBaseName(base);

    const buf = await f.arrayBuffer();
    const gif = parseGIF(buf);
    const decoded = decompressFrames(gif, true);
    if (decoded.length === 0) {
      setBusy(false);
      return;
    }

    const w = gif.lsd.width;
    const h = gif.lsd.height;
    setDims({ w, h });

    const compCanvas = document.createElement("canvas");
    compCanvas.width = w;
    compCanvas.height = h;
    const compCtx = compCanvas.getContext("2d")!;

    const patchCanvas = document.createElement("canvas");
    const patchCtx = patchCanvas.getContext("2d")!;

    const extracted: GifFrameItem[] = [];
    for (let i = 0; i < decoded.length; i++) {
      const frame = decoded[i];
      if (frame.disposalType === 2 && i > 0) {
        const prev = decoded[i - 1];
        compCtx.clearRect(prev.dims.left, prev.dims.top, prev.dims.width, prev.dims.height);
      }

      patchCanvas.width = frame.dims.width;
      patchCanvas.height = frame.dims.height;
      const imgData = new ImageData(new Uint8ClampedArray(frame.patch), frame.dims.width, frame.dims.height);
      patchCtx.putImageData(imgData, 0, 0);
      compCtx.drawImage(patchCanvas, frame.dims.left, frame.dims.top);

      const blob = await canvasToBlob(compCanvas, "image/png", 1);
      extracted.push({
        index: i + 1,
        delayMs: frame.delay || 100,
        url: URL.createObjectURL(blob),
        blob,
        name: `${base}-frame-${String(i + 1).padStart(3, "0")}.png`,
      });
    }

    setFrames(extracted);
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone accept="image/gif,.gif" label="Drop an animated .GIF file to unpack every frame cleanly" onFiles={handleFiles} />

      {busy && (
        <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          <Loader2 className="w-4 h-4 animate-spin" /> Decoding GIF binary LZW frames in RAM...
        </div>
      )}

      {frames.length > 0 && dims && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 text-xs sm:text-sm">
            <span className="font-bold">
              Extracted {frames.length} Frames ({dims.w} × {dims.h} px)
            </span>
            <button
              type="button"
              onClick={() => downloadAsZip(frames.map((fr) => ({ name: fr.name, blob: fr.blob })), `${baseName}-frames.zip`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> Download All {frames.length} Frames (ZIP)
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {frames.map((fr) => (
              <div key={fr.index} className="checkerboard-bg rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 flex flex-col justify-between gap-2">
                <img src={fr.url} alt={`Frame ${fr.index}`} className="w-full h-28 object-contain rounded" />
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>#{fr.index} ({fr.delayMs}ms)</span>
                  <button type="button" onClick={() => downloadBlob(fr.blob, fr.name)} className="p-1.5 rounded-lg bg-blue-600 text-white" aria-label={`Download frame ${fr.index}`}>
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
