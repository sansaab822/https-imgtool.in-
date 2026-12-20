"use client";

import { useState } from "react";
import { Archive, Check, Download, GripVertical, Loader2, RotateCw } from "lucide-react";
import { PDFDocument, degrees } from "pdf-lib";
import { downloadAsZip, downloadBlob, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

interface PageItem {
  pageNum: number;
  dataUrl: string;
  rotation: number;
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
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState("");
  const [splitEvery, setSplitEvery] = useState(2);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setPages([]);
    setFileName(stripExtension(f.name));

    const bytes = new Uint8Array(await f.arrayBuffer());
    setRawBytes(bytes);

    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
    const list: PageItem[] = [];
    const maxPreview = Math.min(doc.numPages, 80);

    for (let i = 1; i <= maxPreview; i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale: 0.42 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
      list.push({ pageNum: i, dataUrl: canvas.toDataURL("image/jpeg", 0.78), rotation: 0 });
    }

    setPages(list);
    const allPages = list.map((p) => p.pageNum);
    setSelected(allPages);
    setRangeText(`1-${doc.numPages}`);
    setBusy(false);
  };

  const togglePage = (pNum: number) => {
    setSelected((prev) => (prev.includes(pNum) ? prev.filter((x) => x !== pNum) : [...prev, pNum]));
  };

  const rotatePage = (pNum: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setPages((prev) => prev.map((p) => (p.pageNum === pNum ? { ...p, rotation: (p.rotation + 90) % 360 } : p)));
  };

  const handleDropReorder = (toIdx: number) => {
    if (dragIdx === null || dragIdx === toIdx) return;
    setPages((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(dragIdx, 1);
      copy.splice(toIdx, 0, picked);
      return copy;
    });
    setDragIdx(null);
  };

  const orderedSelected = pages.filter((p) => selected.includes(p.pageNum));

  const extractCombined = async () => {
    if (!rawBytes || orderedSelected.length === 0) return;
    const src = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const dst = await PDFDocument.create();
    for (const item of orderedSelected) {
      const [copied] = await dst.copyPages(src, [item.pageNum - 1]);
      if (item.rotation !== 0) {
        const cur = copied.getRotation().angle || 0;
        copied.setRotation(degrees((cur + item.rotation) % 360));
      }
      dst.addPage(copied);
    }
    const bytes = await dst.save();
    downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), `${fileName}-organized.pdf`);
  };

  const splitSeparateZip = async (groupSize = 1) => {
    if (!rawBytes || orderedSelected.length === 0) return;
    const src = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const entries: Array<{ name: string; blob: Blob }> = [];
    for (let i = 0; i < orderedSelected.length; i += groupSize) {
      const chunk = orderedSelected.slice(i, i + groupSize);
      const outDoc = await PDFDocument.create();
      for (const item of chunk) {
        const [page] = await outDoc.copyPages(src, [item.pageNum - 1]);
        if (item.rotation !== 0) {
          const cur = page.getRotation().angle || 0;
          page.setRotation(degrees((cur + item.rotation) % 360));
        }
        outDoc.addPage(page);
      }
      const b = await outDoc.save();
      const label =
        groupSize === 1
          ? `${fileName}-page-${chunk[0].pageNum}.pdf`
          : `${fileName}-part-${Math.floor(i / groupSize) + 1}-p${chunk[0].pageNum}-p${chunk[chunk.length - 1].pageNum}.pdf`;
      entries.push({ name: label, blob: new Blob([new Uint8Array(b)], { type: "application/pdf" }) });
    }
    await downloadAsZip(entries, `${fileName}-split-pages.zip`);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone
        accept="application/pdf,.pdf"
        label="Drop a PDF to split, delete, rotate, or drag-reorder pages visually"
        hint="Supports odd/even selection, Split Every N Pages & vector-sharp ZIP export"
        onFiles={handleFiles}
      />

      {busy && (
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0f6b56]">
          <Loader2 className="w-4 h-4 animate-spin" /> Rendering visual thumbnails locally...
        </div>
      )}

      {pages.length > 0 && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">Range:</span>
                <input
                  value={rangeText}
                  onChange={(e) => {
                    setRangeText(e.target.value);
                    setSelected(parseRangeString(e.target.value, pages.length));
                  }}
                  placeholder="1-3, 5, 8"
                  className="w-32 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5 font-semibold"
                />
                <button type="button" onClick={() => setSelected(pages.map((p) => p.pageNum))} className="px-2.5 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] font-medium">
                  All
                </button>
                <button type="button" onClick={() => setSelected(pages.filter((p) => p.pageNum % 2 === 1).map((p) => p.pageNum))} className="px-2.5 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] font-medium">
                  Odd
                </button>
                <button type="button" onClick={() => setSelected(pages.filter((p) => p.pageNum % 2 === 0).map((p) => p.pageNum))} className="px-2.5 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] font-medium">
                  Even
                </button>
                <button type="button" onClick={() => setSelected(pages.filter((p) => !selected.includes(p.pageNum)).map((p) => p.pageNum))} className="px-2.5 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] font-medium">
                  Invert
                </button>
                <button type="button" onClick={() => setSelected([])} className="px-2.5 py-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] font-medium text-[#6f6960]">
                  Clear
                </button>
              </div>
              <span className="font-semibold text-[#0f6b56] dark:text-[#34d399]">
                {orderedSelected.length} of {pages.length} selected · drag tiles to reorder
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {pages.map((p, idx) => {
              const isSel = selected.includes(p.pageNum);
              return (
                <div
                  key={p.pageNum}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropReorder(idx)}
                  onClick={() => togglePage(p.pageNum)}
                  className={`relative rounded-xl border-2 p-2 cursor-pointer transition-all select-none ${
                    isSel
                      ? "border-[#0f6b56] bg-[#ebf4f1]/50 dark:bg-[#132922]/60"
                      : "border-[#e5e0d7] dark:border-[#2f2c27] opacity-55 hover:opacity-90"
                  } ${dragIdx === idx ? "scale-95 opacity-60" : ""}`}
                >
                  <div className="aspect-[3/4] bg-white rounded border border-[#e5e0d7] flex items-center justify-center overflow-hidden">
                    <img
                      src={p.dataUrl}
                      alt={`Page ${p.pageNum}`}
                      style={{ transform: `rotate(${p.rotation}deg)` }}
                      className="max-w-full max-h-full object-contain transition-transform pointer-events-none"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <GripVertical className="w-3 h-3 text-[#9e968b]" />P{p.pageNum}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => rotatePage(p.pageNum, e)}
                        className="p-1 rounded hover:bg-[#e5e0d7] dark:hover:bg-[#2f2c27]"
                        title="Rotate 90°"
                      >
                        <RotateCw className="w-3 h-3" />
                      </button>
                      {isSel && (
                        <span className="w-4.5 h-4.5 rounded-full bg-[#0f6b56] text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={orderedSelected.length === 0}
              onClick={extractCombined}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] disabled:opacity-50 text-white text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Export One PDF ({orderedSelected.length} pages)
            </button>

            <button
              type="button"
              disabled={orderedSelected.length === 0}
              onClick={() => splitSeparateZip(1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] disabled:opacity-50 text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> 1 PDF Per Page (ZIP)
            </button>

            <div className="inline-flex items-center gap-2 text-xs font-semibold ml-auto">
              <span>Split every</span>
              <input
                type="number"
                min={2}
                max={20}
                value={splitEvery}
                onChange={(e) => setSplitEvery(Math.max(2, Number(e.target.value)))}
                className="w-14 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2 py-1.5 text-center font-bold"
              />
              <button
                type="button"
                disabled={orderedSelected.length === 0}
                onClick={() => splitSeparateZip(splitEvery)}
                className="px-3 py-1.5 rounded-lg border border-[#0f6b56] text-[#0f6b56] dark:text-[#34d399] hover:bg-[#ebf4f1] disabled:opacity-40"
              >
                pages → ZIP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
