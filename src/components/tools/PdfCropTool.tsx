"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { downloadBlob, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

export function PdfCropTool() {
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("cropped");
  const [numPages, setNumPages] = useState(0);
  const [pageIdx, setPageIdx] = useState(1);
  const [previewUrl, setPreviewUrl] = useState("");
  const [margins, setMargins] = useState({ top: 5, right: 5, bottom: 5, left: 5 });
  const [scope, setScope] = useState<"all" | "current">("all");
  const [busy, setBusy] = useState(false);

  const renderPagePreview = async (bytes: Uint8Array, pNum: number) => {
    setBusy(true);
    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
    const page = await doc.getPage(pNum);
    const vp = page.getViewport({ scale: 1.35 });
    const c = document.createElement("canvas");
    c.width = vp.width;
    c.height = vp.height;
    await page.render({ canvasContext: c.getContext("2d")!, viewport: vp, canvas: c }).promise;
    setPreviewUrl(c.toDataURL("image/png"));
    setNumPages(doc.numPages);
    setBusy(false);
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFileName(stripExtension(f.name));
    const bytes = new Uint8Array(await f.arrayBuffer());
    setRawBytes(bytes);
    setPageIdx(1);
    await renderPagePreview(bytes, 1);
  };

  useEffect(() => {
    if (rawBytes) {
      renderPagePreview(rawBytes, pageIdx);
    }
  }, [pageIdx]);

  const exportCroppedPdf = async () => {
    if (!rawBytes) return;
    const pdf = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const pages = pdf.getPages();

    pages.forEach((p, idx) => {
      if (scope === "current" && idx + 1 !== pageIdx) return;
      const box = p.getCropBox() || p.getMediaBox();
      const l = (margins.left / 100) * box.width;
      const r = (margins.right / 100) * box.width;
      const t = (margins.top / 100) * box.height;
      const b = (margins.bottom / 100) * box.height;
      const newW = Math.max(20, box.width - l - r);
      const newH = Math.max(20, box.height - t - b);
      p.setCropBox(box.x + l, box.y + b, newW, newH);
      p.setMediaBox(box.x + l, box.y + b, newW, newH);
    });

    const outBytes = await pdf.save();
    downloadBlob(new Blob([new Uint8Array(outBytes)], { type: "application/pdf" }), `${fileName}-cropped.pdf`);
  };

  return (
    <div className="space-y-6">
      {!rawBytes ? (
        <ToolDropzone accept="application/pdf,.pdf" label="Drop a PDF to visually crop white margins & thermal labels" onFiles={handleFiles} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Page {pageIdx} of {numPages}</span>
              <div className="flex gap-2">
                <button type="button" disabled={pageIdx <= 1} onClick={() => setPageIdx((p) => p - 1)} className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 inline-flex items-center gap-1">
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button type="button" disabled={pageIdx >= numPages} onClick={() => setPageIdx((p) => p + 1)} className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 inline-flex items-center gap-1">
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="checkerboard-bg rounded-2xl p-4 flex justify-center">
              {busy ? (
                <div className="py-20 flex items-center gap-2 text-sm text-blue-600 font-semibold">
                  <Loader2 className="w-4 h-4 animate-spin" /> Rendering page...
                </div>
              ) : (
                <div className="relative inline-block shadow">
                  <img src={previewUrl} alt="PDF preview" className="max-h-[460px] w-auto block bg-white" />
                  <div
                    className="absolute border-2 border-blue-600 pointer-events-none"
                    style={{
                      top: `${margins.top}%`,
                      right: `${margins.right}%`,
                      bottom: `${margins.bottom}%`,
                      left: `${margins.left}%`,
                      boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.45)",
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            {(["top", "bottom", "left", "right"] as const).map((side) => (
              <label key={side} className="block font-semibold capitalize">
                Trim {side}: {margins[side]}%
                <input
                  type="range"
                  min={0}
                  max={45}
                  value={margins[side]}
                  onChange={(e) => setMargins((m) => ({ ...m, [side]: Number(e.target.value) }))}
                  className="w-full accent-blue-600 mt-1"
                />
              </label>
            ))}

            <div>
              <label className="block font-semibold mb-1">Apply Crop Scope</label>
              <select value={scope} onChange={(e) => setScope(e.target.value as typeof scope)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                <option value="all">Apply to All {numPages} Pages</option>
                <option value="current">Current Page ({pageIdx}) Only</option>
              </select>
            </div>

            <button type="button" onClick={exportCroppedPdf} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              <Download className="w-4 h-4" /> Download Cropped PDF
            </button>

            <button type="button" onClick={() => setRawBytes(null)} className="w-full py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
              Open Another PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
