"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, EyeOff, FileText, Lock } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { setPngDpi } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

function loadImg(file: File): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = url;
  });
}

export function AadhaarPrintTool() {
  const [frontCanvas, setFrontCanvas] = useState<HTMLCanvasElement | null>(null);
  const [backCanvas, setBackCanvas] = useState<HTMLCanvasElement | null>(null);
  const [pdfPassword, setPdfPassword] = useState("");
  const [pdfError, setPdfError] = useState("");
  const [layout, setLayout] = useState<"side-by-side" | "stacked">("side-by-side");
  const [cardSize, setCardSize] = useState<"cr80" | "large">("cr80");
  const [setsCount, setSetsCount] = useState<1 | 2 | 4>(1);
  const [cutBorder, setCutBorder] = useState(true);
  const [maskFront, setMaskFront] = useState(false);
  const [watermarkText, setWatermarkText] = useState("");
  const previewRef = useRef<HTMLCanvasElement>(null);

  const imageToCardCanvas = (img: HTMLImageElement, sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight) => {
    const c = document.createElement("canvas");
    c.width = 1011;
    c.height = 638;
    c.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  };

  const handleFrontDrop = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setPdfError("");

    if (f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")) {
      try {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const pdfjs = await getPdfJs();
        const doc = await pdfjs.getDocument({
          data: bytes,
          password: pdfPassword.trim() || undefined,
        }).promise;
        const page = await doc.getPage(1);
        const vp = page.getViewport({ scale: 3.0 });
        const full = document.createElement("canvas");
        full.width = Math.round(vp.width);
        full.height = Math.round(vp.height);
        const ctx = full.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, full.width, full.height);
        await page.render({ canvasContext: ctx, viewport: vp, canvas: full }).promise;

        // Auto-extract bottom e-Aadhaar cut-strip (front left, back right)
        const stripY = Math.round(full.height * 0.72);
        const stripH = Math.round(full.height * 0.25);
        const midX = Math.round(full.width * 0.5);

        const fCard = document.createElement("canvas");
        fCard.width = 1011;
        fCard.height = 638;
        fCard.getContext("2d")!.drawImage(full, Math.round(full.width * 0.045), stripY, Math.round(midX - full.width * 0.055), stripH, 0, 0, 1011, 638);

        const bCard = document.createElement("canvas");
        bCard.width = 1011;
        bCard.height = 638;
        bCard.getContext("2d")!.drawImage(full, Math.round(midX + full.width * 0.01), stripY, Math.round(midX - full.width * 0.055), stripH, 0, 0, 1011, 638);

        setFrontCanvas(fCard);
        setBackCanvas(bCard);
      } catch {
        setPdfError("Could not open PDF. If it is password-protected e-Aadhaar, enter your 8-char password above (first 4 uppercase name letters + birth year) and drop again.");
      }
      return;
    }

    const img = await loadImg(f);
    setFrontCanvas(imageToCardCanvas(img));
  };

  const handleBackDrop = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const img = await loadImg(f);
    setBackCanvas(imageToCardCanvas(img));
  };

  const renderA4Sheet = useCallback((): HTMLCanvasElement => {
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
    const gap = layout === "side-by-side" ? 28 : 44;

    const drawBox = (src: HTMLCanvasElement | null, x: number, y: number, label: string, isFront: boolean) => {
      if (src) {
        ctx.drawImage(src, x, y, cardW, cardH);
        // Optional Masked Aadhaar blackout across the standard bottom number strip (first 8 digits)
        if (isFront && maskFront) {
          ctx.fillStyle = "#000000";
          ctx.fillRect(x + Math.round(cardW * 0.24), y + Math.round(cardH * 0.78), Math.round(cardW * 0.34), Math.round(cardH * 0.1));
        }
      } else {
        ctx.fillStyle = "#f5f4f0";
        ctx.fillRect(x, y, cardW, cardH);
        ctx.fillStyle = "#9e968b";
        ctx.font = "600 36px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(label, x + cardW / 2, y + cardH / 2);
      }

      if (watermarkText.trim()) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, cardW, cardH);
        ctx.clip();
        ctx.translate(x + cardW / 2, y + cardH / 2);
        ctx.rotate(-0.28);
        ctx.fillStyle = "rgba(15, 107, 86, 0.28)";
        ctx.font = "bold 36px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(watermarkText.trim().toUpperCase(), 0, 0, cardW * 0.95);
        ctx.restore();
      }

      if (cutBorder) {
        ctx.strokeStyle = "#9e968b";
        ctx.setLineDash([12, 8]);
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, cardW, cardH);
        ctx.setLineDash([]);
      }
    };

    const rowHeight = layout === "side-by-side" ? cardH : cardH * 2 + gap;
    const rowSpacing = 90;

    for (let s = 0; s < setsCount; s++) {
      const topOffset = 180 + s * (rowHeight + rowSpacing);
      if (topOffset + rowHeight > sheetH - 60) break;

      if (layout === "side-by-side") {
        const totalW = cardW * 2 + gap;
        const x1 = Math.round((sheetW - totalW) / 2);
        drawBox(frontCanvas, x1, topOffset, "FRONT CARD", true);
        drawBox(backCanvas, x1 + cardW + gap, topOffset, "BACK CARD", false);
      } else {
        const x = Math.round((sheetW - cardW) / 2);
        drawBox(frontCanvas, x, topOffset, "FRONT CARD", true);
        drawBox(backCanvas, x, topOffset + cardH + gap, "BACK CARD", false);
      }
    }

    return c;
  }, [backCanvas, cardSize, cutBorder, frontCanvas, layout, maskFront, setsCount, watermarkText]);

  useEffect(() => {
    if (!previewRef.current) return;
    const sheet = renderA4Sheet();
    const pv = previewRef.current;
    pv.width = 520;
    pv.height = Math.round((520 / sheet.width) * sheet.height);
    pv.getContext("2d")!.drawImage(sheet, 0, 0, pv.width, pv.height);
  }, [renderA4Sheet]);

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
    const page = pdfDoc.addPage([595.28, 841.89]);
    const img = await pdfDoc.embedJpg(await jpgBlob.arrayBuffer());
    page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    const pdfBytes = await pdfDoc.save();
    downloadBlob(new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" }), "id-card-a4-print.pdf");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 flex flex-wrap items-center gap-3 text-xs">
        <Lock className="w-4 h-4 text-[#0f6b56] shrink-0" />
        <span className="font-semibold">Optional e-Aadhaar PDF password (kept 100% in RAM):</span>
        <input
          type="password"
          value={pdfPassword}
          onChange={(e) => setPdfPassword(e.target.value)}
          placeholder="e.g. RAVI1995"
          className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-1.5 font-mono w-40"
        />
        <span className="text-[#6f6960]">Auto-extracts bottom front &amp; back cut-strip when dropping PDF.</span>
      </div>

      {pdfError && (
        <div className="rounded-xl border border-[#ebd9b8] bg-[#fbf6ea] px-4 py-3 text-xs text-[#78350f] font-medium">
          {pdfError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ToolDropzone
          compact
          accept="image/*,application/pdf,.pdf"
          label={frontCanvas ? "Front / e-Aadhaar Loaded (Click to replace)" : "Drop e-Aadhaar PDF or Front Card Image"}
          hint="Zero cloud uploads — auto-splits PDF"
          onFiles={handleFrontDrop}
        />
        <ToolDropzone
          compact
          accept="image/*"
          label={backCanvas ? "Back Side Loaded (Click to replace)" : "Drop Back Card Image (Optional if PDF)"}
          hint="Cropped ID back side"
          onFiles={handleBackDrop}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#f2efe9] dark:bg-[#1b1a18] p-4 flex justify-center">
          <canvas ref={previewRef} className="max-h-[500px] w-auto rounded shadow bg-white" />
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block font-semibold">
              Arrangement
              <select value={layout} onChange={(e) => setLayout(e.target.value as typeof layout)} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2 font-semibold">
                <option value="side-by-side">Side-by-Side</option>
                <option value="stacked">Stacked Vertical</option>
              </select>
            </label>
            <label className="block font-semibold">
              Sets on A4
              <select value={setsCount} onChange={(e) => setSetsCount(Number(e.target.value) as 1 | 2 | 4)} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2 font-semibold">
                <option value={1}>1 Pair</option>
                <option value={2}>2 Pairs</option>
                <option value={4}>4 Pairs (Side-by-side)</option>
              </select>
            </label>
          </div>

          <label className="block font-semibold">
            Physical Card Size
            <select value={cardSize} onChange={(e) => setCardSize(e.target.value as typeof cardSize)} className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 font-semibold">
              <option value="cr80">Standard CR80 Wallet (85.6 × 54 mm)</option>
              <option value="large">Slightly Larger (95 × 60 mm)</option>
            </select>
          </label>

          <label className="block font-semibold">
            Purpose Watermark (Recommended for KYC copies)
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder="e.g. For Rental Agreement Dec 2026"
              className="mt-1 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2"
            />
          </label>

          <label className="flex items-center gap-2 font-semibold cursor-pointer text-[#b45309]">
            <input type="checkbox" checked={maskFront} onChange={(e) => setMaskFront(e.target.checked)} className="accent-[#171614]" />
            <EyeOff className="w-3.5 h-3.5 shrink-0" />
            Mask lower ID strip (irreversible blackout box)
          </label>

          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input type="checkbox" checked={cutBorder} onChange={(e) => setCutBorder(e.target.checked)} className="accent-[#0f6b56]" />
            Show dashed scissor cut borders
          </label>

          <button type="button" onClick={downloadPdf} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold">
            <FileText className="w-4 h-4" /> Download Exact A4 PDF
          </button>

          <button type="button" onClick={downloadPng} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] text-sm font-semibold">
            <Download className="w-4 h-4" /> Download 300 DPI A4 PNG
          </button>
        </div>
      </div>
    </div>
  );
}
