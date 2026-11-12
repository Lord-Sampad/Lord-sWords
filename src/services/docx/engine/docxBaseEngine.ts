import { PageDisplayList, CaretRect, RectItem } from '../../tauriDocxService';
import {
  DocPosition,
  SelectionRange,
  TableCellRange,
  DocxDocument,
  Paragraph,
  HistorySnapshot,
  HistoryEntry,
} from '../docxTypes';
import { createCleanDocument, createDefaultParagraph } from '../docxFactory';
import { layoutDocxDocument } from '../docxLayout';
import { hitTestLayout, getCaretRectFromPos } from '../docxHitTest';

export class DocxBaseEngine {
  public document: DocxDocument;
  public caret: DocPosition;
  public selection: SelectionRange | null = null;
  public tableCellSelection: TableCellRange | null = null;
  public pages: PageDisplayList[] = [];

  protected undoStack: HistorySnapshot[] = [];
  protected redoStack: HistorySnapshot[] = [];
  protected lastTypingTime: number = 0;

  constructor() {
    this.document = createCleanDocument();
    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.refreshLayout();
  }

  public pushUndoSnapshot(label: string = 'Edit', isTyping: boolean = false) {
    const now = Date.now();
    if (isTyping && this.undoStack.length > 0) {
      const last = this.undoStack[this.undoStack.length - 1];
      if (last.label === 'Typing' && now - this.lastTypingTime < 1200) {
        this.lastTypingTime = now;
        return;
      }
    }
    if (isTyping) {
      this.lastTypingTime = now;
    }

    this.undoStack.push({
      id: Math.random().toString(36).substring(2, 9),
      label,
      timestamp: now,
      doc: JSON.parse(JSON.stringify(this.document)),
      caret: JSON.parse(JSON.stringify(this.caret)),
    });
    if (this.undoStack.length > 100) this.undoStack.shift();
    this.redoStack = [];
  }

  public undo(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.undoStack.length > 0) {
      const snap = this.undoStack.pop()!;
      this.redoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret)),
      });
      this.document = snap.doc;
      this.caret = snap.caret;
      this.selection = null;
      this.refreshLayout();
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public redo(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.redoStack.length > 0) {
      const snap = this.redoStack.pop()!;
      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret)),
      });
      this.document = snap.doc;
      this.caret = snap.caret;
      this.selection = null;
      this.refreshLayout();
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public undoMultiple(count: number): { caret: CaretRect; pages: PageDisplayList[] } {
    if (count <= 0 || this.undoStack.length === 0) {
      return { caret: this.getCaretRect(), pages: this.pages };
    }
    const steps = Math.min(count, this.undoStack.length);
    for (let i = 0; i < steps; i++) {
      if (this.undoStack.length === 0) break;
      const snap = this.undoStack.pop()!;
      this.redoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret)),
      });
      this.document = snap.doc;
      this.caret = snap.caret;
    }
    this.selection = null;
    this.refreshLayout();
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public redoMultiple(count: number): { caret: CaretRect; pages: PageDisplayList[] } {
    if (count <= 0 || this.redoStack.length === 0) {
      return { caret: this.getCaretRect(), pages: this.pages };
    }
    const steps = Math.min(count, this.redoStack.length);
    for (let i = 0; i < steps; i++) {
      if (this.redoStack.length === 0) break;
      const snap = this.redoStack.pop()!;
      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret)),
      });
      this.document = snap.doc;
      this.caret = snap.caret;
    }
    this.selection = null;
    this.refreshLayout();
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public getUndoHistory(): HistoryEntry[] {
    return [...this.undoStack].reverse().map((s) => ({
      id: s.id,
      label: s.label,
      timestamp: s.timestamp,
    }));
  }

  public getRedoHistory(): HistoryEntry[] {
    return [...this.redoStack].reverse().map((s) => ({
      id: s.id,
      label: s.label,
      timestamp: s.timestamp,
    }));
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public ensureTrailingParagraph(): boolean {
    if (this.document.body.length === 0) {
      this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
      return true;
    }
    const lastBlock = this.document.body[this.document.body.length - 1];
    if (lastBlock.type === 'table' || (lastBlock.type === 'paragraph' && lastBlock.data.is_code_block)) {
      this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
      return true;
    }
    return false;
  }

  public refreshLayout() {
    this.ensureTrailingParagraph();
    this.pages = layoutDocxDocument(this.document);
  }

  public getCaretRect(): CaretRect {
    return getCaretRectFromPos(this.pages, this.caret, this.document);
  }

  public setCaret(pos: DocPosition): CaretRect {
    this.caret = { ...pos };
    return this.getCaretRect();
  }

  public hitTest(pageIdx: number, x: number, y: number): CaretRect {
    this.ensureTrailingParagraph();
    const res = hitTestLayout(this.pages, pageIdx, x, y);

    // If pos points beyond existing blocks:
    if (res.pos.block_idx >= this.document.body.length) {
      this.document.body.push({
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
      this.refreshLayout();
      res.pos.block_idx = this.document.body.length - 1;
      res.pos.run_idx = 0;
      res.pos.char_offset = 0;
      res.pos.table_cell = undefined;
      this.caret = res.pos;
      return this.getCaretRect();
    }

    // If pos has no table_cell, but landed on a table block (e.g. clicked outside the cells):
    const block = this.document.body[res.pos.block_idx];
    if (!res.pos.table_cell && block && block.type === 'table') {
      if (res.pos.block_idx + 1 < this.document.body.length && this.document.body[res.pos.block_idx + 1].type === 'paragraph') {
        res.pos.block_idx += 1;
      } else if (res.pos.block_idx > 0 && this.document.body[res.pos.block_idx - 1].type === 'paragraph') {
        res.pos.block_idx -= 1;
      } else {
        this.document.body.splice(res.pos.block_idx + 1, 0, {
          type: 'paragraph',
          data: createDefaultParagraph(''),
        });
        this.refreshLayout();
        res.pos.block_idx += 1;
      }
      res.pos.run_idx = 0;
      res.pos.char_offset = 0;
      res.pos.table_cell = undefined;
      this.caret = res.pos;
      return this.getCaretRect();
    }

    // If landed on a code block, but click is outside below the code block rect:
    if (block && block.type === 'paragraph' && block.data.is_code_block) {
      const codeRect = this.pages[pageIdx]?.items.find(
        (it): it is ({ type: 'Rect' } & RectItem) =>
          it.type === 'Rect' && it.block_idx === res.pos.block_idx
      );
      if (codeRect && y > codeRect.y + codeRect.height + 4) {
        if (res.pos.block_idx + 1 < this.document.body.length && this.document.body[res.pos.block_idx + 1].type === 'paragraph') {
          res.pos.block_idx += 1;
        } else {
          this.document.body.splice(res.pos.block_idx + 1, 0, {
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          res.pos.block_idx += 1;
        }
        res.pos.run_idx = 0;
        res.pos.char_offset = 0;
        res.pos.table_cell = undefined;
        this.caret = res.pos;
        return this.getCaretRect();
      }
    }

    this.caret = res.pos;
    return res.caret;
  }
}
