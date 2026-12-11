import { PageDisplayList, CaretRect } from '../../tauriDocxService';
import {
  CitationSource,
  FootnoteItem,
  IndexEntry,
  AuthorityEntry,
  NoteFormatOptions,
} from '../../../types/document';
import { DocPosition, Paragraph, Run, BlockElement } from '../docxTypes';
import { createDefaultParagraph, createDefaultRun } from '../docxFactory';
import { DocxDesignEngine } from './docxDesignEngine';

export class DocxReferenceEngine extends DocxDesignEngine {
  public getPageOfBlock(blockIdx: number): number {
    for (const page of this.pages) {
      if (page.items.some((it) => (it as any).block_idx === blockIdx)) {
        return page.page_index + 1;
      }
    }
    return 1;
  }

  public getBookmarks(): { id: string; name: string; text?: string; block_idx?: number }[] {
    const map = new Map<string, { id: string; name: string; text?: string; block_idx?: number }>();

    // 1. Check document.bookmarks
    if (this.document.bookmarks) {
      for (const [name, bm] of Object.entries(this.document.bookmarks)) {
        if (name && !map.has(name)) {
          map.set(name, { id: bm.id || name, name, text: bm.text, block_idx: bm.block_idx });
        }
      }
    }

    // 2. Scan paragraphs and runs
    for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
      const block = this.document.body[bIdx];
      if (block.type === 'paragraph') {
        if (block.data.bookmark && !map.has(block.data.bookmark)) {
          map.set(block.data.bookmark, {
            id: block.data.bookmark,
            name: block.data.bookmark,
            block_idx: bIdx,
          });
        }
        for (const run of block.data.runs) {
          if (run.bookmark_name && !map.has(run.bookmark_name)) {
            map.set(run.bookmark_name, {
              id: run.bookmark_name,
              name: run.bookmark_name,
              text: run.text,
              block_idx: bIdx,
            });
          }
        }
      }
    }

