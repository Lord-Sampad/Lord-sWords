import {
  PageDisplayList,
  CaretRect,
  ActiveFormattingDto,
} from '../../tauriDocxService';
import { Paragraph, Run, DocPosition, BlockElement } from '../docxTypes';
import { ptToPx } from '../docxUnits';
import { createDefaultRun } from '../docxFactory';
import { WORDART_CONFIGS } from '../../../components/canvas/canvasUtils';
import { DocxEditingEngine } from './docxEditingEngine';
import { usePluginStore } from '../../../store/pluginStore';

export class DocxFormattingEngine extends DocxEditingEngine {
  public applyStyleToParagraph(p: Paragraph, styleName: string): void {
    if (!p.runs || p.runs.length === 0) {
      p.runs = [createDefaultRun('')];
    }
    const s = styleName.toLowerCase().trim();
    if (s === 'normal') {
      p.heading_level = null;
      p.alignment = 'left';
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.15;
      p.indent_left_twips = 0;
      p.indent_right_twips = 0;
      p.border = null;
      p.style_name = 'Normal';
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = false;
        r.color = '#000000';
      }
    } else if (s === 'no spacing' || s === 'no_spacing') {
      p.heading_level = null;
      p.alignment = 'left';
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 0;
      p.line_spacing_multiplier = 1.0;
      p.indent_left_twips = 0;
      p.indent_right_twips = 0;
      p.border = null;
      p.style_name = 'No Spacing';
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = false;
        r.color = '#000000';
      }
    } else if (s === 'heading 1' || s === 'heading1' || s === 'h1') {
      p.heading_level = 1;
      p.spacing_before_twips = 240;
      p.spacing_after_twips = 120;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Heading 1';
      for (const r of p.runs) {
        r.font_size_pt = 20;
        r.bold = true;
        r.italic = false;
        r.color = '#185ABD';
      }
    } else if (s === 'heading 2' || s === 'heading2' || s === 'h2') {
      p.heading_level = 2;
      p.spacing_before_twips = 200;
      p.spacing_after_twips = 80;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Heading 2';
      for (const r of p.runs) {
        r.font_size_pt = 15;
        r.bold = true;
        r.italic = false;
        r.color = '#2B579A';
      }
    } else if (s === 'heading 3' || s === 'heading3' || s === 'h3') {
      p.heading_level = 3;
      p.spacing_before_twips = 160;
      p.spacing_after_twips = 60;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Heading 3';
      for (const r of p.runs) {
        r.font_size_pt = 13;
        r.bold = true;
        r.italic = false;
        r.color = '#1F4E79';
      }
    } else if (s === 'title') {
      p.heading_level = 1;
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 200;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Title';
      for (const r of p.runs) {
        r.font_size_pt = 28;
        r.bold = true;
        r.italic = false;
        r.color = '#185ABD';
      }
    } else if (s === 'subtitle') {
      p.heading_level = null;
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Subtitle';
      for (const r of p.runs) {
        r.font_size_pt = 12;
        r.bold = false;
        r.italic = true;
        r.color = '#64748B';
      }
    } else if (s === 'quote') {
      p.heading_level = null;
      p.indent_left_twips = 720;
      p.indent_right_twips = 720;
      p.spacing_before_twips = 160;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.2;
      p.border = 'left';
      p.style_name = 'Quote';
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = true;
        r.color = '#334155';
      }
    } else if (s === 'emphasis') {
      p.style_name = 'Emphasis';
      for (const r of p.runs) {
        r.italic = true;
        r.color = '#185ABD';
      }
    } else if (s === 'strong') {
      p.style_name = 'Strong';
      for (const r of p.runs) {
        r.bold = true;
        r.color = '#0F172A';
      }
    }
  }

  public formatSelection(command: string, value: string = '') {
    if (!this.selection) return;
    const { start, end } = this.selection;
    let newStartPos: DocPosition | null = null;
    let newEndPos: DocPosition | null = null;

    const applyToRun = (run: Run) => {
      switch (command) {
        case 'bold': run.bold = !run.bold; break;
        case 'italic': run.italic = !run.italic; break;
        case 'underline': run.underline = value === 'none' ? false : !run.underline; break;
        case 'strikethrough':
        case 'strikeThrough': run.strikethrough = !run.strikethrough; break;
        case 'subscript':
          run.subscript = !run.subscript;
          if (run.subscript) run.superscript = false;
          break;
        case 'superscript':
          run.superscript = !run.superscript;
          if (run.superscript) run.subscript = false;
          break;
        case 'fontName': if (value) run.font_family = value; break;
        case 'fontSize':
          if (value) {
            const sz = parseFloat(value);
            if (!isNaN(sz) && sz > 0) run.font_size_pt = sz;
          }
          break;
        case 'growFont':
        case 'increaseFontSize': run.font_size_pt = Math.min(144, run.font_size_pt + 2); break;
        case 'shrinkFont':
        case 'decreaseFontSize': run.font_size_pt = Math.max(6, run.font_size_pt - 2); break;
        case 'foreColor': if (value) run.color = value; break;
        case 'hiliteColor': run.highlight = value === 'transparent' ? null : value; break;
        case 'clearFormatting':
          run.font_family = 'Calibri';
          run.font_size_pt = 11;
          run.bold = false;
          run.italic = false;
          run.underline = false;
          run.strikethrough = false;
          run.subscript = false;
          run.superscript = false;
          run.color = '#000000';
          run.highlight = null;
          break;
        case 'textEffect':
          run.text_effect = value === 'none' ? null : (value as any);
          break;
        case 'comment':
          run.comment_id = value;
          run.highlight = '#FEF08A';
          break;
        case 'changeCase':
          if (run.text) {
            if (value === 'uppercase') run.text = run.text.toUpperCase();
            else if (value === 'lowercase') run.text = run.text.toLowerCase();
            else if (value === 'capitalize') run.text = run.text.replace(/\b\w/g, (c) => c.toUpperCase());
            else if (value === 'sentence') run.text = run.text.charAt(0).toUpperCase() + run.text.slice(1).toLowerCase();
            else if (value === 'toggle') run.text = run.text.split('').map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');
          }
          break;
      }
    };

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
              if (!cell) continue;

              for (const p of cell.paragraphs) {
                if (command === 'justifyLeft') p.alignment = 'left';
                else if (command === 'justifyCenter') p.alignment = 'center';
                else if (command === 'justifyRight') p.alignment = 'right';
                else if (command === 'justifyFull') p.alignment = 'justify';
                else if (command === 'lineSpacing' && value) {
                  const mult = parseFloat(value);
                  if (!isNaN(mult)) p.line_spacing_multiplier = mult;
                } else if (command === 'clearFormatting') {
                  p.alignment = 'left';
                }

                if (p.runs.length === 0) {
                  p.runs.push(createDefaultRun(''));
                }
                for (const run of p.runs) {
                  applyToRun(run);
                }
              }
            }
          }
          return;
        }

        const rIdx = start.table_cell?.row_idx ?? 0;
        const cIdx = start.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        if (cell && cell.paragraphs[0]) {
          const p = cell.paragraphs[0];
          for (let rn = start.run_idx; rn <= Math.min(end.run_idx, p.runs.length - 1); rn++) {
            const run = p.runs[rn];
            if (run) applyToRun(run);
          }
        }
        return;
      }
    }

    for (let bIdx = start.block_idx; bIdx <= end.block_idx; bIdx++) {
      const block = this.document.body[bIdx];
      if (!block || block.type !== 'paragraph') continue;
      const p = block.data;

      if (command === 'justifyLeft') p.alignment = 'left';
      else if (command === 'justifyCenter') p.alignment = 'center';
      else if (command === 'justifyRight') p.alignment = 'right';
      else if (command === 'justifyFull') p.alignment = 'justify';
      else if (command === 'insertUnorderedList') {
        if (p.list_type === 'bullet') {
          p.list_type = null;
          p.list_level = 0;
        } else {
          p.list_type = 'bullet';
          p.list_level = p.list_level ?? 0;
          if (!p.indent_left_twips) p.indent_left_twips = (p.list_level + 1) * 360;
        }
      }
      else if (command === 'insertOrderedList') {
        if (p.list_type === 'number') {
          p.list_type = null;
          p.list_level = 0;
        } else {
          p.list_type = 'number';
          p.list_level = p.list_level ?? 0;
          if (!p.indent_left_twips) p.indent_left_twips = (p.list_level + 1) * 360;
        }
      }
      else if (command === 'indent') {
        if (p.list_type) {
          p.list_level = Math.min(8, (p.list_level || 0) + 1);
          p.indent_left_twips = (p.list_level + 1) * 360;
        } else {
          p.indent_left_twips += 720;
        }
      }
      else if (command === 'outdent') {
        if (p.list_type) {
          if ((p.list_level || 0) > 0) {
            p.list_level = (p.list_level || 0) - 1;
            p.indent_left_twips = (p.list_level + 1) * 360;
          } else {
            p.list_type = null;
            p.list_level = 0;
            p.indent_left_twips = 0;
          }
        } else {
          p.indent_left_twips = Math.max(0, p.indent_left_twips - 720);
        }
      }
      else if (command === 'lineSpacing' && value) {
        const mult = parseFloat(value);
        if (!isNaN(mult)) p.line_spacing_multiplier = mult;
      }
      else if (command === 'heading' || command === 'style') {
        this.applyStyleToParagraph(p, value);
      }
      else if (command === 'codeBlock' || command === 'insertCodeBlock' || command === 'toggleCodeBlock') {
        const turnOn = !p.is_code_block;
        p.is_code_block = turnOn;
        if (turnOn) {
          p.code_language = value || p.code_language || 'plaintext';
          p.background_color = '#F8FAFC';
          p.border = 'box';
          p.border_color = '#CBD5E1';
          p.border_width_pt = 1;
          for (const r of p.runs) {
            r.font_family = 'Consolas';
          }
        } else {
          p.code_language = null;
          p.background_color = null;
          p.border = null;
          p.border_color = null;
          for (const r of p.runs) {
            if (r.font_family === 'Consolas') r.font_family = 'Calibri';
          }
        }
      }
      else if (command === 'clearFormatting') {
        p.alignment = 'left';
        p.indent_left_twips = 0;
        p.indent_right_twips = 0;
        p.heading_level = null;
        p.list_type = null;
        p.drop_cap = null;
      }
      else if (command === 'dropCap') {
        this.applyDropCapToParagraph(p, value);
      }

      const isStartBlock = bIdx === start.block_idx;
      const isEndBlock = bIdx === end.block_idx;

      const snappedStart = isStartBlock
        ? this.snapOffsetForCurlyTags(p.runs, start.run_idx, start.char_offset, 'start')
        : { runIdx: 0, charOffset: 0 };
      const snappedEnd = isEndBlock
        ? this.snapOffsetForCurlyTags(p.runs, end.run_idx, end.char_offset, 'end')
        : { runIdx: p.runs.length - 1, charOffset: (p.runs[p.runs.length - 1]?.text || '').length };

      const rStart = snappedStart.runIdx;
      const rEnd = snappedEnd.runIdx;

      const newRuns: Run[] = [];

      for (let rIdx = 0; rIdx < p.runs.length; rIdx++) {
        const run = p.runs[rIdx];

        if (rIdx < rStart || rIdx > rEnd) {
          newRuns.push(run);
          continue;
        }

        const isRunStart = isStartBlock && rIdx === snappedStart.runIdx;
        const isRunEnd = isEndBlock && rIdx === snappedEnd.runIdx;

        const charFrom = isRunStart ? snappedStart.charOffset : 0;
        const charTo = isRunEnd ? snappedEnd.charOffset : run.text.length;

        if (charFrom <= 0 && charTo >= run.text.length) {
          applyToRun(run);
          if (isRunStart && !newStartPos) {
            newStartPos = { block_idx: bIdx, run_idx: newRuns.length, char_offset: 0 };
          }
          newRuns.push(run);
          if (isRunEnd) {
            newEndPos = { block_idx: bIdx, run_idx: newRuns.length - 1, char_offset: run.text.length };
          }
        } else {
          const prefix = run.text.slice(0, charFrom);
          const middle = run.text.slice(charFrom, charTo);
          const suffix = run.text.slice(charTo);

          if (prefix) {
            newRuns.push({ ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: prefix });
          }

          if (middle) {
            const middleRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: middle };
            applyToRun(middleRun);
            if (isRunStart && !newStartPos) {
              newStartPos = { block_idx: bIdx, run_idx: newRuns.length, char_offset: 0 };
            }
            newRuns.push(middleRun);
            if (isRunEnd) {
              newEndPos = { block_idx: bIdx, run_idx: newRuns.length - 1, char_offset: middle.length };
            }
          }

          if (suffix) {
            newRuns.push({ ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: suffix });
          }
        }
      }

      p.runs = newRuns.length > 0 ? newRuns : [createDefaultRun('')];
    }

    if (newStartPos && newEndPos) {
      this.selection = { start: newStartPos, end: newEndPos };
      this.caret = { ...newEndPos };
    }
  }

  private snapOffsetForCurlyTags(
    runs: Run[],
    runIdx: number,
    charOffset: number,
    edge: 'start' | 'end'
  ): { runIdx: number; charOffset: number } {
    if (!usePluginStore.getState().isPluginActive('curly-templates') || runs.length === 0) {
      return { runIdx, charOffset };
    }
    const safeRun = Math.max(0, Math.min(runIdx, runs.length - 1));
    const safeChar = Math.max(0, Math.min(charOffset, (runs[safeRun]?.text || '').length));
    let globalPos = 0;
    for (let i = 0; i < safeRun; i++) {
      globalPos += (runs[i].text || '').length;
    }
    globalPos += safeChar;

    const fullText = runs.map((r) => r.text || '').join('');
    const tagRe = /\{\{[a-zA-Z_][a-zA-Z0-9_.-]*\}\}/g;
    let m: RegExpExecArray | null;
    while ((m = tagRe.exec(fullText)) !== null) {
      const mStart = m.index;
      const mEnd = mStart + m[0].length;
      if (mStart < globalPos && globalPos < mEnd) {
        const targetGlobal = edge === 'start' ? mStart : mEnd;
        let acc = 0;
        for (let i = 0; i < runs.length; i++) {
          const len = (runs[i].text || '').length;
          if (targetGlobal <= acc + len || i === runs.length - 1) {
            return { runIdx: i, charOffset: Math.max(0, Math.min(len, targetGlobal - acc)) };
          }
          acc += len;
        }
      }
    }
    return { runIdx: safeRun, charOffset: safeChar };
  }

  private tryFormatCurlyTagAtCaret(p: Paragraph, applyToRun: (r: Run) => void): boolean {
    if (!usePluginStore.getState().isPluginActive('curly-templates') || !p.runs.length) {
      return false;
    }
    const safeRunIdx = Math.max(0, Math.min(this.caret.run_idx, p.runs.length - 1));
    const safeOffset = Math.max(0, Math.min(this.caret.char_offset, (p.runs[safeRunIdx]?.text || '').length));
    let globalCaret = 0;
    for (let i = 0; i < safeRunIdx; i++) {
      globalCaret += (p.runs[i].text || '').length;
    }
    globalCaret += safeOffset;
    if (globalCaret === 0) return false;

    const fullText = p.runs.map((r) => r.text || '').join('');
    const tagRe = /\{\{[a-zA-Z_][a-zA-Z0-9_.-]*\}\}/g;
    let m: RegExpExecArray | null;
    let tagStart = -1;
    let tagEnd = -1;
    while ((m = tagRe.exec(fullText)) !== null) {
      const mStart = m.index;
      const mEnd = mStart + m[0].length;
      if (mStart < globalCaret && globalCaret <= mEnd) {
        tagStart = mStart;
        tagEnd = mEnd;
        break;
      }
    }
    if (tagStart < 0 || tagEnd <= tagStart) return false;

    const rebuilt: Run[] = [];
    let tagRunTemplate: Run | null = null;
    let pos = 0;
    let tagInserted = false;
    let tagRunNewIdx = 0;

    for (let i = 0; i < p.runs.length; i++) {
      const r = p.runs[i];
      const txt = r.text || '';
      const rStart = pos;
      const rEnd = pos + txt.length;
      pos = rEnd;

      if (rEnd <= tagStart || rStart >= tagEnd) {
        if (txt.length > 0 || p.runs.length === 1) rebuilt.push(r);
        continue;
      }

      if (!tagRunTemplate) tagRunTemplate = r;
      const beforePart = txt.slice(0, Math.max(0, tagStart - rStart));
      const afterPart = txt.slice(Math.min(txt.length, tagEnd - rStart));

      if (beforePart) {
        rebuilt.push({ ...r, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: beforePart });
      }
      if (!tagInserted) {
        const tagRun: Run = {
          ...(tagRunTemplate || r),
          id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: fullText.slice(tagStart, tagEnd),
        };
        applyToRun(tagRun);
        tagRunNewIdx = rebuilt.length;
        rebuilt.push(tagRun);
        tagInserted = true;
      }
      if (afterPart) {
        rebuilt.push({ ...r, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: afterPart });
      }
    }

    if (!tagInserted) return false;
    p.runs = rebuilt.length > 0 ? rebuilt : [createDefaultRun('')];
    this.caret.run_idx = tagRunNewIdx;
    this.caret.char_offset = p.runs[tagRunNewIdx]?.text.length || 0;
    return true;
  }

  public applyFormat(
    command: string,
    value: string = ''
  ): { formatting: ActiveFormattingDto; pages: PageDisplayList[] } {
    const formatLabel = (() => {
      switch (command.toLowerCase()) {
        case 'bold': return 'Bold';
        case 'italic': return 'Italic';
        case 'underline': return 'Underline';
        case 'strikethrough': return 'Strikethrough';
        case 'subscript': return 'Subscript';
        case 'superscript': return 'Superscript';
        case 'fontname': return `Font: ${value || 'Change'}`;
        case 'fontsize': return `Font Size: ${value || 'Change'}pt`;
        case 'forecolor': return 'Font Color';
        case 'hilitecolor': return 'Highlight Color';
        case 'justifyleft': return 'Align Left';
        case 'justifycenter': return 'Align Center';
        case 'justifyright': return 'Align Right';
        case 'justifyfull': return 'Justify';
        case 'insertunorderedlist': return 'Bullets';
        case 'insertorderedlist': return 'Numbering';
        case 'linespacing': return `Line Spacing: ${value || 'Change'}`;
        default: return `Format: ${command}`;
      }
    })();
    this.pushUndoSnapshot(formatLabel);

    if (this.selection) {
      this.formatSelection(command, value);
      this.refreshLayout();
      return {
        formatting: this.getActiveFormatting(),
        pages: this.pages,
      };
    }

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        let run = p.runs[this.caret.run_idx] || p.runs[0];
        if (!run) {
          run = createDefaultRun('');
          p.runs.push(run);
        }

        const applyToRun = (r: Run) => {
          switch (command) {
            case 'bold': r.bold = !r.bold; break;
            case 'italic': r.italic = !r.italic; break;
            case 'underline': r.underline = value === 'none' ? false : !r.underline; break;
            case 'strikethrough':
            case 'strikeThrough': r.strikethrough = !r.strikethrough; break;
            case 'subscript':
              r.subscript = !r.subscript;
              if (r.subscript) r.superscript = false;
              break;
            case 'superscript':
              r.superscript = !r.superscript;
              if (r.superscript) r.subscript = false;
              break;
            case 'fontName': if (value) r.font_family = value; break;
            case 'fontSize':
              if (value) {
                const sz = parseFloat(value);
                if (!isNaN(sz) && sz > 0) r.font_size_pt = sz;
              }
              break;
            case 'growFont':
            case 'increaseFontSize': r.font_size_pt = Math.min(144, r.font_size_pt + 2); break;
            case 'shrinkFont':
            case 'decreaseFontSize': r.font_size_pt = Math.max(6, r.font_size_pt - 2); break;
            case 'foreColor': if (value) r.color = value; break;
            case 'hiliteColor': r.highlight = value === 'transparent' ? null : value; break;
            case 'clearFormatting':
              r.font_family = 'Calibri';
              r.font_size_pt = 11;
              r.bold = false;
              r.italic = false;
              r.underline = false;
              r.strikethrough = false;
              r.subscript = false;
              r.superscript = false;
              r.color = '#000000';
              r.highlight = null;
              break;
          }
        };

        switch (command) {
          case 'justifyLeft': p.alignment = 'left'; break;
          case 'justifyCenter': p.alignment = 'center'; break;
          case 'justifyRight': p.alignment = 'right'; break;
          case 'justifyFull': p.alignment = 'justify'; break;
          case 'clearFormatting':
            p.alignment = 'left';
            if (run) applyToRun(run);
            break;
          default:
            applyToRun(run);
            break;
        }
        this.refreshLayout();
      }
      return {
        formatting: this.getActiveFormatting(),
        pages: this.pages,
      };
    }

    if (block && block.type === 'paragraph') {
      const p = block.data;
      let run = p.runs[this.caret.run_idx] || p.runs[0];

      const applyToRun = (r: Run) => {
        switch (command) {
          case 'bold': r.bold = !r.bold; break;
          case 'italic': r.italic = !r.italic; break;
          case 'underline': r.underline = value === 'none' ? false : !r.underline; break;
          case 'strikethrough':
          case 'strikeThrough': r.strikethrough = !r.strikethrough; break;
          case 'subscript':
            r.subscript = !r.subscript;
            if (r.subscript) r.superscript = false;
            break;
          case 'superscript':
            r.superscript = !r.superscript;
            if (r.superscript) r.subscript = false;
            break;
          case 'fontName': if (value) r.font_family = value; break;
          case 'fontSize':
            if (value) {
              const sz = parseFloat(value);
              if (!isNaN(sz) && sz > 0) r.font_size_pt = sz;
            }
            break;
          case 'growFont':
          case 'increaseFontSize': r.font_size_pt = Math.min(144, r.font_size_pt + 2); break;
          case 'shrinkFont':
          case 'decreaseFontSize': r.font_size_pt = Math.max(6, r.font_size_pt - 2); break;
          case 'foreColor': if (value) r.color = value; break;
          case 'hiliteColor': r.highlight = value === 'transparent' ? null : value; break;
          case 'clearFormatting':
            r.font_family = 'Calibri';
            r.font_size_pt = 11;
            r.bold = false;
            r.italic = false;
            r.underline = false;
            r.strikethrough = false;
            r.subscript = false;
            r.superscript = false;
            r.color = '#000000';
            r.highlight = null;
            break;
        }
      };

      switch (command) {
        case 'justifyLeft': p.alignment = 'left'; break;
        case 'justifyCenter': p.alignment = 'center'; break;
        case 'justifyRight': p.alignment = 'right'; break;
        case 'justifyFull': p.alignment = 'justify'; break;
        case 'insertUnorderedList':
          if (p.list_type === 'bullet') {
            p.list_type = null;
            p.list_level = 0;
          } else {
            p.list_type = 'bullet';
            p.list_level = p.list_level ?? 0;
            if (!p.indent_left_twips) p.indent_left_twips = (p.list_level + 1) * 360;
          }
          break;
        case 'insertOrderedList':
          if (p.list_type === 'number') {
            p.list_type = null;
            p.list_level = 0;
          } else {
            p.list_type = 'number';
            p.list_level = p.list_level ?? 0;
            if (!p.indent_left_twips) p.indent_left_twips = (p.list_level + 1) * 360;
          }
          break;
        case 'indent':
          if (p.list_type) {
            p.list_level = Math.min(8, (p.list_level || 0) + 1);
            p.indent_left_twips = (p.list_level + 1) * 360;
          } else {
            p.indent_left_twips += 720;
          }
          break;
        case 'outdent':
          if (p.list_type) {
            if ((p.list_level || 0) > 0) {
              p.list_level = (p.list_level || 0) - 1;
              p.indent_left_twips = (p.list_level + 1) * 360;
            } else {
              p.list_type = null;
              p.list_level = 0;
              p.indent_left_twips = 0;
            }
          } else {
            p.indent_left_twips = Math.max(0, p.indent_left_twips - 720);
          }
          break;
        case 'lineSpacing':
          if (value) {
            const mult = parseFloat(value);
            if (!isNaN(mult)) p.line_spacing_multiplier = mult;
          }
          break;
        case 'style':
        case 'heading':
          if (value) {
            this.applyStyleToParagraph(p, value);
          }
          break;
        case 'codeBlock':
        case 'insertCodeBlock':
        case 'toggleCodeBlock':
          this.toggleCodeBlock(value);
          break;
        case 'textEffect':
          if (run) {
            run.text_effect = value === 'none' ? null : (value as any);
          }
          break;
        case 'dropCap':
          this.applyDropCapToParagraph(p, value);
          break;
        case 'clearFormatting':
          p.alignment = 'left';
          p.indent_left_twips = 0;
          p.indent_right_twips = 0;
          p.heading_level = null;
          p.list_type = null;
          p.drop_cap = null;
          if (run) applyToRun(run);
          break;
        default:
          if (this.tryFormatCurlyTagAtCaret(p, applyToRun)) {
            break;
          }
          if (run) {
            if (run.text.length === 0) {
              applyToRun(run);
            } else if (this.caret.char_offset >= run.text.length) {
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: '' };
              applyToRun(newRun);
              p.runs.splice(this.caret.run_idx + 1, 0, newRun);
              this.caret.run_idx += 1;
              this.caret.char_offset = 0;
            } else if (this.caret.char_offset === 0) {
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: '' };
              applyToRun(newRun);
              p.runs.splice(this.caret.run_idx, 0, newRun);
              this.caret.char_offset = 0;
            } else {
              const prefix = run.text.slice(0, this.caret.char_offset);
              const suffix = run.text.slice(this.caret.char_offset);
              run.text = prefix;
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: '' };
              applyToRun(newRun);
              const suffixRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: suffix };
              p.runs.splice(this.caret.run_idx + 1, 0, newRun, suffixRun);
              this.caret.run_idx += 1;
              this.caret.char_offset = 0;
            }
          }
          break;
      }

      this.refreshLayout();
    }

    return {
      formatting: this.getActiveFormatting(),
      pages: this.pages,
    };
  }

  public applyStyle(
    styleName: string,
    pushUndo: boolean = true
  ): { caret: CaretRect; pages: PageDisplayList[]; formatting: ActiveFormattingDto } {
    if (pushUndo) {
      this.pushUndoSnapshot();
    }
    const s = styleName.toLowerCase().trim();

    if (this.selection) {
      if (s === 'emphasis' || s === 'strong') {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let bIdx = startB; bIdx <= endB; bIdx++) {
          const block = this.document.body[bIdx];
          if (!block || block.type !== 'paragraph') continue;
          const isStartBlock = bIdx === start.block_idx;
          const isEndBlock = bIdx === end.block_idx;
          const rStart = isStartBlock ? start.run_idx : 0;
          const rEnd = isEndBlock ? end.run_idx : block.data.runs.length - 1;
          for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
            const run = block.data.runs[rIdx];
            if (run) {
              if (s === 'emphasis') { run.italic = true; run.color = '#185ABD'; }
              if (s === 'strong') { run.bold = true; run.color = '#0F172A'; }
            }
          }
        }
      } else {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let bIdx = startB; bIdx <= endB; bIdx++) {
          const block = this.document.body[bIdx];
          if (block && block.type === 'paragraph') {
            this.applyStyleToParagraph(block.data, styleName);
          } else if (block && block.type === 'table') {
            for (const row of block.data.rows) {
              for (const cell of row.cells) {
                for (const p of cell.paragraphs) {
                  this.applyStyleToParagraph(p, styleName);
                }
              }
            }
          }
        }
      }
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === 'paragraph') {
        this.applyStyleToParagraph(block.data, styleName);
      } else if (block && block.type === 'table') {
        const rIdx = this.caret.table_cell?.row_idx ?? 0;
        const cIdx = this.caret.table_cell?.col_idx ?? 0;
        const p = block.data.rows[rIdx]?.cells[cIdx]?.paragraphs[0];
        if (p) {
          this.applyStyleToParagraph(p, styleName);
        }
      }
    }

    this.refreshLayout();
    return {
      caret: this.getCaretRect(),
      pages: this.pages,
      formatting: this.getActiveFormatting(),
    };
  }

  public setTextEffect(effectType: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const eff = effectType === 'none' ? null : (effectType as 'shadow' | 'reflection' | 'glow' | 'outline');

    if (this.selection) {
      const { start, end } = this.selection;
      const startB = Math.min(start.block_idx, end.block_idx);
      const endB = Math.max(start.block_idx, end.block_idx);

      for (let bIdx = startB; bIdx <= endB; bIdx++) {
        const block = this.document.body[bIdx];
        if (!block) continue;
        if (block.type === 'paragraph') {
          const isStartBlock = bIdx === start.block_idx;
          const isEndBlock = bIdx === end.block_idx;
          const rStart = isStartBlock ? start.run_idx : 0;
          const rEnd = isEndBlock ? end.run_idx : block.data.runs.length - 1;

          for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
            const run = block.data.runs[rIdx];
            if (run) run.text_effect = eff;
          }
        } else if (block.type === 'table') {
          for (const row of block.data.rows) {
            for (const cell of row.cells) {
              for (const p of cell.paragraphs) {
                for (const run of p.runs) {
                  run.text_effect = eff;
                }
              }
            }
          }
        }
      }
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === 'paragraph') {
        const run = block.data.runs[this.caret.run_idx] || block.data.runs[0];
        if (run) {
          run.text_effect = eff;
        }
      } else if (block && block.type === 'table') {
        const rIdx = this.caret.table_cell?.row_idx ?? 0;
        const cIdx = this.caret.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        const run = cell?.paragraphs[0]?.runs[this.caret.run_idx] || cell?.paragraphs[0]?.runs[0];
        if (run) {
          run.text_effect = eff;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setParagraphBorder(borderType: string | any): PageDisplayList[] {
    this.pushUndoSnapshot();
    const applyBorderToBlock = (blockData: Paragraph) => {
      if (typeof borderType === 'string') {
        if (borderType === 'none') {
          blockData.border = null;
          blockData.border_edges = null;
        } else if (borderType === 'box') {
          blockData.border = 'box';
          blockData.border_color = blockData.border_color || '#185ABD';
          blockData.border_width_pt = blockData.border_width_pt || 1;
          blockData.border_style = blockData.border_style || 'solid';
          blockData.border_edges = { top: true, bottom: true, left: true, right: true };
        } else if (borderType === 'top' || borderType === 'bottom' || borderType === 'left' || borderType === 'right') {
          blockData.border_color = blockData.border_color || '#185ABD';
          blockData.border_width_pt = blockData.border_width_pt || 1;
          blockData.border_style = blockData.border_style || 'solid';

          // Get existing edges if any, otherwise all false
          const currentEdges = blockData.border_edges
            ? { ...blockData.border_edges }
            : (blockData.border && blockData.border === 'box'
                ? { top: true, bottom: true, left: true, right: true }
                : (blockData.border && blockData.border !== 'none'
                    ? {
                        top: blockData.border === 'top',
                        bottom: blockData.border === 'bottom',
                        left: blockData.border === 'left',
                        right: blockData.border === 'right',
                      }
                    : { top: false, bottom: false, left: false, right: false }));

          const edgeKey = borderType as 'top' | 'bottom' | 'left' | 'right';
          currentEdges[edgeKey] = !currentEdges[edgeKey];

          const hasAny = currentEdges.top || currentEdges.bottom || currentEdges.left || currentEdges.right;
          if (hasAny) {
            blockData.border_edges = currentEdges;
            blockData.border = (currentEdges.top && currentEdges.bottom && currentEdges.left && currentEdges.right) ? 'box' : 'custom';
          } else {
            blockData.border_edges = null;
            blockData.border = null;
          }
        } else {
          blockData.border = borderType as any;
          blockData.border_color = blockData.border_color || '#185ABD';
          blockData.border_width_pt = blockData.border_width_pt || 1;
          blockData.border_style = blockData.border_style || 'solid';
          blockData.border_edges = { top: true, bottom: true, left: true, right: true };
        }
      } else if (borderType && typeof borderType === 'object') {
        blockData.border = borderType.setting === 'none' ? null : (borderType.setting || 'box');
        blockData.border_color = borderType.color || '#185ABD';
        blockData.border_width_pt = borderType.widthPt || 1;
        blockData.border_style = borderType.lineStyle || 'solid';
        blockData.border_edges = borderType.edges || { top: true, bottom: true, left: true, right: true };
      }
    };

    if (this.selection) {
      const { start, end } = this.selection;
      const startB = Math.min(start.block_idx, end.block_idx);
      const endB = Math.max(start.block_idx, end.block_idx);
      for (let b = startB; b <= endB; b++) {
        const blk = this.document.body[b];
        if (blk && blk.type === 'paragraph') {
          applyBorderToBlock(blk.data);
        }
      }
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === 'paragraph') {
        applyBorderToBlock(block.data);
      }
    }
    this.refreshLayout();
    return this.pages;
  }

  public setParagraphShading(color: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      block.data.background_color = color === 'transparent' || color === '#FFFFFF' ? null : color;
      this.refreshLayout();
    }
    return this.pages;
  }

  public setParagraphIndent(
    type: 'left' | 'right' | 'first_line' | 'hanging',
    inches: number
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Paragraph Indent');
    const startB = this.selection ? Math.min(this.selection.start.block_idx, this.selection.end.block_idx) : this.caret.block_idx;
    const endB = this.selection ? Math.max(this.selection.start.block_idx, this.selection.end.block_idx) : this.caret.block_idx;
    let modified = false;

    for (let bIdx = startB; bIdx <= endB; bIdx++) {
      const block = this.document.body[bIdx];
      if (block && block.type === 'paragraph') {
        const twips = Math.round(inches * 1440);
        if (type === 'left') {
          block.data.indent_left_twips = Math.max(0, twips);
        } else if (type === 'right') {
          block.data.indent_right_twips = Math.max(0, twips);
        } else if (type === 'first_line') {
          block.data.first_line_twips = twips;
        } else if (type === 'hanging') {
          block.data.first_line_twips = -Math.abs(twips);
        }
        modified = true;
      }
    }

    if (modified) {
      this.refreshLayout();
    }
    return this.pages;
  }

  public setParagraphSpacing(
    type: 'before' | 'after',
    valPt: number
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Paragraph Spacing');
    const startB = this.selection ? Math.min(this.selection.start.block_idx, this.selection.end.block_idx) : this.caret.block_idx;
    const endB = this.selection ? Math.max(this.selection.start.block_idx, this.selection.end.block_idx) : this.caret.block_idx;
    let modified = false;

    for (let bIdx = startB; bIdx <= endB; bIdx++) {
      const block = this.document.body[bIdx];
      if (block && block.type === 'paragraph') {
        if (type === 'before') {
          block.data.spacing_before_twips = Math.round(valPt * 20);
        } else {
          block.data.spacing_after_twips = Math.round(valPt * 20);
        }
        modified = true;
      }
    }

    if (modified) {
      this.refreshLayout();
    }
    return this.pages;
  }

  public getCurrentParagraphIndent(): {
    leftInches: number;
    rightInches: number;
    firstLineInches: number;
    hangingInches: number;
  } {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const fl = (block.data.first_line_twips || 0) / 1440;
      return {
        leftInches: (block.data.indent_left_twips || 0) / 1440,
        rightInches: (block.data.indent_right_twips || 0) / 1440,
        firstLineInches: fl > 0 ? fl : 0,
        hangingInches: fl < 0 ? Math.abs(fl) : 0,
      };
    }
    return { leftInches: 0, rightInches: 0, firstLineInches: 0, hangingInches: 0 };
  }

  public setParagraphHeadingLevel(level: number | null): PageDisplayList[] {
    this.pushUndoSnapshot('Set Heading Level');
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      if (level === null || level === 0) {
        p.heading_level = null;
        p.style_name = 'Normal';
        for (const r of p.runs) {
          r.font_size_pt = 11;
          r.bold = false;
          r.color = '#000000';
        }
      } else {
        p.heading_level = level;
        p.style_name = `Heading ${level}`;
        for (const r of p.runs) {
          r.bold = true;
          if (level === 1) {
            r.font_size_pt = 20;
            r.color = '#1E3A8A';
          } else if (level === 2) {
            r.font_size_pt = 16;
            r.color = '#2563EB';
          } else if (level === 3) {
            r.font_size_pt = 13;
            r.color = '#3B82F6';
          }
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public previewWordArt(preset: string = 'blue_gradient'): PageDisplayList[] {
    const cfg = WORDART_CONFIGS[preset] || WORDART_CONFIGS.blue_gradient;
    const selected = this.getSelectedText();
    if (this.selection && selected && selected.trim()) {
      this.formatSelection('fontName', cfg.font);
      this.formatSelection('fontSize', String(cfg.size));
      if (cfg.bold) this.formatSelection('bold');
      if (cfg.italic) this.formatSelection('italic');
      this.formatSelection('foreColor', cfg.color);
      this.refreshLayout();
      return this.pages;
    }

    const wordArtBlock: BlockElement = {
      type: 'paragraph',
      data: {
        id: 'docx-preview-wordart-block',
        alignment: 'center',
        indent_left_twips: 0,
        indent_right_twips: 0,
        first_line_twips: 0,
        spacing_before_twips: 200,
        spacing_after_twips: 200,
        line_spacing_multiplier: 1.15,
        runs: [
          {
            id: 'docx-preview-wordart-run',
            text: 'WordArt',
            font_family: cfg.font,
            font_size_pt: cfg.size,
            bold: cfg.bold,
            italic: Boolean(cfg.italic),
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: cfg.color,
            highlight: null,
            text_effect: cfg.effect,
            wordart_preset: preset,
          },
        ],
      },
    };
    this.document.body.splice(this.caret.block_idx + 1, 0, wordArtBlock);
    this.refreshLayout();
    return this.pages;
  }

  public applyWordArt(preset: string = 'blue_gradient'): PageDisplayList[] {
    const cfg = WORDART_CONFIGS[preset] || WORDART_CONFIGS.blue_gradient;
    const selected = this.getSelectedText();
    if (this.selection && selected && selected.trim()) {
      this.pushUndoSnapshot(`WordArt: ${cfg.label}`);
      this.formatSelection('fontName', cfg.font);
      this.formatSelection('fontSize', String(cfg.size));
      if (cfg.bold) this.formatSelection('bold');
      if (cfg.italic) this.formatSelection('italic');
      this.formatSelection('foreColor', cfg.color);
      this.refreshLayout();
      return this.pages;
    }

    this.pushUndoSnapshot(`Insert WordArt: ${cfg.label}`);
    const wordArtBlock: BlockElement = {
      type: 'paragraph',
      data: {
        id: `wa-${Date.now()}`,
        alignment: 'center',
        indent_left_twips: 0,
        indent_right_twips: 0,
        first_line_twips: 0,
        spacing_before_twips: 240,
        spacing_after_twips: 240,
        line_spacing_multiplier: 1.15,
        runs: [
          {
            id: `run-${Date.now()}`,
            text: 'WordArt',
            font_family: cfg.font,
            font_size_pt: cfg.size,
            bold: cfg.bold,
            italic: Boolean(cfg.italic),
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: cfg.color,
            highlight: null,
            text_effect: cfg.effect,
            wordart_preset: preset,
          },
        ],
      },
    };
    this.document.body.splice(this.caret.block_idx + 1, 0, wordArtBlock);
    this.caret.block_idx += 1;
    this.caret.run_idx = 0;
    this.caret.char_offset = 'WordArt'.length;
    this.refreshLayout();
    return this.pages;
  }

  public insertCodeBlock(codeText: string = '// Type or paste code here', language: string = 'javascript'): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Code Block');
    const run = createDefaultRun(codeText || '// Monospace Code Block');
    run.font_family = 'Consolas';
    run.font_size_pt = 10;
    run.color = '#0F172A';
    const p: Paragraph = {
      id: `code-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      runs: [run],
      alignment: 'left',
      indent_left_twips: 360,
      indent_right_twips: 360,
      first_line_twips: 0,
      spacing_before_twips: 140,
      spacing_after_twips: 140,
      line_spacing_multiplier: 1.25,
      background_color: '#F8FAFC',
      border: 'box',
      border_color: '#CBD5E1',
      border_width_pt: 1,
      border_edges: {
        top: true,
        bottom: true,
        left: true,
        right: true,
      },
      is_code_block: true,
      code_language: language,
      style_name: 'Code',
    };

    const insertIdx = this.caret.block_idx + 1;
    this.document.body.splice(insertIdx, 0, { type: 'paragraph', data: p });
    this.ensureTrailingParagraph();
    this.caret.block_idx = insertIdx;
    this.caret.run_idx = 0;
    this.caret.char_offset = run.text.length;
    this.refreshLayout();
    return this.pages;
  }

  public toggleCodeBlock(language: string = 'javascript'): PageDisplayList[] {
    this.pushUndoSnapshot('Toggle Code Block');
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      if (p.is_code_block) {
        p.is_code_block = false;
        p.background_color = null;
        p.border = null;
        p.border_edges = null;
        p.border_color = null;
        p.style_name = 'Normal';
        for (const r of p.runs) {
          r.font_family = 'Calibri';
          r.font_size_pt = 11;
        }
      } else {
        p.is_code_block = true;
        p.code_language = language;
        p.background_color = '#F8FAFC';
        p.border = 'box';
        p.border_color = '#CBD5E1';
        p.border_width_pt = 1;
        p.border_edges = { top: true, bottom: true, left: true, right: true };
        p.style_name = 'Code';
        p.spacing_before_twips = 100;
        p.spacing_after_twips = 100;
        p.line_spacing_multiplier = 1.25;
        for (const r of p.runs) {
          r.font_family = 'Consolas';
          r.font_size_pt = 10;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  // -------------------------------------------------------------
  // Drop Cap Helpers (OpenXML w:framePr Compliant)
  // -------------------------------------------------------------
  public applyDropCapToParagraph(p: Paragraph, value: string = 'drop'): void {
    let mode: 'none' | 'drop' | 'margin' = 'drop';
    let lines = 3;
    let distancePt = 0;
    let font: string | null = null;

    if (value && value.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(value);
        mode = parsed.mode === 'margin' ? 'margin' : parsed.mode === 'none' ? 'none' : 'drop';
        if (typeof parsed.lines === 'number' && !isNaN(parsed.lines)) {
          lines = Math.max(1, Math.min(10, Math.round(parsed.lines)));
        }
        if (typeof parsed.distancePt === 'number' && !isNaN(parsed.distancePt)) {
          distancePt = Math.max(0, Math.min(72, parsed.distancePt));
        }
        if (parsed.font && typeof parsed.font === 'string') {
          font = parsed.font;
        }
      } catch {}
    } else if (value === 'none' || value === 'drop' || value === 'margin') {
      mode = value;
    }

    if (mode === 'none') {
      p.drop_cap = null;
      p.drop_cap_lines = undefined;
      p.drop_cap_distance_pt = undefined;
      p.drop_cap_font = null;
    } else {
      p.drop_cap = mode;
      p.drop_cap_lines = lines;
      p.drop_cap_distance_pt = distancePt;
      p.drop_cap_font = font;
    }
  }

  public getActiveDropCap(): { mode: 'none' | 'drop' | 'margin'; lines: number; distancePt: number; font: string } {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      const defaultFont = p.runs?.[0]?.font_family || 'Calibri';
      return {
        mode: p.drop_cap === 'drop' || p.drop_cap === 'margin' ? p.drop_cap : 'none',
        lines: p.drop_cap_lines || 3,
        distancePt: p.drop_cap_distance_pt || 0,
        font: p.drop_cap_font || defaultFont,
      };
    }
    return { mode: 'none', lines: 3, distancePt: 0, font: 'Calibri' };
  }

  // -------------------------------------------------------------
  // References Tab Engine Support (Table of Contents, Footnotes, Citations, Captions, Index)
  // -------------------------------------------------------------
}
