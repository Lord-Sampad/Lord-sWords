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
import {
  Sparkles,
  Plus,
  EyeOff,
  BookOpen,
  X,
  ListTree,
  LayoutGrid,
  Trash2,
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  Globe,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import {
  generateSmartArtHtml,
  generateChartHtml,
  computeAutoFontSize,
  DEFAULT_SMARTART_ITEMS,
} from '../../lib/graphicsGenerators';
import { SmartArtItem, SmartArtLayoutType } from '../../types/document';
import {
  OFFICE_THEMES,
  COLOR_PALETTES,
  PARAGRAPH_SPACING_PRESETS,
} from '../../lib/designThemes';


import {
  DocumentCanvasHandle,
  SpellPopoverState,
  applyTableStylingToElement,
  hexToRgb,
  hexToRgba,
  WORDART_STYLES,
  CANONICAL_PAGE_BREAK,
  PAGE_BREAK_REGEX,
  splitContentIntoPages,
} from './canvasUtils';
import { PageHeader } from './PageHeader';
import { PageFooter } from './PageFooter';
import { WebLayoutToolbar } from './WebLayoutToolbar';
import { ImageOverlay } from './overlays/ImageOverlay';
import { SmartArtOverlay } from './overlays/SmartArtOverlay';
import { SpellingPopover } from './SpellingPopover';

export type { DocumentCanvasHandle } from './canvasUtils';
export {
  WORDART_STYLES,
  CANONICAL_PAGE_BREAK,
  PAGE_BREAK_REGEX,
  splitContentIntoPages,
  applyTableStylingToElement,
  hexToRgb,
  hexToRgba,
} from './canvasUtils';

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
    setCurrentPage,
    setTotalPages,
    viewMode,
    setViewMode,
    webViewport,
    setWebViewport,
    isPreviewResultsActive,
    isMergeFieldHighlighted,
    recipients,
    currentRecipientIndex,
  } = useDocumentStore();

  const [pages, setPages] = useState<string[]>(() => splitContentIntoPages(content));
  const pageEditorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const webEditorRef = useRef<HTMLDivElement | null>(null);
  const activePageIndexRef = useRef<number>(0);
  const isUpdatingFromStoreRef = useRef(false);
  const lastSavedRangeRef = useRef<Range | null>(null);
  const activeTableRef = useRef<HTMLTableElement | null>(null);
  const activeSmartArtRef = useRef<HTMLElement | null>(null);
  const activeChartRef = useRef<HTMLElement | null>(null);
  const activeImageRef = useRef<HTMLImageElement | null>(null);
  const rawTemplateHtmlRef = useRef<string | null>(null);

  // Live preview snapshot memory
  const previewSnapshotRef = useRef<{
    pageIndex: number;
    html: string;
    range: Range | null;
  } | null>(null);

  // Debounced history snapshot timer for typing
  const historyDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const webInputDebounceTimerRef = useRef<any>(null);
  const pageInputDebounceTimerRef = useRef<any>(null);

  // Web Layout input sync handler
  const handleWebInput = useCallback(() => {
    if (!webEditorRef.current) return;

    if (webInputDebounceTimerRef.current) {
      clearTimeout(webInputDebounceTimerRef.current);
    }
    webInputDebounceTimerRef.current = setTimeout(() => {
      if (webEditorRef.current) {
        setContent(webEditorRef.current.innerHTML, false);
      }
    }, 150);

    if (historyDebounceTimerRef.current) {
      clearTimeout(historyDebounceTimerRef.current);
    }
    historyDebounceTimerRef.current = setTimeout(() => {
      if (webEditorRef.current) {
        setContent(webEditorRef.current.innerHTML, true);
      }
    }, 750);
  }, [setContent]);

  // Spellcheck Popover state
  const [spellPopover, setSpellPopover] = useState<SpellPopoverState>({
    isOpen: false,
    x: 0,
    y: 0,
    word: '',
    suggestions: [],
  });
  const spellPopoverRef = useRef<HTMLDivElement>(null);

  // Helper to obtain active editor across Print and Web Layout modes
  const getActiveEditor = useCallback((): HTMLDivElement | null => {
    if (viewMode === 'web') {
      return webEditorRef.current || pageEditorRefs.current[0] || null;
    }
    const idx = activePageIndexRef.current;
    if (pageEditorRefs.current[idx]) {
      return pageEditorRefs.current[idx];
    }
    return pageEditorRefs.current[0] || null;
  }, [viewMode]);

  // SmartArt selection overlay and interactive resize state
  const [smartArtOverlay, setSmartArtOverlay] = useState<{
    pageIndex: number;
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  // Recalculates bounding box overlay around active SmartArt object with snug bounds
  const updateSmartArtOverlay = useCallback(() => {
    const target = activeSmartArtRef.current;
    if (!target || !target.isConnected) {
      setSmartArtOverlay(null);
      return;
    }

    if (viewMode === 'web') {
      const webEd = webEditorRef.current;
      if (!webEd || !webEd.contains(target)) {
        setSmartArtOverlay(null);
        return;
      }
      const targetRect = target.getBoundingClientRect();
      const containerRect = webEd.getBoundingClientRect();
      setSmartArtOverlay({
        pageIndex: -1,
        top: targetRect.top - containerRect.top,
        left: targetRect.left - containerRect.left,
        width: targetRect.width,
        height: targetRect.height,
      });
      return;
    }

    const pageIdx = pageEditorRefs.current.findIndex(
      (ed) => ed && ed.contains(target)
    );
    if (pageIdx === -1) {
      setSmartArtOverlay(null);
      return;
    }
    const pageEd = pageEditorRefs.current[pageIdx];
    if (!pageEd) return;
    const pageContainer = pageEd.closest('.document-page') as HTMLElement | null;
    if (!pageContainer) return;

    const targetRect = target.getBoundingClientRect();
    const containerRect = pageContainer.getBoundingClientRect();

    setSmartArtOverlay({
      pageIndex: pageIdx,
      top: targetRect.top - containerRect.top,
      left: targetRect.left - containerRect.left,
      width: targetRect.width,
      height: targetRect.height,
    });
  }, [viewMode]);

  // Automatically adjusts text size when content exceeds shape boundaries
  const adjustSmartArtTextSizes = useCallback((container: HTMLElement) => {
    const shapes = container.querySelectorAll<HTMLElement>('.smartart-shape');
    shapes.forEach((shape) => {
      const textEl = shape.querySelector<HTMLElement>('.smartart-text');
      if (!textEl) return;
      const text = textEl.innerText || textEl.textContent || '';
      const boxW = shape.clientWidth || 120;
      const boxH = shape.clientHeight || 50;

      // Calculate initial auto-size
      let fontSizeStr = computeAutoFontSize(text, boxW, boxH, 13, 7.5);
      textEl.style.fontSize = fontSizeStr;

      // Iterative fine-tuning if text still overflows shape boundaries
      let size = parseFloat(fontSizeStr) || 12;
      while (
        (textEl.scrollHeight > shape.clientHeight - 6 ||
          textEl.scrollWidth > shape.clientWidth - 6 ||
          textEl.scrollHeight > textEl.clientHeight + 1) &&
        size > 7
      ) {
        size -= 0.5;
        textEl.style.fontSize = `${size}px`;
      }
    });
  }, []);

  // Mouse interaction for interactive resize handles on SmartArt
  const handleSmartArtResizeStart = (e: React.MouseEvent, handle: string) => {
    e.preventDefault();
    e.stopPropagation();
    const target = activeSmartArtRef.current;
    if (!target) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = target.offsetWidth;
    const startHeight = target.offsetHeight;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      let newWidth = startWidth;
      let newHeight = startHeight;

      if (handle.includes('e')) newWidth = startWidth + deltaX;
      if (handle.includes('w')) newWidth = startWidth - deltaX;
      if (handle.includes('s')) newHeight = startHeight + deltaY;
      if (handle.includes('n')) newHeight = startHeight - deltaY;

      // Bound limits
      newWidth = Math.max(220, Math.min(740, Math.round(newWidth)));
      newHeight = Math.max(110, Math.min(560, Math.round(newHeight)));

      target.style.width = `${newWidth}px`;
      target.style.height = `${newHeight}px`;
      target.setAttribute('data-width', String(newWidth));
      target.setAttribute('data-height', String(newHeight));

      // Trigger automatic text size adjustment
      adjustSmartArtTextSizes(target);
      updateSmartArtOverlay();
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      syncContentFromPages(true);
      updateSmartArtOverlay();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Image selection overlay and interactive resize state
  const [imageOverlay, setImageOverlay] = useState<{
    pageIndex: number;
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  // Recalculates bounding box overlay around active Image with snug bounds
  const updateImageOverlay = useCallback(() => {
    const target = activeImageRef.current;
    if (!target || !target.isConnected) {
      setImageOverlay(null);
      return;
    }

    if (viewMode === 'web') {
      const webEd = webEditorRef.current;
      if (!webEd || !webEd.contains(target)) {
        setImageOverlay(null);
        return;
      }
      const targetRect = target.getBoundingClientRect();
      const containerRect = webEd.getBoundingClientRect();
      setImageOverlay({
        pageIndex: -1,
        top: targetRect.top - containerRect.top,
        left: targetRect.left - containerRect.left,
        width: targetRect.width,
        height: targetRect.height,
      });
      return;
    }

    const pageIdx = pageEditorRefs.current.findIndex(
      (ed) => ed && ed.contains(target)
    );
    if (pageIdx === -1) {
      setImageOverlay(null);
      return;
    }
    const pageEd = pageEditorRefs.current[pageIdx];
    if (!pageEd) return;
    const pageContainer = pageEd.closest('.document-page') as HTMLElement | null;
    if (!pageContainer) return;

    const targetRect = target.getBoundingClientRect();
    const containerRect = pageContainer.getBoundingClientRect();

    setImageOverlay({
      pageIndex: pageIdx,
      top: targetRect.top - containerRect.top,
      left: targetRect.left - containerRect.left,
      width: targetRect.width,
      height: targetRect.height,
    });
  }, [viewMode]);

  // Drag to move image freely anywhere on the canvas
  const handleImageDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const target = activeImageRef.current;
    if (!target) return;

    target.style.position = 'relative';
    const startX = e.clientX;
    const startY = e.clientY;
    const initialLeft = parseFloat(target.style.left) || 0;
    const initialTop = parseFloat(target.style.top) || 0;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      target.style.left = `${Math.round(initialLeft + deltaX)}px`;
      target.style.top = `${Math.round(initialTop + deltaY)}px`;
      updateImageOverlay();
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      syncContentFromPages(true);
      updateImageOverlay();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Mouse interaction for interactive resize handles on selected Image in ANY direction
  const handleImageResizeStart = (e: React.MouseEvent, handle: string) => {
    e.preventDefault();
    e.stopPropagation();
    const target = activeImageRef.current;
    if (!target) return;

    target.style.position = 'relative';
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = target.offsetWidth || target.clientWidth || 100;
    const startHeight = target.offsetHeight || target.clientHeight || 100;
    const startLeft = parseFloat(target.style.left) || 0;
    const startTop = parseFloat(target.style.top) || 0;
    const aspectRatio = startWidth / (startHeight || 1);
    const isLocked = useDocumentStore.getState().isPictureAspectRatioLocked;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      let newWidth = startWidth;
      let newHeight = startHeight;
      let newLeft = startLeft;
      let newTop = startTop;

      if (isLocked) {
        // Locked Aspect Ratio: maintain proportions across all handles
        switch (handle) {
          case 'se':
            newWidth = Math.max(30, startWidth + deltaX);
            newHeight = Math.round(newWidth / aspectRatio);
            break;
          case 'nw':
            newWidth = Math.max(30, startWidth - deltaX);
            newHeight = Math.round(newWidth / aspectRatio);
            newLeft = startLeft + (startWidth - newWidth);
            newTop = startTop + (startHeight - newHeight);
            break;
          case 'ne':
            newWidth = Math.max(30, startWidth + deltaX);
            newHeight = Math.round(newWidth / aspectRatio);
            newTop = startTop + (startHeight - newHeight);
            break;
          case 'sw':
            newWidth = Math.max(30, startWidth - deltaX);
            newHeight = Math.round(newWidth / aspectRatio);
            newLeft = startLeft + (startWidth - newWidth);
            break;
          case 'n':
            newHeight = Math.max(25, startHeight - deltaY);
            newTop = startTop + (startHeight - newHeight);
            newWidth = Math.round(newHeight * aspectRatio);
            newLeft = startLeft + (startWidth - newWidth) / 2;
            break;
          case 's':
            newHeight = Math.max(25, startHeight + deltaY);
            newWidth = Math.round(newHeight * aspectRatio);
            newLeft = startLeft + (startWidth - newWidth) / 2;
            break;
          case 'w':
            newWidth = Math.max(30, startWidth - deltaX);
            newLeft = startLeft + (startWidth - newWidth);
            newHeight = Math.round(newWidth / aspectRatio);
            newTop = startTop + (startHeight - newHeight) / 2;
            break;
          case 'e':
            newWidth = Math.max(30, startWidth + deltaX);
            newHeight = Math.round(newWidth / aspectRatio);
            newTop = startTop + (startHeight - newHeight) / 2;
            break;
        }
      } else {
        // Unlocked / Free Aspect Ratio
        switch (handle) {
          case 'se':
            newWidth = Math.max(30, startWidth + deltaX);
            newHeight = Math.max(25, startHeight + deltaY);
            break;
          case 'nw':
            newWidth = Math.max(30, startWidth - deltaX);
            newHeight = Math.max(25, startHeight - deltaY);
            newLeft = startLeft + (startWidth - newWidth);
            newTop = startTop + (startHeight - newHeight);
            break;
          case 'ne':
            newWidth = Math.max(30, startWidth + deltaX);
            newHeight = Math.max(25, startHeight - deltaY);
            newTop = startTop + (startHeight - newHeight);
            break;
          case 'sw':
            newWidth = Math.max(30, startWidth - deltaX);
            newHeight = Math.max(25, startHeight + deltaY);
            newLeft = startLeft + (startWidth - newWidth);
            break;
          case 'n':
            newHeight = Math.max(25, startHeight - deltaY);
            newTop = startTop + (startHeight - newHeight);
            break;
          case 's':
            newHeight = Math.max(25, startHeight + deltaY);
            break;
          case 'w':
            newWidth = Math.max(30, startWidth - deltaX);
            newLeft = startLeft + (startWidth - newWidth);
            break;
          case 'e':
            newWidth = Math.max(30, startWidth + deltaX);
            break;
        }

        if (moveEvent.shiftKey && ['nw', 'ne', 'se', 'sw'].includes(handle)) {
          newHeight = Math.round(newWidth / aspectRatio);
          if (handle === 'nw' || handle === 'ne') {
            newTop = startTop + (startHeight - newHeight);
          }
        }
      }

      target.style.width = `${Math.round(newWidth)}px`;
      target.style.height = `${Math.round(newHeight)}px`;
      target.style.left = `${Math.round(newLeft)}px`;
      target.style.top = `${Math.round(newTop)}px`;
      target.style.maxWidth = 'none';

      useDocumentStore.getState().setPictureDimensions({
        width: Math.round(newWidth),
        height: Math.round(newHeight),
      });

      updateImageOverlay();
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      syncContentFromPages(true);
      updateSmartArtOverlay();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Sync pages state when store content updates from outside (e.g. file open, undo, redo)
  // Synchronize multi-page state with content from store
  useEffect(() => {
    if (isUpdatingFromStoreRef.current) return;
    const newPages = splitContentIntoPages(content);
    setPages(newPages);
    setTotalPages(newPages.length);

    const isBlankDoc = content === '<p><br/></p>' || content === '<p><br></p>' || !content.trim();

    newPages.forEach((pageHtml, idx) => {
      const ed = pageEditorRefs.current[idx];
      if (ed) {
        if (isBlankDoc && idx === 0) {
          ed.innerHTML = '<p><br/></p>';
        } else if (ed.innerHTML !== pageHtml && document.activeElement !== ed) {
          ed.innerHTML = pageHtml;
        }
      }
    });

    // Trim any dangling page editor refs
    pageEditorRefs.current = pageEditorRefs.current.slice(0, newPages.length);
    if (isBlankDoc) {
      activePageIndexRef.current = 0;
      setCurrentPage(1);
    }
  }, [content, setCurrentPage, setTotalPages]);

  // Sync content back to store
  const syncContentFromPages = useCallback(
    (saveHistory = false) => {
      if (isPreviewResultsActive) return;
      const pageHtmls = pages.map((p, idx) => {
        const ed = pageEditorRefs.current[idx];
        return ed ? ed.innerHTML : p;
      });
      const joined = pageHtmls.join(CANONICAL_PAGE_BREAK);
      isUpdatingFromStoreRef.current = true;
      setContent(joined, saveHistory);
      isUpdatingFromStoreRef.current = false;
    },
    [pages, setContent, isPreviewResultsActive]
  );

  // Close dictionary popover on outside click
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

  // Escape exits read mode
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isReadMode) {
        setReadMode(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isReadMode, setReadMode]);

  // Spellcheck
  const {
    misspelledWords,
    errorCount,
    getSuggestions,
    addToDictionary,
    ignoreOnce,
    ignoreAll,
  } = useSpellCheck(content, { enabled: isSpellCheckEnabled });

  useEffect(() => {
    setSpellErrorCount(errorCount);
  }, [errorCount, setSpellErrorCount]);

  // Mailings field interpolation helper
  const formatMailMergeContent = useCallback((templateHtml: string, recipient: any): string => {
    if (!recipient) return templateHtml;
    let result = templateHtml;

    if (result.includes('«AddressBlock»') || result.includes('&laquo;AddressBlock&raquo;')) {
      const lines = [
        `${recipient.title ? recipient.title + ' ' : ''}${recipient.firstName || ''} ${recipient.lastName || ''}`.trim(),
        recipient.company,
        recipient.address1,
        `${recipient.city || ''}${recipient.city && recipient.state ? ', ' : ''}${recipient.state || ''} ${recipient.zipCode || ''}`.trim(),
        recipient.country,
      ].filter(Boolean);
      const addrHtml = lines.join('<br/>');
      result = result.replace(/(«AddressBlock»|&laquo;AddressBlock&raquo;)/g, addrHtml || '«AddressBlock»');
    }

    if (result.includes('«GreetingLine»') || result.includes('&laquo;GreetingLine&raquo;')) {
      const greeting = `Dear ${recipient.title ? recipient.title + ' ' : ''}${recipient.firstName || recipient.lastName || 'Sir/Madam'},`;
      result = result.replace(/(«GreetingLine»|&laquo;GreetingLine&raquo;)/g, greeting);
    }

    result = result.replace(/(?:«|&laquo;)([^»&]+)(?:»|&raquo;)/g, (match, fieldName) => {
      const cleanKey = fieldName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const foundKey = Object.keys(recipient).find(
        (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanKey
      );
      if (foundKey && recipient[foundKey] !== undefined && recipient[foundKey] !== '') {
        return String(recipient[foundKey]);
      }
      return match;
    });

    return result;
  }, []);

  // Mailings Preview Results Effect
  useEffect(() => {
    if (isPreviewResultsActive) {
      if (rawTemplateHtmlRef.current === null) {
        rawTemplateHtmlRef.current = content;
      }
      const currentRec = recipients[currentRecipientIndex] || recipients[0];
      const mergedHtml = formatMailMergeContent(rawTemplateHtmlRef.current, currentRec);
      const newPages = splitContentIntoPages(mergedHtml);
      setPages(newPages);
      setTotalPages(newPages.length);
      newPages.forEach((pageHtml, idx) => {
        const ed = pageEditorRefs.current[idx];
        if (ed && ed.innerHTML !== pageHtml) {
          ed.innerHTML = pageHtml;
        }
      });
    } else {
      if (rawTemplateHtmlRef.current !== null) {
        const restored = rawTemplateHtmlRef.current;
        rawTemplateHtmlRef.current = null;
        const newPages = splitContentIntoPages(restored);
        setPages(newPages);
        setTotalPages(newPages.length);
        newPages.forEach((pageHtml, idx) => {
          const ed = pageEditorRefs.current[idx];
          if (ed && ed.innerHTML !== pageHtml) {
            ed.innerHTML = pageHtml;
          }
        });
      }
    }
  }, [isPreviewResultsActive, currentRecipientIndex, recipients, content, formatMailMergeContent, setTotalPages]);

  // Mailings Merge Field Highlighting Effect (CSS Highlight API)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // @ts-ignore
    const hasHighlightApi = typeof CSS !== 'undefined' && 'highlights' in CSS;
    if (!hasHighlightApi) return;

    if (!isMergeFieldHighlighted) {
      // @ts-ignore
      CSS.highlights.delete('docx-merge-field');
      return;
    }

    try {
      const ranges: Range[] = [];
      pageEditorRefs.current.forEach((editor) => {
        if (!editor) return;
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
        let textNode: Text | null = walker.nextNode() as Text | null;

        while (textNode) {
          const text = textNode.nodeValue || '';
          const mergeRegex = /«[^»]+»/g;
          let match: RegExpExecArray | null;
          while ((match = mergeRegex.exec(text)) !== null) {
            const range = document.createRange();
            range.setStart(textNode, match.index);
            range.setEnd(textNode, match.index + match[0].length);
            ranges.push(range);
          }
          textNode = walker.nextNode() as Text | null;
        }
      });

      if (ranges.length > 0) {
        // @ts-ignore
        const highlight = new Highlight(...ranges);
        // @ts-ignore
        CSS.highlights.set('docx-merge-field', highlight);
      } else {
        // @ts-ignore
        CSS.highlights.delete('docx-merge-field');
      }
    } catch (err) {
      console.warn('Merge field highlight error:', err);
    }
  }, [isMergeFieldHighlighted, pages, isPreviewResultsActive, currentRecipientIndex]);


  // Selection preservation
  const saveCurrentSelection = useCallback(() => {
    if (typeof window === 'undefined') return;
    const sel = window.getSelection();
    const ed = getActiveEditor();
    if (sel && sel.rangeCount > 0 && ed) {
      const range = sel.getRangeAt(0);
      if (ed.contains(range.commonAncestorContainer)) {
        lastSavedRangeRef.current = range.cloneRange();
      }
    }
  }, [getActiveEditor]);

  const restoreSavedSelection = useCallback(() => {
    if (typeof window === 'undefined') return;
    const ed = getActiveEditor();
    if (lastSavedRangeRef.current && ed) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(lastSavedRangeRef.current);
      }
    }
  }, [getActiveEditor]);

  // Strict test: is the cursor or selection physically inside a table?
  const isSelectionInsideTable = useCallback((selection: Selection | null): HTMLTableElement | null => {
    if (!selection || selection.rangeCount === 0) return null;
    let node: Node | null = selection.anchorNode;
    while (node) {
      if (node instanceof HTMLTableElement) return node;
      node = node.parentNode;
    }
    return null;
  }, []);

  // Formatting state
  const updateFormattingFromSelection = useCallback(() => {
    if (typeof document === 'undefined') return;
    saveCurrentSelection();
    const ed = getActiveEditor();

    const isBold = document.queryCommandState('bold');
    const isItalic = document.queryCommandState('italic');
    const isUnderline = document.queryCommandState('underline');
    const isStrike = document.queryCommandState('strikeThrough');
    const isSub = document.queryCommandState('subscript');
    const isSup = document.queryCommandState('superscript');
    const isUl = document.queryCommandState('insertUnorderedList');
    const isOl = document.queryCommandState('insertOrderedList');

    let detectedAlign: 'left' | 'center' | 'right' | 'justify' = 'left';
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && ed) {
      let node: Node | null = selection.anchorNode;
      let el: HTMLElement | null = node instanceof HTMLElement ? node : node?.parentElement || null;
      while (el && el !== ed) {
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

    // Contextual Table Tools Detection: strictly show table design ONLY when cursor is inside table
    const tableAtCursor = isSelectionInsideTable(selection);
    const inTable = Boolean(tableAtCursor);
    const store = useDocumentStore.getState();

    if (inTable && tableAtCursor) {
      activeTableRef.current = tableAtCursor;
      if (!store.isTableActive) {
        store.setIsTableActive(true);
        store.setActiveTab('table_design');
      }
      const hRowAttr = tableAtCursor.getAttribute('data-header-row');
      const tRowAttr = tableAtCursor.getAttribute('data-total-row');
      const bRowAttr = tableAtCursor.getAttribute('data-banded-rows');
      const fColAttr = tableAtCursor.getAttribute('data-first-col');
      const lColAttr = tableAtCursor.getAttribute('data-last-col');
      const bColAttr = tableAtCursor.getAttribute('data-banded-cols');
      const themeAttr = tableAtCursor.getAttribute('data-theme-color');

      store.setTableStyleOptions({
        headerRow: hRowAttr !== null ? hRowAttr !== 'false' : true,
        totalRow: tRowAttr === 'true',
        bandedRows: bRowAttr !== null ? bRowAttr !== 'false' : true,
        firstColumn: fColAttr === 'true',
        lastColumn: lColAttr === 'true',
        bandedColumns: bColAttr === 'true',
      });
      if (themeAttr) {
        store.setTableThemeColor(themeAttr);
      }
    } else {
      activeTableRef.current = null;
      if (store.isTableActive) {
        store.setIsTableActive(false);
        if (store.activeTab === 'table_design') {
          store.setActiveTab('home');
        }
      }
    }
  }, [getActiveEditor, isSelectionInsideTable, saveCurrentSelection, setActiveFormatting]);

  // Listen for native selectionchange to instantly reflect formatting and contextual Table Tools
  useEffect(() => {
    let timeoutId: number | undefined;
    const handleSelectionChange = () => {
      // Don't deselect table if the user is clicking or interacting with the ribbon or a modal/dropdown
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.closest('.no-print') ||
          activeEl.closest('[role="dialog"]') ||
          activeEl.closest('button') ||
          activeEl.tagName === 'BUTTON')
      ) {
        return;
      }
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        updateFormattingFromSelection();
      }, 25);
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [updateFormattingFromSelection]);

  // CSS.highlights for spell check across all page sheets
  useEffect(() => {
    if (typeof window === 'undefined') return;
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
      const misspelledSet = new Set(misspelledWords.map((m) => m.word.toLowerCase()));

      pageEditorRefs.current.forEach((editor) => {
        if (!editor) return;
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
        let textNode: Text | null = walker.nextNode() as Text | null;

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
      });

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
  }, [misspelledWords, isSpellCheckEnabled, isReadMode, pages.length]);

  // Enclosing block lookup
  const getEnclosingBlock = (selection: Selection | null): HTMLElement | null => {
    const editor = getActiveEditor();
    if (!selection || selection.rangeCount === 0 || !editor) return null;
    let node: Node | null = selection.anchorNode;
    let parent = node instanceof HTMLElement ? node : node?.parentElement || null;

    while (
      parent &&
      parent !== editor &&
      !['P', 'H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'LI', 'TD', 'TH'].includes(parent.tagName)
    ) {
      parent = parent.parentElement;
    }

    if (parent && parent !== editor) return parent;
    return null;
  };

  const getEnclosingTableCell = (selection: Selection | null): HTMLTableCellElement | null => {
    if (!selection || selection.rangeCount === 0) return null;
    let node: Node | null = selection.anchorNode;
    while (node) {
      if (node instanceof HTMLTableCellElement) return node;
      node = node.parentNode;
    }
    return null;
  };

  // Safe table resolver for ribbon commands
  const getTargetTableForCommand = useCallback((): HTMLTableElement | null => {
    const selection = window.getSelection();
    const tableAtCursor = isSelectionInsideTable(selection);
    if (tableAtCursor) {
      activeTableRef.current = tableAtCursor;
      return tableAtCursor;
    }
    if (lastSavedRangeRef.current) {
      let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
      while (node) {
        if (node instanceof HTMLTableElement && node.isConnected) {
          activeTableRef.current = node;
          return node;
        }
        node = node.parentNode;
      }
    }
    if (activeTableRef.current && activeTableRef.current.isConnected) {
      return activeTableRef.current;
    }
    return null;
  }, [isSelectionInsideTable]);

  const getEnclosingTable = (selection: Selection | null): HTMLTableElement | null => {
    return isSelectionInsideTable(selection);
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
          return Math.round(px * 0.75);
        }
      }
    }
    const storeSize = activeFormatting.fontSize
      ? parseInt(activeFormatting.fontSize.replace('pt', '').replace('px', ''), 10)
      : 11;
    return isNaN(storeSize) ? 11 : storeSize;
  };

  const applyFontSize = (sizeVal: number | string) => {
    const editor = getActiveEditor();
    if (!editor) return;
    restoreSavedSelection();
    editor.focus();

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
      const anchor = selection.anchorNode;
      const directIcon = (anchor instanceof HTMLElement ? anchor : anchor?.parentElement)?.closest(
        '.docx-inline-icon'
      ) as HTMLElement | null;
      if (directIcon) {
        directIcon.style.fontSize = ptStr;
      }
    } else {
      document.execCommand('styleWithCSS', false, 'true');
      document.execCommand('fontSize', false, '7');
      const fontTags = editor.querySelectorAll('font[size="7"]');
      fontTags.forEach((el) => {
        const span = document.createElement('span');
        span.style.fontSize = ptStr;
        span.innerHTML = el.innerHTML;
        el.parentNode?.replaceChild(span, el);
      });
      const spans = editor.querySelectorAll('span');
      spans.forEach((s) => {
        if (s.style.fontSize === '-webkit-xxx-large' || s.style.fontSize === 'xxx-large') {
          s.style.fontSize = ptStr;
        }
      });
      editor.querySelectorAll('.docx-inline-icon').forEach((icon) => {
        if (selection.containsNode(icon, true)) {
          (icon as HTMLElement).style.fontSize = ptStr;
        }
      });
    }

    setActiveFormatting({ fontSize: ptStr });
    syncContentFromPages(false);
    saveCurrentSelection();
  };

  // Dimensions based on page size and orientation
  const isLandscape = metadata.orientation === 'landscape';
  const getPageDimensions = () => {
    switch (metadata.pageSize) {
      case 'letter':
        return { w: 816, h: 1056 }; // 8.5 x 11 in @ 96dpi
      case 'legal':
        return { w: 816, h: 1344 }; // 8.5 x 14 in @ 96dpi
      case 'executive':
        return { w: 696, h: 1008 }; // 7.25 x 10.5 in
      case 'a5':
        return { w: 559, h: 794 }; // 148 x 210 mm
      case 'a3':
        return { w: 1123, h: 1587 }; // 297 x 420 mm
      case 'b5':
        return { w: 688, h: 971 }; // 182 x 257 mm
      case 'a4':
      default:
        return { w: 794, h: 1123 }; // 210 x 297 mm
    }
  };
  const dims = getPageDimensions();
  const pageWidthPx = isLandscape ? dims.h : dims.w;
  const pageMinHeightPx = isLandscape ? dims.w : dims.h;
  const scale = metadata.zoom / 100;
  const scaledWidth = pageWidthPx * scale;
  const scaledHeight = pageMinHeightPx * scale;

  // Auto-pagination on overflow: only splits when content genuinely exceeds editor bounds
  const checkAndPaginateOverflow = (pageIndex: number) => {
    const editor = pageEditorRefs.current[pageIndex];
    if (!editor || isUpdatingFromStoreRef.current) return;

    // Genuine overflow check: scrollHeight must substantially exceed clientHeight
    const overflowDiff = editor.scrollHeight - editor.clientHeight;
    if (overflowDiff <= 16 || editor.children.length <= 1) {
      return;
    }

    const editorRect = editor.getBoundingClientRect();
    const children = Array.from(editor.children) as HTMLElement[];
    const overflowing: HTMLElement[] = [];

    for (let i = children.length - 1; i >= 1; i--) {
      const child = children[i];
      const childRect = child.getBoundingClientRect();
      // Truly beyond the bottom visual bound of the editor container
      if (childRect.bottom > editorRect.bottom + 4) {
        overflowing.unshift(child);
      } else {
        break;
      }
    }

    if (overflowing.length === 0) return;
        const frag = document.createDocumentFragment();
        overflowing.forEach((c) => frag.appendChild(c));
        const tempDiv = document.createElement('div');
        tempDiv.appendChild(frag);
        const movedHtml = tempDiv.innerHTML;

        setPages((prev) => {
          const next = [...prev];
          next[pageIndex] = editor.innerHTML;
          if (pageIndex + 1 < next.length) {
            next[pageIndex + 1] = movedHtml + (next[pageIndex + 1] || '');
          } else {
            next.push(movedHtml);
          }
          return next;
        });

        setTotalPages(pages.length + 1);

    setTimeout(() => {
      const nextEd = pageEditorRefs.current[pageIndex + 1];
      if (nextEd) {
        nextEd.focus();
        const range = document.createRange();
        range.selectNodeContents(nextEd);
        range.collapse(true);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      syncContentFromPages(false);
    }, 30);
  };

  // Expose imperative editing commands to Ribbon and Copilot
  useImperativeHandle(ref, () => ({
    executeCommand: (command: string, value: string = '') => {
      previewSnapshotRef.current = null;
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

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
      } else if (command === 'insertText') {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && editor.contains(selection.anchorNode)) {
          const range = selection.getRangeAt(0);
          range.deleteContents();
          const textNode = document.createTextNode(value);
          range.insertNode(textNode);
          range.setStartAfter(textNode);
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
        } else {
          editor.appendChild(document.createTextNode(value));
        }
      } else {
        document.execCommand(command, false, value);
      }

      syncContentFromPages(false);
      updateFormattingFromSelection();
    },

    insertHtml: (html: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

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
        editor.innerHTML += html;
      }

      syncContentFromPages(true);
      saveCurrentSelection();
    },

    insertTable: (rows: number, cols: number, stylePreset = 'plain_grid') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      const store = useDocumentStore.getState();
      const table = document.createElement('table');
      const tbody = document.createElement('tbody');

      for (let r = 0; r < rows; r++) {
        const tr = document.createElement('tr');
        for (let c = 0; c < cols; c++) {
          const td = document.createElement('td');
          td.innerHTML = '<br/>';
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);

      applyTableStylingToElement(
        table,
        stylePreset,
        store.tableStyleOptions,
        store.tableThemeColor
      );

      activeTableRef.current = table;

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(table);
        const p = document.createElement('p');
        p.innerHTML = '<br/>';
        table.parentNode?.insertBefore(p, table.nextSibling);

        const newRange = document.createRange();
        const firstCell = table.querySelector('td');
        if (firstCell) {
          newRange.setStart(firstCell, 0);
          newRange.collapse(true);
          selection.removeAllRanges();
          selection.addRange(newRange);
          lastSavedRangeRef.current = newRange.cloneRange();
        }
      }

      syncContentFromPages(true);
      store.setIsTableActive(true);
      store.setActiveTab('table_design');
    },

    formatTable: (stylePreset: string, themeColor?: string) => {
      const table = getTargetTableForCommand();
      if (!table) return;

      const store = useDocumentStore.getState();
      const color = themeColor || store.tableThemeColor;
      applyTableStylingToElement(table, stylePreset, store.tableStyleOptions, color);
      syncContentFromPages(true);
    },

    updateTableStyleOptions: (newOpts, themeColor) => {
      const table = getTargetTableForCommand();
      if (!table) return;

      const store = useDocumentStore.getState();
      const mergedOpts = { ...store.tableStyleOptions, ...newOpts };
      store.setTableStyleOptions(newOpts);
      const color = themeColor || store.tableThemeColor;
      if (themeColor) store.setTableThemeColor(themeColor);

      const preset = table.getAttribute('data-style-preset') || 'plain_grid';
      applyTableStylingToElement(table, preset, mergedOpts, color);
      syncContentFromPages(true);
    },

    setTableThemeColor: (color: string) => {
      const table = getTargetTableForCommand();
      if (!table) return;

      const store = useDocumentStore.getState();
      store.setTableThemeColor(color);

      const preset = table.getAttribute('data-style-preset') || 'plain_grid';
      applyTableStylingToElement(table, preset, store.tableStyleOptions, color);
      syncContentFromPages(true);
    },

    insertTableRow: (position = 'below') => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      const table = cell?.closest('table') || getTargetTableForCommand();
      if (!table) return;
      if (!cell) {
        cell = table.querySelector('td, th');
      }
      const tr = cell?.closest('tr');
      if (!tr) return;

      const colCount = tr.children.length;
      const newTr = document.createElement('tr');
      for (let i = 0; i < colCount; i++) {
        const td = document.createElement('td');
        td.innerHTML = '<br/>';
        newTr.appendChild(td);
      }

      if (position === 'above') {
        tr.parentNode?.insertBefore(newTr, tr);
      } else {
        tr.parentNode?.insertBefore(newTr, tr.nextSibling);
      }

      const store = useDocumentStore.getState();
      const preset = table.getAttribute('data-style-preset') || 'plain_grid';
      applyTableStylingToElement(table, preset, store.tableStyleOptions, store.tableThemeColor);
      syncContentFromPages(true);
    },

    insertTableColumn: (position = 'right') => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      const table = cell?.closest('table') || getTargetTableForCommand();
      if (!table) return;
      if (!cell) {
        cell = table.querySelector('td, th');
      }
      if (!cell) return;
      const tr = cell.closest('tr');
      if (!tr) return;

      const colIndex = Array.from(tr.children).indexOf(cell);
      const allRows = table.querySelectorAll('tr');
      allRows.forEach((row) => {
        const newCell = document.createElement('td');
        newCell.innerHTML = '<br/>';
        const targetCell = row.children[colIndex];
        if (position === 'left') {
          row.insertBefore(newCell, targetCell);
        } else {
          row.insertBefore(newCell, targetCell ? targetCell.nextSibling : null);
        }
      });

      const store = useDocumentStore.getState();
      const preset = table.getAttribute('data-style-preset') || 'plain_grid';
      applyTableStylingToElement(table, preset, store.tableStyleOptions, store.tableThemeColor);
      syncContentFromPages(true);
    },

    deleteTableRow: () => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      const table = cell?.closest('table') || getTargetTableForCommand();
      if (!table) return;
      if (!cell) {
        cell = table.querySelector('td, th');
      }
      const tr = cell?.closest('tr');
      if (!tr) return;

      const rowCount = table.querySelectorAll('tr').length;
      if (rowCount <= 1) {
        table.remove();
        activeTableRef.current = null;
        useDocumentStore.getState().setIsTableActive(false);
        useDocumentStore.getState().setActiveTab('home');
      } else {
        tr.remove();
        const store = useDocumentStore.getState();
        const preset = table.getAttribute('data-style-preset') || 'plain_grid';
        applyTableStylingToElement(table, preset, store.tableStyleOptions, store.tableThemeColor);
      }
      syncContentFromPages(true);
    },

    deleteTableColumn: () => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      const table = cell?.closest('table') || getTargetTableForCommand();
      if (!table) return;
      if (!cell) {
        cell = table.querySelector('td, th');
      }
      if (!cell) return;
      const tr = cell.closest('tr');
      if (!tr) return;

      const colIndex = Array.from(tr.children).indexOf(cell);
      const allRows = table.querySelectorAll('tr');
      const colCount = tr.children.length;
      if (colCount <= 1) {
        table.remove();
        activeTableRef.current = null;
        useDocumentStore.getState().setIsTableActive(false);
        useDocumentStore.getState().setActiveTab('home');
      } else {
        allRows.forEach((row) => {
          if (row.children[colIndex]) {
            row.children[colIndex].remove();
          }
        });
        const store = useDocumentStore.getState();
        const preset = table.getAttribute('data-style-preset') || 'plain_grid';
        applyTableStylingToElement(table, preset, store.tableStyleOptions, store.tableThemeColor);
      }
      syncContentFromPages(true);
    },

    deleteTable: () => {
      const table = getTargetTableForCommand();
      if (table) {
        table.remove();
        activeTableRef.current = null;
        useDocumentStore.getState().setIsTableActive(false);
        useDocumentStore.getState().setActiveTab('home');
        syncContentFromPages(true);
      }
    },

    setTableCellShading: (color: string) => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      if (!cell && activeTableRef.current) {
        cell = activeTableRef.current.querySelector('td, th');
      }
      if (cell) {
        cell.style.backgroundColor = color === 'transparent' ? '' : color;
        syncContentFromPages(true);
      }
    },

    setTableCellAlignment: (align: string) => {
      const selection = window.getSelection();
      let cell = getEnclosingTableCell(selection);
      if (!cell && lastSavedRangeRef.current) {
        let node: Node | null = lastSavedRangeRef.current.commonAncestorContainer;
        while (node) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }
      }
      if (!cell && activeTableRef.current) {
        cell = activeTableRef.current.querySelector('td, th');
      }
      if (cell) {
        cell.style.textAlign = align;
        syncContentFromPages(true);
      }
    },

    setTableBorders: (borderType: string) => {
      const table = getTargetTableForCommand();
      if (!table) return;

      const cells = table.querySelectorAll('th, td');
      cells.forEach((c) => {
        const el = c as HTMLElement;
        switch (borderType) {
          case 'all':
            el.style.border = '1px solid #CBD5E1';
            break;
          case 'none':
            el.style.border = 'none';
            break;
          case 'outside':
            el.style.border = 'none';
            break;
          case 'top_bottom':
            el.style.border = 'none';
            el.style.borderTop = '1px solid #CBD5E1';
            el.style.borderBottom = '1px solid #CBD5E1';
            break;
        }
      });
      if (borderType === 'outside') {
        table.style.border = '1px solid #CBD5E1';
      }
      syncContentFromPages(true);
    },

    insertImage: (src: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();
      const imgHtml = `<p><img src="${src}" style="position: relative; display: inline-block; max-width: 100%; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" alt="Inserted Graphic" /></p><p></p>`;
      document.execCommand('insertHTML', false, imgHtml);
      syncContentFromPages(true);
    },

    getSelectedText: () => {
      const selection = window.getSelection();
      return selection ? selection.toString() : '';
    },

    changeCase: (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => {
      const editor = getActiveEditor();
      if (!editor) return;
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
      syncContentFromPages(true);
    },

    clearFormatting: () => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);

      if (range.collapsed) {
        const block = getEnclosingBlock(selection);
        if (block) {
          block.removeAttribute('style');
          block.className = '';
          if (block.tagName !== 'P') {
            const p = document.createElement('p');
            p.innerHTML = block.innerHTML;
            block.parentNode?.replaceChild(p, block);
          }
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

        const fragment = range.extractContents();
        const div = document.createElement('div');
        div.appendChild(fragment);

        const styled = div.querySelectorAll('*');
        styled.forEach((el) => {
          el.removeAttribute('style');
          el.removeAttribute('class');
          el.removeAttribute('color');
          el.removeAttribute('size');
          el.removeAttribute('face');
        });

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

      syncContentFromPages(true);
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
      const editor = getActiveEditor();
      if (!editor) return;
      const paragraphs = Array.from(editor.querySelectorAll('p'));
      if (paragraphs.length <= 1) return;

      const texts = paragraphs.map((p) => ({ html: p.innerHTML, text: p.innerText }));
      texts.sort((a, b) => {
        const cmp = a.text.localeCompare(b.text);
        return ascending ? cmp : -cmp;
      });

      paragraphs.forEach((p, idx) => {
        p.innerHTML = texts[idx].html;
      });

      syncContentFromPages(true);
    },

    applyStyle: (styleName: string) => {
      previewSnapshotRef.current = null;
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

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

      syncContentFromPages(true);
      updateFormattingFromSelection();
    },

    setUnderlineStyle: (style: string, color = '') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const selectedHtml = selection.toString();
      if (!selectedHtml) return;
      const colorStr = color ? ` text-decoration-color: ${color};` : '';
      const html = `<span style="text-decoration: underline; text-decoration-style: ${style};${colorStr}">${selectedHtml}</span>`;
      document.execCommand('insertHTML', false, html);
      syncContentFromPages(true);
    },

    setParagraphShading: (color: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const selection = window.getSelection();
      const parent = getEnclosingBlock(selection);
      if (parent) {
        parent.style.backgroundColor = color === 'transparent' ? '' : color;
        parent.style.padding = color === 'transparent' ? '' : '8px 12px';
        parent.style.borderRadius = color === 'transparent' ? '' : '4px';
        syncContentFromPages(true);
      }
    },

    setParagraphBorder: (borderType: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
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
        syncContentFromPages(true);
      }
    },

    setTextEffect: (effectType: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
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
      syncContentFromPages(true);
    },

    copyFormatting: () => {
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
      const editor = getActiveEditor();
      if (!editor) return;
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

      range.deleteContents();
      syncContentFromPages(true);
      updateFormattingFromSelection();
    },

    copy: async () => {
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
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      try {
        if (mode === 'text') {
          const text = await navigator.clipboard.readText();
          if (text) {
            document.execCommand('insertText', false, text);
            syncContentFromPages(true);
          }
          return;
        }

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
            // Ignore clipboard permission reject
          }
        }

        if (!pastedHtml) {
          pastedHtml = await navigator.clipboard.readText();
        }

        if (mode === 'merge') {
          pastedHtml = pastedHtml
            .replace(/background-color:[^;]+;/gi, '')
            .replace(/font-family:[^;]+;/gi, '');
        }

        document.execCommand('insertHTML', false, pastedHtml);
        syncContentFromPages(true);
      } catch (err) {
        console.warn('Clipboard paste fallback:', err);
      }
    },

    // ================= LIVE PREVIEW OPERATIONS =================
    previewFont: (fontFamily: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      if (!previewSnapshotRef.current) {
        previewSnapshotRef.current = {
          pageIndex: activePageIndexRef.current,
          html: editor.innerHTML,
          range: lastSavedRangeRef.current ? lastSavedRangeRef.current.cloneRange() : null,
        };
      }
      const cleanFont = fontFamily.replace(' (Body)', '');
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        document.execCommand('fontName', false, cleanFont);
      } else {
        const target = getEnclosingBlock(selection) || editor;
        if (target) {
          target.style.fontFamily = cleanFont;
          const children = target.querySelectorAll('*');
          children.forEach((c) => {
            (c as HTMLElement).style.fontFamily = cleanFont;
          });
        }
      }
    },

    previewFontSize: (fontSize: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      if (!previewSnapshotRef.current) {
        previewSnapshotRef.current = {
          pageIndex: activePageIndexRef.current,
          html: editor.innerHTML,
          range: lastSavedRangeRef.current ? lastSavedRangeRef.current.cloneRange() : null,
        };
      }
      const cleanNum = parseInt(fontSize.replace('pt', '').replace('px', ''), 10);
      if (isNaN(cleanNum) || cleanNum <= 0) return;
      const ptStr = `${cleanNum}pt`;

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        document.execCommand('styleWithCSS', false, 'true');
        document.execCommand('fontSize', false, '7');
        const fontTags = editor.querySelectorAll('font[size="7"]');
        fontTags.forEach((el) => {
          const span = document.createElement('span');
          span.style.fontSize = ptStr;
          span.innerHTML = el.innerHTML;
          el.parentNode?.replaceChild(span, el);
        });
        const spans = editor.querySelectorAll('span');
        spans.forEach((s) => {
          if (s.style.fontSize === '-webkit-xxx-large' || s.style.fontSize === 'xxx-large') {
            s.style.fontSize = ptStr;
          }
        });
        editor.querySelectorAll('.docx-inline-icon').forEach((icon) => {
          if (selection.containsNode(icon, true)) {
            (icon as HTMLElement).style.fontSize = ptStr;
          }
        });
      } else {
        const target = getEnclosingBlock(selection);
        if (target) {
          target.style.fontSize = ptStr;
          const children = target.querySelectorAll('*');
          children.forEach((c) => {
            (c as HTMLElement).style.fontSize = ptStr;
          });
        }
      }
    },

    previewStyle: (styleName: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      if (!previewSnapshotRef.current) {
        previewSnapshotRef.current = {
          pageIndex: activePageIndexRef.current,
          html: editor.innerHTML,
          range: lastSavedRangeRef.current ? lastSavedRangeRef.current.cloneRange() : null,
        };
      }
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
    },

    previewWordArt: (preset = 'blue_gradient') => {
      const editor = getActiveEditor();
      if (!editor) return;

      const styleDef = WORDART_STYLES[preset] || WORDART_STYLES.blue_gradient;

      // 1. If an active preview span exists, update its style immediately
      const existingSpan = editor.querySelector('#docx-wordart-preview-span') as HTMLElement | null;
      if (existingSpan) {
        existingSpan.setAttribute('style', styleDef.style);
        return;
      }

      // 2. If an active preview block exists, update its inner span style and text
      const existingBlock = editor.querySelector('#docx-wordart-preview-block') as HTMLElement | null;
      if (existingBlock) {
        const innerSpan = existingBlock.querySelector('.docx-wordart') as HTMLElement | null;
        if (innerSpan) {
          innerSpan.setAttribute('style', styleDef.style);
          innerSpan.textContent = styleDef.label;
        }
        return;
      }

      // 3. No preview active yet. Check current selection
      restoreSavedSelection();
      const selection = window.getSelection();
      const hasSelection =
        selection &&
        selection.rangeCount > 0 &&
        !selection.isCollapsed &&
        selection.toString().trim().length > 0;

      if (hasSelection && selection) {
        const range = selection.getRangeAt(0);
        const selectedText = selection.toString();
        const span = document.createElement('span');
        span.id = 'docx-wordart-preview-span';
        span.className = 'docx-wordart';
        span.setAttribute('data-original-text', selectedText);
        span.setAttribute('style', styleDef.style);
        span.textContent = selectedText;

        range.deleteContents();
        range.insertNode(span);
      } else {
        // Collapsed cursor or no text selected: show clean visual preview block
        const block = document.createElement('p');
        block.id = 'docx-wordart-preview-block';
        block.style.textAlign = 'center';
        block.style.margin = '16px 0';
        block.style.pointerEvents = 'none';

        const span = document.createElement('span');
        span.className = 'docx-wordart';
        span.setAttribute('style', styleDef.style);
        span.textContent = styleDef.label;
        block.appendChild(span);

        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          range.insertNode(block);
        } else {
          editor.appendChild(block);
        }
      }
    },

    revertPreview: () => {
      const editor = getActiveEditor();
      if (!editor) return;

      const previewSpan = editor.querySelector('#docx-wordart-preview-span') as HTMLElement | null;
      if (previewSpan) {
        const originalText = previewSpan.getAttribute('data-original-text') || previewSpan.textContent || '';
        const textNode = document.createTextNode(originalText);
        previewSpan.parentNode?.replaceChild(textNode, previewSpan);

        // Reselect the text
        const range = document.createRange();
        range.selectNode(textNode);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
        lastSavedRangeRef.current = range.cloneRange();
      }

      const previewBlock = editor.querySelector('#docx-wordart-preview-block');
      if (previewBlock) {
        previewBlock.remove();
      }
    },

    // ================= MULTI-PAGE & INSERT METHODS =================
    insertBlankPage: () => {
      const curIdx = activePageIndexRef.current;
      const newPages = [...pages];
      newPages.splice(curIdx + 1, 0, '<p><br/></p>');
      setPages(newPages);
      const nextIdx = curIdx + 1;
      activePageIndexRef.current = nextIdx;
      setCurrentPage(nextIdx + 1);
      setTotalPages(newPages.length);

      const joined = newPages.join(CANONICAL_PAGE_BREAK);
      isUpdatingFromStoreRef.current = true;
      setContent(joined, true);
      isUpdatingFromStoreRef.current = false;

      setTimeout(() => {
        const ed = pageEditorRefs.current[nextIdx];
        if (ed) {
          ed.focus();
          const range = document.createRange();
          range.selectNodeContents(ed);
          range.collapse(true);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
      }, 40);
    },

    insertPageBreak: (style: 'dotted' | 'solid' = 'dotted') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      const borderClass =
        style === 'solid'
          ? 'border-t-2 border-solid border-slate-400'
          : 'border-t-2 border-dotted border-slate-400';
      const label = style === 'solid' ? '———— Page Break ————' : '···· Page Break ····';
      const dividerHtml = `<div class="docx-page-break-divider my-4 flex items-center gap-3 select-none py-1" contenteditable="false" data-page-break="true"><div class="flex-1 ${borderClass}"></div><span class="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-500 bg-slate-100 px-3 py-0.5 rounded border border-slate-300 shadow-2xs">${label}</span><div class="flex-1 ${borderClass}"></div></div><p><br/></p>`;

      document.execCommand('insertHTML', false, dividerHtml);
      syncContentFromPages(true);
    },

    insertTextBox: (style = 'simple') => {
      let boxHtml = '';
      switch (style) {
        case 'sidebar':
          boxHtml = `
            <div style="margin: 16px 0; padding: 12px 18px; border-left: 4px solid #185ABD; background-color: #F8FAFC; border-radius: 2px; font-family: Aptos, Calibri, Arial, sans-serif;">
              <h4 style="margin: 0 0 6px 0; color: #185ABD; font-size: 11pt; font-weight: bold;">Sidebar Callout</h4>
              <p style="margin: 0; font-size: 10.5pt; color: #334155; line-height: 1.5;">Type your key takeaway, sidebar note, or supporting context here.</p>
            </div><p><br/></p>
          `;
          break;
        case 'quote':
          boxHtml = `
            <div style="margin: 20px auto; max-width: 85%; padding: 16px 24px; border-top: 2px solid #185ABD; border-bottom: 2px solid #185ABD; text-align: center; background-color: #FFFFFF; font-family: Georgia, Cambria, serif;">
              <p style="margin: 0 0 8px 0; font-size: 13pt; font-style: italic; color: #1E293B; line-height: 1.6;">"Insert an insightful quote, client testimonial, or executive highlight here."</p>
              <span style="font-size: 9.5pt; font-family: Aptos, Calibri, Arial, sans-serif; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em;">— Author Name, Title</span>
            </div><p><br/></p>
          `;
          break;
        case 'warning':
          boxHtml = `
            <div style="margin: 16px 0; padding: 12px 16px; border: 1px solid #FCD34D; background-color: #FFFBEB; border-radius: 6px; font-family: Aptos, Calibri, Arial, sans-serif;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                <strong style="color: #92400E; font-size: 11pt;">Important Notice</strong>
              </div>
              <p style="margin: 0; font-size: 10pt; color: #78350F; line-height: 1.45;">Enter critical notes, policy warnings, or prerequisites that require reader attention.</p>
            </div><p><br/></p>
          `;
          break;
        case 'simple':
        default:
          boxHtml = `
            <div style="margin: 16px 0; padding: 14px 18px; border: 1px solid #CBD5E1; background-color: #FFFFFF; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); font-family: Aptos, Calibri, Arial, sans-serif;">
              <p style="margin: 0; font-size: 11pt; color: #1E293B; line-height: 1.5;">Type your text box content here. You can format text, add lists, or customize borders.</p>
            </div><p><br/></p>
          `;
          break;
      }
      const editor = getActiveEditor();
      if (editor) {
        editor.focus();
        document.execCommand('insertHTML', false, boxHtml);
        syncContentFromPages(true);
      }
    },

    insertWordArt: (preset = 'blue_gradient') => {
      const editor = getActiveEditor();
      if (!editor) return;

      const styleDef = WORDART_STYLES[preset] || WORDART_STYLES.blue_gradient;

      // 1. If an active preview span exists, commit it
      const previewSpan = editor.querySelector('#docx-wordart-preview-span') as HTMLElement | null;
      if (previewSpan) {
        previewSpan.removeAttribute('id');
        previewSpan.removeAttribute('data-original-text');
        previewSpan.setAttribute('style', styleDef.style);
        syncContentFromPages(true);
        return;
      }

      // 2. If an active preview block exists, commit it
      const previewBlock = editor.querySelector('#docx-wordart-preview-block') as HTMLElement | null;
      if (previewBlock) {
        previewBlock.removeAttribute('id');
        previewBlock.style.pointerEvents = '';
        const innerSpan = previewBlock.querySelector('.docx-wordart') as HTMLElement | null;
        if (innerSpan) {
          innerSpan.setAttribute('style', styleDef.style);
          innerSpan.setAttribute('contenteditable', 'true');
          innerSpan.textContent = 'WordArt Style';
        }
        syncContentFromPages(true);
        return;
      }

      restoreSavedSelection();
      editor.focus();

      const selection = window.getSelection();
      const hasSelection = selection && selection.rangeCount > 0 && !selection.isCollapsed;
      const selectedText = hasSelection ? selection.toString() : '';

      if (hasSelection && selectedText.trim().length > 0) {
        const span = `<span class="docx-wordart" style="${styleDef.style}">${selectedText}</span>`;
        document.execCommand('insertHTML', false, span);
      } else {
        const defaultText = 'WordArt Style';
        const wordArtHtml = `<p style="margin: 16px 0; text-align: center;"><span class="docx-wordart" style="${styleDef.style}" contenteditable="true">${defaultText}</span></p><p><br/></p>`;
        document.execCommand('insertHTML', false, wordArtHtml);
      }
      syncContentFromPages(true);
    },

    // Layout & Paragraph Indent / Spacing
    setParagraphIndent: (type: 'left' | 'right', valueInInches: number) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const block = getEnclosingBlock(sel);
      if (block) {
        if (type === 'left') {
          block.style.marginLeft = valueInInches > 0 ? `${valueInInches}in` : '';
        } else {
          block.style.marginRight = valueInInches > 0 ? `${valueInInches}in` : '';
        }
        syncContentFromPages(true);
      }
    },

    setParagraphSpacing: (type: 'before' | 'after', valueInPt: number) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const block = getEnclosingBlock(sel);
      if (block) {
        if (type === 'before') {
          block.style.marginTop = valueInPt > 0 ? `${valueInPt}pt` : '';
        } else {
          block.style.marginBottom = `${valueInPt}pt`;
        }
        syncContentFromPages(true);
      }
    },

    insertColumnBreak: (options?: {
      style?: 'dotted' | 'solid' | 'dashed' | 'clean';
      spacing?: 'compact' | 'normal' | 'generous';
      label?: string;
    }) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();

      // If document is currently single column, auto-enable 2 columns so column break is immediately functional
      const store = useDocumentStore.getState();
      if (!store.metadata.columns || store.metadata.columns < 2) {
        store.setColumns(2);
      }

      const style = options?.style || 'dotted';
      const spacing = options?.spacing || 'normal';
      const customLabel = options?.label || (style === 'solid' ? '———— Column Break ————' : '···· Column Break ····');

      let marginY = '8px';
      if (spacing === 'compact') marginY = '4px';
      else if (spacing === 'generous') marginY = '16px';

      const breakDiv = document.createElement('div');
      breakDiv.className = 'docx-column-break my-2 flex items-center gap-2 select-none py-1';
      breakDiv.contentEditable = 'false';
      breakDiv.setAttribute('data-column-break', 'true');
      breakDiv.style.cssText = `break-after: column; -webkit-column-break-after: always; page-break-after: column; display: block; width: 100%; margin: ${marginY} 0;`;

      if (style === 'clean') {
        breakDiv.innerHTML = '<div style="height: 1px; opacity: 0;"></div>';
      } else {
        const borderClass =
          style === 'solid'
            ? 'border-t-2 border-solid border-blue-400'
            : style === 'dashed'
            ? 'border-t-2 border-dashed border-blue-400'
            : 'border-t border-dotted border-blue-400';

        breakDiv.innerHTML = `<div class="flex-1 ${borderClass}"></div><span class="text-[9px] font-mono font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200 shadow-2xs">${customLabel}</span><div class="flex-1 ${borderClass}"></div>`;
      }

      const pNext = document.createElement('p');
      pNext.style.cssText = 'break-before: column; -webkit-column-break-before: always; margin-top: 0;';
      pNext.innerHTML = '<br/>';

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(breakDiv);
        breakDiv.parentNode?.insertBefore(pNext, breakDiv.nextSibling);

        const newRange = document.createRange();
        newRange.setStart(pNext, 0);
        newRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(newRange);
        lastSavedRangeRef.current = newRange.cloneRange();
      } else {
        editor.appendChild(breakDiv);
        editor.appendChild(pNext);
      }

      syncContentFromPages(true);
    },

    rotateElement: (deg: number, flip?: 'x' | 'y') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      let target: HTMLElement | null = activeImageRef.current || null;
      if (!target && sel && sel.anchorNode) {
        const node = sel.anchorNode;
        target = node instanceof HTMLElement ? node : node.parentElement;
        while (target && target !== editor && !['IMG', 'TABLE', 'DIV', 'SPAN', 'P'].includes(target.tagName)) {
          target = target.parentElement;
        }
      }
      if (!target || target === editor) {
        target = editor.querySelector('img:hover, table:hover, .docx-wordart:hover') as HTMLElement | null;
      }
      if (target) {
        if (flip === 'x') {
          target.style.transform = target.style.transform.includes('scaleX(-1)') ? '' : 'scaleX(-1)';
        } else if (flip === 'y') {
          target.style.transform = target.style.transform.includes('scaleY(-1)') ? '' : 'scaleY(-1)';
        } else if (deg === 0) {
          target.style.transform = '';
        } else {
          const curDegMatch = target.style.transform.match(/rotate\((-?\d+)deg\)/);
          const curDeg = curDegMatch ? parseInt(curDegMatch[1], 10) : 0;
          target.style.transform = `rotate(${curDeg + deg}deg)`;
          target.style.display = 'inline-block';
        }
        syncContentFromPages(true);
        updateImageOverlay();
      }
    },

    alignElement: (align: string) => {
      if (activeImageRef.current) {
        const block = activeImageRef.current.closest('p, div') as HTMLElement | null;
        if (block) {
          block.style.textAlign = align;
          syncContentFromPages(true);
          updateImageOverlay();
          return;
        }
      }
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const block = getEnclosingBlock(sel);
      if (block) {
        if (align === 'left' || align === 'center' || align === 'right' || align === 'justify') {
          block.style.textAlign = align;
        }
        syncContentFromPages(true);
      }
    },

    wrapTextElement: (mode: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      let target = sel?.anchorNode instanceof HTMLElement ? sel.anchorNode : sel?.anchorNode?.parentElement;
      const img = activeImageRef.current || target?.querySelector('img') || (target?.tagName === 'IMG' ? target : null);
      if (img) {
        if (mode === 'inline') {
          img.style.float = 'none';
          img.style.display = 'inline-block';
          img.style.margin = '4px';
        } else if (mode === 'square' || mode === 'left') {
          img.style.float = 'left';
          img.style.margin = '8px 16px 8px 0';
          img.style.display = 'block';
        } else if (mode === 'tight' || mode === 'right') {
          img.style.float = 'right';
          img.style.margin = '8px 0 8px 16px';
          img.style.display = 'block';
        } else if (mode === 'top_bottom') {
          img.style.float = 'none';
          img.style.display = 'block';
          img.style.margin = '16px auto';
          img.style.clear = 'both';
        } else if (mode === 'behind') {
          img.style.position = 'relative';
          img.style.zIndex = '0';
          img.style.opacity = '0.75';
        } else if (mode === 'in_front') {
          img.style.position = 'relative';
          img.style.zIndex = '10';
          img.style.opacity = '1';
        }
        syncContentFromPages(true);
        updateImageOverlay();
      }
    },

    positionElement: (pos: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      let target = sel?.anchorNode instanceof HTMLElement ? sel.anchorNode : sel?.anchorNode?.parentElement;
      const img = activeImageRef.current || target?.querySelector('img') || (target?.tagName === 'IMG' ? target : null);
      if (img) {
        if (pos.includes('left')) {
          img.style.float = 'left';
          img.style.margin = '8px 16px 8px 0';
        } else if (pos.includes('right')) {
          img.style.float = 'right';
          img.style.margin = '8px 0 8px 16px';
        } else if (pos.includes('center')) {
          img.style.float = 'none';
          img.style.display = 'block';
          img.style.margin = '12px auto';
        }
        syncContentFromPages(true);
        updateImageOverlay();
      }
    },

    bringForwardElement: (sendToFront = false) => {
      if (activeImageRef.current) {
        const curZ = parseInt(activeImageRef.current.style.zIndex || '1', 10);
        activeImageRef.current.style.position = 'relative';
        activeImageRef.current.style.zIndex = String(sendToFront ? curZ + 10 : curZ + 1);
        syncContentFromPages(true);
        updateImageOverlay();
        return;
      }
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const target = getEnclosingBlock(sel) || (sel?.anchorNode instanceof HTMLElement ? sel.anchorNode : null);
      if (target) {
        const curZ = parseInt(target.style.zIndex || '1', 10);
        target.style.position = 'relative';
        target.style.zIndex = String(sendToFront ? curZ + 10 : curZ + 1);
        syncContentFromPages(true);
      }
    },

    sendBackwardElement: (sendToBack = false) => {
      if (activeImageRef.current) {
        const curZ = parseInt(activeImageRef.current.style.zIndex || '1', 10);
        activeImageRef.current.style.position = 'relative';
        activeImageRef.current.style.zIndex = String(sendToBack ? Math.max(0, curZ - 10) : Math.max(0, curZ - 1));
        syncContentFromPages(true);
        updateImageOverlay();
        return;
      }
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      const target = getEnclosingBlock(sel) || (sel?.anchorNode instanceof HTMLElement ? sel.anchorNode : null);
      if (target) {
        const curZ = parseInt(target.style.zIndex || '1', 10);
        target.style.position = 'relative';
        target.style.zIndex = String(sendToBack ? Math.max(0, curZ - 10) : Math.max(0, curZ - 1));
        syncContentFromPages(true);
      }
    },

    groupElements: (ungroup = false) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (!ungroup) {
        const wrapper = document.createElement('div');
        wrapper.className = 'docx-group border border-dashed border-slate-300 p-2 my-2 rounded';
        wrapper.appendChild(range.extractContents());
        range.insertNode(wrapper);
      } else {
        const groupEl = (sel.anchorNode instanceof HTMLElement ? sel.anchorNode : sel.anchorNode?.parentElement)?.closest('.docx-group');
        if (groupEl && groupEl.parentElement) {
          while (groupEl.firstChild) {
            groupEl.parentElement.insertBefore(groupEl.firstChild, groupEl);
          }
          groupEl.remove();
        }
      }
      syncContentFromPages(true);
    },

    // SmartArt, Chart & Icons
    insertSmartArt: (layout = 'basic_list', theme = 'colorful') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();
      const store = useDocumentStore.getState();
      const items =
        store.smartArtItems && store.smartArtItems.length > 0
          ? store.smartArtItems
          : DEFAULT_SMARTART_ITEMS;
      const smartArtHtml =
        generateSmartArtHtml(layout as any, theme, items, 540, 240) + '<p><br/></p>';
      document.execCommand('insertHTML', false, smartArtHtml);
      syncContentFromPages(true);
      store.setIsSmartArtActive(true);
      store.setIsChartActive(false);
      store.setSmartArtLayout(layout as any);
      store.setSmartArtColorTheme(theme);
      store.setActiveTab('smartart_design');

      setTimeout(() => {
        const newlyInserted = editor.querySelector(
          '.docx-smartart-container:last-of-type'
        ) as HTMLElement | null;
        if (newlyInserted) {
          activeSmartArtRef.current = newlyInserted;
          adjustSmartArtTextSizes(newlyInserted);
          updateSmartArtOverlay();
        }
      }, 50);
    },

    insertChart: (type = 'column') => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();
      const store = useDocumentStore.getState();
      const chartHtml =
        generateChartHtml(
          type as any,
          store.chartTitle,
          store.chartShowLegend,
          store.chartLegendPosition,
          store.chartShowDataLabels,
          store.chartWidthPt,
          store.chartHeightPt,
          store.chartData
        ) + '<p><br/></p>';
      document.execCommand('insertHTML', false, chartHtml);
      syncContentFromPages(true);
      store.setIsChartActive(true);
      store.setIsSmartArtActive(false);
      store.setChartType(type as any);
      store.setActiveTab('chart_design');
    },

    insertIcon: (svgHtml: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      restoreSavedSelection();
      editor.focus();
      document.execCommand('insertHTML', false, svgHtml);
      syncContentFromPages(true);
    },

    updateActiveSmartArt: (layout?: string, theme?: string) => {
      const editor = getActiveEditor();
      if (!editor) return;
      const store = useDocumentStore.getState();
      const chosenLayout = (layout || store.smartArtLayout || 'basic_list') as any;
      const chosenTheme = theme || store.smartArtColorTheme || 'colorful';
      store.setSmartArtLayout(chosenLayout);
      store.setSmartArtColorTheme(chosenTheme);

      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);

      if (target) {
        const curWidth = target.offsetWidth || 540;
        const curHeight = target.offsetHeight || 240;
        const items =
          store.smartArtItems && store.smartArtItems.length > 0
            ? store.smartArtItems
            : DEFAULT_SMARTART_ITEMS;

        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml(chosenLayout, chosenTheme, items, curWidth, curHeight);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    updateSmartArtItems: (items: SmartArtItem[]) => {
      const editor = getActiveEditor();
      if (!editor) return;
      const store = useDocumentStore.getState();
      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);

      if (target) {
        const chosenLayout = (target.getAttribute('data-layout') ||
          store.smartArtLayout ||
          'basic_list') as any;
        const chosenTheme =
          target.getAttribute('data-theme') || store.smartArtColorTheme || 'colorful';
        const curWidth = target.offsetWidth || 540;
        const curHeight = target.offsetHeight || 240;

        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml(chosenLayout, chosenTheme, items, curWidth, curHeight);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    updateActiveChart: (
      type?: string,
      title?: string,
      showLegend?: boolean,
      legendPos?: string,
      showDataLabels?: boolean,
      widthPt?: number,
      heightPt?: number,
      data?: any
    ) => {
      const editor = getActiveEditor();
      if (!editor) return;
      const store = useDocumentStore.getState();
      const newType = (type || store.chartType || 'column') as any;
      const newTitle = title !== undefined ? title : store.chartTitle;
      const newShowLegend = showLegend !== undefined ? showLegend : store.chartShowLegend;
      const newLegendPos = (legendPos || store.chartLegendPosition || 'right') as any;
      const newShowDataLabels = showDataLabels !== undefined ? showDataLabels : store.chartShowDataLabels;
      const newWidthPt = widthPt || store.chartWidthPt || 425.2;
      const newHeightPt = heightPt || store.chartHeightPt || 212.6;
      const newData = data || store.chartData;

      if (type) store.setChartType(newType);
      if (title !== undefined) store.setChartTitle(newTitle);
      if (showLegend !== undefined) store.setChartShowLegend(newShowLegend);
      if (legendPos) store.setChartLegendPosition(newLegendPos);
      if (showDataLabels !== undefined) store.setChartShowDataLabels(newShowDataLabels);
      if (widthPt || heightPt) store.setChartDimensions(newWidthPt, newHeightPt);
      if (data) store.setChartData(newData);

      const target =
        activeChartRef.current && activeChartRef.current.isConnected
          ? activeChartRef.current
          : (editor.querySelector('.docx-chart-container') as HTMLElement | null);

      if (target) {
        const temp = document.createElement('div');
        temp.innerHTML = generateChartHtml(
          newType,
          newTitle,
          newShowLegend,
          newLegendPos,
          newShowDataLabels,
          newWidthPt,
          newHeightPt,
          newData
        );
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeChartRef.current = newEl;
          syncContentFromPages(true);
        }
      }
    },

    addSmartArtShape: () => {
      const store = useDocumentStore.getState();
      const newItems: SmartArtItem[] = [
        ...store.smartArtItems,
        {
          id: `sa-item-${Date.now()}`,
          text: `Item ${store.smartArtItems.length + 1}`,
          level: 0,
        },
      ];
      store.setSmartArtItems(newItems);

      const editor = getActiveEditor();
      if (!editor) return;
      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);
      if (target) {
        const layout = (target.getAttribute('data-layout') || store.smartArtLayout || 'basic_list') as any;
        const theme = target.getAttribute('data-theme') || store.smartArtColorTheme || 'colorful';
        const curW = target.offsetWidth || 540;
        const curH = target.offsetHeight || 240;

        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml(layout, theme, newItems, curW, curH);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    promoteSmartArtItem: () => {
      const store = useDocumentStore.getState();
      const items = store.smartArtItems;
      if (!items || items.length === 0) return;

      const targetId = store.selectedSmartArtItemId || (items.length > 0 ? items[items.length - 1].id : null);
      if (!targetId) return;

      const targetIndex = items.findIndex((it) => it.id === targetId);
      if (targetIndex < 0) return;

      if (items[targetIndex].level <= 0) return;

      const newItems = items.map((item, idx) => {
        if (idx === targetIndex && item.level > 0) {
          return { ...item, level: item.level - 1 };
        }
        return item;
      });

      store.setSmartArtItems(newItems);

      const editor = getActiveEditor();
      if (!editor) return;
      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);
      if (target) {
        const layout = (target.getAttribute('data-layout') || store.smartArtLayout || 'basic_list') as any;
        const theme = target.getAttribute('data-theme') || store.smartArtColorTheme || 'colorful';
        const curW = target.offsetWidth || 540;
        const curH = target.offsetHeight || 240;

        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml(layout, theme, newItems, curW, curH);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    demoteSmartArtItem: () => {
      const store = useDocumentStore.getState();
      const items = store.smartArtItems;
      if (!items || items.length === 0) return;

      const targetId = store.selectedSmartArtItemId || (items.length > 0 ? items[items.length - 1].id : null);
      if (!targetId) return;

      const targetIndex = items.findIndex((it) => it.id === targetId);
      if (targetIndex <= 0) {
        // First item cannot be demoted (must remain primary level 0)
        return;
      }

      if (items[targetIndex].level >= 2) return;

      const newItems = items.map((item, idx) => {
        if (idx === targetIndex && item.level < 2) {
          return { ...item, level: item.level + 1 };
        }
        return item;
      });

      store.setSmartArtItems(newItems);

      const editor = getActiveEditor();
      if (!editor) return;
      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);
      if (target) {
        const layout = (target.getAttribute('data-layout') || store.smartArtLayout || 'basic_list') as any;
        const theme = target.getAttribute('data-theme') || store.smartArtColorTheme || 'colorful';
        const curW = target.offsetWidth || 540;
        const curH = target.offsetHeight || 240;

        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml(layout, theme, newItems, curW, curH);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl && target.parentNode) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    resetSmartArt: () => {
      const store = useDocumentStore.getState();
      store.setSmartArtLayout('basic_list');
      store.setSmartArtColorTheme('colorful');
      store.setSmartArtItems(DEFAULT_SMARTART_ITEMS);
      const editor = getActiveEditor();
      if (!editor) return;
      const target =
        activeSmartArtRef.current && activeSmartArtRef.current.isConnected
          ? activeSmartArtRef.current
          : (editor.querySelector('.docx-smartart-container') as HTMLElement | null);
      if (target && target.parentNode) {
        const temp = document.createElement('div');
        temp.innerHTML = generateSmartArtHtml('basic_list', 'colorful', DEFAULT_SMARTART_ITEMS, 540, 240);
        const newEl = temp.firstElementChild as HTMLElement;
        if (newEl) {
          target.parentNode.replaceChild(newEl, target);
          activeSmartArtRef.current = newEl;
          adjustSmartArtTextSizes(newEl);
          syncContentFromPages(true);
          updateSmartArtOverlay();
        }
      }
    },

    // Picture Format implementations
    applyPictureStyle: (styleId: string) => {
      const img = activeImageRef.current;
      if (!img) return;

      img.style.border = '';
      img.style.borderRadius = '';
      img.style.boxShadow = '';
      (img.style as any).webkitBoxReflect = '';
      img.style.transform = '';

      switch (styleId) {
        case 'simple_white':
          img.style.border = '4px solid #FFFFFF';
          img.style.boxShadow = '0 4px 14px rgba(0,0,0,0.18)';
          img.style.borderRadius = '2px';
          break;
        case 'matte_frame':
          img.style.border = '8px solid #F8FAFC';
          img.style.boxShadow = '0 6px 18px rgba(0,0,0,0.16)';
          img.style.borderRadius = '4px';
          break;
        case 'compound_black':
          img.style.border = '5px solid #0F172A';
          img.style.boxShadow = '0 4px 12px rgba(0,0,0,0.25)';
          img.style.borderRadius = '2px';
          break;
        case 'drop_shadow_rect':
          img.style.boxShadow = '0 14px 28px -4px rgba(0,0,0,0.28), 0 6px 12px -2px rgba(0,0,0,0.15)';
          img.style.borderRadius = '4px';
          img.style.border = '1px solid rgba(0,0,0,0.08)';
          break;
        case 'soft_edge_rect':
          img.style.borderRadius = '16px';
          img.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)';
          break;
        case 'rounded_diagonal':
          img.style.borderRadius = '24px 4px 24px 4px';
          img.style.border = '2px solid #CBD5E1';
          img.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)';
          break;
        case 'reflected_rounded':
          img.style.borderRadius = '8px';
          img.style.boxShadow = '0 4px 12px rgba(0,0,0,0.14)';
          (img.style as any).webkitBoxReflect = 'below 2px linear-gradient(transparent 70%, rgba(255,255,255,0.25))';
          break;
        case 'beveled_oval':
          img.style.borderRadius = '50%';
          img.style.border = '4px solid #FFFFFF';
          img.style.boxShadow = '0 6px 18px rgba(0,0,0,0.2)';
          break;
        case 'metal_frame':
          img.style.border = '6px solid #94A3B8';
          img.style.borderRadius = '3px';
          img.style.boxShadow = '0 6px 16px rgba(0,0,0,0.25)';
          break;
        case 'rotated_perspective':
          img.style.transform = 'perspective(600px) rotateY(-8deg) rotateX(4deg)';
          img.style.boxShadow = '0 16px 28px rgba(0,0,0,0.25)';
          img.style.borderRadius = '4px';
          img.style.display = 'inline-block';
          break;
      }
      syncContentFromPages(true);
      updateImageOverlay();
    },

    applyPictureBorder: (color: string, width = 2, style = 'solid') => {
      const img = activeImageRef.current;
      if (!img) return;
      if (color === 'none' || color === 'transparent') {
        img.style.border = 'none';
      } else {
        img.style.border = `${width}px ${style} ${color}`;
      }
      syncContentFromPages(true);
      updateImageOverlay();
    },

    applyPictureEffect: (effectId: string) => {
      const img = activeImageRef.current;
      if (!img) return;

      switch (effectId) {
        case 'shadow_soft':
          img.style.boxShadow = '0 10px 25px -3px rgba(0,0,0,0.2), 0 4px 6px -2px rgba(0,0,0,0.05)';
          break;
        case 'shadow_hard':
          img.style.boxShadow = '6px 6px 0px rgba(15,23,42,0.85)';
          break;
        case 'glow_blue':
          img.style.boxShadow = '0 0 16px 3px rgba(24,90,189,0.55)';
          break;
        case 'glow_amber':
          img.style.boxShadow = '0 0 16px 3px rgba(245,158,11,0.55)';
          break;
        case 'glow_emerald':
          img.style.boxShadow = '0 0 16px 3px rgba(16,124,65,0.55)';
          break;
        case 'reflection':
          (img.style as any).webkitBoxReflect = 'below 2px linear-gradient(transparent 65%, rgba(255,255,255,0.3))';
          break;
        case 'rounded_lg':
          img.style.borderRadius = '16px';
          break;
        case 'rounded_full':
          img.style.borderRadius = '9999px';
          break;
        case 'none':
          img.style.boxShadow = 'none';
          (img.style as any).webkitBoxReflect = '';
          break;
      }
      syncContentFromPages(true);
      updateImageOverlay();
    },

    applyPictureCorrection: (brightness: number, contrast: number) => {
      const img = activeImageRef.current;
      if (!img) return;
      img.style.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      syncContentFromPages(true);
    },

    applyPictureColor: (colorPreset: string) => {
      const img = activeImageRef.current;
      if (!img) return;
      switch (colorPreset) {
        case 'grayscale':
          img.style.filter = 'grayscale(100%)';
          break;
        case 'sepia':
          img.style.filter = 'sepia(100%)';
          break;
        case 'warm':
          img.style.filter = 'sepia(35%) saturate(140%)';
          break;
        case 'cool':
          img.style.filter = 'hue-rotate(180deg) saturate(90%)';
          break;
        case 'saturated':
          img.style.filter = 'saturate(200%)';
          break;
        case 'desaturated':
          img.style.filter = 'saturate(40%)';
          break;
        case 'invert':
          img.style.filter = 'invert(100%)';
          break;
        case 'none':
        default:
          img.style.filter = 'none';
          break;
      }
      syncContentFromPages(true);
    },

    applyPictureArtisticEffect: (effectId: string) => {
      const img = activeImageRef.current;
      if (!img) return;
      switch (effectId) {
        case 'blur':
          img.style.filter = 'blur(3px)';
          break;
        case 'sharpen':
          img.style.filter = 'contrast(170%) brightness(105%)';
          break;
        case 'pencil':
          img.style.filter = 'grayscale(100%) contrast(300%) brightness(110%)';
          break;
        case 'vintage':
          img.style.filter = 'sepia(70%) contrast(120%) brightness(90%)';
          break;
        case 'xray':
          img.style.filter = 'invert(100%) grayscale(100%) contrast(150%)';
          break;
        case 'none':
        default:
          img.style.filter = 'none';
          break;
      }
      syncContentFromPages(true);
    },

    resetPicture: () => {
      const img = activeImageRef.current;
      if (!img) return;
      img.style.border = '';
      img.style.borderRadius = '4px';
      img.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
      (img.style as any).webkitBoxReflect = '';
      img.style.filter = 'none';
      img.style.transform = '';
      img.style.width = '';
      img.style.height = '';
      img.style.maxWidth = '100%';
      syncContentFromPages(true);
      updateImageOverlay();
    },

    changePicture: (newSrc: string) => {
      const img = activeImageRef.current;
      if (!img) return;
      img.src = newSrc;
      syncContentFromPages(true);
      setTimeout(updateImageOverlay, 60);
    },

    setPictureAltText: (alt: string) => {
      const img = activeImageRef.current;
      if (!img) return;
      img.alt = alt;
      syncContentFromPages(true);
    },

    setPictureDimensions: (width?: number, height?: number) => {
      const img = activeImageRef.current;
      if (!img) return;
      if (width) {
        img.style.width = `${Math.round(width)}px`;
        img.style.maxWidth = 'none';
      }
      if (height) {
        img.style.height = `${Math.round(height)}px`;
      }
      syncContentFromPages(true);
      updateImageOverlay();
    },

    applyPictureCrop: (type: string, value?: any) => {
      const img = activeImageRef.current;
      if (!img) return;

      switch (type) {
        case 'ratio_1_1':
          img.style.aspectRatio = '1 / 1';
          img.style.objectFit = 'cover';
          img.style.clipPath = 'none';
          break;
        case 'ratio_4_3':
          img.style.aspectRatio = '4 / 3';
          img.style.objectFit = 'cover';
          img.style.clipPath = 'none';
          break;
        case 'ratio_16_9':
          img.style.aspectRatio = '16 / 9';
          img.style.objectFit = 'cover';
          img.style.clipPath = 'none';
          break;
        case 'ratio_3_2':
          img.style.aspectRatio = '3 / 2';
          img.style.objectFit = 'cover';
          img.style.clipPath = 'none';
          break;
        case 'ratio_2_3':
          img.style.aspectRatio = '2 / 3';
          img.style.objectFit = 'cover';
          img.style.clipPath = 'none';
          break;
        case 'shape_circle':
          img.style.borderRadius = '50%';
          img.style.aspectRatio = '1 / 1';
          img.style.objectFit = 'cover';
          img.style.clipPath = 'circle(50% at 50% 50%)';
          break;
        case 'shape_rounded':
          img.style.borderRadius = '20px';
          img.style.clipPath = 'inset(0 round 20px)';
          break;
        case 'shape_diamond':
          img.style.clipPath = 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
          img.style.objectFit = 'cover';
          break;
        case 'shape_hexagon':
          img.style.clipPath = 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)';
          img.style.objectFit = 'cover';
          break;
        case 'shape_oval':
          img.style.borderRadius = '50%';
          img.style.clipPath = 'ellipse(50% 40% at 50% 50%)';
          break;
        case 'inset':
          if (value) {
            const { top = 0, right = 0, bottom = 0, left = 0 } = value;
            img.style.clipPath = `inset(${top}% ${right}% ${bottom}% ${left}%)`;
          }
          break;
        case 'reset':
          img.style.clipPath = 'none';
          img.style.aspectRatio = 'auto';
          img.style.objectFit = 'fill';
          break;
      }
      syncContentFromPages(true);
      updateImageOverlay();
    },
  }));

  // Handle Input Changes on specific page editor
  const handlePageInput = (pageIndex: number) => {
    const editor = pageEditorRefs.current[pageIndex];
    if (!editor || isUpdatingFromStoreRef.current) return;

    saveCurrentSelection();
    checkAndPaginateOverflow(pageIndex);

    // Debounce store synchronization (150ms) to ensure smooth 120 FPS typing
    if (pageInputDebounceTimerRef.current) {
      clearTimeout(pageInputDebounceTimerRef.current);
    }
    pageInputDebounceTimerRef.current = setTimeout(() => {
      const html = editor.innerHTML;
      setPages((prev) => {
        const next = [...prev];
        next[pageIndex] = html;
        return next;
      });

      const pageHtmls = pageEditorRefs.current.map((el, idx) => el?.innerHTML || pages[idx] || '');
      const joined = pageHtmls.join(CANONICAL_PAGE_BREAK);
      isUpdatingFromStoreRef.current = true;
      setContent(joined, false);
      isUpdatingFromStoreRef.current = false;
    }, 150);

    // Debounced history recording: 400ms pause commits an undo snapshot (capped at 25 steps)
    if (historyDebounceTimerRef.current) {
      clearTimeout(historyDebounceTimerRef.current);
    }
    historyDebounceTimerRef.current = setTimeout(() => {
      const curJoined = pageEditorRefs.current.map((el) => el?.innerHTML || '<p><br/></p>').join(CANONICAL_PAGE_BREAK);
      setContent(curJoined, true);
    }, 400);
  };

  const handlePageBlur = (pageIndex: number) => {
    if (historyDebounceTimerRef.current) {
      clearTimeout(historyDebounceTimerRef.current);
    }
    const editor = pageEditorRefs.current[pageIndex];
    if (editor) {
      syncContentFromPages(true);
    }
  };

  // Misspelled word click handler
  const handleEditorClick = (e: React.MouseEvent) => {
    // Contextual SmartArt and Chart click handling
    const targetEl = e.target as HTMLElement | null;
    const smartArtContainer = targetEl?.closest('.docx-smartart-container') as HTMLElement | null;
    const chartContainer = targetEl?.closest('.docx-chart-container') as HTMLElement | null;
    const store = useDocumentStore.getState();

    if (smartArtContainer) {
      activeImageRef.current = null;
      setImageOverlay(null);
      store.setIsPictureActive(false);
      activeSmartArtRef.current = smartArtContainer;
      store.setIsSmartArtActive(true);
      store.setIsChartActive(false);
      store.setIsTableActive(false);
      const layoutAttr = smartArtContainer.getAttribute('data-layout');
      const themeAttr = smartArtContainer.getAttribute('data-theme');
      const itemsAttr = smartArtContainer.getAttribute('data-items');
      if (layoutAttr) store.setSmartArtLayout(layoutAttr as any);
      if (themeAttr) store.setSmartArtColorTheme(themeAttr);
      if (itemsAttr) {
        try {
          const parsed = JSON.parse(decodeURIComponent(itemsAttr));
          if (Array.isArray(parsed) && parsed.length > 0) {
            store.setSmartArtItems(parsed);
          }
        } catch (err) {}
      }
      const shapeEl = targetEl?.closest('.smartart-shape') as HTMLElement | null;
      if (shapeEl) {
        const itemId = shapeEl.getAttribute('data-item-id');
        if (itemId) {
          store.setSelectedSmartArtItemId(itemId);
        }
      }
      store.setActiveTab('smartart_design');
      updateSmartArtOverlay();
    } else {
      if (activeSmartArtRef.current) {
        activeSmartArtRef.current = null;
        store.setIsSmartArtActive(false);
        setSmartArtOverlay(null);
      }
    }

    if (chartContainer) {
      activeImageRef.current = null;
      setImageOverlay(null);
      store.setIsPictureActive(false);
      activeChartRef.current = chartContainer;
      store.setIsChartActive(true);
      store.setIsSmartArtActive(false);
      store.setIsTableActive(false);
      const cType = chartContainer.getAttribute('data-chart-type');
      if (cType) store.setChartType(cType as any);
      store.setActiveTab('chart_design');
    } else if (!smartArtContainer) {
      if (activeChartRef.current) {
        activeChartRef.current = null;
        store.setIsChartActive(false);
      }
    }

    // Contextual Image selection and Picture Format handling
    const imgElement = (targetEl?.tagName === 'IMG' ? targetEl : targetEl?.closest('img')) as HTMLImageElement | null;
    const isInsideSpecial = imgElement?.closest('.docx-smartart-container') || imgElement?.closest('.docx-chart-container');

    if (imgElement && !isInsideSpecial) {
      activeImageRef.current = imgElement;
      store.setIsPictureActive(true);
      store.setActivePictureSrc(imgElement.src);
      store.setPictureDimensions({
        width: Math.round(imgElement.offsetWidth || imgElement.clientWidth || 300),
        height: Math.round(imgElement.offsetHeight || imgElement.clientHeight || 200),
      });
      store.setIsSmartArtActive(false);
      store.setIsChartActive(false);
      store.setIsTableActive(false);
      setSmartArtOverlay(null);
      store.setActiveTab('picture_format');
      updateImageOverlay();
    } else if (!targetEl?.closest('.docx-image-overlay-toolbar') && !targetEl?.closest('.docx-image-handle') && !smartArtContainer && !chartContainer) {
      if (activeImageRef.current) {
        activeImageRef.current = null;
        store.setIsPictureActive(false);
        store.setActivePictureSrc(null);
        setImageOverlay(null);
        if (store.activeTab === 'picture_format') {
          store.setActiveTab('home');
        }
      }
    }

    const iconContainer = targetEl?.closest('.docx-inline-icon') as HTMLElement | null;
    if (iconContainer) {
      const sel = window.getSelection();
      const r = document.createRange();
      r.selectNode(iconContainer);
      sel?.removeAllRanges();
      sel?.addRange(r);
      lastSavedRangeRef.current = r.cloneRange();
    }

    if (isReadMode || !isSpellCheckEnabled || misspelledWords.length === 0) {
      if (spellPopover.isOpen) setSpellPopover((p) => ({ ...p, isOpen: false }));
      return;
    }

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
    updateFormattingFromSelection();
  };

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
    const editor = getActiveEditor();
    if (isFormatPainterActive && copiedStyle && editor) {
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
          syncContentFromPages(true);
        }
      }
      setFormatPainter(false, null);
    }
  };

  // Keyboard shortcuts and empty-page backspace handling
  const handleKeyDown = (e: React.KeyboardEvent, pageIndex: number) => {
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

    // Tab key handling: functional tab stop alignment on scale, table navigation, never jumping away from text
    if (e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();

      const sel = window.getSelection();
      const table = isSelectionInsideTable(sel);

      // 1. If inside a table, navigate cells like Word
      if (table) {
        let cell: HTMLTableCellElement | null = null;
        let node = sel?.anchorNode;
        while (node && node !== table) {
          if (node instanceof HTMLTableCellElement) {
            cell = node;
            break;
          }
          node = node.parentNode;
        }

        if (cell) {
          const allCells = Array.from(table.querySelectorAll('th, td')) as HTMLTableCellElement[];
          const curIndex = allCells.indexOf(cell);

          if (e.shiftKey) {
            // Move to previous cell
            if (curIndex > 0) {
              const prevCell = allCells[curIndex - 1];
              prevCell.focus();
              const r = document.createRange();
              r.selectNodeContents(prevCell);
              r.collapse(false);
              sel?.removeAllRanges();
              sel?.addRange(r);
            }
          } else {
            // Move to next cell or append row if at end
            if (curIndex < allCells.length - 1) {
              const nextCell = allCells[curIndex + 1];
              nextCell.focus();
              const r = document.createRange();
              r.selectNodeContents(nextCell);
              r.collapse(false);
              sel?.removeAllRanges();
              sel?.addRange(r);
            } else {
              // Word auto-creates new row at end of table
              const colsCount = table.rows[0]?.cells.length || 1;
              const newRow = table.insertRow();
              for (let i = 0; i < colsCount; i++) {
                const newCell = newRow.insertCell();
                newCell.innerHTML = '<br/>';
                newCell.style.padding = '8px 12px';
                newCell.style.border = '1px solid #CBD5E1';
              }
              const firstCell = newRow.cells[0];
              firstCell.focus();
              const r = document.createRange();
              r.selectNodeContents(firstCell);
              r.collapse(true);
              sel?.removeAllRanges();
              sel?.addRange(r);
              syncContentFromPages(true);
            }
          }
          return;
        }
      }

      // 2. Regular Text: Real functional Tab stop aligned to ruler scale
      const editor = pageEditorRefs.current[pageIndex];
      if (!editor || !sel || sel.rangeCount === 0) return;

      if (e.shiftKey) {
        // Shift+Tab: Outdent or remove leading tab stop
        document.execCommand('outdent', false);
        syncContentFromPages(true);
        return;
      }

      // Normal Tab: Calculate exact distance to next ruler tab stop
      const range = sel.getRangeAt(0);
      const editorRect = editor.getBoundingClientRect();
      const scale = metadata.zoom / 100;

      // Locate cursor horizontal position relative to left margin
      let cursorX = editorRect.left;
      const rects = range.getClientRects();
      if (rects.length > 0 && rects[0].left > 0) {
        cursorX = rects[0].left;
      } else {
        const probe = document.createElement('span');
        probe.textContent = '\uFEFF';
        range.insertNode(probe);
        const probeRect = probe.getBoundingClientRect();
        if (probeRect.left > 0) {
          cursorX = probeRect.left;
        }
        probe.remove();
        range.collapse(true);
      }

      const offsetPx = Math.max(0, (cursorX - editorRect.left) / scale);
      const currentInches = offsetPx / 96;

      // Get tab stops from document store
      const store = useDocumentStore.getState();
      const customStopsAhead = (store.tabStops || [])
        .map((t) => t.positionInches)
        .filter((p) => p > currentInches + 0.04)
        .sort((a, b) => a - b);

      let targetInches: number;
      if (customStopsAhead.length > 0) {
        targetInches = customStopsAhead[0];
      } else {
        // Fall back to default 0.5" tab stop intervals
        targetInches = Math.floor((currentInches + 0.04) / 0.5 + 1) * 0.5;
      }

      const tabWidthInches = Math.max(0.12, targetInches - currentInches);

      const tabSpan = document.createElement('span');
      tabSpan.className = 'docx-tab';
      tabSpan.contentEditable = 'false';
      tabSpan.setAttribute('data-tab', 'true');
      tabSpan.setAttribute('data-target-pos', targetInches.toFixed(2));
      tabSpan.style.cssText = `display: inline-block; width: ${tabWidthInches.toFixed(3)}in; min-width: ${tabWidthInches.toFixed(3)}in; white-space: pre; user-select: none; cursor: text;`;
      tabSpan.innerHTML = '&nbsp;';

      range.deleteContents();
      range.insertNode(tabSpan);

      const nextRange = document.createRange();
      nextRange.setStartAfter(tabSpan);
      nextRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nextRange);
      lastSavedRangeRef.current = nextRange.cloneRange();

      syncContentFromPages(true);
      updateFormattingFromSelection();
      return;
    }

    // Backspace / Delete: Check if deleting an icon, tab stop, or column break
    if (e.key === 'Backspace' || e.key === 'Delete') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);

        // Case 1: Non-collapsed selection containing or touching docx-inline-icon, docx-tab, or column-break
        if (!range.collapsed) {
          const fragment = range.cloneContents();
          if (fragment.querySelector('.docx-inline-icon, .docx-tab, .docx-column-break')) {
            e.preventDefault();
            range.deleteContents();
            syncContentFromPages(true);
            return;
          }
        }

        // Case 2: Backspace with collapsed cursor immediately after an icon or tab
        if (e.key === 'Backspace' && range.collapsed) {
          let nodeToDelete: HTMLElement | null = null;

          if (range.startOffset === 0) {
            const container = range.startContainer;
            if (
              container.previousSibling instanceof HTMLElement &&
              (container.previousSibling.classList.contains('docx-inline-icon') ||
                container.previousSibling.classList.contains('docx-tab') ||
                container.previousSibling.classList.contains('docx-column-break'))
            ) {
              nodeToDelete = container.previousSibling;
            } else if (
              container.parentElement?.previousElementSibling instanceof HTMLElement &&
              (container.parentElement.previousElementSibling.classList.contains('docx-inline-icon') ||
                container.parentElement.previousElementSibling.classList.contains('docx-tab'))
            ) {
              nodeToDelete = container.parentElement.previousElementSibling;
            }
          } else if (range.startContainer.nodeType === Node.ELEMENT_NODE) {
            const child = (range.startContainer as Element).childNodes[range.startOffset - 1];
            if (
              child instanceof HTMLElement &&
              (child.classList.contains('docx-inline-icon') ||
                child.classList.contains('docx-tab') ||
                child.classList.contains('docx-column-break'))
            ) {
              nodeToDelete = child;
            }
          } else if (range.startContainer.nodeType === Node.TEXT_NODE) {
            const text = range.startContainer.nodeValue || '';
            const beforeText = text.slice(0, range.startOffset);
            if (/^[\s\u00A0]*$/.test(beforeText)) {
              const prev = range.startContainer.previousSibling;
              if (
                prev instanceof HTMLElement &&
                (prev.classList.contains('docx-inline-icon') ||
                  prev.classList.contains('docx-tab') ||
                  prev.classList.contains('docx-column-break'))
              ) {
                nodeToDelete = prev;
                range.startContainer.nodeValue = text.slice(range.startOffset);
              }
            }
          }

          if (!nodeToDelete) {
            const anchor = sel.anchorNode;
            const parentIcon = (anchor instanceof HTMLElement ? anchor : anchor?.parentElement)?.closest(
              '.docx-inline-icon, .docx-tab'
            ) as HTMLElement | null;
            if (parentIcon) {
              nodeToDelete = parentIcon;
            }
          }

          if (nodeToDelete) {
            e.preventDefault();
            nodeToDelete.remove();
            syncContentFromPages(true);
            return;
          }
        }

        // Case 3: Delete key with collapsed cursor immediately before an icon or tab
        if (e.key === 'Delete' && range.collapsed) {
          let nodeToDelete: HTMLElement | null = null;
          if (range.startContainer.nodeType === Node.ELEMENT_NODE) {
            const child = (range.startContainer as Element).childNodes[range.startOffset];
            if (
              child instanceof HTMLElement &&
              (child.classList.contains('docx-inline-icon') ||
                child.classList.contains('docx-tab') ||
                child.classList.contains('docx-column-break'))
            ) {
              nodeToDelete = child;
            }
          } else if (range.startContainer.nodeType === Node.TEXT_NODE) {
            const text = range.startContainer.nodeValue || '';
            const afterText = text.slice(range.startOffset);
            if (/^[\s\u00A0]*$/.test(afterText)) {
              const next = range.startContainer.nextSibling;
              if (
                next instanceof HTMLElement &&
                (next.classList.contains('docx-inline-icon') ||
                  next.classList.contains('docx-tab') ||
                  next.classList.contains('docx-column-break'))
              ) {
                nodeToDelete = next;
              }
            }
          }
          if (nodeToDelete) {
            e.preventDefault();
            nodeToDelete.remove();
            syncContentFromPages(true);
            return;
          }
        }
      }
    }

    // Backspacing on an empty page deletes the page sheet and focuses the previous page
    if (e.key === 'Backspace' && pageIndex > 0) {
      const editor = pageEditorRefs.current[pageIndex];
      const text = editor ? editor.innerText.replace(/[\s\u00A0\u200B\n\r]/g, '') : '';
      const hasMedia = editor
        ? Boolean(
            editor.querySelector(
              'img, table, svg, iframe, .docx-smartart-container, .docx-chart-container, .docx-inline-icon'
            )
          )
        : false;
      const isBlankPage = text.length === 0 && !hasMedia;

      let isAtStart = false;
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && sel.isCollapsed && editor) {
        const range = sel.getRangeAt(0);
        if (range.startOffset === 0) {
          let node: Node | null = range.startContainer;
          while (node && node !== editor && !node.previousSibling) {
            node = node.parentNode;
          }
          if (node === editor || (node && !node.previousSibling)) {
            isAtStart = true;
          }
        }
      }

      if (isBlankPage || isAtStart) {
        e.preventDefault();
        e.stopPropagation();

        const prevIdx = pageIndex - 1;
        const carryHtml = !isBlankPage && editor ? editor.innerHTML : '';

        // Remove page from state
        const updatedPages = pages.filter((_, idx) => idx !== pageIndex);
        const finalPages = updatedPages.length > 0 ? updatedPages : ['<p><br/></p>'];

        pageEditorRefs.current.splice(pageIndex, 1);
        setPages(finalPages);
        setTotalPages(finalPages.length);
        activePageIndexRef.current = prevIdx;
        setCurrentPage(prevIdx + 1);

        // Immediately update store content so old page cannot revive
        const joined = finalPages.join(CANONICAL_PAGE_BREAK);
        isUpdatingFromStoreRef.current = true;
        setContent(joined, true);
        isUpdatingFromStoreRef.current = false;

        setTimeout(() => {
          const targetPrev = pageEditorRefs.current[prevIdx];
          if (targetPrev) {
            if (carryHtml) {
              targetPrev.innerHTML += carryHtml;
              const newJoined = finalPages
                .map((p, idx) => (idx === prevIdx ? targetPrev.innerHTML : p))
                .join(CANONICAL_PAGE_BREAK);
              setContent(newJoined, true);
            }
            targetPrev.focus();
            const r = document.createRange();
            r.selectNodeContents(targetPrev);
            r.collapse(false);
            const s = window.getSelection();
            s?.removeAllRanges();
            s?.addRange(r);
          }
        }, 30);
        return;
      }
    }
  };

  const totalPagesCount = pages.length;

  // Web Layout View Mode Render: Continuous responsive document view without paper breaks
  if (viewMode === 'web') {
    const viewportMaxWidth =
      webViewport === 'tablet'
        ? 'max-w-3xl'
        : webViewport === 'mobile'
        ? 'max-w-md'
        : webViewport === 'fluid'
        ? 'w-full max-w-full'
        : 'max-w-5xl';

    return (
      <div
        className={`flex-1 overflow-auto flex flex-col items-center transition-colors relative ${
          isDarkCanvas ? 'bg-[#1E1E1E]' : 'bg-[#EAE8E5]'
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            webEditorRef.current?.focus();
          }
        }}
      >
        {/* Sticky Web Layout Toolbar */}
        <WebLayoutToolbar
          webViewport={webViewport}
          setWebViewport={setWebViewport}
          onReturnToPrintView={() => setViewMode('print')}
        />

        {/* Continuous Web Page Area */}
        <div className={`w-full flex-1 flex justify-center p-6 sm:p-10 ${viewportMaxWidth} transition-all duration-200`}>
          <div
            className={`w-full bg-white rounded-xl shadow-md border border-slate-200/80 p-8 sm:p-12 min-h-[85vh] relative text-slate-800 ${
              isDarkCanvas ? 'bg-[#252526] text-zinc-100 border-zinc-700' : 'bg-white text-slate-800'
            }`}
          >
            <div
              ref={(el) => {
                webEditorRef.current = el;
                if (el && !el.hasAttribute('data-initialized')) {
                  el.innerHTML = content.replace(PAGE_BREAK_REGEX, '');
                  el.setAttribute('data-initialized', 'true');
                }
              }}
              contentEditable={!isReadMode}
              suppressContentEditableWarning
              onInput={handleWebInput}
              onBlur={() => {
                if (webInputDebounceTimerRef.current) {
                  clearTimeout(webInputDebounceTimerRef.current);
                }
                if (webEditorRef.current) {
                  setContent(webEditorRef.current.innerHTML, false);
                }
              }}
              onClick={handleEditorClick}
              onContextMenu={handleContextMenu}
              onKeyUp={updateFormattingFromSelection}
              onMouseUp={handleMouseUp}
              onKeyDown={(e) => handleKeyDown(e, 0)}
              className="document-editor-content outline-none text-[11pt] leading-relaxed selection:bg-[#B4D5FE] min-h-[600px]"
              style={{
                fontFamily: 'Aptos, Calibri, Arial, sans-serif',
              }}
            />

            {/* SmartArt overlay in Web layout */}
            {smartArtOverlay && (
              <SmartArtOverlay
                overlay={smartArtOverlay}
                onResizeStart={handleSmartArtResizeStart}
                onToggleTextPane={() => useDocumentStore.getState().toggleSmartArtTextPane()}
                onOpenLayoutsGallery={() => useDocumentStore.getState().setSmartArtGalleryOpen(true)}
                onDelete={() => {
                  if (activeSmartArtRef.current?.parentNode) {
                    activeSmartArtRef.current.parentNode.removeChild(activeSmartArtRef.current);
                    activeSmartArtRef.current = null;
                    useDocumentStore.getState().setIsSmartArtActive(false);
                    setSmartArtOverlay(null);
                    handleWebInput();
                  }
                }}
              />
            )}

            {/* Interactive Resize Handles Overlay for Image in Web layout */}
            {imageOverlay && (
              <ImageOverlay
                overlay={imageOverlay}
                onResizeStart={handleImageResizeStart}
                onDragStart={handleImageDragStart}
                onOpenCrop={() => useDocumentStore.getState().setCropDialogOpen(true)}
                onOpenPictureFormat={() => useDocumentStore.getState().setActiveTab('picture_format')}
                onDelete={() => {
                  if (activeImageRef.current?.parentNode) {
                    activeImageRef.current.parentNode.removeChild(activeImageRef.current);
                    activeImageRef.current = null;
                    useDocumentStore.getState().setIsPictureActive(false);
                    setImageOverlay(null);
                    handleWebInput();
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 overflow-auto flex flex-col items-center p-8 transition-colors relative ${
        isDarkCanvas ? 'bg-[#201F1E]' : 'bg-[#EAE8E5]'
      } ${isFormatPainterActive ? 'format-painter-active' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const ed = getActiveEditor();
          ed?.focus();
        }
      }}
    >
      {/* Zoom transform spacer for all multi-page sheets */}
      <div
        style={{
          width: `${Math.max(scaledWidth, pageWidthPx * 0.8)}px`,
          minHeight: `${(scaledHeight + 36) * totalPagesCount + 60}px`,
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
          className="document-page-container transition-transform duration-75 ease-out flex flex-col items-center"
        >
          {/* Dynamic Theme & Document Formatting CSS */}
          {(() => {
            const activeTheme = OFFICE_THEMES.find((t) => t.id === metadata.theme) || OFFICE_THEMES[0];
            const activePalette = COLOR_PALETTES.find((p) => p.id === metadata.colorPalette);
            const themePrimaryColor = activePalette ? activePalette.colors[0] : activeTheme.primaryColor;
            const themeHeadingFont = activeTheme.headingFont;
            const activeSpacing = PARAGRAPH_SPACING_PRESETS.find((s) => s.id === metadata.paragraphSpacing) || PARAGRAPH_SPACING_PRESETS[3];
            return (
              <style>{`
                .document-editor-content h1 {
                  color: ${themePrimaryColor} !important;
                  font-family: ${themeHeadingFont} !important;
                }
                .document-editor-content h2 {
                  color: ${themePrimaryColor} !important;
                  font-family: ${themeHeadingFont} !important;
                }
                .document-editor-content h3 {
                  color: ${themePrimaryColor} !important;
                  font-family: ${themeHeadingFont} !important;
                }
                .document-editor-content p {
                  margin-top: ${activeSpacing.beforePt}pt;
                  margin-bottom: ${activeSpacing.afterPt}pt;
                  line-height: ${activeSpacing.lineHeight};
                }
              `}</style>
            );
          })()}

          {/* Render each discrete paper sheet */}
          {pages.map((pageHtml, pageIndex) => {
            const pageNum = pageIndex + 1;
            const isPageActive = activePageIndexRef.current === pageIndex;

            return (
              <div
                key={pageIndex}
                className={`document-page border border-[#D2D0CE] relative text-slate-800 shadow-md mb-8 transition-shadow duration-150 flex flex-col ${
                  isPageActive ? 'ring-2 ring-[#185ABD]/40 shadow-lg' : 'hover:shadow-md'
                }`}
                style={{
                  width: `${pageWidthPx}px`,
                  minHeight: `${pageMinHeightPx}px`,
                  height: `${pageMinHeightPx}px`,
                  backgroundColor: metadata.pageColor || '#FFFFFF',
                  paddingTop: `${metadata.margins.top}in`,
                  paddingBottom: `${metadata.margins.bottom}in`,
                  paddingLeft: `${metadata.margins.left}in`,
                  paddingRight: `${metadata.margins.right}in`,
                  overflow: 'hidden',
                  contentVisibility: isPageActive ? 'visible' : 'auto',
                  containIntrinsicSize: `${pageWidthPx}px ${pageMinHeightPx}px`,
                }}
                onClick={() => {
                  activePageIndexRef.current = pageIndex;
                  setCurrentPage(pageNum);
                }}
              >
              {(() => {
                const pageBorder = metadata.pageBorder;
                const hasBorder = Boolean(
                  pageBorder &&
                  pageBorder.enabled &&
                  pageBorder.style !== 'none' &&
                  (pageBorder.applyTo === 'all_pages' ||
                    (pageBorder.applyTo === 'first_page' && pageIndex === 0) ||
                    (pageBorder.applyTo === 'except_first' && pageIndex > 0))
                );

                if (!hasBorder || !pageBorder) return null;

                return (
                  <div
                    className="page-border-frame pointer-events-none absolute select-none"
                    style={{
                      top: `${pageBorder.distancePt || 18}pt`,
                      bottom: `${pageBorder.distancePt || 18}pt`,
                      left: `${pageBorder.distancePt || 18}pt`,
                      right: `${pageBorder.distancePt || 18}pt`,
                      borderTop: pageBorder.edges.top
                        ? `${pageBorder.widthPt}pt ${pageBorder.lineStyle} ${pageBorder.color}`
                        : 'none',
                      borderBottom: pageBorder.edges.bottom
                        ? `${pageBorder.widthPt}pt ${pageBorder.lineStyle} ${pageBorder.color}`
                        : 'none',
                      borderLeft: pageBorder.edges.left
                        ? `${pageBorder.widthPt}pt ${pageBorder.lineStyle} ${pageBorder.color}`
                        : 'none',
                      borderRight: pageBorder.edges.right
                        ? `${pageBorder.widthPt}pt ${pageBorder.lineStyle} ${pageBorder.color}`
                        : 'none',
                      boxShadow: pageBorder.style === 'shadow' ? '5px 5px 0px rgba(0,0,0,0.25)' : undefined,
                      borderStyle: pageBorder.style === '3d' ? 'inset' : pageBorder.lineStyle,
                      zIndex: 2,
                    }}
                  />
                );
              })()}

            {/* Page Watermark Layer */}
              {metadata.watermark && metadata.watermark.enabled && metadata.watermark.text && (
                <div
                  className="page-watermark-overlay pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden z-1"
                  style={{ opacity: metadata.watermark.opacity ?? 0.15 }}
                >
                  <span
                    style={{
                      fontSize: `${metadata.watermark.fontSize || 72}pt`,
                      fontFamily: metadata.watermark.font || 'Calibri, Arial, sans-serif',
                      color: metadata.watermark.color || '#94A3B8',
                      fontWeight: 700,
                      transform: `rotate(${metadata.watermark.layout === 'horizontal' ? 0 : -45}deg)`,
                      whiteSpace: 'nowrap',
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {metadata.watermark.text}
                  </span>
                </div>
              )}

            {/* Header Zone */}
            <PageHeader
              pageIndex={pageIndex}
              pageNum={pageNum}
              totalPagesCount={totalPagesCount}
              metadata={metadata}
            />

            {/* Main Content Area for this Page */}
            <div
              ref={(el) => {
                pageEditorRefs.current[pageIndex] = el;
                if (el && !el.hasAttribute('data-initialized')) {
                  el.innerHTML = pageHtml;
                  el.setAttribute('data-initialized', 'true');
                }
              }}
              contentEditable={!isReadMode}
              suppressContentEditableWarning
              onFocus={() => {
                activePageIndexRef.current = pageIndex;
                setCurrentPage(pageNum);
              }}
              onInput={() => handlePageInput(pageIndex)}
              onBlur={() => handlePageBlur(pageIndex)}
              onClick={(e) => {
                activePageIndexRef.current = pageIndex;
                setCurrentPage(pageNum);
                handleEditorClick(e);
              }}
              onContextMenu={handleContextMenu}
              onKeyUp={updateFormattingFromSelection}
              onMouseUp={handleMouseUp}
              onKeyDown={(e) => handleKeyDown(e, pageIndex)}
              className={`document-editor-content flex-1 outline-none text-slate-800 text-[11pt] leading-relaxed selection:bg-[#B4D5FE] ${
                isReadMode ? 'cursor-default select-text read-mode-view' : 'cursor-text'
              } ${showFormattingMarks && !isReadMode ? 'show-formatting-marks' : ''}`}
              style={{
                fontFamily: 'Aptos, Calibri, Arial, sans-serif',
                overflowY: 'hidden',
                height: '100%',
                minHeight: 0,
                columnCount: metadata.columns && metadata.columns > 1 ? metadata.columns : undefined,
                columnGap: metadata.columns && metadata.columns > 1 ? (metadata.columnGap || '0.5in') : undefined,
                columnRule: metadata.columns && metadata.columns > 1 && metadata.columnLineBetween !== false ? '1px solid #CBD5E1' : undefined,
                columnFill: metadata.columns && metadata.columns > 1 ? 'auto' : undefined,
                hyphens: metadata.hyphenation === 'automatic' ? 'auto' : undefined,
              }}
            />

            {/* Interactive Resize Handles Overlay for SmartArt */}
            {smartArtOverlay && (
              <SmartArtOverlay
                overlay={smartArtOverlay}
                onResizeStart={handleSmartArtResizeStart}
                onToggleTextPane={() => useDocumentStore.getState().toggleSmartArtTextPane()}
                onOpenLayoutsGallery={() => useDocumentStore.getState().setSmartArtGalleryOpen(true)}
                onDelete={() => {
                  if (activeSmartArtRef.current?.parentNode) {
                    activeSmartArtRef.current.parentNode.removeChild(activeSmartArtRef.current);
                    activeSmartArtRef.current = null;
                    useDocumentStore.getState().setIsSmartArtActive(false);
                    setSmartArtOverlay(null);
                    syncContentFromPages(true);
                  }
                }}
              />
            )}

            {/* Interactive Resize Handles Overlay for Image in Page layout */}
            {imageOverlay && (
              <ImageOverlay
                overlay={imageOverlay}
                onResizeStart={handleImageResizeStart}
                onDragStart={handleImageDragStart}
                onOpenCrop={() => useDocumentStore.getState().setCropDialogOpen(true)}
                onOpenPictureFormat={() => useDocumentStore.getState().setActiveTab('picture_format')}
                onDelete={() => {
                  if (activeImageRef.current?.parentNode) {
                    activeImageRef.current.parentNode.removeChild(activeImageRef.current);
                    activeImageRef.current = null;
                    useDocumentStore.getState().setIsPictureActive(false);
                    setImageOverlay(null);
                    syncContentFromPages(true);
                  }
                }}
              />
            )}

            {/* Footer Zone with Dynamic Page Numbering */}
            <PageFooter
              pageIndex={pageIndex}
              pageNum={pageNum}
              totalPagesCount={totalPagesCount}
              metadata={metadata}
              onOpenPageNumberModal={() => useDocumentStore.getState().setPageNumberModalOpen(true)}
            />
          </div>
            );
          })}
        </div>
      </div>

      {/* Fixed Word-style Proofing & Dictionary Panel */}
      <SpellingPopover
        spellPopover={spellPopover}
        spellPopoverRef={spellPopoverRef}
        onClose={() => setSpellPopover((p) => ({ ...p, isOpen: false }))}
        onReplaceWord={(word, replacement, all) => {
          replaceDocumentWord(word, replacement, all);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
        }}
        onIgnoreOnce={(word) => {
          ignoreOnce(word);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
        }}
        onIgnoreAll={(word) => {
          ignoreAll(word);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
        }}
        onAddToDictionary={(word) => {
          addToDictionary(word);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
        }}
        onOpenSpellingDialog={() => {
          setSpellPopover((p) => ({ ...p, isOpen: false }));
          useDocumentStore.getState().setSpellingDialogOpen(true);
        }}
      />
    </div>
  );
});

DocumentCanvas.displayName = 'DocumentCanvas';
