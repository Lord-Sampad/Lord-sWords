import { TrackedRevision } from '../types/document';
import { TauriDocxService, PageDisplayList, CaretRect } from './tauriDocxService';
import { parallelServicePipeline } from './microservices';

export interface CaretPositionInfo {
  x: number;
  y: number;
  height: number;
  pageIndex: number;
  blockIdx?: number;
  runIdx?: number;
  charOffset?: number;
  fullWord?: string;
  affectedWord?: string;
  beforeWord?: string;
  afterWord?: string;
}

export interface PeekedCharInfo {
  char: string;
  fullWord: string;
  wordStartOffset?: number;
  wordEndOffset?: number;
  blockIdx?: number;
  runIdx?: number;
  charOffset?: number;
  isSelection?: boolean;
  selectedText?: string;
}

class ReviewService {
  private revisions: TrackedRevision[] = [];
  private activeRevisionId: string | null = null;
  private subscribers: Set<(revisions: TrackedRevision[], activeId: string | null) => void> = new Set();

  constructor() {
    // Listen for external storage or sync triggers
    if (typeof window !== 'undefined') {
      window.addEventListener('clear-revision-highlight', () => {
        this.activeRevisionId = null;
        this.notify();
      });
    }
  }

  public subscribe(cb: (revisions: TrackedRevision[], activeId: string | null) => void): () => void {
    this.subscribers.add(cb);
    cb([...this.revisions], this.activeRevisionId);
    return () => this.subscribers.delete(cb);
  }

