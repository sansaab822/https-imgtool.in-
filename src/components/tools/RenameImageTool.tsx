"use client";

import { useState } from "react";
import { Archive, FileSignature } from "lucide-react";
import { parseJpegExifFields } from "@/lib/binaryTools";
import { downloadAsZip, formatBytes, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface FileMetaItem {
  file: File;
  origName: string;
  ext: string;
  base: string;
  width: number;
  height: number;
  exifDate: string;
}

function slugifyName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "image";
}

function formatDateYmd(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function RenameImageTool() {
  const [items, setItems] = useState<FileMetaItem[]>([]);
  const [pattern, setPattern] = useState("{name}-{num}");
  const [startNum, setStartNum] = useState(1);
  const [digits, setDigits] = useState(3);
  const [findStr, setFindStr] = useState("");
  const [replaceStr, setReplaceStr] = useState("");
  const [caseMode, setCaseMode] = useState<"keep" | "lower" | "upper" | "slug">("slug");
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: File[]) => {
    setBusy(true);
    const loaded: FileMetaItem[] = [];
    for (const file of files) {
      const dot = file.name.lastIndexOf(".");
      const base = dot > 0 ? file.name.slice(0, dot) : file.name;
      const ext = dot > 0 ? file.name.slice(dot).toLowerCase() : ".jpg";

      let width = 0;
      let height = 0;
      try {
        const imgInfo = await loadImageFromFile(file);
        width = imgInfo.width;
        height = imgInfo.height;
      } catch {
        // non-image fallback keeps 0x0
      }

      let exifDate = formatDateYmd(file.lastModified);
      if (/\.jpe?g$/i.test(file.name)) {
        try {
          const bytes = new Uint8Array(await file.slice(0, 65536).arrayBuffer());
          const fields = parseJpegExifFields(bytes);
          const dt = fields.find((f) => /^Date/i.test(f.label))?.value;
          if (dt) {
            const match = dt.match(/^(\d{4}):(\d{2}):(\d{2})/);
            if (match) exifDate = `${match[1]}-${match[2]}-${match[3]}`;
          }
        } catch {
          // ignore parse errors
        }
      }

      loaded.push({
        file,
        origName: file.name,
        ext,
        base,
        width,
        height,
        exifDate,
      });
    }
    setItems(loaded);
    setBusy(false);
  };

  const computeNewName = (item: FileMetaItem, index: number): string => {
    let basePart = item.base;
    if (findStr) {
      basePart = basePart.split(findStr).join(replaceStr);
    }
    const seq = String(startNum + index).padStart(digits, "0");
    let out = pattern
      .replaceAll("{name}", basePart)
      .replaceAll("{num}", seq)
      .replaceAll("{date}", item.exifDate)
      .replaceAll("{dim}", `${item.width}x${item.height}`);

    if (caseMode === "lower") out = out.toLowerCase();
    else if (caseMode === "upper") out = out.toUpperCase();
    else if (caseMode === "slug") out = slugifyName(out);

    const ext = caseMode === "upper" ? item.ext.toUpperCase() : item.ext.toLowerCase();
    return `${out || "image-" + seq}${ext}`;
  };

  const exportZip = async () => {
    const used = new Map<string, number>();
    const entries = items.map((item, idx) => {
      let candidate = computeNewName(item, idx);
      const count = used.get(candidate) || 0;
      used.set(candidate, count + 1);
      if (count > 0) {
        const dot = candidate.lastIndexOf(".");
        candidate = `${candidate.slice(0, dot)}-${count + 1}${candidate.slice(dot)}`;
      }
      return { name: candidate, blob: item.file };
    });
    await downloadAsZip(entries, "renamed-images.zip");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <label className="block">
          <span className="font-semibold block mb-1">Filename Template</span>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono"
          />
          <span className="text-[11px] text-slate-500 mt-1 block">Tokens: {`{name}`}, {`{num}`}, {`{date}`}, {`{dim}`}</span>
        </label>

        <label className="block">
          <span className="font-semibold block mb-1">Find &amp; Replace</span>
          <div className="flex gap-1.5">
            <input
              type="text"
              placeholder="Find"
              value={findStr}
              onChange={(e) => setFindStr(e.target.value)}
              className="w-1/2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
            />
            <input
              type="text"
              placeholder="Replace"
              value={replaceStr}
              onChange={(e) => setReplaceStr(e.target.value)}
              className="w-1/2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
            />
          </div>
        </label>

        <label className="block">
          <span className="font-semibold block mb-1">Numbering</span>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              value={startNum}
              onChange={(e) => setStartNum(Math.max(0, Number(e.target.value)))}
              title="Start number"
              className="w-1/2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
            />
            <select
              value={digits}
              onChange={(e) => setDigits(Number(e.target.value))}
              className="w-1/2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2"
            >
              <option value={2}>2 digits (01)</option>
              <option value={3}>3 digits (001)</option>
              <option value={4}>4 digits (0001)</option>
            </select>
          </div>
        </label>

        <label className="block">
          <span className="font-semibold block mb-1">Case Format</span>
          <select
            value={caseMode}
            onChange={(e) => setCaseMode(e.target.value as "keep" | "lower" | "upper" | "slug")}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold"
          >
            <option value="slug">seo-kebab-case</option>
            <option value="lower">lowercase</option>
            <option value="upper">UPPERCASE</option>
            <option value="keep">Keep Original</option>
          </select>
        </label>
      </div>

      <ToolDropzone
        multiple
        label="Drop multiple photos or assets to batch-rename without losing quality"
        hint="Reads JPEG capture dates and pixel dimensions locally; zero re-encoding"
        onFiles={handleFiles}
      />

      {busy && <p className="text-xs font-semibold text-blue-600">Inspecting file metadata locally...</p>}

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <FileSignature className="w-4 h-4 text-blue-600" />
              {items.length} file(s) queued — original pixels untouched
            </div>
            <button
              type="button"
              onClick={exportZip}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> Download Renamed ZIP
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Original Filename</th>
                  <th className="px-4 py-2.5 font-semibold">New Filename Preview</th>
                  <th className="px-4 py-2.5 font-semibold">Dimensions</th>
                  <th className="px-4 py-2.5 font-semibold">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                {items.map((item, idx) => (
                  <tr key={`${item.origName}-${idx}`}>
                    <td className="px-4 py-2.5 text-slate-500 truncate max-w-[200px]">{item.origName}</td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-blue-700 dark:text-blue-400">
                      {computeNewName(item, idx)}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500">{item.width > 0 ? `${item.width}x${item.height}` : "-"}</td>
                    <td className="px-4 py-2.5 text-slate-500">{formatBytes(item.file.size)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
