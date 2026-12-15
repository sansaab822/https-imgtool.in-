"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { buildBinaryStlBlob, type StlTriangle } from "@/lib/binaryTools";
import { downloadBlob, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

function buildHeightGridStl(
  grid: Float32Array,
  gw: number,
  gh: number,
  physW: number,
  physH: number
): StlTriangle[] {
  const tris: StlTriangle[] = [];
  const dx = physW / gw;
  const dy = physH / gh;

  const pushQuad = (
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    p4: [number, number, number]
  ) => {
    tris.push({ v1: p1, v2: p2, v3: p3 });
    tris.push({ v1: p1, v2: p3, v3: p4 });
  };

  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const z = grid[y * gw + x];
      if (z <= 0.01) continue;

      const x0 = x * dx;
      const x1 = (x + 1) * dx;
      const y0 = (gh - 1 - y) * dy;
      const y1 = (gh - y) * dy;

      // Top & Bottom faces
      pushQuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
      pushQuad([x0, y1, 0], [x1, y1, 0], [x1, y0, 0], [x0, y0, 0]);

      // Side walls where neighbor height is lower
      const zLeft = x > 0 ? grid[y * gw + (x - 1)] : 0;
      const zRight = x < gw - 1 ? grid[y * gw + (x + 1)] : 0;
      const zTop = y > 0 ? grid[(y - 1) * gw + x] : 0;
      const zBottom = y < gh - 1 ? grid[(y + 1) * gw + x] : 0;

      if (zLeft < z) pushQuad([x0, y1, zLeft], [x0, y1, z], [x0, y0, z], [x0, y0, zLeft]);
      if (zRight < z) pushQuad([x1, y0, zRight], [x1, y0, z], [x1, y1, z], [x1, y1, zRight]);
      if (zTop < z) pushQuad([x1, y1, zTop], [x1, y1, z], [x0, y1, z], [x0, y1, zTop]);
      if (zBottom < z) pushQuad([x0, y0, zBottom], [x0, y0, z], [x1, y0, z], [x1, y0, zBottom]);
    }
  }
  return tris;
}

