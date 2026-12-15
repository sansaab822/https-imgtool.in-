"use client";

import { useState } from "react";
import { CheckCircle2, Download, Loader2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { canvasToBlob, downloadBlob, formatBytes, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

const PRESETS = [
  { id: "max", label: "Maximum Shrink (<500KB target)", scale: 1.25, quality: 0.52 },
  { id: "balanced", label: "Balanced Portal (Sharp & Compact)", scale: 1.75, quality: 0.68 },
  { id: "high", label: "High Clarity Archive", scale: 2.2, quality: 0.8 },
] as const;

export function PdfCompressTool() {
  const [presetId, setPresetId] = useState<(typeof PRESETS)[number]["id"]>("balanced");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<{ blob: Blob; origSize: number; pages: number } | null>(null);

  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[1];

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    setResult(null);
  };

  const compressNow = async () => {
    if (!file) return;
    setBusy(true);
    setResult(null);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const pdfjs = await getPdfJs();
    const srcDoc = await pdfjs.getDocument({ data: bytes }).promise;
    const outPdf = await PDFDocument.create();

    for (let i = 1; i <= srcDoc.numPages; i++) {
      setProgress(`Optimizing page ${i} of ${srcDoc.numPages}...`);
      const page = await srcDoc.getPage(i);
      const baseVp = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: preset.scale });
      const canvas = document.createElement("canvas");
      canvas.width = vp.width;
      canvas.height = vp.height;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;

      const jpgBlob = await canvasToBlob(canvas, "image/jpeg", preset.quality);
      const jpgImg = await outPdf.embedJpg(await jpgBlob.arrayBuffer());
      const outPage = outPdf.addPage([baseVp.width, baseVp.height]);
      outPage.drawImage(jpgImg, { x: 0, y: 0, width: baseVp.width, height: baseVp.height });
    }

    const outBytes = await outPdf.save();
    const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
    setResult({ blob, origSize: file.size, pages: srcDoc.numPages });
    setProgress("");
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPresetId(p.id)}
            className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
              presetId === p.id
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <ToolDropzone accept="application/pdf,.pdf" label="Drop a scanned PDF to shrink file size locally" onFiles={handleFiles} />

      {file && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold">{file.name}</p>
            <p className="text-xs text-slate-500">Original Size: {formatBytes(file.size)}</p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={compressNow}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {busy ? progress || "Optimizing..." : "Compress PDF Locally"}
          </button>
        </div>
      )}

      {result && file && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              {formatBytes(result.origSize)} → {formatBytes(result.blob.size)} (
              {Math.max(0, Math.round(((result.origSize - result.blob.size) / result.origSize) * 100))}% smaller across {result.pages} pages)
            </span>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, `${stripExtension(file.name)}-compressed.pdf`)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold"
          >
            <Download className="w-4 h-4" /> Download Compressed PDF
          </button>
        </div>
      )}
    </div>
  );
}
