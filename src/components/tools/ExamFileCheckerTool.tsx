"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Download, RotateCcw, Wand2, XCircle } from "lucide-react";
import { detectImageDpi, setJpegDpi } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob, formatBytes, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface PortalSpec {
  id: string;
  label: string;
  w: number;
  h: number;
  strictPixels: boolean;
  minKb: number;
  maxKb: number;
  minDpi: number;
  needLightBg: boolean;
  format: "JPG";
}

const PORTAL_SPECS: PortalSpec[] = [
  { id: "ssc-photo", label: "SSC Photo (CGL / CHSL / MTS)", w: 413, h: 531, strictPixels: false, minKb: 20, maxKb: 50, minDpi: 0, needLightBg: true, format: "JPG" },
  { id: "ibps-photo", label: "IBPS / SBI Photo", w: 200, h: 230, strictPixels: true, minKb: 20, maxKb: 50, minDpi: 0, needLightBg: true, format: "JPG" },
  { id: "ibps-sign", label: "IBPS / SBI Signature", w: 140, h: 60, strictPixels: true, minKb: 10, maxKb: 20, minDpi: 0, needLightBg: true, format: "JPG" },
  { id: "ibps-decl", label: "IBPS Handwritten Declaration", w: 800, h: 400, strictPixels: true, minKb: 50, maxKb: 100, minDpi: 200, needLightBg: true, format: "JPG" },
  { id: "ibps-thumb", label: "IBPS Left Thumb Impression", w: 240, h: 240, strictPixels: true, minKb: 20, maxKb: 50, minDpi: 200, needLightBg: true, format: "JPG" },
  { id: "pan-nsdl-photo", label: "PAN Photo (Protean / NSDL)", w: 213, h: 213, strictPixels: true, minKb: 5, maxKb: 30, minDpi: 300, needLightBg: true, format: "JPG" },
  { id: "pan-uti-sign", label: "PAN Signature (UTIITSL 600 DPI)", w: 1063, h: 472, strictPixels: false, minKb: 5, maxKb: 60, minDpi: 600, needLightBg: true, format: "JPG" },
  { id: "upsc-photo", label: "UPSC Civil Services Photo", w: 550, h: 550, strictPixels: false, minKb: 20, maxKb: 300, minDpi: 0, needLightBg: true, format: "JPG" },
  { id: "neet-photo", label: "NEET / NTA Passport Photo", w: 413, h: 531, strictPixels: false, minKb: 10, maxKb: 200, minDpi: 0, needLightBg: true, format: "JPG" },
  { id: "us-visa", label: "US DS-160 / OCI Visa (2×2 in)", w: 600, h: 600, strictPixels: true, minKb: 20, maxKb: 240, minDpi: 300, needLightBg: true, format: "JPG" },
  { id: "schengen", label: "Schengen / UK Passport (35×45 mm)", w: 413, h: 531, strictPixels: false, minKb: 20, maxKb: 500, minDpi: 300, needLightBg: true, format: "JPG" },
];

function detectMagicFormat(bytes: Uint8Array): string {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "JPEG";
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "PNG";
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[8] === 0x57 && bytes[9] === 0x45) return "WEBP";
  if (bytes.length >= 4 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return "GIF";
  return "OTHER";
}

function measureBorderBrightness(img: HTMLImageElement): number {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0, 64, 64);
  const d = ctx.getImageData(0, 0, 64, 64).data;
  let sum = 0;
  let count = 0;
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 64; x++) {
      const i = (y * 64 + x) * 4;
      sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      count++;
    }
  }
  return Math.round(sum / count);
}

