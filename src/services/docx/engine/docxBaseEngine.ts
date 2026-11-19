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
import { parallelServicePipeline } from '../../microservices';

export class DocxBaseEngine {
  public document: DocxDocument;
  public caret: DocPosition;
  public selection: SelectionRange | null = null;
  public tableCellSelection: TableCellRange | null = null;
  public pages: PageDisplayList[] = [];

  protected undoStack: HistorySnapshot[] = [];
  protected redoStack: HistorySnapshot[] = [];
  protected lastTypingTime: number = 0;
  protected activeTypingBatch: {
    startDoc: DocxDocument;
    startCaret: DocPosition;
    lastTime: number;
    charCount: number;
  } | null = null;

  constructor() {
    this.document = createCleanDocument();
    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.refreshLayout();
  }

  public getUndoStack(): HistorySnapshot[] {
    return [...this.undoStack];
  }

  public getRedoStack(): HistorySnapshot[] {
    return [...this.redoStack];
  }

  public setUndoStack(stack: HistorySnapshot[]) {
    this.undoStack = [...stack];
    this.activeTypingBatch = null;
  }

  public setRedoStack(stack: HistorySnapshot[]) {
    this.redoStack = [...stack];
  }

  public clearHistory() {
    this.undoStack = [];
    this.redoStack = [];
    this.activeTypingBatch = null;
  }

