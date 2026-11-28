// CSV in and out. Exports carry a BOM so Excel opens accents correctly, and
// cells that start with = + - @ are prefixed so a spreadsheet can't run them.

export function toCsv(headers: string[], rows: (string | number)[][]) {
  const cell = (v: string | number) => {
    let s = String(v);
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [headers, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}

export function download(filename: string, content: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** RFC 4180-ish parser: quoted fields, escaped quotes, CRLF/LF, comma or semicolon. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let f = "";
  let q = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"' && src[i + 1] === '"') { f += '"'; i++; }
      else if (c === '"') q = false;
      else f += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(f); f = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else f += c;
  }
  row.push(f);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

export const PLANTILLA_CSV = toCsv(
  ["fecha", "hora", "folio", "producto", "categoria", "cantidad", "precio_unitario", "estado", "canal"],
  [
    ["2026-11-02", "10:15", "A-1001", "Café de olla 250 g", "Café", 2, "145.00", "pagada", "tienda"],
    ["2026-11-02", "10:15", "A-1001", "Taza de barro", "Accesorios", 1, "120.00", "pagada", "tienda"],
    ["2026-11-03", "18:40", "A-1002", "Café de olla 250 g", "Café", 1, "145.00", "pagada", "redes"],
    ["2026-11-04", "", "A-1003", "Taza de barro", "Accesorios", 3, "120.00", "pendiente", "mostrador"],
  ],
);
