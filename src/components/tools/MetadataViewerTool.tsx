"use client";

import { useState } from "react";
import { AlertTriangle, Archive, CheckCircle2, Download, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import { parseJpegExifFields, type ExifField } from "@/lib/binaryTools";
import {
  canvasToBlob,
  downloadAsZip,
  downloadBlob,
  formatBytes,
  loadImageFromFile,
  stripExtension,
} from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface AuditedPhoto {
  id: string;
  file: File;
  w: number;
  h: number;
  previewUrl: string;
  fields: ExifField[];
  hasGps: boolean;
  cleanSavedBytes?: number;
}

export function MetadataViewerTool() {
  const [items, setItems] = useState<AuditedPhoto[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    setBusy(true);
    const audited: AuditedPhoto[] = [];
    for (const f of files) {
      try {
        const buf = new Uint8Array(await f.arrayBuffer());
        const parsed = parseJpegExifFields(buf);
        const loaded = await loadImageFromFile(f);
        audited.push({
          id: `${f.name}-${Math.random()}`,
          file: f,
          w: loaded.width,
          h: loaded.height,
          previewUrl: loaded.objectUrl,
          fields: parsed,
          hasGps: parsed.some((x) => x.group === "GPS"),
        });
      } catch {
        // skip undecodable files
      }
    }
    setItems(audited);
    setActiveId(audited[0]?.id || null);
    setBusy(false);
  };

  const makeCleanBlob = async (item: AuditedPhoto): Promise<{ blob: Blob; ext: string }> => {
    const loaded = await loadImageFromFile(item.file);
    const canvas = document.createElement("canvas");
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext("2d")!;
    const lower = item.file.name.toLowerCase();
    const isPng = lower.endsWith(".png");
    const isWebp = lower.endsWith(".webp");
    if (!isPng && !isWebp) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(loaded.img, 0, 0);
    URL.revokeObjectURL(loaded.objectUrl);

    const mime = isPng ? "image/png" : isWebp ? "image/webp" : "image/jpeg";
    const ext = isPng ? "png" : isWebp ? "webp" : "jpg";
    const blob = await canvasToBlob(canvas, mime, 0.94);
    return { blob, ext };
  };

  const downloadCleanSingle = async (item: AuditedPhoto) => {
    const { blob, ext } = await makeCleanBlob(item);
    downloadBlob(blob, `${stripExtension(item.file.name)}-clean-no-exif.${ext}`);
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, cleanSavedBytes: Math.max(0, x.file.size - blob.size) } : x))
    );
  };

  const scrubAllZip = async () => {
    setBusy(true);
    const entries: Array<{ name: string; blob: Blob }> = [];
    for (const item of items) {
      const { blob, ext } = await makeCleanBlob(item);
      entries.push({ name: `${stripExtension(item.file.name)}-clean.${ext}`, blob });
    }
    await downloadAsZip(entries, "imgtool-exif-cleaned-photos.zip");
    setBusy(false);
  };

  const active = items.find((i) => i.id === activeId) || items[0] || null;
  const gpsCount = items.filter((i) => i.hasGps).length;

  // Attempt extracting clean decimal GPS pair for optional user-initiated map check
  const extractOsmUrl = (fields: ExifField[]): string | null => {
    const latStr = fields.find((f) => /lat/i.test(f.label))?.value || "";
    const lonStr = fields.find((f) => /lon|lng/i.test(f.label))?.value || "";
    const latNum = parseFloat(latStr);
    const lonNum = parseFloat(lonStr);
    if (Number.isFinite(latNum) && Number.isFinite(lonNum) && Math.abs(latNum) <= 90 && Math.abs(lonNum) <= 180) {
      const lat = /S/i.test(latStr) ? -Math.abs(latNum) : latNum;
      const lon = /W/i.test(lonStr) ? -Math.abs(lonNum) : lonNum;
      return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <ToolDropzone
        multiple
        label="Drop 1 or multiple photos to audit hidden EXIF, camera & GPS location tags"
        hint="Batch scan + one-click Clean All ZIP — nothing leaves your device"
        onFiles={handleFiles}
      />

      {busy && <p className="text-xs font-semibold text-[#0f6b56]">Inspecting binary headers locally...</p>}

      {items.length > 0 && (
        <div className="space-y-5">
          {/* Batch Privacy Summary */}
          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
              {gpsCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-[#b45309]">
                  <AlertTriangle className="w-4 h-4" />
                  {gpsCount} of {items.length} photo(s) contain hidden GPS coordinates
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[#0f6b56]">
                  <ShieldCheck className="w-4 h-4" />
                  No GPS tags detected across {items.length} photo(s)
                </span>
              )}
            </div>

            {items.length > 1 && (
              <button
                type="button"
                disabled={busy}
                onClick={scrubAllZip}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-xs font-semibold"
              >
                <Archive className="w-3.5 h-3.5" /> Scrub All &amp; Download Clean ZIP
              </button>
            )}
          </div>

          {/* Thumbnail selector when batch > 1 */}
          {items.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {items.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setActiveId(it.id)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                    active?.id === it.id
                      ? "border-[#0f6b56] bg-[#ebf4f1] dark:bg-[#132922]"
                      : "border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]"
                  }`}
                >
                  <img src={it.previewUrl} alt="" className="w-6 h-6 rounded object-cover" />
                  <span className="max-w-[120px] truncate">{it.file.name}</span>
                  <span className={`w-2 h-2 rounded-full ${it.hasGps ? "bg-[#b45309]" : "bg-[#0f6b56]"}`} />
                </button>
              ))}
            </div>
          )}

          {active && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 space-y-3 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-4">
                <img src={active.previewUrl} alt={active.file.name} className="w-full max-h-60 object-contain rounded-lg bg-[#faf9f7] dark:bg-[#161513]" />
                <div className="text-xs space-y-1">
                  <p className="font-semibold truncate">{active.file.name}</p>
                  <p className="text-[#6f6960]">{active.w} × {active.h} px · {formatBytes(active.file.size)}</p>
                </div>

                <button
                  type="button"
                  onClick={() => downloadCleanSingle(active)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-xs sm:text-sm font-semibold"
                >
                  <Download className="w-4 h-4" /> Strip EXIF &amp; Save Clean Copy
                </button>

                {active.cleanSavedBytes !== undefined && (
                  <p className="text-xs text-[#0f6b56] font-medium flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Saved clean copy (all APP1/GPS/thumbnail headers wiped).</span>
                  </p>
                )}
              </div>

              <div className="lg:col-span-8 space-y-4">
                {active.hasGps && (
                  <div className="rounded-xl bg-[#fbf6ea] dark:bg-[#231b11] border border-[#ebd9b8] dark:border-[#533c1b] p-3.5 flex flex-wrap items-start justify-between gap-3 text-xs text-[#78350f] dark:text-[#fcd34d]">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">GPS coordinates embedded inside this file</p>
                        <p className="mt-0.5">Strip metadata before sharing on marketplaces, forums, or documents.</p>
                      </div>
                    </div>
                    {extractOsmUrl(active.fields) && (
                      <a
                        href={extractOsmUrl(active.fields)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold underline shrink-0"
                      >
                        Preview pin <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#e5e0d7] dark:border-[#2f2c27] bg-[#f2efe9] dark:bg-[#23211e] text-xs font-semibold uppercase tracking-wider text-[#57534e]">
                    Header &amp; EXIF Tags ({active.fields.length})
                  </div>
                  {active.fields.length === 0 ? (
                    <p className="p-5 text-sm text-[#6f6960]">
                      No JPEG EXIF camera or GPS blocks found (typical for PNGs, screenshots, WebP, or chat-compressed images).
                    </p>
                  ) : (
                    <div className="divide-y divide-[#ece7de] dark:divide-[#26231f] text-xs">
                      {active.fields.map((field, i) => (
                        <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-4">
                          <span className="font-semibold text-[#4a4640] dark:text-[#cfc9bf] inline-flex items-center gap-1.5">
                            {field.group === "GPS" && <MapPin className="w-3.5 h-3.5 text-[#b45309]" />}
                            {field.label}
                          </span>
                          <span className="font-mono text-[#171614] dark:text-[#f5f3ef] text-right break-all">{field.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
