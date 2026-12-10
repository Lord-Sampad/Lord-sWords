import { PageDisplayList, CaretRect } from '../../tauriDocxService';
import {
  CitationSource,
  FootnoteItem,
  IndexEntry,
  AuthorityEntry,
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
    for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
      const block = this.document.body[bIdx];
      if (block.type === 'paragraph') {
        if (block.data.bookmark === name) {
          this.caret = { block_idx: bIdx, run_idx: 0, char_offset: 0 };
          return this.getCaretRect();
        }
        for (let rIdx = 0; rIdx < block.data.runs.length; rIdx++) {
          if (block.data.runs[rIdx].bookmark_name === name) {
            this.caret = { block_idx: bIdx, run_idx: rIdx, char_offset: 0 };
            return this.getCaretRect();
          }
        }
      }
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
    const source = options?.source || 'headings';
    const tocTitle = options?.title || (source === 'bookmarks' ? 'Table of Contents' : 'Contents');
    const tabLeader = options?.tabLeader || 'dots';
    const showPageNumbers = options?.showPageNumbers !== false;
    const maxLevels = options?.maxLevels || 3;

    this.removeTableOfContentsInternal();

    interface TocEntryItem {
      title: string;
      level: number;
      page: number;
      targetBlockIdx: number;
    }
    const entries: TocEntryItem[] = [];

    if (source === 'bookmarks') {
      const bmMap = this.document.bookmarks || {};
      for (const [name, bmVal] of Object.entries(bmMap)) {
        const bm = bmVal as { name?: string; block_idx: number };
        const page = this.getPageOfBlock(bm.block_idx);
        entries.push({
          title: bm.name || name,
          level: 1,
          page,
          targetBlockIdx: bm.block_idx,
        });
      }
      this.document.body.forEach((block, idx) => {
        if (block.type === 'paragraph' && block.data.bookmark) {
          if (!entries.some((e) => e.title === block.data.bookmark)) {
            entries.push({
              title: block.data.bookmark,
              level: 1,
              page: this.getPageOfBlock(idx),
              targetBlockIdx: idx,
            });
          }
        }
      });
      if (entries.length === 0) {
        entries.push({ title: 'Bookmark_Introduction', level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: 'Bookmark_Methodology', level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: 'Bookmark_Results', level: 1, page: 1, targetBlockIdx: 0 });
      }
    } else {
      this.document.body.forEach((block, idx) => {
        if (block.type === 'paragraph') {
          const p = block.data;
          const isHeading =
            (p.heading_level && p.heading_level >= 1 && p.heading_level <= maxLevels) ||
            (p.style_name && /^heading\s*[1-3]/i.test(p.style_name));
          if (isHeading) {
            let level = p.heading_level || 1;
            if (p.style_name) {
              const m = p.style_name.match(/heading\s*(\d)/i);
              if (m) level = parseInt(m[1], 10);
            }
            const fullText = p.runs.map((r) => r.text).join('').trim();
            if (fullText) {
              entries.push({
                title: fullText,
                level: Math.min(maxLevels, Math.max(1, level)),
                page: this.getPageOfBlock(idx),
                targetBlockIdx: idx,
              });
            }
          }
        }
      });
      if (entries.length === 0) {
        entries.push({ title: '1. Executive Summary', level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: '    1.1 Background & Objectives', level: 2, page: 1, targetBlockIdx: 0 });
        entries.push({ title: '    1.2 Scope & Methodology', level: 2, page: 1, targetBlockIdx: 0 });
        entries.push({ title: '2. Detailed Findings', level: 1, page: 2, targetBlockIdx: 0 });
        entries.push({ title: '3. Strategic Recommendations', level: 1, page: 2, targetBlockIdx: 0 });
      }
    }

    let leaderChar = '.';
    if (tabLeader === 'dashes') leaderChar = '-';
    else if (tabLeader === 'line') leaderChar = '_';
    else if (tabLeader === 'none') leaderChar = ' ';

    const tocBlocks: BlockElement[] = [];

    const headerP = createDefaultParagraph('');
    headerP.is_toc_header = true;
    headerP.toc_source = source;
    headerP.style_name = 'TOC_Header';
    headerP.spacing_before_twips = 200;
    headerP.spacing_after_twips = 240;
    headerP.runs = [
      {
        id: `run-${Date.now()}-toc-h`,
        text: tocTitle,
        font_family: 'Calibri',
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    tocBlocks.push({ type: 'paragraph', data: headerP });

    entries.forEach((entry, i) => {
      const p = createDefaultParagraph('');
      p.is_toc_item = true;
      p.toc_source = source;
      p.toc_target_block_idx = entry.targetBlockIdx;
      p.indent_left_twips = (entry.level - 1) * 288;
      p.spacing_before_twips = entry.level === 1 ? 90 : 40;
      p.spacing_after_twips = 50;
      p.line_spacing_multiplier = 1.15;

      const titleRun: Run = {
        id: `run-${Date.now()}-toc-t-${i}`,
        text: entry.title,
        font_family: 'Calibri',
        font_size_pt: entry.level === 1 ? 11 : 10.5,
        bold: entry.level === 1,
        italic: entry.level === 3,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E293B',
      };

      const dotsCount = Math.max(8, 70 - Math.floor(entry.title.length * 1.1) - (entry.level - 1) * 6);
      const dotsStr = tabLeader !== 'none' ? ` ${leaderChar.repeat(dotsCount)} ` : '    ';

      const leaderRun: Run = {
        id: `run-${Date.now()}-toc-l-${i}`,
        text: dotsStr,
        font_family: 'Calibri',
        font_size_pt: 10,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#94A3B8',
      };

      const pageRun: Run = {
        id: `run-${Date.now()}-toc-p-${i}`,
        text: showPageNumbers ? String(entry.page) : '',
        font_family: 'Calibri',
        font_size_pt: entry.level === 1 ? 11 : 10.5,
        bold: entry.level === 1,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      };

      p.runs = [titleRun, leaderRun, pageRun];
      tocBlocks.push({ type: 'paragraph', data: p });
    });

    const spacerP = createDefaultParagraph('');
    spacerP.spacing_after_twips = 260;
    tocBlocks.push({ type: 'paragraph', data: spacerP });

    const insertIdx = Math.min(this.caret.block_idx, this.document.body.length);
    this.document.body.splice(insertIdx, 0, ...tocBlocks);
    this.caret.block_idx = insertIdx + tocBlocks.length;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;

    this.refreshLayout();
    return this.pages;
  }

  public updateTableOfContents(): PageDisplayList[] {
    const tocHeaderIdx = this.document.body.findIndex(
      (b) => b.type === 'paragraph' && b.data.is_toc_header
    );
    const source =
      tocHeaderIdx !== -1
        ? (this.document.body[tocHeaderIdx] as any).data.toc_source || 'headings'
        : 'headings';
    return this.insertTableOfContents({ source });
  }

  public removeTableOfContents(): PageDisplayList[] {
    this.pushUndoSnapshot('Remove Table of Contents');
    this.removeTableOfContentsInternal();
    this.refreshLayout();
    return this.pages;
  }

  private removeTableOfContentsInternal(): void {
    this.document.body = this.document.body.filter(
      (b) => !(b.type === 'paragraph' && (b.data.is_toc_header || b.data.is_toc_item))
    );
    if (this.document.body.length === 0) {
      this.document.body.push({
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
    }
  }

  public insertFootnote(noteText?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Footnote');
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === 'paragraph' && b.data.is_footnote) {
        count++;
      }
    }
    const supChars = ['¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰'];
    const supChar = count <= 10 ? supChars[count - 1] : `[${count}]`;

    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const p = curBlock.data;
      const refRun: Run = {
        id: `run-fnref-${Date.now()}`,
        text: supChar,
        font_family: 'Calibri',
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: true,
        color: '#DC2626',
      };
      p.runs.splice(this.caret.run_idx + 1, 0, refRun);
    }

    const fnP = createDefaultParagraph('');
    fnP.is_footnote = true;
    fnP.note_index = count;
    fnP.spacing_before_twips = count === 1 ? 240 : 80;
    fnP.spacing_after_twips = 80;
    if (count === 1) {
      fnP.border = 'top';
      fnP.border_color = '#CBD5E1';
      fnP.border_width_pt = 1;
      fnP.border_edges = { top: true, bottom: false, left: false, right: false };
    }
    fnP.runs = [
      {
        id: `run-fn-num-${Date.now()}`,
        text: `${supChar} `,
        font_family: 'Calibri',
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#DC2626',
      },
      {
        id: `run-fn-txt-${Date.now()}`,
        text: noteText || 'Footnote description or citation...',
        font_family: 'Calibri',
        font_size_pt: 9.5,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#475569',
      },
    ];

    this.document.body.push({ type: 'paragraph', data: fnP });
    this.refreshLayout();

    this.caret = {
      block_idx: this.document.body.length - 1,
      run_idx: 1,
      char_offset: (noteText || 'Footnote description or citation...').length,
    };

    return this.pages;
  }

  public insertEndnote(noteText?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Endnote');
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === 'paragraph' && b.data.is_endnote) {
        count++;
      }
    }
    const romanNumerals = ['ⅰ', 'ⅱ', 'ⅲ', 'ⅳ', 'ⅴ', 'ⅵ', 'ⅶ', 'ⅷ', 'ⅸ', 'ⅹ'];
    const roman = count <= 10 ? romanNumerals[count - 1] : `[${count}]`;

    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const p = curBlock.data;
      const refRun: Run = {
        id: `run-enref-${Date.now()}`,
        text: roman,
        font_family: 'Georgia',
        font_size_pt: 9,
        bold: true,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: true,
        color: '#2563EB',
      };
      p.runs.splice(this.caret.run_idx + 1, 0, refRun);
    }

    const enP = createDefaultParagraph('');
    enP.is_endnote = true;
    enP.note_index = count;
    enP.spacing_before_twips = count === 1 ? 280 : 80;
    enP.spacing_after_twips = 80;
    if (count === 1) {
      enP.border = 'top';
      enP.border_color = '#2563EB';
      enP.border_width_pt = 1.5;
      enP.border_edges = { top: true, bottom: false, left: false, right: false };
    }
    enP.runs = [
      {
        id: `run-en-num-${Date.now()}`,
        text: `[${roman}] `,
        font_family: 'Georgia',
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#2563EB',
      },
      {
        id: `run-en-txt-${Date.now()}`,
        text: noteText || 'Endnote text and bibliographic reference...',
        font_family: 'Calibri',
        font_size_pt: 9.5,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#334155',
      },
    ];

    this.document.body.push({ type: 'paragraph', data: enP });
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
    const matchingIndices: number[] = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === 'paragraph') {
        if (isEndnote ? b.data.is_endnote : b.data.is_footnote) {
          matchingIndices.push(idx);
        }
      }
    });
    if (matchingIndices.length > 0) {
      let target = matchingIndices[0];
      if (isNext) {
        target = matchingIndices.find((idx) => idx > this.caret.block_idx) ?? matchingIndices[0];
      } else {
        const rev = [...matchingIndices].reverse();
        target = rev.find((idx) => idx < this.caret.block_idx) ?? rev[0];
      }
      this.caret = { block_idx: target, run_idx: 0, char_offset: 0 };
    }
    return this.getCaretRect();
  }

  public showNotes(): CaretRect {
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph' && (curBlock.data.is_footnote || curBlock.data.is_endnote)) {
      this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    } else {
      const fnIdx = this.document.body.findIndex(
        (b) => b.type === 'paragraph' && (b.data.is_footnote || b.data.is_endnote)
      );
      if (fnIdx !== -1) {
        this.caret = { block_idx: fnIdx, run_idx: 0, char_offset: 0 };
      }
    }
    return this.getCaretRect();
  }

  public insertCaption(
    label: string = 'Figure',
    text: string = '',
    position: 'below' | 'above' = 'below'
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Caption');
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === 'paragraph' && b.data.is_caption && b.data.caption_label === label) {
        count++;
      }
    }
    const capP = createDefaultParagraph('');
    capP.is_caption = true;
    capP.caption_label = label;
    capP.alignment = 'center';
    capP.spacing_before_twips = position === 'below' ? 120 : 60;
    capP.spacing_after_twips = position === 'below' ? 180 : 120;
    capP.runs = [
      {
        id: `run-cap-lbl-${Date.now()}`,
        text: `${label} ${count}: `,
        font_family: 'Calibri',
        font_size_pt: 10,
        bold: true,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#475569',
      },
      {
        id: `run-cap-txt-${Date.now()}`,
        text: text || 'Caption title description',
        font_family: 'Calibri',
        font_size_pt: 10,
        bold: false,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#475569',
      },
    ];

    const insertIdx = position === 'above' ? this.caret.block_idx : this.caret.block_idx + 1;
    this.document.body.splice(insertIdx, 0, { type: 'paragraph', data: capP });
    this.caret.block_idx = insertIdx;
    this.caret.run_idx = 1;
    this.caret.char_offset = (text || 'Caption title description').length;

    this.refreshLayout();
    return this.pages;
  }

  public insertTableOfFigures(label: string = 'Figure', tabLeader: string = 'dots'): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Table of Figures');
    const entries: { title: string; page: number; targetIdx: number }[] = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === 'paragraph' && b.data.is_caption && (!label || b.data.caption_label === label)) {
        const fullText = b.data.runs.map((r) => r.text).join('').trim();
        entries.push({
          title: fullText,
          page: this.getPageOfBlock(idx),
          targetIdx: idx,
        });
      }
    });

    if (entries.length === 0) {
      entries.push({ title: `${label} 1: Sample Diagram`, page: 1, targetIdx: 0 });
      entries.push({ title: `${label} 2: System Architecture`, page: 1, targetIdx: 0 });
    }

    const leaderChar = tabLeader === 'dashes' ? '-' : tabLeader === 'line' ? '_' : '.';
    const blocks: BlockElement[] = [];

    const hP = createDefaultParagraph('');
    hP.spacing_before_twips = 200;
    hP.spacing_after_twips = 160;
    hP.runs = [
      {
        id: `run-tof-h-${Date.now()}`,
        text: `Table of ${label}s`,
        font_family: 'Calibri',
        font_size_pt: 14,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    blocks.push({ type: 'paragraph', data: hP });

    entries.forEach((ent: any, i: number) => {
      const p = createDefaultParagraph('');
      p.spacing_after_twips = 60;
      const dotsCount = Math.max(8, 65 - Math.floor(ent.title.length * 1.1));
      p.runs = [
        {
          id: `run-tof-t-${Date.now()}-${i}`,
          text: ent.title,
          font_family: 'Calibri',
          font_size_pt: 10.5,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#1E293B',
        },
        {
          id: `run-tof-l-${Date.now()}-${i}`,
          text: ` ${leaderChar.repeat(dotsCount)} `,
          font_family: 'Calibri',
          font_size_pt: 10,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#94A3B8',
        },
        {
          id: `run-tof-p-${Date.now()}-${i}`,
          text: String(ent.page),
          font_family: 'Calibri',
          font_size_pt: 10.5,
          bold: true,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#1E3A8A',
        },
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    const insertIdx = this.caret.block_idx + 1;
    this.document.body.splice(insertIdx, 0, ...blocks);
    this.caret.block_idx = insertIdx + blocks.length;
    this.refreshLayout();
    return this.pages;
  }

  public addCitationSource(source: CitationSource): void {
    if (!this.document.citations) {
      this.document.citations = {};
    }
    this.document.citations[source.id] = source;
  }

  public setCitationStyle(style: string): void {
    this.document.citation_style = style;
  }

  public insertCitation(sourceId: string, style?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Citation');
    const st = style || this.document.citation_style || 'APA';
    const source = this.document.citations?.[sourceId] || {
      id: sourceId,
      type: 'book',
      author: 'Smith, John',
      title: 'General Documentation',
      year: '2024',
    };

    let citeStr = `(${source.author || 'Author'}, ${source.year || '2024'})`;
    if (st === 'IEEE') {
      const idx = Object.keys(this.document.citations || {}).indexOf(sourceId);
      citeStr = `[${idx >= 0 ? idx + 1 : 1}]`;
    } else if (st === 'MLA') {
      const surname = (source.author || '').split(',')[0].trim() || 'Author';
      citeStr = `(${surname})`;
    } else if (st === 'Chicago') {
      const surname = (source.author || '').split(',')[0].trim() || 'Author';
      citeStr = `(${surname} ${source.year || '2024'})`;
    }

    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const run: Run = {
        id: `run-cite-${Date.now()}`,
        text: ` ${citeStr} `,
        font_family: 'Calibri',
        font_size_pt: 11,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E40AF',
      };
      curBlock.data.runs.splice(this.caret.run_idx + 1, 0, run);
      this.caret.run_idx += 1;
      this.caret.char_offset = citeStr.length + 2;
    }
    this.refreshLayout();
    return this.pages;
  }

  public insertBibliography(
    format: 'bibliography' | 'references' | 'works_cited' = 'bibliography',
    style?: string
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Bibliography');
    const st = style || this.document.citation_style || 'APA';
    const titleText =
      format === 'references'
        ? 'References'
        : format === 'works_cited'
        ? 'Works Cited'
        : 'Bibliography';

    const sources = Object.values(this.document.citations || {});
    if (sources.length === 0) {
      sources.push(
        {
          id: 'smith2024',
          type: 'book',
          author: 'Smith, John',
          title: 'Principles of Modern Document Architecture',
          year: '2024',
          publisher: 'Academic Press',
          city: 'New York',
        },
        {
          id: 'johnson2023',
          type: 'journal',
          author: 'Johnson, Eleanor & Davis, Robert',
          title: 'Advanced Formatting and Typography in Digital Media',
          year: '2023',
          journalName: 'Journal of Computer Typography',
          volume: '42',
          issue: '3',
          pages: '115-132',
        }
      );
    }

    sources.sort((a: any, b: any) => (a.author || '').localeCompare(b.author || ''));

    const blocks: BlockElement[] = [];

    const hP = createDefaultParagraph('');
    hP.spacing_before_twips = 300;
    hP.spacing_after_twips = 200;
    hP.runs = [
      {
        id: `run-bib-h-${Date.now()}`,
        text: titleText,
        font_family: 'Calibri',
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    blocks.push({ type: 'paragraph', data: hP });

    sources.forEach((src: any, idx: number) => {
      const p = createDefaultParagraph('');
      p.is_bibliography = true;
      p.indent_left_twips = 720;
      p.first_line_twips = -720;
      p.spacing_after_twips = 140;
      p.line_spacing_multiplier = 1.15;

      let formattedText = '';
      if (st === 'APA') {
        formattedText = `${src.author} (${src.year}). ${src.title}. ${
          src.publisher ? `${src.publisher}.` : ''
        } ${
          src.journalName ? `${src.journalName}, ${src.volume}(${src.issue || 1}), ${src.pages}.` : ''
        }`;
      } else if (st === 'MLA') {
        formattedText = `${src.author}. "${src.title}." ${
          src.journalName || src.publisher || 'Print'
        }, ${src.year}.`;
      } else if (st === 'IEEE') {
        formattedText = `[${idx + 1}] ${src.author}, "${src.title}," ${
          src.journalName || src.publisher || ''
        }, ${src.year}.`;
      } else {
        formattedText = `${src.author} (${src.year}). ${src.title}. ${src.publisher || ''}.`;
      }

      p.runs = [
        {
          id: `run-bib-s-${Date.now()}-${idx}`,
          text: formattedText.trim(),
          font_family: 'Calibri',
          font_size_pt: 11,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#1E293B',
        },
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }

  public insertCrossReference(
    refType: string,
    targetText: string,
    displayText?: string
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Cross-reference');
    const label = displayText || `${refType} "${targetText}"`;
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const run: Run = {
        id: `run-xref-${Date.now()}`,
        text: ` [see ${label}] `,
        font_family: 'Calibri',
        font_size_pt: 11,
        bold: false,
        italic: true,
        underline: true,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#185ABD',
      };
      curBlock.data.runs.splice(this.caret.run_idx + 1, 0, run);
      this.caret.run_idx += 1;
      this.caret.char_offset = label.length + 8;
    }
    this.refreshLayout();
    return this.pages;
  }

  public markIndexEntry(mainEntry: string, subentry?: string): void {
    if (!this.document.index_entries) {
      this.document.index_entries = [];
    }
    const page = this.getPageOfBlock(this.caret.block_idx);
    this.document.index_entries.push({
      id: `idx-${Date.now()}`,
      mainEntry,
      subentry,
      page,
    });
  }

  public insertIndex(): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Index');
    const entries = this.document.index_entries || [];
    if (entries.length === 0) {
      entries.push(
        { id: '1', mainEntry: 'Algorithms', subentry: 'sorting', page: 1 },
        { id: '2', mainEntry: 'Data Structures', page: 2 },
        { id: '3', mainEntry: 'Documentation', subentry: 'references', page: 1 },
        { id: '4', mainEntry: 'Network Protocols', page: 3 }
      );
    }
    entries.sort((a: IndexEntry, b: IndexEntry) => a.mainEntry.localeCompare(b.mainEntry));

    const blocks: BlockElement[] = [];
    const hP = createDefaultParagraph('');
    hP.spacing_before_twips = 280;
    hP.spacing_after_twips = 180;
    hP.runs = [
      {
        id: `run-idx-h-${Date.now()}`,
        text: 'Index',
        font_family: 'Calibri',
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    blocks.push({ type: 'paragraph', data: hP });

    let currentLetter = '';
    entries.forEach((ent, i) => {
      const firstLetter = (ent.mainEntry[0] || 'A').toUpperCase();
      if (firstLetter !== currentLetter) {
        currentLetter = firstLetter;
        const letterP = createDefaultParagraph('');
        letterP.spacing_before_twips = 140;
        letterP.spacing_after_twips = 60;
        letterP.runs = [
          {
            id: `run-idx-l-${Date.now()}-${i}`,
            text: currentLetter,
            font_family: 'Calibri',
            font_size_pt: 13,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#2563EB',
          },
        ];
        blocks.push({ type: 'paragraph', data: letterP });
      }

      const p = createDefaultParagraph('');
      p.indent_left_twips = ent.subentry ? 288 : 0;
      p.spacing_after_twips = 40;
      const text = ent.subentry ? `${ent.subentry}, ${ent.page || 1}` : `${ent.mainEntry}, ${ent.page || 1}`;
      p.runs = [
        {
          id: `run-idx-e-${Date.now()}-${i}`,
          text,
          font_family: 'Calibri',
          font_size_pt: 10.5,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#334155',
        },
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }

  public markCitationAuthority(
    citation: string,
    category: 'cases' | 'statutes' | 'rules' | 'other' = 'cases'
  ): void {
    if (!this.document.authorities) {
      this.document.authorities = [];
    }
    const page = this.getPageOfBlock(this.caret.block_idx);
    this.document.authorities.push({
      id: `auth-${Date.now()}`,
      citation,
      category,
      page,
    });
  }

  public insertTableOfAuthorities(category?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Table of Authorities');
    const auths = this.document.authorities || [];
    if (auths.length === 0) {
      auths.push(
        { id: '1', citation: 'Smith v. Hughes, 123 F.3d 456 (2020)', category: 'cases', page: 1 },
        { id: '2', citation: 'Taylor v. State, 456 U.S. 789 (2018)', category: 'cases', page: 2 },
        { id: '3', citation: '15 U.S.C. § 1125(a) Lanham Act', category: 'statutes', page: 2 }
      );
    }

    const blocks: BlockElement[] = [];
    const hP = createDefaultParagraph('');
    hP.spacing_before_twips = 280;
    hP.spacing_after_twips = 180;
    hP.runs = [
      {
        id: `run-toa-h-${Date.now()}`,
        text: 'Table of Authorities',
        font_family: 'Calibri',
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    blocks.push({ type: 'paragraph', data: hP });

    const categories: ('cases' | 'statutes' | 'rules' | 'other')[] = category
      ? [category as any]
      : ['cases', 'statutes', 'rules', 'other'];
    const catLabels: Record<string, string> = {
      cases: 'Cases',
      statutes: 'Statutes',
      rules: 'Rules and Regulations',
      other: 'Other Authorities',
    };

    categories.forEach((cat) => {
      const items = auths.filter((a: AuthorityEntry) => a.category === cat);
      if (items.length > 0) {
        const catP = createDefaultParagraph('');
        catP.spacing_before_twips = 160;
        catP.spacing_after_twips = 80;
        catP.runs = [
          {
            id: `run-toa-c-${Date.now()}-${cat}`,
            text: catLabels[cat],
            font_family: 'Calibri',
            font_size_pt: 12.5,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#B45309',
          },
        ];
        blocks.push({ type: 'paragraph', data: catP });

        items.forEach((it: AuthorityEntry, i: number) => {
          const p = createDefaultParagraph('');
          p.spacing_after_twips = 60;
          const dotsCount = Math.max(8, 65 - Math.floor(it.citation.length * 1.1));
          p.runs = [
            {
              id: `run-toa-i-${Date.now()}-${i}`,
              text: it.citation,
              font_family: 'Calibri',
              font_size_pt: 10.5,
              bold: false,
              italic: cat === 'cases',
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: '#334155',
            },
            {
              id: `run-toa-d-${Date.now()}-${i}`,
              text: ` ${'.'.repeat(dotsCount)} `,
              font_family: 'Calibri',
              font_size_pt: 10,
              bold: false,
              italic: false,
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: '#94A3B8',
            },
            {
              id: `run-toa-p-${Date.now()}-${i}`,
              text: String(it.page || 1),
              font_family: 'Calibri',
              font_size_pt: 10.5,
              bold: true,
              italic: false,
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: '#B45309',
            },
          ];
          blocks.push({ type: 'paragraph', data: p });
        });
      }
    });

    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }
}
