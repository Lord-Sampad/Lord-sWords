import {
  ActiveFormattingDto,
  PageDisplayList,
  CaretRect,
} from '../../tauriDocxService';
import {
  DocPosition,
  SelectionRange,
  SelectionRect,
  Paragraph,
  Run,
} from '../docxTypes';
import { pxToPt, measureText } from '../docxUnits';
import { createDefaultRun } from '../docxFactory';
import { DocxBaseEngine } from './docxBaseEngine';

export class DocxSelectionEngine extends DocxBaseEngine {
  private cachedSelectionRects: SelectionRect[] | null = null;
  private cachedSelectionKey: string = '';

  public invalidateSelectionCache() {
    this.cachedSelectionRects = null;
    this.cachedSelectionKey = '';
  }

  public override refreshLayout() {
    super.refreshLayout();
    this.invalidateSelectionCache();
  }

  public setSelection(start: DocPosition, end: DocPosition | null) {
    this.invalidateSelectionCache();
    if (
      !end ||
      (start.block_idx === end.block_idx &&
        start.run_idx === end.run_idx &&
        start.char_offset === end.char_offset &&
        (!start.table_cell ||
          (start.table_cell.row_idx === end.table_cell?.row_idx &&
            start.table_cell.col_idx === end.table_cell?.col_idx)))
    ) {
      this.selection = null;
      return;
    }

    const comparePos = (a: DocPosition, b: DocPosition) => {
      if (a.block_idx !== b.block_idx) return a.block_idx - b.block_idx;
      if (a.table_cell && b.table_cell) {
        if (a.table_cell.row_idx !== b.table_cell.row_idx) {
          return a.table_cell.row_idx - b.table_cell.row_idx;
        }
        if (a.table_cell.col_idx !== b.table_cell.col_idx) {
          return a.table_cell.col_idx - b.table_cell.col_idx;
        }
      }
      if (a.run_idx !== b.run_idx) return a.run_idx - b.run_idx;
      return a.char_offset - b.char_offset;
    };

    if (comparePos(start, end) > 0) {
      this.selection = { start: end, end: start };
    } else {
      this.selection = { start, end };
    }
  }

  public clearSelection() {
    this.selection = null;
    this.invalidateSelectionCache();
  }

  public selectAll() {
    this.invalidateSelectionCache();
    const lastBlock = Math.max(0, this.document.body.length - 1);
    const lastBlockEl = this.document.body[lastBlock];
    let lastRun = 0;
    let lastChar = 0;

    if (lastBlockEl && lastBlockEl.type === 'paragraph') {
      lastRun = Math.max(0, lastBlockEl.data.runs.length - 1);
      lastChar = lastBlockEl.data.runs[lastRun]?.text.length || 0;
    }

    this.selection = {
      start: { block_idx: 0, run_idx: 0, char_offset: 0 },
      end: { block_idx: lastBlock, run_idx: lastRun, char_offset: lastChar },
    };
    this.caret = { ...this.selection.end };
  }

  public getSelectedTableCellRange(): {
    blockIdx: number;
    minRow: number;
    maxRow: number;
    minCol: number;
    maxCol: number;
    isMultiCell: boolean;
  } | null {
    if (!this.selection) return null;
    const { start, end } = this.selection;
    if (
      start.block_idx === end.block_idx &&
      start.table_cell !== undefined &&
      end.table_cell !== undefined
    ) {
      const minRow = Math.min(start.table_cell.row_idx, end.table_cell.row_idx);
      const maxRow = Math.max(start.table_cell.row_idx, end.table_cell.row_idx);
      const minCol = Math.min(start.table_cell.col_idx, end.table_cell.col_idx);
      const maxCol = Math.max(start.table_cell.col_idx, end.table_cell.col_idx);
      return {
        blockIdx: start.block_idx,
        minRow,
        maxRow,
        minCol,
        maxCol,
        isMultiCell: minRow !== maxRow || minCol !== maxCol,
      };
    }
    return null;
  }

