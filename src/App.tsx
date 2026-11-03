/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { WindowsTitlebar } from './components/desktop/WindowsTitlebar';
import { OfficeRibbon } from './components/ribbon/OfficeRibbon';
import { HorizontalRuler } from './components/canvas/HorizontalRuler';
import { DocumentCanvas, DocumentCanvasHandle } from './components/canvas/DocumentCanvas';
import { StatusBar } from './components/statusbar/StatusBar';
import { BackstageView } from './components/backstage/BackstageView';
import { CopilotDrawer } from './components/copilot/CopilotDrawer';
import { FindReplaceDialog } from './components/dialogs/FindReplaceDialog';
import { WordCountDialog } from './components/dialogs/WordCountDialog';
import { NativeDesktopModal } from './components/dialogs/NativeDesktopModal';
import { PageNumberDialog } from './components/dialogs/PageNumberDialog';
import { FontDialog } from './components/dialogs/FontDialog';
import { ParagraphDialog } from './components/dialogs/ParagraphDialog';
import { ClipboardDialog } from './components/dialogs/ClipboardDialog';
import { StylesDialog } from './components/dialogs/StylesDialog';
import { SpellingDialog } from './components/dialogs/SpellingDialog';
import { LinkModal } from './components/dialogs/LinkModal';
import { PageSetupDialog } from './components/dialogs/PageSetupDialog';
import { SelectionPane } from './components/dialogs/SelectionPane';
import { ColumnsDialog } from './components/dialogs/ColumnsDialog';
import { IconLibraryModal } from './components/dialogs/IconLibraryModal';
import { ChartDataModal } from './components/dialogs/ChartDataModal';
import { PictureCropDialog } from './components/dialogs/PictureCropDialog';
import { WatermarkDialog } from './components/dialogs/WatermarkDialog';
import { PageBorderDialog } from './components/dialogs/PageBorderDialog';
import { SmartArtTextPane } from './components/dialogs/SmartArtTextPane';
import { SmartArtGalleryModal } from './components/dialogs/SmartArtGalleryModal';
import { EnvelopesLabelsDialog } from './components/dialogs/EnvelopesLabelsDialog';
import { MailMergeRecipientsDialog } from './components/dialogs/MailMergeRecipientsDialog';
import { AddressBlockDialog } from './components/dialogs/AddressBlockDialog';
import { GreetingLineDialog } from './components/dialogs/GreetingLineDialog';
import { InsertMergeFieldDialog } from './components/dialogs/InsertMergeFieldDialog';
import { MatchFieldsDialog } from './components/dialogs/MatchFieldsDialog';
import { FindRecipientDialog } from './components/dialogs/FindRecipientDialog';
import { CheckErrorsDialog } from './components/dialogs/CheckErrorsDialog';
import { FinishMergeDialog } from './components/dialogs/FinishMergeDialog';
import { BookOpen } from 'lucide-react';
import { useDocumentStore } from './store/documentStore';
import { useAutoSave } from './hooks/useAutoSave';

