import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Eye,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import { RibbonTab, PageNumberFormat, PageNumberPosition } from '../../types/document';
import { TauriDocxService } from '../../services/tauriDocxService';
import { DrawingModal } from '../dialogs/DrawingModal';
import { OnlineVideoModal } from '../dialogs/OnlineVideoModal';
import { StockImagesModal } from '../dialogs/StockImagesModal';
import { BookmarksModal } from '../dialogs/BookmarksModal';
import { CommentModal } from '../dialogs/CommentModal';
import { HeaderFooterModal } from '../dialogs/HeaderFooterModal';
import { EquationModal } from '../dialogs/EquationModal';
import { SymbolModal } from '../dialogs/SymbolModal';
import { TableOfContentsDialog } from '../dialogs/TableOfContentsDialog';
import { SmartLookupModal } from '../dialogs/SmartLookupModal';
import { CitationSourceModal } from '../dialogs/CitationSourceModal';
import { CaptionDialog } from '../dialogs/CaptionDialog';
import { CrossReferenceDialog } from '../dialogs/CrossReferenceDialog';
import { MarkIndexDialog } from '../dialogs/MarkIndexDialog';
import { MarkAuthorityDialog } from '../dialogs/MarkAuthorityDialog';
import { FootnoteOptionsDialog } from '../dialogs/FootnoteOptionsDialog';



