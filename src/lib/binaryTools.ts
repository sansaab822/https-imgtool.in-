import JSZip from "jszip";

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/** Updates or inserts JFIF APP0 DPI metadata (density units = 1, dots per inch). */
export function setJpegDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw new Error("Not a valid JPEG binary stream.");
  }
  const safeDpi = Math.max(1, Math.min(65535, Math.round(dpi)));

  // Scan segments after SOI (0xFFD8) for APP0 JFIF
  let pos = 2;
  while (pos + 4 < bytes.length) {
    if (bytes[pos] !== 0xff) break;
    const marker = bytes[pos + 1];
    if (marker === 0xda || marker === 0xd9) break; // SOS or EOI
    if (marker >= 0xd0 && marker <= 0xd7) {
      pos += 2;
      continue;
    }
    const segLen = (bytes[pos + 2] << 8) | bytes[pos + 3];
    if (
      marker === 0xe0 &&
      segLen >= 16 &&
      bytes[pos + 4] === 0x4a && // J
      bytes[pos + 5] === 0x46 && // F
      bytes[pos + 6] === 0x49 && // I
      bytes[pos + 7] === 0x46 && // F
      bytes[pos + 8] === 0x00
    ) {
      const out = new Uint8Array(bytes);
      out[pos + 11] = 1; // units = DPI
      out[pos + 12] = (safeDpi >> 8) & 0xff;
      out[pos + 13] = safeDpi & 0xff;
      out[pos + 14] = (safeDpi >> 8) & 0xff;
      out[pos + 15] = safeDpi & 0xff;
      return out;
    }
    pos += 2 + segLen;
  }

  // Insert a clean JFIF APP0 segment immediately after SOI
  const app0 = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10,
    0x4a, 0x46, 0x49, 0x46, 0x00,
    0x01, 0x01,
    0x01, // units = DPI
    (safeDpi >> 8) & 0xff, safeDpi & 0xff,
    (safeDpi >> 8) & 0xff, safeDpi & 0xff,
    0x00, 0x00,
  ]);
  const out = new Uint8Array(bytes.length + app0.length);
  out.set(bytes.slice(0, 2), 0);
  out.set(app0, 2);
  out.set(bytes.slice(2), 2 + app0.length);
  return out;
}