export default function App() {
  useAutoSave();
  const canvasRef = useRef<DocumentCanvasHandle>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [selectedText, setSelectedText] = useState('');
  const isLinkModalOpen = useDocumentStore((state) => state.isLinkModalOpen);
  const setLinkModalOpen = useDocumentStore((state) => state.setLinkModalOpen);
  const linkModalInitialUrl = useDocumentStore((state) => state.linkModalInitialUrl);
  const linkModalInitialText = useDocumentStore((state) => state.linkModalInitialText);
  const isReadMode = useDocumentStore((state) => state.isReadMode);
  const setReadMode = useDocumentStore((state) => state.setReadMode);
  const setContent = useDocumentStore((state) => state.setContent);

  // Listen for Ctrl+K / Cmd+K to open Link Dialog
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLinkModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setLinkModalOpen]);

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
  const handleFind = (query: string, matchCase: boolean) => {
    if (!query) return;
    if (canvasRef.current?.findText) {
      canvasRef.current.findText(query, matchCase);
    } else if (typeof window !== 'undefined' && 'find' in window) {
      // Browser native window.find
      // @ts-ignore
      window.find(query, matchCase, false, true, false, false, false);
    }
  };

  const handleReplace = (findText: string, replaceText: string, replaceAll: boolean, matchCase: boolean) => {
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
  };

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
  const handleApplyPictureCorrection = (brightness: number, contrast: number) => {
    canvasRef.current?.applyPictureCorrection(brightness, contrast);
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
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#F3F2F1] dark:bg-[#181818] text-slate-800 dark:text-slate-100 font-sans">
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
          onSetTableCellShading={handleSetTableCellShading}
          onInsertImage={handleInsertImageClick}
          onInsertLink={handleInsertLink}
          onPageBreak={handlePageBreak}
          onInsertBlankPage={handleInsertBlankPage}
          onInsertBookmark={handleInsertBookmark}
          onInsertComment={handleInsertComment}
          onInsertTextBox={handleInsertTextBox}
          onInsertWordArt={handleInsertWordArt}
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
        <div className="bg-[#185ABD] dark:bg-[#1E1E1E] text-white px-4 py-1.5 flex items-center justify-between text-xs shadow-md select-none shrink-0 border-b border-[#104A9B] dark:border-[#2D2D2D] animate-in fade-in duration-150">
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
            className="px-3 py-1 bg-white hover:bg-slate-100 text-[#185ABD] font-semibold text-xs rounded transition shadow-xs cursor-pointer flex items-center gap-1.5"
            title="Exit Read Mode and Return to Print Layout (Esc)"
          >
            <span>Exit Read Mode</span>
            <span className="text-[10px] text-slate-500 font-mono">(Esc)</span>
          </button>
        </div>
      )}

      {/* 3. Horizontal Indent & Margin Ruler (Hidden in Read Mode) */}
      {!isReadMode && <HorizontalRuler />}

      {/* 4. Main Body: Document Canvas + Dockable Copilot Drawer + Selection Pane */}
      <div className="flex-1 flex overflow-hidden relative">
        <DocumentCanvas ref={canvasRef} onSelectionChange={setSelectedText} />

        <CopilotDrawer
          onInsertHtml={(html) => canvasRef.current?.insertHtml(html)}
          selectedText={selectedText}
        />

        <SelectionPane />
      </div>

      {/* 5. Office 365 Status Bar */}
      <StatusBar />

      {/* Full-screen Backstage View */}
      <BackstageView />

      {/* Dialog Modals */}
      <FindReplaceDialog onFind={handleFind} onReplace={handleReplace} />
      <WordCountDialog />
      <NativeDesktopModal />
      <PageNumberDialog />
      <FontDialog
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
      />
      <ParagraphDialog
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
      />
      <PageSetupDialog />
      <ClipboardDialog />
      <StylesDialog
        onApplyStyle={handleApplyStyle}
        onPreviewStyle={handlePreviewStyle}
        onRevertPreview={handleRevertPreview}
      />
      <SpellingDialog />
      <LinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        initialText={linkModalInitialText || canvasRef.current?.getSelectedText() || ''}
        initialUrl={linkModalInitialUrl}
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
      />
      <ColumnsDialog />
      <IconLibraryModal onInsertIcon={handleInsertIcon} />
      <ChartDataModal onApplyChartData={handleApplyChartData} />
      <PictureCropDialog onApplyCrop={handleApplyPictureCrop} />
      <WatermarkDialog />
      <PageBorderDialog />
      <SmartArtTextPane onItemsChange={handleUpdateSmartArtItems} />
      <SmartArtGalleryModal onSelectLayout={handleSelectSmartArtLayout} />

      {/* Mailings & Mail Merge Dialogs */}
      <EnvelopesLabelsDialog />
      <MailMergeRecipientsDialog />
      <AddressBlockDialog onInsertText={handleInsertMergeField} />
      <GreetingLineDialog onInsertText={handleInsertMergeField} />
      <InsertMergeFieldDialog onInsertText={handleInsertMergeField} />
      <MatchFieldsDialog />
      <FindRecipientDialog />
      <CheckErrorsDialog />
      <FinishMergeDialog />
    </div>
  );
}
