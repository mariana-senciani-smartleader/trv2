/**
 * Gerador de `.xlsx` de verdade, sem dependência nova.
 *
 * Origem: `src/modules/shared/smart-tasks/xlsxExport.ts` da branch
 * `feat/smart-tasks` (ainda não está na main). Morava em `surveys/lib/` e subiu
 * pra cá quando o segundo relatório (Feedback · assinaturas pendentes) precisou
 * dele. Quando o smart-tasks chegar, ele passa a importar daqui também.
 *
 * Diferenças pra origem:
 * - remove caracteres que o XML 1.0 proíbe · comentário livre colado de outro
 *   lugar traz caractere de controle, e um só faz o Excel recusar o arquivo inteiro;
 * - o buffer já nasce `Uint8Array<ArrayBuffer>`, então o `Blob` aceita sem `as`.
 *
 * Como funciona: um `.xlsx` é um ZIP com cinco XMLs pequenos, e o ZIP aceita
 * entradas STORED (sem compressão) · sobra montar os cabeçalhos e o CRC-32. Abre
 * no Excel, LibreOffice e Google Sheets sem aviso. Custo aceito: arquivo maior que
 * o comprimido, irrelevante no volume de um relatório.
 *
 * Escopo deliberado: primeira linha em negrito, número como número, nada mais.
 */

/** Uma célula · `null` não desenha célula nenhuma (vazio de verdade, não string vazia). */
export type XlsxCell = string | number | null;

export interface XlsxSheet {
  /** Nome da aba · saneado aqui (31 caracteres, sem `[ ] : * ? / \`). */
  name: string;
  /** Primeira linha é o cabeçalho (sai em negrito). */
  rows: XlsxCell[][];
}

/* ─── ZIP ────────────────────────────────────────────────────────── */

let crcTable: Uint32Array | null = null;

function crc32(bytes: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let index = 0; index < 256; index += 1) {
      let value = index;
      for (let bit = 0; bit < 8; bit += 1) {
        value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
      }
      crcTable[index] = value >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/**
 * ZIP com entradas STORED. Data/hora fixas em 1980-01-01 (mínimo do formato DOS):
 * o mesmo conteúdo gera os mesmos bytes, e ninguém lê o timestamp interno.
 */
function zipStored(entries: ZipEntry[]): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const DOS_TIME = 0;
  const DOS_DATE = 0x0021;

  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const crc = crc32(entry.data);
    const size = entry.data.length;

    const local = new Uint8Array(30 + nameBytes.length + size);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true); // versão necessária
    localView.setUint16(6, 0, true); // flags
    localView.setUint16(8, 0, true); // método 0 = stored
    localView.setUint16(10, DOS_TIME, true);
    localView.setUint16(12, DOS_DATE, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, size, true); // comprimido
    localView.setUint32(22, size, true); // original
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true); // extra
    local.set(nameBytes, 30);
    local.set(entry.data, 30 + nameBytes.length);
    locals.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(central.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true); // versão de quem criou
    centralView.setUint16(6, 20, true); // versão necessária
    centralView.setUint16(8, 0, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint16(12, DOS_TIME, true);
    centralView.setUint16(14, DOS_DATE, true);
    centralView.setUint32(16, crc, true);
    centralView.setUint32(20, size, true);
    centralView.setUint32(24, size, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint16(30, 0, true); // extra
    centralView.setUint16(32, 0, true); // comentário
    centralView.setUint16(34, 0, true); // disco
    centralView.setUint16(36, 0, true); // atributos internos
    centralView.setUint32(38, 0, true); // atributos externos
    centralView.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centrals.push(central);

    offset += local.length;
  }

  const centralSize = centrals.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);
  endView.setUint16(20, 0, true);

  const parts = [...locals, ...centrals, end];
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/* ─── XML da planilha ────────────────────────────────────────────── */

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS_MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const NS_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

/**
 * Só o que o XML 1.0 aceita: tab, LF, CR e os intervalos válidos. Por code point
 * (o `for…of` entrega surrogate solto como um caractere, e ele cai fora aqui).
 */
function stripInvalidXmlChars(value: string): string {
  let out = '';
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    const valid =
      code === 0x9 ||
      code === 0xa ||
      code === 0xd ||
      (code >= 0x20 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd) ||
      code >= 0x10000;
    if (valid) out += char;
  }
  return out;
}

