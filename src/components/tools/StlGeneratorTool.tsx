"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { buildBinaryStlBlob, type StlTriangle } from "@/lib/binaryTools";
import { downloadBlob, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

const THREE_FONTS = [
  { id: "helvetiker_bold", label: "Helvetiker Bold", url: "https://cdn.jsdelivr.net/npm/three@0.172.0/examples/fonts/helvetiker_bold.typeface.json" },
  { id: "helvetiker_regular", label: "Helvetiker Regular", url: "https://cdn.jsdelivr.net/npm/three@0.172.0/examples/fonts/helvetiker_regular.typeface.json" },
  { id: "optimer_bold", label: "Optimer Bold", url: "https://cdn.jsdelivr.net/npm/three@0.172.0/examples/fonts/optimer_bold.typeface.json" },
  { id: "gentilis_bold", label: "Gentilis Serif Bold", url: "https://cdn.jsdelivr.net/npm/three@0.172.0/examples/fonts/gentilis_bold.typeface.json" },
];

export function StlGeneratorTool({ mode }: { mode: "text" | "svg" }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneCtxRef = useRef<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    THREE?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    scene?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    camera?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    renderer?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    controls?: any;
  }>({});

  const [text, setText] = useState("IMGTOOL");
  const [fontId, setFontId] = useState("helvetiker_bold");
  const [fontSize, setFontSize] = useState(20);
  const [depth, setDepth] = useState(8);
  const [bevelEnabled, setBevelEnabled] = useState(true);
  const [bevelSize, setBevelSize] = useState(0.6);
  const [color, setColor] = useState("#2563eb");

  // SVG / PNG mode
  const [svgContent, setSvgContent] = useState<string>("");
  const [rasterImg, setRasterImg] = useState<HTMLImageElement | null>(null);
  const [svgScale, setSvgScale] = useState(0.45);
  const [loading3d, setLoading3d] = useState(true);

  // Initialize Three.js WebGL + OrbitControls once
  useEffect(() => {
    let disposed = false;
    let rafId = 0;

    const init = async () => {
      if (!mountRef.current) return;
      const THREE = await import("three");
      const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
      if (disposed || !mountRef.current) return;

      const w = mountRef.current.clientWidth || 600;
      const h = 380;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f172a);

      const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 2000);
      camera.position.set(0, 35, 95);

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      mountRef.current.innerHTML = "";
      mountRef.current.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;

      scene.add(new THREE.AmbientLight(0xffffff, 0.75));
      const key = new THREE.DirectionalLight(0xffffff, 1.15);
      key.position.set(30, 60, 45);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0x93c5fd, 0.5);
      fill.position.set(-40, 20, -30);
      scene.add(fill);
      scene.add(new THREE.GridHelper(180, 20, 0x334155, 0x1e293b));

      sceneCtxRef.current = { THREE, scene, camera, renderer, controls };
      setLoading3d(false);

      const animate = () => {
        if (disposed) return;
        rafId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      const onResize = () => {
        if (!mountRef.current) return;
        const nw = mountRef.current.clientWidth || 600;
        camera.aspect = nw / h;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, h);
      };
      window.addEventListener("resize", onResize);
    };

    init();
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      sceneCtxRef.current.renderer?.dispose();
    };
  }, []);

  // Build/Update active 3D Mesh
  useEffect(() => {
    const { THREE, scene, camera } = sceneCtxRef.current;
    if (!THREE || !scene || !camera) return;

    const old = scene.getObjectByName("activeModel");
    if (old) scene.remove(old);

    const buildModel = async () => {
      if (mode === "text") {
        if (!text.trim()) return;
        const { FontLoader } = await import("three/examples/jsm/loaders/FontLoader.js");
        const { TextGeometry } = await import("three/examples/jsm/geometries/TextGeometry.js");
        const fontSpec = THREE_FONTS.find((f) => f.id === fontId) || THREE_FONTS[0];
        const loader = new FontLoader();
        loader.load(fontSpec.url, (font) => {
          const prev = scene.getObjectByName("activeModel");
          if (prev) scene.remove(prev);
          const geom = new TextGeometry(text.trim(), {
            font,
            size: fontSize,
            depth,
            curveSegments: 10,
            bevelEnabled,
            bevelThickness: bevelSize,
            bevelSize,
            bevelSegments: 4,
          });
          geom.computeBoundingBox();
          geom.center();
          const mat = new THREE.MeshPhongMaterial({ color: new THREE.Color(color), shininess: 75 });
          const mesh = new THREE.Mesh(geom, mat);
          mesh.name = "activeModel";
          scene.add(mesh);

          const box = new THREE.Box3().setFromObject(mesh);
          const sz = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(sz.x, sz.y, sz.z, 30);
          camera.position.set(0, maxDim * 0.45, maxDim * 1.9);
          camera.lookAt(0, 0, 0);
        });
      } else if (svgContent) {
        const { SVGLoader } = await import("three/examples/jsm/loaders/SVGLoader.js");
        const data = new SVGLoader().parse(svgContent);
        const group = new THREE.Group();
        group.name = "activeModel";
        data.paths.forEach((p) => {
          const shapes = SVGLoader.createShapes(p);
          shapes.forEach((sh) => {
            const geom = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
            const mat = new THREE.MeshPhongMaterial({ color: new THREE.Color(color), shininess: 65, side: THREE.DoubleSide });
            group.add(new THREE.Mesh(geom, mat));
          });
        });
        group.scale.set(svgScale, -svgScale, 1);
        const box = new THREE.Box3().setFromObject(group);
        const center = box.getCenter(new THREE.Vector3());
        group.position.sub(center);
        scene.add(group);
      } else {
        // Default geometric star/badge sample or PNG silhouette fallback
        const geom = new THREE.BoxGeometry(36, 36, depth);
        const mat = new THREE.MeshPhongMaterial({ color: new THREE.Color(color), shininess: 75 });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = "activeModel";
        scene.add(mesh);
      }
    };

    buildModel();
  }, [mode, text, fontId, fontSize, depth, bevelEnabled, bevelSize, color, svgContent, svgScale, loading3d]);

  const handleExportStl = async () => {
    const { scene } = sceneCtxRef.current;
    if (mode === "svg" && rasterImg && !svgContent) {
      // Raster silhouette heightfield fallback for PNG uploads
      const gw = 120, gh = 90;
      const c = document.createElement("canvas");
      c.width = gw; c.height = gh;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, gw, gh);
      ctx.drawImage(rasterImg, 0, 0, gw, gh);
      const px = ctx.getImageData(0, 0, gw, gh).data;
      const tris: StlTriangle[] = [];
      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          const i = (y * gw + x) * 4;
          const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          const z = lum < 165 ? depth + 2 : 2;
          const x0 = x * 0.7, x1 = (x + 1) * 0.7, y0 = (gh - y - 1) * 0.7, y1 = (gh - y) * 0.7;
          tris.push({ v1: [x0, y0, z], v2: [x1, y0, z], v3: [x1, y1, z] }, { v1: [x0, y0, z], v2: [x1, y1, z], v3: [x0, y1, z] });
        }
      }
      downloadBlob(buildBinaryStlBlob(tris, "imgtool.in raster STL"), "shape-3d.stl");
      return;
    }

    const active = scene?.getObjectByName("activeModel");
    if (!active) return;
    const { STLExporter } = await import("three/examples/jsm/exporters/STLExporter.js");
    const exporter = new STLExporter();
    const res = exporter.parse(active, { binary: true });
    const bytes = res instanceof DataView ? new Uint8Array(res.buffer) : new TextEncoder().encode(res);
    downloadBlob(new Blob([bytes], { type: "model/stl" }), `${mode === "text" ? text.trim().toLowerCase() || "text" : "svg-model"}-3d.stl`);
  };

  return (
    <div className="space-y-6">
      {mode === "svg" && (
        <ToolDropzone
          accept=".svg,image/svg+xml,image/png,image/jpeg"
          label="Drop an .SVG vector logo (or PNG silhouette) to extrude into 3D STL"
          onFiles={async (files) => {
            const f = files[0];
            if (!f) return;
            if (f.name.toLowerCase().endsWith(".svg") || f.type.includes("svg")) {
              setRasterImg(null);
              setSvgContent(await f.text());
            } else {
              setSvgContent("");
              const loaded = await loadImageFromFile(f);
              setRasterImg(loaded.img);
            }
          }}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-2">
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-300 font-semibold">
              <span>Interactive Three.js 3D Viewport — Drag to Rotate</span>
              <span className="text-slate-400">Scroll to Zoom · Right-Drag to Pan</span>
            </div>
            {loading3d && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70 z-10 text-white text-xs gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading 3D WebGL Engine...
              </div>
            )}
            <div ref={mountRef} className="w-full h-[380px]" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4 text-xs">
          {mode === "text" ? (
            <>
              <label className="block font-semibold">
                3D Text Label
                <input value={text} maxLength={20} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-bold" />
              </label>

              <label className="block font-semibold">
                3D Font Family
                <select value={fontId} onChange={(e) => setFontId(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold">
                  {THREE_FONTS.map((f) => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
              </label>

              <label className="block font-semibold">
                Letter Size: {fontSize} mm
                <input type="range" min={8} max={45} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
              </label>

              <label className="flex items-center gap-2 font-semibold cursor-pointer">
                <input type="checkbox" checked={bevelEnabled} onChange={(e) => setBevelEnabled(e.target.checked)} className="accent-blue-600" />
                Smooth Chamfered Bevel Edges
              </label>

              {bevelEnabled && (
                <label className="block font-semibold">
                  Bevel Depth: {bevelSize} mm
                  <input type="range" min={0.2} max={2.5} step={0.1} value={bevelSize} onChange={(e) => setBevelSize(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
                </label>
              )}
            </>
          ) : (
            <label className="block font-semibold">
              Vector Scale: {svgScale.toFixed(2)}×
              <input type="range" min={0.1} max={2.0} step={0.05} value={svgScale} onChange={(e) => setSvgScale(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </label>
          )}

          <label className="block font-semibold">
            Extrusion Depth: {depth} mm
            <input type="range" min={1} max={30} value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
          </label>

          <label className="flex items-center justify-between font-semibold">
            <span>Preview Material Color</span>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
          </label>

          <button type="button" onClick={handleExportStl} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
            <Download className="w-4 h-4" /> Export Binary .STL Mesh
          </button>
        </div>
      </div>
    </div>
  );
}
