import { SmartArtItem } from '../../types/document';
import { PageBorderDisplay } from '../../services/tauriDocxService';

export interface AiDiffRect {
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AiPendingDiff {
  id: string;
  previousDoc: any;
  previousCaret: any;
  previousSelection: any;
  previousContent: string;
  rects: AiDiffRect[];
  startBlockIdx: number;
  endBlockIdx: number;
  timestamp: number;
}

export interface DocumentCanvasHandle {
  executeCommand: (command: string, value?: string) => void;
  executeShortcutCommand?: (commandId: string) => Promise<boolean> | boolean;
  insertHtml: (html: string) => void;
  replaceSelection?: (html: string) => void;
  insertAiOutput?: (html: string, mode?: 'insert' | 'replace') => void;
  acceptAiDiff?: () => void;
  rejectAiDiff?: () => void;
  insertTable: (rows: number, cols: number, stylePreset?: string) => void;
  formatTable: (styleName: string, themeColor?: string) => void;
  updateTableStyleOptions: (
    options: {
      headerRow?: boolean;
      totalRow?: boolean;
      bandedRows?: boolean;
      firstColumn?: boolean;
      lastColumn?: boolean;
      bandedColumns?: boolean;
    },
    themeColor?: string
  ) => void;
  setTableThemeColor: (color: string) => void;
  insertTableRow: (position?: 'above' | 'below') => void;
  insertTableColumn: (position?: 'left' | 'right') => void;
  deleteTableRow: () => void;
  deleteTableColumn: () => void;
  deleteTable: () => void;
  setTableCellShading: (color: string) => void;
  setTableCellAlignment: (align: string) => void;
  setTableBorders: (borderType: string) => void;
  mergeSelectedCells?: () => void;
  splitTableCell?: () => void;
  distributeColumnsEvenly?: () => void;
  resizeTableColumn?: (colIdx: number, deltaPx: number) => void;
  setTableColumnWidth?: (colIdx: number, widthPx: number) => void;
  insertImage: (src: string, width?: number, height?: number) => void;
  getSelectedText: () => string;
  changeCase: (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => void;
  clearFormatting: () => void;
  sortParagraphs: (ascending?: boolean) => void;
  applyStyle: (styleName: string) => void;
  setUnderlineStyle: (style: string, color?: string) => void;
  setParagraphShading: (color: string) => void;
  setParagraphBorder: (borderType: string) => void;
  setTextEffect: (effectType: string) => void;
  copyFormatting: () => void;
  selectCurrentBlock: () => void;
  // Clipboard Operations
  cut: () => void;
  copy: () => void;
  paste: (mode?: 'source' | 'merge' | 'text') => void;
  // Live Preview Operations
  previewFont: (fontFamily: string) => void;
  previewFontSize: (fontSize: string) => void;
  previewStyle: (styleName: string) => void;
  previewWordArt: (preset: string) => void;
  revertPreview: () => void;
  // Multi-Page & Insert items
  insertBlankPage: () => void;
  insertBookmark?: (name: string) => void;
  insertLink?: (url: string, displayText?: string) => void;
  insertPageBreak: (style?: 'dotted' | 'solid') => void;
  insertColumnBreak: (options?: {
    style?: 'dotted' | 'solid' | 'dashed' | 'clean';
    spacing?: 'compact' | 'normal' | 'generous';
    label?: string;
  }) => void;
  insertTextBox: (style?: string) => void;
  insertWordArt: (stylePreset?: string) => void;
  insertCodeBlock?: (codeText?: string, language?: string) => void;
  toggleCodeBlock?: (language?: string) => void;
  // Layout & Arrange operations
  setParagraphIndent: (type: 'left' | 'right', valueInInches: number) => void;
  setParagraphSpacing: (type: 'before' | 'after', valueInPt: number) => void;
  rotateElement: (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => void;
  alignElement: (align: string) => void;
  wrapTextElement: (mode: string) => void;
  positionElement: (pos: string) => void;
  bringForwardElement: (sendToFront?: boolean) => void;
  sendBackwardElement: (sendToBack?: boolean) => void;
  groupElements: (ungroup?: boolean) => void;
  // SmartArt, Chart & Icons
  insertSmartArt: (layout?: string, theme?: string) => void;
  insertChart: (type?: string, initialData?: any) => void;
  insertShape?: (shapeId: string, options?: any) => void;
  insertIcon: (svgHtml: string) => void;
  updateActiveSmartArt: (layout?: string, theme?: string) => void;
  updateSmartArtItems: (items: SmartArtItem[]) => void;
  updateActiveChart: (
    type?: string,
    title?: string,
    showLegend?: boolean,
    legendPos?: string,
    showDataLabels?: boolean,
    widthPt?: number,
    heightPt?: number,
    data?: any
  ) => void;
  addSmartArtShape: () => void;
  promoteSmartArtItem: () => void;
  demoteSmartArtItem: () => void;
  resetSmartArt: () => void;
  insertDrawing?: (dataUrl: string, width?: number, height?: number, drawingData?: any) => void;
  updateActiveDrawing?: (updates?: any) => void;
  insertSignatureLine?: (config: any, width?: number, height?: number) => void;
  updateSignatureLine?: (id: string, config: any) => void;
  deleteActiveIllustration?: () => void;
  // Picture Format
  applyPictureStyle: (styleId: string) => void;
  applyPictureBorder: (color: string, width?: number, style?: string) => void;
  applyPictureEffect: (effectId: string) => void;
  applyPictureCorrection: (brightness: number, contrast: number, isDelta?: boolean) => void;
  applyPictureColor: (preset: string) => void;
  applyPictureArtisticEffect: (effectId: string) => void;
  resetPicture: () => void;
  changePicture: (newSrc: string) => void;
  setPictureAltText: (alt: string) => void;
  setPictureDimensions: (width?: number, height?: number) => void;
  applyPictureCrop: (type: string, value?: any) => void;
  deleteImage?: (id?: string) => void;
  deletePicture?: (id?: string) => void;
  findText?: (
    query: string,
    matchCase?: boolean,
    forward?: boolean,
    wholeWord?: boolean,
    useWildcards?: boolean
  ) => boolean;
  findNext?: (forward?: boolean) => boolean;
  clearSearch?: () => void;
  replaceText?: (
    findText: string,
    replaceText: string,
    replaceAll?: boolean,
    matchCase?: boolean,
    wholeWord?: boolean,
    useWildcards?: boolean
  ) => { count: number } | number;
  replaceWord?: (oldWord: string, newWord: string, replaceAll?: boolean) => void;
  applyFontSettings?: (settings: any) => void;
  applyParagraphSettings?: (settings: any) => void;
  insertComment?: (commentText: string, author?: string) => void | Promise<any>;
  deleteComment?: (commentId: string) => Promise<any>;
}

export const imageElementCache = new Map<string, HTMLImageElement>();

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let c = hex.replace('#', '').trim();
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  if (c.length !== 6) return { r: 24, g: 90, b: 189 };
  return {
    r: parseInt(c.substring(0, 2), 16),
    g: parseInt(c.substring(2, 4), 16),
    b: parseInt(c.substring(4, 6), 16),
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function applyTableStylingToElement(
  table: HTMLTableElement,
  stylePreset: string,
  options: {
    headerRow?: boolean;
    totalRow?: boolean;
    bandedRows?: boolean;
    firstColumn?: boolean;
    lastColumn?: boolean;
    bandedColumns?: boolean;
  },
  themeColor = '#185ABD'
) {
  const {
    headerRow = true,
    totalRow = false,
    bandedRows = true,
    firstColumn = false,
    lastColumn = false,
    bandedColumns = false,
  } = options;

  table.setAttribute('data-header-row', String(headerRow));
  table.setAttribute('data-total-row', String(totalRow));
  table.setAttribute('data-banded-rows', String(bandedRows));
  table.setAttribute('data-first-col', String(firstColumn));
  table.setAttribute('data-last-col', String(lastColumn));
  table.setAttribute('data-banded-cols', String(bandedColumns));
  table.setAttribute('data-style-preset', stylePreset);
  table.setAttribute('data-theme-color', themeColor);

  table.className = `docx-table docx-table-${stylePreset}`;
  let tableStyle = 'width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 11pt;';
  let defaultBorder = '1px solid #CBD5E1';
  let headerBg = '#F1F5F9';
  let headerTextColor = '#0F172A';
  let headerBottomBorder = `2px solid ${themeColor || '#1E293B'}`;
  let altRowBg = '#F1F5F9';
  let altColBg = '#F1F5F9';
  let crossBandingBg = '#E2E8F0';
  let totalBg = '#F8FAFC';
  let totalTopBorder = `1.5px solid ${themeColor || '#1E293B'}`;
  let totalBottomBorder = `3px double ${themeColor || '#1E293B'}`;

  if (stylePreset === 'plain_grid') {
    defaultBorder = '1px solid #1E293B';
    headerBg = '#F1F5F9';
    headerTextColor = '#0F172A';
    headerBottomBorder = '2px solid #1E293B';
    altRowBg = '#F1F5F9';
    altColBg = '#F1F5F9';
    crossBandingBg = '#E2E8F0';
    totalBg = '#F8FAFC';
    totalTopBorder = '1.5px solid #1E293B';
    totalBottomBorder = '3px double #1E293B';
  } else if (stylePreset === 'light_shading') {
    defaultBorder = '1px solid #E2E8F0';
    headerBg = hexToRgba(themeColor, 0.14);
    headerTextColor = themeColor;
    headerBottomBorder = `2px solid ${themeColor}`;
    altRowBg = hexToRgba(themeColor, 0.07);
    altColBg = hexToRgba(themeColor, 0.07);
    crossBandingBg = hexToRgba(themeColor, 0.13);
    totalBg = hexToRgba(themeColor, 0.06);
    totalTopBorder = `1.5px solid ${themeColor}`;
    totalBottomBorder = `3px double ${themeColor}`;
  } else if (stylePreset === 'light_grid') {
    defaultBorder = '1px solid #CBD5E1';
    headerBg = '#F8FAFC';
    headerTextColor = '#334155';
    headerBottomBorder = '2px solid #94A3B8';
    altRowBg = '#F1F5F9';
    altColBg = '#F1F5F9';
    crossBandingBg = '#E2E8F0';
    totalBg = '#F8FAFC';
    totalTopBorder = '1.5px solid #94A3B8';
    totalBottomBorder = '3px double #94A3B8';
  } else if (stylePreset === 'list_table') {
    defaultBorder = 'none';
    headerBg = 'transparent';
    headerTextColor = '#0F172A';
    headerBottomBorder = '2px solid #0F172A';
    altRowBg = '#F1F5F9';
    altColBg = '#F1F5F9';
    crossBandingBg = '#E2E8F0';
    totalBg = 'transparent';
    totalTopBorder = '1.5px solid #0F172A';
    totalBottomBorder = '3px double #0F172A';
    tableStyle += ' border-top: 1.5px solid #0F172A; border-bottom: 1.5px solid #0F172A;';
  } else if (stylePreset === 'first_col_header') {
    defaultBorder = '1px solid #CBD5E1';
    headerBg = '#F1F5F9';
    headerTextColor = '#0F172A';
    headerBottomBorder = `2px solid ${themeColor}`;
    altRowBg = '#F1F5F9';
    altColBg = hexToRgba(themeColor, 0.08);
    crossBandingBg = hexToRgba(themeColor, 0.13);
    totalBg = '#F8FAFC';
    totalTopBorder = `1.5px solid ${themeColor}`;
    totalBottomBorder = `3px double ${themeColor}`;
  } else if (stylePreset === 'accent_header') {
    defaultBorder = '1px solid #CBD5E1';
    headerBg = themeColor;
    headerTextColor = '#FFFFFF';
    headerBottomBorder = `2px solid ${themeColor}`;
    altRowBg = hexToRgba(themeColor, 0.09);
    altColBg = hexToRgba(themeColor, 0.09);
    crossBandingBg = hexToRgba(themeColor, 0.16);
    totalBg = hexToRgba(themeColor, 0.07);
    totalTopBorder = `1.5px solid ${themeColor}`;
    totalBottomBorder = `3px double ${themeColor}`;
  } else if (stylePreset === 'accent_banded') {
    defaultBorder = '1px solid #CBD5E1';
    headerBg = themeColor;
    headerTextColor = '#FFFFFF';
    headerBottomBorder = `2px solid ${themeColor}`;
    altRowBg = hexToRgba(themeColor, 0.14);
    altColBg = hexToRgba(themeColor, 0.14);
    crossBandingBg = hexToRgba(themeColor, 0.22);
    totalBg = hexToRgba(themeColor, 0.08);
    totalTopBorder = `1.5px solid ${themeColor}`;
    totalBottomBorder = `3px double ${themeColor}`;
  } else if (stylePreset === 'dark_slate') {
    defaultBorder = '1px solid #475569';
    headerBg = '#1E293B';
    headerTextColor = '#FFFFFF';
    headerBottomBorder = '2px solid #0F172A';
    altRowBg = '#F1F5F9';
    altColBg = '#F1F5F9';
    crossBandingBg = '#E2E8F0';
    totalBg = '#F1F5F9';
    totalTopBorder = '1.5px solid #1E293B';
    totalBottomBorder = '3px double #1E293B';
  } else if (stylePreset === 'borderless') {
    defaultBorder = 'none';
    headerBg = 'transparent';
    headerTextColor = '#0F172A';
    headerBottomBorder = '1.5px solid #CBD5E1';
    altRowBg = '#F1F5F9';
    altColBg = '#F1F5F9';
    crossBandingBg = '#E2E8F0';
    totalBg = 'transparent';
    totalTopBorder = '1.5px solid #CBD5E1';
    totalBottomBorder = '3px double #CBD5E1';
  }

  table.setAttribute('style', tableStyle);

  const allRows = Array.from(table.querySelectorAll('tr'));
  if (allRows.length === 0) return;
  const totalRowCount = allRows.length;

  allRows.forEach((row, rIdx) => {
    const isFirstRow = rIdx === 0;
    const isLastRow = rIdx === totalRowCount - 1 && totalRowCount > 1;

    const isHeaderActive = isFirstRow && headerRow;
    const isTotalActive = isLastRow && totalRow;
    const isBodyRow = !isHeaderActive && !isTotalActive;

    // Body row index (0-indexed across body rows)
    const bodyRowIndex = headerRow ? rIdx - 1 : rIdx;
    const isBandedRow = isBodyRow && bandedRows && (bodyRowIndex % 2 === 1);

    row.style.backgroundColor = '';
    row.style.fontWeight = '';

    const cells = Array.from(row.children) as HTMLElement[];
    const cellCount = cells.length;

    cells.forEach((cell, cIdx) => {
      const isFirstCol = cIdx === 0;
      const isLastCol = cIdx === cellCount - 1;

      // Body column index (0-indexed across body columns)
      const bodyColIndex = firstColumn ? cIdx - 1 : cIdx;
      const isBandedCol = isBodyRow && bandedColumns && (bodyColIndex >= 0 && bodyColIndex % 2 === 1);

      // 1. Pristine baseline reset for every cell
      cell.style.padding = '8px 12px';
      cell.style.minHeight = '28px';
      cell.style.color = '#1E293B';
      cell.style.fontWeight = 'normal';
      cell.style.backgroundColor = '';
      cell.style.border = defaultBorder;
      cell.style.borderTop = '';
      cell.style.borderBottom = '';
      cell.style.borderLeft = '';
      cell.style.borderRight = '';

      if (stylePreset === 'list_table') {
        cell.style.borderLeft = 'none';
        cell.style.borderRight = 'none';
        cell.style.borderTop = '1px solid #CBD5E1';
        cell.style.borderBottom = '1px solid #CBD5E1';
      } else if (stylePreset === 'borderless') {
        cell.style.border = 'none';
      } else if (stylePreset === 'first_col_header') {
        cell.style.border = '1px solid #CBD5E1';
        if (isFirstCol) {
          cell.style.borderRight = `2.5px solid ${themeColor}`;
        }
      }

      // 2. Banded Rows and Banded Columns shading
      if (isBandedRow && isBandedCol) {
        cell.style.backgroundColor = crossBandingBg;
      } else if (isBandedRow) {
        cell.style.backgroundColor = altRowBg;
      } else if (isBandedCol) {
        cell.style.backgroundColor = altColBg;
      }

      // 3. First Column formatting
      if (firstColumn && isFirstCol && !isHeaderActive && !isTotalActive) {
        cell.style.fontWeight = '700';
        if (stylePreset === 'first_col_header' || stylePreset === 'plain_grid' || stylePreset === 'dark_slate') {
          if (!cell.style.backgroundColor) {
            cell.style.backgroundColor = '#F8FAFC';
          }
        }
      }

      // 4. Last Column formatting
      if (lastColumn && isLastCol && !isHeaderActive && !isTotalActive) {
        cell.style.fontWeight = '700';
      }

      // 5. Header Row (takes precedence on header row)
      if (isHeaderActive) {
        cell.style.backgroundColor = headerBg;
        cell.style.color = headerTextColor;
        cell.style.fontWeight = '700';
        if (stylePreset === 'list_table') {
          cell.style.borderTop = '2px solid #0F172A';
          cell.style.borderBottom = '2px solid #0F172A';
        } else {
          cell.style.borderBottom = headerBottomBorder;
        }
      }

      // 6. Total Row (takes precedence on total row)
      if (isTotalActive) {
        cell.style.fontWeight = '700';
        cell.style.backgroundColor = totalBg;
        cell.style.borderTop = totalTopBorder;
        cell.style.borderBottom = totalBottomBorder;
      }
    });
  });
}

export interface WordArtConfig {
  id: string;
  label: string;
  font: string;
  size: number;
  bold: boolean;
  italic?: boolean;
  color: string;
  effect: 'shadow' | 'glow' | 'outline' | 'reflection';
  gradientColors?: [string, string];
  shadowColor?: string;
  glowColor?: string;
}

export const WORDART_CONFIGS: Record<string, WordArtConfig> = {
  blue_gradient: {
    id: 'blue_gradient',
    label: 'Blue Horizon',
    font: 'Segoe UI',
    size: 28,
    bold: true,
    color: '#185ABD',
    effect: 'shadow',
    gradientColors: ['#185ABD', '#3B82F6'],
    shadowColor: 'rgba(24, 90, 189, 0.4)',
  },
  gold_3d: {
    id: 'gold_3d',
    label: '3D Gold',
    font: 'Arial Black',
    size: 28,
    bold: true,
    color: '#D97706',
    effect: 'shadow',
    gradientColors: ['#F59E0B', '#B45309'],
    shadowColor: 'rgba(120, 53, 15, 0.7)',
  },
  neon_cyan: {
    id: 'neon_cyan',
    label: 'Neon Cyan',
    font: 'Arial',
    size: 26,
    bold: true,
    color: '#06B6D4',
    effect: 'glow',
    glowColor: '#06B6D4',
  },
  crimson: {
    id: 'crimson',
    label: 'Crimson',
    font: 'Georgia',
    size: 28,
    bold: true,
    color: '#DC2626',
    effect: 'shadow',
    gradientColors: ['#EF4444', '#991B1B'],
    shadowColor: 'rgba(153, 27, 27, 0.4)',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    font: 'Segoe UI',
    size: 26,
    bold: true,
    color: '#059669',
    effect: 'shadow',
    gradientColors: ['#10B981', '#047857'],
    shadowColor: 'rgba(4, 120, 87, 0.4)',
  },
  stencil: {
    id: 'stencil',
    label: 'Stencil Outline',
    font: 'Arial Black',
    size: 26,
    bold: true,
    color: '#185ABD',
    effect: 'outline',
  },
  classic_serif: {
    id: 'classic_serif',
    label: 'Classic Serif',
    font: 'Garamond',
    size: 28,
    bold: true,
    italic: true,
    color: '#334155',
    effect: 'shadow',
    shadowColor: 'rgba(100, 116, 139, 0.4)',
  },
  purple_glow: {
    id: 'purple_glow',
    label: 'Purple Pop',
    font: 'Segoe UI',
    size: 26,
    bold: true,
    color: '#9333EA',
    effect: 'glow',
    gradientColors: ['#A855F7', '#EC4899'],
    glowColor: '#C084FC',
  },
};

export const WORDART_STYLES: Record<string, { label: string; style: string; sample: string }> = {
  blue_gradient: {
    label: 'Office Vibrant Blue',
    style: 'font-family: "Segoe UI", Arial, sans-serif; font-size: 26pt; font-weight: 800; background: linear-gradient(135deg, #185ABD 0%, #2563EB 50%, #4338CA 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 0 2px 6px rgba(24, 90, 189, 0.25); display: inline-block;',
    sample: 'WordArt',
  },
  gold_3d: {
    label: 'Warm Amber 3D',
    style: 'font-family: Impact, "Arial Black", sans-serif; font-size: 26pt; font-weight: 900; background: linear-gradient(180deg, #F59E0B 0%, #D97706 50%, #78350F 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 2px 2px 0px rgba(180, 83, 9, 0.4); letter-spacing: 0.05em; display: inline-block;',
    sample: 'WordArt',
  },
  neon_cyan: {
    label: 'Electric Teal',
    style: 'font-family: Arial, sans-serif; font-size: 24pt; font-weight: 800; color: #0891B2; text-shadow: 0 0 8px rgba(6, 182, 212, 0.4), 0 0 16px rgba(6, 182, 212, 0.2); letter-spacing: 0.08em; display: inline-block;',
    sample: 'WordArt',
  },
  crimson: {
    label: 'Crimson Elegance',
    style: 'font-family: Georgia, serif; font-size: 24pt; font-weight: 800; background: linear-gradient(135deg, #E11D48 0%, #9F1239 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 1px 1px 2px rgba(0,0,0,0.2); display: inline-block;',
    sample: 'WordArt',
  },
  emerald: {
    label: 'Emerald Modern',
    style: 'font-family: "Segoe UI", sans-serif; font-size: 24pt; font-weight: 800; background: linear-gradient(135deg, #059669 0%, #065F46 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 1px 1px 2px rgba(0,0,0,0.15); display: inline-block;',
    sample: 'WordArt',
  },
  stencil: {
    label: 'Navy Outline',
    style: 'font-family: "Arial Black", sans-serif; font-size: 24pt; font-weight: 900; color: #FFFFFF; -webkit-text-stroke: 2px #185ABD; text-shadow: 2px 2px 0 #185ABD; letter-spacing: 0.05em; display: inline-block;',
    sample: 'WordArt',
  },
  classic_serif: {
    label: 'Formal Slate Serif',
    style: 'font-family: Garamond, Georgia, serif; font-size: 26pt; font-weight: bold; font-style: italic; color: #334155; text-shadow: 1px 1px 0 #CBD5E1; letter-spacing: 0.02em; display: inline-block;',
    sample: 'WordArt',
  },
  purple_glow: {
    label: 'Purple Sunset',
    style: 'font-family: "Segoe UI", Arial, sans-serif; font-size: 24pt; font-weight: 800; background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 0 2px 10px rgba(139, 92, 246, 0.35); display: inline-block;',
    sample: 'WordArt',
  },
};

export const CANONICAL_PAGE_BREAK =
  '<div class="docx-page-break" data-page-break="true" style="page-break-after: always; display: none;"></div>';

export const PAGE_BREAK_REGEX =
  /<div[^>]*class="[^"]*\bdocx-page-break\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi;

export function splitContentIntoPages(html: string): string[] {
  if (!html || !html.trim()) return ['<p><br/></p>'];
  const regex = /<div[^>]*class="[^"]*\bdocx-page-break\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi;
  const raw = html.split(regex);
  if (raw.length > 1) {
    const filtered = raw.map((p) => p.trim()).filter((p, idx) => p.length > 0 || idx === 0);
    return filtered.length > 0 ? filtered : ['<p><br/></p>'];
  }
  return [html];
}

export interface SpellPopoverState {
  isOpen: boolean;
  x: number;
  y: number;
  word: string;
  suggestions: string[];
}


function drawStarHelper(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number,
  color: string
) {
  let rot = (Math.PI / 2) * 3;
  let x = cx;
  let y = cy;
  const step = Math.PI / spikes;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius;
    y = cy + Math.sin(rot) * outerRadius;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawWaveLineHelper(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  amplitude: number = 2,
  wavelength: number = 8
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= distance; x += 1) {
    const y = Math.sin((x / wavelength) * Math.PI * 2) * amplitude;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawPageBorderOnCanvas(
  ctx: CanvasRenderingContext2D,
  pb: PageBorderDisplay,
  isDarkCanvas: boolean = false
): void {
  const edges = pb.edges || { top: true, bottom: true, left: true, right: true };
  const lw = Math.max(0.5, pb.width_px || 1.5);
  const x = pb.x;
  const y = pb.y;
  const w = pb.width;
  const h = pb.height;
  const color = pb.color || '#000000';

  ctx.save();

  // 1. Soft Drop Shadow
  if (pb.shadow) {
    ctx.fillStyle = isDarkCanvas ? 'rgba(0,0,0,0.5)' : 'rgba(100, 116, 139, 0.45)';
    const shadowOffset = Math.max(3, lw * 1.5);
    if (edges.bottom) {
      ctx.fillRect(x + shadowOffset, y + h, w, shadowOffset);
    }
    if (edges.right) {
      ctx.fillRect(x + w, y + shadowOffset, shadowOffset, h + (edges.bottom ? shadowOffset : 0));
    }
  }

  // 2. Art Borders
  if (pb.artStyle && pb.artStyle !== 'none') {
    const art = pb.artStyle;
    if (art === 'gold_frame' || art === 'classic_certificate') {
      const goldColor = art === 'gold_frame' ? '#D4AF37' : color;
      ctx.strokeStyle = goldColor;
      ctx.lineWidth = Math.max(2, lw);
      ctx.strokeRect(x, y, w, h);

      // Inner thin frame
      const innerGap = Math.max(4, lw + 2);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + innerGap, y + innerGap, w - innerGap * 2, h - innerGap * 2);

      // Decorative corner diamonds
      const diamondSize = innerGap * 1.5;
      const corners = [
        [x + innerGap, y + innerGap],
        [x + w - innerGap, y + innerGap],
        [x + innerGap, y + h - innerGap],
        [x + w - innerGap, y + h - innerGap],
      ];
      ctx.fillStyle = goldColor;
      for (const [cx, cy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - diamondSize);
        ctx.lineTo(cx + diamondSize, cy);
        ctx.lineTo(cx, cy + diamondSize);
        ctx.lineTo(cx - diamondSize, cy);
        ctx.closePath();
        ctx.fill();
      }
    } else if (art === 'stars') {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.strokeRect(x, y, w, h);

      const starRadius = Math.max(6, lw * 2);
      const starColor = color === '#000000' ? '#F59E0B' : color;
      const starPositions = [
        [x + 10, y + 10],
        [x + w - 10, y + 10],
        [x + 10, y + h - 10],
        [x + w - 10, y + h - 10],
        [x + w / 2, y + 10],
        [x + w / 2, y + h - 10],
      ];
      for (const [sx, sy] of starPositions) {
        drawStarHelper(ctx, sx, sy, 5, starRadius, starRadius * 0.45, starColor);
      }
    } else if (art === 'modern_ribbon') {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(3, lw * 1.5);
      ctx.strokeRect(x, y, w, h);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    } else if (art === 'deco_lines') {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.strokeRect(x, y, w, h);
      const step = Math.max(5, lw * 2);
      ctx.strokeRect(x + step, y + step, w - step * 2, h - step * 2);
      ctx.strokeRect(x + step * 2, y + step * 2, w - step * 4, h - step * 4);
    } else if (art === 'vintage_filigree') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, w, h);
      ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
      const rSize = 8;
      const cornerList = [
        [x + 4, y + 4],
        [x + w - 4, y + 4],
        [x + 4, y + h - 4],
        [x + w - 4, y + h - 4],
      ];
      ctx.fillStyle = color;
      for (const [cx, cy] of cornerList) {
        ctx.beginPath();
        ctx.arc(cx, cy, rSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  // 3. Standard Border Line Styles
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;

  if (pb.style === 'dashed') {
    ctx.setLineDash([8, 4]);
  } else if (pb.style === 'dotted') {
    ctx.setLineDash([3, 3]);
  } else {
    ctx.setLineDash([]);
  }

  // 3-D Bevel
  if (pb.threeD) {
    const lightColor = '#E2E8F0';
    const darkColor = '#475569';
    if (edges.top) {
      ctx.strokeStyle = lightColor;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
    }
    if (edges.left) {
      ctx.strokeStyle = lightColor;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.stroke();
    }
    if (edges.bottom) {
      ctx.strokeStyle = darkColor;
      ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.stroke();
    }
    if (edges.right) {
      ctx.strokeStyle = darkColor;
      ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Double Line
  if (pb.style === 'double') {
    const off = Math.max(1.5, lw * 0.7);
    if (edges.top) {
      ctx.beginPath();
      ctx.moveTo(x, y - off); ctx.lineTo(x + w, y - off);
      ctx.moveTo(x, y + off); ctx.lineTo(x + w, y + off);
      ctx.stroke();
    }
    if (edges.bottom) {
      ctx.beginPath();
      ctx.moveTo(x, y + h - off); ctx.lineTo(x + w, y + h - off);
      ctx.moveTo(x, y + h + off); ctx.lineTo(x + w, y + h + off);
      ctx.stroke();
    }
    if (edges.left) {
      ctx.beginPath();
      ctx.moveTo(x - off, y); ctx.lineTo(x - off, y + h);
      ctx.moveTo(x + off, y); ctx.lineTo(x + off, y + h);
      ctx.stroke();
    }
    if (edges.right) {
      ctx.beginPath();
      ctx.moveTo(x + w - off, y); ctx.lineTo(x + w - off, y + h);
      ctx.moveTo(x + w + off, y); ctx.lineTo(x + w + off, y + h);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Triple Line
  if (pb.style === 'triple') {
    const off = Math.max(2, lw);
    ctx.lineWidth = Math.max(0.75, lw * 0.6);
    if (edges.top) {
      ctx.beginPath();
      ctx.moveTo(x, y - off); ctx.lineTo(x + w, y - off);
      ctx.moveTo(x, y); ctx.lineTo(x + w, y);
      ctx.moveTo(x, y + off); ctx.lineTo(x + w, y + off);
      ctx.stroke();
    }
    if (edges.bottom) {
      ctx.beginPath();
      ctx.moveTo(x, y + h - off); ctx.lineTo(x + w, y + h - off);
      ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h);
      ctx.moveTo(x, y + h + off); ctx.lineTo(x + w, y + h + off);
      ctx.stroke();
    }
    if (edges.left) {
      ctx.beginPath();
      ctx.moveTo(x - off, y); ctx.lineTo(x - off, y + h);
      ctx.moveTo(x, y); ctx.lineTo(x, y + h);
      ctx.moveTo(x + off, y); ctx.lineTo(x + off, y + h);
      ctx.stroke();
    }
    if (edges.right) {
      ctx.beginPath();
      ctx.moveTo(x + w - off, y); ctx.lineTo(x + w - off, y + h);
      ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w + off, y); ctx.lineTo(x + w + off, y + h);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Wave Line
  if (pb.style === 'wave') {
    ctx.lineWidth = Math.max(1, lw);
    if (edges.top) drawWaveLineHelper(ctx, x, y, x + w, y, 2, 8);
    if (edges.bottom) drawWaveLineHelper(ctx, x, y + h, x + w, y + h, 2, 8);
    if (edges.left) drawWaveLineHelper(ctx, x, y, x, y + h, 2, 8);
    if (edges.right) drawWaveLineHelper(ctx, x + w, y, x + w, y + h, 2, 8);
    ctx.restore();
    return;
  }

  // Groove / Inset Line
  if (pb.style === 'groove' || pb.style === 'inset') {
    const off = Math.max(1.5, lw * 0.7);
    ctx.lineWidth = Math.max(0.75, lw * 0.6);
    const outerC = pb.style === 'groove' ? '#475569' : '#CBD5E1';
    const innerC = pb.style === 'groove' ? '#CBD5E1' : '#475569';
    if (edges.top) {
      ctx.strokeStyle = outerC; ctx.beginPath(); ctx.moveTo(x, y - off); ctx.lineTo(x + w, y - off); ctx.stroke();
      ctx.strokeStyle = innerC; ctx.beginPath(); ctx.moveTo(x, y + off); ctx.lineTo(x + w, y + off); ctx.stroke();
    }
    if (edges.bottom) {
      ctx.strokeStyle = outerC; ctx.beginPath(); ctx.moveTo(x, y + h - off); ctx.lineTo(x + w, y + h - off); ctx.stroke();
      ctx.strokeStyle = innerC; ctx.beginPath(); ctx.moveTo(x, y + h + off); ctx.lineTo(x + w, y + h + off); ctx.stroke();
    }
    if (edges.left) {
      ctx.strokeStyle = outerC; ctx.beginPath(); ctx.moveTo(x - off, y); ctx.lineTo(x - off, y + h); ctx.stroke();
      ctx.strokeStyle = innerC; ctx.beginPath(); ctx.moveTo(x + off, y); ctx.lineTo(x + off, y + h); ctx.stroke();
    }
    if (edges.right) {
      ctx.strokeStyle = outerC; ctx.beginPath(); ctx.moveTo(x + w - off, y); ctx.lineTo(x + w - off, y + h); ctx.stroke();
      ctx.strokeStyle = innerC; ctx.beginPath(); ctx.moveTo(x + w + off, y); ctx.lineTo(x + w + off, y + h); ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Default Solid / Dashed / Dotted
  if (edges.top) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  if (edges.bottom) {
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.stroke();
  }
  if (edges.left) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.stroke();
  }
  if (edges.right) {
    ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.stroke();
  }

  ctx.restore();
}