  public getSelectedText(): string {
    if (!this.selection) return '';
    const { start, end } = this.selection;
    let result = '';

    for (let bIdx = start.block_idx; bIdx <= end.block_idx; bIdx++) {
      const block = this.document.body[bIdx];
      if (!block) continue;

      if (block.type === 'table') {
        const tbl = block.data;
        const cellRange = this.getSelectedTableCellRange();
        if (cellRange && cellRange.isMultiCell && cellRange.blockIdx === bIdx) {
          for (let r = cellRange.minRow; r <= cellRange.maxRow; r++) {
            const row = tbl.rows[r];
            if (!row) continue;
            for (let c = cellRange.minCol; c <= cellRange.maxCol; c++) {
              const cell = row.cells[c];
              if (cell && cell.paragraphs) {
                const cellText = cell.paragraphs
                  .map((p) => p.runs.map((rn) => rn.text).join(''))
                  .join(' ');
                result += cellText;
              }
              if (c < cellRange.maxCol) result += '\t';
            }
            result += '\n';
          }
          continue;
        }

        const rStart = (bIdx === start.block_idx && start.table_cell) ? start.table_cell.row_idx : 0;
        const rEnd = (bIdx === end.block_idx && end.table_cell) ? end.table_cell.row_idx : tbl.rows.length - 1;

        for (let r = rStart; r <= rEnd; r++) {
          const row = tbl.rows[r];
          if (!row) continue;
          const cStart = (bIdx === start.block_idx && r === rStart && start.table_cell) ? start.table_cell.col_idx : 0;
          const cEnd = (bIdx === end.block_idx && r === rEnd && end.table_cell) ? end.table_cell.col_idx : row.cells.length - 1;

          for (let c = cStart; c <= cEnd; c++) {
            const cell = row.cells[c];
            if (!cell || !cell.paragraphs[0]) continue;
            const p = cell.paragraphs[0];
            const isStartCell = (bIdx === start.block_idx && r === rStart && c === cStart);
            const isEndCell = (bIdx === end.block_idx && r === rEnd && c === cEnd);
            const runStart = isStartCell ? start.run_idx : 0;
            const runEnd = isEndCell ? end.run_idx : p.runs.length - 1;

            for (let rn = runStart; rn <= runEnd; rn++) {
              const run = p.runs[rn];
              if (!run) continue;
              const chStart = (isStartCell && rn === runStart) ? start.char_offset : 0;
              const chEnd = (isEndCell && rn === runEnd) ? end.char_offset : run.text.length;
              result += run.text.substring(chStart, chEnd);
            }
            result += '\t';
          }
          result += '\n';
        }
        continue;
      }

      if (block.type === 'page_break') {
        const curLabel = block.label !== undefined ? block.label : (block.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
        const cStart = bIdx === start.block_idx ? start.char_offset : 0;
        const cEnd = bIdx === end.block_idx ? end.char_offset : curLabel.length;
        result += curLabel.substring(cStart, cEnd);
        if (bIdx < end.block_idx) {
          result += '\n';
        }
        continue;
      }

      if (block.type === 'paragraph') {
        const rStart = bIdx === start.block_idx ? start.run_idx : 0;
        const rEnd = bIdx === end.block_idx ? end.run_idx : block.data.runs.length - 1;

        for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
          const run = block.data.runs[rIdx];
          if (!run) continue;

          const cStart = (bIdx === start.block_idx && rIdx === start.run_idx) ? start.char_offset : 0;
          const cEnd = (bIdx === end.block_idx && rIdx === end.run_idx) ? end.char_offset : run.text.length;

          result += run.text.substring(cStart, cEnd);
        }

        if (bIdx < end.block_idx) {
          result += '\n';
        }
      }
    }

    return result;
  }

