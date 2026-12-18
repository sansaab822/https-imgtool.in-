"use client";

import { useState } from "react";
import { Archive, Download, Loader2, ScanFace } from "lucide-react";
import { canvasToBlob, downloadAsZip, downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface ExtractedFace {
  id: number;
  url: string;
  blob: Blob;
  name: string;
}

export function FaceExtractorTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("portrait");
  const [shape, setShape] = useState<"square" | "circle">("square");
  const [paddingPct, setPaddingPct] = useState(35);
  const [faces, setFaces] = useState<ExtractedFace[]>([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const extractRegions = async (
    img: HTMLImageElement,
    baseName: string,
    boxes: Array<{ x: number; y: number; width: number; height: number }>
  ) => {
    const out: ExtractedFace[] = [];
    for (let idx = 0; idx < boxes.length; idx++) {
      const b = boxes[idx];
      const pad = Math.max(b.width, b.height) * (paddingPct / 100);
      const side = Math.max(40, Math.round(Math.max(b.width, b.height) + pad * 2));
      const cx = b.x + b.width / 2;
      const cy = b.y + b.height / 2;
      const sx = Math.max(0, Math.round(cx - side / 2));
      const sy = Math.max(0, Math.round(cy - side / 2));
      const sw = Math.min(img.naturalWidth - sx, side);
      const sh = Math.min(img.naturalHeight - sy, side);
      const dim = Math.min(sw, sh);

      const c = document.createElement("canvas");
      c.width = dim;
      c.height = dim;
      const ctx = c.getContext("2d")!;
      if (shape === "circle") {
        ctx.beginPath();
        ctx.arc(dim / 2, dim / 2, dim / 2, 0, Math.PI * 2);
        ctx.clip();
      }
      ctx.drawImage(img, sx, sy, dim, dim, 0, 0, dim, dim);
      const mime = shape === "circle" ? "image/png" : "image/jpeg";
      const blob = await canvasToBlob(c, mime, 0.94);
      out.push({
        id: idx + 1,
        url: URL.createObjectURL(blob),
        blob,
        name: `${baseName}-face-${idx + 1}.${shape === "circle" ? "png" : "jpg"}`,
      });
    }
    setFaces(out);
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setFaces([]);
    const loaded = await loadImageFromFile(f);
    const base = stripExtension(f.name);
    setImgEl(loaded.img);
    setFileName(base);

    let boxes: Array<{ x: number; y: number; width: number; height: number }> = [];
    try {
      // Check browser-native Shape Detection API (Chrome/Edge)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const FaceDetectorCtor = (window as any).FaceDetector;
      if (FaceDetectorCtor) {
        const detector = new FaceDetectorCtor({ fastMode: false, maxDetectedFaces: 15 });
        const detected = await detector.detect(loaded.img);
        boxes = detected.map((d: { boundingBox: DOMRectReadOnly }) => ({
          x: d.boundingBox.x,
          y: d.boundingBox.y,
          width: d.boundingBox.width,
          height: d.boundingBox.height,
        }));
      }
    } catch {
      boxes = [];
    }

    if (boxes.length === 0) {
      // Fallback: upper-center intelligent portrait bounding heuristic
      const side = Math.min(loaded.width, loaded.height) * 0.52;
      boxes = [
        {
          x: (loaded.width - side) / 2,
          y: Math.max(0, loaded.height * 0.14),
          width: side,
          height: side,
        },
      ];
      setStatusMsg("Browser FaceDetector unavailable or no automatic box found — centered portrait crop created. Use Crop Image for manual multi-face selection.");
    } else {
      setStatusMsg(`Detected ${boxes.length} face(s) locally using your browser's FaceDetector engine.`);
    }

    await extractRegions(loaded.img, base, boxes);
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center gap-4 text-xs">
        <div className="flex gap-2">
          <button type="button" onClick={() => setShape("square")} className={`px-3 py-1.5 rounded-lg font-semibold ${shape === "square" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
            Square JPG
          </button>
          <button type="button" onClick={() => setShape("circle")} className={`px-3 py-1.5 rounded-lg font-semibold ${shape === "circle" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"}`}>
            Circle Transparent PNG
          </button>
        </div>

        <label className="flex items-center gap-2 font-semibold">
          Head Margin Padding: {paddingPct}%
          <input type="range" min={10} max={70} value={paddingPct} onChange={(e) => setPaddingPct(Number(e.target.value))} className="w-28 accent-blue-600" />
        </label>
      </div>

      <ToolDropzone label="Drop a portrait or group photo to extract cropped faces" onFiles={handleFiles} />

      {busy && (
        <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          <Loader2 className="w-4 h-4 animate-spin" /> Detecting faces locally...
        </div>
      )}

      {statusMsg && (
        <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-4 py-2.5 text-xs font-medium text-blue-800 dark:text-blue-200 flex items-center gap-2">
          <ScanFace className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {faces.length > 0 && imgEl && (
        <div className="space-y-4">
          {faces.length > 1 && (
            <button
              type="button"
              onClick={() => downloadAsZip(faces.map((f) => ({ name: f.name, blob: f.blob })), `${fileName}-faces.zip`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> Download All {faces.length} Faces as ZIP
            </button>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {faces.map((face) => (
              <div key={face.id} className="checkerboard-bg rounded-2xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col items-center gap-3">
                <img src={face.url} alt={face.name} className="w-32 h-32 object-contain rounded-xl" />
                <button
                  type="button"
                  onClick={() => downloadBlob(face.blob, face.name)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Face #{face.id}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
