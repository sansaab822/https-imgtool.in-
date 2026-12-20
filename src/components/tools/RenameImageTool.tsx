"use client";

import { useState } from "react";
import { Archive, FileSignature, GripVertical } from "lucide-react";
import { parseJpegExifFields } from "@/lib/binaryTools";
import { downloadAsZip, formatBytes, loadImageFromFile } from "@/lib/canvasHelpers";
import { ToolDropzone } from "./ToolDropzone";

interface FileMetaItem {
  id: string;
  file: File;
  origName: string;
  ext: string;
  base: string;
  width: number;
  height: number;
  exifDate: string;
  thumbUrl: string;
}

function slugifyName(input: string): string {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "image";
}

function formatDateYmd(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const TOKEN_CHIPS = ["{name}", "{num}", "{date}", "{dim}", "{w}x{h}"];

export function RenameImageTool() {
  const [items, setItems] = useState<FileMetaItem[]>([]);
  const [pattern, setPattern] = useState("{name}-{num}");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [startNum, setStartNum] = useState(1);
  const [digits, setDigits] = useState(3);
  const [findStr, setFindStr] = useState("");
  const [replaceStr, setReplaceStr] = useState("");
  const [caseMode, setCaseMode] = useState<"keep" | "lower" | "upper" | "slug">("slug");
  const [sortBy, setSortBy] = useState<"none" | "az" | "za" | "date-desc" | "date-asc" | "size-asc" | "size-desc">("none");
  const [dragIdx, setDragIdx] = useState<number | null>(null);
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
      let thumbUrl = "";
      try {
        const imgInfo = await loadImageFromFile(file);
        width = imgInfo.width;
        height = imgInfo.height;
        thumbUrl = imgInfo.objectUrl;
      } catch {
        // non-image fallback
      }

      let exifDate = formatDateYmd(file.lastModified);
      if (/\.jpe?g$/i.test(file.name)) {
        try {
          const bytes = new Uint8Array(await file.slice(0, 65536).arrayBuffer());
          const fields = parseJpegExifFields(bytes);
          const dt = fields.find((f) => /^Date/i.test(f.label))?.value;
          const match = dt?.match(/^(\d{4}):(\d{2}):(\d{2})/);
          if (match) exifDate = `${match[1]}-${match[2]}-${match[3]}`;
        } catch {
          // ignore
        }
      }

      loaded.push({
        id: `${file.name}-${Math.random()}`,
        file,
        origName: file.name,
        ext,
        base,
        width,
        height,
        exifDate,
        thumbUrl,
      });
    }
    setItems(loaded);
    setBusy(false);
  };

  const applySort = (next: typeof sortBy) => {
    setSortBy(next);
    if (next === "none") return;
    setItems((prev) => {
      const copy = [...prev];
      if (next === "az") copy.sort((a, b) => a.origName.localeCompare(b.origName));
      else if (next === "za") copy.sort((a, b) => b.origName.localeCompare(a.origName));
      else if (next === "date-desc") copy.sort((a, b) => b.exifDate.localeCompare(a.exifDate));
      else if (next === "date-asc") copy.sort((a, b) => a.exifDate.localeCompare(b.exifDate));
      else if (next === "size-asc") copy.sort((a, b) => a.file.size - b.file.size);
      else if (next === "size-desc") copy.sort((a, b) => b.file.size - a.file.size);
      return copy;
    });
  };

  const handleDropReorder = (toIdx: number) => {
    if (dragIdx === null || dragIdx === toIdx) return;
    setItems((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(dragIdx, 1);
      copy.splice(toIdx, 0, picked);
      return copy;
    });
    setDragIdx(null);
  };

  const computeNewName = (item: FileMetaItem, index: number): string => {
    let basePart = item.base;
    if (findStr) basePart = basePart.split(findStr).join(replaceStr);
    const seq = String(startNum + index).padStart(digits, "0");
    let out = `${prefix}${pattern}${suffix}`
      .replaceAll("{name}", basePart)
      .replaceAll("{num}", seq)
      .replaceAll("{date}", item.exifDate)
      .replaceAll("{dim}", `${item.width}x${item.height}`)
      .replaceAll("{w}x{h}", `${item.width}x${item.height}`);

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
      <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] p-5 space-y-4 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#57534e]">Click to insert token:</span>
          {TOKEN_CHIPS.map((tok) => (
            <button
              key={tok}
              type="button"
              onClick={() => setPattern((p) => `${p}${p.endsWith("-") || !p ? "" : "-"}${tok}`)}
              className="px-2 py-1 rounded-md border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] font-mono font-semibold text-[#0f6b56] hover:border-[#0f6b56]"
            >
              {tok}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block">
            <span className="font-semibold block mb-1">Template Pattern</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-3 py-2 font-mono"
            />
          </label>

          <label className="block">
            <span className="font-semibold block mb-1">Prefix / Suffix</span>
            <div className="flex gap-1.5">
              <input placeholder="Prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="w-1/2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2" />
              <input placeholder="Suffix" value={suffix} onChange={(e) => setSuffix(e.target.value)} className="w-1/2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2" />
            </div>
          </label>

          <label className="block">
            <span className="font-semibold block mb-1">Find &amp; Replace</span>
            <div className="flex gap-1.5">
              <input placeholder="Find" value={findStr} onChange={(e) => setFindStr(e.target.value)} className="w-1/2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2" />
              <input placeholder="Replace" value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} className="w-1/2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2" />
            </div>
          </label>

          <label className="block">
            <span className="font-semibold block mb-1">Numbering</span>
            <div className="flex gap-1.5">
              <input type="number" min={0} value={startNum} onChange={(e) => setStartNum(Math.max(0, Number(e.target.value)))} className="w-1/2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-2" />
              <select value={digits} onChange={(e) => setDigits(Number(e.target.value))} className="w-1/2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2 py-2">
                <option value={2}>01</option>
                <option value={3}>001</option>
                <option value={4}>0001</option>
              </select>
            </div>
          </label>
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          <label className="flex items-center gap-2 font-semibold">
            Case:
            <select value={caseMode} onChange={(e) => setCaseMode(e.target.value as typeof caseMode)} className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5">
              <option value="slug">seo-kebab-case</option>
              <option value="lower">lowercase</option>
              <option value="upper">UPPERCASE</option>
              <option value="keep">Keep Original</option>
            </select>
          </label>

          <label className="flex items-center gap-2 font-semibold">
            Sort Before Numbering:
            <select value={sortBy} onChange={(e) => applySort(e.target.value as typeof sortBy)} className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] px-2.5 py-1.5">
              <option value="none">Upload order / Manual drag</option>
              <option value="date-desc">EXIF Date (Newest first)</option>
              <option value="date-asc">EXIF Date (Oldest first)</option>
              <option value="az">Name (A → Z)</option>
              <option value="za">Name (Z → A)</option>
              <option value="size-desc">Largest file first</option>
              <option value="size-asc">Smallest file first</option>
            </select>
          </label>
        </div>
      </div>

      <ToolDropzone
        multiple
        label="Drop multiple photos to sort, drag-order, and bulk rename losslessly"
        hint="Original bytes stay untouched — reads EXIF capture dates & dimensions in RAM"
        onFiles={handleFiles}
      />

      {busy && <p className="text-xs font-semibold text-[#0f6b56]">Reading file metadata locally...</p>}

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#57534e]">
              <FileSignature className="w-4 h-4 text-[#0f6b56]" />
              {items.length} file(s) ready — drag rows to change sequence order
            </div>
            <button
              type="button"
              onClick={exportZip}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold"
            >
              <Archive className="w-4 h-4" /> Download Renamed ZIP
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f2efe9] dark:bg-[#23211e] border-b border-[#e5e0d7] dark:border-[#2f2c27]">
                <tr>
                  <th className="px-3 py-2.5 w-8"></th>
                  <th className="px-3 py-2.5 font-semibold">Original</th>
                  <th className="px-3 py-2.5 font-semibold">New Filename Preview</th>
                  <th className="px-3 py-2.5 font-semibold">Date</th>
                  <th className="px-3 py-2.5 font-semibold">Dimensions</th>
                  <th className="px-3 py-2.5 font-semibold">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece7de] dark:divide-[#26231f]">
                {items.map((item, idx) => (
                  <tr
                    key={item.id}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropReorder(idx)}
                    className={`cursor-grab ${dragIdx === idx ? "opacity-50" : ""}`}
                  >
                    <td className="px-3 py-2 text-[#9e968b]"><GripVertical className="w-3.5 h-3.5" /></td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        {item.thumbUrl && <img src={item.thumbUrl} alt="" className="w-8 h-8 rounded object-cover shrink-0 border border-[#e5e0d7]" />}
                        <span className="text-[#6f6960] truncate max-w-[160px]">{item.origName}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-[#0f6b56] dark:text-[#34d399]">
                      {computeNewName(item, idx)}
                    </td>
                    <td className="px-3 py-2 text-[#6f6960]">{item.exifDate}</td>
                    <td className="px-3 py-2 text-[#6f6960]">{item.width > 0 ? `${item.width}×${item.height}` : "-"}</td>
                    <td className="px-3 py-2 text-[#6f6960]">{formatBytes(item.file.size)}</td>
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
