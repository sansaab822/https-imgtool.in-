"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Check, Copy, ExternalLink, QrCode } from "lucide-react";
import { loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

function parseQrDetails(raw: string): Array<{ label: string; value: string }> {
  if (/^https?:\/\//i.test(raw)) {
    return [{ label: "Type", value: "Website Link (URL)" }];
  }
  if (/^upi:\/\/pay/i.test(raw)) {
    try {
      const url = new URL(raw);
      const out: Array<{ label: string; value: string }> = [{ label: "Type", value: "UPI Payment URI" }];
      if (url.searchParams.get("pn")) out.push({ label: "Payee Name", value: url.searchParams.get("pn")! });
      if (url.searchParams.get("pa")) out.push({ label: "UPI ID (VPA)", value: url.searchParams.get("pa")! });
      if (url.searchParams.get("am")) out.push({ label: "Amount", value: `${url.searchParams.get("am")} ${url.searchParams.get("cu") || "INR"}` });
      return out;
    } catch {
      return [{ label: "Type", value: "UPI Link" }];
    }
  }
  if (/^WIFI:/i.test(raw)) {
    const ssid = raw.match(/S:([^;]*)/)?.[1];
    const enc = raw.match(/T:([^;]*)/)?.[1];
    const pass = raw.match(/P:([^;]*)/)?.[1];
    return [
      { label: "Type", value: "Wi-Fi Network" },
      ...(ssid ? [{ label: "Network SSID", value: ssid }] : []),
      ...(enc ? [{ label: "Security", value: enc }] : []),
      ...(pass ? [{ label: "Password", value: pass }] : []),
    ];
  }
  if (raw.includes("BEGIN:VCARD")) {
    const fn = raw.match(/FN:(.*)/)?.[1]?.trim();
    const tel = raw.match(/TEL[^:]*:(.*)/)?.[1]?.trim();
    const email = raw.match(/EMAIL[^:]*:(.*)/)?.[1]?.trim();
    return [
      { label: "Type", value: "vCard Contact" },
      ...(fn ? [{ label: "Name", value: fn }] : []),
      ...(tel ? [{ label: "Phone", value: tel }] : []),
      ...(email ? [{ label: "Email", value: email }] : []),
    ];
  }
  return [{ label: "Type", value: "Plain Text" }];
}

export function QrReaderTool() {
  const [decoded, setDecoded] = useState<string>("");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [camActive, setCamActive] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const highlightLocation = (
    ctx: CanvasRenderingContext2D,
    loc: {
      topLeftCorner: { x: number; y: number };
      topRightCorner: { x: number; y: number };
      bottomRightCorner: { x: number; y: number };
      bottomLeftCorner: { x: number; y: number };
    }
  ) => {
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = Math.max(3, Math.round(ctx.canvas.width / 160));
    ctx.beginPath();
    ctx.moveTo(loc.topLeftCorner.x, loc.topLeftCorner.y);
    ctx.lineTo(loc.topRightCorner.x, loc.topRightCorner.y);
    ctx.lineTo(loc.bottomRightCorner.x, loc.bottomRightCorner.y);
    ctx.lineTo(loc.bottomLeftCorner.x, loc.bottomLeftCorner.y);
    ctx.closePath();
    ctx.stroke();
  };

  const scanImage = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    stopCamera();
    setErrorMsg("");
    setDecoded("");
    setStatusMsg("Scanning image locally...");

    const loaded = await loadImageFromFile(file);
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(loaded.img, 0, 0);

    const jsQR = (await import("jsqr")).default;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let result = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: "attemptBoth",
    });

    // Retry downscaled if very high-res photo missed quiet zones
    if (!result && Math.max(loaded.width, loaded.height) > 1200) {
      const scale = 900 / Math.max(loaded.width, loaded.height);
      const off = document.createElement("canvas");
      off.width = Math.round(loaded.width * scale);
      off.height = Math.round(loaded.height * scale);
      const octx = off.getContext("2d")!;
      octx.drawImage(loaded.img, 0, 0, off.width, off.height);
      const scaledData = octx.getImageData(0, 0, off.width, off.height);
      const scaledRes = jsQR(scaledData.data, scaledData.width, scaledData.height, {
        inversionAttempts: "attemptBoth",
      });
      if (scaledRes) {
        result = scaledRes;
      }
    }

    if (result) {
      setDecoded(result.data);
      setStatusMsg("QR code decoded cleanly inside your browser.");
      if (result.location && result.location.topRightCorner.x <= canvas.width) {
        highlightLocation(ctx, result.location);
      }
    } else {
      setErrorMsg("No readable QR code found in this image. Ensure all four corner finder squares are clearly visible and well-lit.");
      setStatusMsg("");
    }
  };

  const startCamera = async () => {
    setErrorMsg("");
    setDecoded("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCamActive(true);
      setStatusMsg("Point camera at a QR code...");

      const jsQR = (await import("jsqr")).default;

      const tick = () => {
        const video = videoRef.current;
        const canvas = previewCanvasRef.current;
        if (!video || !canvas || !streamRef.current) return;
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imgData.data, imgData.width, imgData.height, {
            inversionAttempts: "attemptBoth",
          });
          if (code) {
            highlightLocation(ctx, code.location);
            setDecoded(code.data);
            setStatusMsg("QR code captured from camera.");
            stopCamera();
            return;
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      setTimeout(() => {
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
          videoRef.current.play().catch(() => {});
          rafRef.current = requestAnimationFrame(tick);
        }
      }, 60);
    } catch {
      setErrorMsg("Camera access was denied or unavailable on this device. Upload a QR screenshot instead.");
    }
  };

  const copyPayload = async () => {
    if (!decoded) return;
    await navigator.clipboard.writeText(decoded);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const details = decoded ? parseQrDetails(decoded) : [];
  const isHttp = /^https?:\/\//i.test(decoded);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 text-xs">
        <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
          <QrCode className="w-4 h-4 text-blue-600" />
          Scan QR screenshots, printed codes, UPI tags, or Wi-Fi stickers offline
        </div>
        {!camActive ? (
          <button
            type="button"
            onClick={startCamera}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:opacity-90"
          >
            <Camera className="w-4 h-4" /> Use Webcam Scanner
          </button>
        ) : (
          <button
            type="button"
            onClick={stopCamera}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white font-semibold"
          >
            <CameraOff className="w-4 h-4" /> Stop Camera
          </button>
        )}
      </div>

      {!camActive && (
        <ToolDropzone
          label="Drop a screenshot, receipt, or photo containing a QR code"
          hint="Supports PNG, JPG, WebP screenshots or high-resolution camera photos"
          onFiles={scanImage}
        />
      )}

      {errorMsg && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-200">
          {errorMsg}
        </div>
      )}

      {statusMsg && (
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{statusMsg}</p>
      )}

      <video ref={videoRef} playsInline muted className="hidden" />

      <div className={`grid gap-6 ${decoded ? "lg:grid-cols-2" : ""}`}>
        <div className={`${decoded || camActive || errorMsg ? "block" : "hidden"} rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 flex items-center justify-center overflow-hidden`}>
          <canvas ref={previewCanvasRef} className="max-h-80 max-w-full rounded-lg object-contain" />
        </div>

        {decoded && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Decoded Result</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyPayload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
                {isHttp && (
                  <a
                    href={decoded}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    Open URL <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <pre className="whitespace-pre-wrap break-all rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 text-xs font-mono text-slate-800 dark:text-slate-100">
              {decoded}
            </pre>

            <div className="space-y-1.5 text-xs">
              {details.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 border-b border-slate-100 dark:border-slate-900 pb-1.5">
                  <span className="font-semibold text-slate-500">{row.label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-right break-all">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
