/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect, useCallback, Suspense } from 'react';
import { WindowsTitlebar } from './components/desktop/WindowsTitlebar';
import { OfficeRibbon } from './components/ribbon/OfficeRibbon';
import { HorizontalRuler } from './components/canvas/HorizontalRuler';
import { DocumentCanvas, DocumentCanvasHandle } from './components/canvas/DocumentCanvas';
import { DocumentTabsSidebar } from './components/tabs/DocumentTabsSidebar';
import { StatusBar } from './components/statusbar/StatusBar';
import { BookOpen } from 'lucide-react';
import { useDocumentStore } from './store/documentStore';
import { useAutoSave } from './hooks/useAutoSave';
import { useDocxOpener } from './hooks/useDocxOpener';
import { TauriDocxService } from './services/tauriDocxService';

// Lazy-loaded heavy components (loaded only on demand or background idle to accelerate initial load time)
const BackstageView = React.lazy(() =>
  import('./components/backstage/BackstageView').then((m) => ({ default: m.BackstageView }))
);
const CopilotDrawer = React.lazy(() =>
  import('./components/copilot/CopilotDrawer').then((m) => ({ default: m.CopilotDrawer }))
);
const SelectionPane = React.lazy(() =>
  import('./components/dialogs/SelectionPane').then((m) => ({ default: m.SelectionPane }))
);
const TranslatorPane = React.lazy(() =>
  import('./components/dialogs/TranslatorPane').then((m) => ({ default: m.TranslatorPane }))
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
        const state = useDocumentStore.getState();
        state.saveDocumentLocally(false);
        const currentHtml = TauriDocxService.getEngine().toHtml() || state.content;
        import('./lib/exportEngine').then(({ exportToDocx }) => {
          exportToDocx(state.metadata.title, currentHtml, {
            margins: state.metadata.margins,
            orientation: state.metadata.orientation as any,
          }).catch((err) => console.warn('Save document error:', err));
        });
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
        });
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
      pane1El = document.getElementById('split-pane-1')?.querySelector('#docx-canvas-scroll-container') as HTMLElement | null;
      pane2El = document.getElementById('split-pane-2')?.querySelector('#docx-canvas-scroll-container') as HTMLElement | null;

      if (!pane1El || !pane2El) return;

      handleScroll1 = () => {
        if (isSyncing || !pane2El || !pane1El) return;
        isSyncing = true;
        pane2El.scrollTop = pane1El.scrollTop;
        pane2El.scrollLeft = pane1El.scrollLeft;
        requestAnimationFrame(() => {
          isSyncing = false;
        });
      };

      handleScroll2 = () => {
        if (isSyncing || !pane1El || !pane2El) return;
        isSyncing = true;
        pane1El.scrollTop = pane2El.scrollTop;
        pane1El.scrollLeft = pane2El.scrollLeft;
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
  }, [isSplitWindowActive, isSynchronousScrolling, splitOrientation]);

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
  const handleFind = useCallback((query: string, matchCase: boolean, forward: boolean = true) => {
    if (!query) {
      canvasRef.current?.clearSearch?.();
      return;
    }
    if (canvasRef.current?.findText) {
      canvasRef.current.findText(query, matchCase, forward);
    } else if (typeof window !== 'undefined' && 'find' in window) {
      // Browser native window.find
      // @ts-ignore
      window.find(query, matchCase, false, true, false, false, false);
    }
  }, []);

  const handleFindNext = useCallback((forward: boolean = true) => {
    if (canvasRef.current?.findNext) {
      canvasRef.current.findNext(forward);
    }
  }, []);

  const handleClearSearch = useCallback(() => {
    canvasRef.current?.clearSearch?.();
  }, []);

  const handleReplace = useCallback((findText: string, replaceText: string, replaceAll: boolean, matchCase: boolean) => {
    if (!findText) return;

    if (canvasRef.current?.replaceText) {
      canvasRef.current.replaceText(findText, replaceText, replaceAll, matchCase);
    } else if (replaceAll) {
      const flags = matchCase ? 'g' : 'gi';
      const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, flags);
      const docContent = useDocumentStore.getState().content;
      const newContent = docContent.replace(regex, replaceText);
      setContent(newContent);
    } else {
      // Replace single instance
      const flags = matchCase ? '' : 'i';
      const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, flags);
      const docContent = useDocumentStore.getState().content;
      const newContent = docContent.replace(regex, replaceText);
      setContent(newContent);
    }
  }, [setContent]);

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

  const handleInsertChart = () => {
    canvasRef.current?.insertChart();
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
        <Suspense fallback={null}>
          {isNavigationPaneVisible && <NavigationPane />}
        </Suspense>

        {isSplitWindowActive ? (
          splitOrientation === 'vertical' ? (
            <div className="flex-1 flex flex-row overflow-hidden relative">
              <div id="split-pane-1" className="overflow-hidden h-full flex flex-col" style={{ width: `${splitRatio}%` }}>
                <DocumentCanvas ref={canvasRef} onSelectionChange={setSelectedText} />
              </div>
              {/* Vertical Splitter Bar */}
              <div
                className="w-2 bg-app-border hover:bg-brand-primary cursor-col-resize transition-colors flex items-center justify-center select-none shrink-0"
                onMouseDown={(e) => {
                  e.preventDefault();
                  const startX = e.clientX;
                  const startRatio = splitRatio;
                  const onMouseMove = (ev: MouseEvent) => {
                    const containerW = window.innerWidth - 300;
                    const deltaPct = ((ev.clientX - startX) / containerW) * 100;
                    setSplitRatio(Math.max(20, Math.min(80, Math.round(startRatio + deltaPct))));
                  };
                  const onMouseUp = () => {
                    window.removeEventListener('mousemove', onMouseMove);
                    window.removeEventListener('mouseup', onMouseUp);
                  };
                  window.addEventListener('mousemove', onMouseMove);
                  window.addEventListener('mouseup', onMouseUp);
                }}
                title="Splitter Bar: Drag to adjust split panes"
              >
                <div className="h-10 w-1 bg-app-text-muted/60 rounded-full" />
              </div>
              <div id="split-pane-2" className="flex-1 overflow-hidden h-full flex flex-col">
                <DocumentCanvas onSelectionChange={setSelectedText} isSecondarySplit />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden relative">
              <div id="split-pane-1" className="overflow-hidden w-full flex flex-col" style={{ height: `${splitRatio}%` }}>
                <DocumentCanvas ref={canvasRef} onSelectionChange={setSelectedText} />
              </div>
              {/* Horizontal Draggable Splitter Bar */}
              <div
                className="h-2 bg-app-border hover:bg-brand-primary cursor-row-resize transition-colors flex items-center justify-center select-none shrink-0"
                onMouseDown={(e) => {
                  e.preventDefault();
                  const startY = e.clientY;
                  const startRatio = splitRatio;
                  const onMouseMove = (ev: MouseEvent) => {
                    const containerH = window.innerHeight - 200;
                    const deltaPct = ((ev.clientY - startY) / containerH) * 100;
                    setSplitRatio(Math.max(20, Math.min(80, Math.round(startRatio + deltaPct))));
                  };
                  const onMouseUp = () => {
                    window.removeEventListener('mousemove', onMouseMove);
                    window.removeEventListener('mouseup', onMouseUp);
                  };
                  window.addEventListener('mousemove', onMouseMove);
                  window.addEventListener('mouseup', onMouseUp);
                }}
                title="Splitter Bar: Drag to adjust split panes"
              >
                <div className="w-10 h-1 bg-app-text-muted/60 rounded-full" />
              </div>
              <div id="split-pane-2" className="flex-1 overflow-hidden w-full flex flex-col">
                <DocumentCanvas onSelectionChange={setSelectedText} isSecondarySplit />
              </div>
            </div>
          )
        ) : (
          <DocumentCanvas ref={canvasRef} onSelectionChange={setSelectedText} />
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
              selectedText={selectedText}
            />
          )}
        </Suspense>

        {/* Right Collapsible Documents & Outline Sidebar */}
        {!isReadMode && <DocumentTabsSidebar />}
      </div>

      {/* 5. Office 365 Status Bar */}
      <StatusBar />

      {/* Full-screen Backstage View */}
      <Suspense fallback={null}>
        {isBackstageOpen && <BackstageView />}
      </Suspense>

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
          onApplyPictureCrop={handleApplyPictureCrop}
          onUpdateSmartArtItems={handleUpdateSmartArtItems}
          onSelectSmartArtLayout={handleSelectSmartArtLayout}
          onInsertMergeField={handleInsertMergeField}
          onInsertTable={handleInsertTable}
          onInsertPicture={handleChangePicture}
          onInsertComment={handleInsertComment}
          onInsertHtml={handleInsertHtml}
        />
      </Suspense>
    </div>
  );
}
