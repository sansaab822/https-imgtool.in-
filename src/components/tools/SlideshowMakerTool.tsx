"use client";

import { useState } from "react";
import { Download, Film, Loader2, Trash2 } from "lucide-react";
import { downloadBlob, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface SlideItem {
  id: string;
  file: File;
  img: HTMLImageElement;
  url: string;
}

export function SlideshowMakerTool() {
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [aspect, setAspect] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [secPerSlide, setSecPerSlide] = useState(2.2);
  const [fadeSec, setFadeSec] = useState(0.45);
  const [bgFill, setBgFill] = useState("#0f172a");
  const [busy, setBusy] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);

  const handleFiles = async (files: File[]) => {
    const added: SlideItem[] = [];
    for (const f of files) {
      const loaded = await loadImageFromFile(f);
      added.push({ id: `${f.name}-${Date.now()}-${Math.random()}`, file: f, img: loaded.img, url: loaded.objectUrl });
    }
    setSlides((p) => [...p, ...added]);
    setVideoUrl("");
    setVideoBlob(null);
  };

  const renderVideo = async () => {
    if (slides.length === 0) return;
    setBusy(true);
    setVideoUrl("");

    const dims = aspect === "16:9" ? { w: 1280, h: 720 } : aspect === "9:16" ? { w: 720, h: 1280 } : { w: 1080, h: 1080 };
    const canvas = document.createElement("canvas");
    canvas.width = dims.w;
    canvas.height = dims.h;
    const ctx = canvas.getContext("2d")!;

    const fps = 30;
    const stream = canvas.captureStream(fps);
    const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000 });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
    });

    const drawContain = (img: HTMLImageElement, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const s = Math.min(dims.w / img.naturalWidth, dims.h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (dims.w - dw) / 2, (dims.h - dh) / 2, dw, dh);
      ctx.restore();
    };

    recorder.start();
    const totalFramesPerSlide = Math.round(secPerSlide * fps);
    const fadeFrames = Math.round(fadeSec * fps);

    for (let idx = 0; idx < slides.length; idx++) {
      const cur = slides[idx].img;
      const next = idx < slides.length - 1 ? slides[idx + 1].img : null;

      for (let f = 0; f < totalFramesPerSlide; f++) {
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, dims.w, dims.h);
        if (next && f >= totalFramesPerSlide - fadeFrames) {
          const progress = (f - (totalFramesPerSlide - fadeFrames)) / Math.max(1, fadeFrames);
          drawContain(cur, 1 - progress);
          drawContain(next, progress);
        } else {
          drawContain(cur, 1);
        }
        await new Promise((r) => setTimeout(r, 1000 / fps));
      }
    }

    recorder.stop();
    const blob = await donePromise;
    setVideoBlob(blob);
    setVideoUrl(URL.createObjectURL(blob));
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone multiple label="Drop 2 or more photos to compile a smooth video slideshow" onFiles={handleFiles} />

      {slides.length > 0 && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center gap-4 text-xs">
            <select value={aspect} onChange={(e) => setAspect(e.target.value as typeof aspect)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
              <option value="16:9">16:9 YouTube / Landscape</option>
              <option value="9:16">9:16 Reels / Vertical</option>
              <option value="1:1">1:1 Square Feed</option>
            </select>

            <label className="font-semibold">
              Slide Duration: {secPerSlide}s
              <input type="range" min={1} max={6} step={0.2} value={secPerSlide} onChange={(e) => setSecPerSlide(Number(e.target.value))} className="ml-2 accent-blue-600" />
            </label>

            <label className="font-semibold">
              Crossfade: {fadeSec}s
              <input type="range" min={0} max={1.2} step={0.15} value={fadeSec} onChange={(e) => setFadeSec(Number(e.target.value))} className="ml-2 accent-blue-600" />
            </label>

            <label className="flex items-center gap-2 font-semibold">
              Backdrop:
              <input type="color" value={bgFill} onChange={(e) => setBgFill(e.target.value)} className="w-7 h-7 rounded" />
            </label>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {slides.map((s, idx) => (
              <div key={s.id} className="relative rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                <img src={s.url} alt={s.file.name} className="w-full h-24 object-cover" />
                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-bold">
                  #{idx + 1}
                </span>
                <button type="button" onClick={() => setSlides((p) => p.filter((x) => x.id !== s.id))} className="absolute top-1 right-1 p-1 rounded bg-rose-600 text-white" aria-label="Remove">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={renderVideo}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
            {busy ? "Recording Slideshow Locally..." : `Build Slideshow Video (${slides.length} Photos)`}
          </button>

          {videoUrl && videoBlob && (
            <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <video src={videoUrl} controls className="w-full max-h-[380px] rounded-xl bg-black" />
              <button
                type="button"
                onClick={() => downloadBlob(videoBlob, "imgtool-slideshow.webm")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Download Slideshow Video (.webm)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