  public deleteSelection(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (!this.selection) return { caret: this.getCaretRect(), pages: this.pages };
    this.pushUndoSnapshot('Delete');

    const { start, end } = this.selection;

    if (start.block_idx === end.block_idx) {
      const block = this.document.body[start.block_idx];
      if (block && block.type === 'table') {
        const cellRange = this.getSelectedTableCellRange();
        if (cellRange && cellRange.isMultiCell && cellRange.blockIdx === start.block_idx) {
          for (let r = cellRange.minRow; r <= cellRange.maxRow; r++) {
            const row = block.data.rows[r];
            if (!row) continue;
            for (let c = cellRange.minCol; c <= cellRange.maxCol; c++) {
              const cell = row.cells[c];
              if (cell) {
                cell.paragraphs = [
                  {
                    id: `p-${Date.now()}-${r}-${c}`,
                    alignment: 'left',
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 0,
                    spacing_after_twips: 0,
                    line_spacing_multiplier: 1.15,
                    runs: [createDefaultRun('')],
                  },
                ];
              }
            }
          }
          this.caret = {
            block_idx: cellRange.blockIdx,
            run_idx: 0,
            char_offset: 0,
            table_cell: { row_idx: cellRange.minRow, col_idx: cellRange.minCol },
          };
          this.selection = null;
          this.refreshLayout();
          return { caret: this.getCaretRect(), pages: this.pages };
        }

        const rIdx = start.table_cell?.row_idx ?? 0;
        const cIdx = start.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        if (cell && cell.paragraphs[0]) {
          const p = cell.paragraphs[0];
          if (start.run_idx === end.run_idx) {
            const run = p.runs[start.run_idx];
            if (run) {
              run.text = run.text.substring(0, start.char_offset) + run.text.substring(end.char_offset);
            }
          } else {
            const firstRun = p.runs[start.run_idx];
            if (firstRun) firstRun.text = firstRun.text.substring(0, start.char_offset);
            const lastRun = p.runs[end.run_idx];
            if (lastRun) lastRun.text = lastRun.text.substring(end.char_offset);
            if (end.run_idx > start.run_idx + 1) {
              p.runs.splice(start.run_idx + 1, end.run_idx - start.run_idx - 1);
            }
          }
        }
      } else if (block && block.type === 'paragraph') {
        if (start.run_idx === end.run_idx) {
          const run = block.data.runs[start.run_idx];
          if (run) {
            if (run.bookmark_name || run.link_url) {
              const bm = run.bookmark_name;
              if (bm && this.document.bookmarks) {
                delete this.document.bookmarks[bm];
              }
              block.data.runs.splice(start.run_idx, 1);
              if (block.data.runs.length === 0) {
                block.data.runs.push(createDefaultRun(''));
              }
            } else {
              run.text = run.text.substring(0, start.char_offset) + run.text.substring(end.char_offset);
            }
          }
        } else {
          const firstRun = block.data.runs[start.run_idx];
          if (firstRun) {
            if (firstRun.bookmark_name || firstRun.link_url) {
              const bm = firstRun.bookmark_name;
              if (bm && this.document.bookmarks) delete this.document.bookmarks[bm];
              firstRun.text = '';
            } else {
              firstRun.text = firstRun.text.substring(0, start.char_offset);
            }
          }
          const lastRun = block.data.runs[end.run_idx];
          if (lastRun) {
            if (lastRun.bookmark_name || lastRun.link_url) {
              const bm = lastRun.bookmark_name;
              if (bm && this.document.bookmarks) delete this.document.bookmarks[bm];
              lastRun.text = '';
            } else {
              lastRun.text = lastRun.text.substring(end.char_offset);
            }
          }
          if (end.run_idx > start.run_idx + 1) {
            const removed = block.data.runs.splice(start.run_idx + 1, end.run_idx - start.run_idx - 1);
            for (const r of removed) {
              if (r.bookmark_name && this.document.bookmarks) {
                delete this.document.bookmarks[r.bookmark_name];
              }
            }
          }
          block.data.runs = block.data.runs.filter((r) => r.text.length > 0);
          if (block.data.runs.length === 0) {
            block.data.runs.push(createDefaultRun(''));
          }
        }
      } else if (block && block.type === 'page_break') {
        const curLabel = block.label !== undefined ? block.label : (block.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
        const minOff = Math.min(start.char_offset, end.char_offset);
        const maxOff = Math.max(start.char_offset, end.char_offset);
        block.label = curLabel.substring(0, minOff) + curLabel.substring(maxOff);
      }
    } else {
      const startBlock = this.document.body[start.block_idx];
      const endBlock = this.document.body[end.block_idx];

      if (startBlock && startBlock.type === 'page_break') {
        const curLabel = startBlock.label !== undefined ? startBlock.label : (startBlock.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
        startBlock.label = curLabel.substring(0, start.char_offset);
      } else if (startBlock && startBlock.type === 'paragraph') {
        const startRun = startBlock.data.runs[start.run_idx];
        if (startRun) startRun.text = startRun.text.substring(0, start.char_offset);
        startBlock.data.runs.splice(start.run_idx + 1);
      }

      if (endBlock && endBlock.type === 'page_break') {
        const curLabel = endBlock.label !== undefined ? endBlock.label : (endBlock.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
        endBlock.label = curLabel.substring(end.char_offset);
      } else if (endBlock && endBlock.type === 'paragraph') {
        const endRun = endBlock.data.runs[end.run_idx];
        if (endRun) endRun.text = endRun.text.substring(end.char_offset);
        const remainingEndRuns = endBlock.data.runs.slice(end.run_idx);

        if (startBlock && startBlock.type === 'paragraph') {
          startBlock.data.runs.push(...remainingEndRuns);
        }
      }

      if (startBlock && startBlock.type === 'paragraph' && endBlock && endBlock.type === 'paragraph') {
        this.document.body.splice(start.block_idx + 1, end.block_idx - start.block_idx);
      } else if (end.block_idx > start.block_idx + 1) {
        this.document.body.splice(start.block_idx + 1, end.block_idx - start.block_idx - 1);
      }
    }

    this.caret = { ...start };
    this.selection = null;
    this.refreshLayout();

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public getSelectionRects(): SelectionRect[] {
    if (!this.selection) {
      this.cachedSelectionRects = null;
      return [];
    }
    const { start, end } = this.selection;
    const key = `${start.block_idx}:${start.run_idx}:${start.char_offset}:${start.table_cell?.row_idx}_${start.table_cell?.col_idx}-${end.block_idx}:${end.run_idx}:${end.char_offset}:${end.table_cell?.row_idx}_${end.table_cell?.col_idx}-${this.pages.length}`;
    if (this.cachedSelectionRects && this.cachedSelectionKey === key) {
      return this.cachedSelectionRects;
    }

    const rects: SelectionRect[] = [];

    // 1. Multi-cell table selection handling
    const cellRange = this.getSelectedTableCellRange();
    if (cellRange && cellRange.isMultiCell) {
      for (const page of this.pages) {
        for (const item of page.items) {
          if (
            item.type === 'Rect' &&
            item.block_idx === cellRange.blockIdx &&
            item.table_cell !== undefined
          ) {
            const r = item.table_cell.row_idx;
            const c = item.table_cell.col_idx;
            if (
              r >= cellRange.minRow &&
              r <= cellRange.maxRow &&
              c >= cellRange.minCol &&
              c <= cellRange.maxCol
            ) {
              rects.push({
                page_index: page.page_index,
                x: item.x,
                y: item.y,
                width: item.width,
                height: item.height,
                isTableCell: true,
              });
            }
          }
        }
      }
      this.cachedSelectionRects = rects;
    this.cachedSelectionKey = key;
    return rects;
    }

    for (const page of this.pages) {
      for (const item of page.items) {
        if (item.type !== 'Text' || !item.text) continue;

        if (item.block_idx < start.block_idx || item.block_idx > end.block_idx) continue;

        if (item.table_cell && (start.table_cell || end.table_cell)) {
          const itemR = item.table_cell.row_idx;
          const itemC = item.table_cell.col_idx;
          if (item.block_idx === start.block_idx && start.table_cell) {
            if (itemR < start.table_cell.row_idx) continue;
            if (itemR === start.table_cell.row_idx && itemC < start.table_cell.col_idx) continue;
          }
          if (item.block_idx === end.block_idx && end.table_cell) {
            if (itemR > end.table_cell.row_idx) continue;
            if (itemR === end.table_cell.row_idx && itemC > end.table_cell.col_idx) continue;
          }
        } else {
          if (item.block_idx === start.block_idx && item.run_idx < start.run_idx) continue;
          if (item.block_idx === end.block_idx && item.run_idx > end.run_idx) continue;
        }

        const isStartItem =
          item.block_idx === start.block_idx &&
          (!item.table_cell ||
            !start.table_cell ||
            (item.table_cell.row_idx === start.table_cell.row_idx &&
              item.table_cell.col_idx === start.table_cell.col_idx)) &&
          item.run_idx === start.run_idx;

        const isEndItem =
          item.block_idx === end.block_idx &&
          (!item.table_cell ||
            !end.table_cell ||
            (item.table_cell.row_idx === end.table_cell.row_idx &&
              item.table_cell.col_idx === end.table_cell.col_idx)) &&
          item.run_idx === end.run_idx;

        const itemCharEnd = item.char_start + item.text.length;

        let selStartChar = 0;
        if (isStartItem) {
          if (start.char_offset >= itemCharEnd) continue;
          selStartChar = Math.max(0, start.char_offset - item.char_start);
        }

        let selEndChar = item.text.length;
        if (isEndItem) {
          if (end.char_offset <= item.char_start) continue;
          selEndChar = Math.min(item.text.length, end.char_offset - item.char_start);
        }

        if (selEndChar <= selStartChar) continue;

        const prefixText = item.text.substring(0, selStartChar);
        const prefixWidth = prefixText
          ? measureText(
              prefixText,
              item.font_family,
              pxToPt(item.font_size_px),
              item.bold,
              item.italic
            )
          : 0;
        const selectedText = item.text.substring(selStartChar, selEndChar);
        const selectedWidth =
          selStartChar === 0 && selEndChar === item.text.length && item.width_px > 0
            ? item.width_px
            : measureText(
                selectedText,
                item.font_family,
                pxToPt(item.font_size_px),
                item.bold,
                item.italic
              );

        rects.push({
          page_index: page.page_index,
          x: item.x + prefixWidth,
          y: item.y - item.font_size_px * 0.85,
          width: selectedWidth,
          height: item.font_size_px * 1.25,
        });
      }
    }

    this.cachedSelectionRects = rects;
    this.cachedSelectionKey = key;
    return rects;
  }

  public getActiveFormatting(): ActiveFormattingDto {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      const p = cell?.paragraphs[0];
      const run = p?.runs[this.caret.run_idx] || p?.runs[0];
      return {
        font_name: run?.font_family || 'Calibri',
        font_size: String(run?.font_size_pt || 11),
        bold: Boolean(run?.bold),
        italic: Boolean(run?.italic),
        underline: Boolean(run?.underline),
        strikethrough: Boolean(run?.strikethrough),
        subscript: Boolean(run?.subscript),
        superscript: Boolean(run?.superscript),
        color: run?.color || '#000000',
        highlight: run?.highlight || 'transparent',
        align: p?.alignment || 'left',
        is_bullet_list: false,
        is_ordered_list: false,
        line_spacing: String(p?.line_spacing_multiplier || 1.15),
        heading: p?.style_name || 'Normal',
        text_effect: run?.text_effect || null,
        style: p?.style_name || 'Normal',
        is_code_block: false,
        list_level: 0,
        list_type: null,
      };
    }

    if (block && block.type === 'paragraph') {
      const run = block.data.runs[this.caret.run_idx] || block.data.runs[0];
      return {
        font_name: run?.font_family || 'Calibri',
        font_size: String(run?.font_size_pt || 11),
        bold: Boolean(run?.bold),
        italic: Boolean(run?.italic),
        underline: Boolean(run?.underline),
        strikethrough: Boolean(run?.strikethrough),
        subscript: Boolean(run?.subscript),
        superscript: Boolean(run?.superscript),
        color: run?.color || '#000000',
        highlight: run?.highlight || 'transparent',
        align: block.data.alignment || 'left',
        is_bullet_list: block.data.list_type === 'bullet',
        is_ordered_list: block.data.list_type === 'number',
        line_spacing: String(block.data.line_spacing_multiplier || 1.15),
        heading: block.data.style_name || (block.data.heading_level ? `Heading ${block.data.heading_level}` : 'Normal'),
        text_effect: run?.text_effect || null,
        style: block.data.style_name || 'Normal',
        is_code_block: Boolean(block.data.is_code_block),
        list_level: block.data.list_level || 0,
        list_type: block.data.list_type || null,
        indent_left_inches: block.data.indent_left_twips ? Math.round((block.data.indent_left_twips / 1440) * 10) / 10 : 0,
        indent_right_inches: block.data.indent_right_twips ? Math.round((block.data.indent_right_twips / 1440) * 10) / 10 : 0,
        spacing_before_pt: block.data.spacing_before_twips !== undefined ? Math.round(block.data.spacing_before_twips / 20) : 0,
        spacing_after_pt: block.data.spacing_after_twips !== undefined ? Math.round(block.data.spacing_after_twips / 20) : 8,
      };
    }

    return {
      font_name: 'Calibri',
      font_size: '11',
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      subscript: false,
      superscript: false,
      color: '#000000',
      highlight: 'transparent',
      align: 'left',
      is_bullet_list: false,
      is_ordered_list: false,
      line_spacing: '1.15',
      heading: 'Normal',
      text_effect: null,
      style: 'Normal',
      is_code_block: false,
      list_level: 0,
      list_type: null,
    };
  }

  public selectCurrentBlock() {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      if (p.runs.length === 0) return;
      const lastRun = p.runs[p.runs.length - 1];
      this.setSelection(
        { block_idx: this.caret.block_idx, run_idx: 0, char_offset: 0 },
        { block_idx: this.caret.block_idx, run_idx: p.runs.length - 1, char_offset: lastRun.text.length }
      );
    } else if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const lastRun = p.runs[p.runs.length - 1];
        this.setSelection(
          { block_idx: this.caret.block_idx, run_idx: 0, char_offset: 0, table_cell: { row_idx: rIdx, col_idx: cIdx } },
          { block_idx: this.caret.block_idx, run_idx: p.runs.length - 1, char_offset: lastRun.text.length, table_cell: { row_idx: rIdx, col_idx: cIdx } }
        );
      }
    }
  }

  public selectWordAtCaret() {
    const block = this.document.body[this.caret.block_idx];
    const p = block && block.type === 'paragraph' ? block.data : (block && block.type === 'table' ? block.data.rows[this.caret.table_cell?.row_idx ?? 0]?.cells[this.caret.table_cell?.col_idx ?? 0]?.paragraphs[0] : null);
    if (!p) return;
    const run = p.runs[this.caret.run_idx];
    if (!run || !run.text) return;

    const offset = Math.min(this.caret.char_offset, run.text.length);
    const text = run.text;

    let start = offset;
    while (start > 0 && /\w/.test(text[start - 1])) {
      start--;
    }
    let end = offset;
    while (end < text.length && /\w/.test(text[end])) {
      end++;
    }

    if (start < end) {
      this.setSelection(
        { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: start, table_cell: this.caret.table_cell },
        { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: end, table_cell: this.caret.table_cell }
      );
      this.caret = { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: end, table_cell: this.caret.table_cell };
    }
  }
}