function padJpegCom(bytes: Uint8Array, targetBytes: number): Uint8Array {
  if (bytes.length >= targetBytes || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  let rem = targetBytes - bytes.length;
  const segs: Uint8Array[] = [];
  while (rem > 4) {
    const payloadLen = Math.min(65500, rem - 4);
    const seg = new Uint8Array(4 + payloadLen);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    const len = payloadLen + 2;
    seg[2] = (len >> 8) & 0xff;
    seg[3] = len & 0xff;
    seg.fill(0x20, 4);
    segs.push(seg);
    rem -= seg.length;
  }
  const out = new Uint8Array(bytes.length + segs.reduce((a, s) => a + s.length, 0));
  out.set(bytes.slice(0, 2), 0);
  let off = 2;
  for (const s of segs) {
    out.set(s, off);
    off += s.length;
  }
  out.set(bytes.slice(2), off);
  return out;
}

interface Inspection {
  fileName: string;
  magic: string;
  bytes: number;
  width: number;
  height: number;
  dpi: number | null;
  borderLum: number;
  img: HTMLImageElement;
  url: string;
}

export function ExamFileCheckerTool() {
  const [specId, setSpecId] = useState("ibps-photo");
  const [info, setInfo] = useState<Inspection | null>(null);
  const [fixing, setFixing] = useState(false);

  const spec = PORTAL_SPECS.find((p) => p.id === specId) || PORTAL_SPECS[0];

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const raw = new Uint8Array(await f.arrayBuffer());
    const loaded = await loadImageFromFile(f);
    const dpiInfo = detectImageDpi(raw);
    setInfo({
      fileName: stripExtension(f.name),
      magic: detectMagicFormat(raw),
      bytes: f.size,
      width: loaded.width,
      height: loaded.height,
      dpi: dpiInfo ? dpiInfo.dpiX : null,
      borderLum: measureBorderBrightness(loaded.img),
      img: loaded.img,
      url: loaded.objectUrl,
    });
  };

  const checks = info
    ? [
        {
          name: "Real File Format (Magic Bytes)",
          found: info.magic,
          rule: "True JPEG / JPG",
          status: info.magic === "JPEG" ? "pass" : "fail",
        },
        {
          name: "File Size (Decimal & Binary Safe)",
          found: `${(info.bytes / 1024).toFixed(1)} KB (${formatBytes(info.bytes)})`,
          rule: `${spec.minKb} KB – ${spec.maxKb} KB`,
          status: info.bytes >= spec.minKb * 1024 && info.bytes <= spec.maxKb * 1000 ? "pass" : "fail",
        },
        {
          name: "Pixel Dimensions",
          found: `${info.width} × ${info.height} px`,
          rule: spec.strictPixels ? `${spec.w} × ${spec.h} px exact` : `~${spec.w} × ${spec.h} px (ratio ${(spec.w / spec.h).toFixed(2)})`,
          status: spec.strictPixels
            ? info.width === spec.w && info.height === spec.h
              ? "pass"
              : "fail"
            : Math.abs(info.width / info.height - spec.w / spec.h) <= 0.14
              ? "pass"
              : "warn",
        },
        ...(spec.minDpi > 0
          ? [
              {
                name: "Embedded DPI Header",
                found: info.dpi ? `${info.dpi} DPI` : "Missing / 96 default",
                rule: `${spec.minDpi} DPI`,
                status: info.dpi && info.dpi >= spec.minDpi ? "pass" : "fail",
              },
            ]
          : []),
        {
          name: "Top Border Background Brightness",
          found: `${info.borderLum} / 255`,
          rule: spec.needLightBg ? "≥ 170 (Plain light / white)" : "Any",
          status: !spec.needLightBg || info.borderLum >= 170 ? "pass" : "warn",
        },
      ]
    : [];

  const failCount = checks.filter((c) => c.status === "fail").length;

  const autoFixAndDownload = async () => {
    if (!info) return;
    setFixing(true);
    try {
      const c = document.createElement("canvas");
      c.width = spec.w;
      c.height = spec.h;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, spec.w, spec.h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      // Cover-crop gently favoring top (head clearance)
      const scale = Math.max(spec.w / info.width, spec.h / info.height);
      const cw = spec.w / scale;
      const ch = spec.h / scale;
      const sx = (info.width - cw) / 2;
      const sy = Math.max(0, (info.height - ch) * 0.18);
      ctx.drawImage(info.img, sx, sy, cw, ch, 0, 0, spec.w, spec.h);

      const minBytes = Math.round(spec.minKb * 1024 * 1.08);
      const maxBytes = Math.round(spec.maxKb * 1000 * 0.95);
      let lo = 0.25;
      let hi = 0.97;
      let best = await canvasToBlob(c, "image/jpeg", 0.9);
      if (best.size > maxBytes) {
        for (let i = 0; i < 8; i++) {
          const mid = (lo + hi) / 2;
          const cand = await canvasToBlob(c, "image/jpeg", mid);
          if (cand.size <= maxBytes) {
            best = cand;
            lo = mid;
          } else hi = mid;
        }
      } else {
        const hiBlob = await canvasToBlob(c, "image/jpeg", 0.95);
        best = hiBlob.size <= maxBytes ? hiBlob : best;
      }

      let bytes = setJpegDpi(new Uint8Array(await best.arrayBuffer()), spec.minDpi || 200);
      if (bytes.length < minBytes) bytes = padJpegCom(bytes, minBytes);

      downloadBlob(new Blob([bytes.buffer as ArrayBuffer], { type: "image/jpeg" }), `${info.fileName}-${spec.id}-fixed.jpg`);
    } finally {
      setFixing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <label className="text-xs font-semibold text-[#171614] dark:text-[#f5f3ef] shrink-0">Target Portal / Exam:</label>
        <select
          value={specId}
          onChange={(e) => setSpecId(e.target.value)}
          className="rounded-xl border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3.5 py-2.5 text-sm font-semibold flex-1 max-w-md"
        >
          {PORTAL_SPECS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} ({p.w}×{p.h} px · {p.minKb}–{p.maxKb} KB)
            </option>
          ))}
        </select>
      </div>

      {!info ? (
        <ToolDropzone
          label="Drop any photo, signature, or declaration to run a pre-upload compliance audit"
          hint="Checks real magic bytes, pixel size, KB range, DPI header & background brightness locally"
          onFiles={handleFiles}
        />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            <div className="checkerboard-bg rounded-xl p-4 flex flex-col items-center gap-2">
              <img src={info.url} alt="Uploaded preview" className="max-h-52 rounded shadow object-contain" />
              <p className="text-xs font-medium text-[#6f6960]">{info.fileName}</p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <div
                className={`rounded-xl px-4 py-3 text-sm font-semibold flex items-center gap-2 ${
                  failCount === 0
                    ? "bg-[#ebf4f1] dark:bg-[#132922] text-[#0b4638] dark:text-[#99f6e4]"
                    : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-900"
                }`}
              >
                {failCount === 0 ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                {failCount === 0
                  ? `Passed all required checks for ${spec.label}!`
                  : `${failCount} issue${failCount === 1 ? "" : "s"} found — portal will likely reject this file.`}
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#f2efe9] dark:bg-[#23211e]">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">Check</th>
                      <th className="py-2.5 px-3 font-semibold">Your File</th>
                      <th className="py-2.5 px-3 font-semibold">Portal Rule</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ece7de] dark:divide-[#26231f]">
                    {checks.map((c) => (
                      <tr key={c.name}>
                        <td className="py-2.5 px-3 font-medium">{c.name}</td>
                        <td className="py-2.5 px-3 font-mono">{c.found}</td>
                        <td className="py-2.5 px-3 text-[#6f6960] dark:text-[#9e968b]">{c.rule}</td>
                        <td className="py-2.5 px-3">
                          {c.status === "pass" && (
                            <span className="inline-flex items-center gap-1 text-[#0f6b56] dark:text-[#34d399] font-semibold">
                              <CheckCircle2 className="w-4 h-4" /> Pass
                            </span>
                          )}
                          {c.status === "warn" && (
                            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                              <AlertTriangle className="w-4 h-4" /> Check
                            </span>
                          )}
                          {c.status === "fail" && (
                            <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold">
                              <XCircle className="w-4 h-4" /> Fail
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={fixing}
                  onClick={autoFixAndDownload}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
                >
                  {failCount > 0 ? <Wand2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                  {fixing ? "Fixing…" : failCount > 0 ? "1-Click Auto-Fix & Download JPG" : "Download Fresh Compliant JPG"}
                </button>
                <button
                  type="button"
                  onClick={() => setInfo(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Check Another File
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
