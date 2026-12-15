"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import QRCode from "qrcode";
import { downloadBlob, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

type QrMode = "url" | "wifi" | "upi" | "vcard" | "text";

export function QrGeneratorTool() {
  const [mode, setMode] = useState<QrMode>("url");
  const [urlVal, setUrlVal] = useState("https://imgtool.in");
  const [textVal, setTextVal] = useState("Hello from imgtool.in!");
  const [wifiSsid, setWifiSsid] = useState("HomeWiFi");
  const [wifiPass, setWifiPass] = useState("password123");
  const [wifiEnc, setWifiEnc] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [upiVpa, setUpiVpa] = useState("merchant@upi");
  const [upiName, setUpiName] = useState("Store Name");
  const [upiAmt, setUpiAmt] = useState("");
  const [vcName, setVcName] = useState("Sandeep Singh");
  const [vcPhone, setVcPhone] = useState("+919876543210");
  const [vcEmail, setVcEmail] = useState("contact@imgtool.in");

  const [fg, setFg] = useState("#0f172a");
  const [bg, setBg] = useState("#ffffff");
  const [ecLevel, setEcLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const payload = (() => {
    switch (mode) {
      case "url":
        return urlVal.trim() || "https://imgtool.in";
      case "wifi":
        return `WIFI:T:${wifiEnc};S:${wifiSsid};P:${wifiPass};;`;
      case "upi": {
        const params = new URLSearchParams({
          pa: upiVpa.trim(),
          pn: upiName.trim(),
          cu: "INR",
        });
        if (upiAmt.trim()) params.set("am", upiAmt.trim());
        return `upi://pay?${params.toString()}`;
      }
      case "vcard":
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${vcName}\nTEL:${vcPhone}\nEMAIL:${vcEmail}\nEND:VCARD`;
      default:
        return textVal || "imgtool.in";
    }
  })();

  useEffect(() => {
    const draw = async () => {
      if (!canvasRef.current) return;
      const canvas = canvasRef.current;
      await QRCode.toCanvas(canvas, payload, {
        width: 512,
        margin: 2,
        errorCorrectionLevel: logoImg ? "H" : ecLevel,
        color: { dark: fg, light: bg },
      });

      if (logoImg) {
        const ctx = canvas.getContext("2d")!;
        const boxSize = Math.round(canvas.width * 0.2);
        const x = (canvas.width - boxSize) / 2;
        const y = (canvas.height - boxSize) / 2;
        ctx.fillStyle = bg;
        ctx.fillRect(x - 6, y - 6, boxSize + 12, boxSize + 12);
        ctx.drawImage(logoImg, x, y, boxSize, boxSize);
      }
    };
    draw();
  }, [payload, fg, bg, ecLevel, logoImg]);

  const downloadPng = async () => {
    const hiCanvas = document.createElement("canvas");
    await QRCode.toCanvas(hiCanvas, payload, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: logoImg ? "H" : ecLevel,
      color: { dark: fg, light: bg },
    });
    if (logoImg) {
      const ctx = hiCanvas.getContext("2d")!;
      const box = Math.round(hiCanvas.width * 0.2);
      const x = (hiCanvas.width - box) / 2;
      const y = (hiCanvas.height - box) / 2;
      ctx.fillStyle = bg;
      ctx.fillRect(x - 10, y - 10, box + 20, box + 20);
      ctx.drawImage(logoImg, x, y, box, box);
    }
    hiCanvas.toBlob((b) => {
      if (b) downloadBlob(b, `qr-${mode}-1024px.png`);
    }, "image/png");
  };

  const downloadSvg = async () => {
    const svg = await QRCode.toString(payload, {
      type: "svg",
      margin: 2,
      errorCorrectionLevel: ecLevel,
      color: { dark: fg, light: bg },
    });
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `qr-${mode}.svg`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="lg:col-span-2 space-y-5">
        <div className="flex flex-wrap gap-2">
          {([
            { id: "url", label: "Website URL" },
            { id: "wifi", label: "Wi-Fi Auto Join" },
            { id: "upi", label: "UPI Payment QR" },
            { id: "vcard", label: "Contact vCard" },
            { id: "text", label: "Plain Text" },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                mode === m.id
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-3 text-xs">
          {mode === "url" && (
            <label className="block font-semibold">
              Destination URL
              <input value={urlVal} onChange={(e) => setUrlVal(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
            </label>
          )}
          {mode === "text" && (
            <label className="block font-semibold">
              Text Content
              <textarea rows={3} value={textVal} onChange={(e) => setTextVal(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
            </label>
          )}
          {mode === "wifi" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="font-semibold">Network Name (SSID)<input value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2" /></label>
              <label className="font-semibold">Password<input value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2" /></label>
              <label className="font-semibold">Security<select value={wifiEnc} onChange={(e) => setWifiEnc(e.target.value as typeof wifiEnc)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"><option value="WPA">WPA/WPA2</option><option value="WEP">WEP</option><option value="nopass">Open (No Pass)</option></select></label>
            </div>
          )}
          {mode === "upi" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="font-semibold">UPI ID (VPA)<input value={upiVpa} onChange={(e) => setUpiVpa(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2" /></label>
              <label className="font-semibold">Payee Name<input value={upiName} onChange={(e) => setUpiName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2" /></label>
              <label className="font-semibold">Fixed Amount INR (Optional)<input value={upiAmt} onChange={(e) => setUpiAmt(e.target.value)} placeholder="e.g. 500" className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2" /></label>
            </div>
          )}
          {mode === "vcard" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="font-semibold">Full Name<input value={vcName} onChange={(e) => setVcName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2" /></label>
              <label className="font-semibold">Phone<input value={vcPhone} onChange={(e) => setVcPhone(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2" /></label>
              <label className="font-semibold">Email<input value={vcEmail} onChange={(e) => setVcEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2" /></label>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="flex items-center justify-between font-semibold">
              <span>QR Dots Color</span>
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            </label>
            <label className="flex items-center justify-between font-semibold">
              <span>Background</span>
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            </label>
            <label className="flex items-center justify-between gap-2 font-semibold">
              <span>EC Level</span>
              <select value={ecLevel} onChange={(e) => setEcLevel(e.target.value as typeof ecLevel)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5">
                <option value="L">L (7%)</option>
                <option value="M">M (15%)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30%)</option>
              </select>
            </label>
          </div>

          <div className="pt-2">
            <ToolDropzone
              compact
              label={logoImg ? "Center Logo Loaded (Click to change)" : "Optional: Add Center Logo Badge"}
              hint="Auto-upgrades Error Correction to High (30%)"
              onFiles={async (files) => {
                if (files[0]) {
                  const l = await loadImageFromFile(files[0]);
                  setLogoImg(l.img);
                }
              }}
            />
            {logoImg && (
              <button type="button" onClick={() => setLogoImg(null)} className="mt-2 text-xs text-rose-600 font-semibold">
                Remove Center Logo
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col items-center gap-4">
        <canvas ref={canvasRef} className="w-60 h-60 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm" />
        <div className="w-full space-y-2">
          <button type="button" onClick={downloadPng} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
            <Download className="w-4 h-4" /> Download HD PNG (1024px)
          </button>
          <button type="button" onClick={downloadSvg} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold">
            <Download className="w-4 h-4" /> Download Vector SVG
          </button>
        </div>
      </div>
    </div>
  );
}
