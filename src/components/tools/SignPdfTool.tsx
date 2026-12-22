"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Eraser, Loader2, PenTool, RotateCcw, Stamp, Type, Upload } from "lucide-react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { downloadBlob, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

interface PlacedStamp {
  id: string;
  pageIndex: number;
  kind: "signature" | "text";
  dataUrl?: string; // PNG transparent dataUrl for signature
  text?: string;
  /** Normalized top-left position 0..1 on displayed PDF page */
  x: number;
  y: number;
  w: number;
  h: number;
}

function cleanSigToTransparent(img: HTMLImageElement, strength = 48): string {
  const maxW = 640;
  const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const samples: number[] = [];
  for (let i = 0; i < d.length; i += 16) samples.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
  samples.sort((a, b) => a - b);
  const paper = samples[Math.floor(samples.length * 0.85)] || 225;
  const cut = Math.max(95, paper - strength);

  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    if (lum >= cut) {
      d[i + 3] = 0;
    } else {
      const alpha = Math.min(255, Math.round(((cut - lum) / cut) * 380));
      d[i] = Math.round(d[i] * 0.45);
      d[i + 1] = Math.round(d[i + 1] * 0.45);
      d[i + 2] = Math.round(d[i + 2] * 0.55);
      d[i + 3] = alpha;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return c.toDataURL("image/png");
}

export function SignPdfTool() {
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("document");
  const [pageCount, setPageCount] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Signature creation drawer state
  const [sigTab, setSigTab] = useState<"draw" | "type" | "upload">("draw");
  const [inkColor, setInkColor] = useState("#0f172a");
  const [typedName, setTypedName] = useState("");
  const [dateStampText, setDateStampText] = useState(() => new Date().toISOString().slice(0, 10));
  const [activeSigUrl, setActiveSigUrl] = useState<string>("");

  const [stamps, setStamps] = useState<PlacedStamp[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const pageCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const dragStateRef = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const pdfDocRef = useRef<any>(null);

  const handlePdfFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setLoadingPdf(true);
    setErrorMsg("");
    setStamps([]);
    try {
      const buf = new Uint8Array(await f.arrayBuffer());
      const pdfjs = await getPdfJs();
      const doc = await pdfjs.getDocument({ data: buf.slice() }).promise;
      pdfDocRef.current = doc;
      setPdfBytes(buf);
      setFileName(stripExtension(f.name));
      setPageCount(doc.numPages);
      setPageIndex(0);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message.toLowerCase().includes("password")
          ? "This PDF is password-protected. Unlock it first inside PDF Unlock Tool, then return to sign it."
          : "Could not open this PDF file. Please verify it is a valid, unlocked PDF."
      );
    } finally {
      setLoadingPdf(false);
    }
  };

  // Render active PDF page onto canvas
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = pageCanvasRef.current;
    if (!doc || !canvas || pageCount === 0) return;
    let cancelled = false;
    (async () => {
      const page = await doc.getPage(pageIndex + 1);
      const viewport = page.getViewport({ scale: 1.5 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d")!;
      await page.render({ canvasContext: ctx, viewport }).promise;
      if (cancelled) return;
    })();
    return () => {
      cancelled = true;
    };
  }, [pageIndex, pageCount]);

  // Draw signature pad handlers
  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = drawCanvasRef.current;
    if (!c) return;
    drawingRef.current = true;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext("2d")!;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(((e.clientX - rect.left) / rect.width) * c.width, ((e.clientY - rect.top) / rect.height) * c.height);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !drawCanvasRef.current) return;
    const c = drawCanvasRef.current;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext("2d")!;
    ctx.lineTo(((e.clientX - rect.left) / rect.width) * c.width, ((e.clientY - rect.top) / rect.height) * c.height);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawingRef.current || !drawCanvasRef.current) return;
    drawingRef.current = false;
    setActiveSigUrl(drawCanvasRef.current.toDataURL("image/png"));
  };

  const clearDrawPad = () => {
    const c = drawCanvasRef.current;
    if (!c) return;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setActiveSigUrl("");
  };

  const makeTypedSignatureUrl = (text: string) => {
    const c = document.createElement("canvas");
    c.width = 560;
    c.height = 160;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = inkColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = 'italic 600 66px Georgia, "Times New Roman", serif';
    ctx.fillText(text.trim() || "Signature", c.width / 2, c.height / 2);
    return c.toDataURL("image/png");
  };

  const placeSignature = () => {
    const url = sigTab === "type" ? makeTypedSignatureUrl(typedName) : activeSigUrl;
    if (!url) return;
    const id = `sig-${Date.now()}`;
    setStamps((prev) => [...prev, { id, pageIndex, kind: "signature", dataUrl: url, x: 0.58, y: 0.78, w: 0.28, h: 0.085 }]);
    setSelectedId(id);
  };

  const placeDateText = () => {
    if (!dateStampText.trim()) return;
    const id = `txt-${Date.now()}`;
    setStamps((prev) => [...prev, { id, pageIndex, kind: "text", text: dateStampText.trim(), x: 0.14, y: 0.81, w: 0.22, h: 0.04 }]);
    setSelectedId(id);
  };

  const exportSignedPdf = async () => {
    if (!pdfBytes) return;
    setSaving(true);
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();

      for (const s of stamps) {
        const page = pages[s.pageIndex];
        if (!page) continue;
        const { width, height } = page.getSize();
        const px = s.x * width;
        const py = height - (s.y + s.h) * height;
        const pw = s.w * width;
        const ph = s.h * height;

        if (s.kind === "signature" && s.dataUrl) {
          const res = await fetch(s.dataUrl);
          const pngBytes = new Uint8Array(await res.arrayBuffer());
          const img = await pdfDoc.embedPng(pngBytes);
          page.drawImage(img, { x: px, y: py, width: pw, height: ph });
        } else if (s.kind === "text" && s.text) {
          page.drawText(s.text, {
            x: px,
            y: py + ph * 0.25,
            size: Math.max(9, Math.min(18, ph * 0.65)),
            font,
            color: rgb(0.08, 0.09, 0.12),
          });
        }
      }

      const outBytes = await pdfDoc.save();
      downloadBlob(new Blob([outBytes.buffer as ArrayBuffer], { type: "application/pdf" }), `${fileName}-signed.pdf`);
    } finally {
      setSaving(false);
    }
  };

  const pageStamps = stamps.filter((s) => s.pageIndex === pageIndex);
  const selectedStamp = stamps.find((s) => s.id === selectedId);

  return (
    <div className="space-y-6">
      {!pdfBytes ? (
        <div className="space-y-3">
          <ToolDropzone
            accept="application/pdf,.pdf"
            label="Drop a contract, offer letter, or rental agreement PDF to sign locally"
            hint="Zero uploads, zero sign-up, zero watermarks — uses pdf-lib inside your browser"
            onFiles={handlePdfFiles}
          />
          {loadingPdf && (
            <p className="flex items-center gap-2 text-xs font-semibold text-[#0f6b56]">
              <Loader2 className="w-4 h-4 animate-spin" /> Rendering PDF preview in browser RAM…
            </p>
          )}
          {errorMsg && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 rounded-lg px-3 py-2 border border-rose-200 dark:border-rose-900">
              {errorMsg}
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left panel: create signature & date stamps */}
          <div className="space-y-4">
            <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 space-y-3">
              <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                {([
                  { id: "draw", label: "Draw", icon: PenTool },
                  { id: "type", label: "Type", icon: Type },
                  { id: "upload", label: "Photo", icon: Upload },
                ] as const).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSigTab(tab.id)}
                      className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border ${
                        sigTab === tab.id
                          ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                          : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold">Ink:</span>
                {["#0f172a", "#1d4ed8", "#0f6b56"].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setInkColor(col)}
                    className={`w-5 h-5 rounded-full border-2 ${inkColor === col ? "border-amber-500 scale-110" : "border-white shadow"}`}
                    style={{ backgroundColor: col }}
                    aria-label={`Ink color ${col}`}
                  />
                ))}
              </div>

              {sigTab === "draw" && (
                <div className="space-y-2">
                  <canvas
                    ref={drawCanvasRef}
                    width={460}
                    height={160}
                    onPointerDown={startDraw}
                    onPointerMove={moveDraw}
                    onPointerUp={endDraw}
                    onPointerLeave={endDraw}
                    className="w-full h-28 bg-white rounded-lg border border-dashed border-[#c4bdb2] cursor-crosshair touch-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button type="button" onClick={clearDrawPad} className="inline-flex items-center gap-1 text-xs font-medium text-[#6f6960] hover:text-rose-600">
                      <Eraser className="w-3.5 h-3.5" /> Clear pad
                    </button>
                    <button type="button" onClick={placeSignature} disabled={!activeSigUrl} className="px-3 py-1.5 rounded-lg bg-[#0f6b56] text-white text-xs font-semibold disabled:opacity-40">
                      Place on Page {pageIndex + 1}
                    </button>
                  </div>
                </div>
              )}

              {sigTab === "type" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    placeholder="Type your full name"
                    className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 text-sm"
                  />
                  <button type="button" onClick={placeSignature} disabled={!typedName.trim()} className="w-full py-2 rounded-lg bg-[#0f6b56] text-white text-xs font-semibold disabled:opacity-40">
                    Place Typed Signature on Page {pageIndex + 1}
                  </button>
                </div>
              )}

              {sigTab === "upload" && (
                <div className="space-y-2">
                  <label className="block cursor-pointer rounded-lg border border-dashed border-[#c4bdb2] bg-white dark:bg-[#1b1a18] p-3 text-center text-xs">
                    Upload photo of signature on paper (auto-transparent!)
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const loaded = await loadImageFromFile(f);
                        setActiveSigUrl(cleanSigToTransparent(loaded.img));
                      }}
                    />
                  </label>
                  {activeSigUrl && (
                    <div className="checkerboard-bg rounded-lg p-2 flex items-center justify-center">
                      <img src={activeSigUrl} alt="Cleaned signature" className="max-h-16 object-contain" />
                    </div>
                  )}
                  <button type="button" onClick={placeSignature} disabled={!activeSigUrl} className="w-full py-2 rounded-lg bg-[#0f6b56] text-white text-xs font-semibold disabled:opacity-40">
                    Place Signature on Page {pageIndex + 1}
                  </button>
                </div>
              )}
            </div>

            {/* Date / text stamp */}
            <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 space-y-2.5 text-xs">
              <p className="font-semibold flex items-center gap-1.5">
                <Stamp className="w-3.5 h-3.5 text-[#0f6b56]" /> Add Date or Initials Stamp
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={dateStampText}
                  onChange={(e) => setDateStampText(e.target.value)}
                  className="flex-1 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5"
                />
                <button type="button" onClick={placeDateText} className="px-3 py-1.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] font-semibold">
                  Add
                </button>
              </div>
            </div>

            {/* Resize selected stamp */}
            {selectedStamp && (
              <div className="rounded-xl border border-[#b9dfd3] bg-[#ebf4f1] dark:bg-[#132922]/70 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between font-semibold">
                  <span>Selected {selectedStamp.kind === "signature" ? "Signature" : "Text"}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setStamps((p) => p.filter((x) => x.id !== selectedStamp.id));
                      setSelectedId(null);
                    }}
                    className="text-rose-700 dark:text-rose-300 underline"
                  >
                    Remove
                  </button>
                </div>
                <label className="block">
                  Scale Width ({Math.round(selectedStamp.w * 100)}%)
                  <input
                    type="range"
                    min={10}
                    max={60}
                    value={Math.round(selectedStamp.w * 100)}
                    onChange={(e) => {
                      const nextW = Number(e.target.value) / 100;
                      const ratio = selectedStamp.h / selectedStamp.w;
                      setStamps((p) =>
                        p.map((x) => (x.id === selectedStamp.id ? { ...x, w: nextW, h: nextW * ratio } : x))
                      );
                    }}
                    className="w-full accent-[#0f6b56]"
                  />
                </label>
              </div>
            )}

            <button
              type="button"
              disabled={stamps.length === 0 || saving}
              onClick={exportSignedPdf}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Download Signed PDF ({stamps.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setPdfBytes(null);
                setPageCount(0);
                setStamps([]);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Open Another PDF
            </button>
          </div>

          {/* Right 2 cols: interactive PDF page canvas */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Drag any placed signature or date box across the page below:</span>
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled={pageIndex === 0}
                  onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
                  className="p-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span>
                  Page {pageIndex + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={pageIndex >= pageCount - 1}
                  onClick={() => setPageIndex((i) => Math.min(pageCount - 1, i + 1))}
                  className="p-1.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-stone-200 dark:bg-stone-900 p-3 flex justify-center overflow-auto">
              <div
                ref={overlayRef}
                className="relative inline-block shadow-lg bg-white"
                onPointerMove={(e) => {
                  const ds = dragStateRef.current;
                  const box = overlayRef.current?.getBoundingClientRect();
                  if (!ds || !box) return;
                  const nx = (e.clientX - box.left) / box.width - ds.dx;
                  const ny = (e.clientY - box.top) / box.height - ds.dy;
                  setStamps((prev) =>
                    prev.map((x) =>
                      x.id === ds.id
                        ? { ...x, x: Math.max(0, Math.min(1 - x.w, nx)), y: Math.max(0, Math.min(1 - x.h, ny)) }
                        : x
                    )
                  );
                }}
                onPointerUp={() => {
                  dragStateRef.current = null;
                }}
                onPointerLeave={() => {
                  dragStateRef.current = null;
                }}
              >
                <canvas ref={pageCanvasRef} className="block max-w-full h-auto" />
                {pageStamps.map((s) => (
                  <div
                    key={s.id}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const box = overlayRef.current?.getBoundingClientRect();
                      if (!box) return;
                      setSelectedId(s.id);
                      dragStateRef.current = {
                        id: s.id,
                        dx: (e.clientX - box.left) / box.width - s.x,
                        dy: (e.clientY - box.top) / box.height - s.y,
                      };
                    }}
                    style={{
                      left: `${s.x * 100}%`,
                      top: `${s.y * 100}%`,
                      width: `${s.w * 100}%`,
                      height: `${s.h * 100}%`,
                    }}
                    className={`absolute cursor-move flex items-center justify-center touch-none select-none ${
                      selectedId === s.id ? "ring-2 ring-[#0f6b56] bg-emerald-500/10" : "ring-1 ring-dashed ring-[#0f6b56]/70"
                    }`}
                  >
                    {s.kind === "signature" && s.dataUrl ? (
                      <img src={s.dataUrl} alt="Placed signature" draggable={false} className="w-full h-full object-contain pointer-events-none" />
                    ) : (
                      <span className="font-bold text-stone-900 text-xs sm:text-sm pointer-events-none truncate">{s.text}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