function escapeXml(value: string): string {
  return stripInvalidXmlChars(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Índice de coluna (0) → `A`, (26) → `AA`. */
function columnName(index: number): string {
  let name = '';
  let rest = index;
  while (rest >= 0) {
    name = String.fromCharCode(65 + (rest % 26)) + name;
    rest = Math.floor(rest / 26) - 1;
  }
  return name;
}

/** Aba sem nome ou com caractere proibido faz o Excel recusar o arquivo. */
function safeSheetName(name: string, position: number): string {
  const clean = name.replace(/[[\]:*?/\\]/g, ' ').trim().slice(0, 31);
  return clean || `Planilha ${position}`;
}

function sheetXml(rows: XlsxCell[][]): string {
  const body = rows
    .map((cells, rowIndex) => {
      const reference = rowIndex + 1;
      const drawn = cells
        .map((cell, columnIndex) => {
          if (cell === null || cell === '') return '';
          const at = `${columnName(columnIndex)}${reference}`;
          /* Estilo 1 = negrito · só a primeira linha, que é o cabeçalho. */
          const style = rowIndex === 0 ? ' s="1"' : '';
          if (typeof cell === 'number' && Number.isFinite(cell)) {
            return `<c r="${at}"${style}><v>${cell}</v></c>`;
          }
          /* `inlineStr` dispensa a tabela de strings compartilhadas · e texto
             inline nunca é avaliado como fórmula, então "=..." num comentário
             não vira injeção de fórmula como viraria num CSV. */
          return `<c r="${at}"${style} t="inlineStr"><is><t xml:space="preserve">${escapeXml(
            String(cell),
          )}</t></is></c>`;
        })
        .join('');
      return `<row r="${reference}">${drawn}</row>`;
    })
    .join('');
  return `${XML_HEAD}<worksheet xmlns="${NS_MAIN}"><sheetData>${body}</sheetData></worksheet>`;
}

const STYLES_XML =
  `${XML_HEAD}<styleSheet xmlns="${NS_MAIN}">` +
  '<fonts count="2">' +
  '<font><sz val="11"/><name val="Calibri"/></font>' +
  '<font><b/><sz val="11"/><name val="Calibri"/></font>' +
  '</fonts>' +
  /* O Excel espera `none` e `gray125` nas duas primeiras posições · com um só,
     parte dos leitores descarta o styles inteiro. */
  '<fills count="2"><fill><patternFill patternType="none"/></fill>' +
  '<fill><patternFill patternType="gray125"/></fill></fills>' +
  '<borders count="1"><border/></borders>' +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="2">' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  '</cellXfs>' +
  '</styleSheet>';

/** Monta o pacote inteiro · as cinco partes obrigatórias mais uma planilha por aba. */
export function buildXlsx(sheets: XlsxSheet[]): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const named = sheets.map((sheet, index) => ({
    ...sheet,
    name: safeSheetName(sheet.name, index + 1),
  }));

  const contentTypes =
    `${XML_HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    named
      .map(
        (_, index) =>
          `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
      )
      .join('') +
    '</Types>';

  const rootRels =
    `${XML_HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="${NS_REL}/officeDocument" Target="xl/workbook.xml"/>` +
    '</Relationships>';

  const workbook =
    `${XML_HEAD}<workbook xmlns="${NS_MAIN}" xmlns:r="${NS_REL}"><sheets>` +
    named
      .map(
        (sheet, index) =>
          `<sheet name="${escapeXml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`,
      )
      .join('') +
    '</sheets></workbook>';

  /* `styles.xml` fica no ÚLTIMO rId · as planilhas ocupam de 1 a N. */
  const workbookRels =
    `${XML_HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    named
      .map(
        (_, index) =>
          `<Relationship Id="rId${index + 1}" Type="${NS_REL}/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`,
      )
      .join('') +
    `<Relationship Id="rId${named.length + 1}" Type="${NS_REL}/styles" Target="styles.xml"/>` +
    '</Relationships>';

  return zipStored([
    { name: '[Content_Types].xml', data: encoder.encode(contentTypes) },
    { name: '_rels/.rels', data: encoder.encode(rootRels) },
    { name: 'xl/workbook.xml', data: encoder.encode(workbook) },
    { name: 'xl/_rels/workbook.xml.rels', data: encoder.encode(workbookRels) },
    { name: 'xl/styles.xml', data: encoder.encode(STYLES_XML) },
    ...named.map((sheet, index) => ({
      name: `xl/worksheets/sheet${index + 1}.xml`,
      data: encoder.encode(sheetXml(sheet.rows)),
    })),
  ]);
}

/** Monta e BAIXA via âncora sintética · o único caminho de download sem backend. */
export function downloadXlsx(fileName: string, sheets: XlsxSheet[]): void {
  const blob = new Blob([buildXlsx(sheets)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
