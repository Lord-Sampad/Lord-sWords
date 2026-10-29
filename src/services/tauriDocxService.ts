import { invoke } from '@tauri-apps/api/core';
import {
  NativeDocxEngine,
  createCleanDocument,
  DocxDocument,
  ptToPx,
  twipsToPx,
  measureText,
  HistoryEntry,
} from './nativeDocxEngine';

export type { HistoryEntry };

export interface PageDisplayList {
  page_index: number;
  width_px: number;
  height_px: number;
  bg_color: string;
  watermark?: WatermarkDisplay | null;
  page_border?: PageBorderDisplay | null;
  header_text: string;
  footer_text: string;
  page_number_text: string;
  page_number_x: number;
  page_number_y: number;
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
  | ({ type: 'Image' } & ImageItem);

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
  color: string;
  highlight?: string | null;
  text_effect?: 'none' | 'shadow' | 'reflection' | 'glow' | 'outline' | null;
  block_idx: number;
  run_idx: number;
  char_start: number;
  width_px: number;
  height_px: number;
  table_cell?: {
    row_idx: number;
    col_idx: number;
  };
}

export interface RectItem {
  x: number;
  y: number;
  width: number;
  height: number;
  fill_color?: string | null;
  stroke_color?: string | null;
  stroke_width: number;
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
}

export interface ImageItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  alt: string;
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
let previewSnapshot: DocxDocument | null = null;