export function StlGeneratorTool({ mode }: { mode: "text" | "svg" }) {
  const [text, setText] = useState("IMGTOOL");
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [widthMm, setWidthMm] = useState(85);
  const [baseMm, setBaseMm] = useState(2.4);
  const [reliefMm, setReliefMm] = useState(2.8);
  const [addBase, setAddBase] = useState(true);
  const [keyHole, setKeyHole] = useState(mode === "text");
  const [invertMask, setInvertMask] = useState(false);
  const [yaw, setYaw] = useState(0.45);
  const previewRef = useRef<HTMLCanvasElement>(null);

  const sampleMaskGrid = (): { grid: Float32Array; gw: number; gh: number; physH: number } => {
    const gw = 140;
    const gh = mode === "text" ? 48 : 100;
    const c = document.createElement("canvas");
    c.width = gw;
    c.height = gh;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, gw, gh);

    if (mode === "text") {
      ctx.fillStyle = "#000000";
      ctx.font = "900 26px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text.trim() || "3D", keyHole ? gw / 2 + 6 : gw / 2, gh / 2, gw - 18);
    } else if (imgEl) {
      const s = Math.min((gw - 8) / imgEl.naturalWidth, (gh - 8) / imgEl.naturalHeight);
      const dw = imgEl.naturalWidth * s;
      const dh = imgEl.naturalHeight * s;
      ctx.drawImage(imgEl, (gw - dw) / 2, (gh - dh) / 2, dw, dh);
    } else {
      // Sample star badge silhouette before user uploads
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(gw / 2, gh / 2, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(gw / 2, gh / 2, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    const px = ctx.getImageData(0, 0, gw, gh).data;
    const grid = new Float32Array(gw * gh);
    const totalRelief = (addBase ? baseMm : 0) + reliefMm;

    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const i = (y * gw + x) * 4;
        const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        const isShape = invertMask ? lum >= 165 : lum < 165;
        let z = isShape ? totalRelief : addBase ? baseMm : 0;

        // Keychain loop hole on left side if enabled
        if (mode === "text" && keyHole && addBase) {
          const dist = Math.hypot(x - 10, y - gh / 2);
          if (dist < 4.2) z = 0;
        }
        grid[y * gw + x] = z;
      }
    }

    const physH = (widthMm * gh) / gw;
    return { grid, gw, gh, physH };
  };

  useEffect(() => {
    if (!previewRef.current) return;
    const pv = previewRef.current;
    const ctx = pv.getContext("2d")!;
    pv.width = 580;
    pv.height = 280;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, pv.width, pv.height);

    const { grid, gw, gh } = sampleMaskGrid();
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const cx = pv.width / 2;
    const cy = pv.height * 0.62;
    const scale = 3.1;

    for (let y = 0; y < gh; y += 2) {
      for (let x = 0; x < gw; x += 2) {
        const z = grid[y * gw + x];
        if (z <= 0.01) continue;
        const wx = x - gw / 2;
        const wy = y - gh / 2;
        const rx = wx * cos - wy * sin;
        const ry = wx * sin + wy * cos;
        const sx = cx + rx * scale;
        const sy = cy + ry * scale * 0.52 - z * 5.2;
        const isRaised = z > (addBase ? baseMm + 0.2 : 0.2);
        ctx.fillStyle = isRaised ? "#38bdf8" : "#64748b";
        ctx.fillRect(sx, sy, 4, Math.max(2, z * 3));
      }
    }
  });

  const exportStl = () => {
    const { grid, gw, gh, physH } = sampleMaskGrid();
    const tris = buildHeightGridStl(grid, gw, gh, widthMm, physH);
    const blob = buildBinaryStlBlob(tris, "imgtool.in 3D STL Mesh");
    downloadBlob(blob, `${mode === "text" ? text.trim().toLowerCase() || "text" : "svg-extruded"}.stl`);
  };

  return (
    <div className="space-y-6">
      {mode === "svg" && (
        <ToolDropzone
          accept=".svg,image/svg+xml,image/png,image/jpeg"
          label="Drop an SVG logo or monochrome PNG silhouette to extrude into 3D STL"
          onFiles={async (files) => {
            if (files[0]) {
              const loaded = await loadImageFromFile(files[0]);
              setImgEl(loaded.img);
            }
          }}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-2">
          <canvas ref={previewRef} className="w-full rounded-2xl border border-slate-800 shadow-lg" />
          <label className="flex items-center gap-3 text-xs font-semibold">
            3D Preview Angle:
            <input type="range" min={-1.2} max={1.2} step={0.05} value={yaw} onChange={(e) => setYaw(Number(e.target.value))} className="flex-1 accent-blue-600" />
          </label>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
          {mode === "text" && (
            <label className="block font-semibold">
              3D Text Label
              <input value={text} maxLength={16} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-bold" />
            </label>
          )}

          <label className="block font-semibold">
            Physical Width: {widthMm} mm
            <input type="range" min={35} max={180} value={widthMm} onChange={(e) => setWidthMm(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
          </label>

          <label className="block font-semibold">
            Relief Extrusion Height: {reliefMm} mm
            <input type="range" min={1} max={12} step={0.4} value={reliefMm} onChange={(e) => setReliefMm(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
          </label>

          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input type="checkbox" checked={addBase} onChange={(e) => setAddBase(e.target.checked)} className="accent-blue-600" />
            Include Solid Base Plate ({baseMm} mm)
          </label>

          {addBase && (
            <label className="block font-semibold">
              Base Thickness: {baseMm} mm
              <input type="range" min={1} max={6} step={0.2} value={baseMm} onChange={(e) => setBaseMm(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>
          )}

          {mode === "text" && addBase && (
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={keyHole} onChange={(e) => setKeyHole(e.target.checked)} className="accent-blue-600" />
              Add Keychain Ring Hole
            </label>
          )}

          {mode === "svg" && (
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={invertMask} onChange={(e) => setInvertMask(e.target.checked)} className="accent-blue-600" />
              Invert Raised vs. Recessed Mask
            </label>
          )}

          <button type="button" onClick={exportStl} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
            <Download className="w-4 h-4" /> Download Binary .STL
          </button>
        </div>
      </div>
    </div>
  );
}
