import { PageDisplayList, CaretRect } from '../../tauriDocxService';
import { TableBlock, TableCell, TableRow, Paragraph } from '../docxTypes';
import { createDefaultParagraph, createDefaultRun } from '../docxFactory';
import { DocxFormattingEngine } from './docxFormattingEngine';

export class DocxTableEngine extends DocxFormattingEngine {
  public insertTable(
    rows: number,
    cols: number,
    preset: string = 'plain_grid',
    themeColor: string = '#185ABD'
  ): PageDisplayList[] {
    this.pushUndoSnapshot();
    const tableRows: TableRow[] = [];
    for (let r = 0; r < rows; r++) {
      const cells: TableCell[] = [];
      for (let c = 0; c < cols; c++) {
        cells.push({
          id: `cell-${Date.now()}-${r}-${c}`,
          paragraphs: [createDefaultParagraph('')],
          width_twips: 2880,
          border_color: '#CBD5E1',
          border_width_pt: 1,
        });
      }
      tableRows.push({
        id: `row-${Date.now()}-${r}`,
        cells,
      });
    }

    const targetIdx = this.caret.block_idx + 1;
    this.document.body.splice(targetIdx, 0, {
      type: 'table',
      data: {
        id: `tbl-${Date.now()}`,
        rows: tableRows,
        alignment: 'left',
        theme_color: themeColor,
        style_preset: preset,
        border_type: 'all',
        style_options: {
          headerRow: true,
          bandedRows: true,
          firstColumn: false,
          totalRow: false,
          lastColumn: false,
          bandedColumns: false,
        },
      },
    });

    if (targetIdx + 1 >= this.document.body.length) {
      this.document.body.splice(targetIdx + 1, 0, {
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
    }

    this.caret = {
      block_idx: targetIdx,
      run_idx: 0,
      char_offset: 0,
      table_cell: { row_idx: 0, col_idx: 0 },
    };
    this.refreshLayout();
    return this.pages;
  }

  public isCaretInTable(): boolean {
    const block = this.document.body[this.caret.block_idx];
    return Boolean(block && block.type === 'table' && this.caret.table_cell !== undefined);
  }

  public deselectTable(): CaretRect {
    if (!this.isCaretInTable()) {
      return this.getCaretRect();
    }
    const currentBlockIdx = this.caret.block_idx;
    let targetBlockIdx = -1;
    for (let i = currentBlockIdx + 1; i < this.document.body.length; i++) {
      if (this.document.body[i].type === 'paragraph') {
        targetBlockIdx = i;
        break;
      }
    }
    if (targetBlockIdx === -1) {
      for (let i = currentBlockIdx - 1; i >= 0; i--) {
        if (this.document.body[i].type === 'paragraph') {
          targetBlockIdx = i;
          break;
        }
      }
    }
    if (targetBlockIdx === -1) {
      this.document.body.splice(currentBlockIdx + 1, 0, {
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
      this.refreshLayout();
      targetBlockIdx = currentBlockIdx + 1;
    }

    this.caret = {
      block_idx: targetBlockIdx,
      run_idx: 0,
      char_offset: 0,
      table_cell: undefined,
    };
    this.clearSelection();
    return this.getCaretRect();
  }

  public navigateTableCell(direction: 'next' | 'prev'): CaretRect {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rows = block.data.rows;
      let rIdx = this.caret.table_cell?.row_idx ?? 0;
      let cIdx = this.caret.table_cell?.col_idx ?? 0;

      if (direction === 'next') {
        if (cIdx + 1 < (rows[rIdx]?.cells.length ?? 0)) {
          cIdx += 1;
        } else if (rIdx + 1 < rows.length) {
          rIdx += 1;
          cIdx = 0;
        } else {
          this.insertTableRow('below');
          rIdx += 1;
          cIdx = 0;
        }
      } else {
        if (cIdx > 0) {
          cIdx -= 1;
        } else if (rIdx > 0) {
          rIdx -= 1;
          cIdx = Math.max(0, rows[rIdx].cells.length - 1);
        }
      }

      this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.getCaretRect();
  }

  public getActiveTableBlock(): { block: { type: 'table'; data: TableBlock }; blockIdx: number } | null {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      if (!this.caret.table_cell && block.data.rows.length > 0 && block.data.rows[0].cells.length > 0) {
        this.caret.table_cell = { row_idx: 0, col_idx: 0 };
      }
      return { block: block as { type: 'table'; data: TableBlock }, blockIdx: this.caret.block_idx };
    }
    if (this.caret.table_cell !== undefined) {
      for (let i = 0; i < this.document.body.length; i++) {
        const b = this.document.body[i];
        if (b && b.type === 'table') {
          this.caret.block_idx = i;
          return { block: b as { type: 'table'; data: TableBlock }, blockIdx: i };
        }
      }
    }
    // Search nearest table in document
    for (let i = 0; i < this.document.body.length; i++) {
      const b = this.document.body[i];
      if (b && b.type === 'table') {
        this.caret.block_idx = i;
        if (!this.caret.table_cell && b.data.rows.length > 0 && b.data.rows[0].cells.length > 0) {
          this.caret.table_cell = { row_idx: 0, col_idx: 0 };
        }
        return { block: b as { type: 'table'; data: TableBlock }, blockIdx: i };
      }
    }
    return null;
  }

  public insertTableRow(position: 'above' | 'below' = 'below'): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const colCount = block.data.rows[0].cells.length;
      const currentRIdx = this.caret.table_cell?.row_idx ?? (position === 'above' ? 0 : block.data.rows.length - 1);
      const newCells: TableCell[] = Array.from({ length: colCount }, (_, i) => ({
        id: `cell-${Date.now()}-${i}`,
        paragraphs: [createDefaultParagraph('')],
        width_twips: 2880,
        border_color: '#CBD5E1',
        border_width_pt: 1,
      }));

      const newRow: TableRow = {
        id: `row-${Date.now()}`,
        cells: newCells,
      };

      const targetIdx = position === 'above' ? currentRIdx : currentRIdx + 1;
      block.data.rows.splice(targetIdx, 0, newRow);
      this.caret.table_cell = {
        row_idx: targetIdx,
        col_idx: this.caret.table_cell?.col_idx ?? 0,
      };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.pages;
  }

  public insertTableColumn(position: 'left' | 'right' = 'right'): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const currentCIdx = this.caret.table_cell?.col_idx ?? (position === 'left' ? 0 : block.data.rows[0].cells.length - 1);
      const targetCIdx = position === 'left' ? currentCIdx : currentCIdx + 1;

      for (let r = 0; r < block.data.rows.length; r++) {
        const newCell: TableCell = {
          id: `cell-${Date.now()}-${r}`,
          paragraphs: [createDefaultParagraph('')],
          width_twips: 2880,
          border_color: '#CBD5E1',
          border_width_pt: 1,
        };
        block.data.rows[r].cells.splice(targetCIdx, 0, newCell);
      }

      this.caret.table_cell = {
        row_idx: this.caret.table_cell?.row_idx ?? 0,
        col_idx: targetCIdx,
      };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.pages;
  }

  public deleteTableRow(): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      if (block.data.rows.length > 1) {
        this.pushUndoSnapshot();
        const currentRIdx = this.caret.table_cell?.row_idx ?? (block.data.rows.length - 1);
        block.data.rows.splice(currentRIdx, 1);
        const newRIdx = Math.min(currentRIdx, block.data.rows.length - 1);
        this.caret.table_cell = {
          row_idx: newRIdx,
          col_idx: Math.min(this.caret.table_cell?.col_idx ?? 0, block.data.rows[newRIdx].cells.length - 1),
        };
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
        this.refreshLayout();
      } else {
        return this.deleteTable();
      }
    }
    return this.pages;
  }

  public deleteTableColumn(): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      if (block.data.rows[0].cells.length > 1) {
        this.pushUndoSnapshot();
        const currentCIdx = this.caret.table_cell?.col_idx ?? (block.data.rows[0].cells.length - 1);
        for (const row of block.data.rows) {
          row.cells.splice(currentCIdx, 1);
        }
        const newCIdx = Math.min(currentCIdx, block.data.rows[0].cells.length - 1);
        this.caret.table_cell = {
          row_idx: Math.min(this.caret.table_cell?.row_idx ?? 0, block.data.rows.length - 1),
          col_idx: newCIdx,
        };
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
        this.refreshLayout();
      } else {
        return this.deleteTable();
      }
    }
    return this.pages;
  }

  public deleteTable(): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      this.pushUndoSnapshot();
      this.document.body.splice(tableInfo.blockIdx, 1);
      this.caret.table_cell = undefined;
      this.caret.block_idx = Math.max(0, tableInfo.blockIdx - 1);
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      if (this.document.body.length === 0) {
        this.document.body.push({
          type: 'paragraph',
          data: createDefaultParagraph(''),
        });
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public setTableCellShading(color: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell) {
        cell.shading = color === 'transparent' ? null : color;
        this.refreshLayout();
      }
    }
    return this.pages;
  }

  public setTableCellAlignment(align: 'left' | 'center' | 'right'): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell) {
        for (const p of cell.paragraphs) {
          p.alignment = align;
        }
        this.refreshLayout();
      }
    }
    return this.pages;
  }

  public setTableBorders(borderType: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.border_type = borderType;
      const numRows = block.data.rows.length;
      for (let r = 0; r < numRows; r++) {
        const row = block.data.rows[r];
        const numCols = row.cells.length;
        for (let c = 0; c < numCols; c++) {
          const cell = row.cells[c];
          let edges: { top?: boolean; bottom?: boolean; left?: boolean; right?: boolean } | null = null;
          let bColor = '#CBD5E1';
          let bWidth = 1;

          if (borderType === 'none') {
            edges = { top: false, bottom: false, left: false, right: false };
            bColor = 'transparent';
            bWidth = 0;
          } else if (borderType === 'all') {
            edges = { top: true, bottom: true, left: true, right: true };
            bColor = '#CBD5E1';
            bWidth = 1;
          } else if (borderType === 'outside') {
            edges = { top: r === 0, bottom: r === numRows - 1, left: c === 0, right: c === numCols - 1 };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'thick_outside') {
            edges = { top: r === 0, bottom: r === numRows - 1, left: c === 0, right: c === numCols - 1 };
            bColor = '#0F172A';
            bWidth = 2.5;
          } else if (borderType === 'top') {
            edges = { top: r === 0, bottom: false, left: false, right: false };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'bottom') {
            edges = { top: false, bottom: r === numRows - 1, left: false, right: false };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'left') {
            edges = { top: false, bottom: false, left: c === 0, right: false };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'right') {
            edges = { top: false, bottom: false, left: false, right: c === numCols - 1 };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'top_bottom') {
            edges = { top: r === 0, bottom: r === numRows - 1, left: false, right: false };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'inside') {
            edges = { top: r > 0, bottom: r < numRows - 1, left: c > 0, right: c < numCols - 1 };
            bColor = '#CBD5E1';
            bWidth = 1;
          } else if (borderType === 'inside_horizontal') {
            edges = { top: r > 0, bottom: r < numRows - 1, left: false, right: false };
            bColor = '#CBD5E1';
            bWidth = 1;
          } else if (borderType === 'inside_vertical') {
            edges = { top: false, bottom: false, left: c > 0, right: c < numCols - 1 };
            bColor = '#CBD5E1';
            bWidth = 1;
          } else {
            edges = { top: true, bottom: true, left: true, right: true };
          }

          cell.border_edges = edges;
          cell.border_color = bColor;
          cell.border_width_pt = bWidth;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public formatTable(preset: string, themeColor?: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.style_preset = preset;
      if (themeColor) block.data.theme_color = themeColor;
      if (block.data.rows && block.data.rows.length > 0) {
        for (const cell of block.data.rows[0].cells) {
          cell.shading = null;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateTableStyleOptions(options: any, themeColor?: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.style_options = {
        ...(block.data.style_options || {}),
        ...options,
      };
      if (themeColor) block.data.theme_color = themeColor;
      this.refreshLayout();
    }
    return this.pages;
  }

  public setTableThemeColor(color: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.theme_color = color;
      if (block.data.rows && block.data.rows.length > 0) {
        for (const cell of block.data.rows[0].cells) {
          cell.shading = null;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }
}
