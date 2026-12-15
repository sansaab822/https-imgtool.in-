"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Archive, Check, Copy } from "lucide-react";
import { buildMultiSizeIco } from "@/lib/binaryTools";
import { canvasToBlob, downloadBlob, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

const ICON_SIZES = [16, 32, 48, 180, 192, 512];

export function FaviconGeneratorTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [siteName, setSiteName] = useState("My Website");
  const [paddingPct, setPaddingPct] = useState(8);
  const [radiusPct, setRadiusPct] = useState(18);
  const [bgFill, setBgFill] = useState("transparent");
  const [previews, setPreviews] = useState<Array<{ size: number; url: string }>>([]);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const renderIconCanvas = (source: HTMLImageElement, size: number) => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d")!;

    if (bgFill !== "transparent") {
      ctx.fillStyle = bgFill;
      if (radiusPct > 0) {
        ctx.beginPath();
        ctx.roundRect(0, 0, size, size, (size * radiusPct) / 100);
        ctx.fill();
        ctx.clip();
      } else {
        ctx.fillRect(0, 0, size, size);
      }
    } else if (radiusPct > 0) {
      ctx.beginPath();
      ctx.roundRect(0, 0, size, size, (size * radiusPct) / 100);
      ctx.clip();
    }

    const pad = (size * paddingPct) / 100;
    const avail = size - pad * 2;
    const scale = Math.min(avail / source.naturalWidth, avail / source.naturalHeight);
    const dw = source.naturalWidth * scale;
    const dh = source.naturalHeight * scale;
    ctx.drawImage(source, (size - dw) / 2, (size - dh) / 2, dw, dh);
    return c;
  };

  const regeneratePreviews = (source: HTMLImageElement) => {
    const list = [16, 32, 180, 192].map((s) => ({
      size: s,
      url: renderIconCanvas(source, s).toDataURL("image/png"),
    }));
    setPreviews(list);
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    regeneratePreviews(loaded.img);
  };

  const downloadBundleZip = async () => {
    if (!imgEl) return;
    const zip = new JSZip();
    const icoEntries: Array<{ size: number; png: Uint8Array }> = [];

    for (const size of ICON_SIZES) {
      const c = renderIconCanvas(imgEl, size);
      const blob = await canvasToBlob(c, "image/png", 1);
      const arr = new Uint8Array(await blob.arrayBuffer());

      if ([16, 32, 48].includes(size)) {
        icoEntries.push({ size, png: arr });
      }
      const fname =
        size === 180
          ? "apple-touch-icon.png"
          : size >= 192
          ? `android-chrome-${size}x${size}.png`
          : `favicon-${size}x${size}.png`;
      zip.file(fname, arr);
    }

    const icoBlob = buildMultiSizeIco(icoEntries);
    zip.file("favicon.ico", await icoBlob.arrayBuffer());
    zip.file(
      "site.webmanifest",
      JSON.stringify(
        {
          name: siteName,
          short_name: siteName,
          icons: [
            { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
          ],
          theme_color: "#2563eb",
          background_color: "#ffffff",
          display: "standalone",
        },
        null,
        2
      )
    );

    const out = await zip.generateAsync({ type: "blob" });
    downloadBlob(out, "favicon-icon-pack.zip");
  };

  const htmlSnippet = `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">`;

  return (
    <div className="space-y-6">
      <ToolDropzone label="Drop a square logo PNG or SVG (512×512+ recommended)" onFiles={handleFiles} />

      {imgEl && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
            <label className="block font-semibold">
              App / Site Name (for Manifest)
              <input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-medium" />
            </label>

            <label className="block font-semibold">
              Inner Padding: {paddingPct}%
              <input type="range" min={0} max={28} value={paddingPct} onChange={(e) => { setPaddingPct(Number(e.target.value)); regeneratePreviews(imgEl); }} className="w-full accent-blue-600 mt-1" />
            </label>

            <label className="block font-semibold">
              Corner Radius: {radiusPct}%
              <input type="range" min={0} max={50} value={radiusPct} onChange={(e) => { setRadiusPct(Number(e.target.value)); regeneratePreviews(imgEl); }} className="w-full accent-blue-600 mt-1" />
            </label>

            <div className="flex items-center justify-between">
              <span className="font-semibold">Icon Background:</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setBgFill("transparent"); regeneratePreviews(imgEl); }} className={`px-2.5 py-1 rounded-lg border ${bgFill === "transparent" ? "bg-blue-600 text-white border-blue-600" : "bg-white dark:bg-slate-950"}`}>Transparent</button>
                <button type="button" onClick={() => { setBgFill("#ffffff"); regeneratePreviews(imgEl); }} className={`px-2.5 py-1 rounded-lg border ${bgFill === "#ffffff" ? "bg-blue-600 text-white border-blue-600" : "bg-white dark:bg-slate-950"}`}>White</button>
                <input type="color" value={bgFill === "transparent" ? "#2563eb" : bgFill} onChange={(e) => { setBgFill(e.target.value); regeneratePreviews(imgEl); }} className="w-7 h-7 rounded cursor-pointer" />
              </div>
            </div>

            <button type="button" onClick={downloadBundleZip} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              <Archive className="w-4 h-4" /> Download Full Favicon ZIP (.ico + PNGs + Manifest)
            </button>
          </div>

          <div className="space-y-4">
            <div className="checkerboard-bg rounded-2xl p-4 flex flex-wrap items-end justify-around gap-4">
              {previews.map((p) => (
                <div key={p.size} className="flex flex-col items-center gap-1.5">
                  <img src={p.url} alt={`${p.size}px`} style={{ width: Math.min(72, Math.max(24, p.size)), height: Math.min(72, Math.max(24, p.size)) }} className="rounded shadow-sm" />
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">{p.size}×{p.size}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Paste inside &lt;head&gt;</span>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(htmlSnippet);
                    setCopiedHtml(true);
                    setTimeout(() => setCopiedHtml(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold"
                >
                  {copiedHtml ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedHtml ? "Copied" : "Copy HTML"}
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed">{htmlSnippet}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
