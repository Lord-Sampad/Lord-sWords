import { invoke } from '@tauri-apps/api/core';
import {
  NativeDocxEngine,
  createCleanDocument,
  DocxDocument,
  ptToPx,
  twipsToPx,
  measureText,
  HistoryEntry,
  SelectionRange,
  SearchMatchHighlight,
  SearchResultInfo,
} from './nativeDocxEngine';
import { AutoCorrectRuleLike } from '../lib/autoCorrectUtils';
import { CitationSource, TrackedRevision } from '../types/document';
import {
  generateSmartArtHtml,
  generateChartHtml,
  DEFAULT_SMARTART_ITEMS,
} from '../lib/graphicsGenerators';
import { findChartType } from '../lib/chartTypes';
import { findShapeDefinition, renderShapeSvg, SHAPE_DEFINITIONS } from '../lib/shapeLibrary';
import { buildSignatureLineHtml, SignatureLineConfig } from '../lib/signatureLine';
import { CommentReply } from '../types/document';

export type { HistoryEntry, SearchMatchHighlight, SearchResultInfo };

export interface CommentDisplay {
  id: string;
  x: number;
  y: number;
  author: string;
  date: string;
  timestamp?: string;
  text: string;
  selectedText?: string;
  replies?: CommentReply[];
  resolved?: boolean;
  pageIndex?: number;
}

export interface PageDisplayList {
  page_index: number;
  width_px: number;
  height_px: number;
  placeholder?: string | null;
  bg_color: string;
  watermark?: WatermarkDisplay | null;
  page_border?: PageBorderDisplay | null;
  header_text: string;
  footer_text: string;
  page_number_text: string;
  page_number_x: number;
  page_number_y: number;
  comments?: CommentDisplay[];
  items: DisplayItem[];
}

export interface WatermarkDisplay {
  text: string;
  font: string;
  font_size_px: number;
  color: string;
  opacity: number;
  layout: string;
  x: number;
  y: number;
  angle_rad: number;
}

export interface PageBorderDisplay {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  width_px: number;
  style: string;
  artStyle?: string;
  edges?: {
    top: boolean;
    bottom: boolean;
    left: boolean;
    right: boolean;
  };
  shadow?: boolean;
  threeD?: boolean;
}

export type DisplayItem =
  | ({ type: 'Text' } & TextItem)
  | ({ type: 'Rect' } & RectItem)
  | ({ type: 'Line' } & LineItem)
  | ({ type: 'Bullet' } & BulletItem)
  | ({ type: 'Image' } & ImageItem)
  | IllustrationItem;

export interface TextItem {
  id: string;
  x: number;
  y: number;
  text: string;
  font_family: string;
  font_size_px: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  subscript?: boolean;
  superscript?: boolean;
  color: string;
  highlight?: string | null;
  text_effect?: 'none' | 'shadow' | 'reflection' | 'glow' | 'outline' | null;
  wordart_preset?: string | null;
  bookmark_name?: string | null;
  link_url?: string | null;
  comment_id?: string | null;
  revision_id?: string | null;
  revision_type?: 'insert' | 'delete' | 'format' | null;
  revision_author?: string | null;
  revision_date?: string | null;
  is_code_block?: boolean;
  block_idx: number;
  run_idx: number;
  char_start: number;
  width_px: number;
  height_px: number;
  placeholder?: string | null;
  table_cell?: {
    row_idx: number;
    col_idx: number;
  };
}

export interface RectItem {
  id?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill_color?: string | null;
  stroke_color?: string | null;
  stroke_width: number;
  radius?: number;
  shadow?: boolean;
  border_edges?: {
    top?: boolean;
    bottom?: boolean;
    left?: boolean;
    right?: boolean;
  } | null;
  block_idx?: number;
  table_cell?: {
    row_idx: number;
    col_idx: number;
  };
}

export interface LineItem {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke_color: string;
  stroke_width: number;
  dashed: boolean;
}

export interface BulletItem {
  x: number;
  y: number;
  text: string;
  font_size_px: number;
  color: string;
  level?: number;
  list_type?: 'bullet' | 'number' | null;
}

export interface ImageItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  alt: string;
  styleId?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: string;
  effectId?: string;
  brightness?: number;
  contrast?: number;
  colorPreset?: string;
  artisticEffect?: string;
  crop?: any;
  wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  opacity?: number;
  zIndex?: number;
  vectorSvg?: string;
}

export interface IllustrationItem {
  type: 'Illustration';
  id: string;
  illustrationType: 'smartart' | 'chart' | 'drawing' | 'icon' | 'equation' | 'shape';
  x: number;
  y: number;
  width: number;
  height: number;
  html: string;
  data?: any;
  wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  opacity?: number;
  zIndex?: number;
  vectorSvg?: string;
}

export interface CaretRect {
  page_index: number;
  x: number;
  y: number;
  height: number;
  visible: boolean;
}

export interface ActiveFormattingDto {
  font_name: string;
  font_size: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  subscript: boolean;
  superscript: boolean;
  color: string;
  highlight: string;
  align: string;
  is_bullet_list: boolean;
  is_ordered_list: boolean;
  line_spacing: string;
  heading: string;
  text_effect?: string | null;
  style?: string | null;
  is_code_block?: boolean;
  list_level?: number;
  list_type?: string | null;
  indent_left_inches?: number;
  indent_right_inches?: number;
  spacing_before_pt?: number;
  spacing_after_pt?: number;
}

export interface DocPosition {
  block_idx: number;
  run_idx: number;
  char_offset: number;
}

export const isTauriEnvironment = (): boolean => {
  return (
    typeof window !== 'undefined' &&
    ('__TAURI_INTERNALS__' in window || '__TAURI__' in window)
  );
};

// Pure TypeScript DOCX Engine Instance for in-browser client execution
const localEngine = new NativeDocxEngine();
const tabEngineMap = new Map<string, NativeDocxEngine>();
interface PreviewSnapshotState {
  document: DocxDocument;
  caret: DocPosition;
  selection: SelectionRange | null;
}

let previewSnapshot: PreviewSnapshotState | null = null;
let sampleDocBackup: DocxDocument | null = null;

function restorePreviewSnapshot() {
  if (!previewSnapshot) return;
  localEngine.document = JSON.parse(JSON.stringify(previewSnapshot.document));
  localEngine.caret = JSON.parse(JSON.stringify(previewSnapshot.caret));
  localEngine.selection = previewSnapshot.selection ? JSON.parse(JSON.stringify(previewSnapshot.selection)) : null;
}