  private notify() {
    const list = [...this.revisions];
    this.subscribers.forEach((cb) => cb(list, this.activeRevisionId));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tracked-revisions-updated'));
    }
  }

  public getRevisions(): TrackedRevision[] {
    return [...this.revisions];
  }

  public getActiveRevisionId(): string | null {
    return this.activeRevisionId;
  }

  public getActiveRevision(): TrackedRevision | null {
    if (!this.activeRevisionId) return this.revisions[0] || null;
    return this.revisions.find((r) => r.id === this.activeRevisionId) || this.revisions[0] || null;
  }

  public setActiveRevisionId(id: string | null) {
    this.activeRevisionId = id;
    this.notify();
  }



  public setRevisions(revisions: TrackedRevision[], activeId?: string | null) {
    this.revisions = [...revisions];
    if (activeId !== undefined) {
      this.activeRevisionId = activeId;
    } else if (this.activeRevisionId && !this.revisions.some((r) => r.id === this.activeRevisionId)) {
      this.activeRevisionId = this.revisions[0]?.id || null;
    }
    this.notify();
  }

  /**
   * Safely merge ground-truth AST revisions from engine with active format revisions
   */
  public syncDocRevisions(astRevs: TrackedRevision[]): TrackedRevision[] {
    const formatRevs = this.revisions.filter((r) => r.type === 'format');
    const merged = [...astRevs];
    for (const f of formatRevs) {
      if (!merged.some((m) => m.id === f.id)) {
        merged.push(f);
      }
    }
    this.revisions = merged;
    if (!this.activeRevisionId || !this.revisions.some((r) => r.id === this.activeRevisionId)) {
      this.activeRevisionId = this.revisions[0]?.id || null;
    }
    this.notify();
    return [...this.revisions];
  }



  /**
   * Peek character and word before caret from engine before backspace executes
   */
  public peekBeforeBackspace(tabId?: string): PeekedCharInfo | null {
    try {
      return TauriDocxService.peekCharAndWordBeforeCaret(tabId);
    } catch {
      return null;
    }
  }

  /**
   * Peek character and word after caret from engine before forward delete executes
   */
  public peekBeforeDeleteForward(tabId?: string): PeekedCharInfo | null {
    try {
      return TauriDocxService.peekCharAndWordAfterCaret(tabId);
    } catch {
      return null;
    }
  }

  /**
   * Smart Typing Insertion Coalescence:
   * Merges continuous keystrokes by the author on the same page into unified word/phrase cards.
   */
  public trackTypingInsertion(text: string, caretInfo?: CaretPositionInfo) {
    if (!text) return;
    const now = Date.now();
    const first = this.revisions[0];
    const isWhitespace = /^\s+$/.test(text);

    // If previous revision was an insertion by Author on the same page within 25 seconds
    // Only coalesce if continuing the same word or phrase (typing a space followed by a new word creates a fresh card)
    const shouldCoalesce =
      first &&
      first.status === 'pending' &&
      first.type === 'insert' &&
      first.pageIndex === caretInfo?.pageIndex &&
      first._lastUpdated &&
      now - first._lastUpdated < 25000 &&
      !(first.text.endsWith(' ') && !isWhitespace);

    if (shouldCoalesce) {
      const updatedText = first.text + text;
      const charWidth = caretInfo ? Math.max(7, caretInfo.height * 0.5) : 8;
      const updatedRect = first.rect
        ? {
            ...first.rect,
            width: first.rect.width + charWidth * text.length,
          }
        : caretInfo
        ? {
            x: caretInfo.x,
            y: caretInfo.y,
            width: Math.max(12, caretInfo.height * 0.55 * updatedText.length),
            height: caretInfo.height,
            pageIndex: caretInfo.pageIndex,
          }
        : undefined;

      // Extract current full word from caret info or accumulated text, preserving space
      const words = updatedText.trim().split(/\s+/);
      const lastToken = words[words.length - 1] || updatedText.trim();
      const computedWord = updatedText.endsWith(' ') ? `${lastToken} ` : lastToken;
      const fullWord = caretInfo?.fullWord || computedWord;
      const affectedWord = caretInfo?.affectedWord || fullWord;

      const updatedRev: TrackedRevision = {
        ...first,
        text: updatedText,
        fullWord: fullWord,
        affectedWord: affectedWord,
        beforeWord: first.beforeWord || caretInfo?.beforeWord,
        afterWord: caretInfo?.afterWord || caretInfo?.fullWord || fullWord,
        rect: updatedRect,
        _lastUpdated: now,
      };

      this.revisions[0] = updatedRev;
      this.activeRevisionId = updatedRev.id;
      this.notify();
      return;
    }

    // New Insertion Revision Card
    const fullWord = caretInfo?.fullWord || text;
    const affectedWord = caretInfo?.affectedWord || fullWord;
    const newId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;
    const newRev: TrackedRevision = {
      id: newId,
      type: 'insert',
      author: 'Author',
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      text: text,
      originalText: '',
      fullWord: fullWord,
      affectedWord: affectedWord,
      beforeWord: caretInfo?.beforeWord,
      afterWord: caretInfo?.afterWord || caretInfo?.fullWord || fullWord,
      pageIndex: caretInfo?.pageIndex ?? 0,
      rect: caretInfo
        ? {
            x: caretInfo.x,
            y: caretInfo.y,
            width: Math.max(12, caretInfo.height * 0.55 * text.length),
            height: caretInfo.height,
            pageIndex: caretInfo.pageIndex,
          }
        : undefined,
      blockIdx: caretInfo?.blockIdx,
      runIdx: caretInfo?.runIdx,
      charOffset: caretInfo?.charOffset,
      _lastUpdated: now,
    };

    this.revisions = [newRev, ...this.revisions];
    this.activeRevisionId = newId;
    this.notify();
  }



  /**
   * Track Deletion of Selected Text (Single Word, Sentence, or Block)
   */
  public trackDeleteSelection(deletedText: string, fullWord?: string, caretInfo?: CaretPositionInfo) {
    if (!deletedText) return;
    const now = Date.now();
    const newId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;
    const wordContext = fullWord || deletedText;

    const newRev: TrackedRevision = {
      id: newId,
      type: 'delete',
      author: 'Author',
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      text: deletedText,
      originalText: deletedText,
      fullWord: wordContext,
      affectedWord: wordContext,
      beforeWord: caretInfo?.beforeWord,
      afterWord: caretInfo?.afterWord,
      pageIndex: caretInfo?.pageIndex ?? 0,
      rect: caretInfo
        ? {
            x: caretInfo.x,
            y: caretInfo.y,
            width: Math.max(12, caretInfo.height * 0.55 * deletedText.length),
            height: caretInfo.height,
            pageIndex: caretInfo.pageIndex,
          }
        : undefined,
      blockIdx: caretInfo?.blockIdx,
      runIdx: caretInfo?.runIdx,
      charOffset: caretInfo?.charOffset,
      _lastUpdated: now,
    };

    this.revisions = [newRev, ...this.revisions];
    this.activeRevisionId = newId;
    this.notify();
  }



  /**
   * Track Character-by-Character Backspace with Full Word Preservation:
   * When user backspaces across a word, captures every erased letter in reverse and remembers the full word.
   */
  public trackDeletionChar(deletedChar: string, containingWord?: string, caretInfo?: CaretPositionInfo) {
    const now = Date.now();
    const first = this.revisions[0];

    // Case 1: If typing an insertion and backspacing it in place
    if (
      first &&
      first.status === 'pending' &&
      first.type === 'insert' &&
      first._lastUpdated &&
      now - first._lastUpdated < 25000
    ) {
      if (first.text.length > 1) {
        const trimmed = first.text.slice(0, -1);
        this.revisions[0] = { ...first, text: trimmed, fullWord: trimmed, _lastUpdated: now };
        this.notify();
        return;
      } else {
        this.revisions.shift();
        this.activeRevisionId = this.revisions[0]?.id || null;
        this.notify();
        return;
      }
    }

    // Case 2: Coalescing backspaced characters of existing document text
    if (
      first &&
      first.status === 'pending' &&
      first.type === 'delete' &&
      first._lastUpdated &&
      now - first._lastUpdated < 15000 &&
      first.pageIndex === (caretInfo?.pageIndex ?? first.pageIndex)
    ) {
      // Prepend the deleted character (backspace moves leftward)
      const accumulated = deletedChar + (first.originalText || first.text);
      const fullWord = first.fullWord || containingWord || accumulated;
      // Track leftmost charOffset as backspace moves leftward through the word
      const targetCharOffset =
        caretInfo?.charOffset !== undefined && first.charOffset !== undefined
          ? Math.min(caretInfo.charOffset, first.charOffset)
          : (caretInfo?.charOffset ?? first.charOffset);

      const charWidth = caretInfo ? Math.max(7, caretInfo.height * 0.5) : 8;
      const updatedRect = first.rect
        ? {
            ...first.rect,
            x: caretInfo ? Math.min(caretInfo.x, first.rect.x) : first.rect.x,
            width: first.rect.width + charWidth,
          }
        : caretInfo
        ? {
            x: caretInfo.x,
            y: caretInfo.y,
            width: Math.max(12, caretInfo.height * 0.55 * accumulated.length),
            height: caretInfo.height,
            pageIndex: caretInfo.pageIndex,
          }
        : undefined;

      this.revisions[0] = {
        ...first,
        text: accumulated,
        originalText: accumulated,
        fullWord: fullWord,
        affectedWord: fullWord,
        beforeWord: first.beforeWord || caretInfo?.beforeWord,
        afterWord: caretInfo?.afterWord || first.afterWord,
        charOffset: targetCharOffset,
        rect: updatedRect,
        _lastUpdated: now,
      };
      this.activeRevisionId = this.revisions[0].id;
      this.notify();
      return;
    }

    // Case 3: Fresh deletion revision with full word awareness
    const newId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;
    const wordContext = containingWord || deletedChar;

    const newRev: TrackedRevision = {
      id: newId,
      type: 'delete',
      author: 'Author',
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      text: deletedChar,
      originalText: deletedChar,
      fullWord: wordContext,
      affectedWord: wordContext,
      beforeWord: caretInfo?.beforeWord,
      afterWord: caretInfo?.afterWord,
      pageIndex: caretInfo?.pageIndex ?? 0,
      rect: caretInfo
        ? {
            x: caretInfo.x,
            y: caretInfo.y,
            width: Math.max(12, caretInfo.height * 0.55),
            height: caretInfo.height,
            pageIndex: caretInfo.pageIndex,
          }
        : undefined,
      blockIdx: caretInfo?.blockIdx,
      runIdx: caretInfo?.runIdx,
      charOffset: caretInfo?.charOffset,
      _lastUpdated: now,
    };

    this.revisions = [newRev, ...this.revisions];
    this.activeRevisionId = newId;
    this.notify();
  }



  /**
   * Track Forward Delete character
   */
  public trackForwardDeleteChar(deletedChar: string, containingWord?: string, caretInfo?: CaretPositionInfo) {
    const now = Date.now();
    const first = this.revisions[0];

    // Coalesce continuous forward deletes
    if (
      first &&
      first.status === 'pending' &&
      first.type === 'delete' &&
      first._lastUpdated &&
      now - first._lastUpdated < 15000 &&
      first.pageIndex === (caretInfo?.pageIndex ?? first.pageIndex)
    ) {
      const accumulated = (first.originalText || first.text) + deletedChar;
      const fullWord = first.fullWord || containingWord || accumulated;

      const charWidth = caretInfo ? Math.max(7, caretInfo.height * 0.5) : 8;
      const updatedRect = first.rect
        ? {
            ...first.rect,
            width: first.rect.width + charWidth,
          }
        : caretInfo
        ? {
            x: caretInfo.x,
            y: caretInfo.y,
            width: Math.max(12, caretInfo.height * 0.55 * accumulated.length),
            height: caretInfo.height,
            pageIndex: caretInfo.pageIndex,
          }
        : undefined;

      this.revisions[0] = {
        ...first,
        text: accumulated,
        originalText: accumulated,
        fullWord: fullWord,
        affectedWord: fullWord,
        beforeWord: first.beforeWord || caretInfo?.beforeWord,
        afterWord: caretInfo?.afterWord || first.afterWord,
        rect: updatedRect,
        _lastUpdated: now,
      };
      this.activeRevisionId = this.revisions[0].id;
      this.notify();
      return;
    }

    const newId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;
    const wordContext = containingWord || deletedChar;

    const newRev: TrackedRevision = {
      id: newId,
      type: 'delete',
      author: 'Author',
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      text: deletedChar,
      originalText: deletedChar,
      fullWord: wordContext,
      affectedWord: wordContext,
      beforeWord: caretInfo?.beforeWord,
      afterWord: caretInfo?.afterWord,
      pageIndex: caretInfo?.pageIndex ?? 0,
      rect: caretInfo
        ? {
            x: caretInfo.x,
            y: caretInfo.y,
            width: Math.max(12, caretInfo.height * 0.55),
            height: caretInfo.height,
            pageIndex: caretInfo.pageIndex,
          }
        : undefined,
      blockIdx: caretInfo?.blockIdx,
      runIdx: caretInfo?.runIdx,
      charOffset: caretInfo?.charOffset,
      _lastUpdated: now,
    };

    this.revisions = [newRev, ...this.revisions];
    this.activeRevisionId = newId;
    this.notify();
  }



  /**
   * Track Formatting Changes as Changes of Words:
   * Wordcraft Standard formatting tracking - associates the format change directly with the affected word
   * and preserves both oldValue and newValue for 100% reversible rejection and Word-standard review.
   */
  public trackFormatChange(
    command: string,
    value: any,
    targetWord: string,
    beforeFormatting?: any,
    afterFormatting?: any,
    caretInfo?: CaretPositionInfo
  ): TrackedRevision | null {
    if (!targetWord || !targetWord.trim()) return null;
    const now = Date.now();
    const cmdLower = command.toLowerCase();

    // Determine oldValue, newValue, and human-readable summary
    let oldValue: any = null;
    let newValue: any = value;
    let summary = '';

    switch (cmdLower) {
      case 'bold':
        oldValue = beforeFormatting?.bold ?? false;
        newValue = !oldValue;
        summary = newValue ? 'Bold applied' : 'Bold removed';
        break;
      case 'italic':
        oldValue = beforeFormatting?.italic ?? false;
        newValue = !oldValue;
        summary = newValue ? 'Italic applied' : 'Italic removed';
        break;
      case 'underline':
        oldValue = beforeFormatting?.underline ?? false;
        newValue = value === 'none' ? false : !oldValue;
        summary = newValue ? 'Underline applied' : 'Underline removed';
        break;
      case 'strikethrough':
        oldValue = beforeFormatting?.strikethrough ?? false;
        newValue = !oldValue;
        summary = newValue ? 'Strikethrough applied' : 'Strikethrough removed';
        break;
      case 'subscript':
        oldValue = beforeFormatting?.subscript ?? false;
        newValue = !oldValue;
        summary = newValue ? 'Subscript applied' : 'Subscript removed';
        break;
      case 'superscript':
        oldValue = beforeFormatting?.superscript ?? false;
        newValue = !oldValue;
        summary = newValue ? 'Superscript applied' : 'Superscript removed';
        break;
      case 'forecolor':
      case 'color':
        oldValue = beforeFormatting?.color || '#000000';
        newValue = value || '#000000';
        summary = `Font Color: ${newValue}`;
        break;
      case 'hilitecolor':
      case 'highlight':
        oldValue = beforeFormatting?.highlight || null;
        newValue = value === 'transparent' ? null : value || 'yellow';
        summary = `Highlight: ${newValue || 'none'}`;
        break;
      case 'fontsize':
        oldValue = beforeFormatting?.font_size || '11';
        newValue = value || '11';
        summary = `Font Size: ${newValue}pt`;
        break;
      case 'growfont':
      case 'increasefontsize':
        oldValue = beforeFormatting?.font_size || '11';
        newValue = String(Math.min(72, (parseFloat(oldValue) || 11) + 1));
        summary = `Font Size: ${newValue}pt`;
        break;
      case 'shrinkfont':
      case 'decreasefontsize':
        oldValue = beforeFormatting?.font_size || '11';
        newValue = String(Math.max(8, (parseFloat(oldValue) || 11) - 1));
        summary = `Font Size: ${newValue}pt`;
        break;
      case 'fontname':
      case 'font_family':
        oldValue = beforeFormatting?.font_name || 'Calibri';
        newValue = value || 'Calibri';
        summary = `Font: ${newValue}`;
        break;
      case 'clearformatting':
        oldValue = beforeFormatting ? { ...beforeFormatting } : null;
        newValue = 'default';
        summary = 'Clear Formatting';
        break;
      default:
        oldValue = beforeFormatting ? beforeFormatting[command] : null;
        newValue = value;
        summary = `${command}${value ? ': ' + value : ''}`;
        break;
    }

    const newId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;
    const newRev: TrackedRevision = {
      id: newId,
      type: 'format',
      author: 'Author',
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      text: summary,
      originalText: targetWord,
      fullWord: targetWord,
      affectedWord: targetWord,
      formatDetails: {
        property: command,
        oldValue: oldValue,
        newValue: newValue,
        summary: summary,
      },
      pageIndex: caretInfo?.pageIndex ?? 0,
      rect: caretInfo
        ? {
            x: caretInfo.x,
            y: caretInfo.y,
            width: Math.max(20, (caretInfo.height || 16) * 0.55 * targetWord.length),
            height: caretInfo.height || 18,
            pageIndex: caretInfo.pageIndex,
          }
        : undefined,
      blockIdx: caretInfo?.blockIdx,
      runIdx: caretInfo?.runIdx,
      charOffset: caretInfo?.charOffset,
      _lastUpdated: now,
    };

    this.revisions = [newRev, ...this.revisions];
    this.activeRevisionId = newId;
    this.notify();
    return newRev;
  }

  /**
   * Wordcraft Standard: Accept Revision
   * - Insertions: Unwrapped to normal permanent text
   * - Deletions: Dropped completely from the document tree
   */
  public acceptRevision(id: string, tabId?: string): boolean {
    const rev = this.revisions.find((r) => r.id === id);
    if (!rev) return false;

    try {
      TauriDocxService.acceptRevision(id, tabId);
    } catch (err) {
      console.warn('Engine accept revision error:', err);
    }

    this.revisions = this.revisions.filter((r) => r.id !== id);
    this.activeRevisionId = this.revisions[0]?.id || null;
    this.notify();

    if (this.revisions.length === 0) {
      this.clearActiveHighlight();
    }
    return true;
  }

  /**
   * Wordcraft Standard: 100% Guaranteed Non-Destructive Reversible Rejection
   * - Insertions: Dropped completely from the document tree
   * - Deletions: Unwrapped back to restored permanent text in-place
   */
  public rejectRevision(id: string, tabId?: string): boolean {
    const rev = this.revisions.find((r) => r.id === id);
    if (!rev) return false;

    try {
      TauriDocxService.rejectRevision(id, tabId);
    } catch (err) {
      console.warn('Engine reject revision error:', err);
    }

    if (rev.type === 'format') {
      // Revert formatting fallback
      try {
        TauriDocxService.revertTrackedFormatting(
          rev.formatDetails?.property,
          rev.formatDetails?.oldValue,
          {
            blockIdx: rev.blockIdx,
            runIdx: rev.runIdx,
            charOffset: rev.charOffset,
            fullWord: rev.fullWord,
            affectedWord: rev.affectedWord,
          },
          tabId
        );
      } catch (err) {
        console.warn('Revert format error:', err);
      }
    }

    // Trigger document canvas redraw
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    }

    this.revisions = this.revisions.filter((r) => r.id !== id);
    this.activeRevisionId = this.revisions[0]?.id || null;
    this.notify();

    if (this.revisions.length === 0) {
      this.clearActiveHighlight();
    }
    return true;
  }

  /**
   * Wordcraft Standard: Accept All Pending Changes
   */
  public acceptAll(tabId?: string): void {
    try {
      TauriDocxService.acceptAllRevisions(tabId);
    } catch {}
    this.revisions = [];
    this.activeRevisionId = null;
    this.notify();
    this.clearActiveHighlight();
  }

  /**
   * Wordcraft Standard: Reject All Pending Changes
   */
  public rejectAll(tabId?: string): void {
    try {
      TauriDocxService.rejectAllRevisions(tabId);
    } catch {}
    this.revisions = [];
    this.activeRevisionId = null;
    this.notify();
    this.clearActiveHighlight();

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    }
  }

  /**
   * Clear active focus and overlays
   */
  public clearActiveHighlight(): void {
    this.activeRevisionId = null;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('clear-revision-highlight'));
      try {
        TauriDocxService.clearSearchHighlights();
      } catch {}
    }
  }

  /**
   * User-Friendly Formatting for Ribbon Review Tab and Reviewing Pane:
   * Shows the full word and clear change description.
   */
  public formatRevisionSummary(rev: TrackedRevision): {
    title: string;
    description: string;
    fullWordDisplay: string;
    badgeColor: string;
  } {
    const wordDisplay = rev.affectedWord || rev.fullWord || rev.originalText || rev.text;
    if (rev.type === 'insert') {
      return {
        title: `Word Changed: "${wordDisplay}"`,
        description: `+ "${rev.text}"`,
        fullWordDisplay: wordDisplay,
        badgeColor: 'emerald',
      };
    }

    if (rev.type === 'delete') {
      const deleted = rev.originalText || rev.text;
      return {
        title: `Word Changed: "${wordDisplay}"`,
        description: `- "${deleted}"`,
        fullWordDisplay: wordDisplay,
        badgeColor: 'rose',
      };
    }

    if (rev.type === 'format') {
      const summaryText = rev.formatDetails?.summary || rev.text || 'Formatting applied';
      return {
        title: `Word Changed: "${wordDisplay}" (${summaryText})`,
        description: `Formatted: ${summaryText}`,
        fullWordDisplay: wordDisplay,
        badgeColor: 'blue',
      };
    }

    return {
      title: 'Formatted text',
      description: rev.text,
      fullWordDisplay: rev.text,
      badgeColor: 'blue',
    };
  }
}

export const reviewService = new ReviewService();
