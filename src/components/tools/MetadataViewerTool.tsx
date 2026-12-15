"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Download, MapPin, ShieldCheck } from "lucide-react";
import { parseJpegExifFields, type ExifField } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob, formatBytes, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

export function MetadataViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [fields, setFields] = useState<ExifField[]>([]);
  const [previewUrl, setPreviewUrl] = useState("");
  const [cleanedMsg, setCleanedMsg] = useState("");

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setCleanedMsg("");
    const buf = new Uint8Array(await f.arrayBuffer());
    const parsed = parseJpegExifFields(buf);
    const loaded = await loadImageFromFile(f);
    setFile(f);
    setDims({ w: loaded.width, h: loaded.height });
    setPreviewUrl(loaded.objectUrl);
    setFields(parsed);
  };

  const downloadCleanCopy = async () => {
    if (!file) return;
    const loaded = await loadImageFromFile(file);
    const canvas = document.createElement("canvas");
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(loaded.img, 0, 0);
    URL.revokeObjectURL(loaded.objectUrl);

    const isPng = file.name.toLowerCase().endsWith(".png");
    const blob = await canvasToBlob(canvas, isPng ? "image/png" : "image/jpeg", 0.94);
    downloadBlob(blob, `${stripExtension(file.name)}-clean-no-exif.${isPng ? "png" : "jpg"}`);
    setCleanedMsg("Clean metadata-free copy downloaded (all EXIF, GPS, and device headers removed).");
  };

  const hasGps = fields.some((f) => f.group === "GPS");

  return (
    <div className="space-y-6">
      <ToolDropzone label="Drop a smartphone or DSLR photo to inspect hidden EXIF & GPS tags" onFiles={handleFiles} />

      {file && dims && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <img src={previewUrl} alt={file.name} className="w-full max-h-64 object-contain rounded-xl bg-slate-50 dark:bg-slate-950" />
            <div className="text-xs space-y-1">
              <p className="font-bold truncate">{file.name}</p>
              <p className="text-slate-500">{dims.w} × {dims.h} px · {formatBytes(file.size)}</p>
            </div>
            <button
              type="button"
              onClick={downloadCleanCopy}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Strip All EXIF & Download Clean Copy
            </button>
            {cleanedMsg && (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium flex items-start gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{cleanedMsg}</span>
              </p>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            {hasGps ? (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <p className="font-bold">GPS Location Coordinates Found Inside Image</p>
                  <p className="mt-0.5">Strip EXIF metadata before posting this file to public classifieds, forums, or documents.</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>No GPS latitude/longitude coordinates detected inside this file.</span>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold uppercase tracking-wider text-slate-500">
                Extracted EXIF & File Header Tags ({fields.length})
              </div>
              {fields.length === 0 ? (
                <p className="p-5 text-sm text-slate-500">
                  No JPEG EXIF camera/GPS blocks found (common for screenshots, PNGs, WebPs, or WhatsApp-compressed photos).
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {fields.map((field, i) => (
                    <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-4">
                      <span className="font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5">
                        {field.group === "GPS" && <MapPin className="w-3.5 h-3.5 text-amber-500" />}
                        {field.label}
                      </span>
                      <span className="font-mono text-slate-900 dark:text-white text-right break-all">{field.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
