/* Offline XLSX export. SpreadsheetML/OPC parts follow Microsoft's Open XML format.
 * https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/structure-of-a-spreadsheetml-document
 * Values are snapshots; all user text is stored as inline strings, never formulas. */
(function (root) {
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const xml = (value) => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
  function column(index) { let name = ''; for (let n = index + 1; n; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + (n - 1) % 26) + name; return name; }
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c; }
  const crc32 = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const encoder = new TextEncoder(), parts = [], central = []; let offset = 0;
    for (const [path, text] of files) {
      const name = encoder.encode(path), data = encoder.encode(text), crc = crc32(data);
      const local = new Uint8Array(30 + name.length), l = new DataView(local.buffer);
      l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x800, true); l.setUint16(12, 0x21, true);
      l.setUint32(14, crc, true); l.setUint32(18, data.length, true); l.setUint32(22, data.length, true); l.setUint16(26, name.length, true); local.set(name, 30);
      const entry = new Uint8Array(46 + name.length), d = new DataView(entry.buffer);
      d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 0x21, true);
      d.setUint32(16, crc, true); d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, name.length, true); d.setUint32(42, offset, true); entry.set(name, 46);
      parts.push(local, data); central.push(entry); offset += local.length + data.length;
    }
    const size = central.reduce((n, p) => n + p.length, 0), end = new Uint8Array(22), e = new DataView(end.buffer);
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, offset, true);
    const result = new Uint8Array(offset + size + end.length); let at = 0;
    for (const part of [...parts, ...central, end]) { result.set(part, at); at += part.length; }
    return result;
  }
  function cell(value, row, col, style = 0) {
    const ref = column(col) + row;
    if (value == null) return `<c r="${ref}" s="${style}"/>`;
    if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}" s="${style || 3}"><v>${value}</v></c>`;
    if (typeof value === 'boolean') return `<c r="${ref}" s="${style}" t="b"><v>${Number(value)}</v></c>`;
    if (Object.prototype.toString.call(value) === '[object Date]' && Number.isFinite(value.getTime())) return `<c r="${ref}" s="4"><v>${value.getTime() / 864e5 + 25569}</v></c>`;
    const text = String(value);
    if (text.length > 32767) throw new Error('A cell exceeds Excel\'s 32,767 character limit.');
    return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${xml(text)}</t></is></c>`;
  }
  function workbook({ title = 'GORPAT export', sheets = [], generatedAt = new Date(), note = '' }) {
    if (!sheets.length) throw new Error('There is no data to export.');
    if (sheets.length > 1000) throw new Error('Too many worksheets.');
    const used = new Set(), names = sheets.map((s, i) => {
      const base = String(s.name || 'Sheet ' + (i + 1)).replace(/[\\/*?:\[\]]/g, ' ').replace(/^'+|'+$/g, '').trim().slice(0, 31) || 'Sheet';
      let name = base, suffix = 1;
      while (used.has(name.toLowerCase())) { const tail = ' ' + (++suffix); name = base.slice(0, 31 - tail.length) + tail; }
      used.add(name.toLowerCase()); return name;
    });
    const files = [], sheetXml = [];
    sheets.forEach((sheet, index) => {
      const headers = sheet.headers || [], rows = sheet.rows || [], count = rows.reduce((n, r) => Math.max(n, r.length), Math.max(1, headers.length));
      if (count > 16384 || rows.length + 5 > 1048576) throw new Error('This export exceeds Excel worksheet limits.');
      const widths = Array.from({ length: count }, (_, c) => Math.min(48, Math.max(14, String(headers[c] || '').length + 3, ...rows.slice(0, 150).map((r) => String(r[c] ?? '').length + 2))));
      const data = [
        `<row r="1" ht="28" customHeight="1">${cell(title, 1, 0, 1)}</row>`,
        `<row r="2">${cell('Gorpat Trading Limited | Exported ' + generatedAt.toISOString(), 2, 0)}</row>`,
        `<row r="3">${cell(note || 'Snapshot of the current view. Changes in this workbook do not update GORPAT.', 3, 0)}</row>`,
        `<row r="5" ht="30" customHeight="1">${headers.map((h, c) => cell(h, 5, c, 2)).join('')}</row>`,
        ...rows.map((r, n) => `<row r="${n + 6}">${r.map((v, c) => cell(v, n + 6, c)).join('')}</row>`),
      ];
      sheetXml.push(`<sheet name="${xml(names[index])}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`);
      files.push([`xl/worksheets/sheet${index + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${NS}"><dimension ref="A1:${column(count - 1)}${Math.max(5, rows.length + 5)}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="5" topLeftCell="A6" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${widths.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${data.join('')}</sheetData>${headers.length ? `<autoFilter ref="A5:${column(headers.length - 1)}${Math.max(5, rows.length + 5)}"/>` : ''}<pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/></worksheet>`]);
    });
    files.push(['[Content_Types].xml', `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`]);
    files.push(['_rels/.rels', `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`]);
    files.push(['xl/workbook.xml', `<?xml version="1.0"?><workbook xmlns="${NS}" xmlns:r="${REL}"><bookViews><workbookView/></bookViews><sheets>${sheetXml.join('')}</sheets></workbook>`]);
    files.push(['xl/_rels/workbook.xml.rels', `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="styles" Type="${REL}/styles" Target="styles.xml"/></Relationships>`]);
    files.push(['xl/styles.xml', `<?xml version="1.0"?><styleSheet xmlns="${NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.####"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFF6600"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1D2233"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]);
    return zip(files);
  }
  function download(options, filename) {
    const bytes = workbook(options), url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const a = document.createElement('a'); a.href = url; a.download = String(filename || 'GORPAT-export').replace(/[\\/:*?"<>|]/g, '-') + '.xlsx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  const api = { workbook, download };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GT_EXCEL = api;
})(typeof window !== 'undefined' ? window : globalThis);
