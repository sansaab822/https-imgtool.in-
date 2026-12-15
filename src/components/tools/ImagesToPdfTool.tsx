"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Download, Loader2, Trash2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { canvasToBlob, downloadBlob, drawScaledCanvas, formatBytes, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface ImgPage {
  id: string;
  file: File;
  url: string;
  w: number;
  h: number;
}

export function ImagesToPdfTool({ sourceHint = "JPG, PNG, WebP, or HEIC" }: { sourceHint?: string }) {
  const [pages, setPages] = useState<ImgPage[]>([]);
  const [pageSize, setPageSize] = useState<"a4" | "letter" | "fit">("a4");
  const [margin, setMargin] = useState(24);
  const [optimizeLarge, setOptimizeLarge] = useState(true);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    const added: ImgPage[] = [];
    for (const f of files) {
      const loaded = await loadImageFromFile(f);
      added.push({
        id: `${f.name}-${Date.now()}-${Math.random()}`,
        file: f,
        url: loaded.objectUrl,
        w: loaded.width,
        h: loaded.height,
      });
    }
    setPages((p) => [...p, ...added]);
  };

  const move = (idx: number, delta: number) => {
    const t = idx + delta;
    if (t < 0 || t >= pages.length) return;
    const copy = [...pages];
    const [picked] = copy.splice(idx, 1);
    copy.splice(t, 0, picked);
    setPages(copy);
  };

  const buildPdf = async () => {
    if (pages.length === 0) return;
    setBusy(true);
    const pdf = await PDFDocument.create();

    for (const p of pages) {
      const loaded = await loadImageFromFile(p.file);
      let targetW = loaded.width;
      let targetH = loaded.height;
      if (optimizeLarge && Math.max(targetW, targetH) > 2000) {
        const s = 2000 / Math.max(targetW, targetH);
        targetW = Math.round(targetW * s);
        targetH = Math.round(targetH * s);
      }
      const isPng = p.file.name.toLowerCase().endsWith(".png") && !optimizeLarge;
      const canvas = drawScaledCanvas(loaded.img, targetW, targetH, isPng ? undefined : "#ffffff");
      URL.revokeObjectURL(loaded.objectUrl);

      const blob = await canvasToBlob(canvas, isPng ? "image/png" : "image/jpeg", 0.88);
      const bytes = await blob.arrayBuffer();
      const embedded = isPng ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);

      let pageW = embedded.width;
      let pageH = embedded.height;
      if (pageSize === "a4") {
        const landscape = embedded.width > embedded.height;
        pageW = landscape ? 841.89 : 595.28;
        pageH = landscape ? 595.28 : 841.89;
      } else if (pageSize === "letter") {
        const landscape = embedded.width > embedded.height;
        pageW = landscape ? 792 : 612;
        pageH = landscape ? 612 : 792;
      }

      const page = pdf.addPage([pageW, pageH]);
      const availW = Math.max(20, pageW - (pageSize === "fit" ? 0 : margin * 2));
      const availH = Math.max(20, pageH - (pageSize === "fit" ? 0 : margin * 2));
      const scale = Math.min(availW / embedded.width, availH / embedded.height);
      const dw = embedded.width * scale;
      const dh = embedded.height * scale;

      page.drawImage(embedded, {
        x: (pageW - dw) / 2,
        y: (pageH - dh) / 2,
        width: dw,
        height: dh,
      });
    }

    const outBytes = await pdf.save();
    downloadBlob(new Blob([new Uint8Array(outBytes)], { type: "application/pdf" }), "imgtool-document.pdf");
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone multiple label={`Drop ${sourceHint} images to compile into a PDF`} onFiles={handleFiles} />

      {pages.length > 0 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center gap-4 text-xs">
            <select value={pageSize} onChange={(e) => setPageSize(e.target.value as typeof pageSize)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
              <option value="a4">Standard A4 (Auto Portrait/Landscape)</option>
              <option value="letter">US Letter</option>
              <option value="fit">Fit Page Exactly to Each Image</option>
            </select>

            {pageSize !== "fit" && (
              <label className="flex items-center gap-2 font-semibold">
                Margin: {margin}pt
                <input type="range" min={0} max={60} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-24 accent-blue-600" />
              </label>
            )}

            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={optimizeLarge} onChange={(e) => setOptimizeLarge(e.target.checked)} className="accent-blue-600" />
              Optimize oversized photos (&lt;2000px) for compact PDF
            </label>
          </div>

          <div className="space-y-2">
            {pages.map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-center text-xs font-bold text-slate-400">#{idx + 1}</span>
                  <img src={p.url} alt={p.file.name} className="w-11 h-11 rounded object-cover" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{p.file.name}</p>
                    <p className="text-[11px] text-slate-500">{p.w}×{p.h} px · {formatBytes(p.file.size)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(idx, -1)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
                  <button type="button" onClick={() => move(idx, 1)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
                  <button type="button" onClick={() => setPages((prev) => prev.filter((x) => x.id !== p.id))} className="p-1.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40" aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>

          <button type="button" disabled={busy} onClick={buildPdf} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Create & Download PDF ({pages.length} page{pages.length === 1 ? "" : "s"})
          </button>
        </div>
      )}
    </div>
  );
}
