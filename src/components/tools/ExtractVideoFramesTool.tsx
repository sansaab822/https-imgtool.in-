"use client";

import { useRef, useState } from "react";
import { Archive, Camera, Download, Loader2 } from "lucide-react";
import { canvasToBlob, downloadAsZip, downloadBlob, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface VideoFrame {
  id: string;
  timeSec: number;
  url: string;
  blob: Blob;
  name: string;
}

export function ExtractVideoFramesTool() {
  const [videoUrl, setVideoUrl] = useState("");
  const [fileName, setFileName] = useState("video");
  const [duration, setDuration] = useState(0);
  const [frames, setFrames] = useState<VideoFrame[]>([]);
  const [format, setFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");
  const [intervalSec, setIntervalSec] = useState(2);
  const [busy, setBusy] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFiles = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFrames([]);
    setFileName(stripExtension(f.name));
    setVideoUrl(URL.createObjectURL(f));
  };

  const captureCurrentFrame = async () => {
    const v = videoRef.current;
    if (!v) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    const blob = await canvasToBlob(c, format, 0.95);
    const t = v.currentTime;
    const ext = format === "image/png" ? "png" : "jpg";
    setFrames((prev) => [
      ...prev,
      {
        id: `${t}-${Date.now()}`,
        timeSec: t,
        url: URL.createObjectURL(blob),
        blob,
        name: `${fileName}-${t.toFixed(2)}s.${ext}`,
      },
    ]);
  };

  const extractBurst = async () => {
    const v = videoRef.current;
    if (!v || !duration) return;
    setBusy(true);
    const out: VideoFrame[] = [];
    const ext = format === "image/png" ? "png" : "jpg";
    const step = Math.max(0.5, intervalSec);
    const maxCaptures = 30;

    for (let t = 0, count = 0; t <= duration && count < maxCaptures; t += step, count++) {
      v.currentTime = t;
      await new Promise<void>((res) => {
        const handler = () => {
          v.removeEventListener("seeked", handler);
          res();
        };
        v.addEventListener("seeked", handler);
      });
      const c = document.createElement("canvas");
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext("2d")!.drawImage(v, 0, 0);
      const blob = await canvasToBlob(c, format, 0.93);
      out.push({
        id: `${t}-${count}`,
        timeSec: t,
        url: URL.createObjectURL(blob),
        blob,
        name: `${fileName}-frame-${String(count + 1).padStart(2, "0")}.${ext}`,
      });
    }

    setFrames(out);
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      {!videoUrl ? (
        <ToolDropzone accept="video/*" label="Drop an MP4, WebM, or MOV video to capture full-resolution frames" onFiles={handleFiles} />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-black">
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              className="w-full max-h-[420px] mx-auto"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={captureCurrentFrame}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                <Camera className="w-4 h-4" /> Capture Current Frame
              </button>

              <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG (Lossless)</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">Auto Burst Every:</span>
              <input
                type="number"
                min={0.5}
                max={30}
                step={0.5}
                value={intervalSec}
                onChange={(e) => setIntervalSec(Math.max(0.5, Number(e.target.value)))}
                className="w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 font-bold"
              />
              <span>sec</span>
              <button
                type="button"
                disabled={busy}
                onClick={extractBurst}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Extract Timeline Set
              </button>
            </div>
          </div>

          {frames.length > 0 && (
            <div className="space-y-4">
              {frames.length > 1 && (
                <button
                  type="button"
                  onClick={() => downloadAsZip(frames.map((fr) => ({ name: fr.name, blob: fr.blob })), `${fileName}-frames.zip`)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  <Archive className="w-4 h-4" /> Download All {frames.length} Frames (ZIP)
                </button>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {frames.map((fr) => (
                  <div key={fr.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 space-y-2">
                    <img src={fr.url} alt={fr.name} className="w-full h-36 object-cover rounded-lg" />
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>@{fr.timeSec.toFixed(2)}s</span>
                      <button type="button" onClick={() => downloadBlob(fr.blob, fr.name)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white">
                        <Download className="w-3.5 h-3.5" /> Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
