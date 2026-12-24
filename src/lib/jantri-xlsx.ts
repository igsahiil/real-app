export type XlsxCell = string | number;
export type XlsxRow = XlsxCell[];

/**
 * Generates a two-sheet .xlsx workbook (Register + Bill) purely client-side without external libraries.
 */
export function buildJantriXlsxBlob(registerRows: XlsxRow[], billRows: XlsxRow[]): Blob {
  const enc = new TextEncoder();
  const esc = (v: unknown) =>
    String(v ?? '')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const X = '<?xml version="1.0" encoding="UTF-8"?>';
  const R = 'http://schemas.openxmlformats.org/';
  const T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const M = `${R}spreadsheetml/2006/main`;
  const R1 = `${R}officeDocument/2006/relationships`;

  const sheetXml = (rows: XlsxRow[], widths: number[], bordered?: boolean) =>
    `${X}<worksheet xmlns="${M}"><cols>${widths
      .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
      .join('')}</cols><sheetData>${rows
      .map(
        (r, i) =>
          `<row r="${i + 1}">${r
            .map((v, j) => {
              const at = ` r="${'ABCDEFGHI'[j]}${i + 1}"${bordered ? ` s="${i ? 1 : 2}"` : ''}`;
              return typeof v === 'number'
                ? `<c${at}><v>${v}</v></c>`
                : `<c${at} t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
            })
            .join('')}</row>`
      )
      .join('')}</sheetData></worksheet>`;

  const rels = (list: [string, string][]) =>
    `${X}<Relationships xmlns="${R}package/2006/relationships">${list
      .map(([type, target], i) => `<Relationship Id="rId${i + 1}" Type="${R1}/${type}" Target="${target}"/>`)
      .join('')}</Relationships>`;

  const side = (n: string) => `<${n} style="thin"/>`;
  const xf = (font: number, border: number) =>
    `<xf numFmtId="0" fontId="${font}" fillId="0" borderId="${border}" xfId="0"/>`;

  const styles = `${X}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="2"><border/><border>${['left', 'right', 'top', 'bottom'].map(side).join('')}</border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3">${xf(0, 0)}${xf(0, 1)}${xf(1, 1)}</cellXfs></styleSheet>`;

  const over = (part: string, type: string) =>
    `<Override PartName="/xl/${part}" ContentType="${T}${type}+xml"/>`;

  const files: [string, string][] = [
    [
      '[Content_Types].xml',
      `${X}<Types xmlns="${R}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${over('workbook.xml', 'sheet.main')}${over('worksheets/sheet1.xml', 'worksheet')}${over('worksheets/sheet2.xml', 'worksheet')}${over('styles.xml', 'styles')}</Types>`,
    ],
    ['_rels/.rels', rels([['officeDocument', 'xl/workbook.xml']])],
    [
      'xl/workbook.xml',
      `${X}<workbook xmlns="${M}" xmlns:r="${R1}"><sheets><sheet name="Register" sheetId="1" r:id="rId1"/><sheet name="Bill" sheetId="2" r:id="rId2"/></sheets></workbook>`,
    ],
    [
      'xl/_rels/workbook.xml.rels',
      rels([
        ['worksheet', 'worksheets/sheet1.xml'],
        ['worksheet', 'worksheets/sheet2.xml'],
        ['styles', 'styles.xml'],
      ]),
    ],
    ['xl/styles.xml', styles],
    ['xl/worksheets/sheet1.xml', sheetXml(registerRows, [14, 20, 14, 12, 10, 14, 12, 34, 14], true)],
    ['xl/worksheets/sheet2.xml', sheetXml(billRows, [34, 48, 18])],
  ];

  const crc = (b: Uint8Array) => {
    let c = -1;
    for (const x of b) {
      c ^= x;
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return (c ^ -1) >>> 0;
  };

  const le = (...a: [number, number][]) => {
    const o: number[] = [];
    for (const [v, n] of a) for (let i = 0; i < n; i++) o.push((v >>> (8 * i)) & 255);
    return new Uint8Array(o);
  };

  const parts: Uint8Array[] = [];
  const dir: Uint8Array[] = [];
  let off = 0;

  for (const [name, text] of files) {
    const nb = enc.encode(name);
    const d = enc.encode(text);
    const c = crc(d);
    const common: [number, number][] = [
      [20, 2],
      [0, 2],
      [0, 2],
      [0, 2],
      [33, 2],
      [c, 4],
      [d.length, 4],
      [d.length, 4],
      [nb.length, 2],
      [0, 2],
    ];
    const local = le([0x04034b50, 4], ...common);
    dir.push(le([0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]), nb);
    parts.push(local, nb, d);
    off += local.length + nb.length + d.length;
  }

  const size = dir.reduce((t, x) => t + x.length, 0);
  const blobParts: BlobPart[] = [
    ...parts.map((p) => p.buffer as ArrayBuffer),
    ...dir.map((d) => d.buffer as ArrayBuffer),
    le([0x06054b50, 4], [0, 4], [files.length, 2], [files.length, 2], [size, 4], [off, 4], [0, 2]).buffer as ArrayBuffer,
  ];
  return new Blob(blobParts, { type: `${T}sheet` });
}
