// Excel (.xlsx) and PDF makers for the Export page (owner 2026-12-08). Runs in the browser only.
// Built into public/export.txt with `npm run build:export` and served at /export.js; nothing leaves the device.
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { unzipSync, strFromU8 } from "fflate";

// ---------- tiny .xlsx writer (zip "store" + SpreadsheetML) ----------
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) { // files: [[name, string | Uint8Array]]
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const u16 = (v) => [v & 255, (v >> 8) & 255], u32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
  for (const [name, text] of files) {
    const nb = enc.encode(name), data = typeof text === "string" ? enc.encode(text) : text, crc = crc32(data);
    const head = [...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nb.length), ...u16(0)];
    parts.push(new Uint8Array(head), nb, data);
    central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length),
      ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
    off += head.length + nb.length + data.length;
  }
  const csize = central.reduce((a, b) => a + b.length, 0);
  const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(csize), ...u32(off), ...u16(0)]);
  return new Blob([...parts, ...central, end], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
const x = (v) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const col = (i) => { let s = ""; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
// styles: 0 normal, 1 header, 2 title, 3 muted, 4 red, 5 amber, 6 green, 7 bold
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="7"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
<font><b/><sz val="16"/><color rgb="FF2B2671"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF6B6A8A"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FFC01048"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFB54708"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF067647"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2B2671"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border/><border><bottom style="thin"><color rgb="FFE8E6F4"/></bottom></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" applyFont="1" applyFill="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="0" applyFont="1"/>
<xf numFmtId="0" fontId="4" fillId="0" borderId="1" applyFont="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="5" fillId="0" borderId="1" applyFont="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="6" fillId="0" borderId="1" applyFont="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyFont="1"><alignment vertical="top"/></xf></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
const TONE = { red: 4, amber: 5, green: 6, bold: 7 };
function sheetXml(sh, drawing) { // sh: {title, lines[], columns:[{h,w}], rows:[[v|{v,tone}]], pics?:[{data,w,h}|null] per row, picCol?}
  const rows = [], anchors = []; let r = 0;
  const cell = (c, ri, v, st) => { if (v && typeof v === "object") { st = TONE[v.tone] ?? st; v = v.v; }
    const ref = `${col(c)}${ri}`; if (v === null || v === undefined || v === "") return `<c r="${ref}" s="${st}"/>`;
    return typeof v === "number" ? `<c r="${ref}" s="${st}"><v>${v}</v></c>` : `<c r="${ref}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`; };
  if (sh.title) { r++; rows.push(`<row r="${r}" ht="24" customHeight="1">${cell(0, r, sh.title, 2)}</row>`); }
  for (const l of sh.lines ?? []) { r++; rows.push(`<row r="${r}">${cell(0, r, l, 3)}</row>`); }
  if (sh.title || sh.lines?.length) r++;
  const head = ++r; rows.push(`<row r="${r}" ht="20" customHeight="1">${sh.columns.map((c, i) => cell(i, r, c.h, 1)).join("")}</row>`);
  sh.rows.forEach((row, ri) => { r++; const pic = sh.pics?.[ri];
    if (pic) anchors.push({ row0: r - 1, col: sh.picCol ?? 0, pic });
    rows.push(`<row r="${r}"${sh.pics ? ` ht="${PIC_ROW_PT}" customHeight="1"` : ""}>${row.map((v, i) => cell(i, r, v, 0)).join("")}</row>`); });
  const last = col(sh.columns.length - 1);
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0"><pane ySplit="${head}" topLeftCell="A${head + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<cols>${sh.columns.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.w ?? 14}" customWidth="1"/>`).join("")}</cols>
<sheetData>${rows.join("")}</sheetData>${sh.rows.length && sh.filter !== false ? `<autoFilter ref="A${head}:${last}${head + sh.rows.length}"/>` : ""}${anchors.length && drawing ? `<drawing r:id="rId1"/>` : ""}</worksheet>`;
  return { xml, anchors };
}
// pictures in cells: each picture fits a PIC_PX square, anchored to its cell (moves and sorts with the row)
const PIC_PX = 56, PIC_ROW_PT = 46, EMU = 9525;
const fitPic = (p, box) => { const k = Math.min(box / p.w, box / p.h, 1e9); return [Math.max(1, Math.round(p.w * k)), Math.max(1, Math.round(p.h * k))]; };
function drawingXml(anchors, firstImg) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${anchors.map((a, i) => {
    const [w, h] = fitPic(a.pic, PIC_PX), id = i + 1;
    return `<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>${a.col}</xdr:col><xdr:colOff>${4 * EMU}</xdr:colOff><xdr:row>${a.row0}</xdr:row><xdr:rowOff>${3 * EMU}</xdr:rowOff></xdr:from><xdr:to><xdr:col>${a.col}</xdr:col><xdr:colOff>${(4 + w) * EMU}</xdr:colOff><xdr:row>${a.row0}</xdr:row><xdr:rowOff>${(3 + h) * EMU}</xdr:rowOff></xdr:to><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${id + 1}" name="Picture ${id}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${id}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${w * EMU}" cy="${h * EMU}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:twoCellAnchor>`; }).join("")}</xdr:wsDr>`;
}
function xlsx(sheets, filename) {
  const built = sheets.map((s) => sheetXml(s, true)), extra = [], over = [], media = new Map(); let img = 0, dn = 0;
  const mediaOf = (pic) => { if (!media.has(pic)) { media.set(pic, ++img); extra.push([`xl/media/image${img}.jpeg`, pic.data]); } return media.get(pic); }; // the same picture is stored once
  built.forEach((b, i) => { if (!b.anchors.length) return; dn++;
    extra.push([`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${dn}.xml"/></Relationships>`]);
    extra.push([`xl/drawings/drawing${dn}.xml`, drawingXml(b.anchors)]);
    extra.push([`xl/drawings/_rels/drawing${dn}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${b.anchors.map((a, k) => `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${mediaOf(a.pic)}.jpeg"/>`).join("")}</Relationships>`]);
    over.push(`<Override PartName="/xl/drawings/drawing${dn}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`);
  });
  const names = sheets.map((s, i) => (s.name || `Sheet${i + 1}`).replace(/[\\/?*[\]:]/g, " ").slice(0, 31));
  const files = [
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}${over.join("")}</Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n, i) => `<sheet name="${x(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", STYLES],
    ...built.map((b, i) => [`xl/worksheets/sheet${i + 1}.xml`, b.xml]),
    ...extra,
  ];
  save(zip(files), filename);
}

// ---------- PDF (A4 landscape, tables) ----------
const latin = (v) => String(v ?? "").replace(/[→➜]/g, "->").replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/·/g, "|").replace(/[^\x09\x0a\x0d\x20-\x7e\xa0-\xff]/g, "");
const RGB = { red: [192, 16, 72], amber: [181, 71, 8], green: [6, 118, 71], bold: [31, 29, 61] };
function pdf(spec, filename) { // spec: {title, lines[], blocks:[{heading, columns:[{h,w}], rows, note}] | {heading, kpis:[[label,value,tone]]}}
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth(), M = 32;
  doc.setFillColor(43, 38, 113); doc.rect(0, 0, W, 58, "F");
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
      styles: { fontSize: 7.5, cellPadding: 3, lineColor: [232, 230, 244], lineWidth: 0.5, textColor: [31, 29, 61], overflow: "linebreak", valign: "top" },
      headStyles: { fillColor: [43, 38, 113], textColor: 255, fontStyle: "bold", fontSize: 8 },
      alternateRowStyles: { fillColor: [247, 246, 253] },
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
