"use client";

import { useState } from "react";
import { Archive, Download, Loader2 } from "lucide-react";
import { canvasToBlob, downloadAsZip, downloadBlob, formatBytes, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

interface RenderedPage {
  pageNum: number;
  url: string;
  blob: Blob;
  name: string;
}

export function PdfToImagesTool({ defaultFormat = "image/jpeg" }: { defaultFormat?: "image/jpeg" | "image/png" }) {
  const [format, setFormat] = useState<"image/jpeg" | "image/png">(defaultFormat);
  const [scale, setScale] = useState(2);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [baseName, setBaseName] = useState("document");
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setPages([]);
    const base = stripExtension(f.name);
    setBaseName(base);

    const bytes = new Uint8Array(await f.arrayBuffer());
    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: bytes }).promise;
    const ext = format === "image/png" ? "png" : "jpg";
    const list: RenderedPage[] = [];

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale });
      const c = document.createElement("canvas");
      c.width = vp.width;
      c.height = vp.height;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
      const blob = await canvasToBlob(c, format, 0.92);
      list.push({
        pageNum: i,
        url: URL.createObjectURL(blob),
        blob,
        name: `${base}-page-${i}.${ext}`,
      });
    }

    setPages(list);
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center gap-4 text-xs">
        <label className="flex items-center gap-2 font-semibold">
          Scale Clarity:
          <select value={scale} onChange={(e) => setScale(Number(e.target.value))} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-semibold">
            <option value={1}>1× Standard (72 DPI)</option>
            <option value={2}>2× Crisp HD (~144 DPI)</option>
            <option value={3}>3× Print Sharp (~216 DPI)</option>
          </select>
        </label>

        <label className="flex items-center gap-2 font-semibold">
          Format:
          <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-semibold">
            <option value="image/jpeg">JPG (Compact Photo)</option>
            <option value="image/png">PNG (Lossless Text/Diagrams)</option>
          </select>
        </label>
      </div>

      <ToolDropzone accept="application/pdf,.pdf" label="Drop a PDF file to render every page into images" onFiles={handleFiles} />

      {busy && (
        <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          <Loader2 className="w-4 h-4 animate-spin" /> Rendering PDF pages at {scale}× resolution in local browser...
        </div>
      )}

      {pages.length > 0 && (
        <div className="space-y-4">
          {pages.length > 1 && (
            <button
              type="button"
              onClick={() =>
                downloadAsZip(
                  pages.map((p) => ({ name: p.name, blob: p.blob })),
                  `${baseName}-pages.zip`
                )
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> Download All {pages.length} Pages as ZIP
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pages.map((p) => (
              <div key={p.pageNum} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2.5">
                <img src={p.url} alt={p.name} className="w-full h-56 object-contain rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800" />
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold">Page {p.pageNum}</p>
                    <p className="text-slate-500">{formatBytes(p.blob.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(p.blob, p.name)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> Save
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