/** Updates or inserts PNG pHYs chunk with exact pixels-per-meter values and valid CRC32. */
export function setPngDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 33 || !sig.every((b, idx) => bytes[idx] === b)) {
    throw new Error("Not a valid PNG binary stream.");
  }

  const ppm = Math.round(dpi / 0.0254);
  const physChunk = new Uint8Array(21); // 4 len + 4 type + 9 data + 4 crc
  const view = new DataView(physChunk.buffer);
  view.setUint32(0, 9, false);
  physChunk[4] = 0x70; // p
  physChunk[5] = 0x48; // H
  physChunk[6] = 0x59; // Y
  physChunk[7] = 0x73; // s
  view.setUint32(8, ppm, false);
  view.setUint32(12, ppm, false);
  physChunk[16] = 1; // meter unit
  view.setUint32(17, crc32(physChunk.slice(4, 17)), false);

  const chunks: Uint8Array[] = [bytes.slice(0, 8)];
  let pos = 8;
  let inserted = false;

  while (pos + 12 <= bytes.length) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset + pos, 8);
    const len = dv.getUint32(0, false);
    const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
    const total = 12 + len;
    if (pos + total > bytes.length) break;

    if (type === "pHYs") {
      chunks.push(physChunk);
      inserted = true;
    } else {
      if (!inserted && type === "IDAT") {
        chunks.push(physChunk);
        inserted = true;
      }
      chunks.push(bytes.slice(pos, pos + total));
    }
    pos += total;
  }

  const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export function detectImageDpi(bytes: Uint8Array): { dpiX: number; dpiY: number; source: string } | null {
  if (bytes.length >= 20 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let pos = 2;
    while (pos + 4 < bytes.length) {
      if (bytes[pos] !== 0xff) break;
      const marker = bytes[pos + 1];
      if (marker === 0xda || marker === 0xd9) break;
      const segLen = (bytes[pos + 2] << 8) | bytes[pos + 3];
      if (marker === 0xe0 && segLen >= 16 && bytes[pos + 4] === 0x4a && bytes[pos + 5] === 0x46) {
        const unit = bytes[pos + 11];
        const x = (bytes[pos + 12] << 8) | bytes[pos + 13];
        const y = (bytes[pos + 14] << 8) | bytes[pos + 15];
        if (unit === 1 && x > 0) return { dpiX: x, dpiY: y, source: "JFIF APP0 (DPI)" };
        if (unit === 2 && x > 0) {
          return { dpiX: Math.round(x * 2.54), dpiY: Math.round(y * 2.54), source: "JFIF APP0 (DPC)" };
        }
      }
      pos += 2 + segLen;
    }
  }
  if (bytes.length > 33 && bytes[0] === 0x89 && bytes[1] === 0x50) {
    let pos = 8;
    while (pos + 12 <= bytes.length) {
      const dv = new DataView(bytes.buffer, bytes.byteOffset + pos, 8);
      const len = dv.getUint32(0, false);
      const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
      if (type === "pHYs" && len === 9) {
        const dataView = new DataView(bytes.buffer, bytes.byteOffset + pos + 8, 9);
        const ppmX = dataView.getUint32(0, false);
        const ppmY = dataView.getUint32(4, false);
        const unit = bytes[pos + 16];
        if (unit === 1 && ppmX > 0) {
          return {
            dpiX: Math.round(ppmX * 0.0254),
            dpiY: Math.round(ppmY * 0.0254),
            source: "PNG pHYs chunk",
          };
        }
      }
      pos += 12 + len;
    }
  }
  return null;
}

export interface ExifField {
  group: "Camera" | "Capture" | "GPS" | "File";
  label: string;
  value: string;
}

const IFD0_TAGS: Record<number, string> = {
  0x010f: "Camera Make",
  0x0110: "Camera Model",
  0x0112: "Orientation",
  0x011a: "X Resolution",
  0x011b: "Y Resolution",
  0x0131: "Software",
  0x0132: "Date Modified",
  0x013b: "Artist / Author",
  0x8298: "Copyright",
};

const EXIF_TAGS: Record<number, string> = {
  0x829a: "Exposure Time",
  0x829d: "F-Number",
  0x8827: "ISO Speed",
  0x9003: "Date Taken (Original)",
  0x9004: "Date Digitized",
  0x920a: "Focal Length",
  0xa434: "Lens Model",
};