function savePreviewSnapshot() {
  if (!previewSnapshot) {
    previewSnapshot = {
      document: JSON.parse(JSON.stringify(localEngine.document)),
      caret: JSON.parse(JSON.stringify(localEngine.caret)),
      selection: localEngine.selection ? JSON.parse(JSON.stringify(localEngine.selection)) : null,
    };
  } else {
    restorePreviewSnapshot();
  }
}

export const TauriDocxService = {
  getEngine(tabId?: string): NativeDocxEngine {
    if (tabId && tabEngineMap.has(tabId)) {
      return tabEngineMap.get(tabId)!;
    }
    return localEngine;
  },

  removeTabEngine(tabId: string): void {
    tabEngineMap.delete(tabId);
  },

  async getPages(tabId?: string): Promise<PageDisplayList[]> {
    return this.getEngine(tabId).pages;
  },

  async getCaret(tabId?: string): Promise<CaretRect> {
    return this.getEngine(tabId).getCaretRect();
  },

  async getFormatting(tabId?: string): Promise<ActiveFormattingDto> {
    return this.getEngine(tabId).getActiveFormatting();
  },

  async insertText(text: string, tabId?: string): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    const res = this.getEngine(tabId).insertText(text);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.insertText(text);
    }
    return res;
  },

  async backspace(tabId?: string): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    const res = this.getEngine(tabId).deleteBackspace();
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.deleteBackspace();
    }
    return res;
  },

  async deleteForward(tabId?: string): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    const res = this.getEngine(tabId).deleteForward();
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.deleteForward();
    }
    return res;
  },

  async enter(tabId?: string): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    const res = this.getEngine(tabId).splitParagraph();
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.splitParagraph();
    }
    return res;
  },

  async applyFormat(
    command: string,
    value: string = '',
    tabId?: string
  ): Promise<{ formatting: ActiveFormattingDto; pages: PageDisplayList[] }> {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    const engine = this.getEngine(tabId);
    const beforeFmt = { ...engine.getActiveFormatting() };
    const selText = engine.getSelectedText();
    const wordAtCaret = engine.getWordAtCaret();
    const caretRect = engine.getCaretRect();
    const caretPos = engine.caret;

    const targetWord = (selText && selText.trim())
      ? selText
      : (wordAtCaret?.word ? wordAtCaret.word : 'Word');

    const res = engine.applyFormat(command, value);
    if (tabId && tabEngineMap.has(tabId) && engine !== localEngine) {
      localEngine.applyFormat(command, value);
    }

    // Track formatting changes if Track Changes is enabled and not paused
    try {
      const { useDocumentStore } = await import('../store/documentStore');
      const storeState = useDocumentStore.getState();
      if (storeState.isTrackChangesActive && !storeState.isTrackChangesPaused) {
        const { reviewService } = await import('./reviewService');
        reviewService.trackFormatChange(
          command,
          value,
          targetWord,
          beforeFmt,
          res.formatting,
          {
            pageIndex: caretRect.page_index,
            x: caretRect.x,
            y: caretRect.y,
            height: caretRect.height,
            blockIdx: caretPos?.block_idx,
            runIdx: caretPos?.run_idx,
            charOffset: caretPos?.char_offset,
            fullWord: targetWord,
            affectedWord: targetWord,
          }
        );
        useDocumentStore.setState({
          trackedRevisions: reviewService.getRevisions(),
          activeRevisionId: reviewService.getActiveRevisionId(),
          hasUnsavedChanges: true,
        });
      }
    } catch (err) {
      console.warn('Track format change failed:', err);
    }

    return res;
  },

  insertCodeBlock(codeText?: string, language?: string): PageDisplayList[] {
    return localEngine.insertCodeBlock(codeText, language);
  },

  toggleCodeBlock(language?: string): PageDisplayList[] {
    return localEngine.toggleCodeBlock(language);
  },

  getActiveDropCap(): { mode: 'none' | 'drop' | 'margin'; lines: number; distancePt: number; font: string } {
    return localEngine.getActiveDropCap();
  },

  async hitTest(pageIdx: number, x: number, y: number): Promise<CaretRect> {
    return localEngine.hitTest(pageIdx, x, y);
  },

  moveCaret(direction: 'left' | 'right' | 'up' | 'down' | 'home' | 'end'): CaretRect {
    return localEngine.moveCaret(direction);
  },

  deselectTable(): CaretRect {
    return localEngine.deselectTable();
  },

  async insertTable(
    rows: number,
    cols: number,
    preset?: string,
    themeColor?: string
  ): Promise<PageDisplayList[]> {
    return localEngine.insertTable(rows, cols, preset, themeColor);
  },

  async formatTable(preset: string, themeColor?: string): Promise<PageDisplayList[]> {
    return localEngine.formatTable(preset, themeColor);
  },

  async updateTableStyleOptions(options: any, themeColor?: string): Promise<PageDisplayList[]> {
    return localEngine.updateTableStyleOptions(options, themeColor);
  },

  async setTableThemeColor(color: string): Promise<PageDisplayList[]> {
    return localEngine.setTableThemeColor(color);
  },

  async insertTableRow(position: 'above' | 'below' = 'below'): Promise<PageDisplayList[]> {
    return localEngine.insertTableRow(position);
  },

  async insertTableColumn(position: 'left' | 'right' = 'right'): Promise<PageDisplayList[]> {
    return localEngine.insertTableColumn(position);
  },

  async deleteTableRow(): Promise<PageDisplayList[]> {
    return localEngine.deleteTableRow();
  },

  async deleteTableColumn(): Promise<PageDisplayList[]> {
    return localEngine.deleteTableColumn();
  },

  async deleteTable(): Promise<PageDisplayList[]> {
    return localEngine.deleteTable();
  },

  async setTableCellShading(color: string): Promise<PageDisplayList[]> {
    return localEngine.setTableCellShading(color);
  },

  async setTableCellAlignment(align: 'left' | 'center' | 'right'): Promise<PageDisplayList[]> {
    return localEngine.setTableCellAlignment(align);
  },

  async setTableBorders(borderType: string): Promise<PageDisplayList[]> {
    return localEngine.setTableBorders(borderType);
  },

  mergeSelectedCells(): PageDisplayList[] {
    return localEngine.mergeSelectedCells();
  },

  splitTableCell(): PageDisplayList[] {
    return localEngine.splitTableCell();
  },

  canMergeCells(): boolean {
    return localEngine.canMergeCells();
  },

  canSplitCells(): boolean {
    return localEngine.canSplitCells();
  },

  resizeTableColumn(colIdx: number, deltaPx: number, blockIdx?: number): PageDisplayList[] {
    return localEngine.resizeTableColumn(colIdx, deltaPx, blockIdx);
  },

  setTableColumnWidth(colIdx: number, widthPx: number, blockIdx?: number): PageDisplayList[] {
    return localEngine.setTableColumnWidth(colIdx, widthPx, blockIdx);
  },

  distributeColumnsEvenly(blockIdx?: number): PageDisplayList[] {
    return localEngine.distributeColumnsEvenly(blockIdx);
  },

  async insertImage(src: string, width: number = 350, height: number = 220): Promise<PageDisplayList[]> {
    const pages = localEngine.insertImage(src, width, height);
    return pages;
  },

  async insertHtml(html: string): Promise<PageDisplayList[]> {
    return localEngine.insertHtml(html);
  },

  async insertPageBreak(style: 'dotted' | 'solid' = 'dotted'): Promise<PageDisplayList[]> {
    return localEngine.insertPageBreak(style);
  },

  async insertBlankPage(): Promise<PageDisplayList[]> {
    return localEngine.insertBlankPage();
  },

  async insertColumnBreak(options?: any): Promise<PageDisplayList[]> {
    return localEngine.insertColumnBreak(options);
  },

  async setParagraphIndent(type: 'left' | 'right' | 'first_line' | 'hanging', val: number): Promise<PageDisplayList[]> {
    return localEngine.setParagraphIndent(type, val);
  },

  async setParagraphSpacing(type: 'before' | 'after', val: number): Promise<PageDisplayList[]> {
    return localEngine.setParagraphSpacing(type, val);
  },

  async sortParagraphs(ascending: boolean = true): Promise<PageDisplayList[]> {
    localEngine.pushUndoSnapshot('Sort Paragraphs');
    const paragraphs = localEngine.document.body.filter(
      (b): b is { type: 'paragraph'; data: any } => b.type === 'paragraph'
    );
    paragraphs.sort((a, b) => {
      const aText = a.data.runs.map((r: any) => r.text).join('');
      const bText = b.data.runs.map((r: any) => r.text).join('');
      return ascending ? aText.localeCompare(bText) : bText.localeCompare(aText);
    });
    localEngine.refreshLayout();
    return localEngine.pages;
  },

  async setUnderlineStyle(style: string, color?: string): Promise<PageDisplayList[]> {
    localEngine.pushUndoSnapshot('Underline Style');
    const block = localEngine.document.body[localEngine.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const run = block.data.runs[localEngine.caret.run_idx];
      if (run) {
        run.underline = style !== 'none';
        if (color) run.color = color;
      }
      localEngine.refreshLayout();
    }
    return localEngine.pages;
  },

  async setParagraphShading(color: string): Promise<PageDisplayList[]> {
    return localEngine.setParagraphShading(color);
  },

  async setParagraphBorder(borderType: string | any): Promise<PageDisplayList[]> {
    return localEngine.setParagraphBorder(borderType);
  },

  findText(
    query: string,
    matchCase?: boolean,
    forward?: boolean,
    wholeWord?: boolean,
    useWildcards?: boolean
  ): { found: boolean; caret?: CaretRect; total?: number; activeIndex?: number } {
    return localEngine.findText(query, matchCase, forward, wholeWord, useWildcards);
  },

  searchDocument(
    query: string,
    matchCase?: boolean,
    wholeWord?: boolean,
    useWildcards?: boolean
  ): SearchResultInfo {
    return localEngine.searchDocument(query, matchCase, wholeWord, useWildcards);
  },

  findNextMatch(forward?: boolean): { total: number; activeIndex: number; activeMatch?: SearchMatchHighlight; caret?: CaretRect } {
    return localEngine.findNextMatch(forward);
  },

  clearSearchHighlights(): void {
    localEngine.clearSearchHighlights();
  },

  getSearchHighlights(): SearchMatchHighlight[] {
    return localEngine.getSearchHighlights();
  },

  replaceText(
    findText: string,
    replaceText: string,
    replaceAll?: boolean,
    matchCase?: boolean,
    wholeWord?: boolean,
    useWildcards?: boolean
  ): { count: number; pages: PageDisplayList[] } {
    return localEngine.replaceText(findText, replaceText, replaceAll, matchCase, wholeWord, useWildcards);
  },

  replaceWord(oldWord: string, newWord: string, replaceAll?: boolean): PageDisplayList[] {
    return localEngine.replaceWord(oldWord, newWord, replaceAll);
  },

  applyAutoCorrect(
    delimiterLen: number,
    rules: AutoCorrectRuleLike[],
    tabId?: string
  ): {
    applied: boolean;
    trigger?: string;
    replacement?: string;
    caret?: CaretRect;
    pages?: PageDisplayList[];
  } {
    const res = this.getEngine(tabId).applyAutoCorrect(delimiterLen, rules);
    if (res.applied && tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.applyAutoCorrect(delimiterLen, rules);
    }
    return res;
  },

  selectWordAtCaret(): CaretRect {
    localEngine.selectWordAtCaret();
    return localEngine.getCaretRect();
  },

  selectCurrentBlock(): void {
    localEngine.selectCurrentBlock();
  },

  async previewFont(fontFamily: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    if (localEngine.selection) {
      localEngine.formatSelection('fontName', fontFamily);
      localEngine.refreshLayout();
    } else {
      const block = localEngine.document.body[localEngine.caret.block_idx];
      if (block && block.type === 'paragraph') {
        const run = block.data.runs[localEngine.caret.run_idx];
        if (run) run.font_family = fontFamily;
        localEngine.refreshLayout();
      }
    }
    return localEngine.pages;
  },

  async previewFontSize(fontSize: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    if (localEngine.selection) {
      localEngine.formatSelection('fontSize', fontSize);
      localEngine.refreshLayout();
    } else {
      const block = localEngine.document.body[localEngine.caret.block_idx];
      if (block && block.type === 'paragraph') {
        const run = block.data.runs[localEngine.caret.run_idx];
        if (run) run.font_size_pt = parseFloat(fontSize) || 11;
        localEngine.refreshLayout();
      }
    }
    return localEngine.pages;
  },

  setTextEffect(effectType: string): PageDisplayList[] {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.setTextEffect(effectType);
  },

  applyStyle(styleName: string): { caret: CaretRect; pages: PageDisplayList[]; formatting: ActiveFormattingDto } {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.applyStyle(styleName, true);
  },

  commitPreview(): void {
    previewSnapshot = null;
  },

  async previewStyle(styleName: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    localEngine.applyStyle(styleName, false);
    return localEngine.pages;
  },

  async revertPreview(): Promise<{ pages: PageDisplayList[]; formatting: ActiveFormattingDto } | null> {
    if (!previewSnapshot) {
      return null;
    }
    restorePreviewSnapshot();
    previewSnapshot = null;
    localEngine.refreshLayout();
    return {
      pages: localEngine.pages,
      formatting: localEngine.getActiveFormatting(),
    };
  },

  async setPageSetup(
    pageSize: string,
    orientation: string,
    marginsOrTop: number | { top_twips: number; bottom_twips: number; left_twips: number; right_twips: number },
    bottomTwipsOrColumns?: number,
    leftTwips?: number,
    rightTwips?: number,
    columns: number = 1
  ): Promise<PageDisplayList[]> {
    return localEngine.setPageSetup(
      pageSize,
      orientation,
      marginsOrTop,
      bottomTwipsOrColumns,
      leftTwips,
      rightTwips,
      columns
    );
  },

  async setWatermark(config: {
    enabled: boolean;
    text: string;
    font: string;
    fontSize: number;
    color: string;
    layout: string;
    opacity: number;
  }): Promise<PageDisplayList[]> {
    return localEngine.setWatermark(config);
  },

  async setPageBorder(config: {
    enabled: boolean;
    style: string;
    lineStyle: string;
    color: string;
    widthPt: number;
    distancePt: number;
    edges?: { top: boolean; bottom: boolean; left: boolean; right: boolean };
    artStyle?: string;
  }): Promise<PageDisplayList[]> {
    return localEngine.setPageBorder(config);
  },

  async setTheme(theme: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.setTheme(theme);
  },

  async setStyleSet(styleSetId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.setStyleSet(styleSetId);
  },

  async setColorPalette(paletteId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.setColorPalette(paletteId);
  },

  async setFontPairing(pairingId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.setFontPairing(pairingId);
  },

  async setDocParagraphSpacing(spacingId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.setDocParagraphSpacing(spacingId);
  },

  async setEffectsTheme(effectsId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.setEffectsTheme(effectsId);
  },

  isSampleDocActive(): boolean {
    return sampleDocBackup !== null;
  },

  async insertSampleDesignDocument(): Promise<PageDisplayList[]> {
    previewSnapshot = null;
    sampleDocBackup = JSON.parse(JSON.stringify(localEngine.document));
    return localEngine.insertSampleDesignDocument();
  },

  async toggleSampleDesignDocument(): Promise<{ isActive: boolean; pages: PageDisplayList[] }> {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }

    if (sampleDocBackup !== null) {
      // Revert to original document data
      localEngine.document = JSON.parse(JSON.stringify(sampleDocBackup));
      sampleDocBackup = null;
      localEngine.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
      localEngine.selection = null;
      localEngine.refreshLayout();
      localEngine.pushUndoSnapshot('Revert from Sample Document');
      return { isActive: false, pages: localEngine.pages };
    } else {
      // Store current document data and load sample document
      sampleDocBackup = JSON.parse(JSON.stringify(localEngine.document));
      localEngine.pushUndoSnapshot('View Sample Document');
      const pages = localEngine.insertSampleDesignDocument();
      return { isActive: true, pages };
    }
  },

  async revertSampleDoc(): Promise<PageDisplayList[] | null> {
    if (sampleDocBackup !== null) {
      localEngine.document = JSON.parse(JSON.stringify(sampleDocBackup));
      sampleDocBackup = null;
      localEngine.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
      localEngine.selection = null;
      localEngine.refreshLayout();
      return localEngine.pages;
    }
    return null;
  },

  async previewTheme(themeId: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    return localEngine.setTheme(themeId, false);
  },

  async previewStyleSet(styleSetId: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    return localEngine.setStyleSet(styleSetId, false);
  },

  async previewColorPalette(paletteId: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    return localEngine.setColorPalette(paletteId, false);
  },

  async previewFontPairing(pairingId: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    return localEngine.setFontPairing(pairingId, false);
  },

  async previewDocParagraphSpacing(spacingId: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    return localEngine.setDocParagraphSpacing(spacingId, false);
  },

  async setPageColor(color: string): Promise<PageDisplayList[]> {
    return localEngine.setPageColor(color);
  },

  async loadHtml(
    html: string,
    title: string = 'Document1',
    tabId?: string,
    sectionMeta?: {
      pageSize?: string;
      orientation?: 'portrait' | 'landscape';
      margins?: { top: number; right: number; bottom: number; left: number };
      columns?: number;
    }
  ): Promise<PageDisplayList[]> {
    sampleDocBackup = null;
    return this.getEngine(tabId).loadHtml(html, title, sectionMeta);
  },

  async exportFile(path: string): Promise<boolean> {
    if (isTauriEnvironment()) {
      try {
        return await invoke<boolean>('docx_export_file', { path });
      } catch (e) {
        console.warn('Tauri docx_export_file invoke failed:', e);
      }
    }
    return true;
  },

  async openFile(path: string): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      try {
        return await invoke<PageDisplayList[]>('docx_open_file', { path });
      } catch (e: any) {
        console.warn('Tauri docx_open_file invoke failed:', e);
        throw new Error(`The file at "${path}" is not present or cannot be opened: ${e?.message || e}`);
      }
    }
    return localEngine.pages;
  },

  // SmartArt, Chart, Drawing & Picture Illustrations
  async insertSmartArt(layout: string = 'basic_list', theme: string = 'colorful', items: any[] = DEFAULT_SMARTART_ITEMS): Promise<PageDisplayList[]> {
    const html = generateSmartArtHtml(layout as any, theme, items, 540, 240);
    const block = {
      id: `smartart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      illustrationType: 'smartart' as const,
      html,
      width_px: 540,
      height_px: 240,
      data: { layout, theme, items },
    };
    return localEngine.insertIllustration(block);
  },
  async updateActiveSmartArt(layout?: string, theme?: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.updateSmartArt(id, layout, theme);
  },
  async updateSmartArtItems(items: any[], id?: string): Promise<PageDisplayList[]> {
    return localEngine.updateSmartArt(id, undefined, undefined, items);
  },
  async addSmartArtShape(id?: string): Promise<PageDisplayList[]> {
    const ill = id ? localEngine.getIllustration(id) : undefined;
    const currentItems = ill?.data?.items || DEFAULT_SMARTART_ITEMS;
    const newItem = {
      id: `sa-item-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      text: `Step ${currentItems.length + 1}`,
      level: 0,
    };
    const newItems = [...currentItems, newItem];
    return localEngine.updateSmartArt(id, undefined, undefined, newItems);
  },
  async promoteSmartArtItem(id?: string, itemId?: string): Promise<PageDisplayList[]> {
    const ill = id ? localEngine.getIllustration(id) : undefined;
    const currentItems = ill?.data?.items || DEFAULT_SMARTART_ITEMS;
    const newItems = currentItems.map((it: any) =>
      (!itemId || it.id === itemId) && it.level > 0 ? { ...it, level: it.level - 1 } : it
    );
    return localEngine.updateSmartArt(id, undefined, undefined, newItems);
  },
  async demoteSmartArtItem(id?: string, itemId?: string): Promise<PageDisplayList[]> {
    const ill = id ? localEngine.getIllustration(id) : undefined;
    const currentItems = ill?.data?.items || DEFAULT_SMARTART_ITEMS;
    const newItems = currentItems.map((it: any) =>
      (!itemId || it.id === itemId) && it.level < 2 ? { ...it, level: it.level + 1 } : it
    );
    return localEngine.updateSmartArt(id, undefined, undefined, newItems);
  },
  async insertTextBox(style: string = 'simple'): Promise<PageDisplayList[]> {
    return localEngine.insertTextBox(style);
  },
  async previewWordArt(preset: string): Promise<PageDisplayList[]> {
    savePreviewSnapshot();
    return localEngine.previewWordArt(preset);
  },
  async insertWordArt(preset: string = 'blue_gradient'): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      restorePreviewSnapshot();
      previewSnapshot = null;
    }
    return localEngine.applyWordArt(preset);
  },
  async resetSmartArt(id?: string): Promise<PageDisplayList[]> {
    return localEngine.updateSmartArt(id, 'basic_list', 'colorful', DEFAULT_SMARTART_ITEMS);
  },
  async insertChart(type: string = 'column', title: string = 'Sales Performance', initialData?: any): Promise<PageDisplayList[]> {
    const def = findChartType(type);
    const defaultCategories = initialData?.categories || def?.defaultData?.categories || ['Q1', 'Q2', 'Q3', 'Q4'];
    const defaultSeries = initialData?.series || def?.defaultData?.series || [
      { name: 'Series 1', values: [4.3, 2.5, 3.5, 4.5], color: '#4472C4' },
      { name: 'Series 2', values: [2.4, 4.4, 1.8, 2.8], color: '#ED7D31' },
      { name: 'Series 3', values: [2.0, 2.0, 3.0, 5.0], color: '#A5A5A5' },
    ];
    const html = generateChartHtml(type as any, title, true, 'right', false, 425.2, 212.6, { categories: defaultCategories, series: defaultSeries });
    const block = {
      id: `chart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      illustrationType: 'chart' as const,
      html,
      width_px: 566,
      height_px: 283,
      data: {
        type,
        title,
        showLegend: true,
        legendPos: 'right',
        showDataLabels: false,
        categories: defaultCategories,
        series: defaultSeries,
      },
    };
    return localEngine.insertIllustration(block);
  },
  async updateActiveChart(
    type?: string,
    title?: string,
    showLegend?: boolean,
    legendPos?: string,
    showDataLabels?: boolean,
    widthPt?: number,
    heightPt?: number,
    data?: any,
    id?: string
  ): Promise<PageDisplayList[]> {
    return localEngine.updateChart(id, {
      type,
      title,
      showLegend,
      legendPos,
      showDataLabels,
      categories: data?.categories,
      series: data?.series,
    });
  },
  async insertDrawing(dataUrl: string, width: number = 500, height: number = 300, drawingData?: any): Promise<PageDisplayList[]> {
    const html = `<div class="doc-drawing-wrapper" style="text-align: center; margin: 8px 0;"><img src="${dataUrl}" alt="Drawing Canvas" style="max-width: 100%; height: auto; border: 1.5px solid #0078D4; border-radius: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);" /></div>`;
    const block = {
      id: `drawing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      illustrationType: 'drawing' as const,
      html,
      width_px: width,
      height_px: height,
      data: { dataUrl, fill: '#FFFFFF', stroke: '#0078D4', strokeWidth: 1.5, shadow: true, ...drawingData },
    };
    return localEngine.insertIllustration(block);
  },
  async insertMermaidDiagram(
    source: string,
    svg: string,
    width: number = 520,
    height: number = 300,
    meta?: { theme?: string; scale?: number; diagramType?: string }
  ): Promise<PageDisplayList[]> {
    const encodedSource = encodeURIComponent(source);
    const html = `<div class="doc-drawing-wrapper doc-mermaid-wrapper" data-mermaid-source="${encodedSource}" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#ffffff;border-radius:6px;">${svg}</div>`;
    const block = {
      id: `mermaid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      illustrationType: 'drawing' as const,
      html,
      width_px: Math.max(180, Math.min(640, Math.round(width))),
      height_px: Math.max(120, Math.min(720, Math.round(height))),
      data: {
        kind: 'mermaid',
        source,
        svg,
        theme: meta?.theme || 'ocean',
        scale: meta?.scale || 3,
        diagramType: meta?.diagramType || 'flowchart',
      },
    };
    return localEngine.insertIllustration(block);
  },
  async updateMermaidDiagram(
    id: string,
    source: string,
    svg: string,
    width: number = 520,
    height: number = 300,
    meta?: { theme?: string; scale?: number; diagramType?: string }
  ): Promise<PageDisplayList[]> {
    const encodedSource = encodeURIComponent(source);
    const html = `<div class="doc-drawing-wrapper doc-mermaid-wrapper" data-mermaid-source="${encodedSource}" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#ffffff;border-radius:6px;">${svg}</div>`;
    return localEngine.updateIllustration(id, {
      html,
      width_px: Math.max(180, Math.min(640, Math.round(width))),
      height_px: Math.max(120, Math.min(720, Math.round(height))),
      data: {
        kind: 'mermaid',
        source,
        svg,
        theme: meta?.theme || 'ocean',
        scale: meta?.scale || 3,
        diagramType: meta?.diagramType || 'flowchart',
      },
    });
  },
  async updateActiveDrawing(updates?: any, id?: string): Promise<PageDisplayList[]> {
    return localEngine.updateDrawing(id, updates);
  },
  async insertSignatureLine(
    config: SignatureLineConfig,
    width: number = 340,
    height: number = 136
  ): Promise<PageDisplayList[]> {
    const payload: SignatureLineConfig = { ...config, kind: 'signature_line' };
    const html = buildSignatureLineHtml(payload, width, height);
    const block = {
      id: `sigline-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      illustrationType: 'drawing' as const,
      html,
      width_px: width,
      height_px: height,
      data: payload,
    };
    return localEngine.insertIllustration(block);
  },
  async updateSignatureLine(id: string, config: SignatureLineConfig): Promise<PageDisplayList[]> {
    const ill = localEngine.getIllustration(id);
    const w = ill?.width_px || 340;
    const h = ill?.height_px || 136;
    const payload: SignatureLineConfig = { ...config, kind: 'signature_line' };
    const html = buildSignatureLineHtml(payload, w, h);
    return localEngine.updateIllustration(id, { html, data: payload });
  },
  async insertShape(
    shapeId: string,
    options: {
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      text?: string;
      width?: number;
      height?: number;
      shadow?: boolean;
      x?: number;
      y?: number;
      wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
      customPoints?: { x: number; y: number }[];
      lineStart?: { x: number; y: number };
      lineEnd?: { x: number; y: number };
    } = {}
  ): Promise<PageDisplayList[]> {
    const shape = findShapeDefinition(shapeId) || SHAPE_DEFINITIONS[0];
    const w = options.width || shape.defaultWidth;
    const h = options.height || shape.defaultHeight;
    const fill = options.fill !== undefined ? options.fill : 'none';
    const stroke = options.stroke || '#2F5597';
    const strokeWidth = options.strokeWidth !== undefined ? options.strokeWidth : 1.5;
    const text = options.text !== undefined ? options.text : (shape.defaultText || '');
    const shadow = options.shadow ?? false;

    const svgHtml = renderShapeSvg(shape, {
      width: w,
      height: h,
      fill,
      stroke,
      strokeWidth,
      text,
      shadow,
      customPoints: options.customPoints,
      lineStart: options.lineStart,
      lineEnd: options.lineEnd,
    });

    const block = {
      id: `shape-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      illustrationType: 'shape' as const,
      html: `<div class="doc-shape-wrapper" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">${svgHtml}</div>`,
      width_px: w,
      height_px: h,
      vectorSvg: svgHtml,
      ...(options.wrapMode ? { wrapMode: options.wrapMode } : {}),
      ...(options.x !== undefined || options.y !== undefined ? { position: { x: options.x, y: options.y } } : {}),
      data: {
        shapeId: shape.id,
        shapeName: shape.name,
        prst: shape.prst,
        category: shape.category,
        isLineOnly: Boolean(shape.isLineOnly || shape.category === 'lines' || shape.id.startsWith('line_')),
        fill,
        stroke,
        strokeWidth,
        text,
        shadow,
        ...(options.customPoints ? { customPoints: options.customPoints } : {}),
        ...(options.lineStart ? { lineStart: options.lineStart } : {}),
        ...(options.lineEnd ? { lineEnd: options.lineEnd } : {}),
      },
    };
    return localEngine.insertIllustration(block);
  },
  async updateActiveShape(updates?: any, id?: string): Promise<PageDisplayList[]> {
    return localEngine.updateIllustration(id || '', updates || {});
  },
  async groupShapes(ids: string[]): Promise<PageDisplayList[]> {
    return localEngine.groupIllustrations(ids);
  },
  async ungroupShape(id: string): Promise<PageDisplayList[]> {
    return localEngine.ungroupIllustration(id);
  },
  async mergeShapes(ids: string[], mode?: 'union' | 'combine' | 'intersect'): Promise<PageDisplayList[]> {
    return localEngine.mergeIllustrations(ids, mode);
  },
  async updateShapesFill(color: string, ids?: string[]): Promise<PageDisplayList[]> {
    return localEngine.updateShapesFill(color, ids);
  },
  async updateShapesStroke(color: string, width?: number, ids?: string[]): Promise<PageDisplayList[]> {
    return localEngine.updateShapesStroke(color, width, ids);
  },
  async deleteIllustration(id: string): Promise<PageDisplayList[]> {
    return localEngine.deleteIllustration(id);
  },
  async applyPictureStyle(styleId: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.applyPictureStyle(styleId, id);
  },
  async applyPictureBorder(color: string, width?: number, style?: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.applyPictureBorder(color, width, style, id);
  },
  async applyPictureEffect(effectId: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.applyPictureEffect(effectId, id);
  },
  async applyPictureCorrection(brightness: number, contrast: number, id?: string, isDelta: boolean = true): Promise<PageDisplayList[]> {
    return localEngine.applyPictureCorrection(brightness, contrast, id, isDelta);
  },
  async applyPictureColor(preset: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.applyPictureColor(preset, id);
  },
  async applyPictureArtisticEffect(effectId: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.applyPictureArtisticEffect(effectId, id);
  },
  async resetPicture(id?: string): Promise<PageDisplayList[]> {
    return localEngine.resetPicture(id);
  },
  async changePicture(newSrc: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.changePicture(newSrc, id);
  },
  async setPictureAltText(alt: string, id?: string): Promise<void> {
    const img = localEngine.getImage(id);
    if (img) img.alt = alt;
  },
  async setPictureDimensions(width?: number, height?: number, id?: string, position?: { x: number; y: number }): Promise<PageDisplayList[]> {
    return localEngine.setPictureDimensions(width, height, id, position);
  },
  async applyPictureCrop(type: string, value?: any, id?: string): Promise<PageDisplayList[]> {
    return localEngine.applyPictureCrop(type, value, id);
  },
  async wrapElement(mode: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.wrapElement(mode, id);
  },
  async positionElement(pos: string | { x: number; y: number }, id?: string): Promise<PageDisplayList[]> {
    return localEngine.positionElement(pos, id);
  },
  async rotateElement(deg: number, flip?: 'x' | 'y', id?: string, isAbsolute?: boolean): Promise<PageDisplayList[]> {
    return localEngine.rotateElement(deg, flip, id, isAbsolute);
  },
  async setElementRotation(deg: number, id?: string): Promise<PageDisplayList[]> {
    return localEngine.setElementRotation(deg, id);
  },
  async alignElement(align: string, id?: string): Promise<PageDisplayList[]> {
    return localEngine.alignElement(align, id);
  },
  async arrangeElementLayer(direction: 'forward' | 'backward' | 'front' | 'back', id?: string): Promise<PageDisplayList[]> {
    return localEngine.arrangeElementLayer(direction, id);
  },
  async deleteImage(id?: string): Promise<PageDisplayList[]> {
    return localEngine.deleteImage(id);
  },

  async undo(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    return localEngine.undo();
  },

  async redo(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    return localEngine.redo();
  },

  async undoMultiple(count: number): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    return localEngine.undoMultiple(count);
  },

  async redoMultiple(count: number): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    return localEngine.redoMultiple(count);
  },

  async getUndoHistory(): Promise<HistoryEntry[]> {
    return localEngine.getUndoHistory();
  },

  async getRedoHistory(): Promise<HistoryEntry[]> {
    return localEngine.getRedoHistory();
  },

  canUndo(): boolean {
    return localEngine.canUndo();
  },

  canRedo(): boolean {
    return localEngine.canRedo();
  },

  setHeaderFooter(headerText?: string, footerText?: string, showHeader: boolean = true, showFooter: boolean = true): PageDisplayList[] {
    return localEngine.setHeaderFooter(headerText, footerText, showHeader, showFooter);
  },

  setPageNumber(format: string, position: string = 'right'): PageDisplayList[] {
    return localEngine.setPageNumber(format, position);
  },

  setSelection(start: DocPosition, end: DocPosition | null): void {
    localEngine.setSelection(start, end);
  },

  clearSelection(): void {
    localEngine.clearSelection();
  },

  selectAll(): void {
    localEngine.selectAll();
  },

  getSelectedText(tabId?: string): string {
    return this.getEngine(tabId).getSelectedText();
  },

  getCurrentParagraphText(tabId?: string): string {
    return this.getEngine(tabId).getCurrentParagraphText();
  },

  getFullDocumentText(tabId?: string): string {
    return this.getEngine(tabId).getFullDocumentText();
  },

  deleteSelection(): { caret: CaretRect; pages: PageDisplayList[] } {
    return localEngine.deleteSelection();
  },

  // Bookmarks & Hyperlinks API
  getBookmarks(): { id: string; name: string; text?: string; block_idx?: number }[] {
    return localEngine.getBookmarks();
  },

  insertBookmark(name: string): PageDisplayList[] {
    return localEngine.insertBookmark(name);
  },

  deleteBookmark(name: string): PageDisplayList[] {
    return localEngine.deleteBookmark(name);
  },

  insertComment(commentText: string, author?: string, tabId?: string): PageDisplayList[] {
    const res = this.getEngine(tabId).insertComment(commentText, author);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.insertComment(commentText, author);
    }
    return res;
  },

  deleteComment(commentId: string, tabId?: string): PageDisplayList[] {
    const res = this.getEngine(tabId).deleteComment(commentId);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.deleteComment(commentId);
    }
    return res;
  },

  deleteAllComments(tabId?: string): PageDisplayList[] {
    const res = this.getEngine(tabId).deleteAllComments();
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.deleteAllComments();
    }
    return res;
  },

  replyToComment(
    commentId: string,
    replyText: string,
    author?: string,
    tabId?: string
  ): PageDisplayList[] {
    const res = this.getEngine(tabId).replyToComment(commentId, replyText, author);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.replyToComment(commentId, replyText, author);
    }
    return res;
  },

  toggleResolveComment(
    commentId: string,
    resolved?: boolean,
    tabId?: string
  ): PageDisplayList[] {
    const res = this.getEngine(tabId).toggleResolveComment(commentId, resolved);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.toggleResolveComment(commentId, resolved);
    }
    return res;
  },

  getAllComments(tabId?: string): CommentDisplay[] {
    const engineComments = this.getEngine(tabId).getAllComments();
    if (engineComments && engineComments.length > 0) return engineComments;
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      return localEngine.getAllComments();
    }
    return engineComments || [];
  },

  getWordAtCaret(tabId?: string) {
    return this.getEngine(tabId).getWordAtCaret();
  },

  peekCharAndWordBeforeCaret(tabId?: string) {
    return this.getEngine(tabId).peekCharAndWordBeforeCaret();
  },

  peekCharAndWordAfterCaret(tabId?: string) {
    return this.getEngine(tabId).peekCharAndWordAfterCaret();
  },

  revertTrackedInsertion(
    text: string,
    position?: {
      blockIdx?: number;
      runIdx?: number;
      charOffset?: number;
      pageIndex?: number;
      x?: number;
      y?: number;
      fullWord?: string;
      affectedWord?: string;
      beforeWord?: string;
      afterWord?: string;
    },
    tabId?: string
  ): PageDisplayList[] {
    const res = this.getEngine(tabId).revertTrackedInsertion(text, position);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.revertTrackedInsertion(text, position);
    }
    return res;
  },

  getRevisionLiveRect(
    rev: {
      pageIndex?: number;
      blockIdx?: number;
      runIdx?: number;
      charOffset?: number;
      text?: string;
      rect?: { x: number; y: number; width: number; height: number; pageIndex: number };
    },
    tabId?: string
  ): { x: number; y: number; width: number; height: number; pageIndex: number } | null {
    return this.getEngine(tabId).getRevisionLiveRect(rev);
  },

  revertTrackedDeletion(
    textToRestore: string,
    position?: {
      blockIdx?: number;
      runIdx?: number;
      charOffset?: number;
      pageIndex?: number;
      x?: number;
      y?: number;
      fullWord?: string;
      beforeWord?: string;
      afterWord?: string;
    },
    tabId?: string
  ): PageDisplayList[] {
    const res = this.getEngine(tabId).revertTrackedDeletion(textToRestore, position);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.revertTrackedDeletion(textToRestore, position);
    }
    return res;
  },

  revertTrackedFormatting(
    property?: string,
    oldValue?: any,
    position?: {
      blockIdx?: number;
      runIdx?: number;
      charOffset?: number;
      fullWord?: string;
      affectedWord?: string;
    },
    tabId?: string
  ): PageDisplayList[] {
    const res = this.getEngine(tabId).revertTrackedFormatting(property || '', oldValue, position);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.revertTrackedFormatting(property || '', oldValue, position);
    }
    return res;
  },

  setTrackingChanges(enabled: boolean, author: string = 'Author', tabId?: string) {
    this.getEngine(tabId).setTracking(enabled, author);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.setTracking(enabled, author);
    }
  },

  getTrackedRevisionsFromDoc(tabId?: string): TrackedRevision[] {
    return this.getEngine(tabId).getTrackedRevisionsFromDoc();
  },

  acceptRevision(revId: string, tabId?: string): PageDisplayList[] {
    const res = this.getEngine(tabId).acceptRevision(revId);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.acceptRevision(revId);
    }
    return res;
  },

  rejectRevision(revId: string, tabId?: string): PageDisplayList[] {
    const res = this.getEngine(tabId).rejectRevision(revId);
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.rejectRevision(revId);
    }
    return res;
  },

  acceptAllRevisions(tabId?: string): PageDisplayList[] {
    const res = this.getEngine(tabId).acceptAllRevisions();
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.acceptAllRevisions();
    }
    return res;
  },

  rejectAllRevisions(tabId?: string): PageDisplayList[] {
    const res = this.getEngine(tabId).rejectAllRevisions();
    if (tabId && tabEngineMap.has(tabId) && this.getEngine(tabId) !== localEngine) {
      localEngine.rejectAllRevisions();
    }
    return res;
  },

  goToBookmark(name: string): CaretRect {
    return localEngine.goToBookmark(name);
  },

  insertLink(url: string, displayText?: string): PageDisplayList[] {
    return localEngine.insertLink(url, displayText);
  },

  addBookmark(name: string): void {
    localEngine.insertBookmark(name);
  },

  insertTableOfContents(options?: {
    source?: 'headings' | 'bookmarks';
    stylePreset?: 'classic' | 'modern' | 'formal' | 'simple';
    title?: string;
    tabLeader?: 'dots' | 'dashes' | 'line' | 'none';
    showPageNumbers?: boolean;
    rightAlign?: boolean;
    maxLevels?: number;
  }): PageDisplayList[] {
    return localEngine.insertTableOfContents(options);
  },

  insertManualTableOfContents(): PageDisplayList[] {
    return localEngine.insertManualTableOfContents();
  },

  updateTableOfContents(): PageDisplayList[] {
    return localEngine.updateTableOfContents();
  },

  removeTableOfContents(): PageDisplayList[] {
    return localEngine.removeTableOfContents();
  },

  getCurrentParagraphIndent(): { leftInches: number; rightInches: number; firstLineInches: number; hangingInches: number } {
    return localEngine.getCurrentParagraphIndent();
  },

  setParagraphHeadingLevel(level: number | null): PageDisplayList[] {
    return localEngine.setParagraphHeadingLevel(level);
  },

  insertFootnote(text?: string, options?: any): PageDisplayList[] {
    return localEngine.insertFootnote(text, options);
  },

  insertEndnote(text?: string, options?: any): PageDisplayList[] {
    return localEngine.insertEndnote(text, options);
  },

  getFootnoteOptions() {
    return localEngine.getFootnoteOptions();
  },

  setFootnoteOptions(noteType: 'footnote' | 'endnote', opts: any): PageDisplayList[] {
    return localEngine.setFootnoteOptions(noteType, opts);
  },

  navigateFootnote(direction: 'next' | 'prev' | 'next_endnote' | 'prev_endnote'): CaretRect {
    return localEngine.navigateFootnote(direction);
  },

  showNotes(): CaretRect {
    return localEngine.showNotes();
  },

  insertCaption(label?: 'Figure' | 'Table' | 'Equation', text?: string, position?: 'below' | 'above'): PageDisplayList[] {
    return localEngine.insertCaption(label, text, position);
  },

  insertTableOfFigures(label?: string, tabLeader?: 'dots' | 'dashes' | 'line' | 'none'): PageDisplayList[] {
    return localEngine.insertTableOfFigures(label, tabLeader);
  },

  updateTableOfFigures(): PageDisplayList[] {
    return localEngine.updateTableOfFigures();
  },

  addCitationSource(source: CitationSource): void {
    localEngine.addCitationSource(source);
  },

  getCitationStyle(): string {
    return localEngine.getCitationStyle();
  },

  setCitationStyle(style: string): PageDisplayList[] {
    return localEngine.setCitationStyle(style);
  },

  insertPlaceholderCitation(tagName?: string): PageDisplayList[] {
    return localEngine.insertPlaceholderCitation(tagName);
  },

  insertCitation(sourceId: string, style?: string): PageDisplayList[] {
    return localEngine.insertCitation(sourceId, style);
  },

  insertBibliography(format?: 'bibliography' | 'references' | 'works_cited', style?: string): PageDisplayList[] {
    return localEngine.insertBibliography(format, style);
  },

  updateBibliography(): PageDisplayList[] {
    return localEngine.updateBibliography();
  },

  insertCrossReference(
    refType: string,
    targetText: string,
    displayText?: string,
    refFormat?: 'text' | 'page' | 'label_number' | 'full_ref'
  ): PageDisplayList[] {
    return localEngine.insertCrossReference(refType, targetText, displayText, refFormat);
  },

  updateCrossReferences(): PageDisplayList[] {
    return localEngine.updateCrossReferences();
  },

  markIndexEntry(
    mainEntry: string,
    subentry?: string,
    options?: { markAll?: boolean; boldPage?: boolean; italicPage?: boolean }
  ): number {
    return localEngine.markIndexEntry(mainEntry, subentry, options);
  },

  insertIndex(): PageDisplayList[] {
    return localEngine.insertIndex();
  },

  updateIndex(): PageDisplayList[] {
    return localEngine.updateIndex();
  },

  markCitationAuthority(citation: string, category?: 'cases' | 'statutes' | 'rules' | 'other'): void {
    localEngine.markCitationAuthority(citation, category);
  },

  insertTableOfAuthorities(category?: string): PageDisplayList[] {
    return localEngine.insertTableOfAuthorities(category);
  },

  updateTableOfAuthorities(): PageDisplayList[] {
    return localEngine.updateTableOfAuthorities();
  },
};
