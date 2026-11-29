import { CaretRect, PageDisplayList } from './tauriDocxService';
import {
  SearchMatchHighlight,
  SearchResultInfo,
  DocPosition,
  Paragraph,
  Run,
} from './docx/docxTypes';
import { ptToPx, pxToPt, measureText } from './docx/docxUnits';
import { createDefaultRun, createDefaultParagraph } from './docx/docxFactory';
import { DocxReferenceEngine } from './docx/engine/docxReferenceEngine';
import { TrackedRevision } from '../types/document';
import { AutoCorrectRuleLike, findAutoCorrectMatch } from '../lib/autoCorrectUtils';

export function coalesceParagraphRuns(p: Paragraph): void {
  if (!p.runs || p.runs.length <= 1) return;
  const merged: Run[] = [];
  for (const r of p.runs) {
    if (r.text.length === 0) continue;
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.revision_id === r.revision_id &&
      prev.revision_type === r.revision_type &&
      prev.font_family === r.font_family &&
      prev.font_size_pt === r.font_size_pt &&
      prev.bold === r.bold &&
      prev.italic === r.italic &&
      prev.underline === r.underline &&
      prev.strikethrough === r.strikethrough &&
      prev.color === r.color &&
      prev.highlight === r.highlight &&
      prev.comment_id === r.comment_id &&
      prev.link_url === r.link_url &&
      prev.bookmark_name === r.bookmark_name
    ) {
      prev.text += r.text;
    } else {
      merged.push({ ...r });
    }
  }
  if (merged.length === 0) {
    merged.push(createDefaultRun(''));
  }
  p.runs = merged;
}

// Re-export all sub-modules for 100% backwards compatibility
export * from './docx/docxTypes';
export * from './docx/docxUnits';
export * from './docx/docxFactory';
export * from './docx/docxLayout';
export * from './docx/docxHitTest';
export * from './docx/docxHtmlConverter';
export { DocxBaseEngine } from './docx/engine/docxBaseEngine';
export { DocxSelectionEngine } from './docx/engine/docxSelectionEngine';
export { DocxEditingEngine } from './docx/engine/docxEditingEngine';
export { DocxFormattingEngine } from './docx/engine/docxFormattingEngine';
export { DocxTableEngine } from './docx/engine/docxTableEngine';
export { DocxMediaEngine } from './docx/engine/docxMediaEngine';
export { DocxDesignEngine } from './docx/engine/docxDesignEngine';
export { DocxReferenceEngine } from './docx/engine/docxReferenceEngine';

export class NativeDocxEngine extends DocxReferenceEngine {
  private searchMatches: SearchMatchHighlight[] = [];
  private activeSearchIndex: number = -1;
  private currentSearchQuery: string = '';
  private currentMatchCase: boolean = false;
  private currentWholeWord: boolean = false;
  private currentUseWildcards: boolean = false;