export function parseJpegExifFields(bytes: Uint8Array): ExifField[] {
  const fields: ExifField[] = [];
  if (bytes.length < 12 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return fields;

  let pos = 2;
  while (pos + 4 < bytes.length) {
    if (bytes[pos] !== 0xff) break;
    const marker = bytes[pos + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const segLen = (bytes[pos + 2] << 8) | bytes[pos + 3];
    if (
      marker === 0xe1 &&
      segLen > 14 &&
      bytes[pos + 4] === 0x45 &&
      bytes[pos + 5] === 0x78 &&
      bytes[pos + 6] === 0x69 &&
      bytes[pos + 7] === 0x66
    ) {
      const tiffStart = pos + 10;
      const littleEndian = bytes[tiffStart] === 0x49 && bytes[tiffStart + 1] === 0x49;
      const view = new DataView(bytes.buffer, bytes.byteOffset + tiffStart, bytes.length - tiffStart);

      const u16 = (off: number) => (off + 2 <= view.byteLength ? view.getUint16(off, littleEndian) : 0);
      const u32 = (off: number) => (off + 4 <= view.byteLength ? view.getUint32(off, littleEndian) : 0);

      const readAscii = (valOffset: number, count: number) => {
        const start = count <= 4 ? valOffset : u32(valOffset);
        if (start + count > view.byteLength) return "";
        let str = "";
        for (let i = 0; i < count - 1; i++) {
          const ch = view.getUint8(start + i);
          if (ch === 0) break;
          str += String.fromCharCode(ch);
        }
        return str.trim();
      };

      const readRational = (valOffset: number) => {
        const off = u32(valOffset);
        if (off + 8 > view.byteLength) return null;
        const num = u32(off);
        const den = u32(off + 4);
        if (!den) return null;
        return num / den;
      };

      const readIfd = (ifdOffset: number, map: Record<number, string>, group: ExifField["group"]) => {
        if (!ifdOffset || ifdOffset + 2 > view.byteLength) return { exifPtr: 0, gpsPtr: 0 };
        const entries = u16(ifdOffset);
        let exifPtr = 0;
        let gpsPtr = 0;

        for (let i = 0; i < entries; i++) {
          const entryOff = ifdOffset + 2 + i * 12;
          if (entryOff + 12 > view.byteLength) break;
          const tag = u16(entryOff);
          const type = u16(entryOff + 2);
          const count = u32(entryOff + 4);
          const valOff = entryOff + 8;

          if (tag === 0x8769) exifPtr = u32(valOff);
          else if (tag === 0x8825) gpsPtr = u32(valOff);
          else if (map[tag]) {
            let formatted = "";
            if (type === 2) {
              formatted = readAscii(count <= 4 ? valOff : valOff, count);
            } else if (type === 3) {
              formatted = String(u16(valOff));
            } else if (type === 4) {
              formatted = String(u32(valOff));
            } else if (type === 5) {
              const r = readRational(valOff);
              if (r !== null) {
                if (tag === 0x829a && r < 1 && r > 0) formatted = `1/${Math.round(1 / r)} sec`;
                else if (tag === 0x829d) formatted = `f/${r.toFixed(1)}`;
                else if (tag === 0x920a) formatted = `${r.toFixed(1)} mm`;
                else formatted = r.toFixed(2);
              }
            }
            if (formatted) fields.push({ group, label: map[tag], value: formatted });
          }
        }
        return { exifPtr, gpsPtr };
      };

      const ifd0Offset = u32(4);
      const { exifPtr, gpsPtr } = readIfd(ifd0Offset, IFD0_TAGS, "Camera");
      if (exifPtr) readIfd(exifPtr, EXIF_TAGS, "Capture");

      if (gpsPtr && gpsPtr + 2 <= view.byteLength) {
        const entries = u16(gpsPtr);
        let latRef = "N";
        let lonRef = "E";
        let latVal: number | null = null;
        let lonVal: number | null = null;

        const readGpsCoord = (valOff: number) => {
          const off = u32(valOff);
          if (off + 24 > view.byteLength) return null;
          const d = u32(off) / Math.max(1, u32(off + 4));
          const m = u32(off + 8) / Math.max(1, u32(off + 12));
          const s = u32(off + 16) / Math.max(1, u32(off + 20));
          return d + m / 60 + s / 3600;
        };

        for (let i = 0; i < entries; i++) {
          const eOff = gpsPtr + 2 + i * 12;
          if (eOff + 12 > view.byteLength) break;
          const tag = u16(eOff);
          const count = u32(eOff + 4);
          if (tag === 1) latRef = readAscii(eOff + 8, count) || "N";
          if (tag === 2) latVal = readGpsCoord(eOff + 8);
          if (tag === 3) lonRef = readAscii(eOff + 8, count) || "E";
          if (tag === 4) lonVal = readGpsCoord(eOff + 8);
        }
        if (latVal !== null && lonVal !== null) {
          const signedLat = latRef === "S" ? -latVal : latVal;
          const signedLon = lonRef === "W" ? -lonVal : lonVal;
          fields.push({
            group: "GPS",
            label: "GPS Coordinates",
            value: `${signedLat.toFixed(6)}, ${signedLon.toFixed(6)}`,
          });
        }
      }
      break;
    }
    pos += 2 + segLen;
  }

  return fields;
}

/** Builds a standard multi-size Windows/Browser .ico file wrapping PNG buffers. */
export function buildMultiSizeIco(items: Array<{ size: number; png: Uint8Array }>): Blob {
  const count = items.length;
  const headerSize = 6 + count * 16;
  const totalSize = headerSize + items.reduce((acc, item) => acc + item.png.length, 0);
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type = 1 (ICO)
  view.setUint16(4, count, true);

  let dataOffset = headerSize;
  items.forEach((item, idx) => {
    const dirOff = 6 + idx * 16;
    out[dirOff] = item.size >= 256 ? 0 : item.size;
    out[dirOff + 1] = item.size >= 256 ? 0 : item.size;
    out[dirOff + 2] = 0;
    out[dirOff + 3] = 0;
    view.setUint16(dirOff + 4, 1, true); // planes
    view.setUint16(dirOff + 6, 32, true); // bpp
    view.setUint32(dirOff + 8, item.png.length, true);
    view.setUint32(dirOff + 12, dataOffset, true);
    out.set(item.png, dataOffset);
    dataOffset += item.png.length;
  });

  return new Blob([out], { type: "image/x-icon" });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colIndexToLetters(idx: number): string {
  let n = idx + 1;
  let s = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

/** Generates a standards-compliant .xlsx workbook using JSZip with zero external spreadsheet deps. */
export async function buildXlsxBlob(rows: string[][], sheetName = "ExtractedData"): Promise<Blob> {
  const zip = new JSZip();
  const safeSheet = escapeXml(sheetName.slice(0, 31) || "Sheet1");

  const rowXml = rows
    .map((row, rIdx) => {
      const cells = row
        .map((cell, cIdx) => {
          const ref = `${colIndexToLetters(cIdx)}${rIdx + 1}`;
          const trimmed = cell.trim();
          const num = trimmed !== "" && !Number.isNaN(Number(trimmed)) ? Number(trimmed) : null;
          if (num !== null && Number.isFinite(num) && !/^0\d+/.test(trimmed)) {
            return `<c r="${ref}"><v>${num}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(cell)}</t></is></c>`;
        })
        .join("");
      return `<row r="${rIdx + 1}">${cells}</row>`;
    })
    .join("");

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`
  );

  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${safeSheet}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`
  );

  zip.file(
    "xl/worksheets/sheet1.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowXml}</sheetData>
</worksheet>`
  );

  return zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export interface StlTriangle {
  v1: [number, number, number];
  v2: [number, number, number];
  v3: [number, number, number];
}

/** Builds a valid binary STL mesh file from 3D triangles. */
export function buildBinaryStlBlob(triangles: StlTriangle[], headerText = "imgtool.in 3D Mesh"): Blob {
  const buf = new ArrayBuffer(84 + triangles.length * 50);
  const view = new DataView(buf);
  const out = new Uint8Array(buf);

  for (let i = 0; i < Math.min(79, headerText.length); i++) {
    out[i] = headerText.charCodeAt(i);
  }
  view.setUint32(80, triangles.length, true);

  let offset = 84;
  for (const t of triangles) {
    const ux = t.v2[0] - t.v1[0];
    const uy = t.v2[1] - t.v1[1];
    const uz = t.v2[2] - t.v1[2];
    const vx = t.v3[0] - t.v1[0];
    const vy = t.v3[1] - t.v1[1];
    const vz = t.v3[2] - t.v1[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    const nums = [nx, ny, nz, ...t.v1, ...t.v2, ...t.v3];
    for (let j = 0; j < 12; j++) {
      view.setFloat32(offset + j * 4, nums[j], true);
    }
    view.setUint16(offset + 48, 0, true);
    offset += 50;
  }

  return new Blob([buf], { type: "model/stl" });
}
