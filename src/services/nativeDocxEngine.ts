import { CaretRect, PageDisplayList } from './tauriDocxService';
import {
  SearchMatchHighlight,
  SearchResultInfo,
  DocPosition,
  Paragraph,
} from './docx/docxTypes';
import { ptToPx, pxToPt, measureText } from './docx/docxUnits';
import { DocxReferenceEngine } from './docx/engine/docxReferenceEngine';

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

  public searchDocument(query: string, matchCase: boolean = false): SearchResultInfo {
    if (!query || !query.trim()) {
      this.clearSearchHighlights();
      return { total: 0, activeIndex: -1, matches: [] };
    }

    this.currentSearchQuery = query;
    this.currentMatchCase = matchCase;
    const q = matchCase ? query : query.toLowerCase();
    const matches: SearchMatchHighlight[] = [];
    let matchIdx = 0;

    for (let pIdx = 0; pIdx < this.pages.length; pIdx++) {
      const page = this.pages[pIdx];
      for (const item of page.items) {
        if (item.type !== 'Text' || !item.text) continue;
        const textToSearch = matchCase ? item.text : item.text.toLowerCase();
        let searchFrom = 0;
        while (searchFrom < textToSearch.length) {
          const idx = textToSearch.indexOf(q, searchFrom);
          if (idx === -1) break;

          const beforeText = item.text.slice(0, idx);
          const matchText = item.text.slice(idx, idx + query.length);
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
            length: query.length,
            table_cell: item.table_cell,
          });

          searchFrom = idx + Math.max(1, query.length);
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
        const res = this.searchDocument(this.currentSearchQuery, this.currentMatchCase);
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
  }

  public getSearchHighlights(): SearchMatchHighlight[] {
    return this.searchMatches;
  }

  public getActiveSearchIndex(): number {
    return this.activeSearchIndex;
  }

  public findText(query: string, matchCase: boolean = false, forward: boolean = true): { found: boolean; caret?: CaretRect; total?: number; activeIndex?: number } {
    if (!query) {
      this.clearSearchHighlights();
      return { found: false, total: 0, activeIndex: -1 };
    }

    if (query !== this.currentSearchQuery || matchCase !== this.currentMatchCase || this.searchMatches.length === 0) {
      const res = this.searchDocument(query, matchCase);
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

  public replaceText(findText: string, replaceText: string, replaceAll: boolean = false, matchCase: boolean = false): { count: number; pages: PageDisplayList[] } {
    if (!findText) return { count: 0, pages: this.pages };
    this.pushUndoSnapshot();

    let count = 0;
    const flags = matchCase ? (replaceAll ? 'g' : '') : (replaceAll ? 'gi' : 'i');
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, flags);

    const replaceInParagraph = (p: Paragraph): boolean => {
      let replaced = false;
      for (const run of p.runs) {
        if (regex.test(run.text)) {
          run.text = run.text.replace(regex, replaceText);
          count++;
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
      this.searchDocument(findText, matchCase);
    } else {
      const selText = this.getSelectedText();
      const isMatch = matchCase ? selText === findText : selText.toLowerCase() === findText.toLowerCase();
      if (isMatch) {
        this.insertText(replaceText);
        count = 1;
      } else {
        const found = this.findText(findText, matchCase, true);
        if (found.found) {
          this.insertText(replaceText);
          count = 1;
        }
      }
      this.refreshLayout();
      this.searchDocument(findText, matchCase);
    }

    return { count, pages: this.pages };
  }

  public replaceWord(oldWord: string, newWord: string, replaceAll: boolean = false): PageDisplayList[] {
    this.pushUndoSnapshot();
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
}
