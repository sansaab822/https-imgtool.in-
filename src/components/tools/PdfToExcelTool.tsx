"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { buildXlsxBlob } from "@/lib/binaryTools";
import { downloadBlob, stripExtension } from "@/lib/canvasHelpers";
import { getPdfJs } from "@/lib/pdfClient";
import { ToolDropzone } from "./ToolDropzone";

interface TextItemPos {
  str: string;
  x: number;
  y: number;
}

export function PdfToExcelTool() {
  const [rows, setRows] = useState<string[][]>([]);
  const [fileName, setFileName] = useState("extracted-table");
  const [rowTol, setRowTol] = useState(4);
  const [colGap, setColGap] = useState(14);
  const [busy, setBusy] = useState(false);
  const [rawPages, setRawPages] = useState<TextItemPos[][]>([]);

  const parseRowsFromPages = (pages: TextItemPos[][], yTol: number, xGap: number) => {
    const out: string[][] = [];
    for (const items of pages) {
      const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
      const lines: TextItemPos[][] = [];
      for (const item of sorted) {
        if (!item.str.trim()) continue;
        const match = lines.find((line) => Math.abs(line[0].y - item.y) <= yTol);
        if (match) match.push(item);
        else lines.push([item]);
      }

      for (const line of lines) {
        line.sort((a, b) => a.x - b.x);
        const cells: string[] = [];
        let current = line[0].str;
        let prevEnd = line[0].x + line[0].str.length * 4;
        for (let i = 1; i < line.length; i++) {
          const gap = line[i].x - prevEnd;
          if (gap > xGap) {
            cells.push(current.trim());
            current = line[i].str;
          } else {
            current += (gap > 2 ? " " : "") + line[i].str;
          }
          prevEnd = line[i].x + line[i].str.length * 4;
        }
        cells.push(current.trim());
        if (cells.some(Boolean)) out.push(cells);
      }
    }
    return out;
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setFileName(stripExtension(f.name));

    const bytes = new Uint8Array(await f.arrayBuffer());
    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: bytes }).promise;
    const pages: TextItemPos[][] = [];

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const tokens: TextItemPos[] = [];
      for (const item of content.items) {
        if ("str" in item && "transform" in item) {
          tokens.push({
            str: item.str,
            x: item.transform[4],
            y: item.transform[5],
          });
        }
      }
      pages.push(tokens);
    }

    setRawPages(pages);
    setRows(parseRowsFromPages(pages, rowTol, colGap));
    setBusy(false);
  };

  const reparse = (nextY: number, nextX: number) => {
    setRowTol(nextY);
    setColGap(nextX);
    if (rawPages.length > 0) setRows(parseRowsFromPages(rawPages, nextY, nextX));
  };

  const exportXlsx = async () => {
    if (rows.length === 0) return;
    const blob = await buildXlsxBlob(rows, "PDF_Data");
    downloadBlob(blob, `${fileName}.xlsx`);
  };

  const exportCsv = () => {
    if (rows.length === 0) return;
    const csv = rows
      .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `${fileName}.csv`);
  };

  return (
    <div className="space-y-6">
      <ToolDropzone
        accept="application/pdf,.pdf"
        label="Drop a text-based PDF statement, invoice, or report to extract tables"
        hint="Coordinate parsing & .xlsx building run 100% locally"
        onFiles={handleFiles}
      />

      {busy && (
        <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          <Loader2 className="w-4 h-4 animate-spin" /> Extracting PDF text coordinates...
        </div>
      )}

      {rawPages.length > 0 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap gap-5">
              <label className="font-semibold">
                Row Y-Tolerance: {rowTol}pt
                <input type="range" min={1} max={15} value={rowTol} onChange={(e) => reparse(Number(e.target.value), colGap)} className="ml-2 accent-blue-600" />
              </label>
              <label className="font-semibold">
                Column Gap Split: {colGap}pt
                <input type="range" min={4} max={45} value={colGap} onChange={(e) => reparse(rowTol, Number(e.target.value))} className="ml-2 accent-blue-600" />
              </label>
            </div>

            <div className="flex gap-2">
              <button type="button" disabled={rows.length === 0} onClick={exportXlsx} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold">
                <FileSpreadsheet className="w-4 h-4" /> Download .XLSX
              </button>
              <button type="button" disabled={rows.length === 0} onClick={exportCsv} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold">
                <Download className="w-4 h-4" /> Download .CSV
              </button>
            </div>
          </div>

          {rows.length === 0 ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-4 text-xs text-amber-800 dark:text-amber-200">
              No selectable text layer detected—this PDF may be a flat camera scan image without embedded digital text.
            </p>
          ) : (
            <div className="overflow-x-auto max-h-96 rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs border-collapse">
                <tbody>
                  {rows.slice(0, 60).map((r, rIdx) => (
                    <tr key={rIdx} className="border-b border-slate-200 dark:border-slate-800 odd:bg-white even:bg-slate-50/70 dark:odd:bg-slate-900 dark:even:bg-slate-950">
                      {r.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 whitespace-nowrap border-r border-slate-100 dark:border-slate-800">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
