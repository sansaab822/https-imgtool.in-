"use client";

import { useEffect, useState } from "react";
import { Archive, Check, Download, RotateCcw } from "lucide-react";
import { buildMultiSizeIco } from "@/lib/binaryTools";
import { canvasToBlob, downloadAsZip, downloadBlob, formatBytes, loadImageFromFile, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

const ALL_SIZES = [16, 32, 48, 64, 128, 256] as const;

export function PngToIcoTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("favicon");
  const [selectedSizes, setSelectedSizes] = useState<number[]>([16, 32, 48, 64]);
  const [paddingPct, setPaddingPct] = useState(4);
  const [radiusPct, setRadiusPct] = useState(0);
  const [bgFill, setBgFill] = useState<"transparent" | "color">("transparent");
  const [bgColor, setBgColor] = useState("#0f6b56");
  const [fitMode, setFitMode] = useState<"contain" | "cover">("contain");
  const [tabPreviewUrl, setTabPreviewUrl] = useState("");
  const [icoSize, setIcoSize] = useState(0);

  const renderSize = (src: HTMLImageElement, size: number) => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (radiusPct > 0) {
      ctx.beginPath();
      ctx.roundRect(0, 0, size, size, (size * radiusPct) / 100);
      ctx.clip();
    }
    if (bgFill === "color") {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);
    }

    const pad = (size * paddingPct) / 100;
    const avail = Math.max(2, size - pad * 2);
    const scale =
      fitMode === "cover"
        ? Math.max(avail / src.naturalWidth, avail / src.naturalHeight)
        : Math.min(avail / src.naturalWidth, avail / src.naturalHeight);
    const dw = src.naturalWidth * scale;
    const dh = src.naturalHeight * scale;
    ctx.drawImage(src, (size - dw) / 2, (size - dh) / 2, dw, dh);
    return c;
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const loaded = await loadImageFromFile(f);
    setImgEl(loaded.img);
    setFileName(stripExtension(f.name) || "favicon");
  };

  const buildIcoData = async () => {
    if (!imgEl || selectedSizes.length === 0) return null;
    const sorted = [...selectedSizes].sort((a, b) => a - b);
    const layers: Array<{ size: number; png: Uint8Array; blob: Blob }> = [];
    for (const s of sorted) {
      const c = renderSize(imgEl, s);
      const blob = await canvasToBlob(c, "image/png", 1);
      const arr = new Uint8Array(await blob.arrayBuffer());
      layers.push({ size: s, png: arr, blob });
    }
    const icoBlob = buildMultiSizeIco(layers.map((l) => ({ size: l.size, png: l.png })));
    return { icoBlob, layers };
  };

  useEffect(() => {
    if (!imgEl || selectedSizes.length === 0) {
      setIcoSize(0);
      return;
    }
    let cancelled = false;
    const update = async () => {
      setTabPreviewUrl(renderSize(imgEl, 32).toDataURL("image/png"));
      const built = await buildIcoData();
      if (!cancelled && built) setIcoSize(built.icoBlob.size);
    };
    const t = setTimeout(update, 120);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgEl, selectedSizes, paddingPct, radiusPct, bgFill, bgColor, fitMode]);

  const toggleSize = (s: number) => {
    setSelectedSizes((prev) =>
      prev.includes(s) ? (prev.length > 1 ? prev.filter((x) => x !== s) : prev) : [...prev, s].sort((a, b) => a - b)
    );
  };

  return (
    <div className="space-y-6">
      {!imgEl ? (
        <ToolDropzone
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/*,.heic"
          label="Drop a PNG, JPG, SVG, or logo to create a real multi-size .ICO file"
          hint="Builds genuine binary ICONDIR layers (16–256 px) directly in your browser"
          onFiles={handleFiles}
        />
      ) : (
        <div className="space-y-5">
          {/* Layer size selector */}
          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-4 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#171614] dark:text-[#f5f3ef] mb-2">
                Icon Layers Embedded Inside favicon.ico
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_SIZES.map((s) => {
                  const active = selectedSizes.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSize(s)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        active
                          ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                          : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      {s}×{s} px
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#6f6960] dark:text-[#9e968b] mt-1.5">
                Include <strong>16, 32, and 48 px</strong> at minimum — Google Search specifically favors 48 px multiples.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-[#e5e0d7] dark:border-[#2f2c27] text-xs font-semibold">
              <label className="space-y-1">
                <span className="flex justify-between">
                  <span>Padding</span>
                  <span className="text-[#0f6b56] dark:text-[#34d399]">{paddingPct}%</span>
                </span>
                <input type="range" min={0} max={24} value={paddingPct} onChange={(e) => setPaddingPct(Number(e.target.value))} className="w-full accent-[#0f6b56]" />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between">
                  <span>Corner Radius</span>
                  <span className="text-[#0f6b56] dark:text-[#34d399]">{radiusPct}%</span>
                </span>
                <input type="range" min={0} max={50} value={radiusPct} onChange={(e) => setRadiusPct(Number(e.target.value))} className="w-full accent-[#0f6b56]" />
              </label>

              <div className="space-y-1">
                <span>Scaling</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["contain", "cover"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setFitMode(m)}
                      className={`py-1.5 rounded-lg border capitalize ${
                        fitMode === m
                          ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] border-[#171614]"
                          : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span>Background</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBgFill(bgFill === "transparent" ? "color" : "transparent")}
                    className={`px-2.5 py-1.5 rounded-lg border ${
                      bgFill === "transparent"
                        ? "bg-[#0f6b56] text-white border-[#0f6b56]"
                        : "bg-white dark:bg-[#1b1a18] border-[#d8d3ca] dark:border-[#2f2c27]"
                    }`}
                  >
                    {bgFill === "transparent" ? "Transparent" : "Solid"}
                  </button>
                  {bgFill === "color" && (
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer border-0 p-0" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Live Browser Tab Preview (Light & Dark) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#e5e0d7] bg-[#f1f3f4] p-4 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-600">Light Browser Tab Preview</p>
              <div className="inline-flex items-center gap-2 bg-white text-stone-900 rounded-t-lg px-3.5 py-2 shadow-sm text-xs font-medium max-w-full">
                {tabPreviewUrl && <img src={tabPreviewUrl} alt="16px tab preview" className="w-4 h-4 shrink-0" />}
                <span className="truncate">{fileName} — Browser Tab</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#2f2c27] bg-[#202124] p-4 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">Dark Browser Tab Preview</p>
              <div className="inline-flex items-center gap-2 bg-[#35363a] text-stone-100 rounded-t-lg px-3.5 py-2 shadow-sm text-xs font-medium max-w-full">
                {tabPreviewUrl && <img src={tabPreviewUrl} alt="Dark tab preview" className="w-4 h-4 shrink-0" />}
                <span className="truncate">{fileName} — Browser Tab</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] px-4 py-3">
            <p className="text-xs sm:text-sm font-semibold">
              Multi-size ICO ({selectedSizes.join(", ")} px) ·{" "}
              <span className="text-[#0f6b56] dark:text-[#34d399] font-mono">{formatBytes(icoSize)}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  const built = await buildIcoData();
                  if (built) downloadBlob(built.icoBlob, `${fileName}.ico`);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Download .ICO
              </button>
              <button
                type="button"
                onClick={async () => {
                  const built = await buildIcoData();
                  if (!built) return;
                  await downloadAsZip(
                    [
                      { name: "favicon.ico", blob: built.icoBlob },
                      ...built.layers.map((l) => ({ name: `icon-${l.size}x${l.size}.png`, blob: l.blob })),
                    ],
                    `${fileName}-ico-pack.zip`
                  );
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] text-xs sm:text-sm font-semibold"
              >
                <Archive className="w-4 h-4" /> ICO + PNG Pack (ZIP)
              </button>
              <button
                type="button"
                onClick={() => setImgEl(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
