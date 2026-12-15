"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Download, FileText, Loader2, Trash2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { downloadBlob, formatBytes } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface PdfQueueItem {
  id: string;
  file: File;
  pages: number;
  bytes: Uint8Array;
}

export function PdfMergeTool() {
  const [items, setItems] = useState<PdfQueueItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (files: File[]) => {
    setError("");
    const added: PdfQueueItem[] = [];
    for (const f of files) {
      try {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        added.push({
          id: `${f.name}-${Date.now()}-${Math.random()}`,
          file: f,
          pages: doc.getPageCount(),
          bytes,
        });
      } catch {
        setError(`Could not load "${f.name}". If it requires an open password, unlock it first in PDF Unlock.`);
      }
    }
    setItems((prev) => [...prev, ...added]);
  };

  const moveItem = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked);
    setItems(copy);
  };

  const mergeAll = async () => {
    if (items.length < 1) return;
    setBusy(true);
    setError("");
    try {
      const merged = await PDFDocument.create();
      for (const item of items) {
        const doc = await PDFDocument.load(item.bytes, { ignoreEncryption: true });
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      downloadBlob(new Blob([new Uint8Array(outBytes)], { type: "application/pdf" }), "imgtool-merged.pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    }
    setBusy(false);
  };

  const totalPages = items.reduce((sum, i) => sum + i.pages, 0);

  return (
    <div className="space-y-6">
      <ToolDropzone
        accept="application/pdf,.pdf"
        multiple
        label="Drop 2 or more PDF documents to merge in custom order"
        hint="Vector fonts & searchable text preserved 100% locally"
        onFiles={handleFiles}
      />

      {error && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold truncate">{idx + 1}. {item.file.name}</p>
                    <p className="text-xs text-slate-500">{item.pages} page(s) · {formatBytes(item.file.size)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => moveItem(idx, -1)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
                  <button type="button" onClick={() => moveItem(idx, 1)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
                  <button type="button" onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))} className="p-1.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40" aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Combined output: {items.length} file(s), {totalPages} total pages
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={mergeAll}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Merge & Download PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
