import React, { useState, useRef } from 'react';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Eye,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { RibbonTab, PageNumberFormat, PageNumberPosition } from '../../types/document';
import { DrawingModal } from '../dialogs/DrawingModal';
import { OnlineVideoModal } from '../dialogs/OnlineVideoModal';
import { StockImagesModal } from '../dialogs/StockImagesModal';
import { BookmarksModal } from '../dialogs/BookmarksModal';
import { CommentModal } from '../dialogs/CommentModal';
import { HeaderFooterModal } from '../dialogs/HeaderFooterModal';
import { EquationModal } from '../dialogs/EquationModal';
import { SymbolModal } from '../dialogs/SymbolModal';

// Modular Tabs
import {
  HomeTab,
  InsertTab,
  DesignTab,
  LayoutTab,
  MailingsTab,
  ReviewTab,
  ViewTab,
  CopilotTab,
  TableDesignTab,
  SmartArtDesignTab,
  ChartDesignTab,
  PictureFormatTab,
} from './tabs';

interface RibbonProps {
  onExecuteCommand: (command: string, value?: string) => void;
  onInsertTable: (rows: number, cols: number, stylePreset?: string) => void;
  onFormatTable?: (stylePreset: string) => void;
  onInsertTableRow?: (position?: 'above' | 'below') => void;
  onInsertTableColumn?: (position?: 'left' | 'right') => void;
  onDeleteTableRow?: () => void;
  onDeleteTableColumn?: () => void;
  onDeleteTable?: () => void;
  onSetTableCellShading?: (color: string) => void;
  onInsertImage: () => void;
  onInsertLink: () => void;
  onPageBreak?: (style?: 'dotted' | 'solid') => void;
  onInsertHtml?: (html: string) => void;
  onChangeCase?: (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => void;
  onClearFormatting?: () => void;
  onSortParagraphs?: (ascending?: boolean) => void;
  onApplyStyle?: (styleName: string) => void;
  onSetUnderlineStyle?: (style: string, color?: string) => void;
  onSetParagraphShading?: (color: string) => void;
  onSetParagraphBorder?: (borderType: string) => void;
  onSetTextEffect?: (effectType: string) => void;
  onCopyFormatting?: () => void;
  onSelectCurrentBlock?: () => void;
  // Contextual Table Design
  onUpdateTableStyleOptions?: (options: Partial<{
    headerRow: boolean;
    totalRow: boolean;
    bandedRows: boolean;
    firstColumn: boolean;
    lastColumn: boolean;
    bandedColumns: boolean;
  }>) => void;
  onSetTableThemeColor?: (color: string) => void;
  onSetTableCellAlignment?: (align: string) => void;
  onSetTableBorders?: (borderType: string) => void;
  // Clipboard & Preview handlers
  onCut?: () => void;
  onCopy?: () => void;
  onPaste?: (mode?: 'source' | 'merge' | 'text') => void;
  onPreviewFont?: (fontFamily: string) => void;
  onPreviewFontSize?: (fontSize: string) => void;
  onPreviewStyle?: (styleName: string) => void;
  onPreviewWordArt?: (preset: string) => void;
  onRevertPreview?: () => void;
  // Pages & Text elements
  onInsertBlankPage?: () => void;
  onInsertTextBox?: (style?: string) => void;
  onInsertWordArt?: (stylePreset?: string) => void;
  // Layout Tab handlers
  onSetParagraphIndent?: (type: 'left' | 'right', valueInInches: number) => void;
  onSetParagraphSpacing?: (type: 'before' | 'after', valueInPt: number) => void;
  onRotateElement?: (deg: number, flip?: 'x' | 'y') => void;
  onAlignElement?: (align: string) => void;
  onWrapTextElement?: (mode: string) => void;
  onPositionElement?: (pos: string) => void;
  onBringForwardElement?: (sendToFront?: boolean) => void;
  onSendBackwardElement?: (sendToBack?: boolean) => void;
  onGroupElements?: (ungroup?: boolean) => void;
  onInsertColumnBreak?: (options?: {
    style?: 'dotted' | 'solid' | 'dashed' | 'clean';
    spacing?: 'compact' | 'normal' | 'generous';
    label?: string;
  }) => void;
  // SmartArt, Chart & Icons
  onInsertSmartArt?: () => void;
  onInsertChart?: () => void;
  onInsertIcon?: () => void;
  onUpdateSmartArtLayout?: (layout: string) => void;
  onUpdateSmartArtColorTheme?: (theme: string) => void;
  onAddSmartArtShape?: () => void;
  onPromoteSmartArtItem?: () => void;
  onDemoteSmartArtItem?: () => void;
  onResetSmartArt?: () => void;
  onUpdateChartType?: (type: string) => void;
  onUpdateChartTitle?: (title: string) => void;
  onUpdateChartLegend?: (pos: string) => void;
  onUpdateChartDataLabels?: (show: boolean) => void;
  onUpdateChartDimensions?: (w: number, h: number) => void;
  onOpenChartDataEditor?: () => void;
  // Picture Format Contextual Tab
  onApplyPictureStyle?: (styleId: string) => void;
  onApplyPictureBorder?: (color: string, width?: number, style?: string) => void;
  onApplyPictureEffect?: (effectId: string) => void;
  onApplyPictureCorrection?: (brightness: number, contrast: number) => void;
  onApplyPictureColor?: (preset: string) => void;
  onApplyPictureArtisticEffect?: (effectId: string) => void;
  onApplyPictureCrop?: (type: string, value?: any) => void;
  onResetPicture?: () => void;
  onChangePicture?: (newSrc: string) => void;
  onSetPictureAltText?: (alt: string) => void;
  onSetPictureDimensions?: (width?: number, height?: number) => void;
  // Mailings Tab
  onInsertMergeField?: (fieldName: string) => void;
  selectedText?: string;
}

export const OfficeRibbon: React.FC<RibbonProps> = ({
  onExecuteCommand,
  onInsertTable,
  onFormatTable,
  onInsertTableRow,
  onInsertTableColumn,
  onDeleteTableRow,
  onDeleteTableColumn,
  onDeleteTable,
  onSetTableCellShading,
  onInsertImage,
  onInsertLink,
  onPageBreak,
  onInsertBlankPage,
  onInsertTextBox,
  onInsertWordArt,
  onInsertHtml,
  onChangeCase,
  onClearFormatting,
  onSortParagraphs,
  onApplyStyle,
  onSetUnderlineStyle,
  onSetParagraphShading,
  onSetParagraphBorder,
  onSetTextEffect,
  onCopyFormatting,
  onSelectCurrentBlock,
  onUpdateTableStyleOptions,
  onSetTableThemeColor,
  onSetTableCellAlignment,
  onSetTableBorders,
  onCut,
  onCopy,
  onPaste,
  onPreviewFont,
  onPreviewFontSize,
  onPreviewStyle,
  onPreviewWordArt,
  onRevertPreview,
  onSetParagraphIndent,
  onSetParagraphSpacing,
  onRotateElement,
  onAlignElement,
  onWrapTextElement,
  onPositionElement,
  onBringForwardElement,
  onSendBackwardElement,
  onGroupElements,
  onInsertColumnBreak,
  onInsertSmartArt,
  onInsertChart,
  onInsertIcon,
  onUpdateSmartArtLayout,
  onUpdateSmartArtColorTheme,
  onAddSmartArtShape,
  onPromoteSmartArtItem,
  onDemoteSmartArtItem,
  onResetSmartArt,
  onUpdateChartType,
  onUpdateChartTitle,
  onUpdateChartLegend,
  onUpdateChartDataLabels,
  onUpdateChartDimensions,
  onOpenChartDataEditor,
  onApplyPictureStyle,
  onApplyPictureBorder,
  onApplyPictureEffect,
  onApplyPictureCorrection,
  onApplyPictureColor,
  onApplyPictureArtisticEffect,
  onApplyPictureCrop,
  onResetPicture,
  onChangePicture,
  onSetPictureAltText,
  onSetPictureDimensions,
  onInsertMergeField,
  selectedText = '',
}) => {
  const {
    activeTab,
    setActiveTab,
    setBackstageOpen,
    setCopilotOpen,
    isRibbonCollapsed,
    toggleRibbonCollapsed,
    isTableActive,
    isSmartArtActive,
    isChartActive,
    isPictureActive,
  } = useDocumentStore();

  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const toggleMenu = (menuName: string) => {
    setActiveMenu((prev) => (prev === menuName ? null : menuName));
  };

  const closeAllMenus = () => {
    setActiveMenu(null);
  };

  // Modals for Insert Tab
  const [isDrawingModalOpen, setIsDrawingModalOpen] = useState(false);
  const [isOnlineVideoModalOpen, setIsOnlineVideoModalOpen] = useState(false);
  const [isStockImagesModalOpen, setIsStockImagesModalOpen] = useState(false);
  const [isBookmarksModalOpen, setIsBookmarksModalOpen] = useState(false);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [isHeaderFooterModalOpen, setIsHeaderFooterModalOpen] = useState(false);
  const [isEquationModalOpen, setIsEquationModalOpen] = useState(false);
  const [isSymbolModalOpen, setIsSymbolModalOpen] = useState(false);

  // Picture Format Modal & File Input
  const [altTextModalOpen, setAltTextModalOpen] = useState(false);
  const [altTextInput, setAltTextInput] = useState('');
  const pictureFileInputRef = useRef<HTMLInputElement>(null);

  // Close menus on outside click
  const ribbonRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ribbonRef.current && !ribbonRef.current.contains(e.target as Node)) {
        closeAllMenus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tabs: { id: RibbonTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'insert', label: 'Insert' },
    { id: 'design', label: 'Design' },
    { id: 'layout', label: 'Layout' },
    { id: 'mailings', label: 'Mailings' },
    { id: 'review', label: 'Review' },
    { id: 'view', label: 'View' },
  ];

