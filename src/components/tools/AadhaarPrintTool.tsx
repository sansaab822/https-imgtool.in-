"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { setPngDpi } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function AadhaarPrintTool() {
  const [frontImg, setFrontImg] = useState<HTMLImageElement | null>(null);
  const [backImg, setBackImg] = useState<HTMLImageElement | null>(null);
  const [layout, setLayout] = useState<"side-by-side" | "stacked">("side-by-side");
  const [cardSize, setCardSize] = useState<"cr80" | "large">("cr80");
  const [duplicatePair, setDuplicatePair] = useState(false);
  const [cutBorder, setCutBorder] = useState(true);
  const previewRef = useRef<HTMLCanvasElement>(null);

  const loadSide = (side: "front" | "back") => async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    if (side === "front") setFrontImg(loaded.img);
    else setBackImg(loaded.img);
  };

  const renderA4Sheet = (): HTMLCanvasElement => {
    const sheetW = 2480;
    const sheetH = 3508;
    const c = document.createElement("canvas");
    c.width = sheetW;
    c.height = sheetH;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sheetW, sheetH);

    const cardW = cardSize === "cr80" ? 1011 : 1122;
    const cardH = cardSize === "cr80" ? 638 : 709;
    const gap = layout === "side-by-side" ? 28 : 48;

    const drawPair = (topOffset: number) => {
      if (layout === "side-by-side") {
        const totalW = cardW * 2 + gap;
        const x1 = Math.round((sheetW - totalW) / 2);
        const x2 = x1 + cardW + gap;
        const drawBox = (img: HTMLImageElement | null, x: number, y: number, label: string) => {
          if (img) ctx.drawImage(img, x, y, cardW, cardH);
          else {
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(x, y, cardW, cardH);
            ctx.fillStyle = "#94a3b8";
            ctx.font = "bold 40px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(label, x + cardW / 2, y + cardH / 2);
          }
          if (cutBorder) {
            ctx.strokeStyle = "#94a3b8";
            ctx.setLineDash([12, 8]);
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, cardW, cardH);
            ctx.setLineDash([]);
          }
        };
        drawBox(frontImg, x1, topOffset, "FRONT CARD");
        drawBox(backImg, x2, topOffset, "BACK CARD");
      } else {
        const x = Math.round((sheetW - cardW) / 2);
        const drawBox = (img: HTMLImageElement | null, y: number, label: string) => {
          if (img) ctx.drawImage(img, x, y, cardW, cardH);
          else {
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(x, y, cardW, cardH);
            ctx.fillStyle = "#94a3b8";
            ctx.font = "bold 40px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(label, x + cardW / 2, y + cardH / 2);
          }
          if (cutBorder) {
            ctx.strokeStyle = "#94a3b8";
            ctx.setLineDash([12, 8]);
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, cardW, cardH);
            ctx.setLineDash([]);
          }
        };
        drawBox(frontImg, topOffset, "FRONT CARD");
        drawBox(backImg, topOffset + cardH + gap, "BACK CARD");
      }
    };

    drawPair(240);
    if (duplicatePair) {
      const secondY = layout === "side-by-side" ? 240 + cardH + 220 : 240 + cardH * 2 + 240;
      if (secondY + cardH < sheetH - 120) drawPair(secondY);
    }

    return c;
  };

  useEffect(() => {
    if (!previewRef.current) return;
    const sheet = renderA4Sheet();
    const pv = previewRef.current;
    pv.width = 520;
    pv.height = Math.round((520 / sheet.width) * sheet.height);
    pv.getContext("2d")!.drawImage(sheet, 0, 0, pv.width, pv.height);
  });

  const downloadPng = async () => {
    const sheet = renderA4Sheet();
    const blob = await canvasToBlob(sheet, "image/png", 1);
    const tagged = setPngDpi(new Uint8Array(await blob.arrayBuffer()), 300);
    downloadBlob(new Blob([new Uint8Array(tagged)], { type: "image/png" }), "id-card-a4-300dpi.png");
  };

  const downloadPdf = async () => {
    const sheet = renderA4Sheet();
    const jpgBlob = await canvasToBlob(sheet, "image/jpeg", 0.95);
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // Exact A4 in pt
    const img = await pdfDoc.embedJpg(await jpgBlob.arrayBuffer());
    page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    const pdfBytes = await pdfDoc.save();
    downloadBlob(new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" }), "id-card-a4-print.pdf");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ToolDropzone compact label={frontImg ? "Front Side Loaded (Click to replace)" : "Upload Front Card Image"} hint="Cropped card front" onFiles={loadSide("front")} />
        <ToolDropzone compact label={backImg ? "Back Side Loaded (Click to replace)" : "Upload Back Card Image"} hint="Cropped card back" onFiles={loadSide("back")} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-4 flex justify-center">
          <canvas ref={previewRef} className="max-h-[480px] w-auto rounded shadow bg-white" />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Sheet Arrangement</label>
            <select value={layout} onChange={(e) => setLayout(e.target.value as typeof layout)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
              <option value="side-by-side">Side-by-Side (Fold & Laminate)</option>
              <option value="stacked">Vertical Stacked</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Card Physical Size</label>
            <select value={cardSize} onChange={(e) => setCardSize(e.target.value as typeof cardSize)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
              <option value="cr80">Standard CR80 Wallet (85.6 × 54 mm)</option>
              <option value="large">Enlarged Print (95 × 60 mm)</option>
            </select>
          </div>

          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input type="checkbox" checked={duplicatePair} onChange={(e) => setDuplicatePair(e.target.checked)} className="accent-blue-600" />
            Duplicate 2 sets on one A4 page
          </label>

          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input type="checkbox" checked={cutBorder} onChange={(e) => setCutBorder(e.target.checked)} className="accent-blue-600" />
            Dashed scissor cut borders
          </label>

          <button type="button" onClick={downloadPdf} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
            <FileText className="w-4 h-4" /> Download Exact A4 PDF
          </button>

          <button type="button" onClick={downloadPng} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold">
            <Download className="w-4 h-4" /> Download 300 DPI A4 PNG
          </button>
        </div>
      </div>
    </div>
  );
}
