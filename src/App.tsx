/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect, useCallback, Suspense } from 'react';
import { WindowsTitlebar } from './components/desktop/WindowsTitlebar';
import { OfficeRibbon } from './components/ribbon/OfficeRibbon';
import { HorizontalRuler } from './components/canvas/HorizontalRuler';
import { DocumentCanvas, DocumentCanvasHandle } from './components/canvas/DocumentCanvas';
import { SecondarySplitPane } from './components/canvas/SecondarySplitPane';
import { DocumentTabsSidebar } from './components/tabs/DocumentTabsSidebar';
import { StatusBar } from './components/statusbar/StatusBar';
import { BookOpen, Lock } from 'lucide-react';
import { useDocumentStore } from './store/documentStore';
import { useAutoSave } from './hooks/useAutoSave';
import { useDocxOpener } from './hooks/useDocxOpener';
import { TauriDocxService } from './services/tauriDocxService';
import { AiGeneratingPopup } from './components/canvas/AiGeneratingPopup';
import { initUniversalNumberScrubber } from './utils/numberScrubber';
import { CustomColorEditorModal } from './components/shared/CustomColorEditorModal';

import { BackstageView } from './components/backstage/BackstageView';

// Lazy-loaded heavy components (loaded only on demand or background idle to accelerate initial load time)
const CopilotDrawer = React.lazy(() =>
  import('./components/copilot/CopilotDrawer').then((m) => ({ default: m.CopilotDrawer }))
);
const SelectionPane = React.lazy(() =>
  import('./components/dialogs/SelectionPane').then((m) => ({ default: m.SelectionPane }))
);
const TranslatorPane = React.lazy(() =>
  import('./components/dialogs/TranslatorPane').then((m) => ({ default: m.TranslatorPane }))
);
const ReviewingPane = React.lazy(() =>
  import('./components/review/ReviewingPane').then((m) => ({ default: m.ReviewingPane }))
);
const AppDialogContainer = React.lazy(() =>
  import('./components/dialogs/AppDialogContainer').then((m) => ({ default: m.AppDialogContainer }))
);
const NavigationPane = React.lazy(() =>
  import('./components/navigation/NavigationPane').then((m) => ({ default: m.NavigationPane }))
);

