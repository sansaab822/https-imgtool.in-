"use client";

import { useState } from "react";
import { Download, Loader2, LockOpen } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { downloadBlob, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

export function PdfUnlockTool() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [scale, setScale] = useState(2.5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = (files: File[]) => {
    setFile(files[0] || null);
    setError("");
  };

  const unlockAndDownload = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const pdfjs = await getPdfJs();
      const loadingTask = pdfjs.getDocument({ data: bytes.slice(), password: password || undefined });
      const srcDoc = await loadingTask.promise;

      const outPdf = await PDFDocument.create();
      for (let i = 1; i <= srcDoc.numPages; i++) {
        const page = await srcDoc.getPage(i);
        const baseVp = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width;
        canvas.height = vp.height;
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;

        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), "image/jpeg", 0.94)
        );
        const img = await outPdf.embedJpg(await blob.arrayBuffer());
        const outPage = outPdf.addPage([baseVp.width, baseVp.height]);
        outPage.drawImage(img, { x: 0, y: 0, width: baseVp.width, height: baseVp.height });
      }

      const outBytes = await outPdf.save();
      downloadBlob(
        new Blob([new Uint8Array(outBytes)], { type: "application/pdf" }),
        `${stripExtension(file.name)}-unlocked.pdf`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not unlock PDF.";
      if (msg.toLowerCase().includes("password")) {
        setError("Incorrect or missing PDF password. Enter the exact authorized password for your document.");
      } else {
        setError(msg);
      }
    }
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone
        accept="application/pdf,.pdf"
        label="Drop your password-protected e-Aadhaar, PAN, or statement PDF"
        hint="Password verification runs strictly offline in your browser"
        onFiles={handleFiles}
      />

      {file && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          <p className="text-sm font-bold">Loaded: {file.name}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="block font-semibold">
              Known PDF Password (leave blank for owner-restricted PDFs)
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter document password..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </label>
            <label className="block font-semibold">
              Output Print Clarity
              <select
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
              >
                <option value={2}>2× Crisp Screen HD</option>
                <option value={2.5}>2.5× Sharp ID / Print (Recommended)</option>
                <option value={3}>3× High-DPI Print</option>
              </select>
            </label>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={unlockAndDownload}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <LockOpen className="w-4 h-4" />}
            {busy ? "Decrypting locally..." : "Unlock & Save Password-Free PDF"}
          </button>
        </div>
      )}
    </div>
  );
}
