import * as XLSX from 'xlsx';
import { RecipientItem } from '../types/document';

export interface ParsedSpreadsheet {
  fileName: string;
  sheetNames: string[];
  currentSheet: string;
  headers: string[];
  rawRows: any[][];
  columnTypes: ('number' | 'string' | 'date')[];
  rowCount: number;
  columnCount: number;
}

export interface TableStylePreset {
  id: 'office_blue' | 'light_grid' | 'modern_minimal' | 'dark_header' | 'zebra';
  name: string;
  headerBg: string;
  headerColor: string;
  borderColor: string;
  zebraBg: string;
}

export const TABLE_STYLE_PRESETS: TableStylePreset[] = [
  {
    id: 'office_blue',
    name: 'Office Blue (Default)',
    headerBg: '#185ABD',
    headerColor: '#FFFFFF',
    borderColor: '#D2D0CE',
    zebraBg: '#F3F6FA',
  },
  {
    id: 'light_grid',
    name: 'Light Grid Table',
    headerBg: '#F3F4F6',
    headerColor: '#1F2937',
    borderColor: '#E5E7EB',
    zebraBg: '#FAFAFA',
  },
  {
    id: 'modern_minimal',
    name: 'Modern Minimal',
    headerBg: '#FFFFFF',
    headerColor: '#0F172A',
    borderColor: '#E2E8F0',
    zebraBg: '#FFFFFF',
  },
  {
    id: 'dark_header',
    name: 'Charcoal Header',
    headerBg: '#334155',
    headerColor: '#FFFFFF',
    borderColor: '#CBD5E1',
    zebraBg: '#F8FAFC',
  },
  {
    id: 'zebra',
    name: 'Banded Rows (Zebra)',
    headerBg: '#0284C7',
    headerColor: '#FFFFFF',
    borderColor: '#BAE6FD',
    zebraBg: '#F0F9FF',
  },
];

export const CHART_PALETTE = [
  '#4472C4', // Office Blue
  '#ED7D31', // Orange
  '#A5A5A5', // Gray
  '#FFC000', // Gold
  '#5B9BD5', // Light Blue
  '#70AD47', // Green
  '#264478', // Dark Blue
  '#9E480E', // Rust
];

/**
 * Parse an uploaded spreadsheet file (.xlsx, .xls, .csv, .tsv, .ods, .xlsm, .txt)
 */
export async function parseSpreadsheetFile(
  file: File,
  targetSheet?: string,
  hasHeaderRow: boolean = true
): Promise<ParsedSpreadsheet> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  const sheetNames = workbook.SheetNames || [];
  if (sheetNames.length === 0) {
    throw new Error('The spreadsheet workbook contains no readable sheets.');
  }

  const currentSheet = targetSheet && sheetNames.includes(targetSheet) ? targetSheet : sheetNames[0];
  const worksheet = workbook.Sheets[currentSheet];

  if (!worksheet) {
    throw new Error(`Sheet "${currentSheet}" could not be read.`);
  }

  // Convert worksheet to raw 2D array
  const rawData = (XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' }) as any[][]) || [];

  // Filter out trailing blank rows
  const cleanRows = rawData.filter(
    (row) => Array.isArray(row) && row.some((cell) => cell !== '' && cell !== null && cell !== undefined)
  );

  if (cleanRows.length === 0) {
    throw new Error('The selected sheet is completely empty.');
  }

  // Determine max columns across all rows
  const maxCols = Math.max(...cleanRows.map((r) => r.length), 1);

  let headers: string[] = [];
  let rows: any[][] = [];

  if (hasHeaderRow) {
    const firstRow = cleanRows[0] || [];
    headers = Array.from({ length: maxCols }, (_, idx) => {
      const val = firstRow[idx];
      return val !== undefined && val !== null && String(val).trim().length > 0
        ? String(val).trim()
        : `Column ${idx + 1}`;
    });
    rows = cleanRows.slice(1);
  } else {
    headers = Array.from({ length: maxCols }, (_, idx) => `Column ${idx + 1}`);
    rows = cleanRows;
  }

  // Detect column types
  const columnTypes: ('number' | 'string' | 'date')[] = headers.map((_, colIdx) => {
    let numCount = 0;
    let totalSample = 0;

    for (let r = 0; r < Math.min(20, rows.length); r++) {
      const val = rows[r]?.[colIdx];
      if (val !== undefined && val !== null && String(val).trim().length > 0) {
        totalSample++;
        const str = String(val).replace(/[$€£,\s%]/g, '');
        if (!isNaN(Number(str)) && str.trim().length > 0) {
          numCount++;
        }
      }
    }

    if (totalSample > 0 && numCount / totalSample >= 0.75) {
      return 'number';
    }
    return 'string';
  });

  return {
    fileName: file.name,
    sheetNames,
    currentSheet,
    headers,
    rawRows: rows,
    columnTypes,
    rowCount: rows.length,
    columnCount: headers.length,
  };
}