export default function App() {
  useAutoSave();
  useDocxOpener();

  const isOpeningStartupFile = useDocumentStore((state) => state.isOpeningStartupFile);
  const isOpeningStartupFileRef = useRef(isOpeningStartupFile);
  isOpeningStartupFileRef.current = isOpeningStartupFile;

  // Native Tauri splash screen dismissal (Word-like smooth swap to main window once ready)
  useEffect(() => {
    let hasDismissed = false;

    const dismissSplash = async () => {
      if (hasDismissed) return;
      if (isOpeningStartupFileRef.current) return;
      hasDismissed = true;

      try {
        if ((window as any).__TAURI_INTERNALS__?.invoke) {
          await (window as any).__TAURI_INTERNALS__.invoke('close_splashscreen');
        } else if ((window as any).__TAURI__?.core?.invoke) {
          await (window as any).__TAURI__.core.invoke('close_splashscreen');
        }
      } catch (_) {}

      const splash = document.getElementById('splash-screen');
      if (splash) {
        splash.classList.add('splash-fade-out');
        setTimeout(() => splash.remove(), 400);
      }
    };

    // Minimum display duration (1200ms) for smooth Word-like visual branding
    const minTimer = setTimeout(() => {
      if (!isOpeningStartupFileRef.current) {
        dismissSplash();
      }
    }, 1200);

    // Hard fallback timeout (7s) in case of any stalled native file I/O
    const maxTimer = setTimeout(() => {
      isOpeningStartupFileRef.current = false;
      dismissSplash();
    }, 7000);

    const handleSkip = () => {
      if (!isOpeningStartupFileRef.current) {
        dismissSplash();
      }
    };

    window.addEventListener('keydown', handleSkip);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
      window.removeEventListener('keydown', handleSkip);
    };
  }, []);

  // When cold-start file loading transitions from true -> false, dismiss splash screen smoothly
  const prevOpeningStartupFileRef = useRef(isOpeningStartupFile);
  useEffect(() => {
    if (prevOpeningStartupFileRef.current && !isOpeningStartupFile) {
      // Double RAF guarantees the canvas has painted the pages of the opened docx
      requestAnimationFrame(() => {
        requestAnimationFrame(async () => {
          try {
            if ((window as any).__TAURI_INTERNALS__?.invoke) {
              await (window as any).__TAURI_INTERNALS__.invoke('close_splashscreen');
            } else if ((window as any).__TAURI__?.core?.invoke) {
              await (window as any).__TAURI__.core.invoke('close_splashscreen');
            }
          } catch (_) {}

          const splash = document.getElementById('splash-screen');
          if (splash && !splash.classList.contains('splash-fade-out')) {
            splash.classList.add('splash-fade-out');
            setTimeout(() => splash.remove(), 400);
          }
        });
      });
    }
    prevOpeningStartupFileRef.current = isOpeningStartupFile;
  }, [isOpeningStartupFile]);

  const canvasRef = useRef<DocumentCanvasHandle>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [selectedText, setSelectedText] = useState('');
  const isLinkModalOpen = useDocumentStore((state) => state.isLinkModalOpen);
  const setLinkModalOpen = useDocumentStore((state) => state.setLinkModalOpen);
  const linkModalInitialUrl = useDocumentStore((state) => state.linkModalInitialUrl);
  const linkModalInitialText = useDocumentStore((state) => state.linkModalInitialText);
  const isReadMode = useDocumentStore((state) => state.isReadMode);
  const setReadMode = useDocumentStore((state) => state.setReadMode);
  const isRulerVisible = useDocumentStore((state) => state.isRulerVisible);
  const isSplitWindowActive = useDocumentStore((state) => state.isSplitWindowActive);
  const splitOrientation = useDocumentStore((state) => state.splitOrientation);
  const isSynchronousScrolling = useDocumentStore((state) => state.isSynchronousScrolling);
  const splitRatio = useDocumentStore((state) => state.splitRatio);
  const setSplitRatio = useDocumentStore((state) => state.setSplitRatio);
  const setContent = useDocumentStore((state) => state.setContent);
  const isBackstageOpen = useDocumentStore((state) => state.isBackstageOpen);
  const isCopilotOpen = useDocumentStore((state) => state.isCopilotOpen);
  const isSelectionPaneOpen = useDocumentStore((state) => state.isSelectionPaneOpen);
  const isTranslatorPaneOpen = useDocumentStore((state) => state.isTranslatorPaneOpen);
  const isNavigationPaneVisible = useDocumentStore((state) => state.isNavigationPaneVisible);
  const isReviewingPaneOpen = useDocumentStore((state) => state.isReviewingPaneOpen);
  const isDocumentProtected = useDocumentStore((state) => state.isDocumentProtected);
  const isDocumentEncrypted = useDocumentStore((state) => state.isDocumentEncrypted);
  const setRestrictEditingDialogOpen = useDocumentStore((state) => state.setRestrictEditingDialogOpen);

  const splitContainerRef = useRef<HTMLDivElement>(null);
  const [isDraggingSplitter, setIsDraggingSplitter] = useState(false);

  const handleStartDrag = (e: React.MouseEvent, orientation: 'vertical' | 'horizontal') => {
    e.preventDefault();
    setIsDraggingSplitter(true);
    document.body.style.cursor = orientation === 'vertical' ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';

    const container = splitContainerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();

    const onMouseMove = (ev: MouseEvent) => {
      if (orientation === 'vertical') {
        const currentX = ev.clientX - rect.left;
        const ratio = (currentX / rect.width) * 100;
        setSplitRatio(Math.max(15, Math.min(85, Math.round(ratio))));
      } else {
        const currentY = ev.clientY - rect.top;
        const ratio = (currentY / rect.height) * 100;
        setSplitRatio(Math.max(15, Math.min(85, Math.round(ratio))));
      }
    };

    const onMouseUp = () => {
      setIsDraggingSplitter(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Universal Double-Headed Cursor & Click-and-Drag Stepper for all numeric value fields
  useEffect(() => {
    return initUniversalNumberScrubber();
  }, []);

  // Listen for Tab shortcuts (Ctrl+T, Ctrl+W, Ctrl+Tab), Ctrl+K (Link Dialog), Ctrl+S (Save DOCX), and Ctrl+P (Print Backstage)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't') {
        e.preventDefault();
        useDocumentStore.getState().openNewDocumentTab();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        const state = useDocumentStore.getState();
        state.closeDocumentTab(state.activeTabId);
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Tab') {
        e.preventDefault();
        const state = useDocumentStore.getState();
        const tabs = state.documentTabs || [];
        if (tabs.length > 1) {
          const currentIndex = tabs.findIndex((t) => t.id === state.activeTabId);
          const nextIndex = e.shiftKey
            ? (currentIndex - 1 + tabs.length) % tabs.length
            : (currentIndex + 1) % tabs.length;
          state.switchDocumentTab(tabs[nextIndex].id);
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLinkModalOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        useDocumentStore.getState().saveDocument();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.defaultPrevented) return;
        const target = e.target as HTMLElement | null;
        const isExternalInput =
          target &&
          (target.tagName === 'INPUT' ||
            (target.tagName === 'TEXTAREA' && !target.classList.contains('native-docx-caret-input')));
        if (!isExternalInput) {
          e.preventDefault();
          if (e.shiftKey) {
            useDocumentStore.getState().redo();
          } else {
            useDocumentStore.getState().undo();
          }
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (e.defaultPrevented) return;
        const target = e.target as HTMLElement | null;
        const isExternalInput =
          target &&
          (target.tagName === 'INPUT' ||
            (target.tagName === 'TEXTAREA' && !target.classList.contains('native-docx-caret-input')));
        if (!isExternalInput) {
          e.preventDefault();
          useDocumentStore.getState().redo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        useDocumentStore.getState().setBackstageOpen(true, 'print');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setLinkModalOpen]);

  // Global drag-and-drop file opening support with missing/empty file error dialog
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const file = e.dataTransfer?.files?.[0];
      if (!file) {
        useDocumentStore.getState().showMessageBox({
          title: 'Cannot Open File',
          message: 'The dropped file is not present or could not be accessed.',
          type: 'error',
        });
        return;
      }

      try {
        if (file.size === 0) {
          throw new Error('The dropped file is empty (0 bytes) or not present.');
        }
        const { importDocumentFile } = await import('./lib/importEngine');
        const result = await importDocumentFile(file);
        if (!result || !result.htmlContent || !result.htmlContent.trim()) {
          throw new Error('The document content could not be read or is not present.');
        }
        useDocumentStore.getState().loadDocument(result.title, result.htmlContent, {
          ...(result.metadata?.margins ? { margins: result.metadata.margins } : {}),
          ...(result.metadata?.orientation ? { orientation: result.metadata.orientation } : {}),
          ...(result.metadata?.pageSize ? { pageSize: result.metadata.pageSize as any } : {}),
          ...(result.metadata?.columns ? { columns: result.metadata.columns } : {}),
          ...(result.metadata?.columnLineBetween !== undefined ? { columnLineBetween: result.metadata.columnLineBetween } : {}),
          ...(result.metadata?.headerText !== undefined ? { headerText: result.metadata.headerText, showHeader: true } : {}),
          ...(result.metadata?.footerText !== undefined ? { footerText: result.metadata.footerText, showFooter: true } : {}),
          ...(result.metadata?.pageNumberFormat ? { pageNumberFormat: result.metadata.pageNumberFormat } : {}),
          ...(result.metadata?.pageNumberPosition ? { pageNumberPosition: result.metadata.pageNumberPosition } : {}),
          ...(result.metadata?.pageBorder ? { pageBorder: result.metadata.pageBorder } : {}),
        });
        if (result.metadata?.isProtected) {
          useDocumentStore.getState().setDocumentProtected(true);
        }
      } catch (err: any) {
        useDocumentStore.getState().showMessageBox({
          title: 'Cannot Open File',
          message: `The file "${file.name}" is not present, cannot be found, or could not be opened: ${err?.message || 'Unsupported format'}`,
          type: 'error',
        });
      }
    };

    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('drop', handleDrop);
    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('drop', handleDrop);
    };
  }, []);

  // Synchronous Scrolling between Split Panes
  useEffect(() => {
    if (!isSplitWindowActive || !isSynchronousScrolling) return;

    let isSyncing = false;
    let pane1El: HTMLElement | null = null;
    let pane2El: HTMLElement | null = null;
    let handleScroll1: (() => void) | null = null;
    let handleScroll2: (() => void) | null = null;

    const timer = setTimeout(() => {
      pane1El = document.getElementById('docx-canvas-scroll-container') as HTMLElement | null;
      pane2El = document.getElementById('docx-canvas-scroll-container-secondary') as HTMLElement | null;

      if (!pane1El || !pane2El) return;

      handleScroll1 = () => {
        if (isSyncing || !pane2El || !pane1El) return;
        isSyncing = true;
        const max1 = pane1El.scrollHeight - pane1El.clientHeight;
        const max2 = pane2El.scrollHeight - pane2El.clientHeight;
        if (max1 > 0 && max2 > 0) {
          const ratio = pane1El.scrollTop / max1;
          pane2El.scrollTop = Math.round(ratio * max2);
        } else {
          pane2El.scrollTop = pane1El.scrollTop;
        }
        const maxX1 = pane1El.scrollWidth - pane1El.clientWidth;
        const maxX2 = pane2El.scrollWidth - pane2El.clientWidth;
        if (maxX1 > 0 && maxX2 > 0) {
          const ratioX = pane1El.scrollLeft / maxX1;
          pane2El.scrollLeft = Math.round(ratioX * maxX2);
        } else {
          pane2El.scrollLeft = pane1El.scrollLeft;
        }
        requestAnimationFrame(() => {
          isSyncing = false;
        });
      };

      handleScroll2 = () => {
        if (isSyncing || !pane1El || !pane2El) return;
        isSyncing = true;
        const max1 = pane1El.scrollHeight - pane1El.clientHeight;
        const max2 = pane2El.scrollHeight - pane2El.clientHeight;
        if (max1 > 0 && max2 > 0) {
          const ratio = pane2El.scrollTop / max2;
          pane1El.scrollTop = Math.round(ratio * max1);
        } else {
          pane1El.scrollTop = pane2El.scrollTop;
        }
        const maxX1 = pane1El.scrollWidth - pane1El.clientWidth;
        const maxX2 = pane2El.scrollWidth - pane2El.clientWidth;
        if (maxX1 > 0 && maxX2 > 0) {
          const ratioX = pane2El.scrollLeft / maxX2;
          pane1El.scrollLeft = Math.round(ratioX * maxX1);
        } else {
          pane1El.scrollLeft = pane2El.scrollLeft;
        }
        requestAnimationFrame(() => {
          isSyncing = false;
        });
      };

      pane1El.addEventListener('scroll', handleScroll1, { passive: true });
      pane2El.addEventListener('scroll', handleScroll2, { passive: true });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (pane1El && handleScroll1) {
        pane1El.removeEventListener('scroll', handleScroll1);
      }
      if (pane2El && handleScroll2) {
        pane2El.removeEventListener('scroll', handleScroll2);
      }
    };
  }, [isSplitWindowActive, isSynchronousScrolling, splitOrientation, splitRatio]);

  // Ribbon Command Handlers
  const handleExecuteCommand = (command: string, value?: string) => {
    canvasRef.current?.executeCommand(command, value);
  };

  const handleInsertMergeField = (fieldName: string) => {
    canvasRef.current?.executeCommand('insertText', fieldName);
  };

  const handleInsertTable = (rows: number, cols: number, stylePreset?: string) => {
    canvasRef.current?.insertTable(rows, cols, stylePreset);
  };

  const handleFormatTable = (stylePreset: string) => {
    canvasRef.current?.formatTable(stylePreset);
  };

  const handleInsertTableRow = (position?: 'above' | 'below') => {
    canvasRef.current?.insertTableRow(position);
  };

  const handleInsertTableColumn = (position?: 'left' | 'right') => {
    canvasRef.current?.insertTableColumn(position);
  };

  const handleDeleteTableRow = () => {
    canvasRef.current?.deleteTableRow();
  };

  const handleDeleteTableColumn = () => {
    canvasRef.current?.deleteTableColumn();
  };

  const handleDeleteTable = () => {
    canvasRef.current?.deleteTable();
  };

  const handleMergeTableCells = () => {
    canvasRef.current?.mergeSelectedCells?.();
  };

  const handleSplitTableCell = () => {
    canvasRef.current?.splitTableCell?.();
  };

  const handleDistributeColumns = () => {
    canvasRef.current?.distributeColumnsEvenly?.();
  };

  const handleSetTableCellShading = (color: string) => {
    canvasRef.current?.setTableCellShading(color);
  };

  const handlePreviewWordArt = (preset: string) => {
    canvasRef.current?.previewWordArt(preset);
  };

  const handleInsertImageClick = () => {
    imageInputRef.current?.click();
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const src = event.target?.result as string;
        if (src) {
          canvasRef.current?.insertImage(src);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleInsertLink = () => {
    setLinkModalOpen(true);
  };

  const handleInsertBookmark = (name: string) => {
    canvasRef.current?.insertBookmark?.(name);
  };

  const handleInsertComment = (commentText: string, author?: string) => {
    canvasRef.current?.insertComment?.(commentText, author);
  };

  const handlePageBreak = (style?: 'dotted' | 'solid') => {
    canvasRef.current?.insertPageBreak(style);
  };

  const handleUpdateTableStyleOptions = (options: any) => {
    canvasRef.current?.updateTableStyleOptions(options);
  };

  const handleSetTableThemeColor = (color: string) => {
    canvasRef.current?.setTableThemeColor(color);
  };

  const handleSetTableCellAlignment = (align: string) => {
    canvasRef.current?.setTableCellAlignment(align);
  };

  const handleSetTableBorders = (borderType: string) => {
    canvasRef.current?.setTableBorders(borderType);
  };

  const handleInsertBlankPage = () => {
    canvasRef.current?.insertBlankPage();
  };

  const handleInsertTextBox = (style?: string) => {
    canvasRef.current?.insertTextBox(style);
  };

  const handleInsertWordArt = (preset?: string) => {
    canvasRef.current?.insertWordArt(preset);
  };

  const handleInsertCodeBlock = (codeText?: string, language?: string) => {
    canvasRef.current?.insertCodeBlock?.(codeText, language);
  };

  // Home Tab Advanced Feature Handlers
  const handleChangeCase = (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => {
    canvasRef.current?.changeCase(type);
  };

  const handleClearFormatting = () => {
    canvasRef.current?.clearFormatting();
  };

  const handleSortParagraphs = (ascending = true) => {
    canvasRef.current?.sortParagraphs(ascending);
  };

  const handleApplyStyle = (styleName: string) => {
    canvasRef.current?.applyStyle(styleName);
  };

  const handleSetUnderlineStyle = (style: string, color?: string) => {
    canvasRef.current?.setUnderlineStyle(style, color);
  };

  const handleSetParagraphShading = (color: string) => {
    canvasRef.current?.setParagraphShading(color);
  };

  const handleSetParagraphBorder = (borderType: string) => {
    canvasRef.current?.setParagraphBorder(borderType);
  };

  const handleSetTextEffect = (effectType: string) => {
    canvasRef.current?.setTextEffect(effectType);
  };

  const handleCopyFormatting = () => {
    canvasRef.current?.copyFormatting();
  };

  const handleSelectCurrentBlock = () => {
    canvasRef.current?.selectCurrentBlock();
  };

  const handleCut = () => {
    canvasRef.current?.cut();
  };

  const handleCopy = () => {
    canvasRef.current?.copy();
  };

  const handlePaste = (mode?: 'source' | 'merge' | 'text') => {
    canvasRef.current?.paste(mode);
  };

  const handlePreviewFont = (fontFamily: string) => {
    canvasRef.current?.previewFont(fontFamily);
  };

  const handlePreviewFontSize = (fontSize: string) => {
    canvasRef.current?.previewFontSize(fontSize);
  };

  const handlePreviewStyle = (styleName: string) => {
    canvasRef.current?.previewStyle(styleName);
  };

  const handleRevertPreview = () => {
    canvasRef.current?.revertPreview();
  };

  // Find & Replace Handlers
  const handleFind = useCallback(
    (
      query: string,
      matchCase: boolean,
      forward: boolean = true,
      wholeWord: boolean = false,
      useWildcards: boolean = false
    ) => {
      if (!query) {
        canvasRef.current?.clearSearch?.();
        return;
      }
      if (canvasRef.current?.findText) {
        canvasRef.current.findText(query, matchCase, forward, wholeWord, useWildcards);
      } else if (typeof window !== 'undefined' && 'find' in window) {
        // Browser native window.find
        // @ts-ignore
        window.find(query, matchCase, false, true, wholeWord, false, false);
      }
    },
    []
  );

  const handleFindNext = useCallback((forward: boolean = true) => {
    if (canvasRef.current?.findNext) {
      canvasRef.current.findNext(forward);
    }
  }, []);

  const handleClearSearch = useCallback(() => {
    canvasRef.current?.clearSearch?.();
  }, []);

  const handleReplace = useCallback(
    (
      findText: string,
      replaceText: string,
      replaceAll: boolean,
      matchCase: boolean,
      wholeWord: boolean = false,
      useWildcards: boolean = false
    ): { count: number } => {
      if (!findText) return { count: 0 };

      if (canvasRef.current?.replaceText) {
        const res = canvasRef.current.replaceText(findText, replaceText, replaceAll, matchCase, wholeWord, useWildcards);
        return typeof res === 'object' && res !== null && 'count' in res ? res : { count: Number(res) || 0 };
      } else {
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
        const flags = matchCase ? (replaceAll ? 'g' : '') : (replaceAll ? 'gi' : 'i');
        const regex = new RegExp(pattern, flags);
        const docContent = useDocumentStore.getState().content;
        let count = 0;
        if (replaceAll) {
          const matches = docContent.match(new RegExp(pattern, matchCase ? 'g' : 'gi'));
          count = matches ? matches.length : 0;
        } else {
          count = regex.test(docContent) ? 1 : 0;
        }
        const newContent = docContent.replace(regex, replaceText);
        setContent(newContent);
        return { count };
      }
    },
    [setContent]
  );

  const handleInsertHtml = (html: string) => {
    if (html.includes('doc-drawing-wrapper') || html.includes('Drawing Canvas')) {
      const match = html.match(/src="([^"]+)"/);
      if (match && match[1]) {
        canvasRef.current?.insertDrawing?.(match[1], 500, 300);
        return;
      }
    }
    canvasRef.current?.insertHtml(html);
  };

  const handleInsertAiOutput = (html: string, mode: 'insert' | 'replace' = 'insert') => {
    if (canvasRef.current?.insertAiOutput) {
      canvasRef.current.insertAiOutput(html, mode);
    } else if (mode === 'replace' && canvasRef.current?.replaceSelection) {
      canvasRef.current.replaceSelection(html);
    } else {
      canvasRef.current?.insertHtml(html);
    }
  };

  const handleSetParagraphIndent = (type: 'left' | 'right', valueInInches: number) => {
    canvasRef.current?.setParagraphIndent(type, valueInInches);
  };

  const handleSetParagraphSpacing = (type: 'before' | 'after', valueInPt: number) => {
    canvasRef.current?.setParagraphSpacing(type, valueInPt);
  };

  const handleRotateElement = (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => {
    canvasRef.current?.rotateElement(deg, flip, isAbsolute);
  };

  const handleAlignElement = (align: string) => {
    canvasRef.current?.alignElement(align);
  };

  const handleWrapTextElement = (mode: string) => {
    canvasRef.current?.wrapTextElement(mode);
  };

  const handlePositionElement = (pos: string) => {
    canvasRef.current?.positionElement(pos);
  };

  const handleBringForwardElement = (sendToFront?: boolean) => {
    canvasRef.current?.bringForwardElement(sendToFront);
  };

  const handleSendBackwardElement = (sendToBack?: boolean) => {
    canvasRef.current?.sendBackwardElement(sendToBack);
  };

  const handleGroupElements = (ungroup?: boolean) => {
    canvasRef.current?.groupElements(ungroup);
  };

  const handleInsertColumnBreak = (options?: {
    style?: 'dotted' | 'solid' | 'dashed' | 'clean';
    spacing?: 'compact' | 'normal' | 'generous';
    label?: string;
  }) => {
    canvasRef.current?.insertColumnBreak(options);
  };

  const handleInsertSmartArt = () => {
    useDocumentStore.getState().setSmartArtGalleryOpen(true);
  };

  const handleUpdateSmartArtItems = (items: any) => {
    canvasRef.current?.updateSmartArtItems(items);
  };

  const handleSelectSmartArtLayout = (layout: any) => {
    const store = useDocumentStore.getState();
    if (store.isSmartArtActive) {
      canvasRef.current?.updateActiveSmartArt(layout);
    } else {
      canvasRef.current?.insertSmartArt(layout);
    }
  };

  const handleInsertChart = (type: string = 'column', data?: any) => {
    canvasRef.current?.insertChart(type, data);
  };

  const handleInsertShape = (shapeId: string, options?: any) => {
    if (options && (options.x !== undefined || options.y !== undefined || options.width !== undefined)) {
      canvasRef.current?.insertShape?.(shapeId, options);
    } else {
      useDocumentStore.getState().setPendingShapeToDraw(shapeId);
    }
  };

  const handleInsertIcon = (svgHtml: string) => {
    canvasRef.current?.insertIcon(svgHtml);
  };

  const handleUpdateSmartArtLayout = (layout: string) => {
    useDocumentStore.getState().setSmartArtLayout(layout as any);
    canvasRef.current?.updateActiveSmartArt(layout);
  };

  const handleUpdateSmartArtColorTheme = (theme: string) => {
    useDocumentStore.getState().setSmartArtColorTheme(theme);
    canvasRef.current?.updateActiveSmartArt(undefined, theme);
  };

  const handleAddSmartArtShape = () => {
    canvasRef.current?.addSmartArtShape();
  };

  const handlePromoteSmartArtItem = () => {
    canvasRef.current?.promoteSmartArtItem();
  };

  const handleDemoteSmartArtItem = () => {
    canvasRef.current?.demoteSmartArtItem();
  };

  const handleResetSmartArt = () => {
    canvasRef.current?.resetSmartArt();
  };

  const handleUpdateChartType = (type: string) => {
    canvasRef.current?.updateActiveChart(type);
  };

  const handleUpdateChartTitle = (title: string) => {
    canvasRef.current?.updateActiveChart(undefined, title);
  };

  const handleUpdateChartLegend = (pos: string) => {
    canvasRef.current?.updateActiveChart(undefined, undefined, pos !== 'none', pos);
  };

  const handleUpdateChartDataLabels = (show: boolean) => {
    canvasRef.current?.updateActiveChart(undefined, undefined, undefined, undefined, show);
  };

  const handleUpdateChartDimensions = (w: number, h: number) => {
    canvasRef.current?.updateActiveChart(undefined, undefined, undefined, undefined, undefined, w, h);
  };

  const handleApplyChartData = (categories: string[], series: any[]) => {
    canvasRef.current?.updateActiveChart(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      { categories, series }
    );
  };

  // Contextual Picture Format handlers
  const handleApplyPictureStyle = (styleId: string) => {
    canvasRef.current?.applyPictureStyle(styleId);
  };
  const handleApplyPictureBorder = (color: string, width?: number, style?: string) => {
    canvasRef.current?.applyPictureBorder(color, width, style);
  };
  const handleApplyPictureEffect = (effectId: string) => {
    canvasRef.current?.applyPictureEffect(effectId);
  };
  const handleApplyPictureCorrection = (brightness: number, contrast: number, isDelta?: boolean) => {
    canvasRef.current?.applyPictureCorrection(brightness, contrast, isDelta);
  };
  const handleApplyPictureColor = (preset: string) => {
    canvasRef.current?.applyPictureColor(preset);
  };
  const handleApplyPictureArtisticEffect = (effectId: string) => {
    canvasRef.current?.applyPictureArtisticEffect(effectId);
  };
  const handleResetPicture = () => {
    canvasRef.current?.resetPicture();
  };
  const handleChangePicture = (newSrc: string) => {
    canvasRef.current?.changePicture(newSrc);
  };
  const handleSetPictureAltText = (alt: string) => {
    canvasRef.current?.setPictureAltText(alt);
  };
  const handleSetPictureDimensions = (width?: number, height?: number) => {
    canvasRef.current?.setPictureDimensions(width, height);
  };
  const handleApplyPictureCrop = (type: string, value?: any) => {
    canvasRef.current?.applyPictureCrop(type, value);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-app-bg text-app-text font-sans">
      {/* Hidden file input for image uploads */}
      <input
        type="file"
        ref={imageInputRef}
        onChange={handleImageFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* 1. Office 365 Windows Titlebar */}
      <WindowsTitlebar />

      {/* Document Protection / Encryption Notification Banner */}
      {(isDocumentProtected || isDocumentEncrypted) && (
        <div className="bg-amber-600 text-white px-4 py-1.5 flex items-center justify-between text-xs shadow-md select-none shrink-0 border-b border-amber-700 animate-in fade-in duration-150 no-print">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-200" />
            <span className="font-bold tracking-wide">
              {isDocumentEncrypted ? 'ENCRYPTED & PROTECTED' : 'PROTECTED VIEW'}
            </span>
            <span className="hidden sm:inline text-amber-100 text-[11px]">
              {isDocumentEncrypted
                ? 'This document is password encrypted.'
                : 'This document is protected to prevent accidental editing (Read-Only).'}
            </span>
          </div>
          <button
            onClick={() => {
              if (isDocumentEncrypted) {
                useDocumentStore.getState().setEncryptDialogOpen(true);
              } else {
                setRestrictEditingDialogOpen(true);
              }
            }}
            className="px-2.5 py-0.5 bg-white hover:bg-amber-50 text-amber-900 font-semibold text-xs rounded transition shadow-xs cursor-pointer flex items-center gap-1.5 border border-amber-300"
            title="Unlock or manage document protection"
          >
            <span>{isDocumentEncrypted ? 'Manage Encryption' : 'Unprotect'}</span>
          </button>
        </div>
      )}

      {/* 2. Microsoft Word 365 Command Ribbon (Hidden in Read Mode) */}
      {!isReadMode ? (
        <OfficeRibbon
          onExecuteCommand={handleExecuteCommand}
          onInsertTable={handleInsertTable}
          onFormatTable={handleFormatTable}
          onInsertTableRow={handleInsertTableRow}
          onInsertTableColumn={handleInsertTableColumn}
          onDeleteTableRow={handleDeleteTableRow}
          onDeleteTableColumn={handleDeleteTableColumn}
          onDeleteTable={handleDeleteTable}
          onMergeCells={handleMergeTableCells}
          onSplitCells={handleSplitTableCell}
          onDistributeColumns={handleDistributeColumns}
          onSetTableCellShading={handleSetTableCellShading}
          onInsertImage={handleInsertImageClick}
          onInsertLink={handleInsertLink}
          onPageBreak={handlePageBreak}
          onInsertBlankPage={handleInsertBlankPage}
          onInsertBookmark={handleInsertBookmark}
          onInsertComment={handleInsertComment}
          onInsertTextBox={handleInsertTextBox}
          onInsertWordArt={handleInsertWordArt}
          onInsertCodeBlock={handleInsertCodeBlock}
          onInsertSignatureLine={(cfg) => canvasRef.current?.insertSignatureLine?.(cfg)}
          onInsertHtml={handleInsertHtml}
          onChangeCase={handleChangeCase}
          onClearFormatting={handleClearFormatting}
          onSortParagraphs={handleSortParagraphs}
          onApplyStyle={handleApplyStyle}
          onSetUnderlineStyle={handleSetUnderlineStyle}
          onSetParagraphShading={handleSetParagraphShading}
          onSetParagraphBorder={handleSetParagraphBorder}
          onSetTextEffect={handleSetTextEffect}
          onCopyFormatting={handleCopyFormatting}
          onSelectCurrentBlock={handleSelectCurrentBlock}
          onUpdateTableStyleOptions={handleUpdateTableStyleOptions}
          onSetTableThemeColor={handleSetTableThemeColor}
          onSetTableCellAlignment={handleSetTableCellAlignment}
          onSetTableBorders={handleSetTableBorders}
          onCut={handleCut}
          onCopy={handleCopy}
          onPaste={handlePaste}
          onPreviewFont={handlePreviewFont}
          onPreviewFontSize={handlePreviewFontSize}
          onPreviewStyle={handlePreviewStyle}
          onPreviewWordArt={handlePreviewWordArt}
          onRevertPreview={handleRevertPreview}
          onSetParagraphIndent={handleSetParagraphIndent}
          onSetParagraphSpacing={handleSetParagraphSpacing}
          onRotateElement={handleRotateElement}
          onAlignElement={handleAlignElement}
          onWrapTextElement={handleWrapTextElement}
          onPositionElement={handlePositionElement}
          onBringForwardElement={handleBringForwardElement}
          onSendBackwardElement={handleSendBackwardElement}
          onGroupElements={handleGroupElements}
          onInsertColumnBreak={handleInsertColumnBreak}
          onInsertSmartArt={handleInsertSmartArt}
          onInsertChart={handleInsertChart}
          onInsertShape={handleInsertShape}
          onInsertIcon={() => {
            useDocumentStore.getState().setIconLibraryOpen(true);
          }}
          onUpdateSmartArtLayout={handleUpdateSmartArtLayout}
          onUpdateSmartArtColorTheme={handleUpdateSmartArtColorTheme}
          onAddSmartArtShape={handleAddSmartArtShape}
          onPromoteSmartArtItem={handlePromoteSmartArtItem}
          onDemoteSmartArtItem={handleDemoteSmartArtItem}
          onResetSmartArt={handleResetSmartArt}
          onUpdateChartType={handleUpdateChartType}
          onUpdateChartTitle={handleUpdateChartTitle}
          onUpdateChartLegend={handleUpdateChartLegend}
          onUpdateChartDataLabels={handleUpdateChartDataLabels}
          onUpdateChartDimensions={handleUpdateChartDimensions}
          onOpenChartDataEditor={() => {
            useDocumentStore.getState().setChartDataEditorOpen(true);
          }}
          onApplyPictureStyle={handleApplyPictureStyle}
          onApplyPictureBorder={handleApplyPictureBorder}
          onApplyPictureEffect={handleApplyPictureEffect}
          onApplyPictureCorrection={handleApplyPictureCorrection}
          onApplyPictureColor={handleApplyPictureColor}
          onApplyPictureArtisticEffect={handleApplyPictureArtisticEffect}
          onResetPicture={handleResetPicture}
          onDeletePicture={() => canvasRef.current?.deleteImage?.()}
          onChangePicture={handleChangePicture}
          onSetPictureAltText={handleSetPictureAltText}
          onSetPictureDimensions={handleSetPictureDimensions}
          onApplyPictureCrop={handleApplyPictureCrop}
          onUpdateDrawingStyle={(updates) => canvasRef.current?.updateActiveDrawing?.(updates)}
          onDeleteDrawing={() => canvasRef.current?.deleteActiveIllustration?.()}
          onInsertMergeField={handleInsertMergeField}
          selectedText={selectedText}
          onReplaceSelection={(html) => {
            if (canvasRef.current?.replaceSelection) {
              canvasRef.current.replaceSelection(html);
            } else {
              canvasRef.current?.insertHtml(html);
            }
          }}
          onInsertAiOutput={handleInsertAiOutput}
        />
      ) : (
        /* Top Read Mode Focused Bar */
        <div className="bg-brand-primary text-white px-4 py-1.5 flex items-center justify-between text-xs shadow-md select-none shrink-0 border-b border-brand-active animate-in fade-in duration-150 no-print">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-cyan-200" />
            <span className="font-semibold text-sm">Read Mode</span>
            <span className="hidden sm:inline bg-white/20 text-white px-2 py-0.5 rounded-full text-[10px] font-medium">
              Editing Tools Disabled
            </span>
            <span className="text-white/70 text-[11px] hidden md:inline">
              Distraction-free layout optimized for reading
            </span>
          </div>
          <button
            onClick={() => setReadMode(false)}
            className="px-3 py-1 bg-surface-primary hover:bg-surface-hover text-brand-primary font-semibold text-xs rounded transition shadow-xs cursor-pointer flex items-center gap-1.5 border border-surface-border"
            title="Exit Read Mode and Return to Print Layout (Esc)"
          >
            <span>Exit Read Mode</span>
            <span className="text-[10px] text-slate-500 font-mono">(Esc)</span>
          </button>
        </div>
      )}

      {/* 3. Horizontal Indent & Margin Ruler (Hidden in Read Mode or when Ruler is toggled off) */}
      {!isReadMode && isRulerVisible && <HorizontalRuler />}

      {/* 4. Main Body: Navigation Pane + Document Canvas (with Split Window option) + Dockable Copilot Drawer + Selection Pane */}
      <div className="flex-1 flex overflow-hidden relative">
        <AiGeneratingPopup />
        <Suspense fallback={null}>
          {isNavigationPaneVisible && <NavigationPane />}
        </Suspense>

        {isSplitWindowActive ? (
          splitOrientation === 'vertical' ? (
            <div ref={splitContainerRef} className="flex-1 flex flex-row overflow-hidden relative">
              <div id="split-pane-1" className="overflow-hidden h-full flex flex-col" style={{ width: `${splitRatio}%` }}>
                <DocumentCanvas ref={canvasRef} onSelectionChange={setSelectedText} />
              </div>
              {/* Vertical Splitter Bar */}
              <div
                className={`w-2.5 bg-surface-border hover:bg-brand-primary active:bg-brand-primary cursor-col-resize transition-colors flex items-center justify-center select-none shrink-0 group ${
                  isDraggingSplitter ? 'bg-brand-primary' : ''
                }`}
                onMouseDown={(e) => handleStartDrag(e, 'vertical')}
                title="Splitter Bar: Drag to adjust tab widths"
              >
                <div className="h-10 w-1 bg-surface-text-muted/60 group-hover:bg-white rounded-full transition-colors" />
              </div>
              <div id="split-pane-2" className="flex-1 overflow-hidden h-full flex flex-col min-w-0">
                <SecondarySplitPane onSelectionChange={setSelectedText} />
              </div>
            </div>
          ) : (
            <div ref={splitContainerRef} className="flex-1 flex flex-col overflow-hidden relative">
              <div id="split-pane-1" className="overflow-hidden w-full flex flex-col" style={{ height: `${splitRatio}%` }}>
                <DocumentCanvas ref={canvasRef} onSelectionChange={setSelectedText} />
              </div>
              {/* Horizontal Draggable Splitter Bar */}
              <div
                className={`h-2.5 bg-surface-border hover:bg-brand-primary active:bg-brand-primary cursor-row-resize transition-colors flex items-center justify-center select-none shrink-0 group ${
                  isDraggingSplitter ? 'bg-brand-primary' : ''
                }`}
                onMouseDown={(e) => handleStartDrag(e, 'horizontal')}
                title="Splitter Bar: Drag to adjust tab heights"
              >
                <div className="w-10 h-1 bg-surface-text-muted/60 group-hover:bg-white rounded-full transition-colors" />
              </div>
              <div id="split-pane-2" className="flex-1 overflow-hidden w-full flex flex-col min-h-0">
                <SecondarySplitPane onSelectionChange={setSelectedText} />
              </div>
            </div>
          )
        ) : (
          <DocumentCanvas ref={canvasRef} onSelectionChange={setSelectedText} />
        )}

        {isDraggingSplitter && (
          <div
            className={`fixed inset-0 z-[9999] select-none ${
              splitOrientation === 'vertical' ? 'cursor-col-resize' : 'cursor-row-resize'
            }`}
          />
        )}

        <Suspense fallback={null}>
          {isCopilotOpen && (
            <CopilotDrawer
              onInsertHtml={(html) => canvasRef.current?.insertHtml(html)}
              onReplaceSelection={(html) => {
                if (canvasRef.current?.replaceSelection) {
                  canvasRef.current.replaceSelection(html);
                } else {
                  canvasRef.current?.insertHtml(html);
                }
              }}
              onInsertAiOutput={handleInsertAiOutput}
              selectedText={selectedText}
            />
          )}
          {isSelectionPaneOpen && <SelectionPane />}
          {isTranslatorPaneOpen && (
            <TranslatorPane
              onInsertHtml={(html) => canvasRef.current?.insertHtml(html)}
              onReplaceSelection={(html) => {
                if (canvasRef.current?.replaceSelection) {
                  canvasRef.current.replaceSelection(html);
                } else {
                  canvasRef.current?.insertHtml(html);
                }
              }}
              onInsertAiOutput={handleInsertAiOutput}
              selectedText={selectedText}
            />
          )}
          {isReviewingPaneOpen && <ReviewingPane />}
        </Suspense>

        {/* Right Collapsible Documents & Outline Sidebar (hidden when Copilot is open) */}
        {!isReadMode && !isCopilotOpen && <DocumentTabsSidebar />}
      </div>

      {/* 5. Office 365 Status Bar */}
      <StatusBar />

      {/* Full-screen Backstage View (synchronously mounted from frame 1 so canvas never flashes before File page) */}
      {isBackstageOpen && <BackstageView />}

      {/* Dialog Modals */}
      <Suspense fallback={null}>
        <AppDialogContainer
          onFind={handleFind}
          onFindNext={handleFindNext}
          onClearSearch={handleClearSearch}
          onReplace={handleReplace}
          onApplyFontSettings={(settings) => {
            if (canvasRef.current?.applyFontSettings) {
              canvasRef.current.applyFontSettings(settings);
            } else {
              if (settings.fontFamily) handleExecuteCommand('fontName', settings.fontFamily);
              if (settings.fontSize) handleExecuteCommand('fontSize', settings.fontSize);
              if (settings.bold) handleExecuteCommand('bold');
              if (settings.italic) handleExecuteCommand('italic');
              if (settings.underline && settings.underline !== 'none') handleExecuteCommand('underline');
              if (settings.strikethrough) handleExecuteCommand('strikethrough');
              if (settings.color) handleExecuteCommand('foreColor', settings.color);
            }
          }}
          onApplyParagraphSettings={(settings) => {
            if (canvasRef.current?.applyParagraphSettings) {
              canvasRef.current.applyParagraphSettings(settings);
            } else {
              if (settings.align === 'left') handleExecuteCommand('justifyLeft');
              else if (settings.align === 'center') handleExecuteCommand('justifyCenter');
              else if (settings.align === 'right') handleExecuteCommand('justifyRight');
              else if (settings.align === 'justify') handleExecuteCommand('justifyFull');
              if (settings.lineSpacing) handleExecuteCommand('lineSpacing', settings.lineSpacing);
              canvasRef.current?.setParagraphSpacing('before', settings.spaceBefore);
              canvasRef.current?.setParagraphSpacing('after', settings.spaceAfter);
            }
          }}
          onApplyStyle={handleApplyStyle}
          onPreviewStyle={handlePreviewStyle}
          onRevertPreview={handleRevertPreview}
          isLinkModalOpen={isLinkModalOpen}
          onCloseLinkModal={() => setLinkModalOpen(false)}
          linkModalInitialText={linkModalInitialText || canvasRef.current?.getSelectedText() || ''}
          linkModalInitialUrl={linkModalInitialUrl}
          onInsertLink={(url, displayText, openNewTab) => {
            if (canvasRef.current?.insertLink) {
              canvasRef.current.insertLink(url, displayText);
            } else {
              const targetAttr = openNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
              const text = displayText || url;
              const linkHtml = `<a href="${url}"${targetAttr} style="color: #185ABD; text-decoration: underline;" class="doc-link">${text}</a>&nbsp;`;
              handleInsertHtml(linkHtml);
            }
          }}
          onInsertIcon={handleInsertIcon}
          onApplyChartData={handleApplyChartData}
          onInsertChart={handleInsertChart}
          onUpdateChartType={handleUpdateChartType}
          onApplyPictureCrop={handleApplyPictureCrop}
          onUpdateSmartArtItems={handleUpdateSmartArtItems}
          onSelectSmartArtLayout={handleSelectSmartArtLayout}
          onInsertMergeField={handleInsertMergeField}
          onInsertTable={handleInsertTable}
          onInsertPicture={handleChangePicture}
          onInsertComment={handleInsertComment}
          onInsertHtml={handleInsertHtml}
          onApplyDropCap={(cfg) => handleExecuteCommand('dropCap', JSON.stringify(cfg))}
          onInsertSignatureLine={(cfg) => canvasRef.current?.insertSignatureLine?.(cfg)}
          onUpdateSignatureLine={(id, cfg) => canvasRef.current?.updateSignatureLine?.(id, cfg)}
          onInsertWord={(word) => {
            if (canvasRef.current?.replaceSelection) {
              canvasRef.current.replaceSelection(word);
            } else {
              canvasRef.current?.executeCommand('insertText', word);
            }
          }}
          selectedText={selectedText}
          onReplaceSelection={(html) => {
            if (canvasRef.current?.replaceSelection) {
              canvasRef.current.replaceSelection(html);
            } else {
              canvasRef.current?.insertHtml(html);
            }
          }}
        />
      </Suspense>
      <CustomColorEditorModal />
    </div>
  );
}
