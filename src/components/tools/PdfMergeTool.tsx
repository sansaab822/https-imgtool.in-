"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Download, GripVertical, Loader2, RotateCw, Trash2 } from "lucide-react";
import { PDFDocument, degrees } from "pdf-lib";
import { downloadBlob, formatBytes } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

interface PdfQueueItem {
  id: string;
  file: File;
  pages: number;
  bytes: Uint8Array;
  thumbUrl: string;
  rotation: number;
}

export function PdfMergeTool() {
  const [items, setItems] = useState<PdfQueueItem[]>([]);
  const [outName, setOutName] = useState("merged-document");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const renderFirstPageThumb = async (bytes: Uint8Array): Promise<string> => {
    try {
      const pdfjs = await getPdfJs();
      const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
      const page = await doc.getPage(1);
      const vp0 = page.getViewport({ scale: 1 });
      const scale = Math.min(0.4, 140 / Math.max(vp0.width, vp0.height));
      const vp = page.getViewport({ scale });
      const c = document.createElement("canvas");
      c.width = Math.round(vp.width);
      c.height = Math.round(vp.height);
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
      return c.toDataURL("image/png");
    } catch {
      return "";
    }
  };

  const handleFiles = async (files: File[]) => {
    setError("");
    setBusy(true);
    const added: PdfQueueItem[] = [];
    for (const f of files) {
      try {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const thumbUrl = await renderFirstPageThumb(bytes);
        added.push({
          id: `${f.name}-${Date.now()}-${Math.random()}`,
          file: f,
          pages: doc.getPageCount(),
          bytes,
          thumbUrl,
          rotation: 0,
        });
      } catch {
        setError(`Could not load "${f.name}". If it has an open password, unlock it first in PDF Unlock.`);
      }
    }
    setItems((prev) => [...prev, ...added]);
    setBusy(false);
  };

  const moveItem = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      copy.splice(target, 0, picked);
      return copy;
    });
  };

  const rotateItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, rotation: (it.rotation + 90) % 360 } : it)));
  };

  const handleDropReorder = (toIdx: number) => {
    if (dragIdx === null || dragIdx === toIdx) return;
    setItems((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(dragIdx, 1);
      copy.splice(toIdx, 0, picked);
      return copy;
    });
    setDragIdx(null);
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
        copied.forEach((p) => {
          if (item.rotation !== 0) {
            const cur = p.getRotation().angle || 0;
            p.setRotation(degrees((cur + item.rotation) % 360));
          }
          merged.addPage(p);
        });
      }
      const outBytes = await merged.save();
      const safeName = outName.trim().replace(/[^a-zA-Z0-9_-]+/g, "-") || "merged-document";
      downloadBlob(new Blob([new Uint8Array(outBytes)], { type: "application/pdf" }), `${safeName}.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    }
    setBusy(false);
  };

  const totalPages = items.reduce((sum, i) => sum + i.pages, 0);
  const totalBytes = items.reduce((sum, i) => sum + i.file.size, 0);

  return (
    <div className="space-y-6">
      <ToolDropzone
        accept="application/pdf,.pdf"
        multiple
        label="Drop 2 or more PDF files to combine with live thumbnail preview"
        hint="Drag cards to reorder · rotate sideways scans 90° · preserves searchable vector text"
        onFiles={handleFiles}
      />

      {error && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-5">
          <div className="space-y-2.5">
            {items.map((item, idx) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropReorder(idx)}
                className={`flex items-center justify-between gap-3 rounded-xl border bg-white dark:bg-[#1b1a18] p-3 transition-colors cursor-grab active:cursor-grabbing ${
                  dragIdx === idx ? "border-[#0f6b56] opacity-70" : "border-[#e5e0d7] dark:border-[#2f2c27]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GripVertical className="w-4 h-4 text-[#9e968b] shrink-0 hidden sm:block" />
                  <div className="w-12 h-16 rounded border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#f2efe9] flex items-center justify-center overflow-hidden shrink-0">
                    {item.thumbUrl ? (
                      <img
                        src={item.thumbUrl}
                        alt={`Page 1 of ${item.file.name}`}
                        style={{ transform: `rotate(${item.rotation}deg)` }}
                        className="max-w-full max-h-full object-contain transition-transform"
                      />
                    ) : (
                      <span className="text-[10px] font-bold text-[#6f6960]">PDF</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#171614] dark:text-[#f5f3ef] truncate">
                      {idx + 1}. {item.file.name}
                    </p>
                    <p className="text-xs text-[#6f6960] mt-0.5">
                      {item.pages} {item.pages === 1 ? "page" : "pages"} · {formatBytes(item.file.size)}
                      {item.rotation !== 0 ? ` · rotated ${item.rotation}°` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => rotateItem(item.id)}
                    className="p-2 rounded-lg text-[#4a4640] hover:bg-[#f2efe9] dark:hover:bg-[#23211e]"
                    title="Rotate 90° clockwise"
                    aria-label="Rotate PDF 90 degrees"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="p-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#23211e] disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="p-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#23211e] disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    aria-label="Remove file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6f6960] block">
                Output Filename
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  value={outName}
                  onChange={(e) => setOutName(e.target.value)}
                  className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-1.5 text-sm font-medium w-48"
                />
                <span className="text-xs font-semibold text-[#6f6960]">.pdf</span>
              </div>
              <p className="text-xs text-[#6f6960]">
                Combined: {items.length} files · {totalPages} pages · ~{formatBytes(totalBytes)}
              </p>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={mergeAll}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] disabled:opacity-50 text-white text-sm font-semibold"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Merge &amp; Download PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
