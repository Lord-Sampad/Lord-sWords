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
import { BookOpen, Lock, UploadCloud, FileText, Image as ImageIcon } from 'lucide-react';
import {
  classifyDroppedFile,
  isExternalFileDrag,
  readImageFileWithFittedSize,
} from './lib/dropMediaUtils';
import { useDocumentStore, withDocumentImportLoading } from './store/documentStore';
import { usePluginStore } from './store/pluginStore';
import { initSuiteSettingsAutoTally } from './lib/suiteSyncBridge';
import { findCommandForKeyEvent } from './lib/keyboardShortcuts';
import { executeWorkspaceShortcutCommand } from './lib/shortcutDispatcher';
import { useAutoSave } from './hooks/useAutoSave';
import { useDocxOpener } from './hooks/useDocxOpener';
import { TauriDocxService } from './services/tauriDocxService';
import { AiGeneratingPopup } from './components/canvas/AiGeneratingPopup';
import { initUniversalNumberScrubber } from './utils/numberScrubber';
import { CustomColorEditorModal } from './components/shared/CustomColorEditorModal';
import { DocumentImportLoadingOverlay } from './components/shared/DocumentImportLoadingOverlay';
import { PluginDownloadToast } from './components/shared/PluginDownloadToast';
import { PluginManagerDialog } from './components/dialogs/PluginManagerDialog';
import { GlobalDesktopContextMenu } from './components/shared/DesktopContextMenu';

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
const CommentsPanel = React.lazy(() =>
  import('./components/review/CommentsPanel').then((m) => ({ default: m.CommentsPanel }))
);
const AppDialogContainer = React.lazy(() =>
  import('./components/dialogs/AppDialogContainer').then((m) => ({ default: m.AppDialogContainer }))
);
const NavigationPane = React.lazy(() =>
  import('./components/navigation/NavigationPane').then((m) => ({ default: m.NavigationPane }))
);
const CurlyTaskPane = React.lazy(() =>
  import('./plugins/curly-templates/CurlyTaskPane').then((m) => ({ default: m.CurlyTaskPane }))
);
const MermaidDialog = React.lazy(() =>
  import('./plugins/mermaid-diagrams/MermaidDialog').then((m) => ({ default: m.MermaidDialog }))
);
const CurlyTemplatesHost = React.lazy(() =>
  import('./plugins/curly-templates/CurlyTemplatesHost').then((m) => ({
    default: m.CurlyTemplatesHost,
  }))
);
const BanglaTypingHost = React.lazy(() =>
  import('./plugins/bangla-typing/BanglaTypingHost').then((m) => ({
    default: m.BanglaTypingHost,
  }))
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
      useDocumentStore.setState({ isOpeningStartupFile: false });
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
  const isCommentsPanelOpen = useDocumentStore((state) => state.isCommentsPanelOpen);
  const isDocumentProtected = useDocumentStore((state) => state.isDocumentProtected);
  const isDocumentEncrypted = useDocumentStore((state) => state.isDocumentEncrypted);
  const setRestrictEditingDialogOpen = useDocumentStore((state) => state.setRestrictEditingDialogOpen);
  const isCurlyTemplatesActive = usePluginStore((s) =>
    Boolean(s.installedPlugins['curly-templates']?.enabled && s.loadedRuntimes['curly-templates'])
  );
  const isBanglaTypingActive = usePluginStore((s) =>
    Boolean(s.installedPlugins['bangla-typing']?.enabled && s.loadedRuntimes['bangla-typing'])
  );
  const isMermaidDiagramsActive = usePluginStore((s) =>
    Boolean(s.installedPlugins['mermaid-diagrams']?.enabled && s.loadedRuntimes['mermaid-diagrams'])
  );

  useEffect(() => {
    void usePluginStore.getState().hydrateInstalledPlugins();
    const stopSuiteTally = initSuiteSettingsAutoTally();
    return () => {
      stopSuiteTally();
    };
  }, []);

  const splitContainerRef = useRef<HTMLDivElement>(null);
  const [isDraggingSplitter, setIsDraggingSplitter] = useState(false);
  const [dragOverlayKind, setDragOverlayKind] = useState<'image' | 'file' | null>(null);
  const dragDepthRef = useRef(0);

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

  // Workspace-wide customizable keyboard shortcuts driven by documentStore.keyBindings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const store = useDocumentStore.getState();
      if (store.isBackstageOpen) return;

      const target = e.target as HTMLElement | null;
      const isExternalInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          (target.tagName === 'TEXTAREA' && !target.classList.contains('native-docx-caret-input')) ||
          target.isContentEditable);
      if (isExternalInput) return;

      const commandId = findCommandForKeyEvent(store.keyBindings, e);
      if (commandId) {
        const selectedText = canvasRef.current?.getSelectedText?.() || '';
        if (executeWorkspaceShortcutCommand(commandId, { selectedText })) {
          e.preventDefault();
          return;
        }
        if (canvasRef.current?.executeShortcutCommand) {
          e.preventDefault();
          void canvasRef.current.executeShortcutCommand(commandId);
          return;
        }
        if (commandId === 'undo') {
          e.preventDefault();
          void store.undo();
          return;
        }
        if (commandId === 'redo') {
          e.preventDefault();
          void store.redo();
          return;
        }
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && e.code === 'KeyZ') {
        e.preventDefault();
        if (canvasRef.current?.executeShortcutCommand) {
          void canvasRef.current.executeShortcutCommand('redo');
        } else {
          void store.redo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Global drag-and-drop file & media opening/insertion support
  useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      if (!isExternalFileDrag(e.dataTransfer)) return;
      e.preventDefault();
      dragDepthRef.current += 1;
      const fileItems = Array.from(e.dataTransfer?.items || []).filter((it) => it.kind === 'file');
      const allImages =
        fileItems.length > 0 &&
        fileItems.every((it) => it.type && it.type.toLowerCase().startsWith('image/'));
      setDragOverlayKind(allImages ? 'image' : 'file');
    };

    const handleDragOver = (e: DragEvent) => {
      if (!isExternalFileDrag(e.dataTransfer)) return;
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      if (!isExternalFileDrag(e.dataTransfer)) return;
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setDragOverlayKind(null);
      }
    };

    const handleDropHandled = () => {
      dragDepthRef.current = 0;
      setDragOverlayKind(null);
    };

    const handleDrop = async (e: DragEvent) => {
      dragDepthRef.current = 0;
      setDragOverlayKind(null);

      if (e.dataTransfer?.types?.includes('application/x-signet-curly-tag')) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length === 0) {
        useDocumentStore.getState().showMessageBox({
          title: 'Cannot Open File',
          message: 'The dropped file is not present or could not be accessed.',
          type: 'error',
        });
        return;
      }

      const imageFiles = files.filter((f) => classifyDroppedFile(f) === 'image');
      const docFiles = files.filter((f) => classifyDroppedFile(f) === 'document');
      const unsupportedFiles = files.filter((f) => classifyDroppedFile(f) === 'unsupported');

      if (imageFiles.length > 0 && docFiles.length === 0) {
        if (useDocumentStore.getState().isBackstageOpen) {
          useDocumentStore.getState().setBackstageOpen(false);
        }
        for (const imgFile of imageFiles) {
          try {
            if (imgFile.size === 0) {
              throw new Error(`"${imgFile.name}" is empty (0 bytes).`);
            }
            const { src, width, height } = await readImageFileWithFittedSize(imgFile);
            await canvasRef.current?.insertImage(src, width, height);
          } catch (err: any) {
            useDocumentStore.getState().showMessageBox({
              title: 'Cannot Insert Image',
              message: `Could not insert "${imgFile.name}": ${err?.message || 'Invalid image data'}`,
              type: 'error',
            });
          }
        }
        return;
      }

      if (docFiles.length > 0) {
        for (const file of docFiles) {
          try {
            if (file.size === 0) {
              throw new Error('The dropped file is empty (0 bytes) or not present.');
            }
            await withDocumentImportLoading(file.name, async () => {
              const { importDocumentFile, buildDocumentMetadataFromImport } = await import('./lib/importEngine');
              const result = await importDocumentFile(file);
              if (!result || !result.htmlContent || !result.htmlContent.trim()) {
                throw new Error('The document content could not be read or is not present.');
              }
              useDocumentStore.getState().loadDocument(
                result.title,
                result.htmlContent,
                buildDocumentMetadataFromImport(result.metadata)
              );
              if (result.metadata?.isProtected) {
                useDocumentStore.getState().setDocumentProtected(true);
              }
            });
          } catch (err: any) {
            useDocumentStore.getState().showMessageBox({
              title: 'Cannot Open File',
              message: `The file "${file.name}" is not present, cannot be found, or could not be opened: ${err?.message || 'Unsupported format'}`,
              type: 'error',
            });
          }
        }
        return;
      }

      if (unsupportedFiles.length > 0) {
        useDocumentStore.getState().showMessageBox({
          title: 'Unsupported Dropped File',
          message: `"${unsupportedFiles[0].name}" is not a supported format. Drop .docx, .md, .txt, .html documents or images (.png, .jpg, .gif, .webp, .svg).`,
          type: 'warning',
        });
      }
    };

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);
    window.addEventListener('signet:file-drop-handled', handleDropHandled);
    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
      window.removeEventListener('signet:file-drop-handled', handleDropHandled);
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
    return canvasRef.current?.executeCommand(command, value);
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
          {isCommentsPanelOpen && <CommentsPanel />}
        </Suspense>

        {/* Right Collapsible Documents & Outline Sidebar (hidden when Copilot is open) */}
        {!isReadMode && !isCopilotOpen && <DocumentTabsSidebar />}

        {/* Optional Curly Templates Task Pane (when plugin downloaded & enabled) */}
        {isCurlyTemplatesActive && !isReadMode && (
          <Suspense fallback={null}>
            <CurlyTaskPane
              onShowToast={(msg) =>
                useDocumentStore.getState().showMessageBox({
                  title: 'Curly Templates',
                  message: msg,
                  type: 'info',
                })
              }
            />
          </Suspense>
        )}
      </div>

      {/* 5. Office 365 Status Bar */}
      <StatusBar />

      {/* Optional Mermaid Diagrams Dialog (opened from Insert tab or double-clicking canvas diagram) */}
      {isMermaidDiagramsActive && (
        <Suspense fallback={null}>
          <MermaidDialog
            onShowToast={(msg) =>
              useDocumentStore.getState().showMessageBox({
                title: 'Mermaid Diagrams',
                message: msg,
                type: 'info',
              })
            }
          />
        </Suspense>
      )}

      {/* Optional Curly Templates Floating Palette & Modals (when plugin downloaded & enabled) */}
      {isCurlyTemplatesActive && (
        <Suspense fallback={null}>
          <CurlyTemplatesHost
            selectedText={selectedText}
            onInsertText={(txt) => handleExecuteCommand('insertText', txt)}
            onReplaceDocumentHtml={(html) => {
              const title = useDocumentStore.getState().metadata.title || 'Document';
              TauriDocxService.loadHtml(html, title);
              useDocumentStore.getState().setContent(html);
              window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
            }}
          />
        </Suspense>
      )}

      {isBanglaTypingActive && (
        <Suspense fallback={null}>
          <BanglaTypingHost
            selectedText={selectedText}
            onInsertText={async (txt, applyFont) => {
              if (applyFont) {
                await handleExecuteCommand('fontName', applyFont);
              }
              await handleExecuteCommand('insertText', txt);
            }}
            onReplaceSelectionText={async (txt, applyFont) => {
              if (applyFont) {
                await handleExecuteCommand('fontName', applyFont);
              }
              if (canvasRef.current?.replaceSelection) {
                canvasRef.current.replaceSelection(txt);
              } else {
                await handleExecuteCommand('insertText', txt);
              }
            }}
          />
        </Suspense>
      )}

      {/* Full-screen Backstage View (synchronously mounted from frame 1 so canvas never flashes before File page) */}
      {isBackstageOpen && <BackstageView />}

      {/* Warm-start / in-app document import loading state */}
      <DocumentImportLoadingOverlay />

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
      <PluginManagerDialog />
      <PluginDownloadToast />
      <GlobalDesktopContextMenu />

      {dragOverlayKind && (
        <div
          data-testid="global-drop-overlay"
          className="fixed inset-0 z-[120] pointer-events-none border-4 border-dashed border-brand-primary bg-brand-primary/8 backdrop-blur-[1px] flex items-start justify-center pt-16 animate-in fade-in duration-100"
        >
          <div className="px-4 py-2.5 rounded-xl bg-surface-primary/95 border border-brand-primary/40 shadow-xl flex items-center gap-2.5 text-xs font-medium text-surface-text">
            {dragOverlayKind === 'image' ? (
              <>
                <ImageIcon className="w-4 h-4 text-brand-primary" />
                <span>Drop image onto page to insert at drop position</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4 text-brand-primary" />
                <span>Drop .docx, .md, or .txt to open — or drop images to insert</span>
                <FileText className="w-3.5 h-3.5 text-surface-text-muted" />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
