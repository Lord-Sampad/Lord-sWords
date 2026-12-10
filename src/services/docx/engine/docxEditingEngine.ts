import { PageDisplayList, CaretRect } from '../../tauriDocxService';
import { DocPosition, Paragraph, Run, BlockElement } from '../docxTypes';
import { ptToPx, twipsToPx } from '../docxUnits';
import { createDefaultRun, createDefaultParagraph } from '../docxFactory';
import { htmlToDocx, docxToHtml } from '../docxHtmlConverter';
import { DocxSelectionEngine } from './docxSelectionEngine';
import { usePluginStore } from '../../../store/pluginStore';

export class DocxEditingEngine extends DocxSelectionEngine {
  public insertText(text: string): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.selection) {
      this.deleteSelection();
    }
    const isBoundary = /[\s\.,!?;:\n\r\t]/.test(text) || text.length > 1;
    this.pushUndoSnapshot('Typing', true, isBoundary);

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const row = block.data.rows[rIdx] || block.data.rows[0];
      if (row) {
        const cell = row.cells[cIdx] || row.cells[0];
        if (cell) {
          if (!cell.paragraphs || cell.paragraphs.length === 0) {
            cell.paragraphs = [createDefaultParagraph('')];
          }
          const p = cell.paragraphs[0];
          if (!p.runs || p.runs.length === 0) {
            p.runs = [createDefaultRun('')];
          }
          let run = p.runs[this.caret.run_idx];
          if (!run) {
            run = p.runs[0];
            this.caret.run_idx = 0;
          }
          const offset = Math.min(this.caret.char_offset, run.text.length);
          run.text = run.text.substring(0, offset) + text + run.text.substring(offset);
          this.caret.char_offset = offset + text.length;
          this.refreshLayout();
        }
      }
    } else if (block && block.type === 'paragraph') {
      if (block.data.runs.length === 0) {
        block.data.runs.push(createDefaultRun(''));
      }

      let run = block.data.runs[this.caret.run_idx];
      if (!run) {
        run = createDefaultRun('');
        block.data.runs.push(run);
        this.caret.run_idx = block.data.runs.length - 1;
      }

      if ((run.bookmark_name || run.link_url) && this.caret.char_offset >= run.text.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun && !nextRun.bookmark_name && !nextRun.link_url) {
          this.caret.run_idx += 1;
          this.caret.char_offset = 0;
          run = nextRun;
        } else {
          const plainRun = createDefaultRun('');
          block.data.runs.splice(this.caret.run_idx + 1, 0, plainRun);
          this.caret.run_idx += 1;
          this.caret.char_offset = 0;
          run = plainRun;
        }
      }

      const offset = Math.min(this.caret.char_offset, run.text.length);
      run.text = run.text.substring(0, offset) + text + run.text.substring(offset);
      this.caret.char_offset = offset + text.length;

      this.refreshLayout();
    } else if (block && block.type === 'page_break') {
      const curLabel = block.label !== undefined ? block.label : (block.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
      const offset = Math.min(this.caret.char_offset, curLabel.length);
      block.label = curLabel.substring(0, offset) + text + curLabel.substring(offset);
      this.caret.char_offset = offset + text.length;
      this.refreshLayout();
    }

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  private tryDeleteCurlyTagBeforeCaret(
    runs: Run[],
    startRunIdx: number,
    startCharOffset: number
  ): { deleted: boolean; nextRunIdx: number; nextCharOffset: number } {
    if (!usePluginStore.getState().isPluginActive('curly-templates')) {
      return { deleted: false, nextRunIdx: startRunIdx, nextCharOffset: startCharOffset };
    }
    if (!runs || runs.length === 0) {
      return { deleted: false, nextRunIdx: startRunIdx, nextCharOffset: startCharOffset };
    }

    const safeRunIdx = Math.max(0, Math.min(startRunIdx, runs.length - 1));
    const safeOffset = Math.max(0, Math.min(startCharOffset, runs[safeRunIdx]?.text?.length || 0));

    let globalCaret = 0;
    for (let i = 0; i < safeRunIdx; i++) {
      globalCaret += (runs[i].text || '').length;
    }
    globalCaret += safeOffset;
    if (globalCaret === 0) {
      return { deleted: false, nextRunIdx: safeRunIdx, nextCharOffset: safeOffset };
    }

    const fullText = runs.map((r) => r.text || '').join('');
    const tagRe = /\{\{[a-zA-Z_][a-zA-Z0-9_.-]*\}\}/g;
    let match: RegExpExecArray | null;
    let deleteStart = -1;
    let deleteEnd = -1;
    while ((match = tagRe.exec(fullText)) !== null) {
      const mStart = match.index;
      const mEnd = mStart + match[0].length;
      if (mStart < globalCaret && globalCaret <= mEnd) {
        deleteStart = mStart;
        deleteEnd = mEnd;
        break;
      }
    }

    if (deleteStart < 0 || deleteEnd <= deleteStart) {
      return { deleted: false, nextRunIdx: safeRunIdx, nextCharOffset: safeOffset };
    }

    let pos = 0;
    let nextRunIdx = 0;
    let nextCharOffset = 0;
    let caretAssigned = false;

    for (let i = 0; i < runs.length; i++) {
      const txt = runs[i].text || '';
      const rStart = pos;
      const rEnd = pos + txt.length;
      pos = rEnd;

      if (rEnd <= deleteStart) continue;
      if (rStart >= deleteEnd) break;

      const localDelStart = Math.max(0, deleteStart - rStart);
      const localDelEnd = Math.min(txt.length, deleteEnd - rStart);
      runs[i].text = txt.slice(0, localDelStart) + txt.slice(localDelEnd);
      if (!caretAssigned) {
        nextRunIdx = i;
        nextCharOffset = localDelStart;
        caretAssigned = true;
      }
    }

    for (let i = runs.length - 1; i >= 0; i--) {
      if (runs.length > 1 && (!runs[i].text || runs[i].text.length === 0) && i !== nextRunIdx) {
        runs.splice(i, 1);
        if (i < nextRunIdx) {
          nextRunIdx -= 1;
        }
      }
    }

    nextRunIdx = Math.max(0, Math.min(nextRunIdx, runs.length - 1));
    nextCharOffset = Math.max(0, Math.min(nextCharOffset, (runs[nextRunIdx]?.text || '').length));
    return { deleted: true, nextRunIdx, nextCharOffset };
  }

  public deleteBackspace(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.selection) {
      return this.deleteSelection();
    }
    this.pushUndoSnapshot('Backspace');

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const atomicCurly = this.tryDeleteCurlyTagBeforeCaret(
          p.runs,
          this.caret.run_idx,
          this.caret.char_offset
        );
        if (atomicCurly.deleted) {
          this.caret.run_idx = atomicCurly.nextRunIdx;
          this.caret.char_offset = atomicCurly.nextCharOffset;
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages,
          };
        }
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run && this.caret.char_offset > 0) {
          const offset = Math.min(this.caret.char_offset, run.text.length);
          let deleteCount = 1;
          if (offset >= 2) {
            const high = run.text.charCodeAt(offset - 2);
            const low = run.text.charCodeAt(offset - 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              deleteCount = 2;
            }
          }
          run.text = run.text.substring(0, offset - deleteCount) + run.text.substring(offset);
          this.caret.char_offset = offset - deleteCount;
        } else if (this.caret.run_idx > 0) {
          if (run && run.text.length === 0) {
            p.runs.splice(this.caret.run_idx, 1);
          }
          this.caret.run_idx -= 1;
          const prevRun = p.runs[this.caret.run_idx];
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        }
        this.refreshLayout();
      }
    } else if (block && block.type === 'paragraph') {
      const isCurrentEmpty =
        block.data.runs.length === 0 || block.data.runs.every((r) => !r.text || r.text.length === 0);

      if (isCurrentEmpty && this.caret.block_idx > 0) {
        const prevBlock = this.document.body[this.caret.block_idx - 1];
        if (prevBlock && prevBlock.type === 'page_break') {
          this.document.body.splice(this.caret.block_idx - 1, 2);
          const targetIdx = Math.max(0, this.caret.block_idx - 2);
          this.caret.block_idx = targetIdx;
          const targetBlock = this.document.body[targetIdx];
          if (targetBlock && targetBlock.type === 'paragraph') {
            const lastRunIdx = Math.max(0, targetBlock.data.runs.length - 1);
            const lastRun = targetBlock.data.runs[lastRunIdx];
            this.caret.run_idx = lastRunIdx;
            this.caret.char_offset = lastRun ? lastRun.text.length : 0;
          } else {
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
          if (this.document.body.length === 0) {
            this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
            this.caret.block_idx = 0;
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages,
          };
        }
      }

      const atomicCurly = this.tryDeleteCurlyTagBeforeCaret(
        block.data.runs,
        this.caret.run_idx,
        this.caret.char_offset
      );
      if (atomicCurly.deleted) {
        this.caret.run_idx = atomicCurly.nextRunIdx;
        this.caret.char_offset = atomicCurly.nextCharOffset;
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      }

      const run = block.data.runs[this.caret.run_idx];

      // If the current run is a bookmark tag or a link, delete it at once as an atomic unit
      if (run && (run.bookmark_name || run.link_url)) {
        const bmToRemove = run.bookmark_name;
        block.data.runs.splice(this.caret.run_idx, 1);
        if (bmToRemove && this.document.bookmarks) {
          delete this.document.bookmarks[bmToRemove];
        }
        if (block.data.runs.length === 0) {
          block.data.runs.push(createDefaultRun(''));
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.caret.run_idx = Math.max(0, this.caret.run_idx - 1);
          const prevRun = block.data.runs[this.caret.run_idx];
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        }
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      }

      // If at start of current run, check if previous run is a bookmark or link to delete at once
      if (this.caret.char_offset === 0 && this.caret.run_idx > 0) {
        const prevRun = block.data.runs[this.caret.run_idx - 1];
        if (prevRun && (prevRun.bookmark_name || prevRun.link_url)) {
          const bmToRemove = prevRun.bookmark_name;
          block.data.runs.splice(this.caret.run_idx - 1, 1);
          if (bmToRemove && this.document.bookmarks) {
            delete this.document.bookmarks[bmToRemove];
          }
          this.caret.run_idx = Math.max(0, this.caret.run_idx - 1);
          this.caret.char_offset = 0;
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages,
          };
        }
      }

      if (run && this.caret.char_offset > 0) {
        const offset = Math.min(this.caret.char_offset, run.text.length);
        let deleteCount = 1;
        if (offset >= 2) {
          const high = run.text.charCodeAt(offset - 2);
          const low = run.text.charCodeAt(offset - 1);
          if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
            deleteCount = 2;
          }
        }
        run.text = run.text.substring(0, offset - deleteCount) + run.text.substring(offset);
        this.caret.char_offset = offset - deleteCount;
      } else if (this.caret.run_idx > 0) {
        if (run && run.text.length === 0) {
          block.data.runs.splice(this.caret.run_idx, 1);
        }
        this.caret.run_idx -= 1;
        const prevRun = block.data.runs[this.caret.run_idx];
        if (prevRun && prevRun.text.length > 0) {
          let deleteCount = 1;
          const len = prevRun.text.length;
          if (len >= 2) {
            const high = prevRun.text.charCodeAt(len - 2);
            const low = prevRun.text.charCodeAt(len - 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              deleteCount = 2;
            }
          }
          prevRun.text = prevRun.text.slice(0, -deleteCount);
          this.caret.char_offset = prevRun.text.length;
        } else {
          this.caret.char_offset = 0;
        }
      } else if (this.caret.run_idx === 0 && this.caret.char_offset === 0 && block.data.indent_left_twips && block.data.indent_left_twips > 0) {
        // Backspace at beginning of indented paragraph decreases indent by 720 twips (0.5 in)
        block.data.indent_left_twips = Math.max(0, block.data.indent_left_twips - 720);
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      } else if (this.caret.run_idx === 0 && this.caret.char_offset === 0 && block.data.list_type) {
        // Backspace at beginning of bulleted/numbered paragraph outdents level or removes list formatting
        if ((block.data.list_level || 0) > 0) {
          block.data.list_level = (block.data.list_level || 0) - 1;
          block.data.indent_left_twips = Math.max(0, (block.data.list_level + 1) * 360);
        } else {
          block.data.list_type = null;
          block.data.list_level = 0;
          block.data.indent_left_twips = 0;
        }
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      } else if (this.caret.run_idx === 0 && this.caret.char_offset === 0 && block.data.is_code_block && isCurrentEmpty) {
        block.data.is_code_block = false;
        block.data.background_color = null;
        block.data.border = null;
        block.data.border_edges = null;
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      } else if (this.caret.block_idx > 0) {
        const prevBlock = this.document.body[this.caret.block_idx - 1];
        if (prevBlock && prevBlock.type === 'page_break') {
          if (isCurrentEmpty) {
            this.document.body.splice(this.caret.block_idx - 1, 2);
            const targetIdx = Math.max(0, this.caret.block_idx - 2);
            this.caret.block_idx = targetIdx;
            const targetBlock = this.document.body[targetIdx];
            if (targetBlock && targetBlock.type === 'paragraph') {
              const lastRunIdx = Math.max(0, targetBlock.data.runs.length - 1);
              const lastRun = targetBlock.data.runs[lastRunIdx];
              this.caret.run_idx = lastRunIdx;
              this.caret.char_offset = lastRun ? lastRun.text.length : 0;
            } else {
              this.caret.run_idx = 0;
              this.caret.char_offset = 0;
            }
            if (this.document.body.length === 0) {
              this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
              this.caret.block_idx = 0;
              this.caret.run_idx = 0;
              this.caret.char_offset = 0;
            }
          } else {
            const curLabel = prevBlock.label !== undefined ? prevBlock.label : (prevBlock.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
            this.caret.block_idx -= 1;
            this.caret.run_idx = 0;
            this.caret.char_offset = curLabel.length;
            this.refreshLayout();
            return {
              caret: this.getCaretRect(),
              pages: this.pages,
            };
          }
        } else if (prevBlock && prevBlock.type === 'paragraph') {
          const prevLastRunIdx = Math.max(0, prevBlock.data.runs.length - 1);
          const prevLastRun = prevBlock.data.runs[prevLastRunIdx];
          const prevOffset = prevLastRun ? prevLastRun.text.length : 0;

          prevBlock.data.runs.push(...block.data.runs);
          this.document.body.splice(this.caret.block_idx, 1);

          this.caret.block_idx -= 1;
          this.caret.run_idx = prevLastRunIdx;
          this.caret.char_offset = prevOffset;
        }
      }

      this.refreshLayout();
    } else if (block && block.type === 'page_break') {
      const curLabel = block.label !== undefined ? block.label : (block.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
      if (this.caret.char_offset > 0) {
        const offset = Math.min(this.caret.char_offset, curLabel.length);
        block.label = curLabel.substring(0, offset - 1) + curLabel.substring(offset);
        this.caret.char_offset = offset - 1;
      } else if (curLabel.length === 0) {
        this.document.body.splice(this.caret.block_idx, 1);
        const targetIdx = Math.max(0, this.caret.block_idx - 1);
        this.caret.block_idx = targetIdx;
        const targetBlock = this.document.body[targetIdx];
        if (targetBlock && targetBlock.type === 'paragraph') {
          const lastRunIdx = Math.max(0, targetBlock.data.runs.length - 1);
          const lastRun = targetBlock.data.runs[lastRunIdx];
          this.caret.run_idx = lastRunIdx;
          this.caret.char_offset = lastRun ? lastRun.text.length : 0;
        } else {
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
        if (this.document.body.length === 0) {
          this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
          this.caret.block_idx = 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      }
      this.refreshLayout();
      return {
        caret: this.getCaretRect(),
        pages: this.pages,
      };
    }

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public deleteForward(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.selection) {
      return this.deleteSelection();
    }
    this.pushUndoSnapshot();

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run && this.caret.char_offset < run.text.length) {
          const offset = this.caret.char_offset;
          let deleteCount = 1;
          if (offset + 1 < run.text.length) {
            const high = run.text.charCodeAt(offset);
            const low = run.text.charCodeAt(offset + 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              deleteCount = 2;
            }
          }
          run.text = run.text.substring(0, offset) + run.text.substring(offset + deleteCount);
        } else if (this.caret.run_idx + 1 < p.runs.length) {
          const nextRun = p.runs[this.caret.run_idx + 1];
          if (nextRun.text.length > 0) {
            let deleteCount = 1;
            if (nextRun.text.length >= 2) {
              const high = nextRun.text.charCodeAt(0);
              const low = nextRun.text.charCodeAt(1);
              if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
                deleteCount = 2;
              }
            }
            nextRun.text = nextRun.text.substring(deleteCount);
          }
        }
        this.refreshLayout();
      }
    } else if (block && block.type === 'paragraph') {
      const run = block.data.runs[this.caret.run_idx];

      // If current run is a bookmark tag or a link, delete it at once as an atomic unit
      if (run && (run.bookmark_name || run.link_url)) {
        const bmToRemove = run.bookmark_name;
        block.data.runs.splice(this.caret.run_idx, 1);
        if (bmToRemove && this.document.bookmarks) {
          delete this.document.bookmarks[bmToRemove];
        }
        if (block.data.runs.length === 0) {
          block.data.runs.push(createDefaultRun(''));
        }
        this.caret.run_idx = Math.min(this.caret.run_idx, block.data.runs.length - 1);
        this.caret.char_offset = 0;
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      }

      // If at end of current run, check if next run is a bookmark or link to delete at once
      if (run && this.caret.char_offset >= run.text.length && this.caret.run_idx + 1 < block.data.runs.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun && (nextRun.bookmark_name || nextRun.link_url)) {
          const bmToRemove = nextRun.bookmark_name;
          block.data.runs.splice(this.caret.run_idx + 1, 1);
          if (bmToRemove && this.document.bookmarks) {
            delete this.document.bookmarks[bmToRemove];
          }
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages,
          };
        }
      }

      if (run && this.caret.char_offset < run.text.length) {
        const offset = this.caret.char_offset;
        let deleteCount = 1;
        if (offset + 1 < run.text.length) {
          const high = run.text.charCodeAt(offset);
          const low = run.text.charCodeAt(offset + 1);
          if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
            deleteCount = 2;
          }
        }
        run.text = run.text.substring(0, offset) + run.text.substring(offset + deleteCount);
      } else if (this.caret.run_idx + 1 < block.data.runs.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun.text.length > 0) {
          let deleteCount = 1;
          if (nextRun.text.length >= 2) {
            const high = nextRun.text.charCodeAt(0);
            const low = nextRun.text.charCodeAt(1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              deleteCount = 2;
            }
          }
          nextRun.text = nextRun.text.substring(deleteCount);
        }
      } else if (this.caret.block_idx + 1 < this.document.body.length) {
        const nextBlock = this.document.body[this.caret.block_idx + 1];
        if (nextBlock && nextBlock.type === 'page_break') {
          const nextNextBlock = this.document.body[this.caret.block_idx + 2];
          const isNextNextEmpty =
            nextNextBlock &&
            nextNextBlock.type === 'paragraph' &&
            (nextNextBlock.data.runs.length === 0 || nextNextBlock.data.runs.every((r) => !r.text || r.text.length === 0));

          if (isNextNextEmpty) {
            this.document.body.splice(this.caret.block_idx + 1, 2);
          } else {
            this.document.body.splice(this.caret.block_idx + 1, 1);
          }
        } else if (nextBlock && nextBlock.type === 'paragraph') {
          block.data.runs.push(...nextBlock.data.runs);
          this.document.body.splice(this.caret.block_idx + 1, 1);
        }
      }

      this.refreshLayout();
    } else if (block && block.type === 'page_break') {
      const curLabel = block.label !== undefined ? block.label : (block.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
      if (this.caret.char_offset < curLabel.length) {
        block.label = curLabel.substring(0, this.caret.char_offset) + curLabel.substring(this.caret.char_offset + 1);
      } else if (curLabel.length === 0) {
        this.document.body.splice(this.caret.block_idx, 1);
        if (this.caret.block_idx >= this.document.body.length) {
          this.caret.block_idx = Math.max(0, this.document.body.length - 1);
        }
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
        if (this.document.body.length === 0) {
          this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
        }
      }
      this.refreshLayout();
      return {
        caret: this.getCaretRect(),
        pages: this.pages,
      };
    }

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public splitParagraph(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.selection) {
      this.deleteSelection();
    }
    this.pushUndoSnapshot('New Paragraph');

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'page_break') {
      const nextIdx = this.caret.block_idx + 1;
      this.document.body.splice(nextIdx, 0, {
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
      this.caret = { block_idx: nextIdx, run_idx: 0, char_offset: 0 };
      this.refreshLayout();
      return {
        caret: this.getCaretRect(),
        pages: this.pages,
      };
    }
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run) {
          const offset = Math.min(this.caret.char_offset, run.text.length);
          run.text = run.text.substring(0, offset) + ' ' + run.text.substring(offset);
          this.caret.char_offset = offset + 1;
        }
        this.refreshLayout();
      }
      return {
        caret: this.getCaretRect(),
        pages: this.pages,
      };
    }

    if (block && block.type === 'paragraph') {
      // If inside a code block, keep the code block continuous by inserting newline until clicked outside
      if (block.data.is_code_block) {
        const currentRun = block.data.runs[this.caret.run_idx] || block.data.runs[0];
        if (currentRun) {
          const offset = Math.min(this.caret.char_offset, currentRun.text.length);
          currentRun.text = currentRun.text.substring(0, offset) + '\n' + currentRun.text.substring(offset);
          this.caret.char_offset = offset + 1;
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages,
          };
        }
      }

      // If pressing enter on an empty bullet/number list item, outdent or exit the list
      if (block.data.list_type && block.data.runs.every((r) => !r.text || r.text.trim() === '')) {
        if ((block.data.list_level || 0) > 0) {
          block.data.list_level = (block.data.list_level || 0) - 1;
          block.data.indent_left_twips = Math.max(0, (block.data.list_level + 1) * 360);
        } else {
          block.data.list_type = null;
          block.data.list_level = 0;
          block.data.indent_left_twips = 0;
        }
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      }
      const currentRun = block.data.runs[this.caret.run_idx] || createDefaultRun('');
      const offset = Math.min(this.caret.char_offset, currentRun.text.length);

      const leftText = currentRun.text.substring(0, offset);
      const rightText = currentRun.text.substring(offset);

      currentRun.text = leftText;

      const newRun: Run = {
        ...currentRun,
        id: `run-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        text: rightText,
        bookmark_name: undefined,
        link_url: offset >= currentRun.text.length ? undefined : currentRun.link_url,
      };

      const remainingRuns = block.data.runs.splice(this.caret.run_idx + 1);

      const newParagraph: Paragraph = {
        id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        runs: [newRun, ...remainingRuns],
        alignment: block.data.alignment,
        indent_left_twips: block.data.indent_left_twips,
        indent_right_twips: block.data.indent_right_twips,
        first_line_twips: block.data.first_line_twips,
        spacing_before_twips: 0,
        spacing_after_twips: block.data.spacing_after_twips,
        line_spacing_multiplier: block.data.line_spacing_multiplier,
        list_type: block.data.list_type,
        list_level: block.data.list_level,
        list_style: block.data.list_style,
        list_id: block.data.list_id,
        is_code_block: block.data.is_code_block,
        code_language: block.data.code_language,
        background_color: block.data.background_color,
        border: block.data.border,
        border_color: block.data.border_color,
        border_edges: block.data.border_edges,
        border_width_pt: block.data.border_width_pt,
        heading_level: null,
      };

      this.document.body.splice(this.caret.block_idx + 1, 0, {
        type: 'paragraph',
        data: newParagraph,
      });

      this.caret.block_idx += 1;
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;

      this.refreshLayout();
    }

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public moveCaret(direction: 'left' | 'right' | 'up' | 'down' | 'home' | 'end'): CaretRect {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const tbl = block.data;
      let rIdx = this.caret.table_cell?.row_idx ?? 0;
      let cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = tbl.rows[rIdx]?.cells[cIdx];
      const p = cell?.paragraphs[0];
      const run = p?.runs[this.caret.run_idx] || p?.runs[0];
      const runLen = run ? run.text.length : 0;

      if (direction === 'left') {
        if (this.caret.char_offset > 0) {
          this.caret.char_offset -= 1;
        } else if (cIdx > 0) {
          cIdx -= 1;
          const prevCell = tbl.rows[rIdx].cells[cIdx];
          const prevRun = prevCell?.paragraphs[0]?.runs[0];
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        } else if (rIdx > 0) {
          rIdx -= 1;
          cIdx = tbl.rows[rIdx].cells.length - 1;
          const prevCell = tbl.rows[rIdx].cells[cIdx];
          const prevRun = prevCell?.paragraphs[0]?.runs[0];
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.unshift({
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          this.caret.block_idx = 0;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'right') {
        if (this.caret.char_offset < runLen) {
          this.caret.char_offset += 1;
        } else if (cIdx + 1 < (tbl.rows[rIdx]?.cells.length ?? 0)) {
          cIdx += 1;
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else if (rIdx + 1 < tbl.rows.length) {
          rIdx += 1;
          cIdx = 0;
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.push({
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          this.caret.block_idx = this.document.body.length - 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'up') {
        if (rIdx > 0) {
          this.caret.table_cell = { row_idx: rIdx - 1, col_idx: cIdx };
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.unshift({
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          this.caret.block_idx = 0;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'down') {
        if (rIdx + 1 < tbl.rows.length) {
          this.caret.table_cell = { row_idx: rIdx + 1, col_idx: cIdx };
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.push({
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          this.caret.block_idx = this.document.body.length - 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'home') {
        this.caret.char_offset = 0;
      } else if (direction === 'end') {
        this.caret.char_offset = runLen;
      }

      return this.getCaretRect();
    }

    if (block && block.type === 'paragraph') {
      const run = block.data.runs[this.caret.run_idx];
      const runLen = run ? run.text.length : 0;

      if (direction === 'left') {
        if (this.caret.char_offset > 0) {
          let step = 1;
          if (run && this.caret.char_offset >= 2) {
            const high = run.text.charCodeAt(this.caret.char_offset - 2);
            const low = run.text.charCodeAt(this.caret.char_offset - 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              step = 2;
            }
          }
          this.caret.char_offset -= step;
        } else if (this.caret.run_idx > 0) {
          this.caret.run_idx -= 1;
          const prevRun = block.data.runs[this.caret.run_idx];
          if (prevRun) {
            let offset = prevRun.text.length;
            if (offset >= 2) {
              const high = prevRun.text.charCodeAt(offset - 2);
              const low = prevRun.text.charCodeAt(offset - 1);
              if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
                offset -= 2;
              } else {
                offset -= 1;
              }
            } else {
              offset = Math.max(0, offset - 1);
            }
            this.caret.char_offset = offset;
          } else {
            this.caret.char_offset = 0;
          }
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          const prevBlock = this.document.body[this.caret.block_idx];
          if (prevBlock && prevBlock.type === 'paragraph') {
            this.caret.run_idx = Math.max(0, prevBlock.data.runs.length - 1);
            const prevRun = prevBlock.data.runs[this.caret.run_idx];
            this.caret.char_offset = prevRun ? prevRun.text.length : 0;
          } else if (prevBlock && prevBlock.type === 'page_break') {
            const curLabel = prevBlock.label !== undefined ? prevBlock.label : (prevBlock.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
            this.caret.run_idx = 0;
            this.caret.char_offset = curLabel.length;
          } else if (prevBlock && prevBlock.type === 'table') {
            const lastRow = prevBlock.data.rows.length - 1;
            const lastCol = prevBlock.data.rows[lastRow].cells.length - 1;
            this.caret.table_cell = { row_idx: lastRow, col_idx: lastCol };
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
        }
      } else if (direction === 'right') {
        if (this.caret.char_offset < runLen) {
          let step = 1;
          if (run && this.caret.char_offset + 1 < run.text.length) {
            const high = run.text.charCodeAt(this.caret.char_offset);
            const low = run.text.charCodeAt(this.caret.char_offset + 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              step = 2;
            }
          }
          this.caret.char_offset += step;
        } else if (this.caret.run_idx + 1 < block.data.runs.length) {
          this.caret.run_idx += 1;
          this.caret.char_offset = 0;
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          const nextBlock = this.document.body[this.caret.block_idx];
          if (nextBlock && nextBlock.type === 'table') {
            this.caret.table_cell = { row_idx: 0, col_idx: 0 };
          }
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'home') {
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
      } else if (direction === 'end') {
        this.caret.run_idx = Math.max(0, block.data.runs.length - 1);
        const lastRun = block.data.runs[this.caret.run_idx];
        this.caret.char_offset = lastRun ? lastRun.text.length : 0;
      } else if (direction === 'up') {
        const curRect = this.getCaretRect();
        return this.hitTest(curRect.page_index, curRect.x, curRect.y - 18);
      } else if (direction === 'down') {
        const curRect = this.getCaretRect();
        return this.hitTest(curRect.page_index, curRect.x, curRect.y + curRect.height + 8);
      }
    }

    if (block && block.type === 'page_break') {
      const curLabel = block.label !== undefined ? block.label : (block.style === 'solid' ? '— Page Break —' : '··· Page Break ···');
      const labelLen = curLabel.length;

      if (direction === 'left') {
        if (this.caret.char_offset > 0) {
          this.caret.char_offset -= 1;
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          const prevBlock = this.document.body[this.caret.block_idx];
          if (prevBlock && prevBlock.type === 'paragraph') {
            this.caret.run_idx = Math.max(0, prevBlock.data.runs.length - 1);
            const prevRun = prevBlock.data.runs[this.caret.run_idx];
            this.caret.char_offset = prevRun ? prevRun.text.length : 0;
          } else {
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
        }
      } else if (direction === 'right') {
        if (this.caret.char_offset < labelLen) {
          this.caret.char_offset += 1;
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'home') {
        this.caret.char_offset = 0;
      } else if (direction === 'end') {
        this.caret.char_offset = labelLen;
      } else if (direction === 'up') {
        const curRect = this.getCaretRect();
        return this.hitTest(curRect.page_index, curRect.x, curRect.y - 18);
      } else if (direction === 'down') {
        const curRect = this.getCaretRect();
        return this.hitTest(curRect.page_index, curRect.x, curRect.y + curRect.height + 8);
      }
      return this.getCaretRect();
    }
    return this.getCaretRect();
  }

  public insertPageBreak(style: 'dotted' | 'solid' = 'dotted'): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Page Break');
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'page_break',
      style,
      breakPage: false,
    });
    this.document.body.splice(this.caret.block_idx + 2, 0, {
      type: 'paragraph',
      data: createDefaultParagraph(''),
    });

    this.caret.block_idx += 2;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }

  public insertBlankPage(): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Blank Page');
    this.document.body.splice(
      this.caret.block_idx + 1,
      0,
      { type: 'page_break', breakPage: true },
      { type: 'paragraph', data: createDefaultParagraph('') }
    );
    this.caret.block_idx += 2;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }

  public insertColumnBreak(options?: { style?: string; spacing?: string; label?: string }): PageDisplayList[] {
    this.pushUndoSnapshot();
    if (this.document.section.columns < 2) {
      this.document.section.columns = 2;
    }
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'column_break',
    });
    this.document.body.splice(this.caret.block_idx + 2, 0, {
      type: 'paragraph',
      data: createDefaultParagraph(''),
    });
    this.caret.block_idx += 2;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }

  public insertTextBox(style: string = 'simple'): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Text Box');

    let borderColor = '#CBD5E1';
    let bgColor = '#FFFFFF';
    let borderWidth = 1.5;
    let borderEdges = { top: true, bottom: true, left: true, right: true };
    let borderType: any = 'box';
    let placeholderText = 'Type your text here...';
    let fontFamily = 'Calibri';
    let fontSizePt = 11;
    let isItalic = false;
    let textColor = '#1E293B';

    if (style === 'sidebar') {
      borderColor = '#2563EB';
      bgColor = '#F0F7FF';
      borderWidth = 4.5;
      borderEdges = { top: false, bottom: false, left: true, right: false };
      borderType = 'custom';
      placeholderText = 'Type sidebar note or callout here...';
      fontFamily = 'Segoe UI';
      textColor = '#1E3A8A';
    } else if (style === 'quote') {
      borderColor = '#475569';
      bgColor = '#F8FAFC';
      borderWidth = 4;
      borderEdges = { top: false, bottom: false, left: true, right: false };
      borderType = 'custom';
      placeholderText = '“Type quotation here…”';
      fontFamily = 'Georgia';
      fontSizePt = 12.5;
      isItalic = true;
      textColor = '#334155';
    } else if (style === 'warning') {
      borderColor = '#F59E0B';
      bgColor = '#FFFBEB';
      borderWidth = 1.5;
      borderEdges = { top: true, bottom: true, left: true, right: true };
      borderType = 'box';
      placeholderText = 'Type notice or warning content here...';
      fontFamily = 'Segoe UI';
      textColor = '#92400E';
    }

    const runs: Run[] = [
      {
        id: `run-${Date.now()}-1`,
        text: '',
        placeholder: placeholderText,
        font_family: fontFamily,
        font_size_pt: fontSizePt,
        bold: false,
        italic: isItalic,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: textColor,
        highlight: null,
        text_effect: null,
        wordart_preset: null,
      },
    ];

    const boxParagraph: BlockElement = {
      type: 'paragraph',
      data: {
        id: `textbox-${Date.now()}`,
        alignment: 'left',
        indent_left_twips: 0,
        indent_right_twips: 0,
        first_line_twips: 0,
        spacing_before_twips: 160,
        spacing_after_twips: 160,
        line_spacing_multiplier: 1.15,
        border: borderType,
        border_color: borderColor,
        border_width_pt: borderWidth,
        border_edges: borderEdges,
        background_color: bgColor,
        padding_pt: 12,
        is_textbox: true,
        textbox_style: style,
        placeholder: placeholderText,
        runs,
      },
    };

    this.document.body.splice(this.caret.block_idx + 1, 0, boxParagraph, {
      type: 'paragraph',
      data: createDefaultParagraph(''),
    });

    this.caret.block_idx += 1;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }

  public loadHtml(
    html: string,
    title: string = 'Untitled document',
    sectionMeta?: {
      pageSize?: string;
      orientation?: 'portrait' | 'landscape';
      margins?: { top: number; right: number; bottom: number; left: number };
      columns?: number;
    }
  ): PageDisplayList[] {
    this.document = htmlToDocx(html, title);
    if (sectionMeta) {
      if (sectionMeta.pageSize) this.document.section.page_size = sectionMeta.pageSize as any;
      if (sectionMeta.orientation) this.document.section.orientation = sectionMeta.orientation;
      if (sectionMeta.margins) {
        this.document.section.margins = {
          top_twips: Math.round(sectionMeta.margins.top * 1440),
          right_twips: Math.round(sectionMeta.margins.right * 1440),
          bottom_twips: Math.round(sectionMeta.margins.bottom * 1440),
          left_twips: Math.round(sectionMeta.margins.left * 1440),
        };
      }
      if (sectionMeta.columns && sectionMeta.columns > 1) {
        this.document.section.columns = sectionMeta.columns;
      }
    }
    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.selection = null;
    this.refreshLayout();
    return this.pages;
  }

  public insertHtml(html: string): PageDisplayList[] {
    const clean = html.trim();
    if (!clean) return this.pages;

    // If pure text or symbols/emojis without HTML tags, insert inline via insertText
    if (!/<[a-z][\s\S]*>/i.test(clean)) {
      this.insertText(clean);
      return this.pages;
    }

    this.pushUndoSnapshot('Insert HTML');
    const parsed = htmlToDocx(clean, 'Snippet');
    if (!parsed.body || parsed.body.length === 0) {
      return this.pages;
    }

    // If the parsed HTML consists of a single paragraph with runs, insert them inline into current paragraph
    if (parsed.body.length === 1 && parsed.body[0].type === 'paragraph') {
      const incomingRuns = parsed.body[0].data.runs;
      if (incomingRuns && incomingRuns.length > 0) {
        const block = this.document.body[this.caret.block_idx];
        if (block && block.type === 'paragraph') {
          if (block.data.runs.length === 0) {
            block.data.runs.push(createDefaultRun(''));
          }
          const curRun = block.data.runs[this.caret.run_idx] || block.data.runs[0];
          const offset = Math.min(this.caret.char_offset, curRun.text.length);
          const beforeText = curRun.text.substring(0, offset);
          const afterText = curRun.text.substring(offset);

          curRun.text = beforeText;
          const tailRun: Run = {
            ...curRun,
            id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            text: afterText,
          };

          block.data.runs.splice(this.caret.run_idx + 1, 0, ...incomingRuns, tailRun);
          this.caret.run_idx += incomingRuns.length;
          const lastInserted = incomingRuns[incomingRuns.length - 1];
          this.caret.char_offset = lastInserted ? lastInserted.text.length : 0;

          // Remove empty runs except caret
          block.data.runs = block.data.runs.filter((r, idx) => r.text.length > 0 || idx === this.caret.run_idx);
          if (block.data.runs.length === 0) {
            block.data.runs.push(createDefaultRun(''));
          }

          this.refreshLayout();
          return this.pages;
        }
      }
    }

    // Multiple blocks or non-paragraph: insert at block level
    this.document.body.splice(this.caret.block_idx + 1, 0, ...parsed.body);
    this.caret.block_idx += parsed.body.length;
    this.refreshLayout();
    return this.pages;
  }

  public toHtml(): string {
    return docxToHtml(this.document);
  }

  public getCurrentParagraphText(): string {
    if (!this.document || !this.document.body) return '';
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      return (block.data.runs || []).map((r) => r.text || '').join('');
    }
    return '';
  }

  public getFullDocumentText(): string {
    if (!this.document || !this.document.body) return '';
    const parts: string[] = [];
    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const pText = (block.data.runs || []).map((r) => r.text || '').join('');
        if (pText.trim()) parts.push(pText.trim());
      } else if (block.type === 'table') {
        for (const row of block.data.rows || []) {
          const rowCells = (row.cells || []).map((c) =>
            (c.paragraphs || [])
              .map((p) => (p.runs || []).map((r) => r.text || '').join(''))
              .join(' ')
          );
          if (rowCells.some((c) => c.trim())) {
            parts.push(rowCells.join(' | '));
          }
        }
      }
    }
    return parts.join('\n\n');
  }
}
