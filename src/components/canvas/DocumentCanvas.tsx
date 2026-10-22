import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { useDocumentStore, formatPageNumber } from '../../store/documentStore';
import { useSpellCheck } from '../../hooks/useSpellCheck';
import { Sparkles, Plus, EyeOff, Check, X, BookOpen } from 'lucide-react';

export interface DocumentCanvasHandle {
  executeCommand: (command: string, value?: string) => void;
  insertHtml: (html: string) => void;
  insertTable: (rows: number, cols: number) => void;
  insertImage: (src: string) => void;
  getSelectedText: () => string;
  changeCase: (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => void;
  clearFormatting: () => void;
  sortParagraphs: (ascending?: boolean) => void;
  applyStyle: (styleName: string) => void;
  setUnderlineStyle: (style: string, color?: string) => void;
  setParagraphShading: (color: string) => void;
  setParagraphBorder: (borderType: string) => void;
  setTextEffect: (effectType: string) => void;
  copyFormatting: () => void;
  selectCurrentBlock: () => void;
  // Clipboard Operations
  cut: () => void;
  copy: () => void;
  paste: (mode?: 'source' | 'merge' | 'text') => void;
  // Live Preview Operations
  previewFont: (fontFamily: string) => void;
  previewFontSize: (fontSize: string) => void;
  previewStyle: (styleName: string) => void;
  revertPreview: () => void;
}

interface SpellPopoverState {
  isOpen: boolean;
  x: number;
  y: number;
  word: string;
  suggestions: string[];
}

export const DocumentCanvas = forwardRef<DocumentCanvasHandle>((_, ref) => {
  const {
    content,
    setContent,
    metadata,
    isDarkCanvas,
    saveDocumentLocally,
    undo,
    redo,
    setFindReplaceOpen,
    activeFormatting,
    setActiveFormatting,
    showFormattingMarks,
    isFormatPainterActive,
    copiedStyle,
    setFormatPainter,
    isSpellCheckEnabled,
    setSpellErrorCount,
    replaceDocumentWord,
    isReadMode,
    setReadMode,
  } = useDocumentStore();

  const editorRef = useRef<HTMLDivElement>(null);
  const isUpdatingFromStoreRef = useRef(false);
  const lastSavedRangeRef = useRef<Range | null>(null);

  // Live preview state memory
  const previewOriginalStylesRef = useRef<{
    element: HTMLElement;
    fontFamily: string;
    fontSize: string;
    fontWeight: string;
    color: string;
    borderLeft: string;
    paddingLeft: string;
    fontStyle: string;
  } | null>(null);

  // Spellcheck Popover state
  const [spellPopover, setSpellPopover] = useState<SpellPopoverState>({
    isOpen: false,
    x: 0,
    y: 0,
    word: '',
    suggestions: [],
  });
  const spellPopoverRef = useRef<HTMLDivElement>(null);

  // Close fixed dictionary popover if user clicks outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (spellPopoverRef.current && !spellPopoverRef.current.contains(e.target as Node)) {
        setSpellPopover((prev) => ({ ...prev, isOpen: false }));
      }
    };
    if (spellPopover.isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [spellPopover.isOpen]);

