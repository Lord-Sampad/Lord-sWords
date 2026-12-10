import React, { useState, useRef, Suspense } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  Puzzle,
  Braces,
} from 'lucide-react';
import { useDocumentStore, DEFAULT_RIBBON_TABS } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import { useShallow } from 'zustand/react/shallow';
import { RibbonTab, PageNumberFormat, PageNumberPosition } from '../../types/document';
import { TauriDocxService } from '../../services/tauriDocxService';
import { RibbonTooltipLayer } from './RibbonTooltipLayer';
import {
  DesktopContextMenu,
  DesktopContextMenuItem,
  useDesktopContextMenu,
} from '../shared/DesktopContextMenu';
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
  DrawTab,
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
} from './tabs';

const CurlyTemplatesTab = React.lazy(() =>
  import('../../plugins/curly-templates/CurlyTemplatesTab').then((m) => ({
    default: m.CurlyTemplatesTab,
  }))
);

const BanglaRibbonTab = React.lazy(() =>
  import('../../plugins/bangla-typing/BanglaRibbonTab').then((m) => ({
    default: m.BanglaRibbonTab,
  }))
);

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
  onInsertSignatureLine?: (config: any) => void;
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
  onInsertChart?: (type?: string) => void;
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
  onInsertShape?: (shapeId: string, options?: any) => void;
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
  onInsertSignatureLine,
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
  onInsertShape,
  onInsertMergeField,
  selectedText = '',
  onReplaceSelection,
  onInsertAiOutput,
}) => {
  const {
    activeTab,
    setActiveTab,
    setBackstageOpen,
    isRibbonCollapsed,
    toggleRibbonCollapsed,
    isTableActive,
    isSmartArtActive,
    isChartActive,
    isPictureActive,
    isBookmarksModalOpen,
    setBookmarksModalOpen,
    setCommentModalOpen,
    ribbonDensity,
    ribbonTabOrder,
    hiddenRibbonTabs,
  } = useDocumentStore(
    useShallow((s) => ({
      activeTab: s.activeTab,
      setActiveTab: s.setActiveTab,
      setBackstageOpen: s.setBackstageOpen,
      isRibbonCollapsed: s.isRibbonCollapsed,
      toggleRibbonCollapsed: s.toggleRibbonCollapsed,
      isTableActive: s.isTableActive,
      isSmartArtActive: s.isSmartArtActive,
      isChartActive: s.isChartActive,
      isPictureActive: s.isPictureActive,
      isBookmarksModalOpen: s.isBookmarksModalOpen,
      setBookmarksModalOpen: s.setBookmarksModalOpen,
      setCommentModalOpen: s.setCommentModalOpen,
      ribbonDensity: s.ribbonDensity,
      ribbonTabOrder: s.ribbonTabOrder,
      hiddenRibbonTabs: s.hiddenRibbonTabs,
    }))
  );

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const { menuState: ribbonMenu, openMenu: openRibbonMenu, closeMenu: closeRibbonMenu } =
    useDesktopContextMenu<{ tabId?: RibbonTab; tabLabel?: string }>();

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
  const tabsScrollRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [scrollOffset, setScrollOffset] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const [tabsOverflow, setTabsOverflow] = useState(false);
  const [hasRoomForCornerCollapse, setHasRoomForCornerCollapse] = useState(true);

  const measureRibbonOverflow = React.useCallback(() => {
    const tabsEl = tabsScrollRef.current;
    if (tabsEl) {
      const nextTabsOverflow = tabsEl.scrollWidth > tabsEl.clientWidth + 6;
      setTabsOverflow((prev) => (prev === nextTabsOverflow ? prev : nextTabsOverflow));
    }

    const vp = viewportRef.current;
    const tr = trackRef.current;
    if (!vp || !tr) {
      setMaxScroll((prev) => (prev === 0 ? prev : 0));
      setScrollOffset((prev) => (prev === 0 ? prev : 0));
      setHasRoomForCornerCollapse(true);
      return;
    }

    const vpWidth = vp.getBoundingClientRect().width;
    const trWidth = tr.getBoundingClientRect().width;
    const rawOverflow = Math.ceil(trWidth - vpWidth);
    // Tolerance of 2px prevents subpixel rounding from showing scroll controls when ribbon fits
    const nextMax = rawOverflow > 2 ? rawOverflow : 0;
    const nextRoom = vpWidth - trWidth >= 32;

    setHasRoomForCornerCollapse((prev) => (prev === nextRoom ? prev : nextRoom));
    setMaxScroll((prev) => (Math.abs(prev - nextMax) < 1 ? prev : nextMax));
    setScrollOffset((prev) => {
      if (nextMax === 0) return 0;
      return prev > nextMax ? nextMax : prev;
    });
  }, []);

  const isCurlyTemplatesActive = usePluginStore((s) =>
    Boolean(s.installedPlugins['curly-templates']?.enabled && s.loadedRuntimes['curly-templates'])
  );
  const curlyTabLabel = usePluginStore((s) => {
    const raw = s.installedPlugins['curly-templates']?.manifest?.ribbonTab?.label?.trim();
    return raw && raw !== 'Curly Templates' ? raw : 'Curly';
  });
  const isBanglaTypingActive = usePluginStore((s) =>
    Boolean(s.installedPlugins['bangla-typing']?.enabled && s.loadedRuntimes['bangla-typing'])
  );
  const banglaTabLabel = usePluginStore((s) => {
    const raw = s.installedPlugins['bangla-typing']?.manifest?.ribbonTab?.label?.trim();
    return raw || 'Bangla';
  });
  const setPluginManagerOpen = usePluginStore((s) => s.setPluginManagerOpen);
  const pluginUpdatesCount = usePluginStore((s) =>
    Object.keys(s.installedPlugins).filter((id) => s.isPluginUpdateAvailable(id)).length
  );
  const isPluginTabActive = activeTab.startsWith('plugin_');

  React.useEffect(() => {
    if (!isCurlyTemplatesActive && activeTab === 'plugin_curly_templates') {
      setActiveTab('home');
    }
    if (!isBanglaTypingActive && activeTab === 'plugin_bangla_typing') {
      setActiveTab('home');
    }
  }, [isCurlyTemplatesActive, isBanglaTypingActive, activeTab, setActiveTab]);

  React.useEffect(() => {
    setScrollOffset(0);
    const raf = requestAnimationFrame(measureRibbonOverflow);
    return () => cancelAnimationFrame(raf);
  }, [activeTab, ribbonDensity, ribbonTabOrder, hiddenRibbonTabs, isRibbonCollapsed, isTableActive, isSmartArtActive, isChartActive, isPictureActive, isCurlyTemplatesActive, isBanglaTypingActive, measureRibbonOverflow]);

  React.useEffect(() => {
    const vp = viewportRef.current;
    const tr = trackRef.current;
    const tabsEl = tabsScrollRef.current;
    const scheduleMeasure = () => requestAnimationFrame(measureRibbonOverflow);
    window.addEventListener('resize', scheduleMeasure);
    let cancelled = false;
    if (typeof document !== 'undefined' && (document as any).fonts?.ready) {
      (document as any).fonts.ready.then(() => {
        if (!cancelled) scheduleMeasure();
      }).catch(() => {});
    }
    if (typeof ResizeObserver === 'undefined') {
      return () => {
        cancelled = true;
        window.removeEventListener('resize', scheduleMeasure);
      };
    }
    const ro = new ResizeObserver(scheduleMeasure);
    if (typeof document !== 'undefined' && document.documentElement) {
      ro.observe(document.documentElement);
    }
    if (vp) ro.observe(vp);
    if (tr) ro.observe(tr);
    if (tabsEl) ro.observe(tabsEl);
    const attrObserver =
      typeof MutationObserver !== 'undefined' && typeof document !== 'undefined'
        ? new MutationObserver(scheduleMeasure)
        : null;
    if (attrObserver && document.documentElement) {
      attrObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-app-style', 'data-icon-theme', 'data-minimalism-less-text', 'data-ribbon-density'],
      });
    }
    return () => {
      cancelled = true;
      window.removeEventListener('resize', scheduleMeasure);
      ro.disconnect();
      attrObserver?.disconnect();
    };
  }, [measureRibbonOverflow, isRibbonCollapsed]);

  const scrollRibbonBy = (delta: number) => {
    const vp = viewportRef.current;
    const tr = trackRef.current;
    const raw =
      vp && tr
        ? Math.ceil(tr.getBoundingClientRect().width - vp.getBoundingClientRect().width)
        : maxScroll;
    const currentMax = raw > 2 ? raw : 0;
    setScrollOffset((prev) => Math.max(0, Math.min(currentMax, prev + delta)));
  };

  const handleRibbonWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (maxScroll <= 0) return;
    // Do not intercept vertical scrolling inside open dropdown popovers
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('[class*="absolute"]')) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      ? e.deltaX
      : e.shiftKey
      ? e.deltaY
      : 0;
    if (delta !== 0) {
      e.preventDefault();
      scrollRibbonBy(delta);
    }
  };

  const tabBtnPadding =
    ribbonDensity === 'compact'
      ? 'px-2.5 py-0.5 min-h-[24px] text-[11px]'
      : ribbonDensity === 'comfortable'
      ? 'px-4 py-2 min-h-[40px] text-[13px]'
      : 'px-3.5 py-2 text-xs';

  const fileBtnPadding =
    ribbonDensity === 'compact'
      ? 'px-2.5 py-0.5 min-h-[24px] text-[11px]'
      : ribbonDensity === 'comfortable'
      ? 'px-4 py-2 min-h-[36px] text-[13px]'
      : 'px-3 py-1.5 text-xs';

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ribbonRef.current && !ribbonRef.current.contains(e.target as Node)) {
        closeAllMenus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tabs: { id: RibbonTab; label: string }[] = React.useMemo(() => {
    const labelMap = new Map(DEFAULT_RIBBON_TABS.map((t) => [t.id, t.label]));
    const base = ribbonTabOrder
      .filter((id) => !hiddenRibbonTabs.includes(id))
      .map((id) => ({ id, label: labelMap.get(id) || id })) as { id: RibbonTab; label: string }[];
    if (isCurlyTemplatesActive) {
      base.push({ id: 'plugin_curly_templates', label: curlyTabLabel });
    }
    if (isBanglaTypingActive) {
      base.push({ id: 'plugin_bangla_typing', label: banglaTabLabel });
    }
    return base;
  }, [ribbonTabOrder, hiddenRibbonTabs, isCurlyTemplatesActive, curlyTabLabel, isBanglaTypingActive, banglaTabLabel]);

  return (
    <div
      ref={ribbonRef}
      onContextMenu={(e) => {
        const t = e.target as HTMLElement | null;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
        openRibbonMenu(e, {});
      }}
      className="office-ribbon w-full max-w-full [overflow-x:clip] [overflow-y:visible] bg-ribbon-bg border-b border-ribbon-border flex flex-col select-none relative z-30 shrink-0 font-sans shadow-2xs no-print"
    >
      {/* 1. Word Ribbon Tab Header Bar */}
      <div className="flex items-center justify-between px-2 pt-1 border-b border-ribbon-border/60 bg-ribbon-bg">
        <div
          ref={tabsScrollRef}
          className="flex items-center gap-0.5 overflow-x-auto no-scrollbar flex-1 min-w-0"
        >
          {/* File Tab Button (Accent, opens Backstage) */}
          <button
            onClick={() => setBackstageOpen(true)}
            className={`${fileBtnPadding} bg-brand-primary text-brand-primary-text hover:bg-brand-primary-hover rounded-t font-semibold tracking-wide transition shadow-2xs cursor-pointer mr-1 shrink-0`}
            title="File Menu — Open, Save, Print & Options"
          >
            File
          </button>

          {/* Standard Navigation Tabs & Distinctly Themed Plugin Tabs */}
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const isPluginTab = tab.id.startsWith('plugin_');
            if (isPluginTab) {
              const isBanglaTab = tab.id === 'plugin_bangla_typing';
              return (
                <div
                  key={tab.id}
                  className="flex items-center ml-1.5 pl-1.5 border-l border-ribbon-border/70 shrink-0"
                >
                  <button
                    data-ribbon-plugin-tab={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      closeAllMenus();
                    }}
                    title={
                      isBanglaTab
                        ? `${tab.label} Plugin Tab — Bangla Fonts, Typing, Keyboard Map & Tools`
                        : `${tab.label} Plugin Tab — Tags, Logic, Data & Export`
                    }
                    className={`relative ${tabBtnPadding} rounded-t-md border border-b-0 flex items-center gap-1.5 font-medium transition-colors cursor-pointer select-none shrink-0 ${
                      isBanglaTab
                        ? isActive
                          ? 'bg-ribbon-toolbar-bg border-emerald-500/40 dark:border-emerald-400/35 text-emerald-700 dark:text-emerald-200 font-semibold shadow-2xs'
                          : 'bg-emerald-500/[0.07] hover:bg-emerald-500/15 dark:bg-emerald-400/[0.08] dark:hover:bg-emerald-400/16 border-emerald-500/20 dark:border-emerald-400/20 text-emerald-700 dark:text-emerald-300'
                        : isActive
                        ? 'bg-ribbon-toolbar-bg border-violet-500/40 dark:border-violet-400/35 text-violet-700 dark:text-violet-200 font-semibold shadow-2xs'
                        : 'bg-violet-500/[0.07] hover:bg-violet-500/15 dark:bg-violet-400/[0.08] dark:hover:bg-violet-400/16 border-violet-500/20 dark:border-violet-400/20 text-violet-700 dark:text-violet-300'
                    }`}
                  >
                    {isBanglaTab ? (
                      <span className="text-[12px] font-bold leading-none text-emerald-600 dark:text-emerald-400 shrink-0">
                        অ
                      </span>
                    ) : (
                      <Braces className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                    )}
                    <span>{tab.label}</span>
                    {isActive && (
                      <div
                        className={`absolute bottom-0 left-1 right-1 h-[2.5px] rounded-full ${
                          isBanglaTab
                            ? 'bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-400'
                            : 'bg-gradient-to-r from-violet-600 to-indigo-500 dark:from-violet-400 dark:to-indigo-400'
                        }`}
                      />
                    )}
                  </button>
                </div>
              );
            }
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  closeAllMenus();
                }}
                onContextMenu={(e) => openRibbonMenu(e, { tabId: tab.id, tabLabel: tab.label })}
                title={`Switch to ${tab.label} tab`}
                className={`relative ${tabBtnPadding} font-medium transition-colors cursor-pointer select-none shrink-0 ${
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
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border shrink-0">
              <button
                onClick={() => {
                  setActiveTab('table_design');
                  closeAllMenus();
                }}
                title="Table Design Tools — Styles, shading, borders & cells"
                className={`relative ${tabBtnPadding} font-medium transition-colors cursor-pointer select-none ${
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
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border shrink-0">
              <button
                onClick={() => {
                  setActiveTab('smartart_design');
                  closeAllMenus();
                }}
                title="SmartArt Design Tools — Layouts, colors & hierarchy"
                className={`relative ${tabBtnPadding} font-medium transition-colors cursor-pointer select-none ${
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
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border shrink-0">
              <button
                onClick={() => {
                  setActiveTab('chart_design');
                  closeAllMenus();
                }}
                title="Chart Design Tools — Chart types, data & labels"
                className={`relative ${tabBtnPadding} font-medium transition-colors cursor-pointer select-none ${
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
            <div className="flex items-center ml-1 pl-1 border-l border-ribbon-border shrink-0">
              <button
                onClick={() => {
                  setActiveTab('picture_format');
                  closeAllMenus();
                }}
                title="Picture Format Tools — Styles, borders, crop & layout"
                className={`relative ${tabBtnPadding} font-medium transition-colors cursor-pointer select-none ${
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
        </div>

        {/* Right side of tab header: Tab Scroll Buttons + Quick Expand/Collapse */}
        <div className="flex items-center gap-1 pb-1 shrink-0 ml-auto pl-2">
          {tabsOverflow && (
            <div className="flex items-center gap-0.5 mr-1">
              <button
                type="button"
                onClick={() => tabsScrollRef.current?.scrollBy({ left: -140, behavior: 'smooth' })}
                className="p-0.5 hover:bg-ribbon-btn-hover rounded text-ribbon-text-muted hover:text-ribbon-text transition cursor-pointer"
                title="Scroll tabs left"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => tabsScrollRef.current?.scrollBy({ left: 140, behavior: 'smooth' })}
                className="p-0.5 hover:bg-ribbon-btn-hover rounded text-ribbon-text-muted hover:text-ribbon-text transition cursor-pointer"
                title="Scroll tabs right"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {/* Plugin Store Quick Button */}
          <button
            type="button"
            data-testid="ribbon-plugin-store-btn"
            onClick={() => setPluginManagerOpen(true)}
            className="relative p-1 hover:bg-violet-500/12 rounded text-violet-700 dark:text-violet-300 transition cursor-pointer"
            title="Open Plugin Store (Browse, Download & Update Plugins)"
          >
            <Puzzle className="w-3.5 h-3.5" />
            {pluginUpdatesCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-violet-500 ring-1 ring-ribbon-bg" />
            )}
          </button>

          {/* Header Quick Expand/Collapse Button */}
          <button
            onClick={toggleRibbonCollapsed}
            className="p-1 hover:bg-ribbon-btn-hover rounded text-ribbon-text-muted hover:text-ribbon-text transition cursor-pointer"
            title={isRibbonCollapsed ? 'Expand Ribbon (Ctrl+F1)' : 'Collapse Ribbon (Ctrl+F1)'}
          >
            {isRibbonCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. Ribbon Content Toolbar Body - Only visible when expanded */}
      {!isRibbonCollapsed && (
        <div
          className={`office-ribbon-body h-24 px-1.5 py-1 flex items-center text-xs text-ribbon-text relative z-40 overflow-visible border-b transition-colors ${
            isPluginTabActive
              ? 'bg-ribbon-toolbar-bg bg-gradient-to-b from-violet-500/[0.06] to-transparent dark:from-violet-400/[0.07] dark:to-transparent border-b-violet-500/35 dark:border-b-violet-400/30'
              : 'bg-ribbon-toolbar-bg border-ribbon-border'
          }`}
        >
          {maxScroll > 0 && scrollOffset > 0 && (
            <button
              type="button"
              onClick={() => scrollRibbonBy(-220)}
              className="absolute left-1 top-1/2 -translate-y-1/2 z-50 h-12 w-5 rounded flex items-center justify-center border border-ribbon-border bg-surface-primary/95 hover:bg-ribbon-btn-hover text-ribbon-text cursor-pointer shadow-md transition"
              title="Scroll ribbon left"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <div
            ref={viewportRef}
            onWheel={handleRibbonWheel}
            className="flex-1 min-w-0 h-full relative [overflow-x:clip] [overflow-y:visible]"
          >
            <div
              ref={trackRef}
              className="office-ribbon-track flex items-center gap-2 h-full w-max transition-transform duration-150 ease-out"
              style={maxScroll > 0 && scrollOffset > 0 ? { transform: `translateX(-${scrollOffset}px)` } : undefined}
            >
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
              onInsertSignatureLine={onInsertSignatureLine}
              onInsertImage={onInsertImage}
              onInsertLink={onInsertLink}
              onPageBreak={onPageBreak}
              onInsertHtml={onInsertHtml}
              onInsertChart={onInsertChart}
              onInsertColumnBreak={onInsertColumnBreak}
              onPreviewWordArt={onPreviewWordArt}
              onRevertPreview={onRevertPreview}
              onOpenOnlineVideoModal={() => setIsOnlineVideoModalOpen(true)}
              onOpenStockImagesModal={() => setIsStockImagesModalOpen(true)}
              onOpenBookmarksModal={() => setBookmarksModalOpen(true)}
              onOpenCommentModal={() => setCommentModalOpen(true)}
              onOpenHeaderFooterModal={() => setIsHeaderFooterModalOpen(true)}
              onOpenEquationModal={() => setIsEquationModalOpen(true)}
              onOpenSymbolModal={() => setIsSymbolModalOpen(true)}
            />
          )}

          {activeTab === 'draw' && (
            <DrawTab
              activeMenu={activeMenu}
              toggleMenu={toggleMenu}
              closeAllMenus={closeAllMenus}
              onOpenDrawingModal={() => setIsDrawingModalOpen(true)}
              onInsertTextBox={() => onInsertTextBox?.('simple')}
              onInsertShape={onInsertShape}
              onInsertHtml={onInsertHtml}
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

          {activeTab === 'plugin_curly_templates' && isCurlyTemplatesActive && (
            <Suspense fallback={null}>
              <CurlyTemplatesTab />
            </Suspense>
          )}

          {activeTab === 'plugin_bangla_typing' && isBanglaTypingActive && (
            <Suspense fallback={null}>
              <BanglaRibbonTab
                selectedText={selectedText}
                onExecuteCommand={onExecuteCommand}
                onInsertText={async (txt, applyFont) => {
                  if (applyFont) {
                    await onExecuteCommand('fontName', applyFont);
                  }
                  await onExecuteCommand('insertText', txt);
                }}
              />
            </Suspense>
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

            </div>
          </div>

          {maxScroll > 0 && scrollOffset < maxScroll && (
            <button
              type="button"
              onClick={() => scrollRibbonBy(220)}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 z-50 h-12 w-5 rounded flex items-center justify-center border border-ribbon-border bg-surface-primary/95 hover:bg-ribbon-btn-hover text-ribbon-text cursor-pointer shadow-md transition"
              title="Scroll ribbon right"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          {/* ARROW AT RIGHT DOWN CORNER OF RIBBON WHEN THERE IS CLEAR SPACE */}
          {maxScroll === 0 && hasRoomForCornerCollapse && (
            <div className="absolute right-1.5 bottom-1 z-30">
              <button
                onClick={toggleRibbonCollapsed}
                className="p-1 hover:bg-ribbon-btn-hover rounded text-ribbon-text-muted hover:text-ribbon-text transition flex items-center justify-center bg-surface-primary border border-ribbon-border shadow-2xs cursor-pointer"
                title="Collapse Ribbon (Ctrl+F1)"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {maxScroll > 0 && (
            <div className="absolute bottom-0 left-1.5 right-1.5 h-[2px] bg-ribbon-border/50 pointer-events-none">
              <div
                className="h-full bg-brand-primary/80 rounded-full transition-all duration-150"
                style={{
                  width: `${Math.max(18, Math.min(100, ((viewportRef.current?.clientWidth || 1) / Math.max(1, trackRef.current?.getBoundingClientRect().width || 1)) * 100))}%`,
                  marginLeft: `${Math.max(0, (scrollOffset / Math.max(1, maxScroll)) * (100 - Math.max(18, Math.min(100, ((viewportRef.current?.clientWidth || 1) / Math.max(1, trackRef.current?.getBoundingClientRect().width || 1)) * 100))))}%`,
                }}
              />
            </div>
          )}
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
      <RibbonTooltipLayer
        ribbonRef={ribbonRef}
        activeMenu={activeMenu}
        activeTab={activeTab}
        isRibbonCollapsed={isRibbonCollapsed}
      />
      <DesktopContextMenu
        isOpen={ribbonMenu.isOpen}
        x={ribbonMenu.x}
        y={ribbonMenu.y}
        onClose={closeRibbonMenu}
        testId="ribbon-context-menu"
        ariaLabel="Ribbon Context Menu"
        items={(() => {
          const store = useDocumentStore.getState();
          const ctxTab = ribbonMenu.payload;
          const canHideTab =
            ctxTab?.tabId &&
            ctxTab.tabId !== 'home' &&
            !ctxTab.tabId.startsWith('plugin_') &&
            DEFAULT_RIBBON_TABS.some((d) => d.id === ctxTab.tabId);
          const list: DesktopContextMenuItem[] = [
            {
              type: 'item',
              id: 'ribbon-collapse-toggle',
              label: isRibbonCollapsed ? 'Expand the Ribbon' : 'Collapse the Ribbon',
              shortcut: 'Ctrl+F1',
              onSelect: () => toggleRibbonCollapsed(),
            },
            { type: 'divider' },
            { type: 'header', label: 'Ribbon Density' },
            {
              type: 'item',
              id: 'ribbon-density-compact',
              label: 'Compact',
              checked: ribbonDensity === 'compact',
              onSelect: () => store.setRibbonDensity('compact'),
            },
            {
              type: 'item',
              id: 'ribbon-density-normal',
              label: 'Normal',
              checked: ribbonDensity === 'normal',
              onSelect: () => store.setRibbonDensity('normal'),
            },
            {
              type: 'item',
              id: 'ribbon-density-comfortable',
              label: 'Comfortable',
              checked: ribbonDensity === 'comfortable',
              onSelect: () => store.setRibbonDensity('comfortable'),
            },
            { type: 'divider' },
            ...(canHideTab
              ? [
                  {
                    type: 'item' as const,
                    id: 'ribbon-hide-tab',
                    label: `Hide "${ctxTab?.tabLabel || ctxTab?.tabId}" Tab`,
                    onSelect: () => store.toggleRibbonTabVisibility(ctxTab!.tabId as any),
                  },
                ]
              : []),
            ...(hiddenRibbonTabs.length > 0
              ? [
                  {
                    type: 'item' as const,
                    id: 'ribbon-show-all-tabs',
                    label: `Show All Hidden Tabs (${hiddenRibbonTabs.length})`,
                    onSelect: () => store.resetRibbonCustomization(),
                  },
                ]
              : []),
            {
              type: 'item',
              id: 'ribbon-customize',
              label: 'Customize the Ribbon...',
              onSelect: () => store.openOptionsToTab('ribbon'),
            },
          ];
          return list;
        })()}
      />
    </div>
  );
});

OfficeRibbon.displayName = 'OfficeRibbon';