// Modular Tabs
import {
  HomeTab,
  InsertTab,
  DesignTab,
  LayoutTab,
  ReferencesTab,
  MailingsTab,
  ReviewTab,
  ViewTab,
  CopilotTab,
  TableDesignTab,
  SmartArtDesignTab,
  ChartDesignTab,
  PictureFormatTab,
  DrawingToolsTab,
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
  onMergeCells?: () => void;
  onSplitCells?: () => void;
  onDistributeColumns?: () => void;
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
  onInsertBookmark?: (name: string) => void;
  onInsertComment?: (commentText: string, author: string) => void;
  onInsertTextBox?: (style?: string) => void;
  onInsertWordArt?: (stylePreset?: string) => void;
  onInsertCodeBlock?: (codeText?: string, language?: string) => void;
  // Layout Tab handlers
  onSetParagraphIndent?: (type: 'left' | 'right', valueInInches: number) => void;
  onSetParagraphSpacing?: (type: 'before' | 'after', valueInPt: number) => void;
  onRotateElement?: (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => void;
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
  onDeletePicture?: () => void;
  onChangePicture?: (newSrc: string) => void;
  onSetPictureAltText?: (alt: string) => void;
  onSetPictureDimensions?: (width?: number, height?: number) => void;
  // Drawing Tools Contextual Tab
  onUpdateDrawingStyle?: (updates: any) => void;
  onDeleteDrawing?: () => void;
  // Mailings Tab
  onInsertMergeField?: (fieldName: string) => void;
  selectedText?: string;
  onReplaceSelection?: (html: string) => void;
  onInsertAiOutput?: (html: string, mode: 'insert' | 'replace') => void;
}

export const OfficeRibbon: React.FC<RibbonProps> = React.memo(({
  onExecuteCommand,
  onInsertTable,
  onFormatTable,
  onInsertTableRow,
  onInsertTableColumn,
  onDeleteTableRow,
  onDeleteTableColumn,
  onDeleteTable,
  onMergeCells,
  onSplitCells,
  onDistributeColumns,
  onSetTableCellShading,
  onInsertImage,
  onInsertLink,
  onPageBreak,
  onInsertBlankPage,
  onInsertBookmark,
  onInsertComment,
  onInsertTextBox,
  onInsertWordArt,
  onInsertCodeBlock,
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
  onDeletePicture,
  onChangePicture,
  onSetPictureAltText,
  onSetPictureDimensions,
  onUpdateDrawingStyle,
  onDeleteDrawing,
  onInsertMergeField,
  selectedText = '',
  onReplaceSelection,
  onInsertAiOutput,
}) => {
  const {
    activeTab,
    setActiveTab,
    setBackstageOpen,
    isCopilotOpen,
    setCopilotOpen,
    isRibbonCollapsed,
    toggleRibbonCollapsed,
    isTableActive,
    isSmartArtActive,
    isChartActive,
    isPictureActive,
    isDrawingActive,
    isBookmarksModalOpen,
    setBookmarksModalOpen,
    setCommentModalOpen,
  } = useDocumentStore(
    useShallow((s) => ({
      activeTab: s.activeTab,
      setActiveTab: s.setActiveTab,
      setBackstageOpen: s.setBackstageOpen,
      isCopilotOpen: s.isCopilotOpen,
      setCopilotOpen: s.setCopilotOpen,
      isRibbonCollapsed: s.isRibbonCollapsed,
      toggleRibbonCollapsed: s.toggleRibbonCollapsed,
      isTableActive: s.isTableActive,
      isSmartArtActive: s.isSmartArtActive,
      isChartActive: s.isChartActive,
      isPictureActive: s.isPictureActive,
      isDrawingActive: s.isDrawingActive,
      isBookmarksModalOpen: s.isBookmarksModalOpen,
      setBookmarksModalOpen: s.setBookmarksModalOpen,
      setCommentModalOpen: s.setCommentModalOpen,
    }))
  );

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
  const [isHeaderFooterModalOpen, setIsHeaderFooterModalOpen] = useState(false);
  const [isEquationModalOpen, setIsEquationModalOpen] = useState(false);
  const [isSymbolModalOpen, setIsSymbolModalOpen] = useState(false);

  // References Tab Modals State
  const [isTocDialogOpen, setIsTocDialogOpen] = useState(false);
  const [isSmartLookupOpen, setIsSmartLookupOpen] = useState(false);
  const [smartLookupTab, setSmartLookupTab] = useState<'smart_lookup' | 'researcher'>('smart_lookup');
  const [isManageSourcesOpen, setIsManageSourcesOpen] = useState(false);
  const [sourceModalMode, setSourceModalMode] = useState<'manage' | 'create'>('manage');
  const [isCaptionDialogOpen, setIsCaptionDialogOpen] = useState(false);
  const [isCrossReferenceOpen, setIsCrossReferenceOpen] = useState(false);
  const [isMarkIndexOpen, setIsMarkIndexOpen] = useState(false);
  const [isMarkAuthorityOpen, setIsMarkAuthorityOpen] = useState(false);
  const [isFootnoteOptionsOpen, setIsFootnoteOptionsOpen] = useState(false);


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
    { id: 'references', label: 'References' },
    { id: 'mailings', label: 'Mailings' },
    { id: 'review', label: 'Review' },
    { id: 'view', label: 'View' },
    { id: 'copilot', label: 'Copilot' },
  ];

  return (
    <div
      ref={ribbonRef}
      className="office-ribbon bg-ribbon-bg border-b border-ribbon-border flex flex-col select-none relative z-30 shrink-0 font-sans shadow-2xs no-print"
    >
      {/* 1. Word Ribbon Tab Header Bar */}
      <div className="flex items-center justify-between px-2 pt-1 border-b border-ribbon-border/60 bg-ribbon-bg">
        <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
          {/* File Tab Button (Blue Accent, opens Backstage) */}
          <button
            onClick={() => setBackstageOpen(true)}
            className="px-3 py-1.5 bg-brand-primary text-brand-primary-text hover:bg-brand-primary-hover rounded-t text-xs font-semibold tracking-wide transition shadow-2xs cursor-pointer mr-1"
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
                    ? 'text-ribbon-tab-active-text font-semibold bg-ribbon-toolbar-bg'
                    : 'text-ribbon-text hover:text-ribbon-text hover:bg-ribbon-btn-hover'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-brand-primary rounded-full" />
                )}
              </button>
            );
          })}

          {/* Contextual Tab: Table Design */}
          {isTableActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border">
              <button
                onClick={() => {
                  setActiveTab('table_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'table_design'
                    ? 'text-ribbon-tab-active-text font-semibold bg-ribbon-toolbar-bg'
                    : 'text-brand-primary hover:text-brand-primary-hover hover:bg-ribbon-btn-hover'
                }`}
              >
                <span>Table Design</span>
                {activeTab === 'table_design' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-brand-primary rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: SmartArt Design */}
          {isSmartArtActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border">
              <button
                onClick={() => {
                  setActiveTab('smartart_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'smartart_design'
                    ? 'text-ribbon-tab-active-text font-semibold bg-ribbon-toolbar-bg'
                    : 'text-brand-primary hover:text-brand-primary-hover hover:bg-ribbon-btn-hover'
                }`}
              >
                <span>SmartArt Design</span>
                {activeTab === 'smartart_design' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-brand-primary rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: Chart Design */}
          {isChartActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border">
              <button
                onClick={() => {
                  setActiveTab('chart_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'chart_design'
                    ? 'text-ribbon-tab-active-text font-semibold bg-ribbon-toolbar-bg'
                    : 'text-brand-primary hover:text-brand-primary-hover hover:bg-ribbon-btn-hover'
                }`}
              >
                <span>Chart Design</span>
                {activeTab === 'chart_design' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-brand-primary rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: Picture Format */}
          {isPictureActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border">
              <button
                onClick={() => {
                  setActiveTab('picture_format');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'picture_format'
                    ? 'text-ribbon-tab-active-text font-semibold bg-ribbon-toolbar-bg'
                    : 'text-brand-primary hover:text-brand-primary-hover hover:bg-ribbon-btn-hover'
                }`}
              >
                <span>Picture Format</span>
                {activeTab === 'picture_format' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-brand-primary rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: Drawing Tools / Shape Format */}
          {isDrawingActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border">
              <button
                onClick={() => {
                  setActiveTab('drawing_tools');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer select-none ${
                  activeTab === 'drawing_tools'
                    ? 'text-ribbon-tab-active-text font-semibold bg-ribbon-toolbar-bg'
                    : 'text-brand-primary hover:text-brand-primary-hover hover:bg-ribbon-btn-hover'
                }`}
              >
                <span>Shape Format</span>
                {activeTab === 'drawing_tools' && (
                  <div className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-brand-primary rounded-full" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right side of tab header: Utility actions */}
        <div className="flex items-center gap-2 pb-1 shrink-0 ml-auto pl-2">
          <button
            onClick={() => setCopilotOpen(!isCopilotOpen)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition shadow-xs cursor-pointer ${
              isCopilotOpen
                ? 'bg-brand-primary text-white border border-brand-primary'
                : 'bg-brand-primary/10 border border-brand-primary/20 hover:border-brand-primary text-brand-primary'
            }`}
            title="Toggle Microsoft Copilot AI Assistant"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isCopilotOpen ? 'text-amber-300 animate-pulse' : 'text-brand-primary'}`} />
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
        <div className="h-24 px-2 py-1 flex items-center gap-2 text-xs bg-ribbon-toolbar-bg text-ribbon-text relative z-40 overflow-visible border-b border-ribbon-border">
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
              onInsertCodeBlock={onInsertCodeBlock}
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
              onOpenBookmarksModal={() => setBookmarksModalOpen(true)}
              onOpenCommentModal={() => setCommentModalOpen(true)}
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

          
          {activeTab === 'references' && (
            <ReferencesTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onOpenTocDialog={() => setIsTocDialogOpen(true)}
              onOpenSmartLookup={(tab = 'smart_lookup') => {
                setSmartLookupTab(tab);
                setIsSmartLookupOpen(true);
              }}
              onOpenManageSources={() => {
                setSourceModalMode('manage');
                setIsManageSourcesOpen(true);
              }}
              onOpenNewSource={() => {
                setSourceModalMode('create');
                setIsManageSourcesOpen(true);
              }}
              onOpenCaptionDialog={() => setIsCaptionDialogOpen(true)}
              onOpenCrossReferenceDialog={() => setIsCrossReferenceOpen(true)}
              onOpenMarkIndexDialog={() => setIsMarkIndexOpen(true)}
              onOpenMarkAuthorityDialog={() => setIsMarkAuthorityOpen(true)}
              onOpenFootnoteOptionsDialog={() => setIsFootnoteOptionsOpen(true)}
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
              onOpenCommentModal={() => setCommentModalOpen(true)}
              selectedText={selectedText}
              onExecuteCommand={onExecuteCommand}
            />
          )}

          {activeTab === 'view' && (
            <ViewTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
            />
          )}

          {activeTab === 'copilot' && (
            <CopilotTab
              selectedText={selectedText}
              onInsertHtml={onInsertHtml}
              onReplaceSelection={onReplaceSelection}
              onInsertAiOutput={onInsertAiOutput}
              onExecuteCommand={onExecuteCommand}
            />
          )}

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
              onMergeCells={onMergeCells}
              onSplitCells={onSplitCells}
              onDistributeColumns={onDistributeColumns}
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
              onWrapTextElement={onWrapTextElement}
              onPositionElement={onPositionElement}
              onRotateElement={onRotateElement}
              onBringForwardElement={onBringForwardElement}
              onSendBackwardElement={onSendBackwardElement}
              onAlignElement={onAlignElement}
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
              onWrapTextElement={onWrapTextElement}
              onPositionElement={onPositionElement}
              onRotateElement={onRotateElement}
              onBringForwardElement={onBringForwardElement}
              onSendBackwardElement={onSendBackwardElement}
              onAlignElement={onAlignElement}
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
              onDeletePicture={onDeletePicture}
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

          {activeTab === 'drawing_tools' && (
            <DrawingToolsTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onOpenDrawingEditor={() => setIsDrawingModalOpen(true)}
              onUpdateDrawingStyle={onUpdateDrawingStyle}
              onDeleteDrawing={onDeleteDrawing}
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

      {/* Insert Tab & References Tab Interactive Modals (Portaled directly to document.body to stay above ribbon, ruler and canvas) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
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
              onClose={() => setBookmarksModalOpen(false)}
              onInsertBookmark={(name) => {
                if (onInsertBookmark) {
                  onInsertBookmark(name);
                } else {
                  TauriDocxService.insertBookmark(name);
                }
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
            
            {/* References Tab Dialogs */}
            <TableOfContentsDialog
              isOpen={isTocDialogOpen}
              onClose={() => setIsTocDialogOpen(false)}
            />
            <SmartLookupModal
              isOpen={isSmartLookupOpen}
              onClose={() => setIsSmartLookupOpen(false)}
              defaultTab={smartLookupTab}
            />
            <CitationSourceModal
              isOpen={isManageSourcesOpen}
              onClose={() => setIsManageSourcesOpen(false)}
              initialMode={sourceModalMode}
            />
            <CaptionDialog
              isOpen={isCaptionDialogOpen}
              onClose={() => setIsCaptionDialogOpen(false)}
            />
            <CrossReferenceDialog
              isOpen={isCrossReferenceOpen}
              onClose={() => setIsCrossReferenceOpen(false)}
            />
            <MarkIndexDialog
              isOpen={isMarkIndexOpen}
              onClose={() => setIsMarkIndexOpen(false)}
            />
            <MarkAuthorityDialog
              isOpen={isMarkAuthorityOpen}
              onClose={() => setIsMarkAuthorityOpen(false)}
            />
            <FootnoteOptionsDialog
              isOpen={isFootnoteOptionsOpen}
              onClose={() => setIsFootnoteOptionsOpen(false)}
            />

            <SymbolModal
              isOpen={isSymbolModalOpen}
              onClose={() => setIsSymbolModalOpen(false)}
              onInsertSymbol={(sym) => {
                onExecuteCommand('insertText', sym);
              }}
            />
          </>,
          document.body
        )}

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
            className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-md p-5 relative animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-dialog-border">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-brand-primary" />
                <h3 className="font-semibold text-dialog-text text-sm">Alt Text</h3>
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
                className="w-full h-24 p-2.5 bg-input-bg border border-input-border text-input-text placeholder-input-placeholder rounded text-xs focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary resize-none"
              />
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-dialog-border">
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
                  className="px-3 py-1.5 text-xs bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text rounded transition cursor-pointer border border-dialog-btn-secondary-border"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onSetPictureAltText?.(altTextInput);
                    setAltTextModalOpen(false);
                  }}
                  className="px-3 py-1.5 text-xs bg-brand-primary hover:bg-brand-hover text-white font-medium rounded transition shadow-xs cursor-pointer"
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
});

OfficeRibbon.displayName = 'OfficeRibbon';