/**
 * Convert spreadsheet data into a styled HTML table ready to insert into document canvas
 */
export function generateTableHtmlFromData(
  headers: string[],
  rows: any[][],
  options: {
    selectedColIndices?: number[];
    stylePreset?: 'office_blue' | 'light_grid' | 'modern_minimal' | 'dark_header' | 'zebra';
    includeHeaderRow?: boolean;
    zebraStripes?: boolean;
    maxRows?: number;
    caption?: string;
  } = {}
): string {
  const selectedCols =
    options.selectedColIndices && options.selectedColIndices.length > 0
      ? options.selectedColIndices
      : headers.map((_, i) => i);

  const preset =
    TABLE_STYLE_PRESETS.find((p) => p.id === options.stylePreset) || TABLE_STYLE_PRESETS[0];

  const includeHeaders = options.includeHeaderRow !== false;
  const zebra = options.zebraStripes !== false;
  const maxRows = options.maxRows || rows.length;
  const activeRows = rows.slice(0, maxRows);

  let html = `<table border="1" style="border-collapse: collapse; width: 100%; margin: 12px 0; font-family: Calibri, Aptos, 'Segoe UI', Arial, sans-serif; font-size: 11pt; border: 1px solid ${preset.borderColor};">`;

  if (options.caption && options.caption.trim()) {
    html += `<caption style="caption-side: top; text-align: left; font-weight: bold; font-size: 11pt; margin-bottom: 6px; color: #1e293b;">${escapeHtml(
      options.caption.trim()
    )}</caption>`;
  }

  if (includeHeaders) {
    html += `<thead><tr style="background-color: ${preset.headerBg}; color: ${preset.headerColor}; font-weight: 600;">`;
    selectedCols.forEach((colIdx) => {
      const title = headers[colIdx] || `Col ${colIdx + 1}`;
      html += `<th style="padding: 7px 12px; border: 1px solid ${preset.borderColor}; text-align: left; vertical-align: middle;">${escapeHtml(
        title
      )}</th>`;
    });
    html += `</tr></thead>`;
  }

  html += `<tbody>`;
  activeRows.forEach((row, rIdx) => {
    const isZebra = zebra && rIdx % 2 === 1;
    const rowBg = isZebra ? preset.zebraBg : '#FFFFFF';

    html += `<tr style="background-color: ${rowBg};">`;
    selectedCols.forEach((colIdx) => {
      const cellVal = row[colIdx];
      const displayVal = cellVal !== undefined && cellVal !== null ? String(cellVal) : '';
      const isNum = !isNaN(Number(displayVal.replace(/[$€£,\s%]/g, ''))) && displayVal.trim().length > 0;
      const align = isNum ? 'right' : 'left';

      html += `<td style="padding: 6px 12px; border: 1px solid ${preset.borderColor}; text-align: ${align}; vertical-align: middle;">${escapeHtml(
        displayVal
      )}</td>`;
    });
    html += `</tr>`;
  });
  html += `</tbody></table><p><br/></p>`;

  return html;
}

/**
 * Format spreadsheet data into categories and numeric series for chart generation
 */
export function generateChartDataFromSpreadsheet(
  headers: string[],
  rows: any[][],
  categoryColIdx: number,
  seriesColIndices: number[],
  maxRows = 30
): { categories: string[]; series: { name: string; values: number[]; color: string }[] } {
  const activeRows = rows.slice(0, maxRows);

  const categories = activeRows.map((r, i) => {
    const raw = r[categoryColIdx];
    return raw !== undefined && raw !== null && String(raw).trim() ? String(raw).trim() : `Item ${i + 1}`;
  });

  const series = seriesColIndices.map((colIdx, sIdx) => {
    const seriesName = headers[colIdx] || `Series ${sIdx + 1}`;
    const values = activeRows.map((r) => {
      const cell = r[colIdx];
      if (cell === undefined || cell === null) return 0;
      const cleanNum = String(cell).replace(/[^0-9.-]/g, '');
      const num = parseFloat(cleanNum);
      return isNaN(num) ? 0 : num;
    });

    return {
      name: seriesName,
      values,
      color: CHART_PALETTE[sIdx % CHART_PALETTE.length],
    };
  });

  return { categories, series };
}