  public pushUndoSnapshot(label: string = 'Edit', isTyping: boolean = false, isWordBoundary: boolean = false) {
    const now = Date.now();

    if (!isTyping) {
      // Finalize and commit any open typing batch before recording a non-typing operation
      if (this.activeTypingBatch) {
        this.undoStack.push({
          id: Math.random().toString(36).substring(2, 9),
          label: 'Typing',
          timestamp: this.activeTypingBatch.lastTime,
          doc: this.activeTypingBatch.startDoc,
          caret: this.activeTypingBatch.startCaret,
        });
        this.activeTypingBatch = null;
      }

      const clonedDoc = parallelServicePipeline.fastClone(this.document);
      const clonedCaret = parallelServicePipeline.fastClone(this.caret);

      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label,
        timestamp: now,
        doc: clonedDoc,
        caret: clonedCaret,
      });
      if (this.undoStack.length > 150) this.undoStack.shift();
      this.redoStack = [];
      parallelServicePipeline.recordSnapshotMetrics(label, this.undoStack.length);
      return;
    }

    // Word-aware & pause-aware typing snapshot architecture (MS Word style)
    if (!this.activeTypingBatch) {
      // Start a new typing batch: snapshot document BEFORE the first character is inserted
      this.activeTypingBatch = {
        startDoc: parallelServicePipeline.fastClone(this.document),
        startCaret: parallelServicePipeline.fastClone(this.caret),
        lastTime: now,
        charCount: 1,
      };
      this.redoStack = [];
      return;
    }

    const elapsed = now - this.activeTypingBatch.lastTime;
    this.activeTypingBatch.lastTime = now;
    this.activeTypingBatch.charCount++;

    // Commit batch on word boundaries (space, punctuation, newline), pause > 650ms, or 20 characters
    if (isWordBoundary || elapsed > 650 || this.activeTypingBatch.charCount >= 20) {
      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: 'Typing',
        timestamp: now,
        doc: this.activeTypingBatch.startDoc,
        caret: this.activeTypingBatch.startCaret,
      });
      if (this.undoStack.length > 150) this.undoStack.shift();
      this.redoStack = [];

      // Next typing batch starts from current clean document state
      this.activeTypingBatch = {
        startDoc: parallelServicePipeline.fastClone(this.document),
        startCaret: parallelServicePipeline.fastClone(this.caret),
        lastTime: now,
        charCount: 0,
      };
      parallelServicePipeline.recordSnapshotMetrics('Typing', this.undoStack.length);
    }
  }

  public undo(): { caret: CaretRect; pages: PageDisplayList[] } {
    // 1. If currently inside an uncommitted typing batch, revert to its start
    if (this.activeTypingBatch) {
      const snapDoc = this.activeTypingBatch.startDoc;
      const snapCaret = this.activeTypingBatch.startCaret;
      this.activeTypingBatch = null;

      const clonedCurrentDoc = parallelServicePipeline.fastClone(this.document);
      const clonedCurrentCaret = parallelServicePipeline.fastClone(this.caret);
      this.redoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: 'Typing',
        timestamp: Date.now(),
        doc: clonedCurrentDoc,
        caret: clonedCurrentCaret,
      });

      this.document = parallelServicePipeline.fastClone(snapDoc);
      this.caret = parallelServicePipeline.fastClone(snapCaret);
      this.selection = null;
      this.refreshLayout();
      parallelServicePipeline.recordSnapshotMetrics('Undo: Typing', this.undoStack.length);
      return { caret: this.getCaretRect(), pages: this.pages };
    }

    // 2. Otherwise pop from the undo stack
    if (this.undoStack.length > 0) {
      const snap = this.undoStack.pop()!;
      const clonedDoc = parallelServicePipeline.fastClone(this.document);
      const clonedCaret = parallelServicePipeline.fastClone(this.caret);
      this.redoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: clonedDoc,
        caret: clonedCaret,
      });
      this.document = parallelServicePipeline.fastClone(snap.doc);
      this.caret = parallelServicePipeline.fastClone(snap.caret);
      this.selection = null;
      this.refreshLayout();
      parallelServicePipeline.recordSnapshotMetrics(`Undo: ${snap.label}`, this.undoStack.length);
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public redo(): { caret: CaretRect; pages: PageDisplayList[] } {
    this.activeTypingBatch = null;

    if (this.redoStack.length > 0) {
      const snap = this.redoStack.pop()!;
      const clonedDoc = parallelServicePipeline.fastClone(this.document);
      const clonedCaret = parallelServicePipeline.fastClone(this.caret);
      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: clonedDoc,
        caret: clonedCaret,
      });
      this.document = parallelServicePipeline.fastClone(snap.doc);
      this.caret = parallelServicePipeline.fastClone(snap.caret);
      this.selection = null;
      this.refreshLayout();
      parallelServicePipeline.recordSnapshotMetrics(`Redo: ${snap.label}`, this.undoStack.length);
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public undoMultiple(count: number): { caret: CaretRect; pages: PageDisplayList[] } {
    if (count <= 0) {
      return { caret: this.getCaretRect(), pages: this.pages };
    }
    let remaining = count;
    if (this.activeTypingBatch) {
      this.undo();
      remaining--;
    }
    for (let i = 0; i < remaining; i++) {
      if (this.undoStack.length === 0) break;
      this.undo();
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public redoMultiple(count: number): { caret: CaretRect; pages: PageDisplayList[] } {
    if (count <= 0 || this.redoStack.length === 0) {
      return { caret: this.getCaretRect(), pages: this.pages };
    }
    const steps = Math.min(count, this.redoStack.length);
    for (let i = 0; i < steps; i++) {
      this.redo();
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public getUndoHistory(): HistoryEntry[] {
    const history: HistoryEntry[] = [];
    if (this.activeTypingBatch) {
      history.push({
        id: 'active-typing',
        label: 'Typing',
        timestamp: this.activeTypingBatch.lastTime,
      });
    }
    const fromStack = [...this.undoStack].reverse().map((s) => ({
      id: s.id,
      label: s.label,
      timestamp: s.timestamp,
    }));
    return [...history, ...fromStack];
  }

  public getRedoHistory(): HistoryEntry[] {
    return [...this.redoStack].reverse().map((s) => ({
      id: s.id,
      label: s.label,
      timestamp: s.timestamp,
    }));
  }

  public canUndo(): boolean {
    return this.activeTypingBatch !== null || this.undoStack.length > 0;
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
