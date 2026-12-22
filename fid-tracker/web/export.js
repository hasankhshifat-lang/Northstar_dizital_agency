// Excel (.xlsx) and PDF makers for the Export page (owner 2026-12-08). Runs in the browser only.
// Built into public/export.txt with `npm run build:export` and served at /export.js; nothing leaves the device.
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { unzipSync, strFromU8 } from "fflate";

// ---------- .xlsx writer (owner 2026-12-21: ExcelJS, so files open cleanly in Excel on iPhone, Windows and Mac) ----------
// ExcelJS (MIT) is served at /xlsxw.js and loaded only when an Excel file is made.
let XL = null;
const loadExcel = () => XL ??= new Promise((ok, bad) => { if (window.ExcelJS) return ok(window.ExcelJS);
  const sc = document.createElement("script"); sc.src = "/xlsxw.js?v=" + (window.LIB_V || "");
  sc.onload = () => window.ExcelJS ? ok(window.ExcelJS) : bad(new Error("Excel tool did not load."));
  sc.onerror = () => { XL = null; bad(new Error("Could not load the Excel tool (offline?).")); }; document.head.appendChild(sc); });
const ARGB = { red: "FFC01048", amber: "FFB54708", green: "FF067647", bold: "FF26284A" };
// pictures in cells: each picture fits a PIC_PX square, anchored to its cell (moves and sorts with the row)
const PIC_PX = 56, PIC_ROW_PT = 46;
const fitPic = (p, box) => { const k = Math.min(box / p.w, box / p.h); return [Math.max(1, Math.round(p.w * k)), Math.max(1, Math.round(p.h * k))]; };
const cleanTxt = (v) => String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
async function xlsx(sheets, filename) { // sheets: [{name, title, lines[], columns:[{h,w}], rows:[[v|{v,tone}]], pics?:[{data,w,h}|null], picCol?, filter?}]
  const ExcelJS = await loadExcel(), wb = new ExcelJS.Workbook(), media = new Map(), used = new Set();
  wb.creator = "TCP FID Tracker"; wb.created = new Date();
  const line = { style: "thin", color: { argb: "FFE0E0EC" } }, border = { top: line, left: line, bottom: line, right: line };
  for (const [si, sh] of sheets.entries()) {
    let name = (sh.name || `Sheet${si + 1}`).replace(/[\\/?*[\]:]/g, " ").slice(0, 31).trim() || `Sheet${si + 1}`;
    while (used.has(name.toLowerCase())) name = `${name.slice(0, 28)} ${si + 1}`; used.add(name.toLowerCase());
    const ws = wb.addWorksheet(name), n = sh.columns.length;
    ws.columns = sh.columns.map((c) => ({ width: c.w ?? 14 }));
    let r = 0;
    if (sh.title) { r++; const c = ws.getCell(r, 1); c.value = cleanTxt(sh.title); c.font = { bold: true, size: 14, color: { argb: "FF5B5F97" } }; ws.getRow(r).height = 24; }
    for (const l of sh.lines ?? []) { r++; const c = ws.getCell(r, 1); c.value = cleanTxt(l); c.font = { size: 9, color: { argb: "FF64668A" } }; }
    if (sh.title || sh.lines?.length) r++;
    const head = ++r, hr = ws.getRow(head); hr.height = 20;
    sh.columns.forEach((col, i) => { const c = hr.getCell(i + 1); c.value = cleanTxt(col.h); c.font = { bold: true, color: { argb: "FFFFFFFF" } };
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF5B5F97" } }; c.alignment = { vertical: "middle", wrapText: true }; c.border = border; });
    sh.rows.forEach((row, ri) => { r++; const xr = ws.getRow(r);
      row.forEach((v, i) => { let tone; if (v && typeof v === "object") { tone = v.tone; v = v.v; }
        const c = xr.getCell(i + 1);
        c.value = v === null || v === undefined || v === "" ? null : typeof v === "number" ? (Number.isFinite(v) ? v : null) : cleanTxt(v);
        c.alignment = { vertical: "top", wrapText: typeof v === "string" }; c.border = border;
        if (ARGB[tone]) c.font = { bold: true, color: { argb: ARGB[tone] } }; });
      const pic = sh.pics?.[ri];
      if (sh.pics) xr.height = PIC_ROW_PT;
      if (pic) { if (!media.has(pic)) media.set(pic, wb.addImage({ buffer: pic.data, extension: "jpeg" })); // the same picture is stored once
        // two-cell anchor with exact offsets (EMU) inside the picture cell: the form Excel itself writes, valid against the schema
        const [w, h] = fitPic(pic, PIC_PX), c0 = sh.picCol ?? 0, E = 9525;
        ws.addImage(media.get(pic), { tl: { nativeCol: c0, nativeColOff: 4 * E, nativeRow: r - 1, nativeRowOff: 3 * E },
          br: { nativeCol: c0, nativeColOff: (4 + w) * E, nativeRow: r - 1, nativeRowOff: (3 + h) * E }, editAs: "oneCell" }); } });
    ws.views = [{ state: "frozen", ySplit: head, topLeftCell: `A${head + 1}` }];
    if (sh.rows.length && sh.filter !== false) ws.autoFilter = { from: { row: head, column: 1 }, to: { row: head + sh.rows.length, column: n } };
  }
  const buf = await wb.xlsx.writeBuffer();
  save(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), filename);
}

// ---------- PDF (A4 landscape, tables) ----------
const latin = (v) => String(v ?? "").replace(/[→➜]/g, "->").replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/·/g, "|").replace(/[^\x09\x0a\x0d\x20-\x7e\xa0-\xff]/g, "");
const RGB = { red: [192, 16, 72], amber: [181, 71, 8], green: [6, 118, 71], bold: [38, 40, 74] };
function pdf(spec, filename) { // spec: {title, lines[], blocks:[{heading, columns:[{h,w}], rows, note}] | {heading, kpis:[[label,value,tone]]}}
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth(), M = 32;
  doc.setFillColor(91, 95, 151); doc.rect(0, 0, W, 58, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.text(latin(spec.title), M, 30);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.text(latin(spec.lines.join("   |   ")), M, 46, { maxWidth: W - 2 * M });
  let y = 76;
  for (const b of spec.blocks) {
    if (y > doc.internal.pageSize.getHeight() - 90) { doc.addPage(); y = 40; }
    doc.setTextColor(31, 29, 61); doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.text(latin(b.heading), M, y); y += 8;
    if (b.kpis) { // tiles
      const per = Math.min(b.kpis.length, 6), w = (W - 2 * M - (per - 1) * 8) / per;
      b.kpis.forEach(([label, value, tone], i) => { const cx = M + (i % per) * (w + 8), cy = y + Math.floor(i / per) * 52;
        doc.setFillColor(243, 242, 251); doc.roundedRect(cx, cy, w, 44, 6, 6, "F");
        doc.setTextColor(...(RGB[tone] ?? RGB.bold)); doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.text(latin(value), cx + 10, cy + 22);
        doc.setTextColor(107, 106, 138); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.text(latin(label), cx + 10, cy + 36); });
      y += Math.ceil(b.kpis.length / per) * 52 + 14; continue;
    }
    if (b.bar) { // growth points bar
      const bw = W - 2 * M, v = Math.max(0, Math.min(100, b.bar.value));
      doc.setFillColor(240, 68, 56); doc.roundedRect(M, y + 4, bw, 18, 5, 5, "F");
      if (v) { doc.setFillColor(18, 183, 106); doc.roundedRect(M, y + 4, Math.max(10, bw * v / 100), 18, 5, 5, "F"); }
      doc.setTextColor(255, 255, 255); doc.setFontSize(9); doc.setFont("helvetica", "bold");
      doc.text(`${b.bar.left}`, M + 8, y + 16); doc.text(`${b.bar.right}`, M + bw - 8, y + 16, { align: "right" });
      doc.setTextColor(107, 106, 138); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.text(latin(b.bar.note), M, y + 34);
      y += 60; continue;
    }
    if (!b.rows.length) { doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(107, 106, 138); doc.text("Nothing matches.", M, y + 12); y += 30; continue; }
    autoTable(doc, {
      startY: y + 4, margin: { left: M, right: M, top: 36, bottom: 30 }, theme: "grid",
      head: [b.columns.map((c) => latin(c.h))],
      // a picture row gets its height from 4 blank lines in the picture cell (not minCellHeight), so it is never split across two pages
      body: b.rows.map((r) => r.map((v, ci) => (b.pics && ci === (b.picCol ?? 0) ? "\n\n\n" : latin(v && typeof v === "object" ? v.v : v)))),
      columnStyles: Object.fromEntries(b.columns.map((c, i) => [i, c.pw ? { cellWidth: c.pw } : {}])),
      styles: { fontSize: 7.5, cellPadding: 3, lineColor: [224, 224, 236], lineWidth: 0.5, textColor: [38, 40, 74], overflow: "linebreak", valign: "top" },
      headStyles: { fillColor: [91, 95, 151], textColor: 255, fontStyle: "bold", fontSize: 8 },
      alternateRowStyles: { fillColor: [246, 246, 250] },
      ...(b.pics ? { rowPageBreak: "avoid", didDrawCell: (d) => { if (d.section !== "body" || d.column.index !== (b.picCol ?? 0)) return;
        const pic = b.pics[d.row.index]; if (!pic) return;
        const box = Math.min(d.cell.width, 40) - 4, [w, h] = fitPic(pic, box);
        try { doc.addImage(pic.data, "JPEG", d.cell.x + (d.cell.width - w) / 2, d.cell.y + 2, w, h); } catch { /* a broken picture is left out */ } } } : {}),
      didParseCell: (d) => { if (d.section !== "body") return; const v = b.rows[d.row.index][d.column.index];
        if (v && typeof v === "object" && RGB[v.tone]) { d.cell.styles.textColor = RGB[v.tone]; d.cell.styles.fontStyle = "bold"; } },
    });
    y = doc.lastAutoTable.finalY + 22;
    if (b.note) { doc.setFontSize(8); doc.setTextColor(107, 106, 138); const nl = doc.splitTextToSize(latin(b.note), W - 2 * M); doc.text(nl, M, y - 10); y += 12 + (nl.length - 1) * 10; }
  }
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(150, 150, 170);
    doc.text(`${latin(spec.title)}  |  page ${i} of ${n}`, W - M, doc.internal.pageSize.getHeight() - 14, { align: "right" }); }
  save(doc.output("blob"), filename);
}
function save(blob, filename) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
// ---------- tiny .xlsx reader for the Store import (owner 2026-12-20) ----------
// Returns [{name, rows}] with rows as arrays of cell values (strings or numbers), in sheet order. Formulas give their saved result.
function readXlsx(buf) {
  let files;
  try { files = unzipSync(new Uint8Array(buf)); } catch { throw new Error("This is not an Excel .xlsx file (old .xls files: open in Excel and Save As .xlsx or CSV)."); }
  const xml = (name) => files[name] ? new DOMParser().parseFromString(strFromU8(files[name]), "application/xml") : null;
  const tags = (node, tag) => node ? Array.from(node.getElementsByTagNameNS("*", tag)) : [];
  const wb = xml("xl/workbook.xml"); if (!wb) throw new Error("No workbook found in this file.");
  const shared = tags(xml("xl/sharedStrings.xml"), "si").map(si => tags(si, "t").map(t => t.textContent).join(""));
  const rels = {}; for (const r of tags(xml("xl/_rels/workbook.xml.rels"), "Relationship")) rels[r.getAttribute("Id")] = r.getAttribute("Target");
  const colNum = (ref) => { let n = 0; for (const ch of ref.replace(/\d+$/, "")) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  return tags(wb, "sheet").map(sh => {
    const rid = sh.getAttribute("r:id") || sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
    let target = (rels[rid] || "").replace(/^\//, ""); if (!target.startsWith("xl/")) target = "xl/" + target;
    const doc = xml(target), rows = [];
    for (const row of tags(doc, "row")) {
      const r = (+row.getAttribute("r") || rows.length + 1) - 1, cells = [];
      tags(row, "c").forEach((c, i) => {
        const t = c.getAttribute("t"), v = tags(c, "v")[0]?.textContent ?? "", ref = c.getAttribute("r");
        let val = t === "s" ? shared[+v] ?? "" : t === "inlineStr" ? tags(c, "t").map(x => x.textContent).join("") : t === "b" ? (v === "1" ? "TRUE" : "FALSE")
          : t === "str" || t === "e" ? v : v === "" ? "" : Number(v);
        if (typeof val === "number" && !Number.isFinite(val)) val = v;
        cells[ref ? colNum(ref) : i] = val;
      });
      rows[r] = Array.from(cells, x => x ?? "");
    }
    return { name: sh.getAttribute("name") || "Sheet", rows: Array.from(rows, x => x ?? []) };
  });
}
window.FidExport = { xlsx, pdf, readXlsx };