  return (
    <div
      ref={ribbonRef}
      className="bg-[#F3F2F1] border-b border-[#E1DFDD] flex flex-col select-none relative z-30 shrink-0 font-sans shadow-2xs"
    >
      {/* 1. Word Ribbon Tab Header Bar */}
      <div className="flex items-center justify-between px-2 pt-1 border-b border-[#E1DFDD]/60 bg-[#F3F2F1]">
        <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
          {/* File Tab Button (Blue Accent, opens Backstage) */}
          <button
            onClick={() => setBackstageOpen(true)}
            className="px-3 py-1.5 bg-[#185ABD] text-white hover:bg-[#114A9B] rounded-t text-xs font-semibold tracking-wide transition shadow-2xs cursor-pointer mr-1"
          >
            File
          </button>

          {/* Standard Navigation Tabs */}
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  isActive
                    ? 'text-[#185ABD] font-semibold bg-white/60'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            );
          })}

          {/* Contextual Tab: Table Design */}
          {isTableActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-slate-300">
              <button
                onClick={() => {
                  setActiveTab('table_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'table_design'
                    ? 'text-[#185ABD] font-semibold bg-white/60'
                    : 'text-blue-700 hover:text-blue-900 hover:bg-blue-50/50'
                }`}
              >
                <span>Table Design</span>
                {activeTab === 'table_design' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: SmartArt Design */}
          {isSmartArtActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-slate-300">
              <button
                onClick={() => {
                  setActiveTab('smartart_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'smartart_design'
                    ? 'text-[#185ABD] font-semibold bg-white/60'
                    : 'text-blue-700 hover:text-blue-900 hover:bg-blue-50/50'
                }`}
              >
                <span>SmartArt Design</span>
                {activeTab === 'smartart_design' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: Chart Design */}
          {isChartActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-slate-300">
              <button
                onClick={() => {
                  setActiveTab('chart_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'chart_design'
                    ? 'text-[#185ABD] font-semibold bg-white/60'
                    : 'text-blue-700 hover:text-blue-900 hover:bg-blue-50/50'
                }`}
              >
                <span>Chart Design</span>
                {activeTab === 'chart_design' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: Picture Format */}
          {isPictureActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-slate-300">
              <button
                onClick={() => {
                  setActiveTab('picture_format');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'picture_format'
                    ? 'text-[#185ABD] font-semibold bg-white/60'
                    : 'text-blue-700 hover:text-blue-900 hover:bg-blue-50/50'
                }`}
              >
                <span>Picture Format</span>
                {activeTab === 'picture_format' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right side of tab header */}
        <div className="flex items-center gap-2 pb-1">
          <button
            onClick={() => setCopilotOpen(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 hover:border-blue-400 text-[#185ABD] px-3 py-1 rounded text-xs font-medium transition shadow-xs cursor-pointer"
            title="Open AI Copilot Writing Assistant"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Copilot Assistant</span>
          </button>

          {/* Header Quick Expand/Collapse Button */}
          <button
            onClick={toggleRibbonCollapsed}
            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition cursor-pointer"
            title={isRibbonCollapsed ? 'Expand Ribbon (Ctrl+F1)' : 'Collapse Ribbon (Ctrl+F1)'}
          >
            {isRibbonCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. Ribbon Content Toolbar Body - Only visible when expanded */}
      {!isRibbonCollapsed && (
        <div className="h-24 px-2 py-1 flex items-center gap-2 text-xs bg-[#F9FBFD] relative z-40 overflow-visible">
          {activeTab === 'home' && (
            <HomeTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onExecuteCommand={onExecuteCommand}
              onCut={onCut}
              onCopy={onCopy}
              onPaste={onPaste}
              onChangeCase={onChangeCase}
              onClearFormatting={onClearFormatting}
              onSortParagraphs={onSortParagraphs}
              onApplyStyle={onApplyStyle}
              onSetUnderlineStyle={onSetUnderlineStyle}
              onSetParagraphShading={onSetParagraphShading}
              onSetParagraphBorder={onSetParagraphBorder}
              onSetTextEffect={onSetTextEffect}
              onCopyFormatting={onCopyFormatting}
              onSelectCurrentBlock={onSelectCurrentBlock}
              onPreviewFont={onPreviewFont}
              onPreviewFontSize={onPreviewFontSize}
              onPreviewStyle={onPreviewStyle}
              onRevertPreview={onRevertPreview}
            />
          )}

          {activeTab === 'insert' && (
            <InsertTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onExecuteCommand={onExecuteCommand}
              onInsertTable={onInsertTable}
              onInsertBlankPage={onInsertBlankPage}
              onInsertTextBox={onInsertTextBox}
              onInsertWordArt={onInsertWordArt}
              onInsertImage={onInsertImage}
              onInsertLink={onInsertLink}
              onPageBreak={onPageBreak}
              onInsertHtml={onInsertHtml}
              onInsertChart={onInsertChart}
              onInsertColumnBreak={onInsertColumnBreak}
              onPreviewWordArt={onPreviewWordArt}
              onRevertPreview={onRevertPreview}
              onOpenDrawingModal={() => setIsDrawingModalOpen(true)}
              onOpenOnlineVideoModal={() => setIsOnlineVideoModalOpen(true)}
              onOpenStockImagesModal={() => setIsStockImagesModalOpen(true)}
              onOpenBookmarksModal={() => setIsBookmarksModalOpen(true)}
              onOpenCommentModal={() => setIsCommentModalOpen(true)}
              onOpenHeaderFooterModal={() => setIsHeaderFooterModalOpen(true)}
              onOpenEquationModal={() => setIsEquationModalOpen(true)}
              onOpenSymbolModal={() => setIsSymbolModalOpen(true)}
            />
          )}

          {activeTab === 'design' && (
            <DesignTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onExecuteCommand={onExecuteCommand}
            />
          )}

          {activeTab === 'layout' && (
            <LayoutTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onExecuteCommand={onExecuteCommand}
              onSetParagraphIndent={onSetParagraphIndent}
              onSetParagraphSpacing={onSetParagraphSpacing}
              onRotateElement={onRotateElement}
              onAlignElement={onAlignElement}
              onWrapTextElement={onWrapTextElement}
              onPositionElement={onPositionElement}
              onBringForwardElement={onBringForwardElement}
              onSendBackwardElement={onSendBackwardElement}
              onGroupElements={onGroupElements}
              onInsertColumnBreak={onInsertColumnBreak}
              onPageBreak={onPageBreak}
              onInsertBlankPage={onInsertBlankPage}
            />
          )}

          {activeTab === 'mailings' && (
            <MailingsTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onInsertMergeField={
                onInsertMergeField || ((fieldName: string) => onExecuteCommand('insertText', fieldName))
              }
            />
          )}

          {activeTab === 'review' && (
            <ReviewTab
              onOpenCommentModal={() => setIsCommentModalOpen(true)}
              selectedText={selectedText}
              onExecuteCommand={onExecuteCommand}
            />
          )}

          {activeTab === 'view' && <ViewTab />}

          {activeTab === 'copilot' && <CopilotTab />}

          {activeTab === 'table_design' && isTableActive && (
            <TableDesignTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onUpdateTableStyleOptions={onUpdateTableStyleOptions}
              onFormatTable={onFormatTable}
              onSetTableThemeColor={onSetTableThemeColor}
              onSetTableCellShading={onSetTableCellShading}
              onSetTableBorders={onSetTableBorders}
              onSetTableCellAlignment={onSetTableCellAlignment}
              onInsertTableRow={onInsertTableRow}
              onInsertTableColumn={onInsertTableColumn}
              onDeleteTableRow={onDeleteTableRow}
              onDeleteTableColumn={onDeleteTableColumn}
              onDeleteTable={onDeleteTable}
            />
          )}

          {activeTab === 'smartart_design' && (
            <SmartArtDesignTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onAddSmartArtShape={onAddSmartArtShape}
              onPromoteSmartArtItem={onPromoteSmartArtItem}
              onDemoteSmartArtItem={onDemoteSmartArtItem}
              onUpdateSmartArtLayout={onUpdateSmartArtLayout}
              onUpdateSmartArtColorTheme={onUpdateSmartArtColorTheme}
              onResetSmartArt={onResetSmartArt}
            />
          )}

          {activeTab === 'chart_design' && (
            <ChartDesignTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onUpdateChartType={onUpdateChartType}
              onUpdateChartTitle={onUpdateChartTitle}
              onUpdateChartLegend={onUpdateChartLegend}
              onUpdateChartDataLabels={onUpdateChartDataLabels}
              onUpdateChartDimensions={onUpdateChartDimensions}
              onOpenChartDataEditor={onOpenChartDataEditor}
            />
          )}

          {activeTab === 'picture_format' && (
            <PictureFormatTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onApplyPictureStyle={onApplyPictureStyle}
              onApplyPictureBorder={onApplyPictureBorder}
              onApplyPictureEffect={onApplyPictureEffect}
              onApplyPictureCorrection={onApplyPictureCorrection}
              onApplyPictureColor={onApplyPictureColor}
              onApplyPictureArtisticEffect={onApplyPictureArtisticEffect}
              onApplyPictureCrop={onApplyPictureCrop}
              onResetPicture={onResetPicture}
              onChangePicture={onChangePicture}
              onSetPictureDimensions={onSetPictureDimensions}
              onPositionElement={onPositionElement}
              onWrapTextElement={onWrapTextElement}
              onBringForwardElement={onBringForwardElement}
              onSendBackwardElement={onSendBackwardElement}
              onAlignElement={onAlignElement}
              onRotateElement={onRotateElement}
              onOpenAltText={() => setAltTextModalOpen(true)}
              pictureFileInputRef={pictureFileInputRef}
            />
          )}

          {/* ARROW AT RIGHT DOWN CORNER OF RIBBON TO EXPAND AND COLLAPSE IT */}
          <div className="ml-auto self-end pb-1 pr-1">
            <button
              onClick={toggleRibbonCollapsed}
              className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition flex items-center justify-center bg-white/80 border border-slate-200 shadow-2xs cursor-pointer"
              title="Collapse Ribbon (Ctrl+F1)"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* When ribbon is collapsed, show minimal expand arrow bar at bottom right */}
      {isRibbonCollapsed && (
        <div className="absolute right-2 top-1.5 z-50">
          <button
            onClick={toggleRibbonCollapsed}
            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition flex items-center gap-1 bg-white border border-slate-200 shadow-xs text-[11px] cursor-pointer"
            title="Expand Ribbon (Ctrl+F1)"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Insert Tab Interactive Modals */}
      <DrawingModal
        isOpen={isDrawingModalOpen}
        onClose={() => setIsDrawingModalOpen(false)}
        onInsert={(html) => (onInsertHtml ? onInsertHtml(html) : onExecuteCommand('insertHTML', html))}
      />
      <OnlineVideoModal
        isOpen={isOnlineVideoModalOpen}
        onClose={() => setIsOnlineVideoModalOpen(false)}
        onInsert={(html) => (onInsertHtml ? onInsertHtml(html) : onExecuteCommand('insertHTML', html))}
      />
      <StockImagesModal
        isOpen={isStockImagesModalOpen}
        onClose={() => setIsStockImagesModalOpen(false)}
        onInsert={(html) => (onInsertHtml ? onInsertHtml(html) : onExecuteCommand('insertHTML', html))}
      />
      <BookmarksModal
        isOpen={isBookmarksModalOpen}
        onClose={() => setIsBookmarksModalOpen(false)}
        onInsertBookmark={(name) => {
          const html = `<span id="bookmark-${name}" data-bookmark-name="${name}" class="doc-bookmark" style="background: #EFF6FF; color: #185ABD; border: 1px solid #BFDBFE; padding: 1px 6px; border-radius: 4px; font-size: 11px; font-family: monospace; display: inline-flex; align-items: center; gap: 2px;">ðŸ”– ${name}</span>&nbsp;`;
          if (onInsertHtml) onInsertHtml(html);
          else onExecuteCommand('insertHTML', html);
        }}
      />
      <CommentModal
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        selectedText={selectedText || (typeof window !== 'undefined' ? window.getSelection()?.toString() || '' : '')}
        onInsertComment={(commentText, author) => {
          const sel = selectedText || (typeof window !== 'undefined' ? window.getSelection()?.toString() || '' : '');
          const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const html = `<span class="doc-comment-highlight" style="background-color: #FEF08A; border-bottom: 2px solid #EAB308; padding: 1px 3px; border-radius: 2px;" data-comment="${commentText}" data-author="${author}" data-date="${now}" title="Comment by ${author} (${now}): ${commentText}">${sel || 'Note'}<sup style="color: #CA8A04; font-weight: bold; margin-left: 2px;">💬</sup></span>&nbsp;`;
          if (onInsertHtml) onInsertHtml(html);
          else onExecuteCommand('insertHTML', html);
        }}
      />
      <HeaderFooterModal
        isOpen={isHeaderFooterModalOpen}
        onClose={() => setIsHeaderFooterModalOpen(false)}
      />
      <EquationModal
        isOpen={isEquationModalOpen}
        onClose={() => setIsEquationModalOpen(false)}
        onInsert={(html) => (onInsertHtml ? onInsertHtml(html) : onExecuteCommand('insertHTML', html))}
      />
      <SymbolModal
        isOpen={isSymbolModalOpen}
        onClose={() => setIsSymbolModalOpen(false)}
        onInsertSymbol={(sym) => {
          if (onInsertHtml) onInsertHtml(sym);
          else onExecuteCommand('insertText', sym);
        }}
      />

      {/* Hidden File Input for Picture Replacement */}
      <input
        type="file"
        ref={pictureFileInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && onChangePicture) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const result = event.target?.result;
              if (typeof result === 'string') onChangePicture(result);
            };
            reader.readAsDataURL(file);
          }
          e.target.value = '';
        }}
        accept="image/*"
        className="hidden"
      />

      {/* Picture Format Alt Text Dialog */}
      {altTextModalOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-2xs flex items-center justify-center z-50 animate-in fade-in duration-150"
          onClick={() => setAltTextModalOpen(false)}
        >
          <div
            className="bg-white rounded-lg shadow-2xl border border-slate-200 w-full max-w-md p-5 text-slate-800 relative animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-[#185ABD]" />
                <h3 className="font-semibold text-slate-900 text-sm">Alt Text</h3>
              </div>
              <button
                onClick={() => setAltTextModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded transition"
              >
                âœ•
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              How would you describe this image and its context to someone who is blind or low vision?
            </p>

            <div className="mt-3">
              <textarea
                value={altTextInput}
                onChange={(e) => setAltTextInput(e.target.value)}
                placeholder="Detailed description of the image content and purpose..."
                className="w-full h-24 p-2.5 border border-slate-300 rounded text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD] resize-none"
              />
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  setAltTextInput('');
                  onSetPictureAltText?.('');
                  setAltTextModalOpen(false);
                }}
                className="text-xs text-slate-500 hover:text-slate-700 underline cursor-pointer"
              >
                Mark as decorative
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAltTextModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onSetPictureAltText?.(altTextInput);
                    setAltTextModalOpen(false);
                  }}
                  className="px-3 py-1.5 text-xs bg-[#185ABD] hover:bg-[#114A9B] text-white font-medium rounded transition shadow-xs cursor-pointer"
                >
                  Save Alt Text
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
