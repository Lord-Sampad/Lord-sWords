import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { useDocumentStore, formatPageNumber } from '../../store/documentStore';
import { useSpellCheck } from '../../hooks/useSpellCheck';
import {
  Sparkles,
  Plus,
  EyeOff,
  BookOpen,
  X,
  ListTree,
  LayoutGrid,
  Trash2,
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  Globe,
  FileText,
} from 'lucide-react';
import {
  generateSmartArtHtml,
  generateChartHtml,
  computeAutoFontSize,
  DEFAULT_SMARTART_ITEMS,
} from '../../lib/graphicsGenerators';
import { SmartArtItem, SmartArtLayoutType } from '../../types/document';

export interface DocumentCanvasHandle {
  executeCommand: (command: string, value?: string) => void;
  insertHtml: (html: string) => void;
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
  insertImage: (src: string) => void;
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
  insertPageBreak: (style?: 'dotted' | 'solid') => void;
  insertColumnBreak: (options?: {
    style?: 'dotted' | 'solid' | 'dashed' | 'clean';
    spacing?: 'compact' | 'normal' | 'generous';
    label?: string;
  }) => void;
  insertTextBox: (style?: string) => void;
  insertWordArt: (stylePreset?: string) => void;
  // Layout & Arrange operations
  setParagraphIndent: (type: 'left' | 'right', valueInInches: number) => void;
  setParagraphSpacing: (type: 'before' | 'after', valueInPt: number) => void;
  rotateElement: (deg: number, flip?: 'x' | 'y') => void;
  alignElement: (align: string) => void;
  wrapTextElement: (mode: string) => void;
  positionElement: (pos: string) => void;
  bringForwardElement: (sendToFront?: boolean) => void;
  sendBackwardElement: (sendToBack?: boolean) => void;
  groupElements: (ungroup?: boolean) => void;
  // SmartArt, Chart & Icons
  insertSmartArt: (layout?: string, theme?: string) => void;
  insertChart: (type?: string) => void;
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
  resetSmartArt: () => void;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let c = hex.replace('#', '').trim();
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  if (c.length !== 6) return { r: 24, g: 90, b: 189 };
  return {
    r: parseInt(c.substring(0, 2), 16),
    g: parseInt(c.substring(2, 4), 16),
    b: parseInt(c.substring(4, 6), 16),
  };
}

