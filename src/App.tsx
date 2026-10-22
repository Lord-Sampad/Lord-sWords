/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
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
import { BookOpen } from 'lucide-react';
import { useDocumentStore } from './store/documentStore';
import { useAutoSave } from './hooks/useAutoSave';

export default function App() {
  useAutoSave();
  const canvasRef = useRef<DocumentCanvasHandle>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [selectedText, setSelectedText] = useState('');
  const { setContent, content, isReadMode, setReadMode } = useDocumentStore();

  // Ribbon Command Handlers
  const handleExecuteCommand = (command: string, value?: string) => {
    canvasRef.current?.executeCommand(command, value);
  };

  const handleInsertTable = (rows: number, cols: number) => {
    canvasRef.current?.insertTable(rows, cols);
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
  };

  const handleInsertLink = () => {
    const url = prompt('Enter Hyperlink URL:', 'https://');
    if (url) {
      canvasRef.current?.executeCommand('createLink', url);
    }
  };

  const handlePageBreak = () => {
    const pageBreakHtml = `<div style="page-break-after: always; height: 16px; border-bottom: 2px dashed #B4D5FE; margin: 32px 0;" class="page-break-line"><span style="font-size: 9px; color: #185ABD; display: block; text-align: center; margin-top: -10px;"><span style="background: white; padding: 0 8px;">Page Break</span></span></div><p></p>`;
    canvasRef.current?.insertHtml(pageBreakHtml);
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
    if (typeof window !== 'undefined' && 'find' in window) {
      // Browser native window.find
      // @ts-ignore
      window.find(query, matchCase, false, true, false, false, false);
    }
  };

  const handleReplace = (findText: string, replaceText: string, replaceAll: boolean, matchCase: boolean) => {
    if (!findText) return;

    if (replaceAll) {
      const flags = matchCase ? 'g' : 'gi';
      const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, flags);
      const newContent = content.replace(regex, replaceText);
      setContent(newContent);
    } else {
      // Replace single instance
      const flags = matchCase ? '' : 'i';
      const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, flags);
      const newContent = content.replace(regex, replaceText);
      setContent(newContent);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#F3F2F1] text-slate-800 font-sans">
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
          onInsertImage={handleInsertImageClick}
          onInsertLink={handleInsertLink}
          onPageBreak={handlePageBreak}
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
          onCut={handleCut}
          onCopy={handleCopy}
          onPaste={handlePaste}
          onPreviewFont={handlePreviewFont}
          onPreviewFontSize={handlePreviewFontSize}
          onPreviewStyle={handlePreviewStyle}
          onRevertPreview={handleRevertPreview}
        />
      ) : (
        /* Top Read Mode Focused Bar */
        <div className="bg-[#185ABD] text-white px-4 py-1.5 flex items-center justify-between text-xs shadow-md select-none shrink-0 border-b border-[#104A9B] animate-in fade-in duration-150">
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

      {/* 4. Main Body: Document Canvas + Dockable Copilot Drawer */}
      <div className="flex-1 flex overflow-hidden relative">
        <DocumentCanvas ref={canvasRef} />

        <CopilotDrawer
          onInsertHtml={(html) => canvasRef.current?.insertHtml(html)}
          selectedText={selectedText}
        />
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
      <FontDialog />
      <ParagraphDialog />
      <ClipboardDialog />
      <StylesDialog onApplyStyle={handleApplyStyle} />
      <SpellingDialog />
    </div>
  );
}
