"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { canvasToBlob, downloadBlob, formatBytes, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

const PRESETS = [
  { id: "max", label: "Strong Shrink", note: "Small scans for strict forms", scale: 1.25, quality: 0.5 },
  { id: "balanced", label: "Balanced Portal", note: "Sharp readable certificates", scale: 1.65, quality: 0.68 },
  { id: "high", label: "High Clarity", note: "Archival & print-safe", scale: 2.1, quality: 0.8 },
  { id: "target", label: "Exact Target KB", note: "Auto-fits below your limit", scale: 1.6, quality: 0.72 },
] as const;

export function PdfCompressTool() {
  const [presetId, setPresetId] = useState<(typeof PRESETS)[number]["id"]>("balanced");
  const [targetKb, setTargetKb] = useState(500);
  const [grayscale, setGrayscale] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<{ blob: Blob; origSize: number; pages: number; warning?: string } | null>(null);

  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[1];

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    setResult(null);
  };

  const renderPdfPass = async (
    srcDoc: Awaited<ReturnType<Awaited<ReturnType<typeof getPdfJs>>["getDocument"]>["promise"]>,
    scale: number,
    quality: number,
    useGray: boolean
  ): Promise<Blob> => {
    const outPdf = await PDFDocument.create();
    for (let i = 1; i <= srcDoc.numPages; i++) {
      const page = await srcDoc.getPage(i);
      const baseVp = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;

      if (useGray) {
        const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = id.data;
        for (let k = 0; k < d.length; k += 4) {
          const g = Math.round(0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]);
          d[k] = g;
          d[k + 1] = g;
          d[k + 2] = g;
        }
        ctx.putImageData(id, 0, 0);
      }

      const jpgBlob = await canvasToBlob(canvas, "image/jpeg", quality);
      const jpgImg = await outPdf.embedJpg(await jpgBlob.arrayBuffer());
      const outPage = outPdf.addPage([baseVp.width, baseVp.height]);
      outPage.drawImage(jpgImg, { x: 0, y: 0, width: baseVp.width, height: baseVp.height });
    }
    const outBytes = await outPdf.save();
    return new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  };

  const compressNow = async () => {
    if (!file) return;
    setBusy(true);
    setResult(null);

    const bytes = new Uint8Array(await file.arrayBuffer());
    const pdfjs = await getPdfJs();
    const srcDoc = await pdfjs.getDocument({ data: bytes }).promise;

    let bestBlob: Blob;
    if (presetId === "target") {
      const targetBytes = targetKb * 1000;
      const attempts = [
        { s: 1.75, q: 0.74 },
        { s: 1.5, q: 0.65 },
        { s: 1.35, q: 0.56 },
        { s: 1.15, q: 0.48 },
        { s: 0.95, q: 0.4 },
        { s: 0.8, q: 0.32 },
      ];
      bestBlob = await renderPdfPass(srcDoc, attempts[0].s, attempts[0].q, grayscale);
      for (let i = 0; i < attempts.length; i++) {
        setProgress(`Auto-solver pass ${i + 1}/${attempts.length} (aiming ≤ ${targetKb} KB)...`);
        const candidate = i === 0 ? bestBlob : await renderPdfPass(srcDoc, attempts[i].s, attempts[i].q, grayscale);
        bestBlob = candidate;
        if (candidate.size <= targetBytes) break;
      }
    } else {
      setProgress(`Optimizing ${srcDoc.numPages} pages locally...`);
      bestBlob = await renderPdfPass(srcDoc, preset.scale, preset.quality, grayscale);
    }

    const warning =
      bestBlob.size >= file.size
        ? "This PDF appears to already be a compact native vector/text document — keeping your original smaller file is recommended."
        : undefined;

    setResult({ blob: bestBlob, origSize: file.size, pages: srcDoc.numPages, warning });
    setProgress("");
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPresetId(p.id)}
            className={`p-3 rounded-xl border text-left transition-colors ${
              presetId === p.id
                ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] border-[#171614]"
                : "bg-[#faf9f7] dark:bg-[#161513] border-[#e5e0d7] dark:border-[#2f2c27] hover:border-[#0f6b56]"
            }`}
          >
            <p className="text-xs font-semibold">{p.label}</p>
            <p className={`text-[11px] mt-0.5 ${presetId === p.id ? "opacity-80" : "text-[#6f6960]"}`}>{p.note}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] px-4 py-3 text-xs">
        {presetId === "target" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">Target Ceiling:</span>
            <input
              type="number"
              min={50}
              max={10000}
              value={targetKb}
              onChange={(e) => setTargetKb(Math.max(50, Number(e.target.value)))}
              className="w-24 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1 font-bold"
            />
            <span>KB</span>
            {[200, 500, 1000, 2000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setTargetKb(v)}
                className={`px-2 py-1 rounded border font-semibold ${
                  targetKb === v ? "bg-[#0f6b56] text-white border-[#0f6b56]" : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca]"
                }`}
              >
                {v >= 1000 ? `${v / 1000} MB` : `${v} KB`}
              </button>
            ))}
          </div>
        )}

        <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={grayscale}
            onChange={(e) => setGrayscale(e.target.checked)}
            className="accent-[#0f6b56]"
          />
          Grayscale document mode (extra 40–60% savings on scans)
        </label>
      </div>

      <ToolDropzone
        accept="application/pdf,.pdf"
        label="Drop a scanned PDF to compress cleanly under target KB/MB"
        hint="Automatic multi-pass KB solver + grayscale scan mode — stays in browser memory"
        onFiles={handleFiles}
      />

      {file && (
        <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">{file.name}</p>
            <p className="text-xs text-[#6f6960]">Original size: {formatBytes(file.size)}</p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={compressNow}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] disabled:opacity-50 text-white text-sm font-semibold"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {busy ? progress || "Optimizing..." : "Compress PDF"}
          </button>
        </div>
      )}

      {result && file && (
        <div className="space-y-3">
          {result.warning && (
            <div className="rounded-xl border border-[#ebd9b8] dark:border-[#533c1b] bg-[#fbf6ea] dark:bg-[#231b11] p-3.5 flex items-start gap-2.5 text-xs text-[#78350f] dark:text-[#fcd34d]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{result.warning}</span>
            </div>
          )}

          <div className="rounded-xl bg-[#ebf4f1] dark:bg-[#132922] border border-[#b9dfd3] dark:border-[#1e4a3d] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0b4638] dark:text-[#a7f3d0]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                {formatBytes(result.origSize)} → {formatBytes(result.blob.size)}{" "}
                {result.blob.size < result.origSize
                  ? `(${Math.round(((result.origSize - result.blob.size) / result.origSize) * 100)}% smaller · ${result.pages} pages)`
                  : `(${result.pages} pages)`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => downloadBlob(result.blob, `${stripExtension(file.name)}-compressed.pdf`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-xs sm:text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Download Compressed PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