  // Listen for Escape key to exit Read Mode
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isReadMode) {
        setReadMode(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isReadMode, setReadMode]);

  // Real-time Spellcheck Hook
  const {
    misspelledWords,
    errorCount,
    getSuggestions,
    addToDictionary,
    ignoreAll,
  } = useSpellCheck(content, { enabled: isSpellCheckEnabled });

  // Sync error count with store for status bar and ribbon proofing badges
  useEffect(() => {
    setSpellErrorCount(errorCount);
  }, [errorCount, setSpellErrorCount]);

  // Sync content from store to DOM when document changes
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== content) {
      isUpdatingFromStoreRef.current = true;
      editorRef.current.innerHTML = content;
      isUpdatingFromStoreRef.current = false;
    }
  }, [content]);

  // Save current DOM selection range
  const saveCurrentSelection = useCallback(() => {
    if (typeof window === 'undefined') return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current) {
      const range = sel.getRangeAt(0);
      if (editorRef.current.contains(range.commonAncestorContainer)) {
        lastSavedRangeRef.current = range.cloneRange();
      }
    }
  }, []);

  // Restore DOM selection range
  const restoreSavedSelection = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (lastSavedRangeRef.current && editorRef.current) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(lastSavedRangeRef.current);
      }
    }
  }, []);

  // Compute active formatting and paragraph alignment from selection
  const updateFormattingFromSelection = useCallback(() => {
    if (typeof document === 'undefined') return;

    saveCurrentSelection();

    const isBold = document.queryCommandState('bold');
    const isItalic = document.queryCommandState('italic');
    const isUnderline = document.queryCommandState('underline');
    const isStrike = document.queryCommandState('strikeThrough');
    const isSub = document.queryCommandState('subscript');
    const isSup = document.queryCommandState('superscript');
    const isUl = document.queryCommandState('insertUnorderedList');
    const isOl = document.queryCommandState('insertOrderedList');

    // Compute true text alignment
    let detectedAlign: 'left' | 'center' | 'right' | 'justify' = 'left';
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && editorRef.current) {
      let node: Node | null = selection.anchorNode;
      let el: HTMLElement | null = node instanceof HTMLElement ? node : node?.parentElement || null;
      while (el && el !== editorRef.current) {
        const computed = window.getComputedStyle(el);
        if (computed.textAlign) {
          if (computed.textAlign === 'center') {
            detectedAlign = 'center';
            break;
          } else if (computed.textAlign === 'right' || computed.textAlign === 'end') {
            detectedAlign = 'right';
            break;
          } else if (computed.textAlign === 'justify') {
            detectedAlign = 'justify';
            break;
          } else if (computed.textAlign === 'left' || computed.textAlign === 'start') {
            detectedAlign = 'left';
            break;
          }
        }
        el = el.parentElement;
      }
    }

    setActiveFormatting({
      bold: isBold,
      italic: isItalic,
      underline: isUnderline,
      strikethrough: isStrike,
      subscript: isSub,
      superscript: isSup,
      isBulletList: isUl,
      isOrderedList: isOl,
      align: detectedAlign,
    });
  }, [saveCurrentSelection, setActiveFormatting]);

  // Modern CSS Custom Highlight API for zero-DOM-mutation wavy red underlines
  useEffect(() => {
    if (typeof window === 'undefined' || !editorRef.current) return;

    // Check if CSS.highlights is supported
    // @ts-ignore
    const hasHighlightApi = typeof CSS !== 'undefined' && 'highlights' in CSS;

    if (!hasHighlightApi) return;

    if (!isSpellCheckEnabled || isReadMode || misspelledWords.length === 0) {
      // @ts-ignore
      CSS.highlights.delete('spellcheck-error');
      return;
    }

    try {
      const ranges: Range[] = [];
      const walker = document.createTreeWalker(editorRef.current, NodeFilter.SHOW_TEXT);
      let textNode: Text | null = walker.nextNode() as Text | null;

      // Map of lowercase misspelled words for fast lookup
      const misspelledSet = new Set(misspelledWords.map((m) => m.word.toLowerCase()));

      while (textNode) {
        const text = textNode.nodeValue || '';
        const wordRegex = /\b[a-zA-Z][a-zA-Z0-9']*[a-zA-Z0-9]?\b/g;
        let match: RegExpExecArray | null;

        while ((match = wordRegex.exec(text)) !== null) {
          const word = match[0].toLowerCase();
          if (misspelledSet.has(word)) {
            const range = document.createRange();
            range.setStart(textNode, match.index);
            range.setEnd(textNode, match.index + match[0].length);
            ranges.push(range);
          }
        }
        textNode = walker.nextNode() as Text | null;
      }

      if (ranges.length > 0) {
        // @ts-ignore
        const highlight = new Highlight(...ranges);
        // @ts-ignore
        CSS.highlights.set('spellcheck-error', highlight);
      } else {
        // @ts-ignore
        CSS.highlights.delete('spellcheck-error');
      }
    } catch (e) {
      console.warn('CSS.highlights error:', e);
    }
  }, [misspelledWords, isSpellCheckEnabled]);

  // Find enclosing block element (P, H1, H2, BLOCKQUOTE, etc.)
  const getEnclosingBlock = (selection: Selection | null): HTMLElement | null => {
    if (!selection || selection.rangeCount === 0 || !editorRef.current) return null;
    let node: Node | null = selection.anchorNode;
    let parent = node instanceof HTMLElement ? node : node?.parentElement || null;

    while (
      parent &&
      parent !== editorRef.current &&
      !['P', 'H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'LI', 'TD', 'TH'].includes(parent.tagName)
    ) {
      parent = parent.parentElement;
    }

    if (parent && parent !== editorRef.current) return parent;
    return null;
  };

  const FONT_SIZE_STEPS = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

  const getCurrentFontSizePt = (): number => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      let node: Node | null = selection.anchorNode;
      let el = node instanceof HTMLElement ? node : node?.parentElement;
      if (el) {
        const comp = window.getComputedStyle(el);
        const px = parseFloat(comp.fontSize);
        if (!isNaN(px) && px > 0) {
          return Math.round(px * 0.75); // 1px ≈ 0.75pt
        }
      }
    }
    const storeSize = activeFormatting.fontSize
      ? parseInt(activeFormatting.fontSize.replace('pt', '').replace('px', ''), 10)
      : 11;
    return isNaN(storeSize) ? 11 : storeSize;
  };

  const applyFontSize = (sizeVal: number | string) => {
    if (!editorRef.current) return;
    restoreSavedSelection();
    editorRef.current.focus();

    const cleanNum =
      typeof sizeVal === 'string'
        ? parseInt(sizeVal.replace('pt', '').replace('px', ''), 10)
        : sizeVal;
    if (isNaN(cleanNum) || cleanNum <= 0) return;
    const ptStr = `${cleanNum}pt`;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (range.collapsed) {
      const block = getEnclosingBlock(selection);
      if (block) {
        block.style.fontSize = ptStr;
      }
    } else {
      document.execCommand('styleWithCSS', false, 'true');
      document.execCommand('fontSize', false, '7');
      const fontTags = editorRef.current.querySelectorAll('font[size="7"]');
      fontTags.forEach((el) => {
        const span = document.createElement('span');
        span.style.fontSize = ptStr;
        span.innerHTML = el.innerHTML;
        el.parentNode?.replaceChild(span, el);
      });
      const spans = editorRef.current.querySelectorAll('span');
      spans.forEach((s) => {
        if (s.style.fontSize === '-webkit-xxx-large' || s.style.fontSize === 'xxx-large') {
          s.style.fontSize = ptStr;
        }
      });
    }

    setActiveFormatting({ fontSize: ptStr });
    setContent(editorRef.current.innerHTML);
    saveCurrentSelection();
  };

  // Expose imperative editing commands to Ribbon and Copilot
  useImperativeHandle(ref, () => ({
    executeCommand: (command: string, value: string = '') => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      editorRef.current.focus();

      if (command === 'formatBlock') {
        document.execCommand('formatBlock', false, `<${value}>`);
      } else if (command === 'fontSize') {
        applyFontSize(value);
      } else if (command === 'increaseFontSize') {
        const current = getCurrentFontSizePt();
        const next = FONT_SIZE_STEPS.find((s) => s > current) ?? current + 2;
        applyFontSize(next);
      } else if (command === 'decreaseFontSize') {
        const current = getCurrentFontSizePt();
        const smaller = FONT_SIZE_STEPS.filter((s) => s < current);
        const prev = smaller.length > 0 ? smaller[smaller.length - 1] : Math.max(8, current - 2);
        applyFontSize(prev);
      } else if (command === 'fontName') {
        document.execCommand('fontName', false, value);
        setActiveFormatting({ fontName: value });
      } else if (command === 'lineSpacing') {
        const selection = window.getSelection();
        const parentBlock = getEnclosingBlock(selection);
        if (parentBlock) {
          parentBlock.style.lineHeight = value;
        }
      } else if (
        command === 'justifyLeft' ||
        command === 'justifyCenter' ||
        command === 'justifyRight' ||
        command === 'justifyFull'
      ) {
        document.execCommand(command, false, '');
        const alignMap: Record<string, 'left' | 'center' | 'right' | 'justify'> = {
          justifyLeft: 'left',
          justifyCenter: 'center',
          justifyRight: 'right',
          justifyFull: 'justify',
        };
        setActiveFormatting({ align: alignMap[command] || 'left' });
      } else {
        document.execCommand(command, false, value);
      }

      const updatedHtml = editorRef.current.innerHTML;
      setContent(updatedHtml);
      updateFormattingFromSelection();
    },

    insertHtml: (html: string) => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      editorRef.current.focus();

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        const frag = document.createDocumentFragment();
        let node: ChildNode | null = null;
        let lastNode: ChildNode | null = null;

        while ((node = tempDiv.firstChild)) {
          lastNode = frag.appendChild(node);
        }
        range.insertNode(frag);

        if (lastNode) {
          range.setStartAfter(lastNode);
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      } else {
        editorRef.current.innerHTML += html;
      }

      setContent(editorRef.current.innerHTML);
      saveCurrentSelection();
    },

    insertTable: (rows: number, cols: number) => {
      let tableHtml = '<table class="w-full border-collapse my-3"><tbody>';
      for (let r = 0; r < rows; r++) {
        tableHtml += '<tr>';
        for (let c = 0; c < cols; c++) {
          if (r === 0) {
            tableHtml += '<th class="border border-slate-300 p-2 bg-slate-100 font-semibold text-left">Header</th>';
          } else {
            tableHtml += '<td class="border border-slate-300 p-2">Cell</td>';
          }
        }
        tableHtml += '</tr>';
      }
      tableHtml += '</tbody></table><p></p>';

      if (!editorRef.current) return;
      restoreSavedSelection();
      editorRef.current.focus();
      document.execCommand('insertHTML', false, tableHtml);
      setContent(editorRef.current.innerHTML);
    },

    insertImage: (src: string) => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      editorRef.current.focus();
      const imgHtml = `<p><img src="${src}" style="max-width: 100%; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" alt="Inserted Graphic" /></p><p></p>`;
      document.execCommand('insertHTML', false, imgHtml);
      setContent(editorRef.current.innerHTML);
    },

    getSelectedText: () => {
      const selection = window.getSelection();
      return selection ? selection.toString() : '';
    },

    changeCase: (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const selectedText = selection.toString();
      if (!selectedText) return;

      let transformed = selectedText;
      switch (type) {
        case 'lowercase':
          transformed = selectedText.toLowerCase();
          break;
        case 'uppercase':
          transformed = selectedText.toUpperCase();
          break;
        case 'capitalize':
          transformed = selectedText.replace(/\b\w/g, (c) => c.toUpperCase());
          break;
        case 'sentence':
          transformed =
            selectedText.charAt(0).toUpperCase() +
            selectedText.slice(1).toLowerCase().replace(/(\.\s+)([a-z])/g, (_, p1, p2) => p1 + p2.toUpperCase());
          break;
        case 'toggle':
          transformed = selectedText
            .split('')
            .map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
            .join('');
          break;
      }

      document.execCommand('insertText', false, transformed);
      setContent(editorRef.current.innerHTML);
    },

    clearFormatting: () => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      editorRef.current.focus();

      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);

      if (range.collapsed) {
        // Enclosing block: reset all styles and convert non-P to standard P
        const block = getEnclosingBlock(selection);
        if (block) {
          block.removeAttribute('style');
          block.className = '';
          if (block.tagName !== 'P') {
            const p = document.createElement('p');
            p.innerHTML = block.innerHTML;
            block.parentNode?.replaceChild(p, block);
          }
          // Remove internal formatting elements from block
          const formatted = block.querySelectorAll('span, b, strong, i, em, u, s, strike, font, mark, a');
          formatted.forEach((el) => {
            const parent = el.parentNode;
            while (el.firstChild) {
              parent?.insertBefore(el.firstChild, el);
            }
            parent?.removeChild(el);
          });
        }
      } else {
        document.execCommand('removeFormat', false);

        // Clean out extracted contents completely
        const fragment = range.extractContents();
        const div = document.createElement('div');
        div.appendChild(fragment);

        // Remove style and presentation attributes
        const styled = div.querySelectorAll('*');
        styled.forEach((el) => {
          el.removeAttribute('style');
          el.removeAttribute('class');
          el.removeAttribute('color');
          el.removeAttribute('size');
          el.removeAttribute('face');
        });

        // Unwrap formatting tags
        const tags = div.querySelectorAll('span, b, strong, i, em, u, s, strike, font, mark');
        tags.forEach((el) => {
          const parent = el.parentNode;
          while (el.firstChild) {
            parent?.insertBefore(el.firstChild, el);
          }
          parent?.removeChild(el);
        });

        const newFrag = document.createDocumentFragment();
        while (div.firstChild) {
          newFrag.appendChild(div.firstChild);
        }
        range.insertNode(newFrag);
      }

      setContent(editorRef.current.innerHTML);
      setActiveFormatting({
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        align: 'left',
        fontName: 'Aptos, Calibri, Arial, sans-serif',
        fontSize: '11pt',
        color: '#000000',
        highlight: 'transparent',
      });
      saveCurrentSelection();
    },

    sortParagraphs: (ascending = true) => {
      if (!editorRef.current) return;
      const paragraphs = Array.from(editorRef.current.querySelectorAll('p'));
      if (paragraphs.length <= 1) return;

      const texts = paragraphs.map((p) => ({ html: p.innerHTML, text: p.innerText }));
      texts.sort((a, b) => {
        const cmp = a.text.localeCompare(b.text);
        return ascending ? cmp : -cmp;
      });

      paragraphs.forEach((p, idx) => {
        p.innerHTML = texts[idx].html;
      });

      setContent(editorRef.current.innerHTML);
    },

    // Apply Style cleanly to ONLY the enclosing block/paragraph
    applyStyle: (styleName: string) => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      editorRef.current.focus();

      const selection = window.getSelection();
      const targetBlock = getEnclosingBlock(selection);

      switch (styleName) {
        case 'Normal':
          if (targetBlock) {
            targetBlock.style.fontSize = '';
            targetBlock.style.fontWeight = '';
            targetBlock.style.color = '';
            targetBlock.style.fontStyle = '';
            targetBlock.style.borderLeft = '';
            targetBlock.style.paddingLeft = '';
          }
          document.execCommand('formatBlock', false, '<p>');
          break;
        case 'No Spacing':
          if (targetBlock) {
            targetBlock.style.marginBottom = '0px';
            targetBlock.style.lineHeight = '1.15';
          }
          document.execCommand('formatBlock', false, '<p>');
          break;
        case 'Heading 1':
          document.execCommand('formatBlock', false, '<h1>');
          break;
        case 'Heading 2':
          document.execCommand('formatBlock', false, '<h2>');
          break;
        case 'Heading 3':
          document.execCommand('formatBlock', false, '<h3>');
          break;
        case 'Title':
          document.execCommand('formatBlock', false, '<h1>');
          if (targetBlock) {
            targetBlock.style.fontSize = '24pt';
            targetBlock.style.fontWeight = '700';
            targetBlock.style.color = '#185ABD';
          }
          break;
        case 'Subtitle':
          document.execCommand('formatBlock', false, '<p>');
          if (targetBlock) {
            targetBlock.style.fontSize = '12pt';
            targetBlock.style.fontStyle = 'italic';
            targetBlock.style.color = '#64748B';
          }
          break;
        case 'Quote':
          document.execCommand('formatBlock', false, '<blockquote>');
          break;
        case 'Emphasis':
          document.execCommand('italic', false);
          document.execCommand('foreColor', false, '#185ABD');
          break;
        case 'Strong':
          document.execCommand('bold', false);
          break;
      }

      setContent(editorRef.current.innerHTML);
      updateFormattingFromSelection();
    },

    setUnderlineStyle: (style: string, color = '') => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const selectedHtml = selection.toString();
      if (!selectedHtml) return;
      const colorStr = color ? ` text-decoration-color: ${color};` : '';
      const html = `<span style="text-decoration: underline; text-decoration-style: ${style};${colorStr}">${selectedHtml}</span>`;
      document.execCommand('insertHTML', false, html);
      setContent(editorRef.current.innerHTML);
    },

    setParagraphShading: (color: string) => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      const parent = getEnclosingBlock(selection);
      if (parent) {
        parent.style.backgroundColor = color === 'transparent' ? '' : color;
        parent.style.padding = color === 'transparent' ? '' : '8px 12px';
        parent.style.borderRadius = color === 'transparent' ? '' : '4px';
        setContent(editorRef.current.innerHTML);
      }
    },

    setParagraphBorder: (borderType: string) => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      const parent = getEnclosingBlock(selection);
      if (parent) {
        parent.style.border = '';
        parent.style.borderTop = '';
        parent.style.borderBottom = '';
        parent.style.borderLeft = '';
        parent.style.borderRight = '';
        parent.style.padding = '';

        if (borderType === 'bottom') {
          parent.style.borderBottom = '2px solid #201F1E';
          parent.style.paddingBottom = '4px';
        } else if (borderType === 'top') {
          parent.style.borderTop = '2px solid #201F1E';
          parent.style.paddingTop = '4px';
        } else if (borderType === 'left') {
          parent.style.borderLeft = '3px solid #185ABD';
          parent.style.paddingLeft = '8px';
        } else if (borderType === 'all') {
          parent.style.border = '1px solid #D2D0CE';
          parent.style.padding = '8px 12px';
          parent.style.borderRadius = '4px';
        }
        setContent(editorRef.current.innerHTML);
      }
    },

    setTextEffect: (effectType: string) => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const selectedText = selection.toString();
      if (!selectedText) return;

      let styleStr = '';
      switch (effectType) {
        case 'shadow':
          styleStr = 'text-shadow: 2px 2px 4px rgba(0,0,0,0.35);';
          break;
        case 'reflection':
          styleStr = 'display: inline-block; -webkit-box-reflect: below 1px linear-gradient(transparent, rgba(0,0,0,0.25));';
          break;
        case 'glow':
          styleStr = 'text-shadow: 0 0 8px #4472C4, 0 0 12px #4472C4; color: #185ABD;';
          break;
        case 'outline':
          styleStr = '-webkit-text-stroke: 1px #185ABD; color: transparent;';
          break;
      }

      document.execCommand('insertHTML', false, `<span style="${styleStr}">${selectedText}</span>`);
      setContent(editorRef.current.innerHTML);
    },

    copyFormatting: () => {
      if (!editorRef.current) return;
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        let node: Node | null = selection.anchorNode;
        let el = node instanceof HTMLElement ? node : node?.parentElement;
        if (el) {
          const computed = window.getComputedStyle(el);
          const styleRecord: Record<string, string> = {
            fontFamily: computed.fontFamily,
            fontSize: computed.fontSize,
            fontWeight: computed.fontWeight,
            fontStyle: computed.fontStyle,
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            textDecoration: computed.textDecoration,
          };
          useDocumentStore.getState().setFormatPainter(true, styleRecord);
        }
      }
    },

    selectCurrentBlock: () => {
      if (!editorRef.current) return;
      const selection = window.getSelection();
      const parent = getEnclosingBlock(selection);
      if (parent) {
        const range = document.createRange();
        range.selectNodeContents(parent);
        selection?.removeAllRanges();
        selection?.addRange(range);
        saveCurrentSelection();
      }
    },

    // ================= CLIPBOARD OPERATIONS =================
    cut: async () => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;

      const range = selection.getRangeAt(0);
      const clonedFrag = range.cloneContents();
      const tempDiv = document.createElement('div');
      tempDiv.appendChild(clonedFrag);
      const htmlText = tempDiv.innerHTML;
      const plainText = selection.toString();

      try {
        if (navigator.clipboard && window.ClipboardItem) {
          const blobHtml = new Blob([htmlText], { type: 'text/html' });
          const blobText = new Blob([plainText], { type: 'text/plain' });
          await navigator.clipboard.write([
            new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText }),
          ]);
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(plainText);
        }
      } catch (err) {
        console.warn('Clipboard write fallback:', err);
      }

      // Delete cut contents
      range.deleteContents();
      setContent(editorRef.current.innerHTML, true);
      updateFormattingFromSelection();
    },

    copy: async () => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;

      const range = selection.getRangeAt(0);
      const clonedFrag = range.cloneContents();
      const tempDiv = document.createElement('div');
      tempDiv.appendChild(clonedFrag);
      const htmlText = tempDiv.innerHTML;
      const plainText = selection.toString();

      try {
        if (navigator.clipboard && window.ClipboardItem) {
          const blobHtml = new Blob([htmlText], { type: 'text/html' });
          const blobText = new Blob([plainText], { type: 'text/plain' });
          await navigator.clipboard.write([
            new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText }),
          ]);
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(plainText);
        }
      } catch (err) {
        console.warn('Clipboard copy error:', err);
      }
    },

    paste: async (mode = 'source') => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      editorRef.current.focus();

      try {
        if (mode === 'text') {
          const text = await navigator.clipboard.readText();
          if (text) {
            document.execCommand('insertText', false, text);
            setContent(editorRef.current.innerHTML, true);
          }
          return;
        }

        // Try reading HTML clipboard if available
        let pastedHtml = '';
        if (navigator.clipboard && navigator.clipboard.read) {
          try {
            const items = await navigator.clipboard.read();
            for (const item of items) {
              if (item.types.includes('text/html')) {
                const blob = await item.getType('text/html');
                pastedHtml = await blob.text();
                break;
              }
            }
          } catch (_) {
            // Permission or format not supported
          }
        }

        if (!pastedHtml) {
          pastedHtml = await navigator.clipboard.readText();
        }

        if (mode === 'merge') {
          // Clean out external background colors and custom font declarations
          pastedHtml = pastedHtml
            .replace(/background-color:[^;]+;/gi, '')
            .replace(/font-family:[^;]+;/gi, '');
        }

        document.execCommand('insertHTML', false, pastedHtml);
        setContent(editorRef.current.innerHTML, true);
      } catch (err) {
        console.warn('Clipboard paste fallback:', err);
      }
    },

    // ================= LIVE PREVIEW OPERATIONS =================
    previewFont: (fontFamily: string) => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      const target = getEnclosingBlock(selection);

      if (target) {
        if (!previewOriginalStylesRef.current) {
          previewOriginalStylesRef.current = {
            element: target,
            fontFamily: target.style.fontFamily,
            fontSize: target.style.fontSize,
            fontWeight: target.style.fontWeight,
            color: target.style.color,
            borderLeft: target.style.borderLeft,
            paddingLeft: target.style.paddingLeft,
            fontStyle: target.style.fontStyle,
          };
        }
        target.style.fontFamily = fontFamily.replace(' (Body)', '');
      }
    },

    previewFontSize: (fontSize: string) => {
      if (!editorRef.current) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      const target = getEnclosingBlock(selection);

      if (target) {
        if (!previewOriginalStylesRef.current) {
          previewOriginalStylesRef.current = {
            element: target,
            fontFamily: target.style.fontFamily,
            fontSize: target.style.fontSize,
            fontWeight: target.style.fontWeight,
            color: target.style.color,
            borderLeft: target.style.borderLeft,
            paddingLeft: target.style.paddingLeft,
            fontStyle: target.style.fontStyle,
          };
        }
        target.style.fontSize = `${fontSize}pt`;
      }
    },

    previewStyle: (_styleName: string) => {
      // Hover style preview disabled per user instructions
    },

    revertPreview: () => {
      if (previewOriginalStylesRef.current) {
        const {
          element,
          fontFamily,
          fontSize,
          fontWeight,
          color,
          borderLeft,
          paddingLeft,
          fontStyle,
        } = previewOriginalStylesRef.current;

        element.style.fontFamily = fontFamily;
        element.style.fontSize = fontSize;
        element.style.fontWeight = fontWeight;
        element.style.color = color;
        element.style.borderLeft = borderLeft;
        element.style.paddingLeft = paddingLeft;
        element.style.fontStyle = fontStyle;

        previewOriginalStylesRef.current = null;
      }
    },
  }));

  // Handle Input Changes in ContentEditable
  const handleInput = () => {
    if (editorRef.current && !isUpdatingFromStoreRef.current) {
      const html = editorRef.current.innerHTML;
      setContent(html, false);
      saveCurrentSelection();
    }
  };

  const handleBlur = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML, true);
    }
  };

  // Check if click was on a misspelled word and open quick correction popover
  const handleEditorClick = (e: React.MouseEvent) => {
    if (isReadMode || !isSpellCheckEnabled || misspelledWords.length === 0) {
      if (spellPopover.isOpen) setSpellPopover((p) => ({ ...p, isOpen: false }));
      return;
    }

    // Get clicked text offset
    const sel = window.getSelection();
    if (sel && sel.anchorNode) {
      const nodeText = sel.anchorNode.nodeValue || '';
      const offset = sel.anchorOffset;

      // Check which word at this position
      const before = nodeText.slice(0, offset);
      const after = nodeText.slice(offset);
      const matchBefore = before.match(/[a-zA-Z0-9']+$/);
      const matchAfter = after.match(/^[a-zA-Z0-9']+/);
      const clickedWord = (matchBefore ? matchBefore[0] : '') + (matchAfter ? matchAfter[0] : '');

      const isMisspelled = misspelledWords.some(
        (m) => m.word.toLowerCase() === clickedWord.toLowerCase()
      );

      if (isMisspelled && clickedWord) {
        setSpellPopover({
          isOpen: true,
          x: 0,
          y: 0,
          word: clickedWord,
          suggestions: getSuggestions(clickedWord),
        });
        return;
      }
    }

    if (spellPopover.isOpen) {
      setSpellPopover((p) => ({ ...p, isOpen: false }));
    }
  };

  // Context menu on misspelled word opens proofing popover
  const handleContextMenu = (e: React.MouseEvent) => {
    if (isReadMode || !isSpellCheckEnabled) return;
    const sel = window.getSelection();
    if (sel && sel.anchorNode) {
      const nodeText = sel.anchorNode.nodeValue || '';
      const offset = sel.anchorOffset;
      const before = nodeText.slice(0, offset);
      const after = nodeText.slice(offset);
      const matchBefore = before.match(/[a-zA-Z0-9']+$/);
      const matchAfter = after.match(/^[a-zA-Z0-9']+/);
      const clickedWord = (matchBefore ? matchBefore[0] : '') + (matchAfter ? matchAfter[0] : '');

      const isMisspelled = misspelledWords.some(
        (m) => m.word.toLowerCase() === clickedWord.toLowerCase()
      );

      if (isMisspelled && clickedWord) {
        e.preventDefault();
        setSpellPopover({
          isOpen: true,
          x: 0,
          y: 0,
          word: clickedWord,
          suggestions: getSuggestions(clickedWord),
        });
      }
    }
  };

  const handleMouseUp = () => {
    updateFormattingFromSelection();
    if (isFormatPainterActive && copiedStyle && editorRef.current) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        const selectedText = selection.toString();
        if (selectedText) {
          let styleStr = '';
          if (copiedStyle.fontFamily) styleStr += `font-family: ${copiedStyle.fontFamily}; `;
          if (copiedStyle.fontSize) styleStr += `font-size: ${copiedStyle.fontSize}; `;
          if (copiedStyle.fontWeight) styleStr += `font-weight: ${copiedStyle.fontWeight}; `;
          if (copiedStyle.fontStyle) styleStr += `font-style: ${copiedStyle.fontStyle}; `;
          if (copiedStyle.color) styleStr += `color: ${copiedStyle.color}; `;
          if (copiedStyle.backgroundColor && copiedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)') {
            styleStr += `background-color: ${copiedStyle.backgroundColor}; `;
          }
          if (copiedStyle.textDecoration) styleStr += `text-decoration: ${copiedStyle.textDecoration}; `;

          const spanHtml = `<span style="${styleStr}">${selectedText}</span>`;
          document.execCommand('insertHTML', false, spanHtml);
          setContent(editorRef.current.innerHTML);
        }
      }
      setFormatPainter(false, null);
    }
  };

  // Keyboard Shortcuts (Ctrl+S, Ctrl+Z, Ctrl+Y, Ctrl+P, Ctrl+F, Ctrl+F1)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'F1' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      useDocumentStore.getState().toggleRibbonCollapsed();
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        saveDocumentLocally();
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        undo();
      } else if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        redo();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        window.print();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFindReplaceOpen(true);
      }
    }
  };

  // Dimensions based on page size and orientation
  const isLandscape = metadata.orientation === 'landscape';
  const pageWidthPx = metadata.pageSize === 'letter' ? (isLandscape ? 1056 : 816) : isLandscape ? 1123 : 794;
  const pageMinHeightPx = metadata.pageSize === 'letter' ? (isLandscape ? 816 : 1056) : isLandscape ? 794 : 1123;

  const scale = metadata.zoom / 100;
  const scaledWidth = pageWidthPx * scale;
  const scaledHeight = pageMinHeightPx * scale;

  return (
    <div
      className={`flex-1 overflow-auto flex justify-center p-8 transition-colors relative ${
        isDarkCanvas ? 'bg-[#201F1E]' : 'bg-[#EAE8E5]'
      } ${isFormatPainterActive ? 'format-painter-active' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && editorRef.current) {
          editorRef.current.focus();
        }
      }}
    >
      {/* Zoom transform spacer */}
      <div
        style={{
          width: `${Math.max(scaledWidth, pageWidthPx * 0.8)}px`,
          minHeight: `${scaledHeight + 120}px`,
          position: 'relative',
        }}
        className="flex justify-center"
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            position: 'absolute',
            top: 0,
          }}
          className="document-page-container transition-transform duration-75 ease-out"
        >
          {/* Authentic White Paper Sheet */}
          <div
            className="document-page bg-white border border-[#D2D0CE] relative text-slate-800"
            style={{
              width: `${pageWidthPx}px`,
              minHeight: `${pageMinHeightPx}px`,
              paddingTop: `${metadata.margins.top}in`,
              paddingBottom: `${metadata.margins.bottom}in`,
              paddingLeft: `${metadata.margins.left}in`,
              paddingRight: `${metadata.margins.right}in`,
            }}
          >
            {/* Header Zone */}
            <div className="absolute top-4 left-8 right-8 flex items-center justify-between text-[11px] text-slate-400 select-none border-b border-transparent hover:border-slate-200 pb-1 no-print">
              <span className="italic">{metadata.title}</span>
              <span className="uppercase text-[9px] tracking-wider text-slate-300">DocuWord Pro Document</span>
            </div>

            {/* Main Content Area (Editable in Print/Web layout, Locked in Read mode) */}
            <div
              ref={editorRef}
              contentEditable={!isReadMode}
              suppressContentEditableWarning
              onInput={handleInput}
              onBlur={handleBlur}
              onClick={handleEditorClick}
              onContextMenu={handleContextMenu}
              onKeyUp={updateFormattingFromSelection}
              onMouseUp={handleMouseUp}
              onKeyDown={handleKeyDown}
              className={`document-editor-content outline-none min-h-[700px] text-slate-800 text-[11pt] leading-relaxed selection:bg-[#B4D5FE] ${
                isReadMode
                  ? 'cursor-default select-text read-mode-view'
                  : 'cursor-text'
              } ${showFormattingMarks && !isReadMode ? 'show-formatting-marks' : ''}`}
              style={{
                fontFamily: 'Aptos, Calibri, Arial, sans-serif',
              }}
            />

            {/* Footer Zone */}
            <div className="absolute bottom-4 left-8 right-8 flex items-center justify-between text-[11px] text-slate-400 select-none border-t border-transparent hover:border-slate-200 pt-1 no-print">
              <span className="text-slate-400">DocuWord Native Suite</span>
              {metadata.pageNumberFormat !== 'none' && (
                <button
                  onClick={() => useDocumentStore.getState().setPageNumberModalOpen(true)}
                  className={`font-mono text-slate-500 hover:text-[#185ABD] hover:bg-slate-100 px-1.5 py-0.5 rounded transition ${
                    metadata.pageNumberPosition === 'left'
                      ? 'order-first'
                      : metadata.pageNumberPosition === 'center'
                      ? 'mx-auto'
                      : 'ml-auto'
                  }`}
                  title="Click to change page numbering format"
                >
                  {formatPageNumber(metadata.pageNumberFormat, 1, 1)}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Word-style Proofing & Dictionary Panel */}
      {spellPopover.isOpen && (
        <div
          ref={spellPopoverRef}
          className="fixed bottom-12 right-8 z-50 bg-white border border-slate-300 rounded-xl shadow-2xl p-3.5 w-72 text-slate-800 text-xs animate-in fade-in slide-in-from-bottom-2 duration-150"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#185ABD]" />
              <span className="font-semibold text-slate-800 text-xs">Proofing & Lexicon</span>
            </div>
            <button
              onClick={() => setSpellPopover((p) => ({ ...p, isOpen: false }))}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded hover:bg-slate-100 transition"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mb-2.5 p-2 bg-rose-50/70 border border-rose-200/80 rounded-md">
            <span className="text-[10px] text-slate-500 font-medium block">Spelling Issue:</span>
            <span className="font-mono font-bold text-rose-700 text-sm underline decoration-wavy decoration-rose-500">
              {spellPopover.word}
            </span>
          </div>

          {/* Suggestions List */}
          <div className="space-y-1 mb-2.5">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
              Suggestions:
            </span>
            {spellPopover.suggestions.length > 0 ? (
              <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5">
                {spellPopover.suggestions.map((sug) => (
                  <button
                    key={sug}
                    onClick={() => {
                      replaceDocumentWord(spellPopover.word, sug, false);
                      setSpellPopover((p) => ({ ...p, isOpen: false }));
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded-md font-semibold text-slate-700 flex items-center justify-between transition group border border-slate-100 shadow-2xs"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                      <span>{sug}</span>
                    </span>
                    <span className="text-[10px] text-slate-400 group-hover:text-blue-600 font-normal">Change</span>
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-slate-400 italic text-[11px] block px-1 py-1">
                No direct suggestions found
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="border-t border-slate-100 pt-1.5 space-y-1">
            <button
              onClick={() => {
                ignoreAll(spellPopover.word);
                setSpellPopover((p) => ({ ...p, isOpen: false }));
              }}
              className="w-full text-left px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px] flex items-center gap-1.5 transition"
            >
              <EyeOff className="w-3 h-3 text-slate-400" />
              <span>Ignore All Occurrences</span>
            </button>
            <button
              onClick={() => {
                addToDictionary(spellPopover.word);
                setSpellPopover((p) => ({ ...p, isOpen: false }));
              }}
              className="w-full text-left px-2 py-1 text-[#185ABD] hover:bg-blue-50 rounded text-[11px] font-medium flex items-center gap-1.5 transition"
            >
              <Plus className="w-3 h-3" />
              <span>Add to Custom Dictionary</span>
            </button>
            <button
              onClick={() => {
                setSpellPopover((p) => ({ ...p, isOpen: false }));
                useDocumentStore.getState().setSpellingDialogOpen(true);
              }}
              className="w-full text-center mt-1 pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 hover:text-[#185ABD] font-medium"
            >
              Open Proofing & Spellcheck Editor...
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

DocumentCanvas.displayName = 'DocumentCanvas';
