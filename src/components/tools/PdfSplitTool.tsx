"use client";

import { useState } from "react";
import { Archive, Check, Download, Loader2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { downloadAsZip, downloadBlob, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

interface PageThumb {
  pageNum: number;
  dataUrl: string;
}

function parseRangeString(input: string, maxPages: number): number[] {
  const result = new Set<number>();
  for (const part of input.split(",")) {
    const clean = part.trim();
    if (!clean) continue;
    if (clean.includes("-")) {
      const [a, b] = clean.split("-").map((n) => parseInt(n.trim(), 10));
      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        const start = Math.max(1, Math.min(a, b));
        const end = Math.min(maxPages, Math.max(a, b));
        for (let p = start; p <= end; p++) result.add(p);
      }
    } else {
      const single = parseInt(clean, 10);
      if (!Number.isNaN(single) && single >= 1 && single <= maxPages) result.add(single);
    }
  }
  return Array.from(result).sort((x, y) => x - y);
}

export function PdfSplitTool() {
  const [fileName, setFileName] = useState("document");
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [thumbs, setThumbs] = useState<PageThumb[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState("");
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setThumbs([]);
    setFileName(stripExtension(f.name));

    const bytes = new Uint8Array(await f.arrayBuffer());
    setRawBytes(bytes);

    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
    const list: PageThumb[] = [];
    const maxPreview = Math.min(doc.numPages, 60);

    for (let i = 1; i <= maxPreview; i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale: 0.45 });
      const canvas = document.createElement("canvas");
      canvas.width = vp.width;
      canvas.height = vp.height;
      await page.render({ canvasContext: canvas.getContext("2d")!, viewport: vp, canvas }).promise;
      list.push({ pageNum: i, dataUrl: canvas.toDataURL("image/jpeg", 0.78) });
    }

    setThumbs(list);
    const allPages = Array.from({ length: doc.numPages }, (_, i) => i + 1);
    setSelected(allPages);
    setRangeText(`1-${doc.numPages}`);
    setBusy(false);
  };

  const togglePage = (p: number) => {
    setSelected((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p].sort((a, b) => a - b)
    );
  };

  const extractCombined = async () => {
    if (!rawBytes || selected.length === 0) return;
    const src = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const dst = await PDFDocument.create();
    const copied = await dst.copyPages(src, selected.map((n) => n - 1));
    copied.forEach((p) => dst.addPage(p));
    const bytes = await dst.save();
    downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), `${fileName}-extracted.pdf`);
  };

  const splitSeparateZip = async () => {
    if (!rawBytes || selected.length === 0) return;
    const src = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const entries: Array<{ name: string; blob: Blob }> = [];
    for (const pNum of selected) {
      const single = await PDFDocument.create();
      const [page] = await single.copyPages(src, [pNum - 1]);
      single.addPage(page);
      const b = await single.save();
      entries.push({
        name: `${fileName}-page-${pNum}.pdf`,
        blob: new Blob([new Uint8Array(b)], { type: "application/pdf" }),
      });
    }
    await downloadAsZip(entries, `${fileName}-split-pages.zip`);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone
        accept="application/pdf,.pdf"
        label="Drop a PDF to extract, split, or remove pages visually"
        hint="Visual thumbnails render locally via PDF.js"
        onFiles={handleFiles}
      />

      {busy && (
        <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          <Loader2 className="w-4 h-4 animate-spin" /> Rendering visual page previews locally...
        </div>
      )}

      {thumbs.length > 0 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">Quick Range:</span>
              <input
                value={rangeText}
                onChange={(e) => {
                  setRangeText(e.target.value);
                  setSelected(parseRangeString(e.target.value, thumbs.length));
                }}
                placeholder="e.g. 1-3, 5"
                className="w-40 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-semibold"
              />
              <button type="button" onClick={() => setSelected(thumbs.map((t) => t.pageNum))} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold">
                Select All
              </button>
              <button type="button" onClick={() => setSelected([])} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold">
                Clear
              </button>
            </div>
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {selected.length} of {thumbs.length} page(s) selected
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {thumbs.map((t) => {
              const isSel = selected.includes(t.pageNum);
              return (
                <button
                  key={t.pageNum}
                  type="button"
                  onClick={() => togglePage(t.pageNum)}
                  className={`relative rounded-xl border-2 p-2 text-left transition-all ${
                    isSel
                      ? "border-blue-600 bg-blue-50/40 dark:bg-blue-950/30"
                      : "border-slate-200 dark:border-slate-800 opacity-55 hover:opacity-90"
                  }`}
                >
                  <img src={t.dataUrl} alt={`Page ${t.pageNum}`} className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white" />
                  <div className="mt-1.5 flex items-center justify-between text-xs font-bold">
                    <span>Page {t.pageNum}</span>
                    {isSel && (
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={selected.length === 0}
              onClick={extractCombined}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Save Selected as One PDF ({selected.length} pages)
            </button>
            <button
              type="button"
              disabled={selected.length === 0}
              onClick={splitSeparateZip}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> Split Into Separate PDFs (ZIP)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