export const TauriDocxService = {
  getEngine(): NativeDocxEngine {
    return localEngine;
  },

  async getPages(): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },

  async getCaret(): Promise<CaretRect> {
    return localEngine.getCaretRect();
  },

  async getFormatting(): Promise<ActiveFormattingDto> {
    return localEngine.getActiveFormatting();
  },

  async insertText(text: string): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    return localEngine.insertText(text);
  },

  async backspace(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    return localEngine.deleteBackspace();
  },

  async deleteForward(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    return localEngine.deleteForward();
  },

  async enter(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    return localEngine.splitParagraph();
  },

  async applyFormat(
    command: string,
    value: string = ''
  ): Promise<{ formatting: ActiveFormattingDto; pages: PageDisplayList[] }> {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.applyFormat(command, value);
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
    preset?: string
  ): Promise<PageDisplayList[]> {
    return localEngine.insertTable(rows, cols, preset);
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

  async insertImage(src: string): Promise<PageDisplayList[]> {
    const pages = localEngine.insertImage(src);
    return pages;
  },

  async insertHtml(html: string): Promise<PageDisplayList[]> {
    return localEngine.insertHtml(html);
  },

  async insertPageBreak(): Promise<PageDisplayList[]> {
    return localEngine.insertPageBreak();
  },

  async insertBlankPage(): Promise<PageDisplayList[]> {
    return localEngine.insertBlankPage();
  },

  async insertColumnBreak(): Promise<PageDisplayList[]> {
    return localEngine.insertPageBreak();
  },

  async setParagraphIndent(type: 'left' | 'right', val: number): Promise<PageDisplayList[]> {
    localEngine.pushUndoSnapshot();
    const block = localEngine.document.body[localEngine.caret.block_idx];
    if (block && block.type === 'paragraph') {
      if (type === 'left') block.data.indent_left_twips = Math.round(val * 1440);
      else block.data.indent_right_twips = Math.round(val * 1440);
      localEngine.refreshLayout();
    }
    return localEngine.pages;
  },

  async setParagraphSpacing(type: 'before' | 'after', val: number): Promise<PageDisplayList[]> {
    localEngine.pushUndoSnapshot();
    const block = localEngine.document.body[localEngine.caret.block_idx];
    if (block && block.type === 'paragraph') {
      if (type === 'before') block.data.spacing_before_twips = Math.round(val * 20);
      else block.data.spacing_after_twips = Math.round(val * 20);
      localEngine.refreshLayout();
    }
    return localEngine.pages;
  },

  async sortParagraphs(ascending: boolean = true): Promise<PageDisplayList[]> {
    localEngine.pushUndoSnapshot();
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
    localEngine.pushUndoSnapshot();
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

  findText(query: string, matchCase?: boolean, forward?: boolean): { found: boolean; caret?: CaretRect } {
    return localEngine.findText(query, matchCase, forward);
  },

  replaceText(findText: string, replaceText: string, replaceAll?: boolean, matchCase?: boolean): { count: number; pages: PageDisplayList[] } {
    return localEngine.replaceText(findText, replaceText, replaceAll, matchCase);
  },

  replaceWord(oldWord: string, newWord: string, replaceAll?: boolean): PageDisplayList[] {
    return localEngine.replaceWord(oldWord, newWord, replaceAll);
  },

  selectWordAtCaret(): CaretRect {
    localEngine.selectWordAtCaret();
    return localEngine.getCaretRect();
  },

  selectCurrentBlock(): void {
    localEngine.selectCurrentBlock();
  },

  async previewFont(fontFamily: string): Promise<PageDisplayList[]> {
    if (!previewSnapshot) {
      previewSnapshot = JSON.parse(JSON.stringify(localEngine.document));
    } else {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
    }
    const block = localEngine.document.body[localEngine.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const run = block.data.runs[localEngine.caret.run_idx];
      if (run) run.font_family = fontFamily;
      localEngine.refreshLayout();
    }
    return localEngine.pages;
  },

  async previewFontSize(fontSize: string): Promise<PageDisplayList[]> {
    if (!previewSnapshot) {
      previewSnapshot = JSON.parse(JSON.stringify(localEngine.document));
    } else {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
    }
    const block = localEngine.document.body[localEngine.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const run = block.data.runs[localEngine.caret.run_idx];
      if (run) run.font_size_pt = parseFloat(fontSize) || 11;
      localEngine.refreshLayout();
    }
    return localEngine.pages;
  },

  setTextEffect(effectType: string): PageDisplayList[] {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.setTextEffect(effectType);
  },

  applyStyle(styleName: string): { caret: CaretRect; pages: PageDisplayList[]; formatting: ActiveFormattingDto } {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.applyStyle(styleName, true);
  },

  commitPreview(): void {
    previewSnapshot = null;
  },

  async previewStyle(styleName: string): Promise<PageDisplayList[]> {
    if (!previewSnapshot) {
      previewSnapshot = JSON.parse(JSON.stringify(localEngine.document));
    } else {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
    }
    localEngine.applyStyle(styleName, false);
    return localEngine.pages;
  },

  async revertPreview(): Promise<{ pages: PageDisplayList[]; formatting: ActiveFormattingDto } | null> {
    if (!previewSnapshot) {
      return null;
    }
    localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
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
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.setTheme(theme);
  },

  async setStyleSet(styleSetId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.setStyleSet(styleSetId);
  },

  async setColorPalette(paletteId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.setColorPalette(paletteId);
  },

  async setFontPairing(pairingId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.setFontPairing(pairingId);
  },

  async setDocParagraphSpacing(spacingId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.setDocParagraphSpacing(spacingId);
  },

  async setEffectsTheme(effectsId: string): Promise<PageDisplayList[]> {
    if (previewSnapshot) {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
      previewSnapshot = null;
    }
    return localEngine.setEffectsTheme(effectsId);
  },

  async insertSampleDesignDocument(): Promise<PageDisplayList[]> {
    previewSnapshot = null;
    return localEngine.insertSampleDesignDocument();
  },

  async previewTheme(themeId: string): Promise<PageDisplayList[]> {
    if (!previewSnapshot) {
      previewSnapshot = JSON.parse(JSON.stringify(localEngine.document));
    } else {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
    }
    return localEngine.setTheme(themeId, false);
  },

  async previewStyleSet(styleSetId: string): Promise<PageDisplayList[]> {
    if (!previewSnapshot) {
      previewSnapshot = JSON.parse(JSON.stringify(localEngine.document));
    } else {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
    }
    return localEngine.setStyleSet(styleSetId, false);
  },

  async previewColorPalette(paletteId: string): Promise<PageDisplayList[]> {
    if (!previewSnapshot) {
      previewSnapshot = JSON.parse(JSON.stringify(localEngine.document));
    } else {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
    }
    return localEngine.setColorPalette(paletteId, false);
  },

  async previewFontPairing(pairingId: string): Promise<PageDisplayList[]> {
    if (!previewSnapshot) {
      previewSnapshot = JSON.parse(JSON.stringify(localEngine.document));
    } else {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
    }
    return localEngine.setFontPairing(pairingId, false);
  },

  async previewDocParagraphSpacing(spacingId: string): Promise<PageDisplayList[]> {
    if (!previewSnapshot) {
      previewSnapshot = JSON.parse(JSON.stringify(localEngine.document));
    } else {
      localEngine.document = JSON.parse(JSON.stringify(previewSnapshot));
    }
    return localEngine.setDocParagraphSpacing(spacingId, false);
  },

  async setPageColor(color: string): Promise<PageDisplayList[]> {
    return localEngine.setPageColor(color);
  },

  async loadHtml(html: string, title: string = 'Document1'): Promise<PageDisplayList[]> {
    return localEngine.loadHtml(html, title);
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
      } catch (e) {
        console.warn('Tauri docx_open_file invoke failed:', e);
      }
    }
    return localEngine.pages;
  },

  // SmartArt, Chart & Picture Placeholders
  async insertSmartArt(layout?: string, theme?: string): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async updateActiveSmartArt(layout?: string, theme?: string): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async updateSmartArtItems(items: any[]): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async addSmartArtShape(): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async promoteSmartArtItem(): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async demoteSmartArtItem(): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async resetSmartArt(): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async insertChart(type?: string): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async updateActiveChart(...args: any[]): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async applyPictureStyle(styleId: string): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async applyPictureBorder(color: string, width?: number, style?: string): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async applyPictureEffect(effectId: string): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async applyPictureCorrection(brightness: number, contrast: number): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async applyPictureColor(preset: string): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async applyPictureArtisticEffect(effectId: string): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async resetPicture(): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },
  async changePicture(newSrc: string): Promise<PageDisplayList[]> {
    const block = localEngine.document.body.find((b) => b.type === 'image');
    if (block && block.type === 'image') {
      block.data.src = newSrc;
      localEngine.refreshLayout();
    }
    return localEngine.pages;
  },
  async setPictureAltText(alt: string): Promise<void> {
    const block = localEngine.document.body.find((b) => b.type === 'image');
    if (block && block.type === 'image') {
      block.data.alt = alt;
    }
  },
  async setPictureDimensions(width?: number, height?: number): Promise<PageDisplayList[]> {
    const block = localEngine.document.body.find((b) => b.type === 'image');
    if (block && block.type === 'image') {
      if (width) block.data.width_px = width;
      if (height) block.data.height_px = height;
      localEngine.refreshLayout();
    }
    return localEngine.pages;
  },
  async applyPictureCrop(type: string, value?: any): Promise<PageDisplayList[]> {
    return localEngine.pages;
  },

  async undo(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    if (isTauriEnvironment()) {
      try {
        const pages = await invoke<PageDisplayList[]>('docx_undo');
        const caret = await invoke<CaretRect>('docx_get_caret');
        return { caret, pages };
      } catch (e) {
        console.warn('Tauri docx_undo failed, using localEngine:', e);
      }
    }
    return localEngine.undo();
  },

  async redo(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    if (isTauriEnvironment()) {
      try {
        const pages = await invoke<PageDisplayList[]>('docx_redo');
        const caret = await invoke<CaretRect>('docx_get_caret');
        return { caret, pages };
      } catch (e) {
        console.warn('Tauri docx_redo failed, using localEngine:', e);
      }
    }
    return localEngine.redo();
  },

  async undoMultiple(count: number): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    if (isTauriEnvironment()) {
      try {
        const pages = await invoke<PageDisplayList[]>('docx_undo_multiple', { count });
        const caret = await invoke<CaretRect>('docx_get_caret');
        return { caret, pages };
      } catch (e) {
        console.warn('Tauri docx_undo_multiple failed, using localEngine:', e);
      }
    }
    return localEngine.undoMultiple(count);
  },

  async redoMultiple(count: number): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    if (isTauriEnvironment()) {
      try {
        const pages = await invoke<PageDisplayList[]>('docx_redo_multiple', { count });
        const caret = await invoke<CaretRect>('docx_get_caret');
        return { caret, pages };
      } catch (e) {
        console.warn('Tauri docx_redo_multiple failed, using localEngine:', e);
      }
    }
    return localEngine.redoMultiple(count);
  },

  async getUndoHistory(): Promise<HistoryEntry[]> {
    if (isTauriEnvironment()) {
      try {
        return await invoke<HistoryEntry[]>('docx_get_undo_history');
      } catch (e) {
        // fallback
      }
    }
    return localEngine.getUndoHistory();
  },

  async getRedoHistory(): Promise<HistoryEntry[]> {
    if (isTauriEnvironment()) {
      try {
        return await invoke<HistoryEntry[]>('docx_get_redo_history');
      } catch (e) {
        // fallback
      }
    }
    return localEngine.getRedoHistory();
  },

  canUndo(): boolean {
    return localEngine.canUndo();
  },

  canRedo(): boolean {
    return localEngine.canRedo();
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

  getSelectedText(): string {
    return localEngine.getSelectedText();
  },

  deleteSelection(): { caret: CaretRect; pages: PageDisplayList[] } {
    return localEngine.deleteSelection();
  },
};