  public searchDocument(
    query: string,
    matchCase: boolean = false,
    wholeWord: boolean = false,
    useWildcards: boolean = false
  ): SearchResultInfo {
    if (!query || !query.trim()) {
      this.clearSearchHighlights();
      return { total: 0, activeIndex: -1, matches: [] };
    }

    this.currentSearchQuery = query;
    this.currentMatchCase = matchCase;
    this.currentWholeWord = wholeWord;
    this.currentUseWildcards = useWildcards;

    let pattern = query;
    if (useWildcards) {
      try {
        new RegExp(pattern);
      } catch (_) {
        pattern = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
      }
    } else {
      pattern = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    if (wholeWord) {
      pattern = `\\b(?:${pattern})\\b`;
    }

    let regex: RegExp;
    try {
      regex = new RegExp(pattern, matchCase ? 'g' : 'gi');
    } catch (_) {
      regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? 'g' : 'gi');
    }

    const matches: SearchMatchHighlight[] = [];
    let matchIdx = 0;

    for (let pIdx = 0; pIdx < this.pages.length; pIdx++) {
      const page = this.pages[pIdx];
      for (const item of page.items) {
        if (item.type !== 'Text' || !item.text) continue;
        regex.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = regex.exec(item.text)) !== null) {
          const idx = match.index;
          const matchText = match[0];
          if (matchText.length === 0) {
            regex.lastIndex++;
            continue;
          }

          const beforeText = item.text.slice(0, idx);
          const fontPt = pxToPt(item.font_size_px);
          const offsetX = measureText(beforeText, item.font_family, fontPt, item.bold, item.italic);
          const matchW = measureText(matchText, item.font_family, fontPt, item.bold, item.italic);

          matches.push({
            match_index: matchIdx++,
            page_index: pIdx,
            x: item.x + offsetX,
            y: item.y,
            width: Math.max(matchW, 4),
            height: item.height_px || (item.font_size_px * 1.2),
            is_active: false,
            block_idx: item.block_idx,
            run_idx: item.run_idx,
            char_start: (item.char_start || 0) + idx,
            length: matchText.length,
            table_cell: item.table_cell,
          });
        }
      }
    }

    this.searchMatches = matches;
    if (matches.length > 0) {
      if (this.activeSearchIndex < 0 || this.activeSearchIndex >= matches.length) {
        this.activeSearchIndex = 0;
      }
      matches[this.activeSearchIndex].is_active = true;
      this.selectSearchMatch(this.activeSearchIndex);
    } else {
      this.activeSearchIndex = -1;
    }

    return {
      total: matches.length,
      activeIndex: this.activeSearchIndex,
      matches: this.searchMatches,
      caret: this.getCaretRect(),
    };
  }

  public selectSearchMatch(index: number): boolean {
    if (index < 0 || index >= this.searchMatches.length) return false;
    this.searchMatches.forEach((m, i) => {
      m.is_active = (i === index);
    });
    this.activeSearchIndex = index;
    const active = this.searchMatches[index];
    if (active) {
      const matchStart: DocPosition = {
        block_idx: active.block_idx,
        run_idx: active.run_idx,
        char_offset: active.char_start,
        table_cell: active.table_cell,
      };
      const matchEnd: DocPosition = {
        block_idx: active.block_idx,
        run_idx: active.run_idx,
        char_offset: active.char_start + active.length,
        table_cell: active.table_cell,
      };
      this.setSelection(matchStart, matchEnd);
      this.caret = { ...matchEnd };
      return true;
    }
    return false;
  }

  public findNextMatch(forward: boolean = true): { total: number; activeIndex: number; activeMatch?: SearchMatchHighlight; caret?: CaretRect } {
    if (this.searchMatches.length === 0) {
      if (this.currentSearchQuery) {
        const res = this.searchDocument(
          this.currentSearchQuery,
          this.currentMatchCase,
          this.currentWholeWord,
          this.currentUseWildcards
        );
        return { total: res.total, activeIndex: res.activeIndex, activeMatch: res.matches[res.activeIndex], caret: res.caret };
      }
      return { total: 0, activeIndex: -1 };
    }

    const total = this.searchMatches.length;
    let nextIdx = 0;
    if (this.activeSearchIndex === -1) {
      nextIdx = 0;
    } else {
      nextIdx = (this.activeSearchIndex + (forward ? 1 : -1) + total) % total;
    }

    this.selectSearchMatch(nextIdx);
    return {
      total,
      activeIndex: this.activeSearchIndex,
      activeMatch: this.searchMatches[this.activeSearchIndex],
      caret: this.getCaretRect(),
    };
  }

  public clearSearchHighlights(): void {
    this.searchMatches = [];
    this.activeSearchIndex = -1;
    this.currentSearchQuery = '';
    this.currentMatchCase = false;
    this.currentWholeWord = false;
    this.currentUseWildcards = false;
  }

  public getSearchHighlights(): SearchMatchHighlight[] {
    return this.searchMatches;
  }

  public getActiveSearchIndex(): number {
    return this.activeSearchIndex;
  }

  public findText(
    query: string,
    matchCase: boolean = false,
    forward: boolean = true,
    wholeWord: boolean = false,
    useWildcards: boolean = false
  ): { found: boolean; caret?: CaretRect; total?: number; activeIndex?: number } {
    if (!query) {
      this.clearSearchHighlights();
      return { found: false, total: 0, activeIndex: -1 };
    }

    if (
      query !== this.currentSearchQuery ||
      matchCase !== this.currentMatchCase ||
      wholeWord !== this.currentWholeWord ||
      useWildcards !== this.currentUseWildcards ||
      this.searchMatches.length === 0
    ) {
      const res = this.searchDocument(query, matchCase, wholeWord, useWildcards);
      if (res.total > 0) {
        if (!forward && res.total > 1) {
          this.findNextMatch(false);
        }
        return { found: true, caret: this.getCaretRect(), total: res.total, activeIndex: this.activeSearchIndex };
      }
      return { found: false, total: 0, activeIndex: -1 };
    }

    const nextRes = this.findNextMatch(forward);
    return {
      found: nextRes.total > 0,
      caret: nextRes.caret,
      total: nextRes.total,
      activeIndex: nextRes.activeIndex,
    };
  }

  public replaceText(
    findText: string,
    replaceText: string,
    replaceAll: boolean = false,
    matchCase: boolean = false,
    wholeWord: boolean = false,
    useWildcards: boolean = false
  ): { count: number; pages: PageDisplayList[] } {
    if (!findText) return { count: 0, pages: this.pages };
    this.pushUndoSnapshot(replaceAll ? 'Replace All' : 'Replace Text');

    let count = 0;
    let pattern = findText;
    if (useWildcards) {
      try {
        new RegExp(pattern);
      } catch (_) {
        pattern = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
      }
    } else {
      pattern = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    if (wholeWord) {
      pattern = `\\b(?:${pattern})\\b`;
    }

    let regex: RegExp;
    try {
      regex = new RegExp(pattern, matchCase ? (replaceAll ? 'g' : '') : (replaceAll ? 'gi' : 'i'));
    } catch (_) {
      regex = new RegExp(
        findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        matchCase ? (replaceAll ? 'g' : '') : (replaceAll ? 'gi' : 'i')
      );
    }

    const countRegex = new RegExp(pattern, matchCase ? 'g' : 'gi');

    const replaceInParagraph = (p: Paragraph): boolean => {
      let replaced = false;
      for (const run of p.runs) {
        if (regex.test(run.text)) {
          const runMatches = run.text.match(countRegex);
          if (runMatches) {
            count += replaceAll ? runMatches.length : 1;
          }
          run.text = run.text.replace(regex, replaceText);
          replaced = true;
          if (!replaceAll) return true;
        }
      }
      return replaced;
    };

    if (replaceAll) {
      for (const block of this.document.body) {
        if (block.type === 'paragraph') {
          replaceInParagraph(block.data);
        } else if (block.type === 'table') {
          for (const row of block.data.rows) {
            for (const cell of row.cells) {
              for (const p of cell.paragraphs) {
                replaceInParagraph(p);
              }
            }
          }
        }
      }
      this.refreshLayout();
      this.searchDocument(findText, matchCase, wholeWord, useWildcards);
    } else {
      const selText = this.getSelectedText();
      const testRegex = new RegExp(`^${pattern}$`, matchCase ? '' : 'i');
      const isMatch = testRegex.test(selText);
      if (isMatch) {
        this.insertText(replaceText);
        count = 1;
      } else {
        const found = this.findText(findText, matchCase, true, wholeWord, useWildcards);
        if (found.found) {
          this.insertText(replaceText);
          count = 1;
        }
      }
      this.refreshLayout();
      this.searchDocument(findText, matchCase, wholeWord, useWildcards);
    }

    return { count, pages: this.pages };
  }

  public replaceWord(oldWord: string, newWord: string, replaceAll: boolean = false): PageDisplayList[] {
    this.pushUndoSnapshot(replaceAll ? 'Replace All' : 'Replace Word');
    const flags = replaceAll ? 'gi' : 'i';
    const escaped = oldWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, flags);

    let replaced = false;
    const replaceInParagraph = (p: Paragraph) => {
      for (const run of p.runs) {
        if (regex.test(run.text)) {
          run.text = run.text.replace(regex, newWord);
          replaced = true;
          if (!replaceAll) return;
        }
      }
    };

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        replaceInParagraph(block.data);
        if (replaced && !replaceAll) break;
      } else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const p of cell.paragraphs) {
              replaceInParagraph(p);
              if (replaced && !replaceAll) break;
            }
            if (replaced && !replaceAll) break;
          }
          if (replaced && !replaceAll) break;
        }
        if (replaced && !replaceAll) break;
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  /**
   * Scans the word/token immediately preceding the caret (after `delimiterLen` trailing
   * delimiter chars such as space/punctuation, or 0 for Enter) against AutoCorrect rules.
   * Replaces only when matched, preserving run formatting and pushing a separate 'AutoCorrect'
   * undo snapshot so Ctrl+Z reverts cleanly just like Microsoft Word.
   */
  public applyAutoCorrect(
    delimiterLen: number,
    rules: AutoCorrectRuleLike[]
  ): {
    applied: boolean;
    trigger?: string;
    replacement?: string;
    caret?: CaretRect;
    pages?: PageDisplayList[];
  } {
    if (this.selection || !rules || rules.length === 0) {
      return { applied: false };
    }

    const block = this.document.body[this.caret.block_idx];
    let targetParagraph: Paragraph | null = null;
    let isTableCell = false;

    if (block && block.type === 'paragraph') {
      targetParagraph = block.data;
    } else if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        targetParagraph = cell.paragraphs[0];
        isTableCell = true;
      }
    }

    if (!targetParagraph || !targetParagraph.runs || targetParagraph.runs.length === 0) {
      return { applied: false };
    }

    interface RunSlice {
      runIdx: number;
      run: Run;
      maxOffset: number;
    }
    const reversedSlices: RunSlice[] = [];
    let collectedLen = 0;
    const maxScanLen = 160 + delimiterLen;

    for (let i = Math.min(this.caret.run_idx, targetParagraph.runs.length - 1); i >= 0; i--) {
      const r = targetParagraph.runs[i];
      if (!r || r.revision_type === 'delete') continue;
      const maxOffset = i === this.caret.run_idx ? Math.min(this.caret.char_offset, r.text.length) : r.text.length;
      if (maxOffset > 0) {
        reversedSlices.push({ runIdx: i, run: r, maxOffset });
        collectedLen += maxOffset;
        if (collectedLen >= maxScanLen) break;
      }
    }

    if (collectedLen <= delimiterLen) {
      return { applied: false };
    }

    const slices = reversedSlices.reverse();
    const combinedText = slices.map((s) => s.run.text.slice(0, s.maxOffset)).join('');
    if (combinedText.length <= delimiterLen) {
      return { applied: false };
    }

    const delimiterText = delimiterLen > 0 ? combinedText.slice(combinedText.length - delimiterLen) : '';
    const textBeforeDelimiter = delimiterLen > 0 ? combinedText.slice(0, combinedText.length - delimiterLen) : combinedText;

    const match = findAutoCorrectMatch(textBeforeDelimiter, rules);
    if (!match) {
      return { applied: false };
    }

    const matchStartCombined = match.startOffset;
    const matchEndCombined = match.endOffset;
    const matchLen = matchEndCombined - matchStartCombined;

    interface SegmentEdit {
      runIdx: number;
      run: Run;
      localStart: number;
      localEnd: number;
    }

    const segments: SegmentEdit[] = [];
    let cursor = 0;
    for (let sIdx = 0; sIdx < slices.length; sIdx++) {
      const sl = slices[sIdx];
      const slStart = cursor;
      const slEnd = cursor + sl.maxOffset;
      if (slEnd > matchStartCombined && slStart < matchEndCombined) {
        segments.push({
          runIdx: sl.runIdx,
          run: sl.run,
          localStart: Math.max(0, matchStartCombined - slStart),
          localEnd: Math.min(sl.maxOffset, matchEndCombined - slStart),
        });
      }
      cursor = slEnd;
    }

    if (segments.length === 0) {
      return { applied: false };
    }

    this.pushUndoSnapshot('AutoCorrect');

    const firstSeg = segments[0];
    const lastSeg = segments[segments.length - 1];
    const hasNewlines = match.replacement.includes('\n');

    if (!hasNewlines || isTableCell || targetParagraph.is_code_block) {
      const normalizedRep = hasNewlines ? match.replacement.replace(/\r?\n/g, '\n') : match.replacement;

      if (segments.length === 1) {
        const r = firstSeg.run;
        const delta = normalizedRep.length - matchLen;
        r.text = r.text.slice(0, firstSeg.localStart) + normalizedRep + r.text.slice(firstSeg.localEnd);
        if (firstSeg.runIdx === this.caret.run_idx) {
          this.caret.char_offset = Math.max(0, this.caret.char_offset + delta);
        }
      } else {
        firstSeg.run.text = firstSeg.run.text.slice(0, firstSeg.localStart) + normalizedRep;
        for (let k = 1; k < segments.length; k++) {
          const seg = segments[k];
          const removedLen = seg.localEnd - seg.localStart;
          seg.run.text = seg.run.text.slice(0, seg.localStart) + seg.run.text.slice(seg.localEnd);
          if (seg.runIdx === this.caret.run_idx) {
            this.caret.char_offset = Math.max(0, this.caret.char_offset - removedLen);
          }
        }
        const caretRunRef = targetParagraph.runs[this.caret.run_idx];
        targetParagraph.runs = targetParagraph.runs.filter(
          (r, idx) => r.text.length > 0 || idx === this.caret.run_idx
        );
        const updatedCaretRunIdx = targetParagraph.runs.indexOf(caretRunRef);
        if (updatedCaretRunIdx >= 0) {
          this.caret.run_idx = updatedCaretRunIdx;
        }
      }
    } else {
      const lines = match.replacement.split(/\r?\n/);
      const prefixRunText = firstSeg.run.text.slice(0, firstSeg.localStart);
      const hasDelimInSeparateRun = this.caret.run_idx > lastSeg.runIdx;
      const delimInLastSeg = !hasDelimInSeparateRun ? delimiterText : '';
      const afterCaretInLastSeg = !hasDelimInSeparateRun
        ? lastSeg.run.text.slice(this.caret.char_offset)
        : lastSeg.run.text.slice(lastSeg.localEnd);
      const caretRunRef = hasDelimInSeparateRun ? targetParagraph.runs[this.caret.run_idx] : null;

      firstSeg.run.text = prefixRunText + lines[0];

      const runsAfterLastSeg = targetParagraph.runs.splice(lastSeg.runIdx + 1);
      if (lastSeg.runIdx > firstSeg.runIdx) {
        targetParagraph.runs.splice(firstSeg.runIdx + 1, lastSeg.runIdx - firstSeg.runIdx);
      }

      const makeCloneRun = (text: string): Run => ({
        ...firstSeg.run,
        id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text,
        bookmark_name: undefined,
      });

      const newParagraphBlocks = lines.slice(1).map((lineText, idx) => {
        const isFinal = idx === lines.length - 2;
        const pClone: Paragraph = {
          ...createDefaultParagraph(''),
          alignment: targetParagraph!.alignment,
          indent_left_twips: targetParagraph!.indent_left_twips,
          indent_right_twips: targetParagraph!.indent_right_twips,
          first_line_twips: targetParagraph!.first_line_twips,
          spacing_before_twips: 0,
          spacing_after_twips: targetParagraph!.spacing_after_twips,
          line_spacing_multiplier: targetParagraph!.line_spacing_multiplier,
          runs: [makeCloneRun(isFinal ? lineText + delimInLastSeg + afterCaretInLastSeg : lineText)],
        };
        if (isFinal && runsAfterLastSeg.length > 0) {
          pClone.runs.push(...runsAfterLastSeg);
        }
        return { type: 'paragraph' as const, data: pClone };
      });

      this.document.body.splice(this.caret.block_idx + 1, 0, ...newParagraphBlocks);
      this.caret.block_idx += newParagraphBlocks.length;
      if (hasDelimInSeparateRun && caretRunRef) {
        const lastP = newParagraphBlocks[newParagraphBlocks.length - 1].data;
        const targetDelimRunIdx = lastP.runs.indexOf(caretRunRef);
        this.caret.run_idx = targetDelimRunIdx >= 0 ? targetDelimRunIdx : 1;
      } else {
        this.caret.run_idx = 0;
        this.caret.char_offset = lines[lines.length - 1].length + delimInLastSeg.length;
      }
    }

    this.refreshLayout();
    return {
      applied: true,
      trigger: match.trigger,
      replacement: match.replacement,
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  /**
   * Get the full word surrounding the caret in the document
   */
  /**
   * Wordcraft Standard Word Tokenizer:
   * Gets the word at or adjacent to the caret, including its delimiter space according to
   * standard word processor tokenization logic:
   * 1. If trailing space exists after word (standard English token), includes the single trailing space (e.g. "brown ").
   * 2. If at end of sentence, end of line, or immediately before punctuation, includes the leading space (e.g. " brown.").
   * 3. If caret is right after typing space (e.g. "apple |"), recognizes and returns "apple ".
   */
  public getWordAtCaret(): {
    word: string;
    cleanWord: string;
    startOffset: number;
    endOffset: number;
    blockIdx: number;
    runIdx: number;
    charOffset: number;
    hasTrailingSpace: boolean;
    hasLeadingSpace: boolean;
  } | null {
    const block = this.document.body[this.caret.block_idx];
    const p =
      block && block.type === 'paragraph'
        ? block.data
        : block && block.type === 'table'
        ? block.data.rows[this.caret.table_cell?.row_idx ?? 0]?.cells[this.caret.table_cell?.col_idx ?? 0]?.paragraphs[0]
        : null;
    if (!p) return null;
    const run = p.runs[this.caret.run_idx];
    if (!run || !run.text) return null;

    const text = run.text;
    const offset = Math.min(this.caret.char_offset, text.length);

    let cleanStart = offset;
    let cleanEnd = offset;

    // Case A: Caret is immediately after a trailing space of a word (e.g. user just typed "apple ")
    if (offset > 0 && text[offset - 1] === ' ') {
      let lookBack = offset - 1;
      while (lookBack > 0 && text[lookBack - 1] === ' ') {
        lookBack--;
      }
      if (lookBack > 0 && /[\w\-]/.test(text[lookBack - 1])) {
        cleanEnd = lookBack;
        cleanStart = lookBack;
        while (cleanStart > 0 && /[\w\-]/.test(text[cleanStart - 1])) {
          cleanStart--;
        }
      }
    } else {
      // Case B: Caret is on or adjacent to word characters
      if (cleanStart > 0 && (cleanStart >= text.length || !/[\w\-]/.test(text[cleanStart])) && /[\w\-]/.test(text[cleanStart - 1])) {
        cleanStart = offset - 1;
      }
      while (cleanStart > 0 && /[\w\-]/.test(text[cleanStart - 1])) {
        cleanStart--;
      }
      cleanEnd = offset;
      while (cleanEnd < text.length && /[\w\-]/.test(text[cleanEnd])) {
        cleanEnd++;
      }
    }

    if (cleanStart >= cleanEnd) {
      return null;
    }

    let start = cleanStart;
    let end = cleanEnd;
    let hasTrailingSpace = false;
    let hasLeadingSpace = false;

    // Proper Space Inclusion Logic:
    // 1. Prefer single trailing space ownership (standard word token)
    if (end < text.length && text[end] === ' ') {
      end++;
      hasTrailingSpace = true;
    } else if (
      // 2. Fallback to leading space if word ends at text boundary or before punctuation
      start > 0 &&
      text[start - 1] === ' ' &&
      (end >= text.length || /[.,!?;:\)\]\}\"']/.test(text[end]))
    ) {
      start--;
      hasLeadingSpace = true;
    }

    const word = text.substring(start, end);
    const cleanWord = text.substring(cleanStart, cleanEnd);

    return {
      word,
      cleanWord,
      startOffset: start,
      endOffset: end,
      blockIdx: this.caret.block_idx,
      runIdx: this.caret.run_idx,
      charOffset: offset,
      hasTrailingSpace,
      hasLeadingSpace,
    };
  }

  /**
   * Peek character and containing full word before caret (for Backspace review tracking)
   * Includes the space in review with proper logic:
   * - Backspacing a trailing space recognizes the preceding word token with space (e.g. "brown ").
   * - Backspacing word characters recognizes the word token with trailing space (or leading space fallback).
   */
  public peekCharAndWordBeforeCaret(): {
    char: string;
    fullWord: string;
    wordStartOffset: number;
    wordEndOffset: number;
    blockIdx: number;
    runIdx: number;
    charOffset: number;
    isSelection: boolean;
    selectedText?: string;
  } | null {
    if (this.selection) {
      let selected = this.getSelectedText();
      const block = this.document.body[this.caret.block_idx];
      const p = block && block.type === 'paragraph' ? block.data : null;
      const run = p?.runs[this.caret.run_idx];
      let fullWord = selected;

      // Smart selection space logic: If user selected a whole word without space, check if followed/preceded by space in run
      if (run && run.text && selected && !selected.endsWith(' ') && !selected.startsWith(' ')) {
        const afterOffset = this.selection.end.char_offset;
        if (afterOffset < run.text.length && run.text[afterOffset] === ' ') {
          fullWord = selected + ' ';
        } else if (this.selection.start.char_offset > 0 && run.text[this.selection.start.char_offset - 1] === ' ') {
          fullWord = ' ' + selected;
        }
      }

      return {
        char: selected,
        fullWord,
        wordStartOffset: this.selection.start.char_offset,
        wordEndOffset: this.selection.end.char_offset,
        blockIdx: this.caret.block_idx,
        runIdx: this.caret.run_idx,
        charOffset: this.caret.char_offset,
        isSelection: true,
        selectedText: selected,
      };
    }

    const block = this.document.body[this.caret.block_idx];
    if (!block || block.type !== 'paragraph') return null;

    const p = block.data;
    const run = p.runs[this.caret.run_idx];

    // Inside current run with char_offset > 0
    if (run && this.caret.char_offset > 0) {
      const char = run.text[this.caret.char_offset - 1] || '';

      // Case A: Backspacing a space character - check if it's trailing space of a preceding word
      if (char === ' ') {
        let cleanEnd = this.caret.char_offset - 1;
        while (cleanEnd > 0 && run.text[cleanEnd - 1] === ' ') {
          cleanEnd--;
        }
        if (cleanEnd > 0 && /[\w\-]/.test(run.text[cleanEnd - 1])) {
          let cleanStart = cleanEnd - 1;
          while (cleanStart > 0 && /[\w\-]/.test(run.text[cleanStart - 1])) {
            cleanStart--;
          }
          // The word with its trailing space
          const fullWord = run.text.substring(cleanStart, this.caret.char_offset);
          return {
            char,
            fullWord,
            wordStartOffset: cleanStart,
            wordEndOffset: this.caret.char_offset,
            blockIdx: this.caret.block_idx,
            runIdx: this.caret.run_idx,
            charOffset: this.caret.char_offset - 1,
            isSelection: false,
          };
        }
      }

      // Case B: Backspacing alphanumeric or symbol character
      let cleanStart = this.caret.char_offset - 1;
      while (cleanStart > 0 && /[\w\-]/.test(run.text[cleanStart - 1])) {
        cleanStart--;
      }
      let cleanEnd = this.caret.char_offset - 1;
      while (cleanEnd < run.text.length && /[\w\-]/.test(run.text[cleanEnd])) {
        cleanEnd++;
      }

      let start = cleanStart;
      let end = cleanEnd;

      // Word Space Inclusion Logic
      if (end < run.text.length && run.text[end] === ' ') {
        end++;
      } else if (
        start > 0 &&
        run.text[start - 1] === ' ' &&
        (end >= run.text.length || /[.,!?;:\)\]\}\"']/.test(run.text[end]))
      ) {
        start--;
      }

      const fullWord = run.text.substring(start, end) || char;
      return {
        char,
        fullWord,
        wordStartOffset: start,
        wordEndOffset: end,
        blockIdx: this.caret.block_idx,
        runIdx: this.caret.run_idx,
        charOffset: this.caret.char_offset - 1,
        isSelection: false,
      };
    }

    // At char_offset === 0, inspect preceding run in same paragraph
    if (this.caret.char_offset === 0 && this.caret.run_idx > 0) {
      const prevRun = p.runs[this.caret.run_idx - 1];
      if (prevRun && prevRun.text.length > 0) {
        const char = prevRun.text[prevRun.text.length - 1];
        let start = prevRun.text.length - 1;
        while (start > 0 && /[\w\-]/.test(prevRun.text[start - 1])) {
          start--;
        }
        let end = prevRun.text.length;
        if (end > start && prevRun.text[end - 1] === ' ') {
          // already includes trailing space
        } else if (start > 0 && prevRun.text[start - 1] === ' ') {
          start--;
        }
        const fullWord = prevRun.text.substring(start) || char;
        return {
          char,
          fullWord,
          wordStartOffset: start,
          wordEndOffset: prevRun.text.length,
          blockIdx: this.caret.block_idx,
          runIdx: this.caret.run_idx - 1,
          charOffset: prevRun.text.length - 1,
          isSelection: false,
        };
      }
    }

    return null;
  }

  /**
   * Peek character and containing full word after caret (for Delete forward review tracking)
   */
  public peekCharAndWordAfterCaret(): {
    char: string;
    fullWord: string;
    wordStartOffset: number;
    wordEndOffset: number;
    blockIdx: number;
    runIdx: number;
    charOffset: number;
    isSelection: boolean;
    selectedText?: string;
  } | null {
    if (this.selection) {
      let selected = this.getSelectedText();
      const block = this.document.body[this.caret.block_idx];
      const p = block && block.type === 'paragraph' ? block.data : null;
      const run = p?.runs[this.caret.run_idx];
      let fullWord = selected;

      if (run && run.text && selected && !selected.endsWith(' ') && !selected.startsWith(' ')) {
        const afterOffset = this.selection.end.char_offset;
        if (afterOffset < run.text.length && run.text[afterOffset] === ' ') {
          fullWord = selected + ' ';
        } else if (this.selection.start.char_offset > 0 && run.text[this.selection.start.char_offset - 1] === ' ') {
          fullWord = ' ' + selected;
        }
      }

      return {
        char: selected,
        fullWord,
        wordStartOffset: this.selection.start.char_offset,
        wordEndOffset: this.selection.end.char_offset,
        blockIdx: this.caret.block_idx,
        runIdx: this.caret.run_idx,
        charOffset: this.caret.char_offset,
        isSelection: true,
        selectedText: selected,
      };
    }

    const block = this.document.body[this.caret.block_idx];
    if (!block || block.type !== 'paragraph') return null;

    const p = block.data;
    const run = p.runs[this.caret.run_idx];

    if (run && this.caret.char_offset < run.text.length) {
      const char = run.text[this.caret.char_offset] || '';

      // Deleting a space that trails a word
      if (char === ' ') {
        let cleanEnd = this.caret.char_offset;
        while (cleanEnd > 0 && run.text[cleanEnd - 1] === ' ') {
          cleanEnd--;
        }
        if (cleanEnd > 0 && /[\w\-]/.test(run.text[cleanEnd - 1])) {
          let cleanStart = cleanEnd - 1;
          while (cleanStart > 0 && /[\w\-]/.test(run.text[cleanStart - 1])) {
            cleanStart--;
          }
          const fullWord = run.text.substring(cleanStart, this.caret.char_offset + 1);
          return {
            char,
            fullWord,
            wordStartOffset: cleanStart,
            wordEndOffset: this.caret.char_offset + 1,
            blockIdx: this.caret.block_idx,
            runIdx: this.caret.run_idx,
            charOffset: this.caret.char_offset,
            isSelection: false,
          };
        }
      }

      let cleanStart = this.caret.char_offset;
      while (cleanStart > 0 && /[\w\-]/.test(run.text[cleanStart - 1])) {
        cleanStart--;
      }
      let cleanEnd = this.caret.char_offset;
      while (cleanEnd < run.text.length && /[\w\-]/.test(run.text[cleanEnd])) {
        cleanEnd++;
      }

      let start = cleanStart;
      let end = cleanEnd;

      if (end < run.text.length && run.text[end] === ' ') {
        end++;
      } else if (
        start > 0 &&
        run.text[start - 1] === ' ' &&
        (end >= run.text.length || /[.,!?;:\)\]\}\"']/.test(run.text[end]))
      ) {
        start--;
      }

      const fullWord = run.text.substring(start, end) || char;
      return {
        char,
        fullWord,
        wordStartOffset: start,
        wordEndOffset: end,
        blockIdx: this.caret.block_idx,
        runIdx: this.caret.run_idx,
        charOffset: this.caret.char_offset,
        isSelection: false,
      };
    }

    return null;
  }

  /**
   * Wordcraft Reversible Rejection: removes tracked inserted text directly from document AST
   */
  public revertTrackedInsertion(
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
    }
  ): PageDisplayList[] {
    if (!text && !position?.affectedWord && !position?.afterWord) return this.pages;
    this.pushUndoSnapshot('Reject Insertion');

    let reverted = false;

    // Helper to revert inside a paragraph
    const revertInParagraph = (p: Paragraph, targetRunIdx?: number): boolean => {
      // Strategy 1: Before & after word replacement (e.g. before "cat", after "cats")
      let bWord = position?.beforeWord;
      let aWord = position?.afterWord;

      if (!bWord && !aWord && position?.affectedWord && position.affectedWord.includes(' → ')) {
        const parts = position.affectedWord.split(' → ');
        bWord = parts[0]?.trim();
        aWord = parts[1]?.trim();
      }

      if (aWord && bWord !== undefined && aWord !== bWord) {
        // Try target run first
        const searchRuns = targetRunIdx !== undefined && p.runs[targetRunIdx]
          ? [p.runs[targetRunIdx], ...p.runs.filter((_, idx) => idx !== targetRunIdx)]
          : p.runs;

        for (const run of searchRuns) {
          if (run.text && run.text.includes(aWord)) {
            run.text = run.text.replace(aWord, bWord);
            return true;
          }
        }
      }

      // Strategy 2: Exact run at charOffset
      if (targetRunIdx !== undefined && text) {
        const runIdx = Math.min(targetRunIdx, Math.max(0, p.runs.length - 1));
        const run = p.runs[runIdx];
        if (run && run.text) {
          const offset = position?.charOffset ?? -1;
          // Exact offset check
          if (
            offset >= 0 &&
            offset + text.length <= run.text.length &&
            run.text.substring(offset, offset + text.length) === text
          ) {
            run.text = run.text.substring(0, offset) + run.text.substring(offset + text.length);
            return true;
          }

          // Check with trailing space if user typed word + space
          const textWithSpace = text.endsWith(' ') ? text : text + ' ';
          if (
            offset >= 0 &&
            offset + textWithSpace.length <= run.text.length &&
            run.text.substring(offset, offset + textWithSpace.length) === textWithSpace
          ) {
            run.text = run.text.substring(0, offset) + run.text.substring(offset + textWithSpace.length);
            return true;
          }

          // Find occurrence closest to recorded offset in this target run
          let bestIdx = -1;
          let bestDist = Infinity;
          let searchIdx = run.text.indexOf(text);
          while (searchIdx !== -1) {
            const dist = Math.abs(searchIdx - (offset >= 0 ? offset : 0));
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = searchIdx;
            }
            searchIdx = run.text.indexOf(text, searchIdx + 1);
          }
          if (bestIdx !== -1) {
            run.text = run.text.substring(0, bestIdx) + run.text.substring(bestIdx + text.length);
            return true;
          }
        }
      }

      // Strategy 3: Check other runs in the same paragraph
      if (text) {
        for (const run of p.runs) {
          if (run.text && run.text.includes(text)) {
            const idx = run.text.indexOf(text);
            run.text = run.text.substring(0, idx) + run.text.substring(idx + text.length);
            return true;
          }
        }
      }

      return false;
    };

    // 1. Target recorded blockIdx
    if (position?.blockIdx !== undefined && position.blockIdx < this.document.body.length) {
      const block = this.document.body[position.blockIdx];
      if (block && block.type === 'paragraph') {
        reverted = revertInParagraph(block.data, position.runIdx);
      } else if (block && block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const p of cell.paragraphs) {
              if (revertInParagraph(p, position.runIdx)) {
                reverted = true;
                break;
              }
            }
            if (reverted) break;
          }
          if (reverted) break;
        }
      }
    }

    // 2. Try Hit-testing using screen coordinates if not reverted
    if (!reverted && position?.pageIndex !== undefined && position.x !== undefined && position.y !== undefined) {
      try {
        this.hitTest(position.pageIndex, position.x, position.y);
        if (this.caret.block_idx !== undefined && this.caret.block_idx < this.document.body.length) {
          const block = this.document.body[this.caret.block_idx];
          if (block && block.type === 'paragraph') {
            reverted = revertInParagraph(block.data, this.caret.run_idx);
          }
        }
      } catch {}
    }

    this.refreshLayout();
    return this.pages;
  }

  /**
   * Wordcraft Reversible Rejection: restores deleted text back into exact document position
   */
  public revertTrackedDeletion(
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
    }
  ): PageDisplayList[] {
    if (!textToRestore) return this.pages;
    this.pushUndoSnapshot('Reject Deletion');

    let restored = false;
    // Wordcraft Standard: Always restore the exact deleted characters, NEVER replace with fullWord!
    const effectiveRestore = textToRestore;

    // 1. Direct AST restoration at recorded block/run/char_offset
    if (position?.blockIdx !== undefined && position.blockIdx < this.document.body.length) {
      const block = this.document.body[position.blockIdx];
      if (block && block.type === 'paragraph') {
        const p = block.data;
        if (p.runs.length === 0) {
          p.runs.push(createDefaultRun(''));
        }
        const runIdx = Math.min(position.runIdx ?? 0, Math.max(0, p.runs.length - 1));
        const run = p.runs[runIdx];
        if (run) {
          const offset = Math.min(Math.max(0, position.charOffset ?? run.text.length), run.text.length);
          run.text = run.text.substring(0, offset) + effectiveRestore + run.text.substring(offset);
          this.caret = {
            block_idx: position.blockIdx,
            run_idx: runIdx,
            char_offset: offset + effectiveRestore.length,
          };
          restored = true;
        }
      } else if (block && block.type === 'table') {
        const row = block.data.rows[0];
        const cell = row?.cells[0];
        const p = cell?.paragraphs[0];
        if (p) {
          if (!p.runs || p.runs.length === 0) {
            p.runs = [createDefaultRun('')];
          }
          const run = p.runs[0];
          const offset = Math.min(Math.max(0, position.charOffset ?? run.text.length), run.text.length);
          run.text = run.text.substring(0, offset) + effectiveRestore + run.text.substring(offset);
          restored = true;
        }
      }
    }

    // 2. Screen coordinates hitTest restoration
    if (!restored && position?.pageIndex !== undefined && position.x !== undefined && position.y !== undefined) {
      try {
        this.hitTest(position.pageIndex, position.x, position.y);
        this.insertText(effectiveRestore);
        restored = true;
      } catch {}
    }

    // 3. Fallback: insert at current caret
    if (!restored) {
      this.insertText(effectiveRestore);
    }

    this.refreshLayout();
    return this.pages;
  }

  /**
   * Wordcraft Standard: Computes live pixel-perfect bounding rectangle for any revision
   * on the current rendered canvas pages, preventing visual drift or misaligned highlights.
   */
  public getRevisionLiveRect(rev: {
    id?: string;
    pageIndex?: number;
    blockIdx?: number;
    runIdx?: number;
    charOffset?: number;
    text?: string;
    fullWord?: string;
    affectedWord?: string;
    originalText?: string;
    rect?: { x: number; y: number; width: number; height: number; pageIndex: number };
  }): { x: number; y: number; width: number; height: number; pageIndex: number } | null {
    if (!rev) return null;

    // 1. Exact match by rev.id on laid out TextItems across all rendered pages
    if (rev.id) {
      for (let pIdx = 0; pIdx < this.pages.length; pIdx++) {
        const page = this.pages[pIdx];
        const matchingItems = page.items.filter(
          (item) => item.type === 'Text' && (item as any).revision_id === rev.id
        ) as any[];

        if (matchingItems.length > 0) {
          let minX = Infinity;
          let minY = Infinity;
          let maxX = -Infinity;
          let maxY = -Infinity;
          for (const match of matchingItems) {
            minX = Math.min(minX, match.x);
            minY = Math.min(minY, match.y);
            maxX = Math.max(maxX, match.x + (match.width_px || 0));
            maxY = Math.max(maxY, match.y + (match.height_px || 18));
          }
          return {
            x: Math.round(minX),
            y: Math.round(minY),
            width: Math.max(16, Math.round(maxX - minX)),
            height: Math.max(14, Math.round(maxY - minY)),
            pageIndex: page.page_index,
          };
        }
      }
    }

    const targetPageIdx = rev.rect?.pageIndex ?? rev.pageIndex ?? 0;
    const page = this.pages[targetPageIdx] || this.pages.find((p) => p.page_index === targetPageIdx) || this.pages[0];
    if (!page) return rev.rect || null;

    // 2. Search items on page for matching block_idx, run_idx, and char_start
    if (rev.blockIdx !== undefined) {
      for (const item of page.items) {
        if (item.type === 'Text') {
          const tItem = item as any;
          if (tItem.block_idx === rev.blockIdx && (rev.runIdx === undefined || tItem.run_idx === rev.runIdx)) {
            const start = tItem.char_start ?? 0;
            const end = start + (tItem.text?.length || 0);
            const targetOffset = rev.charOffset ?? 0;
            if (targetOffset >= start && targetOffset <= end) {
              const charWidth = tItem.width_px / Math.max(1, tItem.text?.length || 1);
              const offsetFromStart = targetOffset - start;
              const xPos = tItem.x + offsetFromStart * charWidth;
              const textLen = rev.text ? rev.text.length : 1;
              const width = Math.max(16, charWidth * textLen);
              return {
                x: Math.round(xPos),
                y: Math.round(tItem.y),
                width: Math.min(width, Math.max(20, page.width_px - xPos)),
                height: tItem.height_px || 18,
                pageIndex: page.page_index,
              };
            }
          }
        }
      }

      // Check matching block_idx and contained text
      for (const item of page.items) {
        if (item.type === 'Text') {
          const tItem = item as any;
          const searchTarget = (rev.fullWord || rev.text || rev.originalText || '').trim();
          if (tItem.block_idx === rev.blockIdx && searchTarget && tItem.text && tItem.text.includes(searchTarget)) {
            const idx = tItem.text.indexOf(searchTarget);
            const charWidth = tItem.width_px / Math.max(1, tItem.text.length);
            const xPos = tItem.x + idx * charWidth;
            return {
              x: Math.round(xPos),
              y: Math.round(tItem.y),
              width: Math.max(16, Math.round(charWidth * searchTarget.length)),
              height: tItem.height_px || 18,
              pageIndex: page.page_index,
            };
          }
        }
      }
    }

    // 3. Text search on the target page
    const cleanSearch = (rev.fullWord || rev.text || rev.originalText || '').trim();
    if (cleanSearch) {
      for (const item of page.items) {
        if (item.type === 'Text') {
          const tItem = item as any;
          if (tItem.text && tItem.text.includes(cleanSearch)) {
            const idx = tItem.text.indexOf(cleanSearch);
            const charWidth = tItem.width_px / Math.max(1, tItem.text.length);
            const xPos = tItem.x + idx * charWidth;
            return {
              x: Math.round(xPos),
              y: Math.round(tItem.y),
              width: Math.max(16, Math.round(charWidth * cleanSearch.length)),
              height: tItem.height_px || 18,
              pageIndex: page.page_index,
            };
          }
        }
      }
    }

    return rev.rect || null;
  }

  /**
   * Wordcraft Reversible Rejection for Formatting:
   * Reverts bold, italic, underline, color, font size, etc. on the target word/run
   */
  public revertTrackedFormatting(
    property: string,
    oldValue: any,
    position?: {
      blockIdx?: number;
      runIdx?: number;
      charOffset?: number;
      pageIndex?: number;
      x?: number;
      y?: number;
      fullWord?: string;
      affectedWord?: string;
    }
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Reject Format Change');
    const propLower = property.toLowerCase();

    const applyRevertToRun = (r: Run) => {
      switch (propLower) {
        case 'bold':
          r.bold = Boolean(oldValue);
          break;
        case 'italic':
          r.italic = Boolean(oldValue);
          break;
        case 'underline':
          r.underline = Boolean(oldValue);
          break;
        case 'strikethrough':
          r.strikethrough = Boolean(oldValue);
          break;
        case 'subscript':
          r.subscript = Boolean(oldValue);
          break;
        case 'superscript':
          r.superscript = Boolean(oldValue);
          break;
        case 'forecolor':
        case 'color':
          r.color = oldValue || '#000000';
          break;
        case 'hilitecolor':
        case 'highlight':
          r.highlight = oldValue === 'transparent' ? null : oldValue;
          break;
        case 'fontsize':
        case 'growfont':
        case 'shrinkfont':
        case 'increasefontsize':
        case 'decreasefontsize':
          r.font_size_pt = parseFloat(oldValue) || 11;
          break;
        case 'fontname':
        case 'font_family':
          r.font_family = oldValue || 'Calibri';
          break;
        case 'clearformatting':
          if (oldValue && typeof oldValue === 'object') {
            r.bold = Boolean(oldValue.bold);
            r.italic = Boolean(oldValue.italic);
            r.underline = Boolean(oldValue.underline);
            r.strikethrough = Boolean(oldValue.strikethrough);
            r.color = oldValue.color || '#000000';
            r.highlight = oldValue.highlight || null;
            r.font_size_pt = parseFloat(oldValue.font_size) || 11;
            r.font_family = oldValue.font_name || 'Calibri';
          }
          break;
      }
    };

    let reverted = false;
    const targetWord = position?.affectedWord || position?.fullWord;

    // 1. Revert in target paragraph if blockIdx is given
    if (position?.blockIdx !== undefined && position.blockIdx < this.document.body.length) {
      const block = this.document.body[position.blockIdx];
      if (block && block.type === 'paragraph') {
        const p = block.data;
        if (targetWord) {
          const cleanTarget = targetWord.trim();
          for (const r of p.runs) {
            if (r.text && (r.text.includes(cleanTarget) || cleanTarget.includes(r.text.trim()))) {
              applyRevertToRun(r);
              reverted = true;
            }
          }
        }
        if (!reverted && position.runIdx !== undefined && position.runIdx < p.runs.length) {
          applyRevertToRun(p.runs[position.runIdx]);
          reverted = true;
        }
      }
    }

    // 2. Search whole document body for targetWord if not yet reverted
    if (!reverted && targetWord) {
      const cleanTarget = targetWord.trim();
      for (const block of this.document.body) {
        if (block.type === 'paragraph') {
          for (const r of block.data.runs) {
            if (r.text && (r.text.includes(cleanTarget) || cleanTarget.includes(r.text.trim()))) {
              applyRevertToRun(r);
              reverted = true;
            }
          }
          if (reverted) break;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  // ==================== NON-DESTRUCTIVE TRACK CHANGES (OOXML / WORDCRAFT STANDARD) ====================
  public isTrackingChanges: boolean = false;
  public trackingAuthor: string = 'Author';

  public setTracking(active: boolean, author: string = 'Author'): void {
    this.isTrackingChanges = active;
    this.trackingAuthor = author || 'Author';
  }

  /**
   * Non-destructive insertText: wraps newly typed text into a tagged Run with revision_type='insert'
   */
  public override insertText(text: string): { caret: CaretRect; pages: PageDisplayList[] } {
    if (!this.isTrackingChanges) {
      return super.insertText(text);
    }

    if (this.selection) {
      this.deleteSelection();
    }

    const isBoundary = /[\s\.,!?;:\n\r\t]/.test(text) || text.length > 1;
    this.pushUndoSnapshot('Typing (Tracked)', true, isBoundary);

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      if (p.runs.length === 0) {
        p.runs.push(createDefaultRun(''));
      }
      let run = p.runs[this.caret.run_idx];
      if (!run) {
        run = p.runs[0];
        this.caret.run_idx = 0;
      }

      const now = Date.now();
      // If current run is already an insertion by the author and not breaking on space, coalesce
      if (run.revision_type === 'insert' && run.revision_id && !(run.text.endsWith(' ') && !/^\s+$/.test(text))) {
        const offset = Math.min(this.caret.char_offset, run.text.length);
        run.text = run.text.substring(0, offset) + text + run.text.substring(offset);
        this.caret.char_offset = offset + text.length;
        this.refreshLayout();
        return { caret: this.getCaretRect(), pages: this.pages };
      }

      // Otherwise create a new tagged insertion run (<w:ins>)
      const revId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;
      const offset = Math.min(this.caret.char_offset, run.text.length);
      const leftText = run.text.substring(0, offset);
      const rightText = run.text.substring(offset);

      const newRun: Run = {
        ...createDefaultRun(text),
        font_family: run.font_family || 'Calibri',
        font_size_pt: run.font_size_pt || 11,
        bold: Boolean(run.bold),
        italic: Boolean(run.italic),
        underline: true,
        color: '#059669',
        revision_id: revId,
        revision_type: 'insert',
        revision_author: this.trackingAuthor || 'Author',
        revision_date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      if (leftText.length === 0 && rightText.length === 0) {
        p.runs[this.caret.run_idx] = newRun;
        this.caret.char_offset = text.length;
      } else if (leftText.length === 0) {
        p.runs.splice(this.caret.run_idx, 0, newRun);
        this.caret.char_offset = text.length;
      } else if (rightText.length === 0) {
        p.runs.splice(this.caret.run_idx + 1, 0, newRun);
        this.caret.run_idx += 1;
        this.caret.char_offset = text.length;
      } else {
        run.text = leftText;
        const rightRun: Run = { ...run, id: `run-${now}-r`, text: rightText };
        p.runs.splice(this.caret.run_idx + 1, 0, newRun, rightRun);
        this.caret.run_idx += 1;
        this.caret.char_offset = text.length;
      }

      this.refreshLayout();
      return { caret: this.getCaretRect(), pages: this.pages };
    }

    return super.insertText(text);
  }

  /**
   * Non-destructive deleteBackspace: Instead of removing text, applies a deletion mark (<w:del>)
   */
  public override deleteBackspace(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (!this.isTrackingChanges) {
      return super.deleteBackspace();
    }

    if (this.selection) {
      return this.deleteSelection();
    }

    this.pushUndoSnapshot('Backspace (Tracked)');

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      if (p.runs.length === 0) {
        return super.deleteBackspace();
      }

      let rIdx = this.caret.run_idx;
      let cOffset = this.caret.char_offset;

      // If at start of a run, move backward skipping already-deleted runs
      if (cOffset === 0 && rIdx > 0) {
        let scan = rIdx - 1;
        while (scan > 0 && p.runs[scan]?.revision_type === 'delete') {
          scan--;
        }
        rIdx = scan;
        cOffset = p.runs[rIdx]?.text?.length || 0;
      }

      const run = p.runs[rIdx];
      if (run && cOffset > 0) {
        let deleteCount = 1;
        if (cOffset >= 2) {
          const high = run.text.charCodeAt(cOffset - 2);
          const low = run.text.charCodeAt(cOffset - 1);
          if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
            deleteCount = 2;
          }
        }

        const charToDelete = run.text.substring(cOffset - deleteCount, cOffset);

        // Subcase 1: Deleting from an insertion run created during this session
        if (run.revision_type === 'insert') {
          if (run.text.length <= deleteCount) {
            p.runs.splice(rIdx, 1);
            if (p.runs.length === 0) p.runs.push(createDefaultRun(''));
            this.caret.run_idx = Math.max(0, rIdx - 1);
            this.caret.char_offset = p.runs[this.caret.run_idx]?.text?.length || 0;
          } else {
            run.text = run.text.substring(0, cOffset - deleteCount) + run.text.substring(cOffset);
            this.caret.run_idx = rIdx;
            this.caret.char_offset = cOffset - deleteCount;
          }
          this.refreshLayout();
          return { caret: this.getCaretRect(), pages: this.pages };
        }

        // Subcase 2: Non-Destructive Tagging of normal text (<w:del>)
        const now = Date.now();
        const leftText = run.text.substring(0, cOffset - deleteCount);
        const rightText = run.text.substring(cOffset);

        // Coalesce continuous backspaces into adjacent deletion run if possible
        const nextRun = p.runs[rIdx + 1];
        if (rightText.length === 0 && nextRun && nextRun.revision_type === 'delete' && nextRun.revision_author === (this.trackingAuthor || 'Author')) {
          run.text = leftText;
          nextRun.text = charToDelete + nextRun.text;
          this.caret.run_idx = rIdx;
          this.caret.char_offset = leftText.length;
          this.refreshLayout();
          return { caret: this.getCaretRect(), pages: this.pages };
        }

        const revId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;
        const delRun: Run = {
          ...run,
          id: `del-${now}`,
          text: charToDelete,
          revision_id: revId,
          revision_type: 'delete',
          revision_author: this.trackingAuthor || 'Author',
          revision_date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          strikethrough: true,
          color: '#E11D48',
        };

        if (leftText.length === 0 && rightText.length === 0) {
          p.runs[rIdx] = delRun;
          this.caret.run_idx = rIdx;
          this.caret.char_offset = 0;
        } else if (leftText.length === 0) {
          p.runs.splice(rIdx, 0, delRun);
          this.caret.run_idx = rIdx;
          this.caret.char_offset = 0;
        } else if (rightText.length === 0) {
          run.text = leftText;
          p.runs.splice(rIdx + 1, 0, delRun);
          this.caret.run_idx = rIdx;
          this.caret.char_offset = leftText.length;
        } else {
          run.text = leftText;
          const rightRun: Run = { ...run, id: `run-${now}-r`, text: rightText };
          p.runs.splice(rIdx + 1, 0, delRun, rightRun);
          this.caret.run_idx = rIdx;
          this.caret.char_offset = leftText.length;
        }

        this.refreshLayout();
        return { caret: this.getCaretRect(), pages: this.pages };
      }
    }

    return super.deleteBackspace();
  }

  /**
   * Non-destructive deleteForward (Delete key): Applies a deletion mark (<w:del>)
   */
  public override deleteForward(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (!this.isTrackingChanges) {
      return super.deleteForward();
    }

    if (this.selection) {
      return this.deleteSelection();
    }

    this.pushUndoSnapshot('Delete (Tracked)');

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      if (p.runs.length === 0) {
        return super.deleteForward();
      }

      let rIdx = this.caret.run_idx;
      let cOffset = this.caret.char_offset;

      if (cOffset >= (p.runs[rIdx]?.text?.length || 0)) {
        let scan = rIdx + 1;
        while (scan < p.runs.length && p.runs[scan]?.revision_type === 'delete') {
          scan++;
        }
        if (scan < p.runs.length) {
          rIdx = scan;
          cOffset = 0;
        }
      }

      const run = p.runs[rIdx];
      if (run && cOffset < run.text.length) {
        let deleteCount = 1;
        if (cOffset + 1 < run.text.length) {
          const high = run.text.charCodeAt(cOffset);
          const low = run.text.charCodeAt(cOffset + 1);
          if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
            deleteCount = 2;
          }
        }

        const charToDelete = run.text.substring(cOffset, cOffset + deleteCount);

        if (run.revision_type === 'insert') {
          if (run.text.length <= deleteCount) {
            p.runs.splice(rIdx, 1);
            if (p.runs.length === 0) p.runs.push(createDefaultRun(''));
            this.caret.run_idx = Math.min(rIdx, p.runs.length - 1);
            this.caret.char_offset = 0;
          } else {
            run.text = run.text.substring(0, cOffset) + run.text.substring(cOffset + deleteCount);
            this.caret.run_idx = rIdx;
            this.caret.char_offset = cOffset;
          }
          this.refreshLayout();
          return { caret: this.getCaretRect(), pages: this.pages };
        }

        const now = Date.now();
        const leftText = run.text.substring(0, cOffset);
        const rightText = run.text.substring(cOffset + deleteCount);

        const revId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;
        const delRun: Run = {
          ...run,
          id: `del-${now}`,
          text: charToDelete,
          revision_id: revId,
          revision_type: 'delete',
          revision_author: this.trackingAuthor || 'Author',
          revision_date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          strikethrough: true,
          color: '#E11D48',
        };

        if (leftText.length === 0 && rightText.length === 0) {
          p.runs[rIdx] = delRun;
          this.caret.run_idx = rIdx;
          this.caret.char_offset = 0;
        } else if (leftText.length === 0) {
          p.runs.splice(rIdx, 0, delRun);
          this.caret.run_idx = rIdx + 1;
          this.caret.char_offset = 0;
        } else if (rightText.length === 0) {
          run.text = leftText;
          p.runs.splice(rIdx + 1, 0, delRun);
          this.caret.run_idx = rIdx;
          this.caret.char_offset = leftText.length;
        } else {
          run.text = leftText;
          const rightRun: Run = { ...run, id: `run-${now}-r`, text: rightText };
          p.runs.splice(rIdx + 1, 0, delRun, rightRun);
          this.caret.run_idx = rIdx + 2;
          this.caret.char_offset = 0;
        }

        this.refreshLayout();
        return { caret: this.getCaretRect(), pages: this.pages };
      }
    }

    return super.deleteForward();
  }

  /**
   * Non-destructive deleteSelection: Marks selected range with deletion tags (<w:del>)
   */
  public override deleteSelection(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (!this.selection) return { caret: this.getCaretRect(), pages: this.pages };

    if (!this.isTrackingChanges) {
      return super.deleteSelection();
    }

    this.pushUndoSnapshot('Delete Selection (Tracked)');
    const { start, end } = this.selection;
    const now = Date.now();
    const revId = `rev-${now}-${Math.random().toString(36).slice(2, 6)}`;

    if (start.block_idx === end.block_idx) {
      const block = this.document.body[start.block_idx];
      if (block && block.type === 'paragraph') {
        const p = block.data;
        const newRuns: Run[] = [];

        for (let r = 0; r < p.runs.length; r++) {
          const run = p.runs[r];
          if (r < start.run_idx || r > end.run_idx) {
            newRuns.push(run);
          } else if (r === start.run_idx && r === end.run_idx) {
            const minOff = Math.min(start.char_offset, end.char_offset);
            const maxOff = Math.max(start.char_offset, end.char_offset);
            const left = run.text.substring(0, minOff);
            const selected = run.text.substring(minOff, maxOff);
            const right = run.text.substring(maxOff);

            if (left) newRuns.push({ ...run, text: left });
            if (selected) {
              if (run.revision_type !== 'insert') {
                newRuns.push({
                  ...run,
                  id: `del-${now}-${r}`,
                  text: selected,
                  revision_id: revId,
                  revision_type: 'delete',
                  revision_author: this.trackingAuthor || 'Author',
                  revision_date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  strikethrough: true,
                  color: '#E11D48',
                });
              }
            }
            if (right) newRuns.push({ ...run, id: `run-${now}-r`, text: right });
          } else if (r === start.run_idx) {
            const left = run.text.substring(0, start.char_offset);
            const selected = run.text.substring(start.char_offset);
            if (left) newRuns.push({ ...run, text: left });
            if (selected && run.revision_type !== 'insert') {
              newRuns.push({
                ...run,
                id: `del-${now}-${r}`,
                text: selected,
                revision_id: revId,
                revision_type: 'delete',
                revision_author: this.trackingAuthor || 'Author',
                revision_date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                strikethrough: true,
                color: '#E11D48',
              });
            }
          } else if (r === end.run_idx) {
            const selected = run.text.substring(0, end.char_offset);
            const right = run.text.substring(end.char_offset);
            if (selected && run.revision_type !== 'insert') {
              newRuns.push({
                ...run,
                id: `del-${now}-${r}`,
                text: selected,
                revision_id: revId,
                revision_type: 'delete',
                revision_author: this.trackingAuthor || 'Author',
                revision_date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                strikethrough: true,
                color: '#E11D48',
              });
            }
            if (right) newRuns.push({ ...run, text: right });
          } else {
            if (run.revision_type !== 'insert') {
              newRuns.push({
                ...run,
                id: `del-${now}-${r}`,
                revision_id: revId,
                revision_type: 'delete',
                revision_author: this.trackingAuthor || 'Author',
                revision_date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                strikethrough: true,
                color: '#E11D48',
              });
            }
          }
        }

        p.runs = newRuns.length > 0 ? newRuns : [createDefaultRun('')];
        this.caret = {
          block_idx: start.block_idx,
          run_idx: start.run_idx,
          char_offset: start.char_offset,
        };
        this.selection = null;
        this.refreshLayout();
        return { caret: this.getCaretRect(), pages: this.pages };
      }
    }

    return super.deleteSelection();
  }

  /**
   * Wordcraft Ground-Truth: Extracts all active revisions directly from the document AST
   */
  public getTrackedRevisionsFromDoc(): TrackedRevision[] {
    const revMap = new Map<string, TrackedRevision>();

    const scanRuns = (runs: Run[], blockIdx: number) => {
      let charCounter = 0;
      for (let rIdx = 0; rIdx < runs.length; rIdx++) {
        const run = runs[rIdx];
        if (run.revision_id && run.revision_type) {
          const revId = run.revision_id;
          const existing = revMap.get(revId);
          if (existing) {
            existing.text += run.text;
            if (existing.type === 'delete') {
              existing.originalText = (existing.originalText || '') + run.text;
            }
          } else {
            const pText = runs.map((r) => r.text).join('');
            let wordStart = Math.max(0, charCounter);
            while (wordStart > 0 && !/\s/.test(pText[wordStart - 1])) {
              wordStart--;
            }
            let wordEnd = charCounter + run.text.length;
            while (wordEnd < pText.length && !/\s/.test(pText[wordEnd])) {
              wordEnd++;
            }
            const fullWord = pText.substring(wordStart, wordEnd) || run.text;

            revMap.set(revId, {
              id: revId,
              type: run.revision_type,
              author: run.revision_author || 'Author',
              date: run.revision_date || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              text: run.text,
              originalText: run.revision_type === 'delete' ? run.text : '',
              fullWord,
              affectedWord: fullWord,
              status: 'pending',
              blockIdx,
              runIdx: rIdx,
              charOffset: charCounter,
              _lastUpdated: Date.now(),
            });
          }
        }
        charCounter += run.text.length;
      }
    };

    for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
      const block = this.document.body[bIdx];
      if (block.type === 'paragraph') {
        scanRuns(block.data.runs, bIdx);
      } else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const cp of cell.paragraphs) {
              scanRuns(cp.runs, bIdx);
            }
          }
        }
      }
    }

    const list = Array.from(revMap.values());
    for (const rev of list) {
      rev.rect = this.getRevisionLiveRect(rev) || undefined;
      rev.pageIndex = rev.rect?.pageIndex ?? 0;
    }
    return list;
  }

  /**
   * Wordcraft Standard Accept: Unwraps <w:ins> into permanent text and removes <w:del> nodes completely
   */
  public acceptRevision(revId: string): PageDisplayList[] {
    if (!revId || typeof revId !== 'string') return this.pages;
    this.pushUndoSnapshot('Accept Revision');
    const processParagraph = (p: Paragraph) => {
      const remaining: Run[] = [];
      for (const run of p.runs) {
        if (run.revision_id && run.revision_id === revId) {
          if (run.revision_type === 'insert') {
            remaining.push({
              ...run,
              revision_id: null,
              revision_type: null,
              revision_author: null,
              revision_date: null,
              underline: false,
              color: run.color === '#059669' ? '#000000' : run.color,
            });
          }
          // If delete, omitted from remaining -> permanently deleted from document!
        } else {
          remaining.push(run);
        }
      }
      p.runs = remaining.length > 0 ? remaining : [createDefaultRun('')];
      coalesceParagraphRuns(p);
    };

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        processParagraph(block.data);
      } else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const cp of cell.paragraphs) {
              processParagraph(cp);
            }
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  /**
   * Wordcraft Standard Reject: Unwraps <w:del> into restored text and removes <w:ins> nodes completely
   */
  public rejectRevision(revId: string): PageDisplayList[] {
    if (!revId || typeof revId !== 'string') return this.pages;
    this.pushUndoSnapshot('Reject Revision');
    const processParagraph = (p: Paragraph) => {
      const remaining: Run[] = [];
      for (const run of p.runs) {
        if (run.revision_id && run.revision_id === revId) {
          if (run.revision_type === 'delete') {
            remaining.push({
              ...run,
              revision_id: null,
              revision_type: null,
              revision_author: null,
              revision_date: null,
              strikethrough: false,
              color: run.color === '#E11D48' ? '#000000' : run.color,
            });
          }
          // If insert, omitted from remaining -> completely removed from document!
        } else {
          remaining.push(run);
        }
      }
      p.runs = remaining.length > 0 ? remaining : [createDefaultRun('')];
      coalesceParagraphRuns(p);
    };

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        processParagraph(block.data);
      } else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const cp of cell.paragraphs) {
              processParagraph(cp);
            }
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  /**
   * Accept All Pending Revisions
   */
  public acceptAllRevisions(): PageDisplayList[] {
    this.pushUndoSnapshot('Accept All Revisions');
    const processParagraph = (p: Paragraph) => {
      const remaining: Run[] = [];
      for (const run of p.runs) {
        if (run.revision_type === 'insert') {
          remaining.push({
            ...run,
            revision_id: null,
            revision_type: null,
            revision_author: null,
            revision_date: null,
            underline: false,
            color: run.color === '#059669' ? '#000000' : run.color,
          });
        } else if (run.revision_type === 'delete') {
          // drop run permanently
        } else {
          remaining.push(run);
        }
      }
      p.runs = remaining.length > 0 ? remaining : [createDefaultRun('')];
      coalesceParagraphRuns(p);
    };

    for (const block of this.document.body) {
      if (block.type === 'paragraph') processParagraph(block.data);
      else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const cp of cell.paragraphs) processParagraph(cp);
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  /**
   * Reject All Pending Revisions
   */
  public rejectAllRevisions(): PageDisplayList[] {
    this.pushUndoSnapshot('Reject All Revisions');
    const processParagraph = (p: Paragraph) => {
      const remaining: Run[] = [];
      for (const run of p.runs) {
        if (run.revision_type === 'delete') {
          remaining.push({
            ...run,
            revision_id: null,
            revision_type: null,
            revision_author: null,
            revision_date: null,
            strikethrough: false,
            color: run.color === '#E11D48' ? '#000000' : run.color,
          });
        } else if (run.revision_type === 'insert') {
          // drop run permanently
        } else {
          remaining.push(run);
        }
      }
      p.runs = remaining.length > 0 ? remaining : [createDefaultRun('')];
      coalesceParagraphRuns(p);
    };

    for (const block of this.document.body) {
      if (block.type === 'paragraph') processParagraph(block.data);
      else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const cp of cell.paragraphs) processParagraph(cp);
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }
}