/**
 * Standard Mail Merge Fields defined in Microsoft Word
 */
export const STANDARD_MAIL_MERGE_FIELDS = [
  { key: 'firstName', label: 'First Name', aliases: ['first', 'fname', 'given', 'name'] },
  { key: 'lastName', label: 'Last Name', aliases: ['last', 'lname', 'surname', 'family'] },
  { key: 'company', label: 'Company', aliases: ['comp', 'organization', 'business', 'employer'] },
  { key: 'email', label: 'Email Address', aliases: ['email', 'e-mail', 'mail'] },
  { key: 'address1', label: 'Address Line 1', aliases: ['addr', 'address', 'street'] },
  { key: 'address2', label: 'Address Line 2', aliases: ['addr2', 'address2', 'apt', 'suite', 'unit'] },
  { key: 'city', label: 'City', aliases: ['city', 'town'] },
  { key: 'state', label: 'State / Province', aliases: ['state', 'province', 'region'] },
  { key: 'zipCode', label: 'ZIP / Postal Code', aliases: ['zip', 'postal', 'postcode', 'pincode'] },
  { key: 'country', label: 'Country / Region', aliases: ['country', 'nation'] },
  { key: 'phone', label: 'Phone Number', aliases: ['phone', 'tel', 'mobile', 'cell'] },
  { key: 'jobTitle', label: 'Job Title', aliases: ['title', 'role', 'position', 'job'] },
  { key: 'department', label: 'Department', aliases: ['dept', 'division', 'team'] },
];

/**
 * Auto-suggest mappings from spreadsheet headers to standard Mail Merge fields
 */
export function autoSuggestFieldMapping(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {};

  STANDARD_MAIL_MERGE_FIELDS.forEach((standard) => {
    // 1. Exact match
    const exact = headers.find(
      (h) => h.toLowerCase().trim() === standard.label.toLowerCase() || h.toLowerCase().trim() === standard.key.toLowerCase()
    );
    if (exact) {
      mapping[standard.key] = exact;
      return;
    }

    // 2. Alias substring match
    const aliasMatch = headers.find((h) => {
      const clean = h.toLowerCase().replace(/[^a-z0-9]/g, '');
      return standard.aliases.some((alias) => clean.includes(alias));
    });
    if (aliasMatch) {
      mapping[standard.key] = aliasMatch;
    }
  });

  return mapping;
}

/**
 * Map spreadsheet records into Mail Merge RecipientItem records
 */
export function mapSpreadsheetToRecipients(
  headers: string[],
  rows: any[][],
  mapping: Record<string, string>
): RecipientItem[] {
  // Invert mapping for quick column index lookup: standardKey -> colIndex
  const keyToColIdx: Record<string, number> = {};
  Object.entries(mapping).forEach(([stdKey, headerName]) => {
    if (headerName) {
      const idx = headers.indexOf(headerName);
      if (idx !== -1) {
        keyToColIdx[stdKey] = idx;
      }
    }
  });

  return rows.map((row, rIdx) => {
    const id = `rec-${Date.now()}-${rIdx}`;
    const item: RecipientItem = {
      id,
      selected: true,
      firstName: '',
      lastName: '',
    };

    // Populate standard fields
    STANDARD_MAIL_MERGE_FIELDS.forEach(({ key }) => {
      const colIdx = keyToColIdx[key];
      if (colIdx !== undefined && row[colIdx] !== undefined) {
        const val = String(row[colIdx]).trim();
        (item as any)[key] = val;
      }
    });

    // Fallback if firstName/lastName was not mapped
    if (!item.firstName) {
      item.firstName = String(row[0] || `Recipient ${rIdx + 1}`);
    }

    // Retain all spreadsheet columns as custom merge fields (so <<CustomHeader>> works!)
    headers.forEach((header, cIdx) => {
      const cellVal = row[cIdx];
      const cleanKey = header.replace(/[^a-zA-Z0-9_]/g, '');
      if (cleanKey && item[cleanKey] === undefined) {
        item[cleanKey] = cellVal !== undefined && cellVal !== null ? String(cellVal).trim() : '';
      }
    });

    return item;
  });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
