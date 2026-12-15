import JSZip from "jszip";

export type OutputImageFormat = "image/jpeg" | "image/png" | "image/webp" | "image/avif" | "image/bmp";

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 100 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

export function getExtensionForMime(mime: string): string {
  switch (mime) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    case "image/bmp":
      return "bmp";
    default:
      return "jpg";
  }
}

export function stripExtension(name: string): string {
  return name.replace(/\.[^/.]+$/, "");
}

export async function normalizeHeicIfNeeded(file: File): Promise<Blob> {
  const lower = file.name.toLowerCase();
  const isHeic =
    lower.endsWith(".heic") ||
    lower.endsWith(".heif") ||
    file.type === "image/heic" ||
    file.type === "image/heif";
  if (!isHeic) return file;

  const heic2anyMod = await import("heic2any");
  const heic2any = heic2anyMod.default;
  const converted = await heic2any({
    blob: file,
    toType: "image/png",
    quality: 0.96,
  });
  return Array.isArray(converted) ? converted[0] : converted;
}

export async function loadImageFromFile(file: File): Promise<{
  img: HTMLImageElement;
  width: number;
  height: number;
  objectUrl: string;
}> {
  const sourceBlob = await normalizeHeicIfNeeded(file);
  const objectUrl = URL.createObjectURL(sourceBlob);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Unable to decode image "${file.name}". Please ensure it is a valid image file.`));
    el.src = objectUrl;
  });
  return {
    img,
    width: img.naturalWidth,
    height: img.naturalHeight,
    objectUrl,
  };
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality = 0.9
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Browser could not encode ${mime}. Try JPG, PNG, or WebP.`));
          return;
        }
        resolve(blob);
      },
      mime,
      quality
    );
  });
}

export function drawScaledCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  width: number,
  height: number,
  background?: string
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Finds the highest-quality encoded Blob that fits at or under targetKb.
 * Uses binary search over quality, and optionally downscales dimensions cleanly
 * when high-resolution photos cannot fit tiny byte budgets (e.g. 20KB-50KB).
 */
export async function compressCanvasToTargetKb(
  sourceCanvas: HTMLCanvasElement,
  mime: "image/jpeg" | "image/webp" | "image/png",
  targetKb: number,
  allowDownscale = true,
  background = "#ffffff"
): Promise<{ blob: Blob; width: number; height: number; quality: number }> {
  const targetBytes = Math.max(2048, Math.round(targetKb * 1024));

  if (mime === "image/png") {
    let working = sourceCanvas;
    let blob = await canvasToBlob(working, "image/png", 1);
    let attempts = 0;
    while (allowDownscale && blob.size > targetBytes && attempts < 10 && working.width > 80 && working.height > 80) {
      const ratio = Math.max(0.55, Math.min(0.88, Math.sqrt(targetBytes / blob.size)));
      working = drawScaledCanvas(working, working.width * ratio, working.height * ratio);
      blob = await canvasToBlob(working, "image/png", 1);
      attempts++;
    }
    return { blob, width: working.width, height: working.height, quality: 1 };
  }

  let working =
    mime === "image/jpeg"
      ? drawScaledCanvas(sourceCanvas, sourceCanvas.width, sourceCanvas.height, background)
      : sourceCanvas;

  for (let pass = 0; pass < 7; pass++) {
    let low = 0.14;
    let high = 0.96;
    let bestBlob: Blob | null = null;
    let bestQuality = low;

    const maxBlob = await canvasToBlob(working, mime, high);
    if (maxBlob.size <= targetBytes) {
      return { blob: maxBlob, width: working.width, height: working.height, quality: high };
    }

    for (let i = 0; i < 8; i++) {
      const mid = (low + high) / 2;
      const candidate = await canvasToBlob(working, mime, mid);
      if (candidate.size <= targetBytes) {
        bestBlob = candidate;
        bestQuality = mid;
        low = mid;
      } else {
        high = mid;
      }
    }

    if (bestBlob) {
      return {
        blob: bestBlob,
        width: working.width,
        height: working.height,
        quality: Number(bestQuality.toFixed(2)),
      };
    }

    if (!allowDownscale || working.width <= 96 || working.height <= 96) {
      const fallback = await canvasToBlob(working, mime, 0.14);
      return { blob: fallback, width: working.width, height: working.height, quality: 0.14 };
    }

    working = drawScaledCanvas(
      working,
      Math.max(96, Math.round(working.width * 0.78)),
      Math.max(96, Math.round(working.height * 0.78)),
      mime === "image/jpeg" ? background : undefined
    );
  }

  const finalBlob = await canvasToBlob(working, mime, 0.5);
  return { blob: finalBlob, width: working.width, height: working.height, quality: 0.5 };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadAsZip(
  entries: Array<{ name: string; blob: Blob }>,
  zipFilename: string
): Promise<void> {
  const zip = new JSZip();
  entries.forEach((entry) => {
    zip.file(entry.name, entry.blob);
  });
  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, zipFilename);
}