function hexToRgba(hex: string, alpha: number): string {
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

interface SpellPopoverState {
  isOpen: boolean;
  x: number;
  y: number;
  word: string;
  suggestions: string[];
}

export const DocumentCanvas = forwardRef<DocumentCanvasHandle>((_, ref) => {
  const {
    content,
    setContent,
    metadata,
    isDarkCanvas,
    saveDocumentLocally,
    undo,
    redo,
    setFindReplaceOpen,
    activeFormatting,
    setActiveFormatting,
    showFormattingMarks,
    isFormatPainterActive,
    copiedStyle,
    setFormatPainter,
    isSpellCheckEnabled,
    setSpellErrorCount,
    replaceDocumentWord,
    isReadMode,
    setReadMode,
    setCurrentPage,
    setTotalPages,
    viewMode,
    setViewMode,
    webViewport,
    setWebViewport,
  } = useDocumentStore();

  const [pages, setPages] = useState<string[]>(() => splitContentIntoPages(content));
  const pageEditorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const webEditorRef = useRef<HTMLDivElement | null>(null);
  const activePageIndexRef = useRef<number>(0);
  const isUpdatingFromStoreRef = useRef(false);
  const lastSavedRangeRef = useRef<Range | null>(null);
  const activeTableRef = useRef<HTMLTableElement | null>(null);
  const activeSmartArtRef = useRef<HTMLElement | null>(null);
  const activeChartRef = useRef<HTMLElement | null>(null);

  // Live preview snapshot memory
  const previewSnapshotRef = useRef<{
    pageIndex: number;
    html: string;
    range: Range | null;
  } | null>(null);

  // Debounced history snapshot timer for typing
  const historyDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Web Layout input sync handler
  const handleWebInput = useCallback(() => {
    if (!webEditorRef.current) return;
    const newHtml = webEditorRef.current.innerHTML;
    setContent(newHtml, false);
    if (historyDebounceTimerRef.current) {
      clearTimeout(historyDebounceTimerRef.current);
    }
    historyDebounceTimerRef.current = setTimeout(() => {
      setContent(newHtml, true);
    }, 750);
  }, [setContent]);

  // Spellcheck Popover state
  const [spellPopover, setSpellPopover] = useState<SpellPopoverState>({
    isOpen: false,
    x: 0,
    y: 0,
    word: '',
    suggestions: [],
  });
  const spellPopoverRef = useRef<HTMLDivElement>(null);

  // Helper to obtain active editor across Print and Web Layout modes
  const getActiveEditor = useCallback((): HTMLDivElement | null => {
    if (viewMode === 'web') {
      return webEditorRef.current || pageEditorRefs.current[0] || null;
    }
    const idx = activePageIndexRef.current;
    if (pageEditorRefs.current[idx]) {
      return pageEditorRefs.current[idx];
    }
    return pageEditorRefs.current[0] || null;
  }, [viewMode]);

  // SmartArt selection overlay and interactive resize state
  const [smartArtOverlay, setSmartArtOverlay] = useState<{
    pageIndex: number;
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  // Recalculates bounding box overlay around active SmartArt object with snug bounds
  const updateSmartArtOverlay = useCallback(() => {
    const target = activeSmartArtRef.current;
    if (!target || !target.isConnected) {
      setSmartArtOverlay(null);
      return;
    }

    if (viewMode === 'web') {
      const webEd = webEditorRef.current;
      if (!webEd || !webEd.contains(target)) {
        setSmartArtOverlay(null);
        return;
      }
      const targetRect = target.getBoundingClientRect();
      const containerRect = webEd.getBoundingClientRect();
      setSmartArtOverlay({
        pageIndex: -1,
        top: targetRect.top - containerRect.top,
        left: targetRect.left - containerRect.left,
        width: targetRect.width,
        height: targetRect.height,
      });
      return;
    }

    const pageIdx = pageEditorRefs.current.findIndex(
      (ed) => ed && ed.contains(target)
    );
    if (pageIdx === -1) {
      setSmartArtOverlay(null);
      return;
    }
    const pageEd = pageEditorRefs.current[pageIdx];
    if (!pageEd) return;
    const pageContainer = pageEd.closest('.document-page') as HTMLElement | null;
    if (!pageContainer) return;

    const targetRect = target.getBoundingClientRect();
    const containerRect = pageContainer.getBoundingClientRect();

    setSmartArtOverlay({
      pageIndex: pageIdx,
      top: targetRect.top - containerRect.top,
      left: targetRect.left - containerRect.left,
      width: targetRect.width,
      height: targetRect.height,
    });
  }, [viewMode]);

  // Automatically adjusts text size when content exceeds shape boundaries
  const adjustSmartArtTextSizes = useCallback((container: HTMLElement) => {
    const shapes = container.querySelectorAll<HTMLElement>('.smartart-shape');
    shapes.forEach((shape) => {
      const textEl = shape.querySelector<HTMLElement>('.smartart-text');
      if (!textEl) return;
      const text = textEl.innerText || textEl.textContent || '';
      const boxW = shape.clientWidth || 120;
      const boxH = shape.clientHeight || 50;

      // Calculate initial auto-size
      let fontSizeStr = computeAutoFontSize(text, boxW, boxH, 13, 7.5);
      textEl.style.fontSize = fontSizeStr;

      // Iterative fine-tuning if text still overflows shape boundaries
      let size = parseFloat(fontSizeStr) || 12;
      while (
        (textEl.scrollHeight > shape.clientHeight - 6 ||
          textEl.scrollWidth > shape.clientWidth - 6 ||
          textEl.scrollHeight > textEl.clientHeight + 1) &&
        size > 7
      ) {
        size -= 0.5;
        textEl.style.fontSize = `${size}px`;
      }
    });
  }, []);

  // Mouse interaction for interactive resize handles on SmartArt
  const handleSmartArtResizeStart = (e: React.MouseEvent, handle: string) => {
    e.preventDefault();
    e.stopPropagation();
    const target = activeSmartArtRef.current;
    if (!target) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = target.offsetWidth;
    const startHeight = target.offsetHeight;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      let newWidth = startWidth;
      let newHeight = startHeight;

      if (handle.includes('e')) newWidth = startWidth + deltaX;
      if (handle.includes('w')) newWidth = startWidth - deltaX;
      if (handle.includes('s')) newHeight = startHeight + deltaY;
      if (handle.includes('n')) newHeight = startHeight - deltaY;

      // Bound limits
      newWidth = Math.max(220, Math.min(740, Math.round(newWidth)));
      newHeight = Math.max(110, Math.min(560, Math.round(newHeight)));

      target.style.width = `${newWidth}px`;
      target.style.height = `${newHeight}px`;
      target.setAttribute('data-width', String(newWidth));
      target.setAttribute('data-height', String(newHeight));

      // Trigger automatic text size adjustment
      adjustSmartArtTextSizes(target);
      updateSmartArtOverlay();
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      syncContentFromPages(true);
      updateSmartArtOverlay();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Sync pages state when store content updates from outside (e.g. file open, undo, redo)
  // Synchronize multi-page state with content from store
  useEffect(() => {
    if (isUpdatingFromStoreRef.current) return;
    const newPages = splitContentIntoPages(content);
    setPages(newPages);
    setTotalPages(newPages.length);

    const isBlankDoc = content === '<p><br/></p>' || content === '<p><br></p>' || !content.trim();

    newPages.forEach((pageHtml, idx) => {
      const ed = pageEditorRefs.current[idx];
      if (ed) {
        if (isBlankDoc && idx === 0) {
          ed.innerHTML = '<p><br/></p>';
        } else if (ed.innerHTML !== pageHtml && document.activeElement !== ed) {
          ed.innerHTML = pageHtml;
        }
      }
    });

    // Trim any dangling page editor refs
    pageEditorRefs.current = pageEditorRefs.current.slice(0, newPages.length);
    if (isBlankDoc) {
      activePageIndexRef.current = 0;
      setCurrentPage(1);
    }
  }, [content, setCurrentPage, setTotalPages]);

  // Sync content back to store
  const syncContentFromPages = useCallback(
    (saveHistory = false) => {
      const pageHtmls = pages.map((p, idx) => {
        const ed = pageEditorRefs.current[idx];
        return ed ? ed.innerHTML : p;
      });
      const joined = pageHtmls.join(CANONICAL_PAGE_BREAK);
      isUpdatingFromStoreRef.current = true;
      setContent(joined, saveHistory);
      isUpdatingFromStoreRef.current = false;
    },
    [pages, setContent]
  );

  // Close dictionary popover on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (spellPopoverRef.current && !spellPopoverRef.current.contains(e.target as Node)) {
        setSpellPopover((prev) => ({ ...prev, isOpen: false }));
      }
    };
    if (spellPopover.isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [spellPopover.isOpen]);

  // Escape exits read mode
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isReadMode) {
        setReadMode(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isReadMode, setReadMode]);

  // Spellcheck
  const {
    misspelledWords,
    errorCount,
    getSuggestions,
    addToDictionary,
    ignoreAll,
  } = useSpellCheck(content, { enabled: isSpellCheckEnabled });

  useEffect(() => {
    setSpellErrorCount(errorCount);
  }, [errorCount, setSpellErrorCount]);

  // Selection preservation
  const saveCurrentSelection = useCallback(() => {
    if (typeof window === 'undefined') return;
    const sel = window.getSelection();
    const ed = getActiveEditor();
    if (sel && sel.rangeCount > 0 && ed) {
      const range = sel.getRangeAt(0);
      if (ed.contains(range.commonAncestorContainer)) {
        lastSavedRangeRef.current = range.cloneRange();
      }
    }
  }, [getActiveEditor]);

  const restoreSavedSelection = useCallback(() => {
    if (typeof window === 'undefined') return;
    const ed = getActiveEditor();
    if (lastSavedRangeRef.current && ed) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(lastSavedRangeRef.current);
      }
    }
  }, [getActiveEditor]);

  // Strict test: is the cursor or selection physically inside a table?
  const isSelectionInsideTable = useCallback((selection: Selection | null): HTMLTableElement | null => {
    if (!selection || selection.rangeCount === 0) return null;
    let node: Node | null = selection.anchorNode;
    while (node) {
      if (node instanceof HTMLTableElement) return node;
      node = node.parentNode;
    }
    return null;
  }, []);

  // Formatting state
  const updateFormattingFromSelection = useCallback(() => {
    if (typeof document === 'undefined') return;
    saveCurrentSelection();
    const ed = getActiveEditor();

    const isBold = document.queryCommandState('bold');
    const isItalic = document.queryCommandState('italic');
    const isUnderline = document.queryCommandState('underline');
    const isStrike = document.queryCommandState('strikeThrough');
    const isSub = document.queryCommandState('subscript');
    const isSup = document.queryCommandState('superscript');
    const isUl = document.queryCommandState('insertUnorderedList');
    const isOl = document.queryCommandState('insertOrderedList');

    let detectedAlign: 'left' | 'center' | 'right' | 'justify' = 'left';
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && ed) {
      let node: Node | null = selection.anchorNode;
      let el: HTMLElement | null = node instanceof HTMLElement ? node : node?.parentElement || null;
      while (el && el !== ed) {
        const computed = window.getComputedStyle(el);
        if (computed.textAlign) {
          if (computed.textAlign === 'center') {
            detectedAlign = 'center';
            break;
          } else if (computed.textAlign === 'right' || computed.textAlign === 'end') {
            detectedAlign = 'right';
            break;
          } else if (computed.textAlign === 'justify') {
            detectedAlign = 'justify';
            break;
          } else if (computed.textAlign === 'left' || computed.textAlign === 'start') {
            detectedAlign = 'left';
            break;
          }
        }
        el = el.parentElement;
      }
    }

    setActiveFormatting({
      bold: isBold,
      italic: isItalic,
      underline: isUnderline,
      strikethrough: isStrike,
      subscript: isSub,
      superscript: isSup,
      isBulletList: isUl,
      isOrderedList: isOl,
      align: detectedAlign,
    });

    // Contextual Table Tools Detection: strictly show table design ONLY when cursor is inside table
    const tableAtCursor = isSelectionInsideTable(selection);
    const inTable = Boolean(tableAtCursor);
    const store = useDocumentStore.getState();

    if (inTable && tableAtCursor) {
      activeTableRef.current = tableAtCursor;
      if (!store.isTableActive) {
        store.setIsTableActive(true);
        store.setActiveTab('table_design');
      }
      const hRowAttr = tableAtCursor.getAttribute('data-header-row');
      const tRowAttr = tableAtCursor.getAttribute('data-total-row');
      const bRowAttr = tableAtCursor.getAttribute('data-banded-rows');
      const fColAttr = tableAtCursor.getAttribute('data-first-col');
      const lColAttr = tableAtCursor.getAttribute('data-last-col');
      const bColAttr = tableAtCursor.getAttribute('data-banded-cols');
      const themeAttr = tableAtCursor.getAttribute('data-theme-color');

      store.setTableStyleOptions({
        headerRow: hRowAttr !== null ? hRowAttr !== 'false' : true,
        totalRow: tRowAttr === 'true',
        bandedRows: bRowAttr !== null ? bRowAttr !== 'false' : true,
        firstColumn: fColAttr === 'true',
        lastColumn: lColAttr === 'true',
        bandedColumns: bColAttr === 'true',
      });
      if (themeAttr) {
        store.setTableThemeColor(themeAttr);
      }
    } else {
      activeTableRef.current = null;
      if (store.isTableActive) {
        store.setIsTableActive(false);
        if (store.activeTab === 'table_design') {
          store.setActiveTab('home');
        }
      }
    }
  }, [getActiveEditor, isSelectionInsideTable, saveCurrentSelection, setActiveFormatting]);

  // Listen for native selectionchange to instantly reflect formatting and contextual Table Tools
  useEffect(() => {
    let timeoutId: number | undefined;
    const handleSelectionChange = () => {
      // Don't deselect table if the user is clicking or interacting with the ribbon or a modal/dropdown
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.closest('.no-print') ||
          activeEl.closest('[role="dialog"]') ||
          activeEl.closest('button') ||
          activeEl.tagName === 'BUTTON')
      ) {
        return;
      }
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        updateFormattingFromSelection();
      }, 25);
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [updateFormattingFromSelection]);

  // CSS.highlights for spell check across all page sheets
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // @ts-ignore
    const hasHighlightApi = typeof CSS !== 'undefined' && 'highlights' in CSS;
    if (!hasHighlightApi) return;

    if (!isSpellCheckEnabled || isReadMode || misspelledWords.length === 0) {
      // @ts-ignore
      CSS.highlights.delete('spellcheck-error');
      return;
    }

    try {
      const ranges: Range[] = [];
      const misspelledSet = new Set(misspelledWords.map((m) => m.word.toLowerCase()));

      pageEditorRefs.current.forEach((editor) => {
        if (!editor) return;
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
        let textNode: Text | null = walker.nextNode() as Text | null;

        while (textNode) {
          const text = textNode.nodeValue || '';
          const wordRegex = /\b[a-zA-Z][a-zA-Z0-9']*[a-zA-Z0-9]?\b/g;
          let match: RegExpExecArray | null;

          while ((match = wordRegex.exec(text)) !== null) {
            const word = match[0].toLowerCase();
            if (misspelledSet.has(word)) {
              const range = document.createRange();
              range.setStart(textNode, match.index);
              range.setEnd(textNode, match.index + match[0].length);
              ranges.push(range);
            }
          }
          textNode = walker.nextNode() as Text | null;
        }
      });

      if (ranges.length > 0) {
        // @ts-ignore
        const highlight = new Highlight(...ranges);
        // @ts-ignore
        CSS.highlights.set('spellcheck-error', highlight);
      } else {
        // @ts-ignore
        CSS.highlights.delete('spellcheck-error');
      }
    } catch (e) {
      console.warn('CSS.highlights error:', e);
    }
  }, [misspelledWords, isSpellCheckEnabled, isReadMode, pages.length]);

  // Enclosing block lookup
  const getEnclosingBlock = (selection: Selection | null): HTMLElement | null => {
    const editor = getActiveEditor();
    if (!selection || selection.rangeCount === 0 || !editor) return null;
    let node: Node | null = selection.anchorNode;
    let parent = node instanceof HTMLElement ? node : node?.parentElement || null;

    while (
      parent &&
      parent !== editor &&
      !['P', 'H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'LI', 'TD', 'TH'].includes(parent.tagName)
    ) {
      parent = parent.parentElement;
    }

    if (parent && parent !== editor) return parent;
    return null;
  };

  const getEnclosingTableCell = (selection: Selection | null): HTMLTableCellElement | null => {
    if (!selection || selection.rangeCount === 0) return null;
    let node: Node | null = selection.anchorNode;
    while (node) {
      if (node instanceof HTMLTableCellElement) return node;
      node = node.parentNode;
    }
    return null;
  };

  // Safe table resolver for ribbon commands
  const getTargetTableForCommand = useCallback((): HTMLTableElement | null => {
    const selection = window.getSelection();
    const tableAtCursor = isSelectionInsideTable(selection);
    if (tableAtCursor) {
      activeTableRef.current = tableAtCursor;
      return tableAtCursor;
    }
    if (lastSavedRangeRef.current) {
      let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
      while (node) {
        if (node instanceof HTMLTableElement && node.isConnected) {
          activeTableRef.current = node;
          return node;
        }
        node = node.parentNode;
      }
    }
    if (activeTableRef.current && activeTableRef.current.isConnected) {
      return activeTableRef.current;
    }
    return null;
  }, [isSelectionInsideTable]);

  const getEnclosingTable = (selection: Selection | null): HTMLTableElement | null => {
    return isSelectionInsideTable(selection);
  };

  const FONT_SIZE_STEPS = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

  const getCurrentFontSizePt = (): number => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      let node: Node | null = selection.anchorNode;
      let el = node instanceof HTMLElement ? node : node?.parentElement;
      if (el) {
        const comp = window.getComputedStyle(el);
        const px = parseFloat(comp.fontSize);
        if (!isNaN(px) && px > 0) {
          return Math.round(px * 0.75);
        }
      }
    }
    const storeSize = activeFormatting.fontSize
      ? parseInt(activeFormatting.fontSize.replace('pt', '').replace('px', ''), 10)
      : 11;
    return isNaN(storeSize) ? 11 : storeSize;
  };

  const applyFontSize = (sizeVal: number | string) => {
    const editor = getActiveEditor();
    if (!editor) return;
    restoreSavedSelection();
    editor.focus();

    const cleanNum =
      typeof sizeVal === 'string'
        ? parseInt(sizeVal.replace('pt', '').replace('px', ''), 10)
        : sizeVal;
    if (isNaN(cleanNum) || cleanNum <= 0) return;
    const ptStr = `${cleanNum}pt`;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (range.collapsed) {
      const block = getEnclosingBlock(selection);
      if (block) {
        block.style.fontSize = ptStr;
      }
      const anchor = selection.anchorNode;
      const directIcon = (anchor instanceof HTMLElement ? anchor : anchor?.parentElement)?.closest(
        '.docx-inline-icon'
      ) as HTMLElement | null;
      if (directIcon) {
        directIcon.style.fontSize = ptStr;
      }
    } else {
      document.execCommand('styleWithCSS', false, 'true');
      document.execCommand('fontSize', false, '7');
      const fontTags = editor.querySelectorAll('font[size="7"]');
      fontTags.forEach((el) => {
        const span = document.createElement('span');
        span.style.fontSize = ptStr;
        span.innerHTML = el.innerHTML;
        el.parentNode?.replaceChild(span, el);
      });
      const spans = editor.querySelectorAll('span');
      spans.forEach((s) => {
        if (s.style.fontSize === '-webkit-xxx-large' || s.style.fontSize === 'xxx-large') {
          s.style.fontSize = ptStr;
        }
      });
      editor.querySelectorAll('.docx-inline-icon').forEach((icon) => {
        if (selection.containsNode(icon, true)) {
          (icon as HTMLElement).style.fontSize = ptStr;
        }
      });
    }

    setActiveFormatting({ fontSize: ptStr });
    syncContentFromPages(false);
    saveCurrentSelection();
  };

  // Dimensions based on page size and orientation
  const isLandscape = metadata.orientation === 'landscape';
  const getPageDimensions = () => {
    switch (metadata.pageSize) {
      case 'letter':
        return { w: 816, h: 1056 }; // 8.5 x 11 in @ 96dpi
      case 'legal':
        return { w: 816, h: 1344 }; // 8.5 x 14 in @ 96dpi
      case 'executive':
        return { w: 696, h: 1008 }; // 7.25 x 10.5 in
      case 'a5':
        return { w: 559, h: 794 }; // 148 x 210 mm
      case 'a3':
        return { w: 1123, h: 1587 }; // 297 x 420 mm
      case 'b5':
        return { w: 688, h: 971 }; // 182 x 257 mm
      case 'a4':
      default:
        return { w: 794, h: 1123 }; // 210 x 297 mm
    }
  };
  const dims = getPageDimensions();
  const pageWidthPx = isLandscape ? dims.h : dims.w;
  const pageMinHeightPx = isLandscape ? dims.w : dims.h;
  const scale = metadata.zoom / 100;
  const scaledWidth = pageWidthPx * scale;
  const scaledHeight = pageMinHeightPx * scale;

  // Auto-pagination on overflow: only splits when content genuinely exceeds editor bounds
  const checkAndPaginateOverflow = (pageIndex: number) => {
    const editor = pageEditorRefs.current[pageIndex];
    if (!editor || isUpdatingFromStoreRef.current) return;

    // Genuine overflow check: scrollHeight must substantially exceed clientHeight
    const overflowDiff = editor.scrollHeight - editor.clientHeight;
    if (overflowDiff <= 16 || editor.children.length <= 1) {
      return;
    }

    const editorRect = editor.getBoundingClientRect();
    const children = Array.from(editor.children) as HTMLElement[];
    const overflowing: HTMLElement[] = [];

    for (let i = children.length - 1; i >= 1; i--) {
      const child = children[i];
      const childRect = child.getBoundingClientRect();
      // Truly beyond the bottom visual bound of the editor container
      if (childRect.bottom > editorRect.bottom + 4) {
        overflowing.unshift(child);
      } else {
        break;
      }
    }

    if (overflowing.length === 0) return;
        const frag = document.createDocumentFragment();
        overflowing.forEach((c) => frag.appendChild(c));
        const tempDiv = document.createElement('div');
        tempDiv.appendChild(frag);
        const movedHtml = tempDiv.innerHTML;

        setPages((prev) => {
          const next = [...prev];
          next[pageIndex] = editor.innerHTML;
          if (pageIndex + 1 < next.length) {
            next[pageIndex + 1] = movedHtml + (next[pageIndex + 1] || '');
          } else {
            next.push(movedHtml);
          }
          return next;
        });

        setTotalPages(pages.length + 1);

    setTimeout(() => {
      const nextEd = pageEditorRefs.current[pageIndex + 1];
      if (nextEd) {
        nextEd.focus();
        const range = document.createRange();
        range.selectNodeContents(nextEd);
        range.collapse(true);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      syncContentFromPages(false);
    }, 30);
  };

  // Expose imperative editing commands to Ribbon and Copilot
  useImperativeHandle(ref, () => ({
    executeCommand: (command: string, value: string = '') => {
      previewSnapshotRef.current = null;
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      if (command === 'formatBlock') {
        document.execCommand('formatBlock', false, `<${value}>`);
      } else if (command === 'fontSize') {
        applyFontSize(value);
      } else if (command === 'increaseFontSize') {
        const current = getCurrentFontSizePt();
        const next = FONT_SIZE_STEPS.find((s) => s > current) ?? current + 2;
        applyFontSize(next);
      } else if (command === 'decreaseFontSize') {
        const current = getCurrentFontSizePt();
        const smaller = FONT_SIZE_STEPS.filter((s) => s < current);
        const prev = smaller.length > 0 ? smaller[smaller.length - 1] : Math.max(8, current - 2);
        applyFontSize(prev);
      } else if (command === 'fontName') {
        document.execCommand('fontName', false, value);
        setActiveFormatting({ fontName: value });
      } else if (command === 'lineSpacing') {
        const selection = window.getSelection();
        const parentBlock = getEnclosingBlock(selection);
        if (parentBlock) {
          parentBlock.style.lineHeight = value;
        }
      } else if (
        command === 'justifyLeft' ||
        command === 'justifyCenter' ||
        command === 'justifyRight' ||
        command === 'justifyFull'
      ) {
        document.execCommand(command, false, '');
        const alignMap: Record<string, 'left' | 'center' | 'right' | 'justify'> = {
          justifyLeft: 'left',
          justifyCenter: 'center',
          justifyRight: 'right',
          justifyFull: 'justify',
        };
        setActiveFormatting({ align: alignMap[command] || 'left' });
      } else {
        document.execCommand(command, false, value);
      }

      syncContentFromPages(false);
      updateFormattingFromSelection();
    },

    insertHtml: (html: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        const frag = document.createDocumentFragment();
        let node: ChildNode | null = null;
        let lastNode: ChildNode | null = null;

        while ((node = tempDiv.firstChild)) {
          lastNode = frag.appendChild(node);
        }
        range.insertNode(frag);

        if (lastNode) {
          range.setStartAfter(lastNode);
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      } else {
        editor.innerHTML += html;
      }

      syncContentFromPages(true);
      saveCurrentSelection();
    },

    insertTable: (rows: number, cols: number, stylePreset = 'plain_grid') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      const store = useDocumentStore.getState();
      const table = document.createElement('table');
      const tbody = document.createElement('tbody');

      for (let r = 0; r < rows; r++) {
        const tr = document.createElement('tr');
        for (let c = 0; c < cols; c++) {
          const td = document.createElement('td');
          td.innerHTML = '<br/>';
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);

      applyTableStylingToElement(
        table,
        stylePreset,
        store.tableStyleOptions,
        store.tableThemeColor
      );

      activeTableRef.current = table;

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(table);
        const p = document.createElement('p');
        p.innerHTML = '<br/>';
        table.parentNode?.insertBefore(p, table.nextSibling);

        const newRange = document.createRange();
        const firstCell = table.querySelector('td');
        if (firstCell) {
          newRange.setStart(firstCell, 0);
          newRange.collapse(true);
          selection.removeAllRanges();
          selection.addRange(newRange);
          lastSavedRangeRef.current = newRange.cloneRange();
        }
      }

      syncContentFromPages(true);
      store.setIsTableActive(true);
      store.setActiveTab('table_design');
    },

    formatTable: (stylePreset: string, themeColor?: string) => {
      const table = getTargetTableForCommand();
      if (!table) return;

      const store = useDocumentStore.getState();
      const color = themeColor || store.tableThemeColor;
      applyTableStylingToElement(table, stylePreset, store.tableStyleOptions, color);
      syncContentFromPages(true);
    },

    updateTableStyleOptions: (newOpts, themeColor) => {
      const table = getTargetTableForCommand();
      if (!table) return;

      const store = useDocumentStore.getState();
      const mergedOpts = { ...store.tableStyleOptions, ...newOpts };
      store.setTableStyleOptions(newOpts);
      const color = themeColor || store.tableThemeColor;
      if (themeColor) store.setTableThemeColor(themeColor);

      const preset = table.getAttribute('data-style-preset') || 'plain_grid';
      applyTableStylingToElement(table, preset, mergedOpts, color);
      syncContentFromPages(true);
    },

    setTableThemeColor: (color: string) => {
      const table = getTargetTableForCommand();
      if (!table) return;

      const store = useDocumentStore.getState();
      store.setTableThemeColor(color);

      const preset = table.getAttribute('data-style-preset') || 'plain_grid';
      applyTableStylingToElement(table, preset, store.tableStyleOptions, color);
      syncContentFromPages(true);
    },

    insertTableRow: (position = 'below') => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      const table = cell?.closest('table') || getTargetTableForCommand();
      if (!table) return;
      if (!cell) {
        cell = table.querySelector('td, th');
      }
      const tr = cell?.closest('tr');
      if (!tr) return;

      const colCount = tr.children.length;
      const newTr = document.createElement('tr');
      for (let i = 0; i < colCount; i++) {
        const td = document.createElement('td');
        td.innerHTML = '<br/>';
        newTr.appendChild(td);
      }

      if (position === 'above') {
        tr.parentNode?.insertBefore(newTr, tr);
      } else {
        tr.parentNode?.insertBefore(newTr, tr.nextSibling);
      }

      const store = useDocumentStore.getState();
      const preset = table.getAttribute('data-style-preset') || 'plain_grid';
      applyTableStylingToElement(table, preset, store.tableStyleOptions, store.tableThemeColor);
      syncContentFromPages(true);
    },

    insertTableColumn: (position = 'right') => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      const table = cell?.closest('table') || getTargetTableForCommand();
      if (!table) return;
      if (!cell) {
        cell = table.querySelector('td, th');
      }
      if (!cell) return;
      const tr = cell.closest('tr');
      if (!tr) return;

      const colIndex = Array.from(tr.children).indexOf(cell);
      const allRows = table.querySelectorAll('tr');
      allRows.forEach((row) => {
        const newCell = document.createElement('td');
        newCell.innerHTML = '<br/>';
        const targetCell = row.children[colIndex];
        if (position === 'left') {
          row.insertBefore(newCell, targetCell);
        } else {
          row.insertBefore(newCell, targetCell ? targetCell.nextSibling : null);
        }
      });

      const store = useDocumentStore.getState();
      const preset = table.getAttribute('data-style-preset') || 'plain_grid';
      applyTableStylingToElement(table, preset, store.tableStyleOptions, store.tableThemeColor);
      syncContentFromPages(true);
    },

    deleteTableRow: () => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      const table = cell?.closest('table') || getTargetTableForCommand();
      if (!table) return;
      if (!cell) {
        cell = table.querySelector('td, th');
      }
      const tr = cell?.closest('tr');
      if (!tr) return;

      const rowCount = table.querySelectorAll('tr').length;
      if (rowCount <= 1) {
        table.remove();
        activeTableRef.current = null;
        useDocumentStore.getState().setIsTableActive(false);
        useDocumentStore.getState().setActiveTab('home');
      } else {
        tr.remove();
        const store = useDocumentStore.getState();
        const preset = table.getAttribute('data-style-preset') || 'plain_grid';
        applyTableStylingToElement(table, preset, store.tableStyleOptions, store.tableThemeColor);
      }
      syncContentFromPages(true);
    },

    deleteTableColumn: () => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      const table = cell?.closest('table') || getTargetTableForCommand();
      if (!table) return;
      if (!cell) {
        cell = table.querySelector('td, th');
      }
      if (!cell) return;
      const tr = cell.closest('tr');
      if (!tr) return;

      const colIndex = Array.from(tr.children).indexOf(cell);
      const allRows = table.querySelectorAll('tr');
      const colCount = tr.children.length;
      if (colCount <= 1) {
        table.remove();
        activeTableRef.current = null;
        useDocumentStore.getState().setIsTableActive(false);
        useDocumentStore.getState().setActiveTab('home');
      } else {
        allRows.forEach((row) => {
          if (row.children[colIndex]) {
            row.children[colIndex].remove();
          }
        });
        const store = useDocumentStore.getState();
        const preset = table.getAttribute('data-style-preset') || 'plain_grid';
        applyTableStylingToElement(table, preset, store.tableStyleOptions, store.tableThemeColor);
      }
      syncContentFromPages(true);
    },

    deleteTable: () => {
      const table = getTargetTableForCommand();
      if (table) {
        table.remove();
        activeTableRef.current = null;
        useDocumentStore.getState().setIsTableActive(false);
        useDocumentStore.getState().setActiveTab('home');
        syncContentFromPages(true);
      }
    },

    setTableCellShading: (color: string) => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      if (!cell && activeTableRef.current) {
        cell = activeTableRef.current.querySelector('td, th');
      }
      if (cell) {
        cell.style.backgroundColor = color === 'transparent' ? '' : color;
        syncContentFromPages(true);
      }
    },

    setTableCellAlignment: (align: string) => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      if (!cell && activeTableRef.current) {
        cell = activeTableRef.current.querySelector('td, th');
      }
      if (cell) {
        cell.style.textAlign = align;
        syncContentFromPages(true);
      }
    },

    setTableBorders: (borderType: string) => {
      const table = getTargetTableForCommand();
      if (!table) return;

      const cells = table.querySelectorAll('th, td');
      cells.forEach((c) => {
        const el = c as HTMLElement;
        switch (borderType) {
          case 'all':
            el.style.border = '1px solid #CBD5E1';
            break;
          case 'none':
            el.style.border = 'none';
            break;
          case 'outside':
            el.style.border = 'none';
            break;
          case 'top_bottom':
            el.style.border = 'none';
            el.style.borderTop = '1px solid #CBD5E1';
            el.style.borderBottom = '1px solid #CBD5E1';
            break;
        }
      });
      if (borderType === 'outside') {
        table.style.border = '1px solid #CBD5E1';
      }
      syncContentFromPages(true);
    },

    insertImage: (src: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();
      const imgHtml = `<p><img src="${src}" style="max-width: 100%; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" alt="Inserted Graphic" /></p><p></p>`;
      document.execCommand('insertHTML', false, imgHtml);
      syncContentFromPages(true);
    },

    getSelectedText: () => {
      const selection = window.getSelection();
      return selection ? selection.toString() : '';
    },

    changeCase: (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const selectedText = selection.toString();
      if (!selectedText) return;

      let transformed = selectedText;
      switch (type) {
        case 'lowercase':
          transformed = selectedText.toLowerCase();
          break;
        case 'uppercase':
          transformed = selectedText.toUpperCase();
          break;
        case 'capitalize':
          transformed = selectedText.replace(/\b\w/g, (c) => c.toUpperCase());
          break;
        case 'sentence':
          transformed =
            selectedText.charAt(0).toUpperCase() +
            selectedText.slice(1).toLowerCase().replace(/(\.\s+)([a-z])/g, (_, p1, p2) => p1 + p2.toUpperCase());
          break;
        case 'toggle':
          transformed = selectedText
            .split('')
            .map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
            .join('');
          break;
      }

      document.execCommand('insertText', false, transformed);
      syncContentFromPages(true);
    },

    clearFormatting: () => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);

      if (range.collapsed) {
        const block = getEnclosingBlock(selection);
        if (block) {
          block.removeAttribute('style');
          block.className = '';
          if (block.tagName !== 'P') {
            const p = document.createElement('p');
            p.innerHTML = block.innerHTML;
            block.parentNode?.replaceChild(p, block);
          }
          const formatted = block.querySelectorAll('span, b, strong, i, em, u, s, strike, font, mark, a');
          formatted.forEach((el) => {
            const parent = el.parentNode;
            while (el.firstChild) {
              parent?.insertBefore(el.firstChild, el);
            }
            parent?.removeChild(el);
          });
        }
      } else {
        document.execCommand('removeFormat', false);

        const fragment = range.extractContents();
        const div = document.createElement('div');
        div.appendChild(fragment);

        const styled = div.querySelectorAll('*');
        styled.forEach((el) => {
          el.removeAttribute('style');
          el.removeAttribute('class');
          el.removeAttribute('color');
          el.removeAttribute('size');
          el.removeAttribute('face');
        });

        const tags = div.querySelectorAll('span, b, strong, i, em, u, s, strike, font, mark');
        tags.forEach((el) => {
          const parent = el.parentNode;
          while (el.firstChild) {
            parent?.insertBefore(el.firstChild, el);
          }
          parent?.removeChild(el);
        });

        const newFrag = document.createDocumentFragment();
        while (div.firstChild) {
          newFrag.appendChild(div.firstChild);
        }
        range.insertNode(newFrag);
      }

      syncContentFromPages(true);
      setActiveFormatting({
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        align: 'left',
        fontName: 'Aptos, Calibri, Arial, sans-serif',
        fontSize: '11pt',
        color: '#000000',
        highlight: 'transparent',
      });
      saveCurrentSelection();
    },

    sortParagraphs: (ascending = true) => {
      const editor = getActiveEditor();
      if (!editor) return;
      const paragraphs = Array.from(editor.querySelectorAll('p'));
      if (paragraphs.length <= 1) return;

      const texts = paragraphs.map((p) => ({ html: p.innerHTML, text: p.innerText }));
      texts.sort((a, b) => {
        const cmp = a.text.localeCompare(b.text);
        return ascending ? cmp : -cmp;
      });

      paragraphs.forEach((p, idx) => {
        p.innerHTML = texts[idx].html;
      });

      syncContentFromPages(true);
    },

    applyStyle: (styleName: string) => {
      previewSnapshotRef.current = null;
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      const selection = window.getSelection();
      const targetBlock = getEnclosingBlock(selection);

      switch (styleName) {
        case 'Normal':
          if (targetBlock) {
            targetBlock.style.fontSize = '';
            targetBlock.style.fontWeight = '';
            targetBlock.style.color = '';
            targetBlock.style.fontStyle = '';
            targetBlock.style.borderLeft = '';
            targetBlock.style.paddingLeft = '';
          }
          document.execCommand('formatBlock', false, '<p>');
          break;
        case 'No Spacing':
          if (targetBlock) {
            targetBlock.style.marginBottom = '0px';
            targetBlock.style.lineHeight = '1.15';
          }
          document.execCommand('formatBlock', false, '<p>');
          break;
        case 'Heading 1':
          document.execCommand('formatBlock', false, '<h1>');
          break;
        case 'Heading 2':
          document.execCommand('formatBlock', false, '<h2>');
          break;
        case 'Heading 3':
          document.execCommand('formatBlock', false, '<h3>');
          break;
        case 'Title':
          document.execCommand('formatBlock', false, '<h1>');
          if (targetBlock) {
            targetBlock.style.fontSize = '24pt';
            targetBlock.style.fontWeight = '700';
            targetBlock.style.color = '#185ABD';
          }
          break;
        case 'Subtitle':
          document.execCommand('formatBlock', false, '<p>');
          if (targetBlock) {
            targetBlock.style.fontSize = '12pt';
            targetBlock.style.fontStyle = 'italic';
            targetBlock.style.color = '#64748B';
          }
          break;
        case 'Quote':
          document.execCommand('formatBlock', false, '<blockquote>');
          break;
        case 'Emphasis':
          document.execCommand('italic', false);
          document.execCommand('foreColor', false, '#185ABD');
          break;
        case 'Strong':
          document.execCommand('bold', false);
          break;
      }

      syncContentFromPages(true);
      updateFormattingFromSelection();
    },

    setUnderlineStyle: (style: string, color = '') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const selectedHtml = selection.toString();
      if (!selectedHtml) return;
      const colorStr = color ? ` text-decoration-color: ${color};` : '';
      const html = `<span style="text-decoration: underline; text-decoration-style: ${style};${colorStr}">${selectedHtml}</span>`;
      document.execCommand('insertHTML', false, html);
      syncContentFromPages(true);
    },

    setParagraphShading: (color: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      const parent = getEnclosingBlock(selection);
      if (parent) {
        parent.style.backgroundColor = color === 'transparent' ? '' : color;
        parent.style.padding = color === 'transparent' ? '' : '8px 12px';
        parent.style.borderRadius = color === 'transparent' ? '' : '4px';
        syncContentFromPages(true);
      }
    },

    setParagraphBorder: (borderType: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      const parent = getEnclosingBlock(selection);
      if (parent) {
        parent.style.border = '';
        parent.style.borderTop = '';
        parent.style.borderBottom = '';
        parent.style.borderLeft = '';
        parent.style.borderRight = '';
        parent.style.padding = '';

        if (borderType === 'bottom') {
          parent.style.borderBottom = '2px solid #201F1E';
          parent.style.paddingBottom = '4px';
        } else if (borderType === 'top') {
          parent.style.borderTop = '2px solid #201F1E';
          parent.style.paddingTop = '4px';
        } else if (borderType === 'left') {
          parent.style.borderLeft = '3px solid #185ABD';
          parent.style.paddingLeft = '8px';
        } else if (borderType === 'all') {
          parent.style.border = '1px solid #D2D0CE';
          parent.style.padding = '8px 12px';
          parent.style.borderRadius = '4px';
        }
        syncContentFromPages(true);
      }
    },

    setTextEffect: (effectType: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const selectedText = selection.toString();
      if (!selectedText) return;

      let styleStr = '';
      switch (effectType) {
        case 'shadow':
          styleStr = 'text-shadow: 2px 2px 4px rgba(0,0,0,0.35);';
          break;
        case 'reflection':
          styleStr = 'display: inline-block; -webkit-box-reflect: below 1px linear-gradient(transparent, rgba(0,0,0,0.25));';
          break;
        case 'glow':
          styleStr = 'text-shadow: 0 0 8px #4472C4, 0 0 12px #4472C4; color: #185ABD;';
          break;
        case 'outline':
          styleStr = '-webkit-text-stroke: 1px #185ABD; color: transparent;';
          break;
      }

      document.execCommand('insertHTML', false, `<span style="${styleStr}">${selectedText}</span>`);
      syncContentFromPages(true);
    },

    copyFormatting: () => {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        let node: Node | null = selection.anchorNode;
        let el = node instanceof HTMLElement ? node : node?.parentElement;
        if (el) {
          const computed = window.getComputedStyle(el);
          const styleRecord: Record<string, string> = {
            fontFamily: computed.fontFamily,
            fontSize: computed.fontSize,
            fontWeight: computed.fontWeight,
            fontStyle: computed.fontStyle,
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            textDecoration: computed.textDecoration,
          };
          useDocumentStore.getState().setFormatPainter(true, styleRecord);
        }
      }
    },

    selectCurrentBlock: () => {
      const selection = window.getSelection();
      const parent = getEnclosingBlock(selection);
      if (parent) {
        const range = document.createRange();
        range.selectNodeContents(parent);
        selection?.removeAllRanges();
        selection?.addRange(range);
        saveCurrentSelection();
      }
    },

    // ================= CLIPBOARD OPERATIONS =================
    cut: async () => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;

      const range = selection.getRangeAt(0);
      const clonedFrag = range.cloneContents();
      const tempDiv = document.createElement('div');
      tempDiv.appendChild(clonedFrag);
      const htmlText = tempDiv.innerHTML;
      const plainText = selection.toString();

      try {
        if (navigator.clipboard && window.ClipboardItem) {
          const blobHtml = new Blob([htmlText], { type: 'text/html' });
          const blobText = new Blob([plainText], { type: 'text/plain' });
          await navigator.clipboard.write([
            new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText }),
          ]);
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(plainText);
        }
      } catch (err) {
        console.warn('Clipboard write fallback:', err);
      }

      range.deleteContents();
      syncContentFromPages(true);
      updateFormattingFromSelection();
    },

    copy: async () => {
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;

      const range = selection.getRangeAt(0);
      const clonedFrag = range.cloneContents();
      const tempDiv = document.createElement('div');
      tempDiv.appendChild(clonedFrag);
      const htmlText = tempDiv.innerHTML;
      const plainText = selection.toString();

      try {
        if (navigator.clipboard && window.ClipboardItem) {
          const blobHtml = new Blob([htmlText], { type: 'text/html' });
          const blobText = new Blob([plainText], { type: 'text/plain' });
          await navigator.clipboard.write([
            new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText }),
          ]);
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(plainText);
        }
      } catch (err) {
        console.warn('Clipboard copy error:', err);
      }
    },

    paste: async (mode = 'source') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      try {
        if (mode === 'text') {
          const text = await navigator.clipboard.readText();
          if (text) {
            document.execCommand('insertText', false, text);
            syncContentFromPages(true);
          }
          return;
        }

        let pastedHtml = '';
        if (navigator.clipboard && navigator.clipboard.read) {
          try {
            const items = await navigator.clipboard.read();
            for (const item of items) {
              if (item.types.includes('text/html')) {
                const blob = await item.getType('text/html');
                pastedHtml = await blob.text();
                break;
              }
            }
          } catch (_) {
            // Ignore clipboard permission reject
          }
        }

        if (!pastedHtml) {
          pastedHtml = await navigator.clipboard.readText();
        }

        if (mode === 'merge') {
          pastedHtml = pastedHtml
            .replace(/background-color:[^;]+;/gi, '')
            .replace(/font-family:[^;]+;/gi, '');
        }

        document.execCommand('insertHTML', false, pastedHtml);
        syncContentFromPages(true);
      } catch (err) {
        console.warn('Clipboard paste fallback:', err);
      }
    },

    // ================= LIVE PREVIEW OPERATIONS =================
    previewFont: (fontFamily: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      if (!previewSnapshotRef.current) {
        previewSnapshotRef.current = {
          pageIndex: activePageIndexRef.current,
          html: editor.innerHTML,
          range: lastSavedRangeRef.current ? lastSavedRangeRef.current.cloneRange() : null,
        };
      }
      const cleanFont = fontFamily.replace(' (Body)', '');
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        document.execCommand('fontName', false, cleanFont);
      } else {
        const target = getEnclosingBlock(selection) || editor;
        if (target) {
          target.style.fontFamily = cleanFont;
          const children = target.querySelectorAll('*');
          children.forEach((c) => {
            (c as HTMLElement).style.fontFamily = cleanFont;
          });
        }
      }
    },

    previewFontSize: (fontSize: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      if (!previewSnapshotRef.current) {
        previewSnapshotRef.current = {
          pageIndex: activePageIndexRef.current,
          html: editor.innerHTML,
          range: lastSavedRangeRef.current ? lastSavedRangeRef.current.cloneRange() : null,
        };
      }
      const cleanNum = parseInt(fontSize.replace('pt', '').replace('px', ''), 10);
      if (isNaN(cleanNum) || cleanNum <= 0) return;
      const ptStr = `${cleanNum}pt`;

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        document.execCommand('styleWithCSS', false, 'true');
        document.execCommand('fontSize', false, '7');
        const fontTags = editor.querySelectorAll('font[size="7"]');
        fontTags.forEach((el) => {
          const span = document.createElement('span');
          span.style.fontSize = ptStr;
          span.innerHTML = el.innerHTML;
          el.parentNode?.replaceChild(span, el);
        });
        const spans = editor.querySelectorAll('span');
        spans.forEach((s) => {
          if (s.style.fontSize === '-webkit-xxx-large' || s.style.fontSize === 'xxx-large') {
            s.style.fontSize = ptStr;
          }
        });
        editor.querySelectorAll('.docx-inline-icon').forEach((icon) => {
          if (selection.containsNode(icon, true)) {
            (icon as HTMLElement).style.fontSize = ptStr;
          }
        });
      } else {
        const target = getEnclosingBlock(selection);
        if (target) {
          target.style.fontSize = ptStr;
          const children = target.querySelectorAll('*');
          children.forEach((c) => {
            (c as HTMLElement).style.fontSize = ptStr;
          });
        }
      }
    },

    previewStyle: (styleName: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      if (!previewSnapshotRef.current) {
        previewSnapshotRef.current = {
          pageIndex: activePageIndexRef.current,
          html: editor.innerHTML,
          range: lastSavedRangeRef.current ? lastSavedRangeRef.current.cloneRange() : null,
        };
      }
      const selection = window.getSelection();
      const targetBlock = getEnclosingBlock(selection);

      switch (styleName) {
        case 'Normal':
          if (targetBlock) {
            targetBlock.style.fontSize = '';
            targetBlock.style.fontWeight = '';
            targetBlock.style.color = '';
            targetBlock.style.fontStyle = '';
            targetBlock.style.borderLeft = '';
            targetBlock.style.paddingLeft = '';
          }
          document.execCommand('formatBlock', false, '<p>');
          break;
        case 'No Spacing':
          if (targetBlock) {
            targetBlock.style.marginBottom = '0px';
            targetBlock.style.lineHeight = '1.15';
          }
          document.execCommand('formatBlock', false, '<p>');
          break;
        case 'Heading 1':
          document.execCommand('formatBlock', false, '<h1>');
          break;
        case 'Heading 2':
          document.execCommand('formatBlock', false, '<h2>');
          break;
        case 'Heading 3':
          document.execCommand('formatBlock', false, '<h3>');
          break;
        case 'Title':
          document.execCommand('formatBlock', false, '<h1>');
          if (targetBlock) {
            targetBlock.style.fontSize = '24pt';
            targetBlock.style.fontWeight = '700';
            targetBlock.style.color = '#185ABD';
          }
          break;
        case 'Subtitle':
          document.execCommand('formatBlock', false, '<p>');
          if (targetBlock) {
            targetBlock.style.fontSize = '12pt';
            targetBlock.style.fontStyle = 'italic';
            targetBlock.style.color = '#64748B';
          }
          break;
        case 'Quote':
          document.execCommand('formatBlock', false, '<blockquote>');
          break;
        case 'Emphasis':
          document.execCommand('italic', false);
          document.execCommand('foreColor', false, '#185ABD');
          break;
        case 'Strong':
          document.execCommand('bold', false);
          break;
      }
    },

    previewWordArt: (preset = 'blue_gradient') => {
      const editor = getActiveEditor();
      if (!editor) return;

      const styleDef = WORDART_STYLES[preset] || WORDART_STYLES.blue_gradient;

      // 1. If an active preview span exists, update its style immediately
      const existingSpan = editor.querySelector('#docx-wordart-preview-span') as HTMLElement | null;
      if (existingSpan) {
        existingSpan.setAttribute('style', styleDef.style);
        return;
      }

      // 2. If an active preview block exists, update its inner span style and text
      const existingBlock = editor.querySelector('#docx-wordart-preview-block') as HTMLElement | null;
      if (existingBlock) {
        const innerSpan = existingBlock.querySelector('.docx-wordart') as HTMLElement | null;
        if (innerSpan) {
          innerSpan.setAttribute('style', styleDef.style);
          innerSpan.textContent = styleDef.label;
        }
        return;
      }

      // 3. No preview active yet. Check current selection
      restoreSavedSelection();
      const selection = window.getSelection();
      const hasSelection =
        selection &&
        selection.rangeCount > 0 &&
        !selection.isCollapsed &&
        selection.toString().trim().length > 0;

      if (hasSelection && selection) {
        const range = selection.getRangeAt(0);
        const selectedText = selection.toString();
        const span = document.createElement('span');
        span.id = 'docx-wordart-preview-span';
        span.className = 'docx-wordart';
        span.setAttribute('data-original-text', selectedText);
        span.setAttribute('style', styleDef.style);
        span.textContent = selectedText;

        range.deleteContents();
        range.insertNode(span);
      } else {
        // Collapsed cursor or no text selected: show clean visual preview block
        const block = document.createElement('p');
        block.id = 'docx-wordart-preview-block';
        block.style.textAlign = 'center';
        block.style.margin = '16px 0';
        block.style.pointerEvents = 'none';

        const span = document.createElement('span');
        span.className = 'docx-wordart';
        span.setAttribute('style', styleDef.style);
        span.textContent = styleDef.label;
        block.appendChild(span);

        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          range.insertNode(block);
        } else {
          editor.appendChild(block);
        }
      }
    },

    revertPreview: () => {
      const editor = getActiveEditor();
      if (!editor) return;

      const previewSpan = editor.querySelector('#docx-wordart-preview-span') as HTMLElement | null;
      if (previewSpan) {
        const originalText = previewSpan.getAttribute('data-original-text') || previewSpan.textContent || '';
        const textNode = document.createTextNode(originalText);
        previewSpan.parentNode?.replaceChild(textNode, previewSpan);

        // Reselect the text
        const range = document.createRange();
        range.selectNode(textNode);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
        lastSavedRangeRef.current = range.cloneRange();
      }

      const previewBlock = editor.querySelector('#docx-wordart-preview-block');
      if (previewBlock) {
        previewBlock.remove();
      }
    },

    // ================= MULTI-PAGE & INSERT METHODS =================
    insertBlankPage: () => {
      const curIdx = activePageIndexRef.current;
      const newPages = [...pages];
      newPages.splice(curIdx + 1, 0, '<p><br/></p>');
      setPages(newPages);
      const nextIdx = curIdx + 1;
      activePageIndexRef.current = nextIdx;
      setCurrentPage(nextIdx + 1);
      setTotalPages(newPages.length);

      const joined = newPages.join(CANONICAL_PAGE_BREAK);
      isUpdatingFromStoreRef.current = true;
      setContent(joined, true);
      isUpdatingFromStoreRef.current = false;

      setTimeout(() => {
        const ed = pageEditorRefs.current[nextIdx];
        if (ed) {
          ed.focus();
          const range = document.createRange();
          range.selectNodeContents(ed);
          range.collapse(true);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
      }, 40);
    },

    insertPageBreak: (style: 'dotted' | 'solid' = 'dotted') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      const borderClass =
        style === 'solid'
          ? 'border-t-2 border-solid border-slate-400'
          : 'border-t-2 border-dotted border-slate-400';
      const label = style === 'solid' ? '———— Page Break ————' : '···· Page Break ····';
      const dividerHtml = `<div class="docx-page-break-divider my-4 flex items-center gap-3 select-none py-1" contenteditable="false" data-page-break="true"><div class="flex-1 ${borderClass}"></div><span class="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-500 bg-slate-100 px-3 py-0.5 rounded border border-slate-300 shadow-2xs">${label}</span><div class="flex-1 ${borderClass}"></div></div><p><br/></p>`;

      document.execCommand('insertHTML', false, dividerHtml);
      syncContentFromPages(true);
    },

    insertTextBox: (style = 'simple') => {
      let boxHtml = '';
      switch (style) {
        case 'sidebar':
          boxHtml = `
            <div style="margin: 16px 0; padding: 12px 18px; border-left: 4px solid #185ABD; background-color: #F8FAFC; border-radius: 2px; font-family: Aptos, Calibri, Arial, sans-serif;">
              <h4 style="margin: 0 0 6px 0; color: #185ABD; font-size: 11pt; font-weight: bold;">Sidebar Callout</h4>
              <p style="margin: 0; font-size: 10.5pt; color: #334155; line-height: 1.5;">Type your key takeaway, sidebar note, or supporting context here.</p>
            </div><p><br/></p>
          `;
          break;
        case 'quote':
          boxHtml = `
            <div style="margin: 20px auto; max-width: 85%; padding: 16px 24px; border-top: 2px solid #185ABD; border-bottom: 2px solid #185ABD; text-align: center; background-color: #FFFFFF; font-family: Georgia, Cambria, serif;">
              <p style="margin: 0 0 8px 0; font-size: 13pt; font-style: italic; color: #1E293B; line-height: 1.6;">"Insert an insightful quote, client testimonial, or executive highlight here."</p>
              <span style="font-size: 9.5pt; font-family: Aptos, Calibri, Arial, sans-serif; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em;">— Author Name, Title</span>
            </div><p><br/></p>
          `;
          break;
        case 'warning':
          boxHtml = `
            <div style="margin: 16px 0; padding: 12px 16px; border: 1px solid #FCD34D; background-color: #FFFBEB; border-radius: 6px; font-family: Aptos, Calibri, Arial, sans-serif;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                <strong style="color: #92400E; font-size: 11pt;">Important Notice</strong>
              </div>
              <p style="margin: 0; font-size: 10pt; color: #78350F; line-height: 1.45;">Enter critical notes, policy warnings, or prerequisites that require reader attention.</p>
            </div><p><br/></p>
          `;
          break;
        case 'simple':
        default:
          boxHtml = `
            <div style="margin: 16px 0; padding: 14px 18px; border: 1px solid #CBD5E1; background-color: #FFFFFF; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); font-family: Aptos, Calibri, Arial, sans-serif;">
              <p style="margin: 0; font-size: 11pt; color: #1E293B; line-height: 1.5;">Type your text box content here. You can format text, add lists, or customize borders.</p>
            </div><p><br/></p>
          `;
          break;
      }
      const editor = getActiveEditor();
      if (editor) {
        editor.focus();
        document.execCommand('insertHTML', false, boxHtml);
        syncContentFromPages(true);
      }
    },

    insertWordArt: (preset = 'blue_gradient') => {
      const editor = getActiveEditor();
      if (!editor) return;

      const styleDef = WORDART_STYLES[preset] || WORDART_STYLES.blue_gradient;

      // 1. If an active preview span exists, commit it
      const previewSpan = editor.querySelector('#docx-wordart-preview-span') as HTMLElement | null;
      if (previewSpan) {
        previewSpan.removeAttribute('id');
        previewSpan.removeAttribute('data-original-text');
        previewSpan.setAttribute('style', styleDef.style);
        syncContentFromPages(true);
        return;
      }

      // 2. If an active preview block exists, commit it
      const previewBlock = editor.querySelector('#docx-wordart-preview-block') as HTMLElement | null;
      if (previewBlock) {
        previewBlock.removeAttribute('id');
        previewBlock.style.pointerEvents = '';
        const innerSpan = previewBlock.querySelector('.docx-wordart') as HTMLElement | null;
        if (innerSpan) {
          innerSpan.setAttribute('style', styleDef.style);
          innerSpan.setAttribute('contenteditable', 'true');
          innerSpan.textContent = 'WordArt Style';
        }
        syncContentFromPages(true);
        return;
      }

      restoreSavedSelection();
      editor.focus();

      const selection = window.getSelection();
      const hasSelection = selection && selection.rangeCount > 0 && !selection.isCollapsed;
      const selectedText = hasSelection ? selection.toString() : '';

      if (hasSelection && selectedText.trim().length > 0) {
        const span = `<span class="docx-wordart" style="${styleDef.style}">${selectedText}</span>`;
        document.execCommand('insertHTML', false, span);
      } else {
        const defaultText = 'WordArt Style';
        const wordArtHtml = `<p style="margin: 16px 0; text-align: center;"><span class="docx-wordart" style="${styleDef.style}" contenteditable="true">${defaultText}</span></p><p><br/></p>`;
        document.execCommand('insertHTML', false, wordArtHtml);
      }
      syncContentFromPages(true);
    },

    // Layout & Paragraph Indent / Spacing
    setParagraphIndent: (type: 'left' | 'right', valueInInches: number) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const block = getEnclosingBlock(sel);
      if (block) {
        if (type === 'left') {
          block.style.marginLeft = valueInInches > 0 ? `${valueInInches}in` : '';
        } else {
          block.style.marginRight = valueInInches > 0 ? `${valueInInches}in` : '';
        }
        syncContentFromPages(true);
      }
    },

    setParagraphSpacing: (type: 'before' | 'after', valueInPt: number) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const block = getEnclosingBlock(sel);
      if (block) {
        if (type === 'before') {
          block.style.marginTop = valueInPt > 0 ? `${valueInPt}pt` : '';
        } else {
          block.style.marginBottom = `${valueInPt}pt`;
        }
        syncContentFromPages(true);
      }
    },

    insertColumnBreak: (options?: {
      style?: 'dotted' | 'solid' | 'dashed' | 'clean';
      spacing?: 'compact' | 'normal' | 'generous';
      label?: string;
    }) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      // If document is currently single column, auto-enable 2 columns so column break is immediately functional
      const store = useDocumentStore.getState();
      if (!store.metadata.columns || store.metadata.columns < 2) {
        store.setColumns(2);
      }

      const style = options?.style || 'dotted';
      const spacing = options?.spacing || 'normal';
      const customLabel = options?.label || (style === 'solid' ? '———— Column Break ————' : '···· Column Break ····');

      let marginY = '8px';
      if (spacing === 'compact') marginY = '4px';
      else if (spacing === 'generous') marginY = '16px';

      const breakDiv = document.createElement('div');
      breakDiv.className = 'docx-column-break my-2 flex items-center gap-2 select-none py-1';
      breakDiv.contentEditable = 'false';
      breakDiv.setAttribute('data-column-break', 'true');
      breakDiv.style.cssText = `break-after: column; -webkit-column-break-after: always; page-break-after: column; display: block; width: 100%; margin: ${marginY} 0;`;

      if (style === 'clean') {
        breakDiv.innerHTML = '<div style="height: 1px; opacity: 0;"></div>';
      } else {
        const borderClass =
          style === 'solid'
            ? 'border-t-2 border-solid border-blue-400'
            : style === 'dashed'
            ? 'border-t-2 border-dashed border-blue-400'
            : 'border-t border-dotted border-blue-400';

        breakDiv.innerHTML = `<div class="flex-1 ${borderClass}"></div><span class="text-[9px] font-mono font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200 shadow-2xs">${customLabel}</span><div class="flex-1 ${borderClass}"></div>`;
      }

      const pNext = document.createElement('p');
      pNext.style.cssText = 'break-before: column; -webkit-column-break-before: always; margin-top: 0;';
      pNext.innerHTML = '<br/>';

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(breakDiv);
        breakDiv.parentNode?.insertBefore(pNext, breakDiv.nextSibling);

        const newRange = document.createRange();
        newRange.setStart(pNext, 0);
        newRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(newRange);
        lastSavedRangeRef.current = newRange.cloneRange();
      } else {
        editor.appendChild(breakDiv);
        editor.appendChild(pNext);
      }

      syncContentFromPages(true);
    },

    rotateElement: (deg: number, flip?: 'x' | 'y') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      let target: HTMLElement | null = null;
      if (sel && sel.anchorNode) {
        const node = sel.anchorNode;
        target = node instanceof HTMLElement ? node : node.parentElement;
        while (target && target !== editor && !['IMG', 'TABLE', 'DIV', 'SPAN', 'P'].includes(target.tagName)) {
          target = target.parentElement;
        }
      }
      if (!target || target === editor) {
        target = editor.querySelector('img:hover, table:hover, .docx-wordart:hover') as HTMLElement | null;
      }
      if (target) {
        if (flip === 'x') {
          target.style.transform = target.style.transform.includes('scaleX(-1)') ? '' : 'scaleX(-1)';
        } else if (flip === 'y') {
          target.style.transform = target.style.transform.includes('scaleY(-1)') ? '' : 'scaleY(-1)';
        } else if (deg === 0) {
          target.style.transform = '';
        } else {
          const curDegMatch = target.style.transform.match(/rotate\((-?\d+)deg\)/);
          const curDeg = curDegMatch ? parseInt(curDegMatch[1], 10) : 0;
          target.style.transform = `rotate(${curDeg + deg}deg)`;
          target.style.display = 'inline-block';
        }
        syncContentFromPages(true);
      }
    },

    alignElement: (align: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const block = getEnclosingBlock(sel);
      if (block) {
        if (align === 'left' || align === 'center' || align === 'right' || align === 'justify') {
          block.style.textAlign = align;
        }
        syncContentFromPages(true);
      }
    },

    wrapTextElement: (mode: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      let target = sel?.anchorNode instanceof HTMLElement ? sel.anchorNode : sel?.anchorNode?.parentElement;
      const img = target?.querySelector('img') || (target?.tagName === 'IMG' ? target : null);
      if (img) {
        if (mode === 'inline') {
          img.style.float = 'none';
          img.style.display = 'inline-block';
          img.style.margin = '4px';
        } else if (mode === 'square' || mode === 'left') {
          img.style.float = 'left';
          img.style.margin = '8px 16px 8px 0';
          img.style.display = 'block';
        } else if (mode === 'tight' || mode === 'right') {
          img.style.float = 'right';
          img.style.margin = '8px 0 8px 16px';
          img.style.display = 'block';
        } else if (mode === 'top_bottom') {
          img.style.float = 'none';
          img.style.display = 'block';
          img.style.margin = '16px auto';
          img.style.clear = 'both';
        } else if (mode === 'behind') {
          img.style.position = 'relative';
          img.style.zIndex = '0';
          img.style.opacity = '0.75';
        } else if (mode === 'in_front') {
          img.style.position = 'relative';
          img.style.zIndex = '10';
          img.style.opacity = '1';
        }
        syncContentFromPages(true);
      }
    },

    positionElement: (pos: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      let target = sel?.anchorNode instanceof HTMLElement ? sel.anchorNode : sel?.anchorNode?.parentElement;
      const img = target?.querySelector('img') || (target?.tagName === 'IMG' ? target : null);
      if (img) {
        if (pos.includes('left')) {
          img.style.float = 'left';
          img.style.margin = '8px 16px 8px 0';
        } else if (pos.includes('right')) {
          img.style.float = 'right';
          img.style.margin = '8px 0 8px 16px';
        } else if (pos.includes('center')) {
          img.style.float = 'none';
          img.style.display = 'block';
          img.style.margin = '12px auto';
        }
        syncContentFromPages(true);
      }
    },

    bringForwardElement: (sendToFront = false) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const target = getEnclosingBlock(sel) || (sel?.anchorNode instanceof HTMLElement ? sel.anchorNode : null);
      if (target) {
        const curZ = parseInt(target.style.zIndex || '1', 10);
        target.style.position = 'relative';
        target.style.zIndex = String(sendToFront ? curZ + 10 : curZ + 1);
        syncContentFromPages(true);
      }
    },

    sendBackwardElement: (sendToBack = false) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const target = getEnclosingBlock(sel) || (sel?.anchorNode instanceof HTMLElement ? sel.anchorNode : null);
      if (target) {
        const curZ = parseInt(target.style.zIndex || '1', 10);
        target.style.position = 'relative';
        target.style.zIndex = String(sendToBack ? Math.max(0, curZ - 10) : Math.max(0, curZ - 1));
        syncContentFromPages(true);
      }
    },

    groupElements: (ungroup = false) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (!ungroup) {
        const wrapper = document.createElement('div');
        wrapper.className = 'docx-group border border-dashed border-slate-300 p-2 my-2 rounded';
        wrapper.appendChild(range.extractContents());
        range.insertNode(wrapper);
      } else {
        const groupEl = (sel.anchorNode instanceof HTMLElement ? sel.anchorNode : sel.anchorNode?.parentElement)?.closest('.docx-group');
        if (groupEl && groupEl.parentElement) {
          while (groupEl.firstChild) {
            groupEl.parentElement.insertBefore(groupEl.firstChild, groupEl);
          }
          groupEl.remove();
        }
      }
      syncContentFromPages(true);
    },

    // SmartArt, Chart & Icons
    insertSmartArt: (layout = 'basic_list', theme = 'colorful') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();
      const store = useDocumentStore.getState();
      const items =
        store.smartArtItems && store.smartArtItems.length > 0
          ? store.smartArtItems
          : DEFAULT_SMARTART_ITEMS;
      const smartArtHtml =
        generateSmartArtHtml(layout as any, theme, items, 540, 240) + '<p><br/></p>';
      document.execCommand('insertHTML', false, smartArtHtml);
      syncContentFromPages(true);
      store.setIsSmartArtActive(true);
      store.setIsChartActive(false);
      store.setSmartArtLayout(layout as any);
      store.setSmartArtColorTheme(theme);
      store.setActiveTab('smartart_design');

      setTimeout(() => {
        const newlyInserted = editor.querySelector(
          '.docx-smartart-container:last-of-type'
        ) as HTMLElement | null;
        if (newlyInserted) {
          activeSmartArtRef.current = newlyInserted;
          adjustSmartArtTextSizes(newlyInserted);
          updateSmartArtOverlay();
        }
      }, 50);
    },

    insertChart: (type = 'column') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();
      const store = useDocumentStore.getState();
      const chartHtml =
        generateChartHtml(
          type as any,
          store.chartTitle,
          store.chartShowLegend,
          store.chartLegendPosition,
          store.chartShowDataLabels,
          store.chartWidthPt,
          store.chartHeightPt,
          store.chartData
        ) + '<p><br/></p>';
      document.execCommand('insertHTML', false, chartHtml);
      syncContentFromPages(true);
      store.setIsChartActive(true);
      store.setIsSmartArtActive(false);
      store.setChartType(type as any);
      store.setActiveTab('chart_design');
    },

    insertIcon: (svgHtml: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();
      document.execCommand('insertHTML', false, svgHtml);
      syncContentFromPages(true);
    },

    updateActiveSmartArt: (layout?: string, theme?: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      const store = useDocumentStore.getState();
      const chosenLayout = (layout || store.smartArtLayout || 'basic_list') as any;
      const chosenTheme = theme || store.smartArtColorTheme || 'colorful';
      store.setSmartArtLayout(chosenLayout);
      store.setSmartArtColorTheme(chosenTheme);

      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);

      if (target) {
        const curWidth = target.offsetWidth || 540;
        const curHeight = target.offsetHeight || 240;
        const items =
          store.smartArtItems && store.smartArtItems.length > 0
            ? store.smartArtItems
            : DEFAULT_SMARTART_ITEMS;

        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml(chosenLayout, chosenTheme, items, curWidth, curHeight);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    updateSmartArtItems: (items: SmartArtItem[]) => {
      const editor = getActiveEditor();
      if (!editor) return;
      const store = useDocumentStore.getState();
      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);

      if (target) {
        const chosenLayout = (target.getAttribute('data-layout') ||
          store.smartArtLayout ||
          'basic_list') as any;
        const chosenTheme =
          target.getAttribute('data-theme') || store.smartArtColorTheme || 'colorful';
        const curWidth = target.offsetWidth || 540;
        const curHeight = target.offsetHeight || 240;

        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml(chosenLayout, chosenTheme, items, curWidth, curHeight);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    updateActiveChart: (
      type?: string,
      title?: string,
      showLegend?: boolean,
      legendPos?: string,
      showDataLabels?: boolean,
      widthPt?: number,
      heightPt?: number,
      data?: any
    ) => {
      const editor = getActiveEditor();
      if (!editor) return;
      const store = useDocumentStore.getState();
      const newType = (type || store.chartType || 'column') as any;
      const newTitle = title !== undefined ? title : store.chartTitle;
      const newShowLegend = showLegend !== undefined ? showLegend : store.chartShowLegend;
      const newLegendPos = (legendPos || store.chartLegendPosition || 'right') as any;
      const newShowDataLabels = showDataLabels !== undefined ? showDataLabels : store.chartShowDataLabels;
      const newWidthPt = widthPt || store.chartWidthPt || 425.2;
      const newHeightPt = heightPt || store.chartHeightPt || 212.6;
      const newData = data || store.chartData;

      if (type) store.setChartType(newType);
      if (title !== undefined) store.setChartTitle(newTitle);
      if (showLegend !== undefined) store.setChartShowLegend(newShowLegend);
      if (legendPos) store.setChartLegendPosition(newLegendPos);
      if (showDataLabels !== undefined) store.setChartShowDataLabels(newShowDataLabels);
      if (widthPt || heightPt) store.setChartDimensions(newWidthPt, newHeightPt);
      if (data) store.setChartData(newData);

      const target =
        activeChartRef.current && activeChartRef.current.isConnected
          ? activeChartRef.current
          : (editor.querySelector('.docx-chart-container') as HTMLElement | null);

      if (target) {
        const temp = document.createElement('div');
        temp.innerHTML = generateChartHtml(
          newType,
          newTitle,
          newShowLegend,
          newLegendPos,
          newShowDataLabels,
          newWidthPt,
          newHeightPt,
          newData
        );
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeChartRef.current = newEl;
          syncContentFromPages(true);
        }
      }
    },

    addSmartArtShape: () => {
      const store = useDocumentStore.getState();
      const newItems: SmartArtItem[] = [
        ...store.smartArtItems,
        {
          id: `sa-item-${Date.now()}`,
          text: `Item ${store.smartArtItems.length + 1}`,
          level: 0,
        },
      ];
      store.setSmartArtItems(newItems);

      const editor = getActiveEditor();
      if (!editor) return;
      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);
      if (target) {
        const layout = (target.getAttribute('data-layout') || store.smartArtLayout || 'basic_list') as any;
        const theme = target.getAttribute('data-theme') || store.smartArtColorTheme || 'colorful';
        const curW = target.offsetWidth || 540;
        const curH = target.offsetHeight || 240;

        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml(layout, theme, newItems, curW, curH);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    resetSmartArt: () => {
      const store = useDocumentStore.getState();
      store.setSmartArtLayout('basic_list');
      store.setSmartArtColorTheme('colorful');
      store.setSmartArtItems(DEFAULT_SMARTART_ITEMS);
      const editor = getActiveEditor();
      if (!editor) return;
      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);
      if (target && target.parentNode) {
        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml('basic_list', 'colorful', DEFAULT_SMARTART_ITEMS, 540, 240);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },
  }));

  // Handle Input Changes on specific page editor
  const handlePageInput = (pageIndex: number) => {
    const editor = pageEditorRefs.current[pageIndex];
    if (!editor || isUpdatingFromStoreRef.current) return;

    const html = editor.innerHTML;
    setPages((prev) => {
      const next = [...prev];
      next[pageIndex] = html;
      return next;
    });

    const pageHtmls = pages.map((p, idx) => (idx === pageIndex ? html : p));
    const joined = pageHtmls.join(CANONICAL_PAGE_BREAK);
    isUpdatingFromStoreRef.current = true;
    setContent(joined, false);
    isUpdatingFromStoreRef.current = false;

    saveCurrentSelection();
    checkAndPaginateOverflow(pageIndex);

    // Debounced history recording: 400ms pause commits an undo snapshot (capped at 25 steps)
    if (historyDebounceTimerRef.current) {
      clearTimeout(historyDebounceTimerRef.current);
    }
    historyDebounceTimerRef.current = setTimeout(() => {
      const curJoined = pageEditorRefs.current.map((el) => el?.innerHTML || '<p><br/></p>').join(CANONICAL_PAGE_BREAK);
      setContent(curJoined, true);
    }, 400);
  };

  const handlePageBlur = (pageIndex: number) => {
    if (historyDebounceTimerRef.current) {
      clearTimeout(historyDebounceTimerRef.current);
    }
    const editor = pageEditorRefs.current[pageIndex];
    if (editor) {
      syncContentFromPages(true);
    }
  };

  // Misspelled word click handler
  const handleEditorClick = (e: React.MouseEvent) => {
    // Contextual SmartArt and Chart click handling
    const targetEl = e.target as HTMLElement | null;
    const smartArtContainer = targetEl?.closest('.docx-smartart-container') as HTMLElement | null;
    const chartContainer = targetEl?.closest('.docx-chart-container') as HTMLElement | null;
    const store = useDocumentStore.getState();

    if (smartArtContainer) {
      activeSmartArtRef.current = smartArtContainer;
      store.setIsSmartArtActive(true);
      store.setIsChartActive(false);
      store.setIsTableActive(false);
      const layoutAttr = smartArtContainer.getAttribute('data-layout');
      const themeAttr = smartArtContainer.getAttribute('data-theme');
      const itemsAttr = smartArtContainer.getAttribute('data-items');
      if (layoutAttr) store.setSmartArtLayout(layoutAttr as any);
      if (themeAttr) store.setSmartArtColorTheme(themeAttr);
      if (itemsAttr) {
        try {
          const parsed = JSON.parse(decodeURIComponent(itemsAttr));
          if (Array.isArray(parsed) && parsed.length > 0) {
            store.setSmartArtItems(parsed);
          }
        } catch (err) {}
      }
      store.setActiveTab('smartart_design');
      updateSmartArtOverlay();
    } else {
      if (activeSmartArtRef.current) {
        activeSmartArtRef.current = null;
        store.setIsSmartArtActive(false);
        setSmartArtOverlay(null);
      }
    }

    if (chartContainer) {
      activeChartRef.current = chartContainer;
      store.setIsChartActive(true);
      store.setIsSmartArtActive(false);
      store.setIsTableActive(false);
      const cType = chartContainer.getAttribute('data-chart-type');
      if (cType) store.setChartType(cType as any);
      store.setActiveTab('chart_design');
    } else if (!smartArtContainer) {
      if (activeChartRef.current) {
        activeChartRef.current = null;
        store.setIsChartActive(false);
      }
    }

    const iconContainer = targetEl?.closest('.docx-inline-icon') as HTMLElement | null;
    if (iconContainer) {
      const sel = window.getSelection();
      const r = document.createRange();
      r.selectNode(iconContainer);
      sel?.removeAllRanges();
      sel?.addRange(r);
      lastSavedRangeRef.current = r.cloneRange();
    }

    if (isReadMode || !isSpellCheckEnabled || misspelledWords.length === 0) {
      if (spellPopover.isOpen) setSpellPopover((p) => ({ ...p, isOpen: false }));
      return;
    }

    const sel = window.getSelection();
    if (sel && sel.anchorNode) {
      const nodeText = sel.anchorNode.nodeValue || '';
      const offset = sel.anchorOffset;

      const before = nodeText.slice(0, offset);
      const after = nodeText.slice(offset);
      const matchBefore = before.match(/[a-zA-Z0-9']+$/);
      const matchAfter = after.match(/^[a-zA-Z0-9']+/);
      const clickedWord = (matchBefore ? matchBefore[0] : '') + (matchAfter ? matchAfter[0] : '');

      const isMisspelled = misspelledWords.some(
        (m) => m.word.toLowerCase() === clickedWord.toLowerCase()
      );

      if (isMisspelled && clickedWord) {
        setSpellPopover({
          isOpen: true,
          x: 0,
          y: 0,
          word: clickedWord,
          suggestions: getSuggestions(clickedWord),
        });
        return;
      }
    }

    if (spellPopover.isOpen) {
      setSpellPopover((p) => ({ ...p, isOpen: false }));
    }
    updateFormattingFromSelection();
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    if (isReadMode || !isSpellCheckEnabled) return;
    const sel = window.getSelection();
    if (sel && sel.anchorNode) {
      const nodeText = sel.anchorNode.nodeValue || '';
      const offset = sel.anchorOffset;
      const before = nodeText.slice(0, offset);
      const after = nodeText.slice(offset);
      const matchBefore = before.match(/[a-zA-Z0-9']+$/);
      const matchAfter = after.match(/^[a-zA-Z0-9']+/);
      const clickedWord = (matchBefore ? matchBefore[0] : '') + (matchAfter ? matchAfter[0] : '');

      const isMisspelled = misspelledWords.some(
        (m) => m.word.toLowerCase() === clickedWord.toLowerCase()
      );

      if (isMisspelled && clickedWord) {
        e.preventDefault();
        setSpellPopover({
          isOpen: true,
          x: 0,
          y: 0,
          word: clickedWord,
          suggestions: getSuggestions(clickedWord),
        });
      }
    }
  };

  const handleMouseUp = () => {
    updateFormattingFromSelection();
    const editor = getActiveEditor();
    if (isFormatPainterActive && copiedStyle && editor) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        const selectedText = selection.toString();
        if (selectedText) {
          let styleStr = '';
          if (copiedStyle.fontFamily) styleStr += `font-family: ${copiedStyle.fontFamily}; `;
          if (copiedStyle.fontSize) styleStr += `font-size: ${copiedStyle.fontSize}; `;
          if (copiedStyle.fontWeight) styleStr += `font-weight: ${copiedStyle.fontWeight}; `;
          if (copiedStyle.fontStyle) styleStr += `font-style: ${copiedStyle.fontStyle}; `;
          if (copiedStyle.color) styleStr += `color: ${copiedStyle.color}; `;
          if (copiedStyle.backgroundColor && copiedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)') {
            styleStr += `background-color: ${copiedStyle.backgroundColor}; `;
          }
          if (copiedStyle.textDecoration) styleStr += `text-decoration: ${copiedStyle.textDecoration}; `;

          const spanHtml = `<span style="${styleStr}">${selectedText}</span>`;
          document.execCommand('insertHTML', false, spanHtml);
          syncContentFromPages(true);
        }
      }
      setFormatPainter(false, null);
    }
  };

  // Keyboard shortcuts and empty-page backspace handling
  const handleKeyDown = (e: React.KeyboardEvent, pageIndex: number) => {
    if (e.key === 'F1' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      useDocumentStore.getState().toggleRibbonCollapsed();
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        saveDocumentLocally();
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        undo();
      } else if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        redo();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        window.print();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFindReplaceOpen(true);
      }
    }

    // Tab key handling: functional tab stop alignment on scale, table navigation, never jumping away from text
    if (e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();

      const sel = window.getSelection();
      const table = isSelectionInsideTable(sel);

      // 1. If inside a table, navigate cells like Word
      if (table) {
        let cell: HTMLTableCellElement | null = null;
        let node = sel?.anchorNode;
        while (node && node !== table) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }

        if (cell) {
          const allCells = Array.from(table.querySelectorAll('th, td')) as HTMLTableCellElement[];
          const curIndex = allCells.indexOf(cell);

          if (e.shiftKey) {
            // Move to previous cell
            if (curIndex > 0) {
              const prevCell = allCells[curIndex - 1];
              prevCell.focus();
              const r = document.createRange();
              r.selectNodeContents(prevCell);
              r.collapse(false);
              sel?.removeAllRanges();
              sel?.addRange(r);
            }
          } else {
            // Move to next cell or append row if at end
            if (curIndex < allCells.length - 1) {
              const nextCell = allCells[curIndex + 1];
              nextCell.focus();
              const r = document.createRange();
              r.selectNodeContents(nextCell);
              r.collapse(false);
              sel?.removeAllRanges();
              sel?.addRange(r);
            } else {
              // Word auto-creates new row at end of table
              const colsCount = table.rows[0]?.cells.length || 1;
              const newRow = table.insertRow();
              for (let i = 0; i < colsCount; i++) {
                const newCell = newRow.insertCell();
                newCell.innerHTML = '<br/>';
                newCell.style.padding = '8px 12px';
                newCell.style.border = '1px solid #CBD5E1';
              }
              const firstCell = newRow.cells[0];
              firstCell.focus();
              const r = document.createRange();
              r.selectNodeContents(firstCell);
              r.collapse(true);
              sel?.removeAllRanges();
              sel?.addRange(r);
              syncContentFromPages(true);
            }
          }
          return;
        }
      }

      // 2. Regular Text: Real functional Tab stop aligned to ruler scale
      const editor = pageEditorRefs.current[pageIndex];
      if (!editor || !sel || sel.rangeCount === 0) return;

      if (e.shiftKey) {
        // Shift+Tab: Outdent or remove leading tab stop
        document.execCommand('outdent', false);
        syncContentFromPages(true);
        return;
      }

      // Normal Tab: Calculate exact distance to next ruler tab stop
      const range = sel.getRangeAt(0);
      const editorRect = editor.getBoundingClientRect();
      const scale = metadata.zoom / 100;

      // Locate cursor horizontal position relative to left margin
      let cursorX = editorRect.left;
      const rects = range.getClientRects();
      if (rects.length > 0 && rects[0].left > 0) {
        cursorX = rects[0].left;
      } else {
        const probe = document.createElement('span');
        probe.textContent = '\uFEFF';
        range.insertNode(probe);
        const probeRect = probe.getBoundingClientRect();
        if (probeRect.left > 0) {
          cursorX = probeRect.left;
        }
        probe.remove();
        range.collapse(true);
      }

      const offsetPx = Math.max(0, (cursorX - editorRect.left) / scale);
      const currentInches = offsetPx / 96;

      // Get tab stops from document store
      const store = useDocumentStore.getState();
      const customStopsAhead = (store.tabStops || [])
        .map((t) => t.positionInches)
        .filter((p) => p > currentInches + 0.04)
        .sort((a, b) => a - b);

      let targetInches: number;
      if (customStopsAhead.length > 0) {
        targetInches = customStopsAhead[0];
      } else {
        // Fall back to default 0.5" tab stop intervals
        targetInches = Math.floor((currentInches + 0.04) / 0.5 + 1) * 0.5;
      }

      const tabWidthInches = Math.max(0.12, targetInches - currentInches);

      const tabSpan = document.createElement('span');
      tabSpan.className = 'docx-tab';
      tabSpan.contentEditable = 'false';
      tabSpan.setAttribute('data-tab', 'true');
      tabSpan.setAttribute('data-target-pos', targetInches.toFixed(2));
      tabSpan.style.cssText = `display: inline-block; width: ${tabWidthInches.toFixed(3)}in; min-width: ${tabWidthInches.toFixed(3)}in; white-space: pre; user-select: none; cursor: text;`;
      tabSpan.innerHTML = '&nbsp;';

      range.deleteContents();
      range.insertNode(tabSpan);

      const nextRange = document.createRange();
      nextRange.setStartAfter(tabSpan);
      nextRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nextRange);
      lastSavedRangeRef.current = nextRange.cloneRange();

      syncContentFromPages(true);
      updateFormattingFromSelection();
      return;
    }

    // Backspace / Delete: Check if deleting an icon, tab stop, or column break
    if (e.key === 'Backspace' || e.key === 'Delete') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);

        // Case 1: Non-collapsed selection containing or touching docx-inline-icon, docx-tab, or column-break
        if (!range.collapsed) {
          const fragment = range.cloneContents();
          if (fragment.querySelector('.docx-inline-icon, .docx-tab, .docx-column-break')) {
            e.preventDefault();
            range.deleteContents();
            syncContentFromPages(true);
            return;
          }
        }

        // Case 2: Backspace with collapsed cursor immediately after an icon or tab
        if (e.key === 'Backspace' && range.collapsed) {
          let nodeToDelete: HTMLElement | null = null;

          if (range.startOffset === 0) {
            const container = range.startContainer;
            if (
              container.previousSibling instanceof HTMLElement &&
              (container.previousSibling.classList.contains('docx-inline-icon') ||
                container.previousSibling.classList.contains('docx-tab') ||
                container.previousSibling.classList.contains('docx-column-break'))
            ) {
              nodeToDelete = container.previousSibling;
            } else if (
              container.parentElement?.previousElementSibling instanceof HTMLElement &&
              (container.parentElement.previousElementSibling.classList.contains('docx-inline-icon') ||
                container.parentElement.previousElementSibling.classList.contains('docx-tab'))
            ) {
              nodeToDelete = container.parentElement.previousElementSibling;
            }
          } else if (range.startContainer.nodeType === Node.ELEMENT_NODE) {
            const child = (range.startContainer as Element).childNodes[range.startOffset - 1];
            if (
              child instanceof HTMLElement &&
              (child.classList.contains('docx-inline-icon') ||
                child.classList.contains('docx-tab') ||
                child.classList.contains('docx-column-break'))
            ) {
              nodeToDelete = child;
            }
          } else if (range.startContainer.nodeType === Node.TEXT_NODE) {
            const text = range.startContainer.nodeValue || '';
            const beforeText = text.slice(0, range.startOffset);
            if (/^[\s\u00A0]*$/.test(beforeText)) {
              const prev = range.startContainer.previousSibling;
              if (
                prev instanceof HTMLElement &&
                (prev.classList.contains('docx-inline-icon') ||
                  prev.classList.contains('docx-tab') ||
                  prev.classList.contains('docx-column-break'))
              ) {
                nodeToDelete = prev;
                range.startContainer.nodeValue = text.slice(range.startOffset);
              }
            }
          }

          if (!nodeToDelete) {
            const anchor = sel.anchorNode;
            const parentIcon = (anchor instanceof HTMLElement ? anchor : anchor?.parentElement)?.closest(
              '.docx-inline-icon, .docx-tab'
            ) as HTMLElement | null;
            if (parentIcon) {
              nodeToDelete = parentIcon;
            }
          }

          if (nodeToDelete) {
            e.preventDefault();
            nodeToDelete.remove();
            syncContentFromPages(true);
            return;
          }
        }

        // Case 3: Delete key with collapsed cursor immediately before an icon or tab
        if (e.key === 'Delete' && range.collapsed) {
          let nodeToDelete: HTMLElement | null = null;
          if (range.startContainer.nodeType === Node.ELEMENT_NODE) {
            const child = (range.startContainer as Element).childNodes[range.startOffset];
            if (
              child instanceof HTMLElement &&
              (child.classList.contains('docx-inline-icon') ||
                child.classList.contains('docx-tab') ||
                child.classList.contains('docx-column-break'))
            ) {
              nodeToDelete = child;
            }
          } else if (range.startContainer.nodeType === Node.TEXT_NODE) {
            const text = range.startContainer.nodeValue || '';
            const afterText = text.slice(range.startOffset);
            if (/^[\s\u00A0]*$/.test(afterText)) {
              const next = range.startContainer.nextSibling;
              if (
                next instanceof HTMLElement &&
                (next.classList.contains('docx-inline-icon') ||
                  next.classList.contains('docx-tab') ||
                  next.classList.contains('docx-column-break'))
              ) {
                nodeToDelete = next;
              }
            }
          }
          if (nodeToDelete) {
            e.preventDefault();
            nodeToDelete.remove();
            syncContentFromPages(true);
            return;
          }
        }
      }
    }

    // Backspacing on an empty page deletes the page sheet and focuses the previous page
    if (e.key === 'Backspace' && pageIndex > 0) {
      const editor = pageEditorRefs.current[pageIndex];
      const text = editor ? editor.innerText.replace(/[\s\u00A0\u200B\n\r]/g, '') : '';
      const hasMedia = editor
        ? Boolean(
            editor.querySelector(
              'img, table, svg, iframe, .docx-smartart-container, .docx-chart-container, .docx-inline-icon'
            )
          )
        : false;
      const isBlankPage = text.length === 0 && !hasMedia;

      let isAtStart = false;
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && sel.isCollapsed && editor) {
        const range = sel.getRangeAt(0);
        if (range.startOffset === 0) {
          let node: Node | null = range.startContainer;
          while (node && node !== editor && !node.previousSibling) {
            node = node.parentNode;
          }
          if (node === editor || (node && !node.previousSibling)) {
            isAtStart = true;
          }
        }
      }

      if (isBlankPage || isAtStart) {
        e.preventDefault();
        e.stopPropagation();

        const prevIdx = pageIndex - 1;
        const carryHtml = !isBlankPage && editor ? editor.innerHTML : '';

        // Remove page from state
        const updatedPages = pages.filter((_, idx) => idx !== pageIndex);
        const finalPages = updatedPages.length > 0 ? updatedPages : ['<p><br/></p>'];

        pageEditorRefs.current.splice(pageIndex, 1);
        setPages(finalPages);
        setTotalPages(finalPages.length);
        activePageIndexRef.current = prevIdx;
        setCurrentPage(prevIdx + 1);

        // Immediately update store content so old page cannot revive
        const joined = finalPages.join(CANONICAL_PAGE_BREAK);
        isUpdatingFromStoreRef.current = true;
        setContent(joined, true);
        isUpdatingFromStoreRef.current = false;

        setTimeout(() => {
          const targetPrev = pageEditorRefs.current[prevIdx];
          if (targetPrev) {
            if (carryHtml) {
              targetPrev.innerHTML += carryHtml;
              const newJoined = finalPages
                .map((p, idx) => (idx === prevIdx ? targetPrev.innerHTML : p))
                .join(CANONICAL_PAGE_BREAK);
              setContent(newJoined, true);
            }
            targetPrev.focus();
            const r = document.createRange();
            r.selectNodeContents(targetPrev);
            r.collapse(false);
            const s = window.getSelection();
            s?.removeAllRanges();
            s?.addRange(r);
          }
        }, 30);
        return;
      }
    }
  };

  const totalPagesCount = pages.length;

  // Web Layout View Mode Render: Continuous responsive document view without paper breaks
  if (viewMode === 'web') {
    const viewportMaxWidth =
      webViewport === 'tablet'
        ? 'max-w-3xl'
        : webViewport === 'mobile'
        ? 'max-w-md'
        : webViewport === 'fluid'
        ? 'w-full max-w-full'
        : 'max-w-5xl';

    return (
      <div
        className={`flex-1 overflow-auto flex flex-col items-center transition-colors relative ${
          isDarkCanvas ? 'bg-[#1E1E1E]' : 'bg-[#EAE8E5]'
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            webEditorRef.current?.focus();
          }
        }}
      >
        {/* Sticky Web Layout Toolbar in White Mode */}
        <div className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-700 shadow-2xs select-none">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-blue-50 text-[#185ABD] flex items-center justify-center">
              <Globe className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-slate-800">Web Layout View</span>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              (Continuous responsive editing, no page breaks)
            </span>
          </div>

          {/* Viewport Width Selector */}
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setWebViewport('desktop')}
              className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
                webViewport === 'desktop'
                  ? 'bg-white text-[#185ABD] shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Desktop Viewport (~960px)"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Desktop</span>
            </button>
            <button
              onClick={() => setWebViewport('tablet')}
              className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
                webViewport === 'tablet'
                  ? 'bg-white text-[#185ABD] shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Tablet Viewport (~740px)"
            >
              <Tablet className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tablet</span>
            </button>
            <button
              onClick={() => setWebViewport('mobile')}
              className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
                webViewport === 'mobile'
                  ? 'bg-white text-[#185ABD] shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Mobile Viewport (~390px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Mobile</span>
            </button>
            <button
              onClick={() => setWebViewport('fluid')}
              className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
                webViewport === 'fluid'
                  ? 'bg-white text-[#185ABD] shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Fluid Full-Width (100%)"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Fluid</span>
            </button>
          </div>

          {/* Quick Return to Print View */}
          <button
            onClick={() => setViewMode('print')}
            className="flex items-center gap-1.5 px-2.5 py-1 text-slate-700 hover:text-[#185ABD] hover:bg-slate-100 rounded-md transition font-medium cursor-pointer border border-slate-200 shadow-2xs"
            title="Switch back to standard Print Layout"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>Print Layout</span>
          </button>
        </div>

        {/* Continuous Web Page Area */}
        <div className={`w-full flex-1 flex justify-center p-6 sm:p-10 ${viewportMaxWidth} transition-all duration-200`}>
          <div
            className={`w-full bg-white rounded-xl shadow-md border border-slate-200/80 p-8 sm:p-12 min-h-[85vh] relative text-slate-800 ${
              isDarkCanvas ? 'bg-[#252526] text-zinc-100 border-zinc-700' : 'bg-white text-slate-800'
            }`}
          >
            <div
              ref={(el) => {
                webEditorRef.current = el;
                if (el && !el.hasAttribute('data-initialized')) {
                  el.innerHTML = content.replace(PAGE_BREAK_REGEX, '');
                  el.setAttribute('data-initialized', 'true');
                }
              }}
              contentEditable={!isReadMode}
              suppressContentEditableWarning
              onInput={handleWebInput}
              onClick={handleEditorClick}
              onContextMenu={handleContextMenu}
              onKeyUp={updateFormattingFromSelection}
              onMouseUp={handleMouseUp}
              onKeyDown={(e) => handleKeyDown(e, 0)}
              className="document-editor-content outline-none text-[11pt] leading-relaxed selection:bg-[#B4D5FE] min-h-[600px]"
              style={{
                fontFamily: 'Aptos, Calibri, Arial, sans-serif',
              }}
            />

            {/* SmartArt overlay in Web layout */}
            {smartArtOverlay && (
              <div
                className="absolute border-2 border-dashed border-[#185ABD] rounded-md pointer-events-none z-30 transition-none"
                style={{
                  top: `${smartArtOverlay.top}px`,
                  left: `${smartArtOverlay.left}px`,
                  width: `${smartArtOverlay.width}px`,
                  height: `${smartArtOverlay.height}px`,
                }}
              >
                {/* Floating Quick Action Toolbar in Crisp White Mode */}
                <div
                  className="absolute -top-10 left-0 flex items-center gap-1.5 bg-white text-slate-700 px-2.5 py-1 rounded-md shadow-lg pointer-events-auto select-none text-[11px] border border-slate-200/90 whitespace-nowrap z-40"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-medium">
                    {Math.round(smartArtOverlay.width)} × {Math.round(smartArtOverlay.height)} px
                  </span>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={() => useDocumentStore.getState().toggleSmartArtTextPane()}
                    className="flex items-center gap-1.5 text-slate-700 hover:text-[#185ABD] hover:bg-blue-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                    title="Toggle Text Pane"
                  >
                    <ListTree className="w-3.5 h-3.5 text-[#185ABD]" />
                    <span>Text Pane</span>
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={() => useDocumentStore.getState().setSmartArtGalleryOpen(true)}
                    className="flex items-center gap-1.5 text-slate-700 hover:text-[#185ABD] hover:bg-blue-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                    title="Change SmartArt Layout"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
                    <span>Layouts</span>
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={() => {
                      if (activeSmartArtRef.current?.parentNode) {
                        activeSmartArtRef.current.parentNode.removeChild(activeSmartArtRef.current);
                        activeSmartArtRef.current = null;
                        useDocumentStore.getState().setIsSmartArtActive(false);
                        setSmartArtOverlay(null);
                        handleWebInput();
                      }
                    }}
                    className="flex items-center gap-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                    title="Delete SmartArt"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* 8 Interactive Resize Handles */}
                {[
                  { id: 'nw', cursor: 'nwse-resize', style: { top: -5, left: -5 } },
                  { id: 'n', cursor: 'ns-resize', style: { top: -5, left: '50%', transform: 'translateX(-50%)' } },
                  { id: 'ne', cursor: 'nesw-resize', style: { top: -5, right: -5 } },
                  { id: 'e', cursor: 'ew-resize', style: { top: '50%', right: -5, transform: 'translateY(-50%)' } },
                  { id: 'se', cursor: 'nwse-resize', style: { bottom: -5, right: -5 } },
                  { id: 's', cursor: 'ns-resize', style: { bottom: -5, left: '50%', transform: 'translateX(-50%)' } },
                  { id: 'sw', cursor: 'nesw-resize', style: { bottom: -5, left: -5 } },
                  { id: 'w', cursor: 'ew-resize', style: { top: '50%', left: -5, transform: 'translateY(-50%)' } },
                ].map((h) => (
                  <div
                    key={h.id}
                    onMouseDown={(e) => handleSmartArtResizeStart(e, h.id)}
                    style={{ ...h.style, cursor: h.cursor }}
                    className="absolute w-2.5 h-2.5 bg-white border-2 border-[#185ABD] rounded-xs shadow-xs hover:bg-[#185ABD] hover:scale-125 transition-transform pointer-events-auto"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 overflow-auto flex flex-col items-center p-8 transition-colors relative ${
        isDarkCanvas ? 'bg-[#201F1E]' : 'bg-[#EAE8E5]'
      } ${isFormatPainterActive ? 'format-painter-active' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const ed = getActiveEditor();
          ed?.focus();
        }
      }}
    >
      {/* Zoom transform spacer for all multi-page sheets */}
      <div
        style={{
          width: `${Math.max(scaledWidth, pageWidthPx * 0.8)}px`,
          minHeight: `${(scaledHeight + 36) * totalPagesCount + 60}px`,
          position: 'relative',
        }}
        className="flex justify-center"
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            position: 'absolute',
            top: 0,
          }}
          className="document-page-container transition-transform duration-75 ease-out flex flex-col items-center"
        >
          {/* Render each discrete paper sheet */}
          {pages.map((pageHtml, pageIndex) => {
            const pageNum = pageIndex + 1;
            const isPageActive = activePageIndexRef.current === pageIndex;

            return (
              <div
                key={pageIndex}
                className={`document-page bg-white border border-[#D2D0CE] relative text-slate-800 shadow-md mb-8 transition-shadow duration-150 flex flex-col ${
                  isPageActive ? 'ring-2 ring-[#185ABD]/40 shadow-lg' : 'hover:shadow-md'
                }`}
                style={{
                  width: `${pageWidthPx}px`,
                  minHeight: `${pageMinHeightPx}px`,
                  height: `${pageMinHeightPx}px`,
                  paddingTop: `${metadata.margins.top}in`,
                  paddingBottom: `${metadata.margins.bottom}in`,
                  paddingLeft: `${metadata.margins.left}in`,
                  paddingRight: `${metadata.margins.right}in`,
                  overflow: 'hidden',
                }}
                onClick={() => {
                  activePageIndexRef.current = pageIndex;
                  setCurrentPage(pageNum);
                }}
              >
              {(() => {
                const pageBorder = metadata.pageBorder;
                const hasBorder = Boolean(
                  pageBorder &&
                  pageBorder.enabled &&
                  pageBorder.style !== 'none' &&
                  (pageBorder.applyTo === 'all_pages' ||
                    (pageBorder.applyTo === 'first_page' && pageIndex === 0) ||
                    (pageBorder.applyTo === 'except_first' && pageIndex > 0))
                );

                if (!hasBorder || !pageBorder) return null;

                return (
                  <div
                    className="page-border-frame pointer-events-none absolute select-none"
                    style={{
                      top: `${pageBorder.distancePt || 18}pt`,
                      bottom: `${pageBorder.distancePt || 18}pt`,
                      left: `${pageBorder.distancePt || 18}pt`,
                      right: `${pageBorder.distancePt || 18}pt`,
                      borderTop: pageBorder.edges.top
                        ? `${pageBorder.widthPt}pt ${pageBorder.lineStyle} ${pageBorder.color}`
                        : 'none',
                      borderBottom: pageBorder.edges.bottom
                        ? `${pageBorder.widthPt}pt ${pageBorder.lineStyle} ${pageBorder.color}`
                        : 'none',
                      borderLeft: pageBorder.edges.left
                        ? `${pageBorder.widthPt}pt ${pageBorder.lineStyle} ${pageBorder.color}`
                        : 'none',
                      borderRight: pageBorder.edges.right
                        ? `${pageBorder.widthPt}pt ${pageBorder.lineStyle} ${pageBorder.color}`
                        : 'none',
                      boxShadow: pageBorder.style === 'shadow' ? '5px 5px 0px rgba(0,0,0,0.25)' : undefined,
                      borderStyle: pageBorder.style === '3d' ? 'inset' : pageBorder.lineStyle,
                      zIndex: 2,
                    }}
                  />
                );
              })()}

            {/* Header Zone (Suppressed if blank / disabled / different first page) */}
            {(() => {
              const isFirstPage = pageIndex === 0;
              const isSuppressedOnFirst = metadata.differentFirstPage && isFirstPage;
              const hasExplicitHeader = Boolean(metadata.headerText && metadata.headerText.trim().length > 0);
              const shouldRenderHeader = !isSuppressedOnFirst && (metadata.showHeader || hasExplicitHeader);

              if (!shouldRenderHeader) return null;

              const stylePreset = metadata.headerStyle || 'classic';
              let borderClass = 'border-b border-slate-200/70 pb-1';
              if (stylePreset === 'accent_bar') borderClass = 'border-b-2 border-[#185ABD] pb-1';
              else if (stylePreset === 'double_line') borderClass = 'border-b-2 border-double border-slate-300 pb-1';
              else if (stylePreset === 'banded') borderClass = 'bg-slate-100/80 px-2.5 py-1 rounded';
              else if (stylePreset === 'minimal') borderClass = 'pb-1';

              const topDistPx = metadata.headerDistanceFromTop ? metadata.headerDistanceFromTop * 96 : 16;

              return (
                <div
                  style={{ top: `${topDistPx}px` }}
                  className={`absolute left-8 right-8 flex items-center justify-between text-[11px] text-slate-400 select-none ${borderClass} no-print`}
                >
                  <span className="italic font-medium text-slate-600">
                    {metadata.headerText || metadata.title}
                  </span>
                  <span className="uppercase text-[9px] tracking-wider text-slate-400">
                    Page {pageNum} of {totalPagesCount}
                  </span>
                </div>
              );
            })()}

            {/* Main Content Area for this Page */}
            <div
              ref={(el) => {
                pageEditorRefs.current[pageIndex] = el;
                if (el && !el.hasAttribute('data-initialized')) {
                  el.innerHTML = pageHtml;
                  el.setAttribute('data-initialized', 'true');
                }
              }}
              contentEditable={!isReadMode}
              suppressContentEditableWarning
              onFocus={() => {
                activePageIndexRef.current = pageIndex;
                setCurrentPage(pageNum);
              }}
              onInput={() => handlePageInput(pageIndex)}
              onBlur={() => handlePageBlur(pageIndex)}
              onClick={(e) => {
                activePageIndexRef.current = pageIndex;
                setCurrentPage(pageNum);
                handleEditorClick(e);
              }}
              onContextMenu={handleContextMenu}
              onKeyUp={updateFormattingFromSelection}
              onMouseUp={handleMouseUp}
              onKeyDown={(e) => handleKeyDown(e, pageIndex)}
              className={`document-editor-content flex-1 outline-none text-slate-800 text-[11pt] leading-relaxed selection:bg-[#B4D5FE] ${
                isReadMode ? 'cursor-default select-text read-mode-view' : 'cursor-text'
              } ${showFormattingMarks && !isReadMode ? 'show-formatting-marks' : ''}`}
              style={{
                fontFamily: 'Aptos, Calibri, Arial, sans-serif',
                overflowY: 'hidden',
                height: '100%',
                minHeight: 0,
                columnCount: metadata.columns && metadata.columns > 1 ? metadata.columns : undefined,
                columnGap: metadata.columns && metadata.columns > 1 ? (metadata.columnGap || '0.5in') : undefined,
                columnRule: metadata.columns && metadata.columns > 1 && metadata.columnLineBetween !== false ? '1px solid #CBD5E1' : undefined,
                columnFill: metadata.columns && metadata.columns > 1 ? 'auto' : undefined,
                hyphens: metadata.hyphenation === 'automatic' ? 'auto' : undefined,
              }}
            />

            {/* Interactive Resize Handles Overlay for SmartArt */}
            {smartArtOverlay && smartArtOverlay.pageIndex === pageIndex && (
              <div
                className="absolute border-2 border-dashed border-[#185ABD] rounded-md pointer-events-none z-30 transition-none"
                style={{
                  top: `${smartArtOverlay.top}px`,
                  left: `${smartArtOverlay.left}px`,
                  width: `${smartArtOverlay.width}px`,
                  height: `${smartArtOverlay.height}px`,
                }}
              >
                {/* Floating Quick Action Toolbar in Crisp White Mode */}
                <div
                  className="absolute -top-10 left-0 flex items-center gap-1.5 bg-white text-slate-700 px-2.5 py-1 rounded-md shadow-lg pointer-events-auto select-none text-[11px] border border-slate-200/90 whitespace-nowrap z-40"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-medium">
                    {Math.round(smartArtOverlay.width)} × {Math.round(smartArtOverlay.height)} px
                  </span>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={() => useDocumentStore.getState().toggleSmartArtTextPane()}
                    className="flex items-center gap-1.5 text-slate-700 hover:text-[#185ABD] hover:bg-blue-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                    title="Toggle Text Pane"
                  >
                    <ListTree className="w-3.5 h-3.5 text-[#185ABD]" />
                    <span>Text Pane</span>
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={() => useDocumentStore.getState().setSmartArtGalleryOpen(true)}
                    className="flex items-center gap-1.5 text-slate-700 hover:text-[#185ABD] hover:bg-blue-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                    title="Change SmartArt Layout"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
                    <span>Layouts</span>
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={() => {
                      if (activeSmartArtRef.current?.parentNode) {
                        activeSmartArtRef.current.parentNode.removeChild(activeSmartArtRef.current);
                        activeSmartArtRef.current = null;
                        useDocumentStore.getState().setIsSmartArtActive(false);
                        setSmartArtOverlay(null);
                        syncContentFromPages(true);
                      }
                    }}
                    className="flex items-center gap-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                    title="Delete SmartArt"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* 8 Interactive Resize Handles */}
                {[
                  { id: 'nw', cursor: 'nwse-resize', style: { top: -5, left: -5 } },
                  { id: 'n', cursor: 'ns-resize', style: { top: -5, left: '50%', transform: 'translateX(-50%)' } },
                  { id: 'ne', cursor: 'nesw-resize', style: { top: -5, right: -5 } },
                  { id: 'e', cursor: 'ew-resize', style: { top: '50%', right: -5, transform: 'translateY(-50%)' } },
                  { id: 'se', cursor: 'nwse-resize', style: { bottom: -5, right: -5 } },
                  { id: 's', cursor: 'ns-resize', style: { bottom: -5, left: '50%', transform: 'translateX(-50%)' } },
                  { id: 'sw', cursor: 'nesw-resize', style: { bottom: -5, left: -5 } },
                  { id: 'w', cursor: 'ew-resize', style: { top: '50%', left: -5, transform: 'translateY(-50%)' } },
                ].map((h) => (
                  <div
                    key={h.id}
                    onMouseDown={(e) => handleSmartArtResizeStart(e, h.id)}
                    style={{ ...h.style, cursor: h.cursor }}
                    className="absolute w-2.5 h-2.5 bg-white border-2 border-[#185ABD] rounded-xs shadow-xs hover:bg-[#185ABD] hover:scale-125 transition-transform pointer-events-auto"
                  />
                ))}
              </div>
            )}

            {/* Footer Zone with Dynamic Page Numbering (Suppressed if blank / disabled / different first page) */}
            {(() => {
              const isFirstPage = pageIndex === 0;
              const isSuppressedOnFirst = metadata.differentFirstPage && isFirstPage;
              const hasExplicitFooter = Boolean(metadata.footerText && metadata.footerText.trim().length > 0);
              const hasPageNumber = metadata.pageNumberFormat && metadata.pageNumberFormat !== 'none';
              const shouldRenderFooter = !isSuppressedOnFirst && (metadata.showFooter || hasExplicitFooter || hasPageNumber);

              if (!shouldRenderFooter) return null;

              const stylePreset = metadata.footerStyle || 'classic';
              let borderClass = 'border-t border-slate-200/70 pt-1';
              if (stylePreset === 'accent_bar') borderClass = 'border-t-2 border-[#185ABD] pt-1';
              else if (stylePreset === 'banded') borderClass = 'bg-slate-100/80 px-2.5 py-1 rounded';
              else if (stylePreset === 'minimal') borderClass = 'pt-1';

              const bottomDistPx = metadata.footerDistanceFromBottom ? metadata.footerDistanceFromBottom * 96 : 16;

              return (
                <div
                  style={{ bottom: `${bottomDistPx}px` }}
                  className={`absolute left-8 right-8 flex items-center justify-between text-[11px] text-slate-400 select-none ${borderClass} no-print`}
                >
                  <span className="text-slate-500 font-medium">
                    {metadata.footerText || ''}
                  </span>
                  {hasPageNumber && (
                    <button
                      onClick={() => useDocumentStore.getState().setPageNumberModalOpen(true)}
                      className={`font-mono text-slate-500 hover:text-[#185ABD] hover:bg-slate-100 px-1.5 py-0.5 rounded transition ${
                        metadata.pageNumberPosition === 'left'
                          ? 'order-first'
                          : metadata.pageNumberPosition === 'center'
                          ? 'mx-auto'
                          : 'ml-auto'
                      }`}
                      title="Click to change page numbering format"
                    >
                      {formatPageNumber(metadata.pageNumberFormat, pageNum, totalPagesCount)}
                    </button>
                  )}
                </div>
              );
            })()}
              </div>
            );
          })}
        </div>
      </div>

      {/* Fixed Word-style Proofing & Dictionary Panel */}
      {spellPopover.isOpen && (
        <div
          ref={spellPopoverRef}
          className="fixed bottom-12 right-8 z-50 bg-white border border-slate-300 rounded-xl shadow-2xl p-3.5 w-72 text-slate-800 text-xs animate-in fade-in slide-in-from-bottom-2 duration-150"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#185ABD]" />
              <span className="font-semibold text-slate-800 text-xs">Proofing & Lexicon</span>
            </div>
            <button
              onClick={() => setSpellPopover((p) => ({ ...p, isOpen: false }))}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded hover:bg-slate-100 transition"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mb-2.5 p-2 bg-rose-50/70 border border-rose-200/80 rounded-md">
            <span className="text-[10px] text-slate-500 font-medium block">Spelling Issue:</span>
            <span className="font-mono font-bold text-rose-700 text-sm underline decoration-wavy decoration-rose-500">
              {spellPopover.word}
            </span>
          </div>

          {/* Suggestions List */}
          <div className="space-y-1 mb-2.5">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
              Suggestions:
            </span>
            {spellPopover.suggestions.length > 0 ? (
              <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5">
                {spellPopover.suggestions.map((sug) => (
                  <button
                    key={sug}
                    onClick={() => {
                      replaceDocumentWord(spellPopover.word, sug, false);
                      setSpellPopover((p) => ({ ...p, isOpen: false }));
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded-md font-semibold text-slate-700 flex items-center justify-between transition group border border-slate-100 shadow-2xs"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                      <span>{sug}</span>
                    </span>
                    <span className="text-[10px] text-slate-400 group-hover:text-blue-600 font-normal">Change</span>
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-slate-400 italic text-[11px] block px-1 py-1">
                No direct suggestions found
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="border-t border-slate-100 pt-1.5 space-y-1">
            <button
              onClick={() => {
                ignoreAll(spellPopover.word);
                setSpellPopover((p) => ({ ...p, isOpen: false }));
              }}
              className="w-full text-left px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px] flex items-center gap-1.5 transition"
            >
              <EyeOff className="w-3 h-3 text-slate-400" />
              <span>Ignore All Occurrences</span>
            </button>
            <button
              onClick={() => {
                addToDictionary(spellPopover.word);
                setSpellPopover((p) => ({ ...p, isOpen: false }));
              }}
              className="w-full text-left px-2 py-1 text-[#185ABD] hover:bg-blue-50 rounded text-[11px] font-medium flex items-center gap-1.5 transition"
            >
              <Plus className="w-3 h-3" />
              <span>Add to Custom Dictionary</span>
            </button>
            <button
              onClick={() => {
                setSpellPopover((p) => ({ ...p, isOpen: false }));
                useDocumentStore.getState().setSpellingDialogOpen(true);
              }}
              className="w-full text-center mt-1 pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 hover:text-[#185ABD] font-medium"
            >
              Open Proofing & Spellcheck Editor...
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

DocumentCanvas.displayName = 'DocumentCanvas';