    return Array.from(map.values());
  }

  public insertBookmark(name: string): PageDisplayList[] {
    const clean = name.trim().replace(/\s+/g, '_');
    if (!clean) return this.pages;
    this.pushUndoSnapshot('Insert Bookmark');

    if (!this.document.bookmarks) {
      this.document.bookmarks = {};
    }
    this.document.bookmarks[clean] = {
      id: clean,
      name: clean,
      block_idx: this.caret.block_idx,
      run_idx: this.caret.run_idx,
    };

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      block.data.bookmark = clean;

      if (this.selection) {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let b = startB; b <= endB; b++) {
          const blk = this.document.body[b];
          if (blk && blk.type === 'paragraph') {
            for (let r = 0; r < blk.data.runs.length; r++) {
              blk.data.runs[r].bookmark_name = clean;
            }
          }
        }
        this.clearSelection();
      } else {
        const tagText = `[🔖 ${clean}]`;
        const tagRun: Run = {
          ...createDefaultRun(tagText),
          font_family: 'monospace',
          font_size_pt: 10,
          bold: true,
          color: '#185ABD',
          bookmark_name: clean,
        };

        const currentRun = block.data.runs[this.caret.run_idx];
        if (currentRun && currentRun.bookmark_name) {
          const oldName = currentRun.bookmark_name;
          if (oldName && this.document.bookmarks && oldName !== clean) {
            delete this.document.bookmarks[oldName];
          }
          currentRun.bookmark_name = clean;
          currentRun.text = tagText;
          this.refreshLayout();
          return this.pages;
        }
        if (currentRun && currentRun.text.length > 0) {
          const beforeText = currentRun.text.substring(0, this.caret.char_offset);
          const afterText = currentRun.text.substring(this.caret.char_offset);
          currentRun.text = beforeText;

          const afterRun: Run = {
            ...currentRun,
            id: `run-${Date.now()}-after`,
            text: afterText,
            bookmark_name: undefined,
          };

          block.data.runs.splice(this.caret.run_idx + 1, 0, tagRun, afterRun);
          this.caret.run_idx += 2;
          this.caret.char_offset = 0;
        } else {
          const afterRun: Run = {
            ...createDefaultRun(''),
            id: `run-${Date.now()}-after`,
          };
          block.data.runs.splice(this.caret.run_idx + 1, 0, tagRun, afterRun);
          this.caret.run_idx += 2;
          this.caret.char_offset = 0;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public addBookmark(name: string): void {
    this.insertBookmark(name);
  }

  public deleteBookmark(name: string): PageDisplayList[] {
    this.pushUndoSnapshot('Delete Bookmark');
    if (this.document.bookmarks && this.document.bookmarks[name]) {
      delete this.document.bookmarks[name];
    }

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        if (block.data.bookmark === name) {
          block.data.bookmark = undefined;
        }
        for (let i = block.data.runs.length - 1; i >= 0; i--) {
          const run = block.data.runs[i];
          if (run.bookmark_name === name) {
            run.bookmark_name = undefined;
            if (run.text.includes(name)) {
              block.data.runs.splice(i, 1);
            }
          }
        }
        if (block.data.runs.length === 0) {
          block.data.runs.push(createDefaultRun(''));
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public goToBookmark(name: string): CaretRect {
    const raw = name.startsWith('#') ? name.slice(1) : name;
    const isRefReturn = raw.startsWith('ref-');
    const cleanName = isRefReturn ? raw.slice(4) : raw;
    for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
      const block = this.document.body[bIdx];
      if (block.type === 'paragraph') {
        if (!isRefReturn && (block.data.bookmark === cleanName || block.data.note_id === cleanName)) {
          this.caret = { block_idx: bIdx, run_idx: 0, char_offset: 0 };
          return this.getCaretRect();
        }
        for (let rIdx = 0; rIdx < block.data.runs.length; rIdx++) {
          const r = block.data.runs[rIdx];
          if (
            r.bookmark_name === cleanName ||
            r.footnote_id === cleanName ||
            r.endnote_id === cleanName
          ) {
            this.caret = { block_idx: bIdx, run_idx: rIdx, char_offset: 0 };
            return this.getCaretRect();
          }
        }
      }
    }
    const tocMatch = cleanName.match(/^_Toc_(\d+)$/);
    if (tocMatch) {
      const targetIdx = parseInt(tocMatch[1], 10);
      if (targetIdx >= 0 && targetIdx < this.document.body.length) {
        this.caret = { block_idx: targetIdx, run_idx: 0, char_offset: 0 };
        return this.getCaretRect();
      }
    }
    const bmEntry = this.document.bookmarks?.[cleanName];
    if (bmEntry && bmEntry.block_idx >= 0 && bmEntry.block_idx < this.document.body.length) {
      this.caret = { block_idx: bmEntry.block_idx, run_idx: bmEntry.run_idx || 0, char_offset: 0 };
      return this.getCaretRect();
    }
    return this.getCaretRect();
  }

  public insertLink(url: string, displayText?: string): PageDisplayList[] {
    const cleanUrl = url.trim();
    if (!cleanUrl) return this.pages;
    this.pushUndoSnapshot('Insert Hyperlink');

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      if (this.selection) {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let b = startB; b <= endB; b++) {
          const blk = this.document.body[b];
          if (blk && blk.type === 'paragraph') {
            for (let r = 0; r < blk.data.runs.length; r++) {
              blk.data.runs[r].link_url = cleanUrl;
              blk.data.runs[r].color = '#185ABD';
              blk.data.runs[r].underline = true;
            }
          }
        }
        this.clearSelection();
      } else {
        const text = displayText?.trim() || cleanUrl;
        const linkRun: Run = {
          ...createDefaultRun(text),
          font_family: 'Calibri',
          font_size_pt: 11,
          underline: true,
          color: '#185ABD',
          link_url: cleanUrl,
        };

        const currentRun = block.data.runs[this.caret.run_idx];
        if (currentRun && currentRun.link_url) {
          currentRun.link_url = cleanUrl;
          currentRun.text = text;
          currentRun.underline = true;
          currentRun.color = '#185ABD';
          this.refreshLayout();
          return this.pages;
        }
        if (currentRun && currentRun.text.length > 0) {
          const beforeText = currentRun.text.substring(0, this.caret.char_offset);
          const afterText = currentRun.text.substring(this.caret.char_offset);
          currentRun.text = beforeText;

          const afterRun: Run = {
            ...currentRun,
            id: `run-${Date.now()}-after`,
            text: afterText,
            link_url: undefined,
            underline: false,
            color: '#000000',
          };

          block.data.runs.splice(this.caret.run_idx + 1, 0, linkRun, afterRun);
          this.caret.run_idx += 2;
          this.caret.char_offset = 0;
        } else {
          const afterRun: Run = {
            ...createDefaultRun(''),
            id: `run-${Date.now()}-after`,
          };
          block.data.runs.splice(this.caret.run_idx + 1, 0, linkRun, afterRun);
          this.caret.run_idx += 2;
          this.caret.char_offset = 0;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public insertComment(commentText: string = '', author: string = 'Reviewer'): PageDisplayList[] {
    const cleanText = commentText.trim() || 'New comment';
    this.pushUndoSnapshot('Insert Comment');
    const commentId = `comment-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();
    const nowDisplay = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (!this.document.comments) this.document.comments = {};
    let selectedText = '';

    if (this.selection) {
      selectedText = this.getSelectedText().trim();
      this.formatSelection('comment', commentId);
      this.clearSelection();
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === 'paragraph') {
        const commentRun: Run = {
          ...createDefaultRun('Note'),
          id: `run-${Date.now()}-comment`,
          comment_id: commentId,
          highlight: '#FEF08A',
        };
        selectedText = 'Note';
        const afterRun: Run = { ...createDefaultRun(''), id: `run-${Date.now()}-after` };
        block.data.runs.splice(this.caret.run_idx + 1, 0, commentRun, afterRun);
        this.caret.run_idx += 2;
        this.caret.char_offset = 0;
      }
    }

    this.document.comments[commentId] = {
      id: commentId,
      author: author || 'Reviewer',
      date: nowDisplay,
      timestamp: nowIso,
      text: cleanText,
      selectedText,
      replies: [],
      resolved: false,
    };

    this.refreshLayout();
    return this.pages;
  }

  public replyToComment(
    commentId: string,
    replyText: string,
    author: string = 'Reviewer'
  ): PageDisplayList[] {
    const clean = replyText.trim();
    if (!clean || !this.document.comments || !this.document.comments[commentId]) {
      return this.pages;
    }
    this.pushUndoSnapshot('Reply to Comment');
    const target = this.document.comments[commentId];
    if (!Array.isArray(target.replies)) {
      target.replies = [];
    }
    target.replies.push({
      id: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: author || 'Reviewer',
      text: clean,
      timestamp: new Date().toISOString(),
    });
    this.refreshLayout();
    return this.pages;
  }

  public toggleResolveComment(commentId: string, resolved?: boolean): PageDisplayList[] {
    if (!this.document.comments || !this.document.comments[commentId]) {
      return this.pages;
    }
    this.pushUndoSnapshot('Resolve Comment');
    const target = this.document.comments[commentId];
    target.resolved = typeof resolved === 'boolean' ? resolved : !Boolean(target.resolved);
    this.refreshLayout();
    return this.pages;
  }

  public deleteComment(commentId: string): PageDisplayList[] {
    this.pushUndoSnapshot('Delete Comment');
    if (this.document.comments && this.document.comments[commentId]) {
      delete this.document.comments[commentId];
    }
    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        for (const run of block.data.runs) {
          if (run.comment_id === commentId) {
            run.comment_id = undefined;
            if (run.highlight === '#FEF08A') {
              run.highlight = null;
            }
          }
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }

  public deleteAllComments(): PageDisplayList[] {
    this.pushUndoSnapshot('Delete All Comments');
    this.document.comments = {};
    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        for (const run of block.data.runs) {
          if (run.comment_id) {
            run.comment_id = undefined;
            if (run.highlight === '#FEF08A') {
              run.highlight = null;
            }
          }
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }

  public getAllComments(): any[] {
    const seen = new Set<string>();
    const list: any[] = [];
    for (const page of this.pages) {
      if (page.comments && page.comments.length > 0) {
        for (const c of page.comments) {
          if (!seen.has(c.id)) {
            seen.add(c.id);
            const meta = this.document.comments?.[c.id];
            list.push({
              ...c,
              timestamp: meta?.timestamp || c.timestamp || c.date || '',
              replies: Array.isArray(meta?.replies) ? meta!.replies : c.replies || [],
              resolved: Boolean(meta?.resolved ?? c.resolved),
              pageIndex: page.page_index,
            });
          }
        }
      }
    }
    if (this.document.comments) {
      for (const [id, c] of Object.entries(this.document.comments)) {
        if (!seen.has(id)) {
          seen.add(id);
          list.push({
            id,
            author: c.author || 'Reviewer',
            date: c.date || 'Just now',
            timestamp: c.timestamp || c.date || '',
            text: c.text || 'Comment',
            selectedText: c.selectedText || '',
            replies: Array.isArray(c.replies) ? c.replies : [],
            resolved: Boolean(c.resolved),
            x: 0,
            y: 0,
          });
        }
      }
    }
    return list;
  }

  private getDefaultNoteOptions(isEndnote: boolean): NoteFormatOptions {
    const existing = isEndnote ? this.document.endnote_options : this.document.footnote_options;
    if (existing) return existing;
    return isEndnote
      ? { position: 'doc_end', numberFormat: 'roman', startAt: 1, numbering: 'continuous' }
      : { position: 'page_bottom', numberFormat: 'numeric', startAt: 1, numbering: 'continuous' };
  }

  public getFootnoteOptions(): { footnote: NoteFormatOptions; endnote: NoteFormatOptions } {
    return {
      footnote: { ...this.getDefaultNoteOptions(false) },
      endnote: { ...this.getDefaultNoteOptions(true) },
    };
  }

  public setFootnoteOptions(
    noteType: 'footnote' | 'endnote',
    opts: Partial<NoteFormatOptions>
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Update Footnote/Endnote Options');
    const isEndnote = noteType === 'endnote';
    const merged: NoteFormatOptions = {
      ...this.getDefaultNoteOptions(isEndnote),
      ...opts,
      startAt: Math.max(1, Number(opts.startAt ?? this.getDefaultNoteOptions(isEndnote).startAt) || 1),
    };
    if (isEndnote) {
      this.document.endnote_options = merged;
    } else {
      this.document.footnote_options = merged;
    }
    this.renumberNotes(isEndnote);
    this.refreshLayout();
    return this.pages;
  }

  private formatNoteNumber(n: number, fmt: NoteFormatOptions['numberFormat']): string {
    const safeN = Math.max(1, n);
    if (fmt === 'alpha') {
      let val = safeN;
      let res = '';
      while (val > 0) {
        val--;
        res = String.fromCharCode(97 + (val % 26)) + res;
        val = Math.floor(val / 26);
      }
      return res;
    }
    if (fmt === 'roman') {
      const pairs: [number, string][] = [
        [1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'],
        [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'],
        [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i'],
      ];
      let num = safeN;
      let out = '';
      for (const [v, sym] of pairs) {
        while (num >= v) {
          out += sym;
          num -= v;
        }
      }
      return out;
    }
    if (fmt === 'symbols') {
      const syms = ['*', '†', '‡', '§', '‖', '#'];
      const ch = syms[(safeN - 1) % syms.length];
      const repeat = Math.floor((safeN - 1) / syms.length) + 1;
      return ch.repeat(repeat);
    }
    return String(safeN);
  }

  private insertRunAtCaret(runToInsert: Run): void {
    const curBlock = this.document.body[this.caret.block_idx];
    if (!curBlock || curBlock.type !== 'paragraph') return;
    const p = curBlock.data;
    if (p.runs.length === 0) {
      p.runs.push(runToInsert);
      this.caret.run_idx = 0;
      this.caret.char_offset = runToInsert.text.length;
      return;
    }
    const rIdx = Math.max(0, Math.min(this.caret.run_idx, p.runs.length - 1));
    const curRun = p.runs[rIdx];
    const offset = Math.max(0, Math.min(this.caret.char_offset, curRun.text.length));

    if (curRun.text.length === 0) {
      p.runs.splice(rIdx, 0, runToInsert);
      this.caret.run_idx = rIdx;
      this.caret.char_offset = runToInsert.text.length;
    } else if (offset === 0) {
      p.runs.splice(rIdx, 0, runToInsert);
      this.caret.run_idx = rIdx;
      this.caret.char_offset = runToInsert.text.length;
    } else if (offset >= curRun.text.length) {
      p.runs.splice(rIdx + 1, 0, runToInsert);
      this.caret.run_idx = rIdx + 1;
      this.caret.char_offset = runToInsert.text.length;
    } else {
      const beforeText = curRun.text.slice(0, offset);
      const afterText = curRun.text.slice(offset);
      curRun.text = beforeText;
      const tailRun: Run = { ...curRun, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: afterText };
      p.runs.splice(rIdx + 1, 0, runToInsert, tailRun);
      this.caret.run_idx = rIdx + 1;
      this.caret.char_offset = runToInsert.text.length;
    }
  }

  private removeBlockSection(predicate: (p: Paragraph) => boolean): number {
    let firstIdx = -1;
    const nextBody: BlockElement[] = [];
    this.document.body.forEach((b, i) => {
      if (b.type === 'paragraph' && predicate(b.data)) {
        if (firstIdx === -1) firstIdx = i;
      } else {
        nextBody.push(b);
      }
    });
    this.document.body = nextBody;
    if (this.document.body.length === 0) {
      this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
    }
    return firstIdx;
  }

  private makeRefRun(
    idPrefix: string,
    text: string,
    overrides: Partial<Run> = {}
  ): Run {
    return {
      ...createDefaultRun(text),
      id: `run-${idPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      font_family: 'Calibri',
      font_size_pt: 10.5,
      color: '#1E293B',
      ...overrides,
    };
  }

  private formatInlineCitationText(src: CitationSource, style: string, ieeeNumber: number): string {
    const surname = (src.author || 'Author').split(',')[0].split('&')[0].trim() || 'Author';
    const year = src.year || 'n.d.';
    if (style === 'IEEE') return `[${ieeeNumber}]`;
    if (style === 'MLA') return `(${surname})`;
    if (style === 'Chicago') return `(${surname} ${year})`;
    return `(${surname}, ${year})`;
  }

  private formatBibliographyText(src: CitationSource, style: string, ieeeNumber: number): string {
    const author = src.author || 'Author';
    const year = src.year || 'n.d.';
    const title = src.title || 'Untitled Source';
    const journalPart = src.journalName
      ? ` ${src.journalName}${src.volume ? `, ${src.volume}` : ''}${src.issue ? `(${src.issue})` : ''}${src.pages ? `, ${src.pages}` : ''}.`
      : '';
    const pubPart = src.publisher ? ` ${src.publisher}.` : '';
    const urlPart = src.url ? ` ${src.url}` : '';
    if (style === 'MLA') {
      return `${author}. "${title}." ${src.journalName || src.publisher || 'Print'}, ${year}.${urlPart}`;
    }
    if (style === 'IEEE') {
      return `[${ieeeNumber}] ${author}, "${title}," ${src.journalName || src.publisher || ''}${src.volume ? `, vol. ${src.volume}` : ''}${src.pages ? `, pp. ${src.pages}` : ''}, ${year}.${urlPart}`;
    }
    if (style === 'Chicago') {
      return `${author}. ${year}. ${title}.${src.city ? ` ${src.city}:` : ''}${pubPart}${journalPart}${urlPart}`;
    }
    return `${author} (${year}). ${title}.${pubPart}${journalPart}${urlPart}`;
  }

  public insertTableOfContents(options?: {
    source?: 'headings' | 'bookmarks';
    stylePreset?: 'classic' | 'modern' | 'formal' | 'simple';
    title?: string;
    tabLeader?: 'dots' | 'dashes' | 'line' | 'none';
    showPageNumbers?: boolean;
    rightAlign?: boolean;
    maxLevels?: number;
  }): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Table of Contents');
    const prevOpts = this.document.toc_options || {};
    const source = options?.source || prevOpts.source || 'headings';
    const stylePreset = options?.stylePreset || prevOpts.stylePreset || 'classic';
    const tocTitle = options?.title || prevOpts.title || (source === 'bookmarks' ? 'Table of Contents (Bookmarks)' : 'Table of Contents');
    const tabLeader = options?.tabLeader || prevOpts.tabLeader || 'dots';
    const showPageNumbers = options?.showPageNumbers ?? prevOpts.showPageNumbers ?? true;
    const rightAlign = options?.rightAlign ?? prevOpts.rightAlign ?? true;
    const maxLevels = options?.maxLevels || prevOpts.maxLevels || 3;

    this.document.toc_options = {
      source,
      stylePreset,
      title: tocTitle,
      tabLeader,
      showPageNumbers,
      rightAlign,
      maxLevels,
    };

    const existingIdx = this.removeTableOfContentsInternal();

    interface TocEntryItem {
      title: string;
      level: number;
      page: number;
      targetBlockIdx: number;
      anchor: string;
    }
    const entries: TocEntryItem[] = [];

    if (source === 'bookmarks') {
      const bmMap = this.document.bookmarks || {};
      for (const [name, bmVal] of Object.entries(bmMap)) {
        const bm = bmVal as { name?: string; block_idx: number };
        const bmName = bm.name || name;
        entries.push({
          title: bmName,
          level: 1,
          page: this.getPageOfBlock(bm.block_idx),
          targetBlockIdx: bm.block_idx,
          anchor: bmName,
        });
      }
      this.document.body.forEach((block, idx) => {
        if (block.type === 'paragraph') {
          if (block.data.bookmark && !entries.some((e) => e.anchor === block.data.bookmark)) {
            entries.push({
              title: block.data.runs.map((r) => r.text).join('').trim() || block.data.bookmark,
              level: 1,
              page: this.getPageOfBlock(idx),
              targetBlockIdx: idx,
              anchor: block.data.bookmark,
            });
          }
          for (const r of block.data.runs) {
            if (r.bookmark_name && !entries.some((e) => e.anchor === r.bookmark_name)) {
              entries.push({
                title: r.text.trim() || r.bookmark_name,
                level: 1,
                page: this.getPageOfBlock(idx),
                targetBlockIdx: idx,
                anchor: r.bookmark_name,
              });
            }
          }
        }
      });
      if (entries.length === 0) {
        entries.push({ title: 'No bookmarks defined yet (Insert > Bookmark)', level: 1, page: 1, targetBlockIdx: 0, anchor: '' });
      }
    } else {
      this.document.body.forEach((block, idx) => {
        if (block.type === 'paragraph') {
          const p = block.data;
          if (p.is_toc_header || p.is_toc_item || p.is_tof_header || p.is_tof_item) return;
          const isHeading =
            (p.heading_level && p.heading_level >= 1 && p.heading_level <= maxLevels) ||
            (p.style_name && /^heading\s*[1-6]/i.test(p.style_name));
          if (isHeading) {
            let level = p.heading_level || 1;
            if (!p.heading_level && p.style_name) {
              const m = p.style_name.match(/heading\s*(\d)/i);
              if (m) level = parseInt(m[1], 10);
            }
            const fullText = p.runs.map((r) => r.text).join('').trim();
            if (fullText && level <= maxLevels) {
              const anchor = p.bookmark || `_Toc_${idx}`;
              if (!p.bookmark) p.bookmark = anchor;
              entries.push({
                title: fullText,
                level: Math.min(maxLevels, Math.max(1, level)),
                page: this.getPageOfBlock(idx),
                targetBlockIdx: idx,
                anchor,
              });
            }
          }
        }
      });
      if (entries.length === 0) {
        entries.push({ title: '1. Executive Summary', level: 1, page: 1, targetBlockIdx: 0, anchor: '' });
        entries.push({ title: '1.1 Background & Objectives', level: 2, page: 1, targetBlockIdx: 0, anchor: '' });
        entries.push({ title: '2. Detailed Findings', level: 1, page: 1, targetBlockIdx: 0, anchor: '' });
      }
    }

    const leaderChar =
      tabLeader === 'dashes' ? '-' : tabLeader === 'line' ? '_' : tabLeader === 'none' ? ' ' : '.';
    const headerFont = stylePreset === 'formal' ? 'Georgia' : stylePreset === 'modern' ? 'Segoe UI' : 'Calibri';
    const headerColor = stylePreset === 'modern' ? '#2563EB' : stylePreset === 'formal' ? '#0F172A' : '#1E3A8A';

    const tocBlocks: BlockElement[] = [];

    const headerP = createDefaultParagraph('');
    headerP.is_toc_header = true;
    headerP.toc_source = source;
    headerP.toc_style_preset = stylePreset;
    headerP.toc_title = tocTitle;
    headerP.toc_leader = tabLeader;
    headerP.toc_show_pages = showPageNumbers;
    headerP.toc_right_align = rightAlign;
    headerP.toc_max_levels = maxLevels;
    headerP.style_name = 'TOC_Header';
    headerP.spacing_before_twips = 200;
    headerP.spacing_after_twips = 180;
    if (stylePreset === 'modern') {
      headerP.border = 'bottom';
      headerP.border_color = '#2563EB';
      headerP.border_width_pt = 1.5;
      headerP.border_edges = { top: false, bottom: true, left: false, right: false };
    }
    headerP.runs = [
      this.makeRefRun('toc-h', stylePreset === 'formal' ? tocTitle.toUpperCase() : tocTitle, {
        font_family: headerFont,
        font_size_pt: 15,
        bold: true,
        color: headerColor,
      }),
    ];
    tocBlocks.push({ type: 'paragraph', data: headerP });

    entries.forEach((entry, i) => {
      const p = createDefaultParagraph('');
      p.is_toc_item = true;
      p.toc_source = source;
      p.toc_level = entry.level;
      p.toc_target_block_idx = entry.targetBlockIdx;
      p.style_name = `TOC ${entry.level}`;
      p.indent_left_twips = (entry.level - 1) * 288;
      p.spacing_before_twips = entry.level === 1 ? 80 : 35;
      p.spacing_after_twips = 45;
      p.line_spacing_multiplier = 1.15;
      if (rightAlign) {
        const stopLeader = tabLeader === 'dashes' ? 'hyphen' : tabLeader === 'line' ? 'underscore' : tabLeader === 'none' ? 'none' : 'dot';
        p.tab_stops = [{ pos_twips: 9360, align: 'right', leader: stopLeader }];
        p.tab_stops_twips = [9360];
      }

      const linkVal = entry.anchor ? `#${entry.anchor}` : undefined;
      const titleRun = this.makeRefRun(`toc-t-${i}`, entry.title, {
        font_family: headerFont,
        font_size_pt: entry.level === 1 ? 11 : 10.5,
        bold: entry.level === 1,
        italic: entry.level === 3,
        color: linkVal ? '#1E3A8A' : '#1E293B',
        link_url: linkVal,
      });

      if (showPageNumbers) {
        const dotsCount = rightAlign
          ? Math.max(8, 66 - Math.floor(entry.title.length * 1.05) - (entry.level - 1) * 5)
          : 2;
        const dotsStr = rightAlign && tabLeader !== 'none' ? ` ${leaderChar.repeat(dotsCount)} ` : '   ';
        const leaderRun = this.makeRefRun(`toc-l-${i}`, dotsStr, {
          font_family: headerFont,
          font_size_pt: 10,
          color: '#94A3B8',
          link_url: linkVal,
        });
        const pageRun = this.makeRefRun(`toc-p-${i}`, String(entry.page), {
          font_family: headerFont,
          font_size_pt: entry.level === 1 ? 11 : 10.5,
          bold: entry.level === 1,
          color: '#1E3A8A',
          link_url: linkVal,
        });
        p.runs = [titleRun, leaderRun, pageRun];
      } else {
        p.runs = [titleRun];
      }
      tocBlocks.push({ type: 'paragraph', data: p });
    });

    const spacerP = createDefaultParagraph('');
    spacerP.is_toc_item = true;
    spacerP.spacing_after_twips = 200;
    tocBlocks.push({ type: 'paragraph', data: spacerP });

    const insertIdx =
      existingIdx !== -1
        ? Math.min(existingIdx, this.document.body.length)
        : Math.min(this.caret.block_idx, this.document.body.length);
    this.document.body.splice(insertIdx, 0, ...tocBlocks);
    this.caret.block_idx = Math.min(this.document.body.length - 1, insertIdx + tocBlocks.length);
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;

    this.refreshLayout();
    return this.pages;
  }

  public insertManualTableOfContents(): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Manual Table of Contents');
    const existingIdx = this.removeTableOfContentsInternal();
    const tocBlocks: BlockElement[] = [];

    const headerP = createDefaultParagraph('');
    headerP.is_toc_header = true;
    headerP.toc_source = 'headings';
    headerP.toc_title = 'Table of Contents';
    headerP.style_name = 'TOC_Header';
    headerP.spacing_before_twips = 200;
    headerP.spacing_after_twips = 180;
    headerP.runs = [
      this.makeRefRun('mtoc-h', 'Table of Contents', {
        font_size_pt: 15,
        bold: true,
        color: '#1E3A8A',
      }),
    ];
    tocBlocks.push({ type: 'paragraph', data: headerP });

    const manualRows = [
      { title: 'Chapter 1: Type chapter title (level 1)', level: 1, page: '1' },
      { title: '1.1 Type chapter title (level 2)', level: 2, page: '2' },
      { title: '1.2 Type chapter title (level 2)', level: 2, page: '3' },
      { title: 'Chapter 2: Type chapter title (level 1)', level: 1, page: '4' },
    ];

    manualRows.forEach((row, i) => {
      const p = createDefaultParagraph('');
      p.is_toc_item = true;
      p.toc_source = 'headings';
      p.toc_level = row.level;
      p.indent_left_twips = (row.level - 1) * 288;
      p.spacing_after_twips = 50;
      p.tab_stops = [{ pos_twips: 9360, align: 'right', leader: 'dot' }];
      const dotsCount = Math.max(8, 66 - Math.floor(row.title.length * 1.05) - (row.level - 1) * 5);
      p.runs = [
        this.makeRefRun(`mtoc-t-${i}`, row.title, { bold: row.level === 1 }),
        this.makeRefRun(`mtoc-l-${i}`, ` ${'.'.repeat(dotsCount)} `, { font_size_pt: 10, color: '#94A3B8' }),
        this.makeRefRun(`mtoc-p-${i}`, row.page, { bold: row.level === 1, color: '#1E3A8A' }),
      ];
      tocBlocks.push({ type: 'paragraph', data: p });
    });

    const insertIdx =
      existingIdx !== -1
        ? Math.min(existingIdx, this.document.body.length)
        : Math.min(this.caret.block_idx, this.document.body.length);
    this.document.body.splice(insertIdx, 0, ...tocBlocks);
    this.caret.block_idx = Math.min(this.document.body.length - 1, insertIdx + tocBlocks.length);
    this.refreshLayout();
    return this.pages;
  }

  public updateTableOfContents(): PageDisplayList[] {
    const tocHeader = this.document.body.find(
      (b) => b.type === 'paragraph' && b.data.is_toc_header
    );
    const saved = this.document.toc_options || {};
    if (tocHeader && tocHeader.type === 'paragraph') {
      return this.insertTableOfContents({
        source: tocHeader.data.toc_source || saved.source || 'headings',
        stylePreset: tocHeader.data.toc_style_preset || saved.stylePreset || 'classic',
        title: tocHeader.data.toc_title || saved.title,
        tabLeader: tocHeader.data.toc_leader || saved.tabLeader || 'dots',
        showPageNumbers: tocHeader.data.toc_show_pages ?? saved.showPageNumbers ?? true,
        rightAlign: tocHeader.data.toc_right_align ?? saved.rightAlign ?? true,
        maxLevels: tocHeader.data.toc_max_levels || saved.maxLevels || 3,
      });
    }
    return this.insertTableOfContents(saved);
  }

  public removeTableOfContents(): PageDisplayList[] {
    this.pushUndoSnapshot('Remove Table of Contents');
    this.removeTableOfContentsInternal();
    this.refreshLayout();
    return this.pages;
  }

  private removeTableOfContentsInternal(): number {
    return this.removeBlockSection((p) => Boolean(p.is_toc_header || p.is_toc_item));
  }

  private renumberNotes(isEndnote: boolean): void {
    const opts = this.getDefaultNoteOptions(isEndnote);
    const idAttr = isEndnote ? 'endnote_id' : 'footnote_id';
    const orderedIds: string[] = [];
    const markerByNoteId = new Map<string, { num: number; label: string }>();
    let seq = 0;
    let lastPage = -1;

    this.document.body.forEach((b, bIdx) => {
      if (b.type !== 'paragraph') return;
      if (b.data.is_footnote || b.data.is_endnote) return;
      const curPage = this.getPageOfBlock(bIdx);
      if (opts.numbering === 'restart_page' && curPage !== lastPage) {
        seq = 0;
        lastPage = curPage;
      } else if (lastPage === -1) {
        lastPage = curPage;
      }
      for (const r of b.data.runs) {
        const nid = r[idAttr];
        if (nid) {
          seq++;
          const displayNum = (opts.startAt || 1) + seq - 1;
          const label = this.formatNoteNumber(displayNum, opts.numberFormat);
          r.text = label;
          orderedIds.push(nid);
          markerByNoteId.set(nid, { num: displayNum, label });
        }
      }
    });

    // Update note body paragraphs & preserve order
    let fallbackSeq = 0;
    let firstNoteSeen = false;
    this.document.body.forEach((b) => {
      if (b.type !== 'paragraph') return;
      const isMatch = isEndnote ? b.data.is_endnote : b.data.is_footnote;
      if (!isMatch) return;
      fallbackSeq++;
      const nid = b.data.note_id;
      const info = nid ? markerByNoteId.get(nid) : undefined;
      const num = info?.num ?? (opts.startAt || 1) + fallbackSeq - 1;
      const label = info?.label ?? this.formatNoteNumber(num, opts.numberFormat);
      b.data.note_index = num;
      b.data.spacing_before_twips = !firstNoteSeen ? 240 : 70;
      if (!firstNoteSeen) {
        b.data.border = 'top';
        b.data.border_color = isEndnote ? '#2563EB' : '#CBD5E1';
        b.data.border_width_pt = isEndnote ? 1.5 : 1;
        b.data.border_edges = { top: true, bottom: false, left: false, right: false };
        firstNoteSeen = true;
      } else {
        b.data.border = 'none';
        b.data.border_edges = null;
      }
      if (b.data.runs.length > 0) {
        b.data.runs[0].text = isEndnote ? `[${label}] ` : `${label} `;
      }
    });
  }

  private isGeneratedRefBlock(p: Paragraph): boolean {
    return Boolean(
      p.is_footnote ||
      p.is_endnote ||
      p.is_toc_header ||
      p.is_toc_item ||
      p.is_tof_header ||
      p.is_tof_item ||
      p.is_index_header ||
      p.is_index_item ||
      p.is_toa_header ||
      p.is_toa_item ||
      p.is_bibliography_header ||
      p.is_bibliography
    );
  }

  private ensureBodyCaret(allowRefTables = false): void {
    const cur = this.document.body[this.caret.block_idx];
    const shouldMove =
      cur &&
      cur.type === 'paragraph' &&
      (allowRefTables ? (cur.data.is_footnote || cur.data.is_endnote) : this.isGeneratedRefBlock(cur.data));
    if (shouldMove) {
      for (let i = this.document.body.length - 1; i >= 0; i--) {
        const b = this.document.body[i];
        if (b.type === 'paragraph' && (allowRefTables ? (!b.data.is_footnote && !b.data.is_endnote) : !this.isGeneratedRefBlock(b.data))) {
          const lastRIdx = Math.max(0, b.data.runs.length - 1);
          this.caret = {
            block_idx: i,
            run_idx: lastRIdx,
            char_offset: (b.data.runs[lastRIdx]?.text || '').length,
          };
          return;
        }
      }
    }
  }

  public insertFootnote(noteText?: string, options?: Partial<NoteFormatOptions>): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Footnote');
    this.ensureBodyCaret();
    if (options) {
      this.document.footnote_options = { ...this.getDefaultNoteOptions(false), ...options };
    }
    const opts = this.getDefaultNoteOptions(false);
    const existingCount = this.document.body.filter((b) => b.type === 'paragraph' && b.data.is_footnote).length;
    const count = existingCount + 1;
    const noteId = `fn-${Date.now()}-${count}`;
    const displayLabel = this.formatNoteNumber((opts.startAt || 1) + existingCount, opts.numberFormat);

    const refRun = this.makeRefRun('fnref', displayLabel, {
      font_size_pt: 9,
      bold: true,
      superscript: true,
      color: '#DC2626',
      footnote_id: noteId,
      link_url: `#${noteId}`,
    });
    this.insertRunAtCaret(refRun);

    const fnP = createDefaultParagraph('');
    fnP.is_footnote = true;
    fnP.note_id = noteId;
    fnP.note_index = (opts.startAt || 1) + existingCount;
    fnP.bookmark = noteId;
    fnP.spacing_before_twips = count === 1 ? 240 : 70;
    fnP.spacing_after_twips = 80;
    fnP.runs = [
      this.makeRefRun('fn-num', `${displayLabel} `, {
        font_size_pt: 9,
        bold: true,
        color: '#DC2626',
        link_url: `#ref-${noteId}`,
      }),
      this.makeRefRun('fn-txt', noteText || 'Footnote description or citation...', {
        font_size_pt: 9.5,
        color: '#475569',
      }),
    ];

    // Insert footnote before endnotes section so footnotes sit above endnotes cleanly
    const firstEndnoteIdx = this.document.body.findIndex((b) => b.type === 'paragraph' && b.data.is_endnote);
    const targetIdx = firstEndnoteIdx !== -1 ? firstEndnoteIdx : this.document.body.length;
    this.document.body.splice(targetIdx, 0, { type: 'paragraph', data: fnP });

    this.renumberNotes(false);
    this.refreshLayout();

    this.caret = {
      block_idx: targetIdx,
      run_idx: 1,
      char_offset: (noteText || 'Footnote description or citation...').length,
    };
    return this.pages;
  }

  public insertEndnote(noteText?: string, options?: Partial<NoteFormatOptions>): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Endnote');
    this.ensureBodyCaret();
    if (options) {
      this.document.endnote_options = { ...this.getDefaultNoteOptions(true), ...options };
    }
    const opts = this.getDefaultNoteOptions(true);
    const existingCount = this.document.body.filter((b) => b.type === 'paragraph' && b.data.is_endnote).length;
    const count = existingCount + 1;
    const noteId = `en-${Date.now()}-${count}`;
    const displayLabel = this.formatNoteNumber((opts.startAt || 1) + existingCount, opts.numberFormat);

    const refRun = this.makeRefRun('enref', displayLabel, {
      font_family: 'Georgia',
      font_size_pt: 9,
      bold: true,
      italic: true,
      superscript: true,
      color: '#2563EB',
      endnote_id: noteId,
      link_url: `#${noteId}`,
    });
    this.insertRunAtCaret(refRun);

    const enP = createDefaultParagraph('');
    enP.is_endnote = true;
    enP.note_id = noteId;
    enP.note_index = (opts.startAt || 1) + existingCount;
    enP.bookmark = noteId;
    enP.spacing_before_twips = count === 1 ? 280 : 70;
    enP.spacing_after_twips = 80;
    enP.runs = [
      this.makeRefRun('en-num', `[${displayLabel}] `, {
        font_family: 'Georgia',
        font_size_pt: 9,
        bold: true,
        color: '#2563EB',
        link_url: `#ref-${noteId}`,
      }),
      this.makeRefRun('en-txt', noteText || 'Endnote text and bibliographic reference...', {
        font_size_pt: 9.5,
        color: '#334155',
      }),
    ];

    this.document.body.push({ type: 'paragraph', data: enP });
    this.renumberNotes(true);
    this.refreshLayout();

    this.caret = {
      block_idx: this.document.body.length - 1,
      run_idx: 1,
      char_offset: (noteText || 'Endnote text and bibliographic reference...').length,
    };
    return this.pages;
  }

  public navigateFootnote(direction: 'next' | 'prev' | 'next_endnote' | 'prev_endnote'): CaretRect {
    const isEndnote = direction.includes('endnote');
    const isNext = direction.startsWith('next');
    const matchingTargets: { block_idx: number; run_idx: number }[] = [];

    this.document.body.forEach((b, idx) => {
      if (b.type === 'paragraph') {
        if (!b.data.is_footnote && !b.data.is_endnote) {
          b.data.runs.forEach((r, rIdx) => {
            if (isEndnote ? r.endnote_id : r.footnote_id) {
              matchingTargets.push({ block_idx: idx, run_idx: rIdx });
            }
          });
        }
      }
    });

    // Fallback to note body paragraphs if inline ref runs weren't tagged
    if (matchingTargets.length === 0) {
      this.document.body.forEach((b, idx) => {
        if (b.type === 'paragraph' && (isEndnote ? b.data.is_endnote : b.data.is_footnote)) {
          matchingTargets.push({ block_idx: idx, run_idx: 0 });
        }
      });
    }

    if (matchingTargets.length > 0) {
      let target = matchingTargets[0];
      if (isNext) {
        target = matchingTargets.find((t) => t.block_idx > this.caret.block_idx || (t.block_idx === this.caret.block_idx && t.run_idx > this.caret.run_idx)) ?? matchingTargets[0];
      } else {
        const rev = [...matchingTargets].reverse();
        target = rev.find((t) => t.block_idx < this.caret.block_idx || (t.block_idx === this.caret.block_idx && t.run_idx < this.caret.run_idx)) ?? rev[0];
      }
      this.caret = { block_idx: target.block_idx, run_idx: target.run_idx, char_offset: 0 };
    }
    return this.getCaretRect();
  }

  public showNotes(): CaretRect {
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph' && (curBlock.data.is_footnote || curBlock.data.is_endnote)) {
      const targetNoteId = curBlock.data.note_id;
      if (targetNoteId) {
        for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
          const blk = this.document.body[bIdx];
          if (blk.type === 'paragraph' && !blk.data.is_footnote && !blk.data.is_endnote) {
            const rIdx = blk.data.runs.findIndex((r) => r.footnote_id === targetNoteId || r.endnote_id === targetNoteId);
            if (rIdx !== -1) {
              this.caret = { block_idx: bIdx, run_idx: rIdx, char_offset: 0 };
              return this.getCaretRect();
            }
          }
        }
      }
      this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    } else {
      // Jump to the note for the current paragraph if any, else the first footnote/endnote
      let noteIdInCur: string | null = null;
      if (curBlock && curBlock.type === 'paragraph') {
        const refR = curBlock.data.runs.find((r) => r.footnote_id || r.endnote_id);
        noteIdInCur = refR?.footnote_id || refR?.endnote_id || null;
      }
      const fnIdx = noteIdInCur
        ? this.document.body.findIndex((b) => b.type === 'paragraph' && b.data.note_id === noteIdInCur)
        : this.document.body.findIndex((b) => b.type === 'paragraph' && (b.data.is_footnote || b.data.is_endnote));
      if (fnIdx !== -1) {
        this.caret = { block_idx: fnIdx, run_idx: 1, char_offset: 0 };
      }
    }
    return this.getCaretRect();
  }

  private renumberCaptions(targetLabel?: string): void {
    const counters: Record<string, number> = {};
    this.document.body.forEach((b) => {
      if (b.type === 'paragraph' && b.data.is_caption) {
        const lbl = b.data.caption_label || 'Figure';
        if (targetLabel && lbl !== targetLabel) return;
        counters[lbl] = (counters[lbl] || 0) + 1;
        const num = counters[lbl];
        b.data.caption_number = num;
        b.data.bookmark = b.data.bookmark || `_Ref_${lbl.replace(/\s+/g, '')}_${num}`;
        if (b.data.runs.length > 0) {
          b.data.runs[0].text = `${lbl} ${num}: `;
          b.data.runs[0].caption_seq_label = lbl;
        }
      }
    });
  }

  public insertCaption(
    label: string = 'Figure',
    text: string = '',
    position: 'below' | 'above' = 'below'
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Caption');
    const cleanText = text || 'Caption title description';
    const capP = createDefaultParagraph('');
    capP.is_caption = true;
    capP.caption_label = label;
    capP.style_name = 'Caption';
    capP.alignment = 'center';
    capP.spacing_before_twips = position === 'below' ? 120 : 60;
    capP.spacing_after_twips = position === 'below' ? 180 : 120;
    capP.runs = [
      this.makeRefRun('cap-lbl', `${label} 1: `, {
        font_size_pt: 10,
        bold: true,
        italic: true,
        color: '#475569',
        caption_seq_label: label,
      }),
      this.makeRefRun('cap-txt', cleanText, {
        font_size_pt: 10,
        italic: true,
        color: '#475569',
      }),
    ];

    const insertIdx = position === 'above' ? this.caret.block_idx : Math.min(this.document.body.length, this.caret.block_idx + 1);
    this.document.body.splice(insertIdx, 0, { type: 'paragraph', data: capP });
    this.renumberCaptions(label);
    this.caret.block_idx = insertIdx;
    this.caret.run_idx = 1;
    this.caret.char_offset = cleanText.length;

    this.refreshLayout();
    return this.pages;
  }

  public insertTableOfFigures(label?: string, tabLeader?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Table of Figures');
    this.renumberCaptions();
    const resolvedLabel = label || this.document.tof_options?.label || 'Figure';
    const resolvedLeader = (tabLeader || this.document.tof_options?.tabLeader || 'dots') as 'dots' | 'dashes' | 'line' | 'none';
    this.document.tof_options = { label: resolvedLabel, tabLeader: resolvedLeader };

    const existingIdx = this.removeBlockSection((p) => Boolean(p.is_tof_header || p.is_tof_item));

    const entries: { title: string; page: number; targetIdx: number; anchor: string }[] = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === 'paragraph' && b.data.is_caption && (!resolvedLabel || b.data.caption_label === resolvedLabel)) {
        const fullText = b.data.runs.map((r) => r.text).join('').trim();
        const anchor = b.data.bookmark || `_Ref_${resolvedLabel}_${idx}`;
        if (!b.data.bookmark) b.data.bookmark = anchor;
        entries.push({
          title: fullText,
          page: this.getPageOfBlock(idx),
          targetIdx: idx,
          anchor,
        });
      }
    });

    if (entries.length === 0) {
      entries.push({ title: `${resolvedLabel} 1: No ${resolvedLabel.toLowerCase()} captions found in document`, page: 1, targetIdx: 0, anchor: '' });
    }

    const leaderChar = resolvedLeader === 'dashes' ? '-' : resolvedLeader === 'line' ? '_' : resolvedLeader === 'none' ? ' ' : '.';
    const stopLeader = resolvedLeader === 'dashes' ? 'hyphen' : resolvedLeader === 'line' ? 'underscore' : resolvedLeader === 'none' ? 'none' : 'dot';
    const blocks: BlockElement[] = [];

    const hP = createDefaultParagraph('');
    hP.is_tof_header = true;
    hP.tof_label = resolvedLabel;
    hP.tof_leader = resolvedLeader;
    hP.spacing_before_twips = 200;
    hP.spacing_after_twips = 160;
    hP.runs = [
      this.makeRefRun('tof-h', `Table of ${resolvedLabel}s`, {
        font_size_pt: 14,
        bold: true,
        color: '#1E3A8A',
      }),
    ];
    blocks.push({ type: 'paragraph', data: hP });

    entries.forEach((ent, i) => {
      const p = createDefaultParagraph('');
      p.is_tof_item = true;
      p.tof_label = resolvedLabel;
      p.spacing_after_twips = 60;
      p.tab_stops = [{ pos_twips: 9360, align: 'right', leader: stopLeader }];
      const linkVal = ent.anchor ? `#${ent.anchor}` : undefined;
      const dotsCount = Math.max(8, 65 - Math.floor(ent.title.length * 1.1));
      p.runs = [
        this.makeRefRun(`tof-t-${i}`, ent.title, { color: linkVal ? '#1E3A8A' : '#1E293B', link_url: linkVal }),
        this.makeRefRun(`tof-l-${i}`, ` ${leaderChar.repeat(dotsCount)} `, { font_size_pt: 10, color: '#94A3B8', link_url: linkVal }),
        this.makeRefRun(`tof-p-${i}`, String(ent.page), { bold: true, color: '#1E3A8A', link_url: linkVal }),
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    const insertIdx =
      existingIdx !== -1
        ? Math.min(existingIdx, this.document.body.length)
        : Math.min(this.caret.block_idx + 1, this.document.body.length);
    this.document.body.splice(insertIdx, 0, ...blocks);
    this.caret.block_idx = Math.min(this.document.body.length - 1, insertIdx + blocks.length);
    this.refreshLayout();
    return this.pages;
  }

  public updateTableOfFigures(): PageDisplayList[] {
    const tofHeader = this.document.body.find((b) => b.type === 'paragraph' && b.data.is_tof_header);
    const label =
      (tofHeader?.type === 'paragraph' ? tofHeader.data.tof_label : undefined) ||
      this.document.tof_options?.label ||
      'Figure';
    const leader =
      (tofHeader?.type === 'paragraph' ? tofHeader.data.tof_leader : undefined) ||
      this.document.tof_options?.tabLeader ||
      'dots';
    return this.insertTableOfFigures(label, leader);
  }

  public addCitationSource(source: CitationSource): void {
    if (!this.document.citations) {
      this.document.citations = {};
    }
    this.document.citations[source.id] = source;
  }

  public getCitationStyle(): string {
    return this.document.citation_style || 'APA';
  }

  public setCitationStyle(style: string): PageDisplayList[] {
    this.pushUndoSnapshot(`Change Citation Style (${style})`);
    this.document.citation_style = style;
    const sourcesList = Object.values(this.document.citations || {});
    this.document.body.forEach((b) => {
      if (b.type === 'paragraph') {
        for (const r of b.data.runs) {
          if (r.citation_id) {
            const src = this.document.citations?.[r.citation_id];
            if (src) {
              const ieeeIdx = Math.max(1, sourcesList.findIndex((s) => s.id === r.citation_id) + 1);
              r.text = ` ${this.formatInlineCitationText(src, style, ieeeIdx)} `;
              r.citation_style = style;
            }
          }
        }
      }
    });
    const hasBib = this.document.body.some((b) => b.type === 'paragraph' && (b.data.is_bibliography_header || b.data.is_bibliography));
    if (hasBib) {
      this.updateBibliographyInternal(style);
    }
    this.refreshLayout();
    return this.pages;
  }

  public insertPlaceholderCitation(tagName?: string): PageDisplayList[] {
    const count = Object.keys(this.document.citations || {}).length + 1;
    const id = `placeholder-${Date.now()}`;
    const label = tagName || `Placeholder ${count}`;
    this.addCitationSource({
      id,
      type: 'misc',
      author: label,
      title: 'Placeholder Source',
      year: String(new Date().getFullYear()),
    });
    return this.insertCitation(id, this.document.citation_style);
  }

  public insertCitation(sourceId: string, style?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Citation');
    const st = style || this.document.citation_style || 'APA';
    this.document.citation_style = st;
    if (!this.document.citations) this.document.citations = {};
    if (!this.document.citations[sourceId]) {
      this.document.citations[sourceId] = {
        id: sourceId,
        type: 'book',
        author: 'Smith, John',
        title: 'General Documentation',
        year: String(new Date().getFullYear()),
      };
    }
    const source = this.document.citations[sourceId];
    const ieeeIdx = Math.max(1, Object.keys(this.document.citations).indexOf(sourceId) + 1);
    const citeStr = this.formatInlineCitationText(source, st, ieeeIdx);

    const run = this.makeRefRun('cite', ` ${citeStr} `, {
      font_size_pt: 11,
      color: '#1E40AF',
      citation_id: sourceId,
      citation_style: st,
    });
    this.insertRunAtCaret(run);
    this.refreshLayout();
    return this.pages;
  }

  private updateBibliographyInternal(styleOverride?: string, formatOverride?: 'bibliography' | 'references' | 'works_cited'): void {
    const st = styleOverride || this.document.citation_style || 'APA';
    const existingHdr = this.document.body.find((b) => b.type === 'paragraph' && b.data.is_bibliography_header);
    const existingTitle = existingHdr?.type === 'paragraph' ? existingHdr.data.bib_title : undefined;
    const titleText =
      formatOverride === 'references'
        ? 'References'
        : formatOverride === 'works_cited'
        ? 'Works Cited'
        : formatOverride === 'bibliography'
        ? 'Bibliography'
        : existingTitle || 'Bibliography';

    const existingIdx = this.removeBlockSection((p) => Boolean(p.is_bibliography_header || p.is_bibliography));

    if (!this.document.citations) this.document.citations = {};
    let sources = Object.values(this.document.citations);
    if (sources.length === 0) {
      this.document.citations = {
        smith2024: {
          id: 'smith2024',
          type: 'book',
          author: 'Smith, John',
          title: 'Principles of Modern Document Architecture',
          year: '2024',
          publisher: 'Academic Press',
          city: 'New York',
        },
        johnson2023: {
          id: 'johnson2023',
          type: 'journal',
          author: 'Johnson, Eleanor & Davis, Robert',
          title: 'Advanced Formatting and Typography in Digital Media',
          year: '2023',
          journalName: 'Journal of Computer Typography',
          volume: '42',
          issue: '3',
          pages: '115-132',
        },
      };
      sources = Object.values(this.document.citations);
    }

    const sortedSources = [...sources].sort((a, b) => (a.author || '').localeCompare(b.author || ''));
    const blocks: BlockElement[] = [];

    const hP = createDefaultParagraph('');
    hP.is_bibliography_header = true;
    hP.bib_title = titleText;
    hP.style_name = 'Heading 1';
    hP.heading_level = 1;
    hP.spacing_before_twips = 300;
    hP.spacing_after_twips = 180;
    hP.runs = [
      this.makeRefRun('bib-h', titleText, {
        font_size_pt: 16,
        bold: true,
        color: '#1E3A8A',
      }),
    ];
    blocks.push({ type: 'paragraph', data: hP });

    sortedSources.forEach((src, idx) => {
      const p = createDefaultParagraph('');
      p.is_bibliography = true;
      p.style_name = 'Bibliography';
      p.indent_left_twips = 720;
      p.first_line_twips = -720;
      p.spacing_after_twips = 140;
      p.line_spacing_multiplier = 1.15;
      const formattedText = this.formatBibliographyText(src, st, idx + 1).trim();
      p.runs = [
        this.makeRefRun(`bib-s-${idx}`, formattedText, {
          font_size_pt: 11,
          color: '#1E293B',
        }),
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    const insertIdx = existingIdx !== -1 ? Math.min(existingIdx, this.document.body.length) : this.document.body.length;
    this.document.body.splice(insertIdx, 0, ...blocks);
  }

  public insertBibliography(
    format: 'bibliography' | 'references' | 'works_cited' = 'bibliography',
    style?: string
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Bibliography');
    if (style) this.document.citation_style = style;
    this.updateBibliographyInternal(style, format);
    this.refreshLayout();
    return this.pages;
  }

  public updateBibliography(): PageDisplayList[] {
    this.pushUndoSnapshot('Update Bibliography');
    this.updateBibliographyInternal();
    this.refreshLayout();
    return this.pages;
  }

  public insertCrossReference(
    refType: string,
    targetText: string,
    displayText?: string,
    refFormat?: 'text' | 'page' | 'label_number' | 'full_ref'
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Cross-reference');
    let anchor = '';
    let resolvedBlockIdx = -1;
    const cleanTarget = targetText.trim().toLowerCase();

    this.document.body.forEach((b, idx) => {
      if (resolvedBlockIdx !== -1 || b.type !== 'paragraph') return;
      const pText = b.data.runs.map((r) => r.text).join('').trim().toLowerCase();
      if (
        b.data.bookmark === targetText ||
        pText === cleanTarget ||
        pText.includes(cleanTarget) ||
        b.data.runs.some((r) => r.bookmark_name === targetText)
      ) {
        resolvedBlockIdx = idx;
        anchor = b.data.bookmark || b.data.note_id || `_Ref_${idx}`;
        if (!b.data.bookmark) b.data.bookmark = anchor;
      }
    });

    if (resolvedBlockIdx === -1 && this.document.bookmarks?.[targetText]) {
      resolvedBlockIdx = this.document.bookmarks[targetText].block_idx;
      anchor = targetText;
    }

    const pageNum = resolvedBlockIdx !== -1 ? this.getPageOfBlock(resolvedBlockIdx) : 1;
    let label = displayText || targetText;
    if (refFormat === 'page') {
      label = `page ${pageNum}`;
    } else if (refFormat === 'full_ref') {
      label = `${targetText} (p. ${pageNum})`;
    }

    const run = this.makeRefRun('xref', ` ${label}`, {
      font_size_pt: 11,
      italic: false,
      underline: true,
      color: '#185ABD',
      link_url: anchor ? `#${anchor}` : undefined,
      xref_anchor: anchor || targetText,
      xref_type: refType,
      xref_format: refFormat || 'text',
    });
    this.insertRunAtCaret(run);
    this.refreshLayout();
    return this.pages;
  }

  public updateCrossReferences(): PageDisplayList[] {
    this.pushUndoSnapshot('Update Cross-references');
    this.document.body.forEach((b) => {
      if (b.type !== 'paragraph') return;
      for (const r of b.data.runs) {
        if (r.xref_anchor && r.xref_format === 'page') {
          const targetIdx = this.document.body.findIndex(
            (tb) => tb.type === 'paragraph' && (tb.data.bookmark === r.xref_anchor || tb.data.note_id === r.xref_anchor)
          );
          if (targetIdx !== -1) {
            r.text = ` page ${this.getPageOfBlock(targetIdx)}`;
          }
        }
      }
    });
    this.refreshLayout();
    return this.pages;
  }

  public markIndexEntry(
    mainEntry: string,
    subentry?: string,
    options?: { markAll?: boolean; boldPage?: boolean; italicPage?: boolean }
  ): number {
    const cleanMain = mainEntry.trim();
    if (!cleanMain) return 0;
    this.pushUndoSnapshot('Mark Index Entry');
    if (!this.document.index_entries) {
      this.document.index_entries = [];
    }
    const cleanSub = subentry?.trim() || undefined;
    const boldPage = Boolean(options?.boldPage);
    const italicPage = Boolean(options?.italicPage);
    let markedCount = 0;

    const addEntryIfUnique = (page: number) => {
      const exists = this.document.index_entries!.some(
        (e) =>
          e.mainEntry.toLowerCase() === cleanMain.toLowerCase() &&
          (e.subentry || '') === (cleanSub || '') &&
          e.page === page
      );
      if (!exists) {
        this.document.index_entries!.push({
          id: `idx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          mainEntry: cleanMain,
          subentry: cleanSub,
          page,
          boldPage,
          italicPage,
        });
      }
      markedCount++;
    };

    if (options?.markAll) {
      const needle = cleanMain.toLowerCase();
      this.document.body.forEach((b, idx) => {
        if (b.type !== 'paragraph') return;
        if (b.data.is_index_header || b.data.is_index_item || b.data.is_toc_header || b.data.is_toc_item) return;
        const text = b.data.runs.map((r) => r.text).join('');
        if (text.toLowerCase().includes(needle)) {
          const page = this.getPageOfBlock(idx);
          addEntryIfUnique(page);
          const matchRun = b.data.runs.find((r) => r.text.toLowerCase().includes(needle)) || b.data.runs[0];
          if (matchRun) {
            matchRun.xe_entry = cleanMain;
            matchRun.xe_subentry = cleanSub || null;
            matchRun.xe_bold = boldPage;
            matchRun.xe_italic = italicPage;
          }
        }
      });
    }

    if (markedCount === 0) {
      const page = this.getPageOfBlock(this.caret.block_idx);
      addEntryIfUnique(page);
      const curBlock = this.document.body[this.caret.block_idx];
      if (curBlock && curBlock.type === 'paragraph') {
        const curRun = curBlock.data.runs[Math.max(0, Math.min(this.caret.run_idx, curBlock.data.runs.length - 1))];
        if (curRun) {
          curRun.xe_entry = cleanMain;
          curRun.xe_subentry = cleanSub || null;
          curRun.xe_bold = boldPage;
          curRun.xe_italic = italicPage;
        }
      }
    }
    return markedCount;
  }

  public insertIndex(): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Index');
    const existingIdx = this.removeBlockSection((p) => Boolean(p.is_index_header || p.is_index_item));

    if (!this.document.index_entries) this.document.index_entries = [];
    if (this.document.index_entries.length === 0) {
      this.document.index_entries = [
        { id: '1', mainEntry: 'Algorithms', subentry: 'sorting', page: 1 },
        { id: '2', mainEntry: 'Data Structures', page: 1 },
        { id: '3', mainEntry: 'Documentation', subentry: 'references', page: 1 },
      ];
    }

    // Consolidate identical mainEntry + subentry across multiple pages
    const groupedMap = new Map<string, { mainEntry: string; subentry?: string; pages: number[]; boldPage?: boolean; italicPage?: boolean }>();
    for (const ent of this.document.index_entries) {
      const key = `${ent.mainEntry.toLowerCase()}::${(ent.subentry || '').toLowerCase()}`;
      const existing = groupedMap.get(key);
      const pg = ent.page || 1;
      if (existing) {
        if (!existing.pages.includes(pg)) existing.pages.push(pg);
        if (ent.boldPage) existing.boldPage = true;
        if (ent.italicPage) existing.italicPage = true;
      } else {
        groupedMap.set(key, {
          mainEntry: ent.mainEntry,
          subentry: ent.subentry,
          pages: [pg],
          boldPage: ent.boldPage,
          italicPage: ent.italicPage,
        });
      }
    }

    const sortedGroups = Array.from(groupedMap.values()).sort((a, b) => {
      const c = a.mainEntry.localeCompare(b.mainEntry);
      return c !== 0 ? c : (a.subentry || '').localeCompare(b.subentry || '');
    });

    const blocks: BlockElement[] = [];
    const hP = createDefaultParagraph('');
    hP.is_index_header = true;
    hP.style_name = 'Heading 1';
    hP.spacing_before_twips = 280;
    hP.spacing_after_twips = 160;
    hP.runs = [
      this.makeRefRun('idx-h', 'Index', { font_size_pt: 16, bold: true, color: '#1E3A8A' }),
    ];
    blocks.push({ type: 'paragraph', data: hP });

    let currentLetter = '';
    let lastMainPrinted = '';
    sortedGroups.forEach((ent, i) => {
      const firstLetter = (ent.mainEntry[0] || 'A').toUpperCase();
      if (firstLetter !== currentLetter) {
        currentLetter = firstLetter;
        const letterP = createDefaultParagraph('');
        letterP.is_index_item = true;
        letterP.spacing_before_twips = 140;
        letterP.spacing_after_twips = 60;
        letterP.runs = [
          this.makeRefRun(`idx-l-${i}`, currentLetter, { font_size_pt: 13, bold: true, color: '#2563EB' }),
        ];
        blocks.push({ type: 'paragraph', data: letterP });
      }

      if (ent.subentry && lastMainPrinted.toLowerCase() !== ent.mainEntry.toLowerCase()) {
        lastMainPrinted = ent.mainEntry;
        const mainP = createDefaultParagraph('');
        mainP.is_index_item = true;
        mainP.spacing_after_twips = 30;
        mainP.runs = [this.makeRefRun(`idx-m-${i}`, ent.mainEntry, { bold: true, color: '#1E293B' })];
        blocks.push({ type: 'paragraph', data: mainP });
      } else if (!ent.subentry) {
        lastMainPrinted = ent.mainEntry;
      }

      const p = createDefaultParagraph('');
      p.is_index_item = true;
      p.indent_left_twips = ent.subentry ? 288 : 0;
      p.spacing_after_twips = 40;
      const pagesStr = ent.pages.sort((a, b) => a - b).join(', ');
      p.runs = [
        this.makeRefRun(`idx-e-${i}`, `${ent.subentry || ent.mainEntry}, `, { color: '#334155' }),
        this.makeRefRun(`idx-p-${i}`, pagesStr, {
          bold: Boolean(ent.boldPage),
          italic: Boolean(ent.italicPage),
          color: '#1E3A8A',
        }),
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    const insertIdx = existingIdx !== -1 ? Math.min(existingIdx, this.document.body.length) : this.document.body.length;
    this.document.body.splice(insertIdx, 0, ...blocks);
    this.refreshLayout();
    return this.pages;
  }

  public updateIndex(): PageDisplayList[] {
    return this.insertIndex();
  }

  public markCitationAuthority(
    citation: string,
    category: 'cases' | 'statutes' | 'rules' | 'other' = 'cases'
  ): void {
    const cleanCite = citation.trim();
    if (!cleanCite) return;
    this.pushUndoSnapshot('Mark Table of Authorities Citation');
    this.ensureBodyCaret(false);
    if (!this.document.authorities) {
      this.document.authorities = [];
    }
    const page = this.getPageOfBlock(this.caret.block_idx);
    const exists = this.document.authorities.some(
      (a) => a.citation.toLowerCase() === cleanCite.toLowerCase() && a.category === category && a.page === page
    );
    if (!exists) {
      this.document.authorities.push({
        id: `auth-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        citation: cleanCite,
        category,
        page,
      });
    }
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const curRun = curBlock.data.runs[Math.max(0, Math.min(this.caret.run_idx, curBlock.data.runs.length - 1))];
      if (curRun) {
        curRun.ta_citation = cleanCite;
        curRun.ta_category = category;
      }
    }
  }

  public insertTableOfAuthorities(category?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Table of Authorities');
    const existingIdx = this.removeBlockSection((p) => Boolean(p.is_toa_header || p.is_toa_item));

    if (!this.document.authorities) this.document.authorities = [];
    if (this.document.authorities.length === 0) {
      this.document.authorities = [
        { id: '1', citation: 'Smith v. Hughes, 123 F.3d 456 (2020)', category: 'cases', page: 1 },
        { id: '2', citation: 'Taylor v. State, 456 U.S. 789 (2018)', category: 'cases', page: 1 },
        { id: '3', citation: '15 U.S.C. § 1125(a) Lanham Act', category: 'statutes', page: 1 },
      ];
    }

    const blocks: BlockElement[] = [];
    const hP = createDefaultParagraph('');
    hP.is_toa_header = true;
    hP.toa_category = category || 'all';
    hP.style_name = 'Heading 1';
    hP.spacing_before_twips = 280;
    hP.spacing_after_twips = 160;
    hP.runs = [
      this.makeRefRun('toa-h', 'Table of Authorities', { font_size_pt: 16, bold: true, color: '#1E3A8A' }),
    ];
    blocks.push({ type: 'paragraph', data: hP });

    const categories: ('cases' | 'statutes' | 'rules' | 'other')[] =
      category && category !== 'all' ? [category as any] : ['cases', 'statutes', 'rules', 'other'];
    const catLabels: Record<string, string> = {
      cases: 'Cases',
      statutes: 'Statutes',
      rules: 'Rules and Regulations',
      other: 'Other Authorities',
    };

    categories.forEach((cat) => {
      const catEntries = this.document.authorities!.filter((a) => a.category === cat);
      if (catEntries.length === 0) return;

      const grouped = new Map<string, { citation: string; pages: number[] }>();
      for (const it of catEntries) {
        const key = it.citation.toLowerCase();
        const pg = it.page || 1;
        const g = grouped.get(key);
        if (g) {
          if (!g.pages.includes(pg)) g.pages.push(pg);
        } else {
          grouped.set(key, { citation: it.citation, pages: [pg] });
        }
      }

      const catP = createDefaultParagraph('');
      catP.is_toa_item = true;
      catP.toa_category = cat;
      catP.spacing_before_twips = 160;
      catP.spacing_after_twips = 80;
      catP.runs = [
        this.makeRefRun(`toa-c-${cat}`, catLabels[cat], { font_size_pt: 12.5, bold: true, color: '#B45309' }),
      ];
      blocks.push({ type: 'paragraph', data: catP });

      Array.from(grouped.values())
        .sort((a, b) => a.citation.localeCompare(b.citation))
        .forEach((it, i) => {
          const p = createDefaultParagraph('');
          p.is_toa_item = true;
          p.toa_category = cat;
          p.spacing_after_twips = 60;
          p.tab_stops = [{ pos_twips: 9360, align: 'right', leader: 'dot' }];
          const pageLabel = it.pages.length > 4 ? 'passim' : it.pages.sort((a, b) => a - b).join(', ');
          const dotsCount = Math.max(8, 65 - Math.floor(it.citation.length * 1.1));
          p.runs = [
            this.makeRefRun(`toa-i-${cat}-${i}`, it.citation, { italic: cat === 'cases', color: '#334155' }),
            this.makeRefRun(`toa-d-${cat}-${i}`, ` ${'.'.repeat(dotsCount)} `, { font_size_pt: 10, color: '#94A3B8' }),
            this.makeRefRun(`toa-p-${cat}-${i}`, pageLabel, { bold: true, color: '#B45309' }),
          ];
          blocks.push({ type: 'paragraph', data: p });
        });
    });

    const insertIdx = existingIdx !== -1 ? Math.min(existingIdx, this.document.body.length) : this.document.body.length;
    this.document.body.splice(insertIdx, 0, ...blocks);
    this.refreshLayout();
    return this.pages;
  }

  public updateTableOfAuthorities(): PageDisplayList[] {
    const toaHeader = this.document.body.find((b) => b.type === 'paragraph' && b.data.is_toa_header);
    const cat = toaHeader?.type === 'paragraph' ? toaHeader.data.toa_category : undefined;
    return this.insertTableOfAuthorities(cat && cat !== 'all' ? cat : undefined);
  }
}
