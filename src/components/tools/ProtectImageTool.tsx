"use client";

import { useState } from "react";
import { Download, Eye, EyeOff, Lock, ShieldCheck, Unlock } from "lucide-react";
import { downloadAsZip, downloadBlob, formatBytes, stripExtension } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface VaultItem {
  name: string;
  mime: string;
  dataUrl: string;
  size: number;
}

function bytesToB64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveAesKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder().encode(password);
  const keyMat = await window.crypto.subtle.importKey("raw", enc, "PBKDF2", false, ["deriveKey"]);
  return window.crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as unknown as BufferSource, iterations: 250000, hash: "SHA-256" },
    keyMat,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

function buildOfflineVaultHtml(vaultJsonB64Payload: { salt: string; iv: string; cipher: string; count: number; hint: string }): string {
  const serialized = JSON.stringify(vaultJsonB64Payload);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Encrypted Photo Locker - AES-256-GCM</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:24px;display:flex;min-height:100vh;align-items:center;justify-content:center}
  .card{background:#fff;border:1px solid #e2e8f0;border-radius:18px;max-width:720px;width:100%;padding:28px;box-shadow:0 12px 32px rgba(15,23,42,.06)}
  h1{margin:0 0 8px;font-size:20px}
  p{color:#475569;font-size:14px;line-height:1.5;margin:0 0 18px}
  .row{display:flex;gap:10px;flex-wrap:wrap}
  input{flex:1;min-width:200px;padding:11px 14px;border:1px solid #cbd5e1;border-radius:10px;font-size:15px}
  button{background:#2563eb;color:#fff;border:0;border-radius:10px;padding:11px 18px;font-weight:600;cursor:pointer}
  button:hover{background:#1d4ed8}
  #err{color:#dc2626;font-size:13px;font-weight:600;margin-top:10px;display:none}
  #gallery{margin-top:22px;display:grid;gap:16px}
  .item{border:1px solid #e2e8f0;border-radius:12px;padding:12px;background:#f8fafc}
  .item img{max-width:100%;border-radius:8px;display:block;margin-bottom:8px}
  .item a{display:inline-block;font-size:13px;font-weight:600;color:#2563eb;text-decoration:none}
</style>
</head>
<body>
<div class="card">
  <h1>Encrypted Offline Photo Locker</h1>
  <p>Protected with PBKDF2-SHA256 (250,000 rounds) and AES-256-GCM. Contains ${vaultJsonB64Payload.count} encrypted file(s).${vaultJsonB64Payload.hint ? " Hint: " + vaultJsonB64Payload.hint.replace(/[<>&"]/g, "") : ""}</p>
  <div class="row">
    <input id="pw" type="password" placeholder="Enter decryption password" />
    <button id="unlock">Unlock Images</button>
  </div>
  <div id="err">Incorrect password or damaged vault payload.</div>
  <div id="gallery"></div>
</div>
<script>
const PAYLOAD = ${serialized};
function b64(s){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
document.getElementById('unlock').addEventListener('click', async () => {
  const err = document.getElementById('err');
  const gal = document.getElementById('gallery');
  err.style.display = 'none';
  try {
    const pw = document.getElementById('pw').value;
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(PAYLOAD.salt),iterations:250000,hash:'SHA-256'}, km, {name:'AES-GCM',length:256}, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(PAYLOAD.iv)}, key, b64(PAYLOAD.cipher));
    const files = JSON.parse(new TextDecoder().decode(plain));
    gal.textContent = '';
    files.forEach((f) => {
      const box = document.createElement('div');
      box.className = 'item';
      const img = document.createElement('img');
      img.src = f.dataUrl;
      img.alt = f.name;
      const dl = document.createElement('a');
      dl.href = f.dataUrl;
      dl.download = f.name;
      dl.textContent = 'Download ' + f.name;
      box.appendChild(img);
      box.appendChild(dl);
      gal.appendChild(box);
    });
  } catch {
    err.style.display = 'block';
  }
});
</script>
</body>
</html>`;
}

export function ProtectImageTool() {
  const [tab, setTab] = useState<"lock" | "unlock">("lock");
  const [files, setFiles] = useState<File[]>([]);
  const [password, setPassword] = useState("");
  const [hint, setHint] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  // Unlock mode
  const [vaultFile, setVaultFile] = useState<File | null>(null);
  const [unlockPw, setUnlockPw] = useState("");
  const [unlockedItems, setUnlockedItems] = useState<VaultItem[]>([]);
  const [unlockError, setUnlockError] = useState("");

  const strengthLabel =
    password.length >= 12 ? "Strong" : password.length >= 8 ? "Medium" : password.length > 0 ? "Short (use 8+ chars)" : "Enter a password";

  const createVault = async () => {
    if (files.length === 0 || password.length < 4) return;
    setBusy(true);
    setStatus("");
    const items: VaultItem[] = await Promise.all(
      files.map(
        (file) =>
          new Promise<VaultItem>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                name: file.name,
                mime: file.type || "image/png",
                dataUrl: String(reader.result || ""),
                size: file.size,
              });
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
      )
    );

    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveAesKey(password, salt);
    const plainBytes = new TextEncoder().encode(JSON.stringify(items));
    const cipherBuf = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plainBytes);

    const html = buildOfflineVaultHtml({
      salt: bytesToB64(salt),
      iv: bytesToB64(iv),
      cipher: bytesToB64(cipherBuf),
      count: items.length,
      hint: hint.trim(),
    });

    const outName = files.length === 1 ? `${stripExtension(files[0].name)}-locked.html` : `protected-images-vault.html`;
    downloadBlob(new Blob([html], { type: "text/html;charset=utf-8" }), outName);
    setStatus(`Encrypted ${items.length} file(s) with AES-256-GCM and downloaded ${outName}. Opens offline in any modern browser with your password.`);
    setBusy(false);
  };

  const decryptVault = async () => {
    if (!vaultFile || !unlockPw) return;
    setUnlockError("");
    setUnlockedItems([]);
    try {
      const txt = await vaultFile.text();
      const match = txt.match(/const PAYLOAD = (\{.*?\});/);
      if (!match) {
        setUnlockError("Unrecognized HTML locker file. Upload a vault file generated by Protect Image.");
        return;
      }
      const payload = JSON.parse(match[1]) as { salt: string; iv: string; cipher: string };
      const key = await deriveAesKey(unlockPw, b64ToBytes(payload.salt));
      const plain = await window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: b64ToBytes(payload.iv) as unknown as BufferSource },
        key,
        b64ToBytes(payload.cipher) as unknown as BufferSource
      );
      const parsed = JSON.parse(new TextDecoder().decode(plain)) as VaultItem[];
      setUnlockedItems(parsed);
    } catch {
      setUnlockError("Incorrect password or damaged vault payload.");
    }
  };

  const downloadDecryptedAll = async () => {
    const entries = await Promise.all(
      unlockedItems.map(async (item) => ({
        name: item.name,
        blob: await (await fetch(item.dataUrl)).blob(),
      }))
    );
    await downloadAsZip(entries, "unlocked-images.zip");
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab("lock")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg transition-colors ${tab === "lock" ? "bg-blue-600 text-white" : "text-slate-600 dark:text-slate-300"}`}
        >
          <Lock className="w-3.5 h-3.5" /> Encrypt & Lock Images
        </button>
        <button
          type="button"
          onClick={() => setTab("unlock")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg transition-colors ${tab === "unlock" ? "bg-blue-600 text-white" : "text-slate-600 dark:text-slate-300"}`}
        >
          <Unlock className="w-3.5 h-3.5" /> Unlock Existing Locker
        </button>
      </div>

      {tab === "lock" ? (
        <>
          <ToolDropzone
            multiple
            label="Drop Aadhaar, PAN, passport scans, or private photos to password-lock"
            hint="Zero uploads: encrypted locally via WebCrypto AES-256-GCM + PBKDF2"
            onFiles={(list) => {
              setFiles(list);
              setStatus("");
            }}
          />

          {files.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Selected: {files.length} image(s)</span>
                <span>Total: {formatBytes(files.reduce((acc, f) => acc + f.size, 0))}</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Encryption Password <span className="text-slate-400">({strengthLabel})</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Choose a strong password"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                      aria-label="Toggle password visibility"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">Optional Password Hint (plaintext)</label>
                  <input
                    type="text"
                    value={hint}
                    onChange={(e) => setHint(e.target.value)}
                    placeholder="e.g., PAN card + DOB"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={busy || password.length < 4}
                onClick={createVault}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold"
              >
                <ShieldCheck className="w-4 h-4" />
                {busy ? "Encrypting via WebCrypto..." : "Create AES-256 Protected Vault (.html)"}
              </button>

              {status && (
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-2.5">
                  {status}
                </p>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          <ToolDropzone
            accept=".html,text/html"
            label="Drop your downloaded *-locked.html locker file"
            hint="Or double-click the .html file anywhere offline to open it without internet"
            onFiles={(list) => {
              setVaultFile(list[0] || null);
              setUnlockError("");
              setUnlockedItems([]);
            }}
          />

          {vaultFile && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 flex flex-wrap items-center gap-3">
              <input
                type="password"
                value={unlockPw}
                onChange={(e) => setUnlockPw(e.target.value)}
                placeholder="Enter locker password"
                className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={decryptVault}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
              >
                Unlock Files
              </button>
            </div>
          )}

          {unlockError && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl px-4 py-2.5">
              {unlockError}
            </p>
          )}

          {unlockedItems.length > 0 && (
            <div className="space-y-4">
              {unlockedItems.length > 1 && (
                <button
                  type="button"
                  onClick={downloadDecryptedAll}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  <Download className="w-4 h-4" /> Download All Unlocked as ZIP
                </button>
              )}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {unlockedItems.map((item, i) => (
                  <div key={`${item.name}-${i}`} className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-950 space-y-2.5">
                    <img src={item.dataUrl} alt={item.name} className="w-full h-44 object-contain rounded-lg bg-slate-100 dark:bg-slate-900" />
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-semibold">{item.name}</span>
                      <a href={item.dataUrl} download={item.name} className="text-blue-600 font-semibold shrink-0 hover:underline">
                        Save
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
