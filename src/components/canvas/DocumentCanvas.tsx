import React, {
  useRef,
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
  useMemo,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useDocumentStore } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import { useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { useBanglaTypingStore } from '../../store/banglaTypingStore';
import {
  applyPhoneticCandidateChoice,
  processBanglaKeyDown,
} from '../../plugins/bangla-typing/banglaTypingHelpers';
import { findCommandForKeyEvent } from '../../lib/keyboardShortcuts';
import { executeWorkspaceShortcutCommand } from '../../lib/shortcutDispatcher';
import { useSpellCheck } from '../../hooks/useSpellCheck';
import { reviewService } from '../../services/reviewService';
import {
  TauriDocxService,
  PageDisplayList,
  CaretRect,
  ActiveFormattingDto,
  TextItem,
  ImageItem,
  IllustrationItem,
} from '../../services/tauriDocxService';
import {
  DocumentCanvasHandle,
  AiDiffRect,
  AiPendingDiff,
  SpellPopoverState,
  WORDART_STYLES,
  WORDART_CONFIGS,
  CANONICAL_PAGE_BREAK,
  PAGE_BREAK_REGEX,
  splitContentIntoPages,
  applyTableStylingToElement,
  hexToRgb,
  hexToRgba,
  drawPageBorderOnCanvas,
} from './canvasUtils';
import { SmartArtItem } from '../../types/document';
import { ImageOverlay } from './overlays/ImageOverlay';
import { SmartArtOverlay } from './overlays/SmartArtOverlay';
import { SpellingPopover } from './SpellingPopover';
import { WordContextMenu } from './WordContextMenu';
import {
  DesktopContextMenu,
  useDesktopContextMenu,
} from '../shared/DesktopContextMenu';
import { useCopilotStore } from '../../store/copilotStore';
import { MiniFormatToolbar } from './MiniFormatToolbar';
import { AUTOCORRECT_DELIMITER_REGEX, findAutoCorrectMatch } from '../../lib/autoCorrectUtils';
import { WebLayoutToolbar } from './WebLayoutToolbar';
import { tokenizeWordsForLanguage } from '../../lib/proofingDictionaries';
import {
  classifyDroppedFile,
  isExternalFileDrag,
  readImageFileWithFittedSize,
} from '../../lib/dropMediaUtils';
import { ReadModeView } from './ReadModeView';
import { OutlineView } from './OutlineView';
import { DraftView } from './DraftView';
import { CanvasCommentItem } from './CanvasCommentItem';
import { CanvasIllustrationItem } from './CanvasIllustrationItem';
import { DrawingCanvasOverlay } from './DrawingCanvasOverlay';
import { useFocusModeStore } from '../../store/focusModeStore';
import { FocusModeCanvasPill } from '../../plugins/focus-typewriter/FocusModeHud';
import { findShapeDefinition, renderShapeSvg, SHAPE_DEFINITIONS } from '../../lib/shapeLibrary';
import { evaluateMergeText } from '../../lib/mailMergeEngine';
import { LearningToolsRibbonIcon } from '../icons/OfficeIcons';
import { BookOpen, Trash2, Move, RotateCw, MessageSquare, X, ChevronLeft, ChevronRight, Sparkles, Check } from 'lucide-react';

export type { DocumentCanvasHandle } from './canvasUtils';
export {
  WORDART_STYLES,
  WORDART_CONFIGS,
  CANONICAL_PAGE_BREAK,
  PAGE_BREAK_REGEX,
  splitContentIntoPages,
  applyTableStylingToElement,
  hexToRgb,
  hexToRgba,
  drawPageBorderOnCanvas,
} from './canvasUtils';

interface WordBoundingBox {
  word: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DocumentCanvasProps {
  onSelectionChange?: (selectedText: string) => void;
  onOpenBookmarkModal?: (name?: string) => void;
  onOpenLinkModal?: (url?: string) => void;
  isSecondarySplit?: boolean;
  splitTabId?: string;
  documentTab?: any;
}

const imageElementCache = new Map<string, HTMLImageElement>();

export const DocumentCanvas = React.memo(forwardRef<DocumentCanvasHandle, DocumentCanvasProps>(({
  onSelectionChange,
  onOpenBookmarkModal,
  onOpenLinkModal,
  isSecondarySplit,
  splitTabId,
  documentTab,
}, ref) => {
  const notifySelectionChange = useCallback(() => {
    if (onSelectionChange) {
      onSelectionChange(TauriDocxService.getEngine(splitTabId).getSelectedText());
    }
  }, [onSelectionChange, splitTabId]);
  const {
    metadata: storeMetadata,
    isDarkCanvas,
    setActiveFormatting,
    currentPage,
    totalPages,
    setCurrentPage,
    setTotalPages,
    isSpellCheckEnabled,
    proofingLanguage,
    setSpellErrorCount,
    replaceDocumentWord,
    content: storeContent,
    setContent,
    viewMode,
    webViewport,
    setWebViewport,
    isReadMode,
    setReadMode,
    isPreviewResultsActive,
    isMergeFieldHighlighted,
    recipients,
    currentRecipientIndex,
    fieldMappings,
    activeIllustrationId,
    setActiveIllustrationId,
    selectedIllustrationIds,
    toggleSelectIllustrationId,
    isDrawingActive,
    setIsDrawingActive,
    drawingFillColor,
    setDrawingFillColor,
    drawingStrokeColor,
    setDrawingStrokeColor,
    drawingStrokeWidth,
    setDrawingStrokeWidth,
    drawingEffect,
    setDrawingEffect,
    pendingShapeToDraw,
    setPendingShapeToDraw,
    setActiveTab,
    setIsSmartArtActive,
    setSmartArtLayout,
    setSmartArtColorTheme,
    setSmartArtItems,
    selectedSmartArtItemId,
    setIsChartActive,
    setChartType,
    setChartTitle,
    setChartShowLegend,
    setChartLegendPosition,
    setChartShowDataLabels,
    setChartData,
    setIsPictureActive,
    isFindReplaceOpen,
    setSearchMatchInfo,
    findMatches,
    setFindMatches,
    isGridlinesVisible,
    pageMovement,
    isImmersiveLearningActive,
    toggleImmersiveLearning,
    immersiveColumnWidth,
    setImmersiveColumnWidth,
    immersivePageColor,
    setImmersivePageColor,
    immersiveTextSpacing,
    toggleImmersiveTextSpacing,
    immersiveSyllables,
    toggleImmersiveSyllables,
    fitMode,
    documentTabs = [],
    isDocumentProtected,
    isCommentsVisible,
    activeCommentId,
    setActiveCommentId,
    isTrackChangesActive,
    isTrackChangesPaused,
    activeTab,
    isBackstageOpen,
    isFontDialogOpen,
    isParagraphDialogOpen,
    isStylesPaneOpen,
    isCommentModalOpen,
    isCopilotOpen,
    isNavigationPaneVisible,
    isRightSidebarOpen,
  } = useDocumentStore(
    useShallow((s) => ({
      metadata: s.metadata,
      isDarkCanvas: s.isDarkCanvas,
      setActiveFormatting: s.setActiveFormatting,
      currentPage: s.currentPage,
      totalPages: s.totalPages,
      setCurrentPage: s.setCurrentPage,
      setTotalPages: s.setTotalPages,
      isSpellCheckEnabled: s.isSpellCheckEnabled,
      proofingLanguage: s.proofingLanguage,
      setSpellErrorCount: s.setSpellErrorCount,
      replaceDocumentWord: s.replaceDocumentWord,
      content: s.content,
      setContent: s.setContent,
      viewMode: s.viewMode,
      webViewport: s.webViewport,
      setWebViewport: s.setWebViewport,
      isReadMode: s.isReadMode,
      setReadMode: s.setReadMode,
      isPreviewResultsActive: s.isPreviewResultsActive,
      isMergeFieldHighlighted: s.isMergeFieldHighlighted,
      recipients: s.recipients,
      currentRecipientIndex: s.currentRecipientIndex,
      fieldMappings: s.fieldMappings,
      activeIllustrationId: s.activeIllustrationId,
      setActiveIllustrationId: s.setActiveIllustrationId,
      selectedIllustrationIds: s.selectedIllustrationIds,
      toggleSelectIllustrationId: s.toggleSelectIllustrationId,
      isDrawingActive: s.isDrawingActive,
      setIsDrawingActive: s.setIsDrawingActive,
      drawingFillColor: s.drawingFillColor,
      setDrawingFillColor: s.setDrawingFillColor,
      drawingStrokeColor: s.drawingStrokeColor,
      setDrawingStrokeColor: s.setDrawingStrokeColor,
      drawingStrokeWidth: s.drawingStrokeWidth,
      setDrawingStrokeWidth: s.setDrawingStrokeWidth,
      drawingEffect: s.drawingEffect,
      setDrawingEffect: s.setDrawingEffect,
      pendingShapeToDraw: s.pendingShapeToDraw,
      setPendingShapeToDraw: s.setPendingShapeToDraw,
      setActiveTab: s.setActiveTab,
      setIsSmartArtActive: s.setIsSmartArtActive,
      setSmartArtLayout: s.setSmartArtLayout,
      setSmartArtColorTheme: s.setSmartArtColorTheme,
      setSmartArtItems: s.setSmartArtItems,
      selectedSmartArtItemId: s.selectedSmartArtItemId,
      setIsChartActive: s.setIsChartActive,
      setChartType: s.setChartType,
      setChartTitle: s.setChartTitle,
      setChartShowLegend: s.setChartShowLegend,
      setChartLegendPosition: s.setChartLegendPosition,
      setChartShowDataLabels: s.setChartShowDataLabels,
      setChartData: s.setChartData,
      setIsPictureActive: s.setIsPictureActive,
      isFindReplaceOpen: s.isFindReplaceOpen,
      setSearchMatchInfo: s.setSearchMatchInfo,
      findMatches: s.findMatches,
      setFindMatches: s.setFindMatches,
      isGridlinesVisible: s.isGridlinesVisible,
      pageMovement: s.pageMovement,
      isImmersiveLearningActive: s.isImmersiveLearningActive,
      toggleImmersiveLearning: s.toggleImmersiveLearning,
      immersiveColumnWidth: s.immersiveColumnWidth,
      setImmersiveColumnWidth: s.setImmersiveColumnWidth,
      immersivePageColor: s.immersivePageColor,
      setImmersivePageColor: s.setImmersivePageColor,
      immersiveTextSpacing: s.immersiveTextSpacing,
      toggleImmersiveTextSpacing: s.toggleImmersiveTextSpacing,
      immersiveSyllables: s.immersiveSyllables,
      toggleImmersiveSyllables: s.toggleImmersiveSyllables,
      fitMode: s.fitMode,
      documentTabs: s.documentTabs,
      isDocumentProtected: s.isDocumentProtected,
      isCommentsVisible: s.isCommentsVisible,
      activeCommentId: s.activeCommentId,
      setActiveCommentId: s.setActiveCommentId,
      isTrackChangesActive: s.isTrackChangesActive,
      isTrackChangesPaused: s.isTrackChangesPaused,
      activeTab: s.activeTab,
      isBackstageOpen: s.isBackstageOpen,
      isFontDialogOpen: s.isFontDialogOpen,
      isParagraphDialogOpen: s.isParagraphDialogOpen,
      isStylesPaneOpen: s.isStylesPaneOpen,
      isCommentModalOpen: s.isCommentModalOpen,
      isCopilotOpen: s.isCopilotOpen,
      isNavigationPaneVisible: s.isNavigationPaneVisible,
      isRightSidebarOpen: s.isRightSidebarOpen,
    }))
  );

  const isPluginManagerOpen = usePluginStore((s) => s.isPluginManagerOpen);

  const isAiLoading = useCopilotStore((s) => s.isLoading);
  const generatingRects = useCopilotStore((s) => s.generatingRects);
  const curlyPluginRecord = usePluginStore((s) => s.installedPlugins['curly-templates']);
  const curlyRuntime = usePluginStore((s) =>
    s.installedPlugins['curly-templates']?.enabled ? s.loadedRuntimes['curly-templates'] : null
  );
  const isCurlyPreviewFilled = useCurlyTemplatesStore((s) => s.isPreviewFilled);
  const curlyFillValues = useCurlyTemplatesStore((s) => s.fillValues);
  const curlyTagFormats = useCurlyTemplatesStore((s) => s.tagFormats);
  const shouldHighlightCurlyTags =
    Boolean(curlyRuntime) &&
    (curlyPluginRecord?.settings?.highlightTagsOnCanvas ?? true);
  const banglaPhoneticBuffer = useBanglaTypingStore((s) => s.phoneticBuffer);
  const banglaLastConverted = useBanglaTypingStore((s) => s.lastConvertedBangla);
  const banglaPhoneticCandidates = useBanglaTypingStore((s) => s.phoneticCandidates);
  const banglaShowPreview = useBanglaTypingStore((s) => s.showLivePhoneticPreview);
  const banglaActiveFont = useBanglaTypingStore((s) => s.activeBanglaFont);
  const isBanglaPluginActive = usePluginStore((s) =>
    Boolean(s.installedPlugins['bangla-typing']?.enabled && s.loadedRuntimes['bangla-typing'])
  );
  const isFocusPluginActive = usePluginStore((s) =>
    Boolean(s.installedPlugins['focus-typewriter']?.enabled && s.loadedRuntimes['focus-typewriter'])
  );
  const isFocusActive = useFocusModeStore((s) => s.isFocusActive);
  const focusTypewriterCentering = useFocusModeStore((s) => s.typewriterCentering);
  const focusDimOpacity = useFocusModeStore((s) => s.dimOpacity);
  const rebaseFocusBaseline = useFocusModeStore((s) => s.rebaseIfDocumentShrank);
  const isFocusDimEnabled = isFocusPluginActive && isFocusActive && !isSecondarySplit;

  const targetTab = documentTab || (splitTabId ? documentTabs.find((t) => t.id === splitTabId) : null);
  const metadata = targetTab?.metadata || storeMetadata;
  const content = targetTab?.content ?? storeContent;

  const [pages, setPages] = useState<PageDisplayList[]>([]);
  const [caret, setCaret] = useState<CaretRect>({
    page_index: 0,
    x: 96,
    y: 96,
    height: 18,
    visible: true,
  });
  const [isCaretVisible, setIsCaretVisible] = useState(true);

  // Overlays
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleReadAloudToggle = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsSpeaking(true);
      } else {
        window.speechSynthesis.pause();
        setIsSpeaking(false);
      }
    } else {
      const text = TauriDocxService.getEngine().getSelectedText() || content || 'Document is empty.';
      const cleanText = text.replace(/<[^>]*>/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const [imageOverlay, setImageOverlay] = useState<any>(null);
  const [openCommentId, setOpenCommentId] = useState<string | null>(null);
  const [dropTargetPageIdx, setDropTargetPageIdx] = useState<number | null>(null);
  const [activeRevisionFocus, setActiveRevisionFocus] = useState<{
    id: string;
    type: 'insert' | 'delete' | 'format';
    text: string;
    rect?: { x: number; y: number; width: number; height: number; pageIndex: number };
  } | null>(null);
  const imageOverlayRef = useRef(imageOverlay);
  imageOverlayRef.current = imageOverlay;
  const [smartArtOverlay, setSmartArtOverlay] = useState<any>(null);
  const [resizingIllustration, setResizingIllustration] = useState<{
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    handle: string;
  } | null>(null);
  const [rotatingState, setRotatingState] = useState<{
    id: string;
    angle: number;
    isSnapped: boolean;
  } | null>(null);

  // Real-time Interactive Shape Placement Drag Preview (MS Word Parity)
  const [drawingShapePreview, setDrawingShapePreview] = useState<{
    pageIndex: number;
    shapeId: string;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);
  const drawingShapePreviewRef = useRef<typeof drawingShapePreview>(null);
  drawingShapePreviewRef.current = drawingShapePreview;

  const snapToMultiplesOf90 = (angleDeg: number, isShift: boolean): { angle: number; isSnapped: boolean } => {
    let norm = ((Math.round(angleDeg) % 360) + 360) % 360;
    if (isShift) {
      const snapped15 = (Math.round(norm / 15) * 15) % 360;
      return { angle: snapped15, isSnapped: snapped15 % 90 === 0 };
    }
    const snapThreshold = 7;
    const rem = norm % 90;
    if (rem <= snapThreshold) {
      return { angle: (norm - rem) % 360, isSnapped: true };
    } else if (rem >= 90 - snapThreshold) {
      return { angle: (norm + (90 - rem)) % 360, isSnapped: true };
    }
    return { angle: norm, isSnapped: false };
  };
  const [spellPopover, setSpellPopover] = useState<SpellPopoverState>({
    isOpen: false,
    word: '',
    suggestions: [],
    x: 0,
    y: 0,
  });
  const [contextMenu, setContextMenu] = useState<{
    isOpen: boolean;
    x: number;
    y: number;
    target: 'image' | 'table' | 'text' | 'spell' | 'canvas';
    pageIndex: number;
    misspelledWord?: string;
    misspelledSuggestions?: string[];
    selectedText?: string;
    wordAtCaret?: string;
  }>({
    isOpen: false,
    x: 0,
    y: 0,
    target: 'canvas',
    pageIndex: 0,
  });
  const { menuState: workspaceMenu, openMenu: openWorkspaceMenu, closeMenu: closeWorkspaceMenu } =
    useDesktopContextMenu();
  const copiedFormattingRef = useRef<any>(null);

  // Spell Checker Integration
  const {
    checkWord,
    getSuggestions,
    addToDictionary,
    ignoreOnce,
    ignoreAll,
    errorCount,
  } = useSpellCheck(content, { enabled: isSpellCheckEnabled });

  useEffect(() => {
    setSpellErrorCount(errorCount);
  }, [errorCount, setSpellErrorCount]);

  useEffect(() => {
    pages.forEach((p, idx) => {
      const c = canvasRefs.current[idx];
      if (c) renderPageCanvas(p, c);
    });
  }, [isAiLoading]);

  useEffect(() => {
    const active = Boolean(isTrackChangesActive && !isTrackChangesPaused);
    TauriDocxService.setTrackingChanges(active, 'Author', splitTabId);
    if (active) {
      const docRevs = TauriDocxService.getTrackedRevisionsFromDoc(splitTabId);
      if (docRevs && docRevs.length > 0) {
        const merged = reviewService.syncDocRevisions(docRevs);
        useDocumentStore.setState({
          trackedRevisions: merged,
          activeRevisionId: reviewService.getActiveRevisionId(),
        });
      }
    }
  }, [isTrackChangesActive, isTrackChangesPaused, splitTabId]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const pageSheetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spellPopoverRef = useRef<HTMLDivElement>(null);
  const misspelledBoxesRef = useRef<Map<number, WordBoundingBox[]>>(new Map());
  const webEditorRef = useRef<HTMLDivElement>(null);
  const renderPageCanvasRef = useRef<(page: PageDisplayList, canvas: HTMLCanvasElement) => void>(() => {});

  const [containerWidth, setContainerWidth] = useState<number>(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = el.clientWidth;
      if (w > 0 && Math.abs(w - containerWidth) > 4) {
        setContainerWidth(w);
      }
    };
    updateSize();
    const ro = new ResizeObserver(() => {
      updateSize();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerWidth]);

  const zoomFactor = (metadata.zoom || 100) / 100;
  const zoomRef = useRef(zoomFactor);
  zoomRef.current = zoomFactor;
  const pageWidth = pages[0]?.width_px || 816;
  const pageHeight = pages[0]?.height_px || 1056;
  const unscaledWidth = containerWidth > 0 ? containerWidth / zoomFactor : 0;
  const minTwoPageWidth = pageWidth * 2 + 80;

  const isMultiPageLayout =
    pages.length > 1 &&
    pageMovement !== 'side-to-side' &&
    fitMode !== 'one-page' &&
    fitMode !== 'page-width' &&
    (fitMode === 'multiple-pages' || zoomFactor <= 0.75 || (containerWidth > 0 && unscaledWidth >= minTwoPageWidth));

  // Programmatic scroll to specific page sheet in Side-to-Side mode
  const scrollToSidePage = useCallback(
    (targetIndex: number, behavior: ScrollBehavior = 'smooth') => {
      const container = containerRef.current;
      const pageEl = pageSheetRefs.current[targetIndex];
      if (!container || !pageEl) return;
      pageEl.scrollIntoView({ behavior, inline: 'center', block: 'nearest' });
      setCurrentPage(targetIndex + 1);
    },
    [setCurrentPage]
  );

  // When switching into side-to-side mode, ensure currentPage is centered
  useEffect(() => {
    if (pageMovement === 'side-to-side') {
      const curIdx = Math.max(0, (useDocumentStore.getState().currentPage || 1) - 1);
      const pageEl = pageSheetRefs.current[curIdx];
      if (pageEl) {
        pageEl.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' });
      }
    }
  }, [pageMovement]);

  // Wheel listener to map vertical wheel to horizontal scroll in Side to Side movement
  useEffect(() => {
    if (pageMovement !== 'side-to-side') return;
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return; // Let Ctrl+Wheel zoom handler process it
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        container.scrollLeft += e.deltaY;
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [pageMovement]);

  const targetZoomRef = useRef<number>(metadata.zoom || 100);
  const wheelRafRef = useRef<number | null>(null);
  const zoomAnchorRef = useRef<{ clientX: number; clientY: number } | null>(null);

  useEffect(() => {
    targetZoomRef.current = metadata.zoom || 100;
  }, [metadata.zoom]);

  // Global Ctrl + Mouse Wheel listener: Smooth, buttery mouse-anchored Zoom In / Zoom Out
  useEffect(() => {
    if (isSecondarySplit) return;

    const handleGlobalWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      const container = containerRef.current;
      if (!container) return;

      // Only zoom when mouse cursor is over document workspace or its sub-elements
      const target = e.target as Node | null;
      if (target && (container.contains(target) || target === container)) {
        e.preventDefault();
        e.stopPropagation();

        const currentTarget = targetZoomRef.current;
        let deltaZoom = 0;

        if (Math.abs(e.deltaY) < 40) {
          // Trackpad pinch gesture: smooth responsive scaling
          deltaZoom = -e.deltaY * 0.35;
        } else {
          // Discrete mouse wheel click: 10% steps (or 5% when <= 50%)
          const step = currentTarget <= 50 ? 5 : 10;
          deltaZoom = e.deltaY < 0 ? step : -step;
        }

        const nextZoom = Math.min(500, Math.max(10, Math.round(currentTarget + deltaZoom)));
        if (nextZoom === currentTarget) return;

        targetZoomRef.current = nextZoom;
        zoomAnchorRef.current = { clientX: e.clientX, clientY: e.clientY };

        if (!wheelRafRef.current) {
          wheelRafRef.current = requestAnimationFrame(() => {
            wheelRafRef.current = null;
            const finalZoom = targetZoomRef.current;
            const storeState = useDocumentStore.getState();
            const prevZoom = storeState.metadata.zoom || 100;
            if (finalZoom === prevZoom) return;

            const scrollEl = containerRef.current;
            if (scrollEl && zoomAnchorRef.current) {
              const rect = scrollEl.getBoundingClientRect();
              const mouseOffsetX = zoomAnchorRef.current.clientX - rect.left;
              const mouseOffsetY = zoomAnchorRef.current.clientY - rect.top;
              const scaleRatio = finalZoom / prevZoom;

              if (pageMovement === 'side-to-side') {
                storeState.setZoom(finalZoom);
                const curIdx = Math.max(0, (storeState.currentPage || 1) - 1);
                const pageEl = pageSheetRefs.current[curIdx];
                if (pageEl) {
                  pageEl.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' });
                }
              } else {
                const targetScrollTop = (scrollEl.scrollTop + mouseOffsetY) * scaleRatio - mouseOffsetY;
                const targetScrollLeft = (scrollEl.scrollLeft + mouseOffsetX) * scaleRatio - mouseOffsetX;

                storeState.setZoom(finalZoom);

                // Maintain mouse cursor focal anchor
                scrollEl.scrollTop = Math.max(0, targetScrollTop);

                const contentWidth = isMultiPageLayout ? (pageWidth * 2 + 64) : pageWidth;
                const scaledWidth = contentWidth * (finalZoom / 100);

                if (scaledWidth <= scrollEl.clientWidth) {
                  scrollEl.scrollLeft = 0;
                } else {
                  scrollEl.scrollLeft = Math.max(0, targetScrollLeft);
                }
              }
            } else {
              storeState.setZoom(finalZoom);
            }
          });
        }
      }
    };

    window.addEventListener('wheel', handleGlobalWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', handleGlobalWheel);
      if (wheelRafRef.current) {
        cancelAnimationFrame(wheelRafRef.current);
        wheelRafRef.current = null;
      }
    };
  }, [isSecondarySplit]);

  // Listen for 'focus-comment' event from Review tab or Reviewing Pane to navigate to & open comment
  useEffect(() => {
    const handleFocusComment = (e: any) => {
      const targetId = e?.detail?.commentId || e?.detail?.id;
      if (!targetId) return;
      if (!useDocumentStore.getState().isCommentsVisible) {
        useDocumentStore.getState().toggleCommentsVisible();
      }
      setOpenCommentId(targetId);
      setActiveCommentId(targetId);
      requestAnimationFrame(() => {
        const anchor = document.getElementById(`comment-anchor-${targetId}`);
        const container = containerRef.current;
        if (anchor && container) {
          const aRect = anchor.getBoundingClientRect();
          const cRect = container.getBoundingClientRect();
          const targetY = container.scrollTop + (aRect.top - cRect.top) - cRect.height / 3;
          container.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        } else {
          for (const p of pages) {
            if (p.comments?.some((c) => c.id === targetId)) {
              const pageEl = document.getElementById(`page-sheet-${p.page_index}`);
              if (pageEl && container) {
                const pRect = pageEl.getBoundingClientRect();
                const cRect = container.getBoundingClientRect();
                const targetY = container.scrollTop + (pRect.top - cRect.top) - cRect.height / 4;
                container.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
              } else {
                pageEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
              break;
            }
          }
        }
      });
    };

    window.addEventListener('focus-comment', handleFocusComment);
    return () => {
      window.removeEventListener('focus-comment', handleFocusComment);
    };
  }, [pages, setActiveCommentId]);

  // Listen for 'focus-revision' and 'clear-revision-highlight' events
  useEffect(() => {
    const handleFocusRevision = (e: any) => {
      const detail = e?.detail;
      if (!detail) return;
      const targetId = detail.id;
      const storeRevisions = useDocumentStore.getState().trackedRevisions;
      const rev = detail.revision || storeRevisions.find((r) => r.id === targetId);
      if (!rev) return;

      // DO NOT search or create yellow global search highlights!
      try {
        TauriDocxService.clearSearchHighlights();
      } catch {}

      const liveRect = TauriDocxService.getRevisionLiveRect(rev, splitTabId) || rev.rect;
      const pageIdx = liveRect?.pageIndex ?? rev.pageIndex ?? 0;
      setActiveRevisionFocus({
        id: rev.id,
        type: rev.type,
        text: rev.text,
        rect: liveRect,
      });

      // Scroll smoothly to the target page sheet
      const pageEl = document.getElementById(`page-sheet-${pageIdx}`);
      if (pageEl) {
        if (liveRect && containerRef.current) {
          const container = containerRef.current;
          const pageRect = pageEl.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          const targetY =
            container.scrollTop +
            (pageRect.top - containerRect.top) +
            liveRect.y * zoomFactor -
            containerRect.height / 3;
          container.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        } else {
          pageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    };

    const handleClearRevision = () => {
      setActiveRevisionFocus(null);
      try {
        TauriDocxService.clearSearchHighlights();
        requestAnimationFrame(() => {
          pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvasRef.current(p, c);
          });
        });
      } catch {}
    };

    window.addEventListener('focus-revision', handleFocusRevision);
    window.addEventListener('clear-revision-highlight', handleClearRevision);
    return () => {
      window.removeEventListener('focus-revision', handleFocusRevision);
      window.removeEventListener('clear-revision-highlight', handleClearRevision);
    };
  }, [pages, zoomFactor]);

  // Synchronize currentPage in store when user scrolls horizontally in Side-to-Side mode
  useEffect(() => {
    if (pageMovement !== 'side-to-side') return;
    const container = containerRef.current;
    if (!container) return;

    let timer: NodeJS.Timeout | null = null;
    const handleScroll = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const containerRect = container.getBoundingClientRect();
        const containerCenter = containerRect.left + containerRect.width / 2;
        let closestIdx = 0;
        let minDistance = Infinity;

        pageSheetRefs.current.forEach((el, idx) => {
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const pageCenter = rect.left + rect.width / 2;
          const dist = Math.abs(containerCenter - pageCenter);
          if (dist < minDistance) {
            minDistance = dist;
            closestIdx = idx;
          }
        });

        if (useDocumentStore.getState().currentPage !== closestIdx + 1) {
          setCurrentPage(closestIdx + 1);
        }
      }, 50);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (timer) clearTimeout(timer);
      container.removeEventListener('scroll', handleScroll);
    };
  }, [pageMovement, setCurrentPage]);

  // Clean HTML for Web Layout View
  const webHtmlContent = useMemo(() => {
    const engineHtml = TauriDocxService.getEngine().toHtml();
    const isEngineHtmlValid =
      Boolean(engineHtml) &&
      engineHtml.trim().length > 0 &&
      engineHtml.replace(/<[^>]+>/g, '').trim().length > 0;
    let raw = isEngineHtmlValid ? engineHtml : (content || engineHtml);
    if (!raw || !raw.trim() || !raw.replace(/<[^>]+>/g, '').trim()) {
      raw = content && content.replace(/<[^>]+>/g, '').trim() ? content : '<p>Type here in Web Layout...</p>';
    }

    // Decode escaped HTML tags if present (&lt;p, &lt;div, etc.)
    let prev = '';
    let iterations = 0;
    while (
      raw !== prev &&
      iterations < 3 &&
      /&lt;(p|div|span|h[1-6]|strong|em|u|s|sub|sup|table|tr|td|th|ul|ol|li|br|img|blockquote|hr)\b/i.test(raw)
    ) {
      prev = raw;
      const txt = document.createElement('textarea');
      txt.innerHTML = raw;
      raw = txt.value;
      iterations++;
    }

    // Remove OpenXML artifacts
    raw = raw.replace(/<\/?w:[^>]*>/gi, '');
    raw = raw.replace(/<\/?m:[^>]*>/gi, '');
    raw = raw.replace(/<\/?v:[^>]*>/gi, '');
    raw = raw.replace(/<\/?o:[^>]*>/gi, '');

    // Replace page breaks with clean dashed dividers
    raw = raw.replace(
      /<div[^>]*class="[^"]*(?:docx-page-break|page-break)[^"]*"[^>]*>[\s\S]*?<\/div>/gi,
      '<hr class="my-8 border-t border-dashed border-slate-300 dark:border-slate-700" />'
    );
    raw = raw.replace(
      /<div[^>]*docx-page-break-divider[^>]*>[\s\S]*?<\/div>/gi,
      '<hr class="my-8 border-t border-dashed border-slate-300 dark:border-slate-700" />'
    );

    return raw;
  }, [content, viewMode]);

  const isApplyingWebAutoCorrectRef = useRef(false);

  const handleWebInput = useCallback(() => {
    if (!webEditorRef.current) return;
    if (!isApplyingWebAutoCorrectRef.current) {
      const storeState = useDocumentStore.getState();
      if (storeState.isAutoCorrectEnabled && storeState.autoCorrectRules.length > 0) {
        const sel = window.getSelection();
        if (sel && sel.isCollapsed && sel.rangeCount > 0) {
          const anchorNode = sel.anchorNode;
          const offset = sel.anchorOffset;
          if (anchorNode && anchorNode.nodeType === Node.TEXT_NODE && offset > 1) {
            const nodeText = anchorNode.textContent || '';
            const beforeCaret = nodeText.slice(0, offset);
            if (AUTOCORRECT_DELIMITER_REGEX.test(beforeCaret)) {
              const delimiter = beforeCaret.slice(-1);
              const textBeforeDelim = beforeCaret.slice(0, -1);
              const match = findAutoCorrectMatch(textBeforeDelim, storeState.autoCorrectRules);
              if (match) {
                isApplyingWebAutoCorrectRef.current = true;
                try {
                  const replaceRange = document.createRange();
                  replaceRange.setStart(anchorNode, match.startOffset);
                  replaceRange.setEnd(anchorNode, offset);
                  sel.removeAllRanges();
                  sel.addRange(replaceRange);
                  document.execCommand('insertText', false, match.replacement + delimiter);
                } finally {
                  isApplyingWebAutoCorrectRef.current = false;
                }
              }
            }
          }
        }
      }
    }
    setContent(webEditorRef.current.innerHTML, false);
  }, [setContent]);

  const handleWebBlur = useCallback(() => {
    if (!webEditorRef.current) return;
    const newHtml = webEditorRef.current.innerHTML;
    setContent(newHtml, true);
    const updated = TauriDocxService.getEngine().loadHtml(newHtml, metadata.title || 'Document', {
      pageSize: metadata.pageSize,
      orientation: metadata.orientation,
      margins: metadata.margins,
      columns: metadata.columns,
    });
    setPages([...updated]);
    setTotalPages(updated.length);
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvasRef.current(p, c);
      });
    });
  }, [setContent, metadata.title, setTotalPages]);

  // Sync formatting to Zustand store
  const syncFormatting = useCallback(
    (fmt: ActiveFormattingDto) => {
      setActiveFormatting({
        fontName: fmt.font_name,
        fontSize: fmt.font_size,
        bold: fmt.bold,
        italic: fmt.italic,
        underline: fmt.underline,
        strikethrough: fmt.strikethrough,
        subscript: fmt.subscript,
        superscript: fmt.superscript,
        color: fmt.color,
        highlight: fmt.highlight,
        align: (fmt.align as any) || 'left',
        isBulletList: fmt.is_bullet_list,
        isOrderedList: fmt.is_ordered_list,
        lineSpacing: fmt.line_spacing,
        heading: fmt.heading,
        textEffect: fmt.text_effect,
        style: fmt.style,
      });

      if (fmt.indent_left_inches !== undefined || fmt.indent_right_inches !== undefined) {
        useDocumentStore.getState().setParagraphIndent({
          left: fmt.indent_left_inches ?? 0,
          right: fmt.indent_right_inches ?? 0,
        });
      }
      if (fmt.spacing_before_pt !== undefined || fmt.spacing_after_pt !== undefined) {
        useDocumentStore.getState().setParagraphSpacing({
          before: fmt.spacing_before_pt ?? 0,
          after: fmt.spacing_after_pt ?? 8,
        });
      }
    },
    [setActiveFormatting]
  );

  const syncTableState = useCallback(() => {
    const inTable = TauriDocxService.getEngine().isCaretInTable();
    const store = useDocumentStore.getState();
    if (!inTable && !store.isTableActive) {
      return;
    }
    if (store.isTableActive !== inTable) {
      store.setIsTableActive(inTable);
      if (inTable) {
        store.setActiveTab('table_design');
      } else if (store.activeTab === 'table_design') {
        store.setActiveTab('home');
      }
    }
    if (inTable) {
      const canMerge = TauriDocxService.canMergeCells();
      if (store.canMergeTableCells !== canMerge) store.setCanMergeTableCells(canMerge);
      const canSplit = TauriDocxService.canSplitCells();
      if (store.canSplitTableCell !== canSplit) store.setCanSplitTableCell(canSplit);
      const activeTable = TauriDocxService.getEngine().getActiveTableBlock();
      if (activeTable) {
        if (activeTable.block.data.style_options) {
          store.setTableStyleOptions(activeTable.block.data.style_options);
        }
        if (activeTable.block.data.theme_color) {
          store.setTableThemeColor(activeTable.block.data.theme_color);
        }
        if (activeTable.block.data.style_preset) {
          store.setTableStylePreset(activeTable.block.data.style_preset);
        }
        if (activeTable.block.data.border_type) {
          store.setTableBorderType(activeTable.block.data.border_type);
        } else {
          store.setTableBorderType('all');
        }
      }
    } else {
      if (store.canMergeTableCells) store.setCanMergeTableCells(false);
      if (store.canSplitTableCell) store.setCanSplitTableCell(false);
    }
  }, []);

  const syncTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Synchronize document text for word count and proofing (debounced to eliminate formatting & typing lag)
  const syncContentFromPages = useCallback(
    (_pageList?: PageDisplayList[], markDirty = false) => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
      syncTimerRef.current = setTimeout(() => {
        try {
          const fullHtml = TauriDocxService.getEngine().toHtml();
          setContent(fullHtml, markDirty);
          if (!isSecondarySplit) {
            useDocumentStore.getState().syncCommentsFromEngine(splitTabId);
          }
          if (markDirty) {
            useDocumentStore.getState().setHasUnsavedChanges(true);
          }
        } catch (err) {
          console.warn('syncContentFromPages failed:', err);
        }
      }, 320);
    },
    [setContent]
  );
  const syncContentFromPagesRef = useRef(syncContentFromPages);
  syncContentFromPagesRef.current = syncContentFromPages;

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, []);

  const historyDebounceRef = useRef<any>(null);
  const triggerRefreshHistory = useCallback((immediate = false) => {
    if (historyDebounceRef.current) clearTimeout(historyDebounceRef.current);
    if (immediate) {
      useDocumentStore.getState().refreshHistory();
      return;
    }
    historyDebounceRef.current = setTimeout(() => {
      useDocumentStore.getState().refreshHistory();
    }, 280);
  }, []);

  useEffect(() => {
    return () => {
      if (historyDebounceRef.current) {
        clearTimeout(historyDebounceRef.current);
      }
    };
  }, []);

  const scrollToCaretRect = useCallback((targetCaret?: CaretRect | null) => {
    if (!targetCaret) return;
    requestAnimationFrame(() => {
      const pageEl = document.getElementById(`page-sheet-${targetCaret.page_index}`);
      const container = containerRef.current;
      if (pageEl && container) {
        const pageRect = pageEl.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        const targetY =
          container.scrollTop +
          (pageRect.top - containerRect.top) +
          targetCaret.y * zoomFactor -
          containerRect.height / 3;
        container.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      } else {
        pageEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }, [zoomFactor]);

  // Synchronize canvas when external ribbon, References actions, or overlay actions update the engine
  useEffect(() => {
    const handlePagesUpdated = async (e: any) => {
      const updated = e?.detail?.pages || TauriDocxService.getEngine(splitTabId).pages;
      if (Array.isArray(updated)) {
        setPages([...updated]);
        syncContentFromPages(updated, true);
        triggerRefreshHistory(false);
        try {
          const activeCaret = await TauriDocxService.getCaret(splitTabId);
          setCaret(activeCaret);
          setCurrentPage(activeCaret.page_index + 1);
          const fmt = await TauriDocxService.getFormatting(splitTabId);
          syncFormatting(fmt);
          if (e?.detail?.scrollToCaret) {
            scrollToCaretRect(activeCaret);
          }
        } catch {}
        requestAnimationFrame(() => {
          updated.forEach((p: PageDisplayList, idx: number) => {
            const c = canvasRefs.current[idx];
            if (c && renderPageCanvasRef.current) {
              renderPageCanvasRef.current(p, c);
            }
          });
        });
      }
    };
    window.addEventListener('docx-pages-updated', handlePagesUpdated);
    window.addEventListener('signetword:canvas-updated', handlePagesUpdated);
    return () => {
      window.removeEventListener('docx-pages-updated', handlePagesUpdated);
      window.removeEventListener('signetword:canvas-updated', handlePagesUpdated);
    };
  }, [splitTabId, syncContentFromPages, triggerRefreshHistory, setCurrentPage, syncFormatting, scrollToCaretRect]);

  // Escape key listener to cancel pending shape placement mode
  useEffect(() => {
    if (!pendingShapeToDraw) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingShapeToDraw(null);
        setDrawingShapePreview(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingShapeToDraw, setPendingShapeToDraw]);

  // Window-level mousemove, mouseup listeners for drag-to-draw shape placement (MS Word Parity)
  useEffect(() => {
    if (!drawingShapePreview) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      const active = drawingShapePreviewRef.current;
      if (!active) return;
      const pageEl = pageSheetRefs.current[active.pageIndex];
      if (!pageEl) return;
      const rect = pageEl.getBoundingClientRect();
      let curX = (e.clientX - rect.left) / zoomFactor;
      let curY = (e.clientY - rect.top) / zoomFactor;

      const shapeDef = findShapeDefinition(active.shapeId) || SHAPE_DEFINITIONS[0];
      const isLine = Boolean(shapeDef.isLineOnly || shapeDef.category === 'lines' || shapeDef.id.startsWith('line_'));

      if (e.shiftKey) {
        if (isLine) {
          // Snap line angle to 45 degree increments (0, 45, 90, 135, 180, etc.)
          const dx = curX - active.startX;
          const dy = curY - active.startY;
          const dist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          const step = Math.PI / 4;
          const snapped = Math.round(angle / step) * step;
          curX = active.startX + dist * Math.cos(snapped);
          curY = active.startY + dist * Math.sin(snapped);
        } else {
          // 1:1 aspect ratio constraint for shapes
          const rawW = Math.abs(curX - active.startX);
          const rawH = Math.abs(curY - active.startY);
          const side = Math.max(rawW, rawH);
          curX = curX >= active.startX ? active.startX + side : active.startX - side;
          curY = curY >= active.startY ? active.startY + side : active.startY - side;
        }
      }

      setDrawingShapePreview((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          currentX: curX,
          currentY: curY,
        };
      });
    };

    const handleWindowMouseUp = async (e: MouseEvent) => {
      const prev = drawingShapePreviewRef.current;
      if (!prev) return;

      const pageEl = pageSheetRefs.current[prev.pageIndex];
      const rect = pageEl ? pageEl.getBoundingClientRect() : null;
      const finalX = rect ? (e.clientX - rect.left) / zoomFactor : prev.currentX;
      const finalY = rect ? (e.clientY - rect.top) / zoomFactor : prev.currentY;

      const shapeDef = findShapeDefinition(prev.shapeId) || SHAPE_DEFINITIONS[0];
      const isLine = Boolean(shapeDef.isLineOnly || shapeDef.category === 'lines' || shapeDef.id.startsWith('line_'));

      let x: number;
      let y: number;
      let w: number;
      let h: number;

      if (isLine) {
        let finalCurX = finalX;
        let finalCurY = finalY;
        if (e.shiftKey) {
          const dx = finalCurX - prev.startX;
          const dy = finalCurY - prev.startY;
          const dist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          const step = Math.PI / 4;
          const snapped = Math.round(angle / step) * step;
          finalCurX = prev.startX + dist * Math.cos(snapped);
          finalCurY = prev.startY + dist * Math.sin(snapped);
        }

        const isClick = Math.hypot(finalCurX - prev.startX, finalCurY - prev.startY) < 8;
        let lineStart = { x: 0, y: 0 };
        let lineEnd = { x: 0, y: 0 };

        if (isClick) {
          w = shapeDef.defaultWidth;
          h = Math.max(20, shapeDef.defaultHeight);
          x = Math.max(0, Math.round(prev.startX));
          y = Math.max(0, Math.round(prev.startY - h / 2));
          lineStart = { x: 0, y: Math.round(h / 2) };
          lineEnd = { x: w, y: Math.round(h / 2) };
        } else {
          const minLineX = Math.min(prev.startX, finalCurX);
          const minLineY = Math.min(prev.startY, finalCurY);
          const maxLineX = Math.max(prev.startX, finalCurX);
          const maxLineY = Math.max(prev.startY, finalCurY);
          const rawLineW = Math.max(4, maxLineX - minLineX);
          const rawLineH = Math.max(4, maxLineY - minLineY);
          x = Math.max(0, Math.round(minLineX));
          y = Math.max(0, Math.round(minLineY));
          w = Math.round(rawLineW);
          h = Math.round(rawLineH);
          lineStart = { x: Math.round(prev.startX - x), y: Math.round(prev.startY - y) };
          lineEnd = { x: Math.round(finalCurX - x), y: Math.round(finalCurY - y) };
        }

        setDrawingShapePreview(null);
        setPendingShapeToDraw(null);

        try {
          const updated = await TauriDocxService.insertShape(prev.shapeId, {
            x,
            y,
            width: w,
            height: h,
            wrapMode: 'in_front',
            fill: 'none',
            stroke: '#0078D4',
            strokeWidth: 2,
            lineStart,
            lineEnd,
          });

          const allShapes = (updated || [])
            .flatMap((p) => p.items)
            .filter((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'shape');
          const newShape = allShapes[allShapes.length - 1];
          if (newShape) {
            const finalUpdated = TauriDocxService.getEngine().updateIllustration(newShape.id, {
              data: {
                ...(newShape.data || {}),
                isLineOnly: true,
                lineStart,
                lineEnd,
              },
            });
            setPages([...finalUpdated]);
            syncContentFromPages(finalUpdated, true);
            window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: finalUpdated } }));
            setActiveIllustrationId(newShape.id);
            setIsDrawingActive(true);
          }
        } catch (err) {
          console.error('Failed to insert line shape:', err);
        }
        return;
      }

      const deltaX = Math.abs(finalX - prev.startX);
      const deltaY = Math.abs(finalY - prev.startY);
      const isClick = deltaX < 8 && deltaY < 8;

      if (isClick) {
        w = shapeDef.defaultWidth;
        h = shapeDef.defaultHeight;
        x = Math.max(0, Math.round(prev.startX - w / 2));
        y = Math.max(0, Math.round(prev.startY - h / 2));
      } else {
        let rawW = deltaX;
        let rawH = deltaY;
        if (e.shiftKey) {
          const side = Math.max(rawW, rawH);
          rawW = side;
          rawH = side;
        }
        w = Math.max(16, Math.round(rawW));
        h = Math.max(16, Math.round(rawH));
        x = Math.max(0, Math.round(Math.min(prev.startX, finalX)));
        y = Math.max(0, Math.round(Math.min(prev.startY, finalY)));
      }

      setDrawingShapePreview(null);
      setPendingShapeToDraw(null);

      try {
        const updated = await TauriDocxService.insertShape(prev.shapeId, {
          x,
          y,
          width: w,
          height: h,
          wrapMode: 'in_front',
          fill: 'none',
          stroke: '#0078D4',
          strokeWidth: 1.5,
        });

        if (Array.isArray(updated) && updated.length > 0) {
          setPages([...updated]);
          syncContentFromPages(updated, true);
          window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));

          const allShapes = updated
            .flatMap((p) => p.items)
            .filter((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'shape');
          const newShape = allShapes[allShapes.length - 1];
          if (newShape) {
            setActiveIllustrationId(newShape.id);
            setIsDrawingActive(true);
          }
        }
      } catch (err) {
        console.error('Failed to insert shape:', err);
      }
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [drawingShapePreview !== null, zoomFactor, syncContentFromPages, setActiveIllustrationId, setIsDrawingActive, setPendingShapeToDraw]);

  // Initial Load & layout refresh
  const refreshPages = useCallback(async () => {
    try {
      const pageList = await TauriDocxService.getPages();
      setPages(pageList);
      setTotalPages(pageList.length);
      syncContentFromPages(pageList);

      const activeCaret = await TauriDocxService.getCaret();
      setCaret(activeCaret);
      setCurrentPage(activeCaret.page_index + 1);

      const fmt = await TauriDocxService.getFormatting();
      syncFormatting(fmt);
    } catch (err) {
      console.warn('Native DOCX engine fetch failed:', err);
    }
  }, [setCurrentPage, setTotalPages, syncFormatting, syncContentFromPages]);

  useEffect(() => {
    refreshPages();
  }, [refreshPages]);

  // Focus & Typewriter Mode: rebase word baseline if document shrank
  useEffect(() => {
    if (isFocusPluginActive) {
      rebaseFocusBaseline(metadata.wordCount || 0);
    }
  }, [isFocusPluginActive, metadata.wordCount, rebaseFocusBaseline]);

  // Focus & Typewriter Mode: repaint pages whenever focus spotlight block moves or opacity changes
  const activeEngineCaretBlockIdx = TauriDocxService.getEngine(splitTabId)?.caret?.block_idx ?? 0;
  useEffect(() => {
    requestAnimationFrame(() => {
      pages.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvasRef.current(p, c);
      });
    });
  }, [isFocusDimEnabled, focusDimOpacity, activeEngineCaretBlockIdx, pages]);

  // Focus & Typewriter Mode: keep active caret line centered vertically in scroll viewport
  useEffect(() => {
    if (!isFocusDimEnabled || !focusTypewriterCentering || pageMovement === 'side-to-side' || isSecondarySplit) {
      return;
    }
    const raf = requestAnimationFrame(() => {
      const container = containerRef.current;
      const pageEl = document.getElementById(`page-sheet-${caret.page_index || 0}`);
      if (!container || !pageEl) return;
      const pageRect = pageEl.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const caretCenterInViewport =
        pageRect.top - containerRect.top + (caret.y + (caret.height || 16) * 0.5) * zoomFactor;
      const delta = caretCenterInViewport - containerRect.height * 0.5;
      if (Math.abs(delta) > 2) {
        container.scrollTo({
          top: Math.max(0, container.scrollTop + delta),
          behavior: Math.abs(delta) > 140 ? 'smooth' : 'auto',
        });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [
    caret.y,
    caret.height,
    caret.page_index,
    activeEngineCaretBlockIdx,
    isFocusDimEnabled,
    focusTypewriterCentering,
    zoomFactor,
    pageMovement,
    isSecondarySplit,
  ]);

  // Caret blink interval
  useEffect(() => {
    const timer = setInterval(() => {
      setIsCaretVisible((prev) => !prev);
    }, 530);
    return () => clearInterval(timer);
  }, []);

  // Helper: Draw classic Office red wavy squiggle under misspelled words
  const drawWavySquiggle = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    width: number,
    color: string = '#DC2626'
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const step = 2.5;
    let cx = startX;
    let up = true;
    ctx.moveTo(cx, startY);
    while (cx < startX + width) {
      cx += step;
      ctx.lineTo(Math.min(cx, startX + width), up ? startY - 1.5 : startY + 1.5);
      up = !up;
    }
    ctx.stroke();
    ctx.restore();
  };



  // High-DPI & High-Zoom Canvas Rendering: guarantees razor-sharpness up to 500% zoom
  const renderPageCanvas = useCallback(
    (page: PageDisplayList, canvas: HTMLCanvasElement) => {
      const dpr = window.devicePixelRatio || 1;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = page.width_px;
      const h = page.height_px;

      // Scale backing buffer with minimum 2x supersampling or DPR to guarantee razor-sharp text (never hazy)
      const currentZoom = zoomRef.current || 1;
      const baseDpr = Math.max(dpr, 2);
      const scaleRatio = Math.min(5, baseDpr * Math.max(1, currentZoom));

      const targetW = Math.round(w * scaleRatio);
      const targetH = Math.round(h * scaleRatio);

      // Only resize physical buffer when dimensions actually change (prevents clearing GPU texture cache)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      // Set CSS display size
      if (canvas.style.width !== `${w}px`) {
        canvas.style.width = `${w}px`;
      }
      if (canvas.style.height !== `${h}px`) {
        canvas.style.height = `${h}px`;
      }

      // Reset transformation matrix to exact scaleRatio so matrix transforms never compound across repaints
      ctx.setTransform(scaleRatio, 0, 0, scaleRatio, 0, 0);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Clear & Background
      let bgColor = isDarkCanvas ? '#2D2D2D' : page.bg_color || '#FFFFFF';
      if (isImmersiveLearningActive) {
        if (immersivePageColor === 'sepia') bgColor = '#FBF0D9';
        else if (immersivePageColor === 'dark') bgColor = '#1A1A1A';
        else if (immersivePageColor === 'mint') bgColor = '#E2F0D9';
      }
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);

      // Gridlines (Word 365 Show Gridlines option)
      if (isGridlinesVisible) {
        ctx.save();
        ctx.strokeStyle =
          isDarkCanvas || (isImmersiveLearningActive && immersivePageColor === 'dark')
            ? 'rgba(255, 255, 255, 0.09)'
            : 'rgba(0, 0, 0, 0.08)';
        ctx.lineWidth = 0.75;
        const gridStep = 24; // ~1/4 inch grid
        const marginL = 96;
        const marginR = w - 96;
        const marginT = 96;
        const marginB = h - 96;
        ctx.beginPath();
        for (let x = marginL; x <= marginR; x += gridStep) {
          ctx.moveTo(x, marginT);
          ctx.lineTo(x, marginB);
        }
        for (let y = marginT; y <= marginB; y += gridStep) {
          ctx.moveTo(marginL, y);
          ctx.lineTo(marginR, y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Watermark
      if (page.watermark) {
        ctx.save();
        ctx.translate(page.watermark.x, page.watermark.y);
        ctx.rotate(page.watermark.angle_rad);
        ctx.font = `bold ${page.watermark.font_size_px}px "${page.watermark.font}", Calibri, sans-serif`;
        ctx.fillStyle = page.watermark.color;
        ctx.globalAlpha = page.watermark.opacity;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(page.watermark.text, 0, 0);
        ctx.restore();
      }

      // Page Border with Edge Controls, Art Borders, 3-D and Styles
      if (page.page_border) {
        drawPageBorderOnCanvas(ctx, page.page_border, isDarkCanvas);
      }

      // Header Text
      if (page.header_text) {
        ctx.save();
        ctx.font = '11px Calibri, sans-serif';
        ctx.fillStyle = isDarkCanvas ? '#94A3B8' : '#64748B';
        ctx.fillText(page.header_text, 96, 48);
        ctx.restore();
      }

      // Footer Text & Page Number
      if (page.footer_text || page.page_number_text) {
        ctx.save();
        ctx.font = '11px Calibri, sans-serif';
        ctx.fillStyle = isDarkCanvas ? '#94A3B8' : '#64748B';
        if (page.footer_text) {
          ctx.textAlign = 'left';
          ctx.fillText(page.footer_text, 96, h - 36);
        }
        if (page.page_number_text) {
          const numPos = metadata.pageNumberPosition || 'right';
          ctx.textAlign = numPos === 'center' ? 'center' : numPos === 'left' ? 'left' : 'right';
          const defaultX = numPos === 'center' ? w / 2 : numPos === 'left' ? 96 : w - 96;
          ctx.fillText(page.page_number_text, page.page_number_x || defaultX, page.page_number_y || h - 36);
        }
        ctx.restore();
      }

      const pageMisspelledBoxes: WordBoundingBox[] = [];
      const lightBackgroundBlocks = new Set<number>();
      for (let i = 0; i < page.items.length; i++) {
        const it = page.items[i];
        if (it.type === 'Rect' && it.block_idx !== undefined && it.fill_color && it.fill_color !== 'transparent') {
          lightBackgroundBlocks.add(it.block_idx);
        }
      }

      // PASS 1: Backgrounds, containers, lines, borders, and images (Layer 1)
      let skippedSelectedImageOverlay = false;
      for (const item of page.items) {
        if (item.type === 'Rect') {
          ctx.save();
          if (item.shadow) {
            ctx.shadowColor = isDarkCanvas ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.08)';
            ctx.shadowBlur = 8;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2;
          }
          if (item.radius && !item.border_edges && typeof (ctx as any).roundRect === 'function') {
            ctx.beginPath();
            (ctx as any).roundRect(item.x, item.y, item.width, item.height, item.radius);
            if (item.fill_color && item.fill_color !== 'transparent') {
              ctx.fillStyle = item.fill_color;
              ctx.fill();
            }
            if (item.stroke_color && item.stroke_color !== 'transparent' && item.stroke_width > 0) {
              ctx.strokeStyle = item.stroke_color;
              ctx.lineWidth = item.stroke_width;
              ctx.stroke();
            }
          } else {
            if (item.fill_color && item.fill_color !== 'transparent') {
              ctx.fillStyle = item.fill_color;
              ctx.fillRect(item.x, item.y, item.width, item.height);
            }
            if (item.stroke_color && item.stroke_color !== 'transparent' && item.stroke_width > 0) {
              ctx.strokeStyle = item.stroke_color;
              ctx.lineWidth = item.stroke_width;
              if (item.border_edges) {
                ctx.beginPath();
                if (item.border_edges.top) {
                  ctx.moveTo(item.x, item.y);
                  ctx.lineTo(item.x + item.width, item.y);
                }
                if (item.border_edges.bottom) {
                  ctx.moveTo(item.x, item.y + item.height);
                  ctx.lineTo(item.x + item.width, item.y + item.height);
                }
                if (item.border_edges.left) {
                  ctx.moveTo(item.x, item.y);
                  ctx.lineTo(item.x, item.y + item.height);
                }
                if (item.border_edges.right) {
                  ctx.moveTo(item.x + item.width, item.y);
                  ctx.lineTo(item.x + item.width, item.y + item.height);
                }
                ctx.stroke();
              } else {
                ctx.strokeRect(item.x, item.y, item.width, item.height);
              }
            }
          }
          ctx.restore();
        } else if (item.type === 'Line') {
          ctx.save();
          ctx.strokeStyle = item.stroke_color || (isDarkCanvas ? '#E2E8F0' : '#334155');
          ctx.lineWidth = item.stroke_width || 1;
          if (item.dashed) {
            ctx.setLineDash([6, 3]);
          } else {
            ctx.setLineDash([]);
          }
          ctx.beginPath();
          ctx.moveTo(item.x1, item.y1);
          ctx.lineTo(item.x2, item.y2);
          ctx.stroke();
          ctx.restore();
        } else if (item.type === 'Image') {
          // While selected in ImageOverlay, let the overlay render the image live for 60fps resizing and dragging
          if (
            !skippedSelectedImageOverlay &&
            imageOverlayRef.current &&
            Boolean(imageOverlayRef.current.id) &&
            item.id === imageOverlayRef.current.id &&
            (imageOverlayRef.current.pageIndex === undefined || imageOverlayRef.current.pageIndex === page.page_index)
          ) {
            skippedSelectedImageOverlay = true;
            continue;
          }
          ctx.save();
          let cached = imageElementCache.get(item.src);
          if (!cached) {
            cached = new Image();
            cached.src = item.src;
            imageElementCache.set(item.src, cached);
            cached.onload = () => {
              const currentCanvas = canvasRefs.current[page.page_index];
              if (currentCanvas) {
                renderPageCanvas(page, currentCanvas);
              }
            };
          } else if (cached.complete && cached.naturalWidth > 0) {
            if (item.opacity !== undefined && item.opacity >= 0 && item.opacity <= 1) {
              ctx.globalAlpha = item.opacity;
            }
            const imgCenterX = item.x + item.width / 2;
            const imgCenterY = item.y + item.height / 2;
            const hasTransform = (item.rotation && item.rotation !== 0) || item.flipH || item.flipV;
            if (hasTransform) {
              ctx.translate(imgCenterX, imgCenterY);
              if (item.rotation) ctx.rotate((item.rotation * Math.PI) / 180);
              if (item.flipH || item.flipV) ctx.scale(item.flipH ? -1 : 1, item.flipV ? -1 : 1);
              ctx.translate(-imgCenterX, -imgCenterY);
            }

            // Apply CSS-like Filters (brightness, contrast, saturation, grayscale, sepia, blur, artistic effects)
            const filters: string[] = [];
            if (item.brightness !== undefined && item.brightness !== 0) {
              filters.push(`brightness(${Math.round(100 + item.brightness)}%)`);
            }
            if (item.contrast !== undefined && item.contrast !== 0) {
              filters.push(`contrast(${Math.round(100 + item.contrast)}%)`);
            }
            if (item.colorPreset === 'grayscale') filters.push('grayscale(100%)');
            else if (item.colorPreset === 'sepia') filters.push('sepia(100%)');
            else if (item.colorPreset === 'invert') filters.push('invert(100%)');
            else if (item.colorPreset === 'warm') filters.push('sepia(30%) saturate(140%)');
            else if (item.colorPreset === 'cool') filters.push('hue-rotate(180deg) saturate(90%)');
            else if (item.colorPreset === 'saturated') filters.push('saturate(200%)');
            else if (item.colorPreset === 'desaturated') filters.push('saturate(40%)');

            // Artistic Effects mapping
            if (item.artisticEffect === 'blur') filters.push('blur(4px)');
            else if (item.artisticEffect === 'sharpen') filters.push('contrast(175%) saturate(125%) brightness(105%)');
            else if (item.artisticEffect === 'pencil') filters.push('grayscale(100%) contrast(300%) brightness(125%)');
            else if (item.artisticEffect === 'vintage') filters.push('sepia(85%) contrast(125%) brightness(90%) hue-rotate(-15deg)');
            else if (item.artisticEffect === 'xray') filters.push('invert(100%) grayscale(100%) contrast(160%)');
            else if (item.artisticEffect === 'watercolor') filters.push('contrast(140%) saturate(190%) blur(1px)');
            else if (item.artisticEffect === 'glow_diffuse') filters.push('brightness(130%) contrast(90%) blur(1px)');
            else if (item.artisticEffect === 'cement') filters.push('grayscale(100%) contrast(200%) brightness(85%)');
            else if (item.artisticEffect === 'photocopier') filters.push('grayscale(100%) contrast(600%) brightness(95%)');

            if (filters.length > 0) {
              ctx.filter = filters.join(' ');
            }

            // Apply Shadows / Effects
            if (item.effectId === 'shadow_soft') {
              ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
              ctx.shadowBlur = 16;
              ctx.shadowOffsetX = 2;
              ctx.shadowOffsetY = 8;
            } else if (item.effectId === 'shadow_hard') {
              ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
              ctx.shadowBlur = 4;
              ctx.shadowOffsetX = 5;
              ctx.shadowOffsetY = 6;
            } else if (item.effectId === 'glow_blue') {
              ctx.shadowColor = '#2563EB';
              ctx.shadowBlur = 20;
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = 0;
            } else if (item.effectId === 'glow_amber') {
              ctx.shadowColor = '#F59E0B';
              ctx.shadowBlur = 20;
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = 0;
            } else if (item.effectId === 'glow_emerald') {
              ctx.shadowColor = '#10B981';
              ctx.shadowBlur = 20;
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = 0;
            } else if (item.effectId === 'shadow' || item.styleId === 'drop_shadow_rect' || item.styleId === 'matte_frame') {
              ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
              ctx.shadowBlur = item.styleId === 'drop_shadow_rect' ? 14 : 8;
              ctx.shadowOffsetY = item.styleId === 'drop_shadow_rect' ? 6 : 3;
            } else if (item.effectId === 'glow' || item.styleId === 'glow_accent') {
              ctx.shadowColor = '#185ABD';
              ctx.shadowBlur = 14;
            }

            // Shape Clipping (Circle, Oval, Rounded, Diamond, Hexagon)
            const isOval = item.styleId === 'beveled_oval' || item.styleId === 'circle_photo' || item.effectId === 'rounded_full' || item.crop?.type === 'shape_circle';
            const isRounded = item.styleId === 'soft_edge_rect' || item.styleId === 'rounded_diagonal' || item.effectId === 'rounded_lg' || item.crop?.type === 'shape_rounded';
            const isDiamond = item.crop?.type === 'shape_diamond';
            const isHexagon = item.crop?.type === 'shape_hexagon';

            if (isOval) {
              ctx.beginPath();
              ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
              ctx.clip();
            } else if (isRounded && typeof (ctx as any).roundRect === 'function') {
              ctx.beginPath();
              (ctx as any).roundRect(item.x, item.y, item.width, item.height, 16);
              ctx.clip();
            } else if (isDiamond) {
              ctx.beginPath();
              ctx.moveTo(item.x + item.width / 2, item.y);
              ctx.lineTo(item.x + item.width, item.y + item.height / 2);
              ctx.lineTo(item.x + item.width / 2, item.y + item.height);
              ctx.lineTo(item.x, item.y + item.height / 2);
              ctx.closePath();
              ctx.clip();
            } else if (isHexagon) {
              ctx.beginPath();
              const qw = item.width * 0.25;
              ctx.moveTo(item.x + qw, item.y);
              ctx.lineTo(item.x + item.width - qw, item.y);
              ctx.lineTo(item.x + item.width, item.y + item.height / 2);
              ctx.lineTo(item.x + item.width - qw, item.y + item.height);
              ctx.lineTo(item.x + qw, item.y + item.height);
              ctx.lineTo(item.x, item.y + item.height / 2);
              ctx.closePath();
              ctx.clip();
            }

            // Source rectangle for crop calculation
            const nw = cached.naturalWidth;
            const nh = cached.naturalHeight;
            let sx = 0;
            let sy = 0;
            let sWidth = nw;
            let sHeight = nh;

            if (item.crop) {
              const crop = item.crop;
              if (crop.type === 'inset' && crop.value) {
                const topPct = Math.max(0, Math.min(90, crop.value.top || 0)) / 100;
                const bottomPct = Math.max(0, Math.min(90, crop.value.bottom || 0)) / 100;
                const leftPct = Math.max(0, Math.min(90, crop.value.left || 0)) / 100;
                const rightPct = Math.max(0, Math.min(90, crop.value.right || 0)) / 100;

                sx = nw * leftPct;
                sy = nh * topPct;
                sWidth = Math.max(1, nw * (1 - leftPct - rightPct));
                sHeight = Math.max(1, nh * (1 - topPct - bottomPct));
              } else if (typeof crop.type === 'string' && crop.type.startsWith('ratio_')) {
                let targetRatio = 1;
                if (crop.type === 'ratio_1_1') targetRatio = 1;
                else if (crop.type === 'ratio_4_3') targetRatio = 4 / 3;
                else if (crop.type === 'ratio_16_9') targetRatio = 16 / 9;
                else if (crop.type === 'ratio_3_2') targetRatio = 3 / 2;
                else if (crop.type === 'ratio_2_3') targetRatio = 2 / 3;

                const currentRatio = nw / nh;
                if (currentRatio > targetRatio) {
                  sHeight = nh;
                  sWidth = nh * targetRatio;
                  sx = (nw - sWidth) / 2;
                  sy = 0;
                } else {
                  sWidth = nw;
                  sHeight = nw / targetRatio;
                  sx = 0;
                  sy = (nh - sHeight) / 2;
                }
              }
            }

            // Draw image with source crop
            ctx.drawImage(cached, sx, sy, sWidth, sHeight, item.x, item.y, item.width, item.height);

            // Reflection effect
            if (item.effectId === 'reflection' || item.styleId === 'reflected_rounded') {
              ctx.save();
              const reflHeight = Math.min(item.height * 0.45, 55);
              const reflY = item.y + item.height + 2;
              ctx.translate(0, reflY * 2 + reflHeight);
              ctx.scale(1, -1);
              ctx.globalAlpha = 0.35;
              ctx.drawImage(cached, sx, sy, sWidth, sHeight, item.x, reflY, item.width, reflHeight);
              ctx.restore();
            }

            // Reset filter & shadow before drawing borders
            ctx.filter = 'none';
            ctx.shadowColor = 'transparent';

            // Apply Borders
            const bWidth = item.borderWidth ?? (item.styleId?.includes('frame') ? 4 : item.styleId === 'simple_white' ? 2 : 0);
            const bColor = item.borderColor || (item.styleId === 'simple_white' ? '#FFFFFF' : item.styleId === 'matte_frame' ? '#E2E8F0' : item.styleId === 'compound_black' ? '#0F172A' : '#185ABD');
            if (bWidth > 0) {
              ctx.lineWidth = bWidth;
              ctx.strokeStyle = bColor;
              if (item.borderStyle === 'dashed') ctx.setLineDash([6, 4]);
              else if (item.borderStyle === 'dotted') ctx.setLineDash([2, 2]);
              else ctx.setLineDash([]);

              if (isOval) {
                ctx.beginPath();
                ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
                ctx.stroke();
              } else if (isRounded && typeof (ctx as any).roundRect === 'function') {
                ctx.beginPath();
                (ctx as any).roundRect(item.x, item.y, item.width, item.height, 16);
                ctx.stroke();
              } else if (isDiamond) {
                ctx.beginPath();
                ctx.moveTo(item.x + item.width / 2, item.y);
                ctx.lineTo(item.x + item.width, item.y + item.height / 2);
                ctx.lineTo(item.x + item.width / 2, item.y + item.height);
                ctx.lineTo(item.x, item.y + item.height / 2);
                ctx.closePath();
                ctx.stroke();
              } else if (isHexagon) {
                ctx.beginPath();
                const qw = item.width * 0.25;
                ctx.moveTo(item.x + qw, item.y);
                ctx.lineTo(item.x + item.width - qw, item.y);
                ctx.lineTo(item.x + item.width, item.y + item.height / 2);
                ctx.lineTo(item.x + item.width - qw, item.y + item.height);
                ctx.lineTo(item.x + qw, item.y + item.height);
                ctx.lineTo(item.x, item.y + item.height / 2);
                ctx.closePath();
                ctx.stroke();
              } else {
                ctx.strokeRect(item.x, item.y, item.width, item.height);
              }
            }
          }
          ctx.restore();
        }
      }

      // Active Selection Rectangles (Drawn above table backgrounds & shapes, below foreground text)
      const selectionRects = TauriDocxService.getEngine().getSelectionRects();
      for (const selRect of selectionRects) {
        if (selRect.page_index === page.page_index) {
          ctx.save();
          if (selRect.isTableCell) {
            ctx.fillStyle = isDarkCanvas ? 'rgba(59, 130, 246, 0.35)' : 'rgba(186, 215, 248, 0.65)';
            ctx.fillRect(selRect.x, selRect.y, selRect.width, selRect.height);
            ctx.strokeStyle = '#2563EB';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(selRect.x, selRect.y, selRect.width, selRect.height);
          } else {
            ctx.fillStyle = isDarkCanvas ? 'rgba(59, 130, 246, 0.45)' : 'rgba(186, 215, 248, 0.7)';
            ctx.fillRect(selRect.x, selRect.y, selRect.width, selRect.height);
          }
          ctx.restore();
        }
      }

      // Search Match Highlights (All occurrences highlighted; active occurrence highlighted in glowing amber)
      const searchHighlights = TauriDocxService.getSearchHighlights();
      for (const h of searchHighlights) {
        if (h.page_index === page.page_index) {
          ctx.save();
          if (h.is_active) {
            ctx.fillStyle = isDarkCanvas ? 'rgba(245, 158, 11, 0.65)' : 'rgba(255, 179, 0, 0.75)';
            ctx.fillRect(h.x, h.y, h.width, h.height);
            ctx.strokeStyle = isDarkCanvas ? '#FBBF24' : '#D97706';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(h.x, h.y, h.width, h.height);
          } else {
            ctx.fillStyle = isDarkCanvas ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 235, 59, 0.55)';
            ctx.fillRect(h.x, h.y, h.width, h.height);
          }
          ctx.restore();
        }
      }

      // PASS 1.5: Pre-computed Unified Background Spans for Bookmarks and Links
      interface CanvasSpan {
        type: 'bookmark' | 'link';
        key: string;
        minX: number;
        maxX: number;
        y: number;
        fontSizePx: number;
      }

      let bookmarkSpans: CanvasSpan[] = [];
      let linkSpans: CanvasSpan[] = [];

      const textItemsWithContent = page.items
        .filter((it): it is ({ type: 'Text' } & TextItem) => it.type === 'Text' && Boolean(it.text && it.text.length > 0));

      // 1. Unified Bookmark Spans: Group by bookmark_name and cluster by line
      const bmItems = textItemsWithContent.filter((it) => Boolean(it.bookmark_name));
      const bmByGroup = new Map<string, typeof bmItems>();
      for (const it of bmItems) {
        const key = it.bookmark_name!;
        let group = bmByGroup.get(key);
        if (!group) {
          group = [];
          bmByGroup.set(key, group);
        }
        group.push(it);
      }

      for (const [key, group] of bmByGroup) {
        group.sort((a, b) => a.y - b.y || a.x - b.x);
        let curCluster: CanvasSpan | null = null;
        for (const it of group) {
          const w = it.width_px || 30;
          if (curCluster && Math.abs(it.y - curCluster.y) <= Math.max(it.font_size_px, curCluster.fontSizePx, 14) * 0.85) {
            curCluster.minX = Math.min(curCluster.minX, it.x);
            curCluster.maxX = Math.max(curCluster.maxX, it.x + w);
            curCluster.fontSizePx = Math.max(curCluster.fontSizePx, it.font_size_px);
          } else {
            curCluster = {
              type: 'bookmark',
              key,
              minX: it.x,
              maxX: it.x + w,
              y: it.y,
              fontSizePx: it.font_size_px,
            };
            bookmarkSpans.push(curCluster);
          }
        }
      }

      // 2. Unified Link Spans: Group by (block_idx + link_url) and cluster consecutive words on the same line
      const linkItems = textItemsWithContent.filter((it) => Boolean(it.link_url));
      const linkByGroup = new Map<string, typeof linkItems>();
      for (const it of linkItems) {
        const key = `${it.block_idx ?? 0}__${it.link_url}`;
        let group = linkByGroup.get(key);
        if (!group) {
          group = [];
          linkByGroup.set(key, group);
        }
        group.push(it);
      }

      for (const [, group] of linkByGroup) {
        group.sort((a, b) => a.y - b.y || a.x - b.x);
        let curCluster: CanvasSpan | null = null;
        for (const it of group) {
          const w = it.width_px || 30;
          if (
            curCluster &&
            Math.abs(it.y - curCluster.y) <= Math.max(it.font_size_px, curCluster.fontSizePx, 14) * 0.85 &&
            it.x <= curCluster.maxX + 48
          ) {
            curCluster.minX = Math.min(curCluster.minX, it.x);
            curCluster.maxX = Math.max(curCluster.maxX, it.x + w);
            curCluster.fontSizePx = Math.max(curCluster.fontSizePx, it.font_size_px);
          } else {
            curCluster = {
              type: 'link',
              key: it.link_url!,
              minX: it.x,
              maxX: it.x + w,
              y: it.y,
              fontSizePx: it.font_size_px,
            };
            linkSpans.push(curCluster);
          }
        }
      }

      // 3. Post-coalesce: Merge any spans of the same type & same key on the same line that touch or overlap
      const coalesceSpans = (spans: CanvasSpan[], padTolerance: number): CanvasSpan[] => {
        if (spans.length <= 1) return spans;
        spans.sort((a, b) => a.y - b.y || a.minX - b.minX);
        const merged: CanvasSpan[] = [];
        for (const span of spans) {
          const prev = merged[merged.length - 1];
          if (
            prev &&
            prev.key === span.key &&
            Math.abs(prev.y - span.y) <= Math.max(prev.fontSizePx, span.fontSizePx, 14) * 0.85 &&
            span.minX <= prev.maxX + padTolerance
          ) {
            prev.maxX = Math.max(prev.maxX, span.maxX);
            prev.fontSizePx = Math.max(prev.fontSizePx, span.fontSizePx);
          } else {
            merged.push({ ...span });
          }
        }
        return merged;
      };

      bookmarkSpans = coalesceSpans(bookmarkSpans, 24);
      linkSpans = coalesceSpans(linkSpans, 24);

      // Render Bookmark Tag Boxes (single unified box with border like a tag)
      for (const span of bookmarkSpans) {
        const tagPadX = 6;
        const tagX = Math.round(span.minX - tagPadX);
        const tagY = Math.round(span.y - span.fontSizePx * 0.88 - 2);
        const tagW = Math.round(span.maxX - span.minX + tagPadX * 2);
        const tagH = Math.round(span.fontSizePx * 1.15 + 4);

        ctx.save();
        ctx.fillStyle = isDarkCanvas ? '#1E293B' : '#EFF6FF';
        ctx.strokeStyle = isDarkCanvas ? '#60A5FA' : '#2563EB';
        ctx.lineWidth = 1.2;

        if (typeof (ctx as any).roundRect === 'function') {
          ctx.beginPath();
          (ctx as any).roundRect(tagX, tagY, tagW, tagH, 4);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(tagX, tagY, tagW, tagH);
          ctx.strokeRect(tagX, tagY, tagW, tagH);
        }
        ctx.restore();
      }

      // Render Link Representation Boxes (single unified pill/badge with subtle border)
      for (const span of linkSpans) {
        const linkPadX = 4;
        const linkX = Math.round(span.minX - linkPadX);
        const linkY = Math.round(span.y - span.fontSizePx * 0.88 - 1);
        const linkW = Math.round(span.maxX - span.minX + linkPadX * 2);
        const linkH = Math.round(span.fontSizePx * 1.15 + 2);

        ctx.save();
        ctx.fillStyle = isDarkCanvas ? 'rgba(59, 130, 246, 0.18)' : 'rgba(24, 90, 189, 0.08)';
        ctx.strokeStyle = isDarkCanvas ? 'rgba(96, 165, 250, 0.5)' : 'rgba(24, 90, 189, 0.4)';
        ctx.lineWidth = 1;

        if (typeof (ctx as any).roundRect === 'function') {
          ctx.beginPath();
          (ctx as any).roundRect(linkX, linkY, linkW, linkH, 3);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(linkX, linkY, linkW, linkH);
          ctx.strokeRect(linkX, linkY, linkW, linkH);
        }
        ctx.restore();
      }

      // PASS 2: Foreground bullets, text, WordArt, and proofing squiggles (Layer 2)
      let activeFocusMin = -1;
      let activeFocusMax = -1;
      if (isFocusDimEnabled) {
        const focusEngine = TauriDocxService.getEngine(splitTabId);
        const sel = focusEngine?.selection;
        if (sel && (sel.start.block_idx !== sel.end.block_idx || sel.start.char_offset !== sel.end.char_offset)) {
          activeFocusMin = Math.min(sel.start.block_idx, sel.end.block_idx);
          activeFocusMax = Math.max(sel.start.block_idx, sel.end.block_idx);
        } else {
          const cb = focusEngine?.caret?.block_idx ?? 0;
          activeFocusMin = cb;
          activeFocusMax = cb;
        }
      }

      for (let itemIdx = 0; itemIdx < page.items.length; itemIdx++) {
        const item = page.items[itemIdx];
        const itemBlockIdx = item.type === 'Text' ? item.block_idx : undefined;
        const isItemDimmed =
          isFocusDimEnabled &&
          itemBlockIdx !== undefined &&
          (itemBlockIdx < activeFocusMin || itemBlockIdx > activeFocusMax);
        if (item.type === 'Bullet') {
          ctx.save();
          if (isItemDimmed) {
            ctx.globalAlpha = focusDimOpacity;
          }
          ctx.font = `bold ${item.font_size_px}px Calibri, "Segoe UI Symbol", "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
          ctx.fillStyle = isDarkCanvas ? '#E2E8F0' : item.color;
          ctx.fillText(item.text, item.x, item.y);
          ctx.restore();
        } else if (item.type === 'Text') {
          if (!item.text) {
            if (item.placeholder) {
              ctx.save();
              if (isItemDimmed) {
                ctx.globalAlpha = focusDimOpacity;
              }
              ctx.font = `italic ${item.font_size_px}px Calibri, "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", "Cambria Math", "Segoe UI", sans-serif`;
              ctx.textBaseline = 'alphabetic';
              ctx.fillStyle = isDarkCanvas ? '#64748B' : '#94A3B8';
              ctx.fillText(item.placeholder, item.x, item.y);
              ctx.restore();
            }
            continue; // Skip empty placeholder glyphs
          }
          ctx.save();
          if (isItemDimmed) {
            ctx.globalAlpha = focusDimOpacity;
          }
          // Curly Templates Plugin: resolve tag-level formatting during live Preview Filled
          let activeCurlyTagFmt:
            | {
                bold?: boolean;
                italic?: boolean;
                underline?: boolean;
                color?: string;
                highlightColor?: string;
                fontSize?: number;
              }
            | undefined;
          if (isCurlyPreviewFilled && curlyRuntime && item.text.includes('{{')) {
            const firstTagMatch = item.text.match(/\{\{([a-zA-Z_][a-zA-Z0-9_.-]*)\}\}/);
            if (firstTagMatch) {
              const targetLower = firstTagMatch[1].toLowerCase();
              for (const [k, fmtVal] of Object.entries(curlyTagFormats || {})) {
                if (k.toLowerCase() === targetLower) {
                  activeCurlyTagFmt = fmtVal;
                  break;
                }
              }
            }
          }

          const boldStr = item.bold || activeCurlyTagFmt?.bold ? 'bold ' : '';
          const italicStr = item.italic || activeCurlyTagFmt?.italic ? 'italic ' : '';
          const cleanFamily = (item.font_family || 'Calibri').replace(/\s*\([^)]*\)/g, '').trim() || 'Calibri';
          const effectiveFontPx =
            activeCurlyTagFmt?.fontSize && activeCurlyTagFmt.fontSize > 0
              ? activeCurlyTagFmt.fontSize * (96 / 72)
              : item.font_size_px;
          ctx.font = `${boldStr}${italicStr}${effectiveFontPx}px "${cleanFamily}", Calibri, "Noto Sans Bengali", "Nirmala UI", "Vrinda", "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", "Cambria Math", "Segoe UI", sans-serif`;
          ctx.textBaseline = 'alphabetic';

          // Mail Merge text substitution if Preview Results is active
          let renderedText = item.text;
          const currentRec = recipients[currentRecipientIndex] || recipients[0];
          if (isPreviewResultsActive && currentRec && (renderedText.includes('«') || renderedText.includes('data-merge-field'))) {
            renderedText = evaluateMergeText(renderedText, currentRec, currentRecipientIndex, recipients.length, fieldMappings);
          }

          // Curly Templates Plugin: live filled preview or {tag} / {#if} highlighting
          const curlyHighlight =
            shouldHighlightCurlyTags && !isCurlyPreviewFilled && curlyRuntime?.onCanvasHighlightMatch
              ? curlyRuntime.onCanvasHighlightMatch(renderedText, { isDarkCanvas })
              : null;
          if (curlyRuntime && isCurlyPreviewFilled && curlyRuntime.onCanvasTextTransform) {
            renderedText = curlyRuntime.onCanvasTextTransform(renderedText, {
              isPreviewFilled: true,
              values: curlyFillValues,
              tagFormats: curlyTagFormats,
            });
          }

          const renderedWidth =
            renderedText !== item.text ? ctx.measureText(renderedText).width : item.width_px;

          type CurlyHighlightSegment = {
            start: number;
            end: number;
            fill: string;
            border?: string;
            textColor?: string;
          };
          const curlySegments: CurlyHighlightSegment[] = [];

          // Merge Field Highlight
          if (
            isMergeFieldHighlighted &&
            (item.text.includes('«') || (isPreviewResultsActive && renderedText !== item.text))
          ) {
            ctx.fillStyle = 'rgba(199, 224, 244, 0.75)';
            ctx.fillRect(item.x - 2, item.y - effectiveFontPx * 0.85, renderedWidth + 4, effectiveFontPx * 1.15);
          } else if (curlyHighlight) {
            const tokenRe = /(\{\{[a-zA-Z_][a-zA-Z0-9_.-]*\}\}|\{#if\b[^}]*\}|\{#if\b.*$|\{#else\}|\{\/if\})/gi;
            let tokMatch: RegExpExecArray | null;
            while ((tokMatch = tokenRe.exec(renderedText)) !== null) {
              const tokenStr = tokMatch[0];
              const segStyle =
                curlyRuntime?.onCanvasHighlightMatch?.(tokenStr, { isDarkCanvas }) || curlyHighlight;
              curlySegments.push({
                start: tokMatch.index,
                end: tokMatch.index + tokenStr.length,
                fill: segStyle.color,
                border: segStyle.borderColor,
                textColor: segStyle.textColor,
              });
            }

            const drawTagPill = (rx: number, ry: number, rw: number, rh: number, fill: string, border?: string) => {
              ctx.save();
              ctx.fillStyle = fill;
              if (typeof ctx.roundRect === 'function') {
                ctx.beginPath();
                ctx.roundRect(rx, ry, rw, rh, 3);
                ctx.fill();
                if (border) {
                  ctx.strokeStyle = border;
                  ctx.lineWidth = 0.85;
                  ctx.stroke();
                }
              } else {
                ctx.fillRect(rx, ry, rw, rh);
              }
              ctx.restore();
            };

            if (curlySegments.length > 0) {
              for (const seg of curlySegments) {
                const segX = item.x + ctx.measureText(renderedText.slice(0, seg.start)).width;
                const segW = ctx.measureText(renderedText.slice(seg.start, seg.end)).width;
                drawTagPill(
                  segX - 1.5,
                  item.y - effectiveFontPx * 0.85,
                  segW + 3,
                  effectiveFontPx * 1.15,
                  seg.fill,
                  seg.border
                );
              }
            } else {
              drawTagPill(
                item.x - 2,
                item.y - effectiveFontPx * 0.85,
                renderedWidth + 4,
                effectiveFontPx * 1.15,
                curlyHighlight.color,
                curlyHighlight.borderColor
              );
            }
          } else if (activeCurlyTagFmt?.highlightColor) {
            ctx.fillStyle = activeCurlyTagFmt.highlightColor;
            ctx.fillRect(item.x - 2, item.y - effectiveFontPx * 0.85, renderedWidth + 4, effectiveFontPx * 1.15);
          }

          if (item.comment_id) {
            const cMeta = TauriDocxService.getEngine(splitTabId).document.comments?.[item.comment_id];
            const isResolved = Boolean(cMeta?.resolved);
            const isActiveAnchor = activeCommentId === item.comment_id;
            ctx.save();
            ctx.fillStyle = isResolved
              ? 'rgba(254, 249, 195, 0.55)'
              : isActiveAnchor
              ? '#FDE047'
              : '#FEF08A';
            ctx.fillRect(item.x - 1, item.y - item.font_size_px * 0.85, renderedWidth + 2, item.font_size_px * 1.15);
            ctx.fillStyle = isResolved ? '#CA8A04' : '#EAB308';
            ctx.fillRect(item.x - 1, item.y + item.font_size_px * 0.28, renderedWidth + 2, isActiveAnchor ? 2 : 1.5);
            ctx.restore();
          } else if (item.highlight && item.highlight !== 'transparent') {
            ctx.fillStyle = item.highlight;
            ctx.fillRect(item.x, item.y - item.font_size_px * 0.85, renderedWidth, item.font_size_px * 1.15);
          }

          // Container contrast check: keep text dark inside light boxes or highlighted runs even in dark canvas mode
          const hasLightBackground = lightBackgroundBlocks.has(item.block_idx);
          const hasInlineHighlight =
            (Boolean(item.highlight) && item.highlight !== 'transparent') ||
            Boolean(activeCurlyTagFmt?.highlightColor);
          let textColor = activeCurlyTagFmt?.color || item.color;
          if (item.comment_id) {
            textColor = '#78350F';
          } else if (curlyHighlight && curlySegments.length === 0) {
            textColor = curlyHighlight.textColor || (isDarkCanvas ? '#FDE68A' : '#78350F');
          } else if (item.bookmark_name) {
            textColor = isDarkCanvas ? '#93C5FD' : '#1D4ED8';
          } else if (item.link_url) {
            textColor = isDarkCanvas ? '#60A5FA' : '#185ABD';
          } else if (
            isDarkCanvas &&
            (item.color === '#000000' || item.color === '#1E293B') &&
            !hasLightBackground &&
            !hasInlineHighlight
          ) {
            textColor = '#E2E8F0';
          }

          // WordArt rendering with vibrant linear gradients and specialized effects
          if (item.wordart_preset && WORDART_CONFIGS[item.wordart_preset]) {
            const wa = WORDART_CONFIGS[item.wordart_preset];
            ctx.save();
            if (wa.gradientColors) {
              const grad = ctx.createLinearGradient(
                item.x,
                item.y - item.font_size_px,
                item.x + renderedWidth,
                item.y
              );
              grad.addColorStop(0, wa.gradientColors[0]);
              grad.addColorStop(1, wa.gradientColors[1]);
              ctx.fillStyle = grad;
            } else {
              ctx.fillStyle = wa.color;
            }

            if (wa.effect === 'shadow') {
              ctx.shadowColor = wa.shadowColor || 'rgba(0, 0, 0, 0.45)';
              ctx.shadowOffsetX = 2.5;
              ctx.shadowOffsetY = 2.5;
              ctx.shadowBlur = 4;
              ctx.fillText(renderedText, item.x, item.y);
            } else if (wa.effect === 'glow') {
              ctx.shadowColor = wa.glowColor || '#3B82F6';
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = 0;
              ctx.shadowBlur = 10;
              ctx.fillText(renderedText, item.x, item.y);
            } else if (wa.effect === 'outline') {
              ctx.strokeStyle = wa.color;
              ctx.lineWidth = Math.max(1.5, item.font_size_px * 0.08);
              ctx.strokeText(renderedText, item.x, item.y);
              ctx.fillStyle = isDarkCanvas ? '#1E293B' : '#FFFFFF';
              ctx.fillText(renderedText, item.x, item.y);
            } else if (renderedText !== '\t') {
              ctx.fillText(renderedText, item.x, item.y);
            }
            ctx.restore();
          } else {
            ctx.fillStyle = textColor;
            const textEffect = item.text_effect;
            if (textEffect === 'shadow') {
              ctx.save();
              ctx.shadowColor = isDarkCanvas ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.45)';
              ctx.shadowOffsetX = 2.5;
              ctx.shadowOffsetY = 2.5;
              ctx.shadowBlur = 3;
              ctx.fillText(renderedText, item.x, item.y);
              ctx.restore();
            } else if (textEffect === 'glow') {
              ctx.save();
              ctx.shadowColor = '#3B82F6';
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = 0;
              ctx.shadowBlur = 9;
              ctx.fillText(renderedText, item.x, item.y);
              ctx.restore();
            } else if (textEffect === 'outline') {
              ctx.save();
              ctx.strokeStyle = textColor;
              ctx.lineWidth = Math.max(1, item.font_size_px * 0.06);
              ctx.strokeText(renderedText, item.x, item.y);
              ctx.fillStyle = isDarkCanvas ? '#1E293B' : '#FFFFFF';
              ctx.fillText(renderedText, item.x, item.y);
              ctx.restore();
            } else if (textEffect === 'reflection') {
              ctx.fillText(renderedText, item.x, item.y);
              ctx.save();
              ctx.scale(1, -0.4);
              ctx.globalAlpha = 0.25;
              ctx.fillText(renderedText, item.x, -item.y - 2);
              ctx.restore();
            } else if (renderedText !== '\t') {
              if (curlySegments.length > 0) {
                let cursorIdx = 0;
                for (const seg of curlySegments) {
                  if (seg.start > cursorIdx) {
                    const plainSlice = renderedText.slice(cursorIdx, seg.start);
                    const plainX = item.x + ctx.measureText(renderedText.slice(0, cursorIdx)).width;
                    ctx.fillStyle = textColor;
                    ctx.fillText(plainSlice, plainX, item.y);
                  }
                  const tokSlice = renderedText.slice(seg.start, seg.end);
                  const tokX = item.x + ctx.measureText(renderedText.slice(0, seg.start)).width;
                  ctx.fillStyle = seg.textColor || textColor;
                  ctx.fillText(tokSlice, tokX, item.y);
                  cursorIdx = seg.end;
                }
                if (cursorIdx < renderedText.length) {
                  const tailSlice = renderedText.slice(cursorIdx);
                  const tailX = item.x + ctx.measureText(renderedText.slice(0, cursorIdx)).width;
                  ctx.fillStyle = textColor;
                  ctx.fillText(tailSlice, tailX, item.y);
                }
              } else {
                ctx.fillText(renderedText, item.x, item.y);
              }
            }
          }

          if (item.underline || activeCurlyTagFmt?.underline) {
            ctx.strokeStyle = textColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(item.x, item.y + 2);
            ctx.lineTo(item.x + renderedWidth, item.y + 2);
            ctx.stroke();
          }

          if (item.strikethrough) {
            ctx.strokeStyle = textColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            const strikeY = item.y - item.font_size_px * 0.32;
            ctx.moveTo(item.x, strikeY);
            ctx.lineTo(item.x + renderedWidth, strikeY);
            ctx.stroke();
          }

          // Real-time Spellcheck Analysis & Wavy Squiggle Rendering
          if (isSpellCheckEnabled && checkWord && renderedText && !renderedText.includes('«')) {
            const tokens = tokenizeWordsForLanguage(renderedText, proofingLanguage);

            for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
              const token = tokens[tIdx];
              const matchedWord = token.word;
              if (!checkWord(matchedWord)) {
                const prefix = token.index === 0 ? '' : renderedText.substring(0, token.index);
                const prefixWidth = prefix ? ctx.measureText(prefix).width : 0;
                const wordWidth = matchedWord === renderedText ? renderedWidth : ctx.measureText(matchedWord).width;
                const wordX = item.x + prefixWidth;
                const wordBaselineY = item.y;

                drawWavySquiggle(ctx, wordX, wordBaselineY + 2.5, wordWidth, '#DC2626');

                pageMisspelledBoxes.push({
                  word: matchedWord,
                  x: wordX,
                  y: wordBaselineY - item.font_size_px,
                  width: wordWidth,
                  height: item.font_size_px * 1.3,
                });
              }
            }
          }

          ctx.restore();
        }
      }

      misspelledBoxesRef.current.set(page.page_index, pageMisspelledBoxes);
      ctx.restore();
    },
    [
      checkWord,
      isSpellCheckEnabled,
      proofingLanguage,
      isPreviewResultsActive,
      isMergeFieldHighlighted,
      recipients,
      currentRecipientIndex,
      fieldMappings,
      isDarkCanvas,
      isGridlinesVisible,
      isImmersiveLearningActive,
      immersivePageColor,
      curlyRuntime,
      isCurlyPreviewFilled,
      curlyFillValues,
      curlyTagFormats,
      shouldHighlightCurlyTags,
      activeCommentId,
      splitTabId,
      isFocusDimEnabled,
      focusDimOpacity,
    ]
  );
  renderPageCanvasRef.current = renderPageCanvas;

  const visiblePagesRef = useRef<Set<number>>(new Set([0, 1]));

  // IntersectionObserver to virtualize canvas painting for large multi-page documents
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const pageIdxStr = entry.target.getAttribute('data-page-index');
          if (pageIdxStr !== null) {
            const pageIdx = parseInt(pageIdxStr, 10);
            if (entry.isIntersecting) {
              if (!visiblePagesRef.current.has(pageIdx)) {
                visiblePagesRef.current.add(pageIdx);
                const p = TauriDocxService.getEngine().pages[pageIdx] || pages[pageIdx];
                const c = canvasRefs.current[pageIdx];
                if (p && c) {
                  renderPageCanvas(p, c);
                }
              }
            } else {
              visiblePagesRef.current.delete(pageIdx);
            }
          }
        });
      },
      {
        root: container,
        rootMargin: '600px 0px 600px 0px',
        threshold: 0.01,
      }
    );

    pageSheetRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pages.length, renderPageCanvas]);

  // Redraw canvases whenever document pages, viewMode, or isReadMode updates
  // High-performance virtualization: Only redraw visible pages or active editing page to keep big documents lightning-fast
  useLayoutEffect(() => {
    if (viewMode === 'print' || viewMode === 'draft' || viewMode === 'outline') {
      const enginePages = TauriDocxService.getEngine().pages;
      const pagesToPaint = enginePages && enginePages.length > 0 ? enginePages : pages;
      const caretPage = caret.page_index;

      pagesToPaint.forEach((page, idx) => {
        if (
          pagesToPaint.length <= 4 ||
          visiblePagesRef.current.has(idx) ||
          idx === caretPage ||
          idx === 0
        ) {
          const canvas = canvasRefs.current[idx];
          if (canvas) {
            renderPageCanvas(page, canvas);
          }
        }
      });
    }
  }, [pages, viewMode, isReadMode, renderPageCanvas, caret.page_index]);

  const zoomDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced High-DPI buffer re-render when zoomed in (>100%):
  // Keeps active zooming 100% fluid at 120 FPS without dropped frames or CPU stalls,
  // and re-renders razor-sharp 1:1 hardware pixel mapping 100ms after zooming settles.
  useEffect(() => {
    if (zoomDebounceRef.current) {
      clearTimeout(zoomDebounceRef.current);
    }
    zoomDebounceRef.current = setTimeout(() => {
      if (viewMode === 'print' || viewMode === 'draft' || viewMode === 'outline') {
        const enginePages = TauriDocxService.getEngine().pages;
        const pagesToPaint = enginePages && enginePages.length > 0 ? enginePages : pages;
        pagesToPaint.forEach((page, idx) => {
          if (
            pagesToPaint.length <= 4 ||
            visiblePagesRef.current.has(idx) ||
            idx === caret.page_index ||
            idx === 0
          ) {
            const canvas = canvasRefs.current[idx];
            if (canvas) {
              renderPageCanvas(page, canvas);
            }
          }
        });
      }
    }, 100);

    return () => {
      if (zoomDebounceRef.current) {
        clearTimeout(zoomDebounceRef.current);
      }
    };
  }, [zoomFactor, renderPageCanvas, viewMode, pages, caret.page_index]);

  // Synchronize pages state with native engine when returning to Print/Draft/Outline layout
  useEffect(() => {
    if (viewMode === 'print' || viewMode === 'draft' || viewMode === 'outline') {
      const engPages = TauriDocxService.getEngine().pages;
      if (engPages && engPages.length > 0) {
        setPages([...engPages]);
        setTotalPages(engPages.length);
      }
    }
  }, [viewMode, isReadMode, setTotalPages]);

  // Flush Web View changes when switching views
  const prevViewModeRef = useRef(viewMode);
  useEffect(() => {
    if (prevViewModeRef.current === 'web' && viewMode !== 'web') {
      if (webEditorRef.current) {
        const currentHtml = webEditorRef.current.innerHTML;
        setContent(currentHtml, true);
        const updated = TauriDocxService.getEngine().loadHtml(currentHtml, metadata.title || 'Document', {
          pageSize: metadata.pageSize,
          orientation: metadata.orientation,
          margins: metadata.margins,
          columns: metadata.columns,
        });
        setPages([...updated]);
        setTotalPages(updated.length);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      }
    }
    prevViewModeRef.current = viewMode;
  }, [viewMode, metadata.title, setContent, renderPageCanvas, setTotalPages]);

  // Clear search highlights when Find/Replace dialog transitions from open to closed
  const prevIsFindReplaceOpenRef = useRef(isFindReplaceOpen);
  useEffect(() => {
    if (prevIsFindReplaceOpenRef.current && !isFindReplaceOpen) {
      TauriDocxService.clearSearchHighlights();
      setSearchMatchInfo(-1, 0);
      setFindMatches([]);
      requestAnimationFrame(() => {
        TauriDocxService.getEngine().pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    }
    prevIsFindReplaceOpenRef.current = isFindReplaceOpen;
  }, [isFindReplaceOpen, setSearchMatchInfo, setFindMatches, renderPageCanvas]);

  // Populate native engine when document ID changes (loaded from file, template, or tab switch)
  const lastLoadedDocIdRef = useRef<string | null>(null);
  useEffect(() => {
    const docIdToLoad = isSecondarySplit ? (splitTabId || documentTab?.id) : metadata.id;
    if (docIdToLoad && (docIdToLoad !== lastLoadedDocIdRef.current || (isSecondarySplit && pages.length === 0))) {
      lastLoadedDocIdRef.current = docIdToLoad;
      const effectiveContent = content || '<p></p>';
      TauriDocxService.loadHtml(
        effectiveContent,
        metadata.title || 'Document',
        isSecondarySplit ? splitTabId : undefined,
        {
          pageSize: metadata.pageSize,
          orientation: metadata.orientation,
          margins: metadata.margins,
          columns: metadata.columns,
        }
      ).then((updated) => {
        setPages([...updated]);
        if (!isSecondarySplit) {
          setTotalPages(updated.length);
        }
        const currentCaret = TauriDocxService.getEngine(isSecondarySplit ? splitTabId : undefined).getCaretRect();
        setCaret(currentCaret);
        if (!isSecondarySplit) {
          setCurrentPage(currentCaret.page_index + 1);
        }
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const canvas = canvasRefs.current[idx];
            if (canvas) renderPageCanvas(p, canvas);
          });
        });
      });
    }
  }, [metadata.id, content, metadata.title, renderPageCanvas, setCurrentPage, setTotalPages, isSecondarySplit, splitTabId, documentTab, pages.length]);

  const handleSelectIllustration = useCallback((ill: IllustrationItem, e?: React.MouseEvent) => {
    const isMulti = e ? Boolean(e.shiftKey || e.ctrlKey) : false;
    useDocumentStore.getState().toggleSelectIllustrationId(ill.id, isMulti);
    if (!isMulti) {
      setActiveIllustrationId(ill.id);
    }
    if (ill.illustrationType === 'smartart') {
      setIsSmartArtActive(true);
      setIsChartActive(false);
      setIsDrawingActive(false);
      setIsPictureActive(false);
      setActiveTab('smartart_design');
      let layout = ill.data?.layout;
      if (!layout && ill.html) {
        const layoutMatch = ill.html.match(/data-layout="([^"]+)"/);
        if (layoutMatch) layout = layoutMatch[1] as any;
      }
      let theme = ill.data?.theme;
      if (!theme && ill.html) {
        const themeMatch = ill.html.match(/data-theme="([^"]+)"/);
        if (themeMatch) theme = themeMatch[1];
      }
      setSmartArtLayout(layout || 'basic_list');
      setSmartArtColorTheme(theme || 'colorful');
      if (ill.data?.items) setSmartArtItems(ill.data.items);
    } else if (ill.illustrationType === 'chart') {
      setIsChartActive(true);
      setIsSmartArtActive(false);
      setIsDrawingActive(false);
      setIsPictureActive(false);
      setActiveTab('chart_design');
      if (ill.data?.chartType) setChartType(ill.data.chartType);
      if (ill.data?.title) setChartTitle(ill.data.title);
      if (ill.data?.showLegend !== undefined) setChartShowLegend(ill.data.showLegend);
      if (ill.data?.legendPosition) setChartLegendPosition(ill.data.legendPosition);
      if (ill.data?.showDataLabels !== undefined) setChartShowDataLabels(ill.data.showDataLabels);
      if (ill.data?.chartData) setChartData(ill.data.chartData);
    } else if (ill.illustrationType === 'drawing') {
      setIsDrawingActive(true);
      setIsSmartArtActive(false);
      setIsChartActive(false);
      setIsPictureActive(false);
      if (ill.data?.fill) setDrawingFillColor(ill.data.fill);
      if (ill.data?.stroke) setDrawingStrokeColor(ill.data.stroke);
      if (ill.data?.strokeWidth) setDrawingStrokeWidth(ill.data.strokeWidth);
      if (ill.data?.effect) setDrawingEffect(ill.data.effect);
    } else if (ill.illustrationType === ('equation' as any)) {
      setIsSmartArtActive(false);
      setIsChartActive(false);
      setIsDrawingActive(false);
      setIsPictureActive(false);
    }
  }, [
    setActiveIllustrationId,
    setIsSmartArtActive,
    setIsChartActive,
    setIsDrawingActive,
    setIsPictureActive,
    setActiveTab,
    setSmartArtLayout,
    setSmartArtColorTheme,
    setSmartArtItems,
    setChartType,
    setChartTitle,
    setChartShowLegend,
    setChartLegendPosition,
    setChartShowDataLabels,
    setChartData,
    setDrawingFillColor,
    setDrawingStrokeColor,
    setDrawingStrokeWidth,
    setDrawingEffect,
  ]);

  const handleDeleteIllustration = useCallback(async (id: string) => {
    const multi = useDocumentStore.getState().selectedIllustrationIds;
    const idsToDelete = multi.includes(id) && multi.length > 1 ? multi : [id];
    let updated: PageDisplayList[] = [];
    for (const illId of idsToDelete) {
      updated = await TauriDocxService.deleteIllustration(illId);
    }
    setActiveIllustrationId(null);
    useDocumentStore.getState().setSelectedIllustrationIds([]);
    setIsSmartArtActive(false);
    setIsChartActive(false);
    setIsDrawingActive(false);
    if (updated.length > 0) {
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    }
  }, [setActiveIllustrationId, setIsSmartArtActive, setIsChartActive, setIsDrawingActive, syncContentFromPages, renderPageCanvas]);

  const handleDeselectIllustration = useCallback(() => {
    if (activeIllustrationId) {
      setActiveIllustrationId(null);
      setIsSmartArtActive(false);
      setIsChartActive(false);
      setIsDrawingActive(false);
      useDocumentStore.getState().setShapeEditPointsActive(false);
      const curTab = useDocumentStore.getState().activeTab;
      if (curTab === 'smartart_design' || curTab === 'chart_design') {
        setActiveTab('insert');
      }
    }
  }, [activeIllustrationId, setActiveIllustrationId, setIsSmartArtActive, setIsChartActive, setIsDrawingActive, setActiveTab]);

  const handleDeleteImage = useCallback(async (id?: string) => {
    const targetId = id || imageOverlayRef.current?.id;
    const updated = await TauriDocxService.deleteImage(targetId);
    setImageOverlay(null);
    useDocumentStore.getState().setIsPictureActive(false);
    const curTab = useDocumentStore.getState().activeTab;
    if (curTab === 'picture_format') {
      setActiveTab('home');
    }
    setPages([...updated]);
    syncContentFromPages(updated);
    useDocumentStore.getState().refreshHistory();
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvas(p, c);
      });
    });
  }, [syncContentFromPages, renderPageCanvas, setActiveTab]);

  const handleDeselectImage = useCallback(() => {
    if (imageOverlayRef.current) {
      const prevPageIdx = imageOverlayRef.current.pageIndex ?? 0;
      setImageOverlay(null);
      useDocumentStore.getState().setIsPictureActive(false);
      useDocumentStore.getState().setActivePictureSrc(null);
      const curTab = useDocumentStore.getState().activeTab;
      if (curTab === 'picture_format') {
        setActiveTab('home');
      }
      requestAnimationFrame(() => {
        const c = canvasRefs.current[prevPageIdx];
        if (c && pages[prevPageIdx]) renderPageCanvas(pages[prevPageIdx], c);
      });
    }
  }, [setActiveTab, pages, renderPageCanvas]);

  const handleIllustrationResize = (
    e: React.MouseEvent,
    ill: IllustrationItem,
    handle: string
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startXPos = ill.x;
    const startYPos = ill.y;
    const startW = ill.width;
    const startH = ill.height;

    setResizingIllustration({
      id: ill.id,
      x: startXPos,
      y: startYPos,
      width: startW,
      height: startH,
      handle,
    });

    let lastX = startXPos;
    let lastY = startYPos;
    let lastW = startW;
    let lastH = startH;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startClientX) / zoomFactor;
      const dy = (moveEvent.clientY - startClientY) / zoomFactor;

      let newW = startW;
      let newH = startH;
      let newX = startXPos;
      let newY = startYPos;

      // Free 8-way resizing
      if (handle.includes('e')) {
        newW = Math.max(60, startW + dx);
      }
      if (handle.includes('w')) {
        const maxDx = startW - 60;
        const clampedDx = Math.min(maxDx, dx);
        newW = startW - clampedDx;
        newX = startXPos + clampedDx;
      }
      if (handle.includes('s')) {
        newH = Math.max(40, startH + dy);
      }
      if (handle.includes('n')) {
        const maxDy = startH - 40;
        const clampedDy = Math.min(maxDy, dy);
        newH = startH - clampedDy;
        newY = startYPos + clampedDy;
      }

      // Proportional resize ONLY if user holds Shift
      if (moveEvent.shiftKey && handle.length === 2) {
        const ratio = startW / (startH || 1);
        if (Math.abs(dx) > Math.abs(dy)) {
          newH = Math.max(40, Math.round(newW / ratio));
          if (handle.includes('n')) {
            newY = startYPos + (startH - newH);
          }
        } else {
          newW = Math.max(60, Math.round(newH * ratio));
          if (handle.includes('w')) {
            newX = startXPos + (startW - newW);
          }
        }
      }

      lastX = Math.round(newX);
      lastY = Math.round(newY);
      lastW = Math.round(newW);
      lastH = Math.round(newH);

      setResizingIllustration({
        id: ill.id,
        x: lastX,
        y: lastY,
        width: lastW,
        height: lastH,
        handle,
      });
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      setResizingIllustration(null);

      const updated = TauriDocxService.getEngine().updateIllustration(ill.id, {
        width_px: lastW,
        height_px: lastH,
        position: { x: lastX, y: lastY },
      });
      setPages([...updated]);
      syncContentFromPages(updated);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleIllustrationDragStart = (e: React.MouseEvent, ill: IllustrationItem) => {
    e.stopPropagation();
    e.preventDefault();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startLeft = ill.x;
    const startTop = ill.y;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startClientX) / zoomFactor;
      const dy = (moveEvent.clientY - startClientY) / zoomFactor;
      const newX = Math.round(startLeft + dx);
      const newY = Math.round(startTop + dy);

      setPages((prevPages) =>
        prevPages.map((pg) => ({
          ...pg,
          items: pg.items.map((it) =>
            it.type === 'Illustration' && it.id === ill.id
              ? { ...it, x: newX, y: newY }
              : it
          ),
        }))
      );
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      const dx = (upEvent.clientX - startClientX) / zoomFactor;
      const dy = (upEvent.clientY - startClientY) / zoomFactor;
      const finalX = Math.round(startLeft + dx);
      const finalY = Math.round(startTop + dy);

      TauriDocxService.positionElement({ x: finalX, y: finalY }, ill.id).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleIllustrationRotateStart = (e: React.MouseEvent, ill: IllustrationItem, pageIndex: number) => {
    e.stopPropagation();
    e.preventDefault();

    const centerX = ill.x + ill.width / 2;
    const centerY = ill.y + ill.height / 2;
    let latestAngle = ill.rotation || 0;
    setRotatingState({ id: ill.id, angle: latestAngle, isSnapped: latestAngle % 90 === 0 });

    const onMouseMove = (moveEvent: MouseEvent) => {
      const canvasEl = canvasRefs.current[pageIndex];
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      const mouseCanvasX = (moveEvent.clientX - rect.left) / zoomFactor;
      const mouseCanvasY = (moveEvent.clientY - rect.top) / zoomFactor;

      const angleRad = Math.atan2(mouseCanvasY - centerY, mouseCanvasX - centerX);
      let rawAngle = Math.round((angleRad * 180) / Math.PI + 90);
      const { angle, isSnapped } = snapToMultiplesOf90(rawAngle, moveEvent.shiftKey);
      latestAngle = angle;

      setRotatingState({ id: ill.id, angle, isSnapped });

      setPages((prevPages) =>
        prevPages.map((pg) => ({
          ...pg,
          items: pg.items.map((it) =>
            it.type === 'Illustration' && it.id === ill.id
              ? { ...it, rotation: angle }
              : it
          ),
        }))
      );
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      setRotatingState(null);
      TauriDocxService.rotateElement(latestAngle, undefined, ill.id, true).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  useEffect(() => {
    if (isSecondarySplit) return;
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (imageOverlayRef.current && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        handleDeleteImage();
        return;
      }
      if (imageOverlayRef.current && e.key === 'Escape') {
        e.preventDefault();
        handleDeselectImage();
        return;
      }
      if (pageMovement === 'side-to-side') {
        const cur = useDocumentStore.getState().currentPage;
        const total = TauriDocxService.getEngine().pages.length || totalPages;
        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
          e.preventDefault();
          const nextIdx = Math.min(total - 1, cur);
          scrollToSidePage(nextIdx);
          return;
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          const prevIdx = Math.max(0, cur - 2);
          scrollToSidePage(prevIdx);
          return;
        }
      } else {
        // Arrow key & Page navigation without needing horizontal scrollbars
        const container = containerRef.current;
        if (container) {
          const step = 220;
          if (e.key === 'ArrowDown' || e.key === 'PageDown') {
            e.preventDefault();
            container.scrollBy({ top: step, behavior: 'smooth' });
            return;
          } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            container.scrollBy({ top: -step, behavior: 'smooth' });
            return;
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            container.scrollBy({ top: step * 0.75, behavior: 'smooth' });
            return;
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            container.scrollBy({ top: -step * 0.75, behavior: 'smooth' });
            return;
          }
        }
      }
      if (!activeIllustrationId) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteIllustration(activeIllustrationId);
      } else if (e.key === 'Escape') {
        handleDeselectIllustration();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [activeIllustrationId, handleDeleteIllustration, handleDeselectIllustration, handleDeleteImage, handleDeselectImage]);

  const handleImageResizeStart = (e: React.MouseEvent, handle: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!imageOverlay) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startW = imageOverlay.width;
    const startH = imageOverlay.height;
    const startLeft = imageOverlay.left;
    const startTop = imageOverlay.top;
    const lockAspect = useDocumentStore.getState().isPictureAspectRatioLocked;
    const ratio = startW / (startH || 1);

    let lastW = startW;
    let lastH = startH;
    let lastLeft = startLeft;
    let lastTop = startTop;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startX) / zoomFactor;
      const dy = (moveEvent.clientY - startY) / zoomFactor;
      let newW = startW;
      let newH = startH;
      let newLeft = startLeft;
      let newTop = startTop;

      if (handle.includes('e')) newW = Math.max(40, startW + dx);
      if (handle.includes('w')) {
        const maxDx = startW - 40;
        const clampedDx = Math.min(maxDx, dx);
        newW = startW - clampedDx;
        newLeft = startLeft + clampedDx;
      }
      if (handle.includes('s')) newH = Math.max(30, startH + dy);
      if (handle.includes('n')) {
        const maxDy = startH - 30;
        const clampedDy = Math.min(maxDy, dy);
        newH = startH - clampedDy;
        newTop = startTop + clampedDy;
      }

      if (lockAspect && handle.length === 2) {
        newH = Math.round(newW / ratio);
        if (handle.includes('n')) {
          newTop = startTop + (startH - newH);
        }
      }

      lastW = Math.round(newW);
      lastH = Math.round(newH);
      lastLeft = Math.round(newLeft);
      lastTop = Math.round(newTop);

      setImageOverlay((prev: any) =>
        prev ? { ...prev, left: lastLeft, top: lastTop, width: lastW, height: lastH } : null
      );
      useDocumentStore.getState().setPictureDimensions({ width: lastW, height: lastH });
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      const cur = imageOverlayRef.current;
      if (cur) {
        const updated = TauriDocxService.getEngine().setPictureDimensions(
          lastW,
          lastH,
          imageOverlay.id,
          { x: lastLeft, y: lastTop }
        );
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleImageDragStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!imageOverlay) return;

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startLeft = imageOverlay.left;
    const startTop = imageOverlay.top;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startClientX) / zoomFactor;
      const dy = (moveEvent.clientY - startClientY) / zoomFactor;
      const newX = Math.round(startLeft + dx);
      const newY = Math.round(startTop + dy);

      setImageOverlay((prev: any) => (prev ? { ...prev, left: newX, top: newY } : null));
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      const dx = (upEvent.clientX - startClientX) / zoomFactor;
      const dy = (upEvent.clientY - startClientY) / zoomFactor;
      const finalX = Math.round(startLeft + dx);
      const finalY = Math.round(startTop + dy);

      TauriDocxService.positionElement({ x: finalX, y: finalY }, imageOverlay.id).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleImageRotateStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!imageOverlay) return;

    const centerX = imageOverlay.left + imageOverlay.width / 2;
    const centerY = imageOverlay.top + imageOverlay.height / 2;
    let latestAngle = imageOverlay.rotation || 0;
    setRotatingState({ id: imageOverlay.id, angle: latestAngle, isSnapped: latestAngle % 90 === 0 });

    const onMouseMove = (moveEvent: MouseEvent) => {
      const canvasEl = canvasRefs.current[imageOverlay.pageIndex || 0];
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      const mouseCanvasX = (moveEvent.clientX - rect.left) / zoomFactor;
      const mouseCanvasY = (moveEvent.clientY - rect.top) / zoomFactor;

      const angleRad = Math.atan2(mouseCanvasY - centerY, mouseCanvasX - centerX);
      let rawAngle = Math.round((angleRad * 180) / Math.PI + 90);
      const { angle, isSnapped } = snapToMultiplesOf90(rawAngle, moveEvent.shiftKey);
      latestAngle = angle;

      setRotatingState({ id: imageOverlay.id, angle, isSnapped });
      setImageOverlay((prev: any) => (prev ? { ...prev, rotation: angle } : null));
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      setRotatingState(null);
      const cur = imageOverlayRef.current;
      if (cur) {
        TauriDocxService.rotateElement(latestAngle, undefined, imageOverlay.id, true).then((updated) => {
          setPages([...updated]);
          syncContentFromPages(updated);
          requestAnimationFrame(() => {
            updated.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartPosRef = useRef<any>(null);
  const selectionRafRef = useRef<number | null>(null);
  const pageRectsCacheRef = useRef<{ index: number; top: number; bottom: number; left: number; right: number }[]>([]);
  const pendingDragCaretRef = useRef<CaretRect | null>(null);
  const prevSelectedPagesRef = useRef<Set<number>>(new Set());

  // Table Column Interactive Resizing
  const [isOverColBorder, setIsOverColBorder] = useState(false);
  const [colResizeGuide, setColResizeGuide] = useState<{
    pageIdx: number;
    x: number;
    top: number;
    height: number;
  } | null>(null);

  const hoveredColBorderRef = useRef<{
    pageIdx: number;
    blockIdx: number;
    colIdx: number;
    borderX: number;
    topY: number;
    bottomY: number;
  } | null>(null);

  const colDragRef = useRef<{
    pageIdx: number;
    blockIdx: number;
    colIdx: number;
    borderX: number;
    topY: number;
    bottomY: number;
    startClientX: number;
  } | null>(null);

  // Word 365 Mini Formatting Floating Toolbar State & Handlers
  const [miniToolbarState, setMiniToolbarState] = useState<{
    isVisible: boolean;
    x: number;
    y: number;
  }>({ isVisible: false, x: 0, y: 0 });
  const miniToolbarHoveredRef = useRef(false);
  const miniToolbarShownAtRef = useRef(0);

  const hideMiniToolbar = useCallback(() => {
    miniToolbarHoveredRef.current = false;
    setMiniToolbarState((prev) => (prev.isVisible ? { isVisible: false, x: 0, y: 0 } : prev));
  }, []);

  const updateMiniToolbar = useCallback(() => {
    if (isDraggingRef.current) return;
    const engine = TauriDocxService.getEngine(splitTabId);
    const selectedText = engine.getSelectedText();
    if (!selectedText || !selectedText.trim()) {
      hideMiniToolbar();
      return;
    }

    const rects = engine.getSelectionRects();
    if (!rects || rects.length === 0) {
      hideMiniToolbar();
      return;
    }

    const firstRect = rects[0];
    const lastRect = rects[rects.length - 1];
    const canvas = canvasRefs.current[firstRect.page_index];
    if (!canvas) return;

    const canvasRect = canvas.getBoundingClientRect();
    const selScreenX = canvasRect.left + firstRect.x * zoomFactor;
    const selScreenY = canvasRect.top + firstRect.y * zoomFactor;
    const selScreenWidth = firstRect.width * zoomFactor;

    const toolbarWidth = 330;
    const toolbarHeight = 54;

    // Center horizontally over the selection start line
    let left = selScreenX + selScreenWidth / 2 - toolbarWidth / 2;
    // Clamp horizontally to window
    left = Math.max(16, Math.min(window.innerWidth - toolbarWidth - 16, left));

    // Place vertically above selection by default
    let top = selScreenY - toolbarHeight - 10;
    // If collides with ribbon or off-screen, place below selection
    if (top < 120) {
      const lastCanvas = canvasRefs.current[lastRect.page_index] || canvas;
      const lastCanvasRect = lastCanvas.getBoundingClientRect();
      top = lastCanvasRect.top + (lastRect.y + lastRect.height) * zoomFactor + 10;
    }
    top = Math.max(70, Math.min(window.innerHeight - toolbarHeight - 16, top));

    miniToolbarHoveredRef.current = false;
    miniToolbarShownAtRef.current = Date.now();
    setMiniToolbarState({
      isVisible: true,
      x: Math.round(left),
      y: Math.round(top),
    });
  }, [zoomFactor, splitTabId, hideMiniToolbar]);

  // Keep Mini Toolbar anchored during canvas scrolling or window resizing
  useEffect(() => {
    const scrollContainer = document.getElementById('docx-canvas-scroll-container');
    const handleScrollOrResize = () => {
      if (miniToolbarState.isVisible) {
        updateMiniToolbar();
      }
    };
    scrollContainer?.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      scrollContainer?.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [miniToolbarState.isVisible, updateMiniToolbar]);

  // Auto-hide Floating Quick Access Bar whenever not used and another UI tool/control is interacted with
  useEffect(() => {
    if (!miniToolbarState.isVisible) return;

    let idleTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      const el = document.querySelector('[data-testid="mini-format-toolbar"]');
      if (!miniToolbarHoveredRef.current && el?.getAttribute('data-menu-open') !== 'true') {
        hideMiniToolbar();
      }
    }, 5500);

    const clearIdle = () => {
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
    };

    const isInsideToolbar = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest('[data-testid="mini-format-toolbar"]'));

    const onPointerDownCapture = (ev: PointerEvent) => {
      if (!isInsideToolbar(ev.target)) {
        clearIdle();
        hideMiniToolbar();
      } else {
        clearIdle();
      }
    };

    const onContextMenuCapture = (ev: MouseEvent) => {
      if (!isInsideToolbar(ev.target)) {
        clearIdle();
        hideMiniToolbar();
      }
    };

    const onKeyDownCapture = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        clearIdle();
        hideMiniToolbar();
      }
    };

    const onMouseMove = (ev: MouseEvent) => {
      if (isDraggingRef.current) return;
      const toolbarEl = document.querySelector('[data-testid="mini-format-toolbar"]') as HTMLElement | null;
      if (!toolbarEl) return;
      if (toolbarEl.getAttribute('data-menu-open') === 'true') {
        clearIdle();
        return;
      }
      if (isInsideToolbar(ev.target)) {
        miniToolbarHoveredRef.current = true;
        clearIdle();
        return;
      }

      // Immediately hide when moving over other workspace functionality (ribbon, titlebar, sidebars, statusbar, dialogs)
      if (
        ev.target instanceof Element &&
        ev.target.closest('.office-ribbon, .signet-titlebar, aside, footer, nav, [role="dialog"]')
      ) {
        clearIdle();
        hideMiniToolbar();
        return;
      }

      const rect = toolbarEl.getBoundingClientRect();
      const dx = Math.max(0, rect.left - ev.clientX, ev.clientX - rect.right);
      const dy = Math.max(0, rect.top - ev.clientY, ev.clientY - rect.bottom);
      const dist = Math.max(dx, dy);

      if (miniToolbarHoveredRef.current && dist > 90) {
        clearIdle();
        hideMiniToolbar();
      } else if (!miniToolbarHoveredRef.current && Date.now() - miniToolbarShownAtRef.current > 650 && dist > 260) {
        clearIdle();
        hideMiniToolbar();
      }
    };

    const onBlur = () => {
      clearIdle();
      hideMiniToolbar();
    };

    window.addEventListener('pointerdown', onPointerDownCapture, true);
    window.addEventListener('contextmenu', onContextMenuCapture, true);
    window.addEventListener('keydown', onKeyDownCapture, true);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('blur', onBlur);
    return () => {
      clearIdle();
      window.removeEventListener('pointerdown', onPointerDownCapture, true);
      window.removeEventListener('contextmenu', onContextMenuCapture, true);
      window.removeEventListener('keydown', onKeyDownCapture, true);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('blur', onBlur);
    };
  }, [miniToolbarState.isVisible, hideMiniToolbar]);

  // Hide Floating Quick Access Bar when switching ribbon tabs or opening dialogs/panels/views
  useEffect(() => {
    if (miniToolbarState.isVisible) {
      hideMiniToolbar();
    }
    // Intentionally trigger only when other workspace functionality opens/switches (not on miniToolbarState change)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeTab,
    isBackstageOpen,
    isFindReplaceOpen,
    isFontDialogOpen,
    isParagraphDialogOpen,
    isStylesPaneOpen,
    isCommentModalOpen,
    isCommentsVisible,
    isCopilotOpen,
    isNavigationPaneVisible,
    isRightSidebarOpen,
    isPluginManagerOpen,
    activeIllustrationId,
    isDrawingActive,
    viewMode,
    isReadMode,
    contextMenu.isOpen,
    spellPopover.isOpen,
    hideMiniToolbar,
  ]);

  const handleMiniToolbarExecute = useCallback(
    async (command: string, value?: string) => {
      try {
        const res = await TauriDocxService.applyFormat(command, value || '');
        setPages([...res.pages]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncFormatting(res.formatting);
        syncContentFromPages(res.pages);
        useDocumentStore.getState().refreshHistory();
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
          setTimeout(updateMiniToolbar, 10);
        });
      } catch (err) {
        console.warn('MiniToolbar executeCommand failed:', err);
      }
    },
    [syncFormatting, syncContentFromPages, renderPageCanvas, updateMiniToolbar]
  );

  const handleMiniToolbarInsertComment = useCallback(
    (commentText?: string) => {
      if (commentText?.trim()) {
        const author = useDocumentStore.getState().metadata.author || 'Reviewer';
        const updated = TauriDocxService.insertComment(commentText.trim(), author);
        setPages([...updated]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncContentFromPages(updated);
        if (!isSecondarySplit) {
          useDocumentStore.getState().syncCommentsFromEngine(splitTabId);
        }
        setIsCaretVisible(true);
        for (const p of updated) {
          if (p.comments && p.comments.length > 0) {
            const latest = p.comments[p.comments.length - 1];
            setOpenCommentId(latest.id);
            setActiveCommentId(latest.id);
            break;
          }
        }
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
        setMiniToolbarState({ isVisible: false, x: 0, y: 0 });
      } else {
        // Open native CommentModal dialog with buttons
        setMiniToolbarState({ isVisible: false, x: 0, y: 0 });
        useDocumentStore.getState().setCommentModalOpen(true);
      }
    },
    [syncContentFromPages, renderPageCanvas]
  );

  const handleMiniToolbarCopyFormatting = useCallback(() => {
    const fmt = TauriDocxService.getEngine().getActiveFormatting();
    copiedFormattingRef.current = fmt;
    useDocumentStore.getState().setFormatPainter(true, fmt as any);
  }, []);

  const handleMiniToolbarApplyStyle = useCallback(
    async (styleName: string) => {
      try {
        const res = await TauriDocxService.applyFormat('style', styleName);
        setPages([...res.pages]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncFormatting(res.formatting);
        syncContentFromPages(res.pages);
        useDocumentStore.getState().refreshHistory();
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
          setTimeout(updateMiniToolbar, 10);
        });
      } catch (err) {
        console.warn('MiniToolbar applyStyle failed:', err);
      }
    },
    [syncFormatting, syncContentFromPages, renderPageCanvas, updateMiniToolbar]
  );

  const handleMiniToolbarMergeCells = useCallback(() => {
    const updated = TauriDocxService.mergeSelectedCells();
    setPages([...updated]);
    setCaret(TauriDocxService.getEngine().getCaretRect());
    syncTableState();
    syncContentFromPages(updated);
    setMiniToolbarState({ isVisible: false, x: 0, y: 0 });
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvas(p, c);
      });
    });
    useDocumentStore.getState().refreshHistory();
  }, [syncTableState, syncContentFromPages, renderPageCanvas]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    if (pendingShapeToDraw) {
      e.preventDefault();
      e.stopPropagation();
      const pageEl = pageSheetRefs.current[pageIdx];
      if (pageEl) {
        const rect = pageEl.getBoundingClientRect();
        const startX = (e.clientX - rect.left) / zoomFactor;
        const startY = (e.clientY - rect.top) / zoomFactor;
        setDrawingShapePreview({
          pageIndex: pageIdx,
          shapeId: pendingShapeToDraw,
          startX,
          startY,
          currentX: startX,
          currentY: startY,
        });
      }
      return;
    }

    if (isAiLoading) {
      e.preventDefault();
      return;
    }
    if (contextMenu.isOpen) {
      setContextMenu((p) => ({ ...p, isOpen: false }));
    }
    if (e.button !== 0) return;
    e.preventDefault();

    if (activeRevisionFocus) {
      setActiveRevisionFocus(null);
      useDocumentStore.getState().setActiveRevisionId(null);
      try {
        TauriDocxService.clearSearchHighlights();
      } catch {}
    }

    if (hoveredColBorderRef.current) {
      const border = hoveredColBorderRef.current;
      colDragRef.current = {
        ...border,
        startClientX: e.clientX,
      };
      setColResizeGuide({
        pageIdx: border.pageIdx,
        x: border.borderX,
        top: border.topY,
        height: border.bottomY - border.topY,
      });
      return;
    }

    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    pendingDragCaretRef.current = null;
    prevSelectedPagesRef.current = new Set();
    pageRectsCacheRef.current = pages.map((_, i) => {
      const c = canvasRefs.current[i];
      if (!c) return { index: i, top: 0, bottom: 0, left: 0, right: 0 };
      const r = c.getBoundingClientRect();
      return { index: i, top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    });
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    // Check if an image item was clicked
    const clickedImage = pages[pageIdx]?.items.find(
      (it): it is ({ type: 'Image' } & ImageItem) =>
        it.type === 'Image' &&
        clickX >= it.x &&
        clickX <= it.x + it.width &&
        clickY >= it.y &&
        clickY <= it.y + it.height
    );
    if (clickedImage) {
      const prevOverlayPageIdx = imageOverlay?.pageIndex;
      setImageOverlay({
        id: clickedImage.id,
        pageIndex: pageIdx,
        top: clickedImage.y,
        left: clickedImage.x,
        width: clickedImage.width,
        height: clickedImage.height,
        src: clickedImage.src,
        styleId: clickedImage.styleId,
        borderColor: clickedImage.borderColor,
        borderWidth: clickedImage.borderWidth,
        borderStyle: clickedImage.borderStyle,
        effectId: clickedImage.effectId,
        brightness: clickedImage.brightness,
        contrast: clickedImage.contrast,
        colorPreset: clickedImage.colorPreset,
        artisticEffect: clickedImage.artisticEffect,
        crop: clickedImage.crop,
        rotation: clickedImage.rotation,
        flipH: clickedImage.flipH,
        flipV: clickedImage.flipV,
        opacity: clickedImage.opacity,
      });
      useDocumentStore.getState().setIsPictureActive(true);
      useDocumentStore.getState().setActiveTab('picture_format');
      useDocumentStore.getState().setActivePictureSrc(clickedImage.src);
      useDocumentStore.getState().setPictureDimensions({ width: clickedImage.width, height: clickedImage.height });
      requestAnimationFrame(() => {
        const c = canvasRefs.current[pageIdx];
        if (c && pages[pageIdx]) renderPageCanvas(pages[pageIdx], c);
        if (prevOverlayPageIdx !== undefined && prevOverlayPageIdx !== pageIdx) {
          const prevC = canvasRefs.current[prevOverlayPageIdx];
          if (prevC && pages[prevOverlayPageIdx]) renderPageCanvas(pages[prevOverlayPageIdx], prevC);
        }
      });
    } else if (imageOverlay) {
      const prevPageIdx = imageOverlay.pageIndex ?? 0;
      setImageOverlay(null);
      useDocumentStore.getState().setIsPictureActive(false);
      useDocumentStore.getState().setActivePictureSrc(null);
      const curTab = useDocumentStore.getState().activeTab;
      if (curTab === 'picture_format') {
        setActiveTab('home');
      }
      requestAnimationFrame(() => {
        const c = canvasRefs.current[prevPageIdx];
        if (c && pages[prevPageIdx]) renderPageCanvas(pages[prevPageIdx], c);
      });
    }

    const hit = TauriDocxService.getEngine().hitTest(pageIdx, clickX, clickY);

    // Clicking on commented text opens the floating comment note
    const clickedCommentText = pages[pageIdx]?.items.find(
      (it): it is ({ type: 'Text' } & TextItem) =>
        it.type === 'Text' &&
        Boolean(it.comment_id) &&
        clickX >= it.x - 4 &&
        clickX <= it.x + it.width_px + 4 &&
        clickY >= it.y - it.font_size_px * 0.95 &&
        clickY <= it.y + it.font_size_px * 0.35
    );
    if (clickedCommentText?.comment_id) {
      setOpenCommentId(clickedCommentText.comment_id);
      setActiveCommentId(clickedCommentText.comment_id);
    }

    // Ctrl+Click on Link to follow
    if (e.ctrlKey || e.metaKey) {
      const clickedLink = pages[pageIdx]?.items.find(
        (it): it is ({ type: 'Text' } & TextItem) =>
          it.type === 'Text' &&
          Boolean(it.link_url) &&
          clickX >= it.x - 6 &&
          clickX <= it.x + it.width_px + 6 &&
          clickY >= it.y - it.font_size_px * 0.95 &&
          clickY <= it.y + it.font_size_px * 0.35
      );
      if (clickedLink?.link_url) {
        isDraggingRef.current = false;
        const linkUrl = clickedLink.link_url;
        if (linkUrl.startsWith('#')) {
          const targetBm = linkUrl.substring(1);
          const newCaret = TauriDocxService.goToBookmark(targetBm);
          setCaret(newCaret);
          setIsCaretVisible(true);
          setCurrentPage(newCaret.page_index + 1);
          scrollToCaretRect(newCaret);
        } else {
          window.open(linkUrl, '_blank', 'noopener,noreferrer');
        }
        return;
      }
    }

    if (e.detail === 2) {
      isDraggingRef.current = false;
      hasDraggedRef.current = true;

      // Double-click: Check if clicked a bookmark tag or a hyperlink to edit!
      const clickedTextItem = pages[pageIdx]?.items.find(
        (it): it is ({ type: 'Text' } & TextItem) =>
          it.type === 'Text' &&
          (Boolean(it.bookmark_name) || Boolean(it.link_url)) &&
          clickX >= it.x - 8 &&
          clickX <= it.x + it.width_px + 8 &&
          clickY >= it.y - it.font_size_px * 0.95 &&
          clickY <= it.y + it.font_size_px * 0.35
      );

      if (clickedTextItem?.bookmark_name) {
        useDocumentStore.getState().setBookmarksModalOpen(true, clickedTextItem.bookmark_name);
        return;
      }

      if (clickedTextItem?.link_url) {
        const fullLinkText = pages[pageIdx]?.items
          .filter(
            (it): it is ({ type: 'Text' } & TextItem) =>
              it.type === 'Text' &&
              it.link_url === clickedTextItem.link_url &&
              it.block_idx === clickedTextItem.block_idx
          )
          .map((it) => it.text)
          .join('') || clickedTextItem.text;

        useDocumentStore.getState().setLinkModalOpen(true, clickedTextItem.link_url, fullLinkText);
        return;
      }

      // Double-click: Select word at caret
      TauriDocxService.getEngine(splitTabId).selectWordAtCaret();
      setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
      syncTableState();
      setIsCaretVisible(true);
      notifySelectionChange();
      pages.forEach((page, idx) => {
        const canvas = canvasRefs.current[idx];
        if (canvas) renderPageCanvas(page, canvas);
      });
      updateMiniToolbar();
      return;
    }

    if (e.detail >= 3) {
      // Triple-click: Select entire paragraph / cell
      isDraggingRef.current = false;
      hasDraggedRef.current = true;
      TauriDocxService.getEngine(splitTabId).selectCurrentBlock();
      setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
      syncTableState();
      setIsCaretVisible(true);
      notifySelectionChange();
      pages.forEach((page, idx) => {
        const canvas = canvasRefs.current[idx];
        if (canvas) renderPageCanvas(page, canvas);
      });
      updateMiniToolbar();
      return;
    }

    dragStartPosRef.current = { ...TauriDocxService.getEngine().caret };
    TauriDocxService.getEngine().clearSelection();
    setMiniToolbarState((prev) => (prev.isVisible ? { isVisible: false, x: 0, y: 0 } : prev));

    setCaret(hit);
    syncTableState();
    const enginePages = TauriDocxService.getEngine().pages;
    setPages([...enginePages]);
    setCurrentPage(pageIdx + 1);
    setIsCaretVisible(true);
    notifySelectionChange();
    inputRef.current?.focus();

    requestAnimationFrame(() => {
      enginePages.forEach((page, idx) => {
        const canvas = canvasRefs.current[idx];
        if (canvas) renderPageCanvas(page, canvas);
      });
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    // If dragging to select or resizing column, let the window listener handle it with RAF throttling
    if (isDraggingRef.current || colDragRef.current) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    // Hover mode: Check if mouse is near any table column right boundary
    const curPage = pages[pageIdx];
    let foundBorder: typeof hoveredColBorderRef.current = null;
    if (curPage) {
      const tableCells = curPage.items.filter(
        (it): it is ({ type: 'Rect' } & any) =>
          it.type === 'Rect' && Boolean(it.table_cell) && it.block_idx !== undefined
      );

      for (const cell of tableCells) {
        if (clickY >= cell.y && clickY <= cell.y + cell.height) {
          const borderRightX = cell.x + cell.width;
          if (Math.abs(clickX - borderRightX) <= 6) {
            const blockCells = tableCells.filter((c) => c.block_idx === cell.block_idx);
            const topY = Math.min(...blockCells.map((c) => c.y));
            const bottomY = Math.max(...blockCells.map((c) => c.y + c.height));
            foundBorder = {
              pageIdx,
              blockIdx: cell.block_idx,
              colIdx: cell.table_cell.col_idx,
              borderX: borderRightX,
              topY,
              bottomY,
            };
            break;
          }
        }
      }
    }
    hoveredColBorderRef.current = foundBorder;
    setIsOverColBorder(Boolean(foundBorder));
  };

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (colDragRef.current) {
        const deltaPx = (e.clientX - colDragRef.current.startClientX) / zoomFactor;
        const newX = colDragRef.current.borderX + deltaPx;
        setColResizeGuide({
          pageIdx: colDragRef.current.pageIdx,
          x: newX,
          top: colDragRef.current.topY,
          height: colDragRef.current.bottomY - colDragRef.current.topY,
        });
        return;
      }

      if (!isDraggingRef.current || !dragStartPosRef.current) return;
      hasDraggedRef.current = true;

      let targetPageIdx = caret.page_index;
      let clickX = 0;
      let clickY = 0;
      let foundPage = false;

      const pRects = pageRectsCacheRef.current;
      if (pRects && pRects.length > 0) {
        for (let i = 0; i < pRects.length; i++) {
          const pr = pRects[i];
          if (e.clientY >= pr.top && e.clientY <= pr.bottom + 20) {
            targetPageIdx = i;
            clickX = (e.clientX - pr.left) / zoomFactor;
            clickY = (e.clientY - pr.top) / zoomFactor;
            foundPage = true;
            break;
          }
        }
        if (!foundPage) {
          if (e.clientY < pRects[0].top) {
            targetPageIdx = 0;
            clickX = (e.clientX - pRects[0].left) / zoomFactor;
            clickY = 0;
            foundPage = true;
          } else {
            const lastIdx = pRects.length - 1;
            targetPageIdx = lastIdx;
            clickX = (e.clientX - pRects[lastIdx].left) / zoomFactor;
            clickY = (pRects[lastIdx].bottom - pRects[lastIdx].top) / zoomFactor;
            foundPage = true;
          }
        }
      }

      if (!foundPage && pages.length > 0) {
        const canvas = canvasRefs.current[targetPageIdx] || canvasRefs.current[0];
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          clickX = (e.clientX - rect.left) / zoomFactor;
          clickY = (e.clientY - rect.top) / zoomFactor;
        }
      }

      const engine = TauriDocxService.getEngine(splitTabId);
      const hit = engine.hitTest(targetPageIdx, clickX, clickY);
      const currentPos = { ...engine.caret };

      engine.setSelection(dragStartPosRef.current, currentPos);
      pendingDragCaretRef.current = hit;

      if (selectionRafRef.current === null) {
        selectionRafRef.current = requestAnimationFrame(() => {
          selectionRafRef.current = null;

          // Only repaint pages that contain or previously contained selection highlights
          const currentPages = new Set<number>();
          const selRects = engine.getSelectionRects();
          for (let s = 0; s < selRects.length; s++) {
            currentPages.add(selRects[s].page_index);
          }
          currentPages.add(targetPageIdx);
          if (dragStartPosRef.current) {
            const startPage = engine.getPageOfBlock(dragStartPosRef.current.block_idx) - 1;
            if (startPage >= 0) currentPages.add(startPage);
          }

          const toRedraw = new Set([...prevSelectedPagesRef.current, ...currentPages]);
          toRedraw.forEach((idx) => {
            const page = pages[idx];
            const canvas = canvasRefs.current[idx];
            if (page && canvas) renderPageCanvas(page, canvas);
          });
          prevSelectedPagesRef.current = currentPages;
        });
      }
    };

    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (colDragRef.current) {
        const dragInfo = colDragRef.current;
        colDragRef.current = null;
        setColResizeGuide(null);
        setIsOverColBorder(false);
        const deltaPx = (e.clientX - dragInfo.startClientX) / zoomFactor;
        if (Math.abs(deltaPx) >= 2) {
          const updated = TauriDocxService.resizeTableColumn(dragInfo.colIdx, deltaPx, dragInfo.blockIdx);
          setPages([...updated]);
          setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
          syncTableState();
          syncContentFromPages(updated);
          requestAnimationFrame(() => {
            updated.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          useDocumentStore.getState().refreshHistory();
        }
        return;
      }

      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        if (selectionRafRef.current !== null) {
          cancelAnimationFrame(selectionRafRef.current);
          selectionRafRef.current = null;
        }
        if (pendingDragCaretRef.current) {
          setCaret(pendingDragCaretRef.current);
          pendingDragCaretRef.current = null;
        }

        const engine = TauriDocxService.getEngine(splitTabId);
        const selRects = engine.getSelectionRects();
        const currentPages = new Set<number>();
        for (let s = 0; s < selRects.length; s++) {
          currentPages.add(selRects[s].page_index);
        }
        const toRedraw = new Set([...prevSelectedPagesRef.current, ...currentPages]);
        if (toRedraw.size === 0) {
          pages.forEach((page, idx) => {
            const canvas = canvasRefs.current[idx];
            if (canvas) renderPageCanvas(page, canvas);
          });
        } else {
          toRedraw.forEach((idx) => {
            const page = pages[idx];
            const canvas = canvasRefs.current[idx];
            if (page && canvas) renderPageCanvas(page, canvas);
          });
        }
        prevSelectedPagesRef.current = new Set();
        pageRectsCacheRef.current = [];

        notifySelectionChange();
        syncTableState();
        updateMiniToolbar();
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      if (selectionRafRef.current !== null) {
        cancelAnimationFrame(selectionRafRef.current);
        selectionRafRef.current = null;
      }
    };
  }, [pages, zoomFactor, caret.page_index, renderPageCanvas, updateMiniToolbar, splitTabId, syncTableState, notifySelectionChange]);

  // Click to place caret or open spelling suggestions
  const handlePageDoubleClick = (e: React.MouseEvent<HTMLDivElement>, pageIndex: number) => {
    if (isAiLoading) {
      e.preventDefault();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    const page = pages.find((p) => p.page_index === pageIndex);
    if (!page) return;

    const clickedItem = page.items.find((item) => {
      if (item.type !== 'Text') return false;
      const itemTop = item.y - item.font_size_px * 0.88;
      const itemBottom = item.y + item.font_size_px * 0.3;
      const itemLeft = item.x - 6;
      const itemRight = item.x + (item.width_px || 40) + 6;
      return clickX >= itemLeft && clickX <= itemRight && clickY >= itemTop && clickY <= itemBottom;
    });

    if (clickedItem && clickedItem.type === 'Text') {
      if (clickedItem.bookmark_name) {
        if (onOpenBookmarkModal) {
          onOpenBookmarkModal(clickedItem.bookmark_name);
        } else {
          useDocumentStore.getState().setBookmarksModalOpen(true, clickedItem.bookmark_name);
        }
        return;
      }
      if (clickedItem.link_url) {
        if (onOpenLinkModal) {
          onOpenLinkModal(clickedItem.link_url);
        } else {
          const fullLinkText = page.items
            .filter(
              (it): it is ({ type: 'Text' } & TextItem) =>
                it.type === 'Text' &&
                it.link_url === clickedItem.link_url &&
                it.block_idx === clickedItem.block_idx
            )
            .map((it) => it.text)
            .join('') || clickedItem.text;
          useDocumentStore.getState().setLinkModalOpen(true, clickedItem.link_url, fullLinkText);
        }
        return;
      }
    }
  };

  const handlePageClick = async (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    if (isAiLoading) {
      e.preventDefault();
      return;
    }
    if (contextMenu.isOpen) {
      setContextMenu((p) => ({ ...p, isOpen: false }));
    }
    handleDeselectIllustration();
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    // Check if clicked directly on a misspelled word
    const pageBoxes = misspelledBoxesRef.current.get(pageIdx) || [];
    const clickedBox = pageBoxes.find(
      (b) => clickX >= b.x && clickX <= b.x + b.width && clickY >= b.y && clickY <= b.y + b.height
    );

    if (clickedBox && isSpellCheckEnabled) {
      const suggestions = getSuggestions(clickedBox.word);
      setSpellPopover({
        isOpen: true,
        word: clickedBox.word,
        suggestions: suggestions.slice(0, 5),
        x: e.clientX,
        y: e.clientY,
      });
    } else {
      setSpellPopover((p) => ({ ...p, isOpen: false }));
    }

    try {
      TauriDocxService.getEngine().clearSelection();
      const newCaret = await TauriDocxService.hitTest(pageIdx, clickX, clickY);
      setCaret(newCaret);
      syncTableState();
      const enginePages = TauriDocxService.getEngine().pages;
      setPages([...enginePages]);
      setCurrentPage(pageIdx + 1);
      setIsCaretVisible(true);

      const fmt = await TauriDocxService.getFormatting();
      syncFormatting(fmt);

      inputRef.current?.focus();

      requestAnimationFrame(() => {
        enginePages.forEach((page, idx) => {
          const canvas = canvasRefs.current[idx];
          if (canvas) renderPageCanvas(page, canvas);
        });
      });
    } catch (err) {
      console.warn('Hit test failed:', err);
    }
  };

  // Context Menu Action Handlers (Authentic Microsoft Word Parity)
  const handleContextMenuCut = useCallback(() => {
    const selText = TauriDocxService.getEngine(splitTabId).getSelectedText();
    if (selText) {
      navigator.clipboard.writeText(selText).catch(() => {});
      const res = TauriDocxService.getEngine(splitTabId).deleteSelection();
      setCaret(res.caret);
      syncTableState();
      setPages(res.pages);
      syncContentFromPages(res.pages);
      notifySelectionChange();
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    }
  }, [splitTabId, syncTableState, syncContentFromPages, notifySelectionChange, renderPageCanvas]);

  const handleContextMenuCopy = useCallback(() => {
    const selText = TauriDocxService.getEngine(splitTabId).getSelectedText();
    if (selText) {
      navigator.clipboard.writeText(selText).catch(() => {});
    }
  }, [splitTabId]);

  const handleContextMenuPaste = useCallback(async (mode?: 'source' | 'merge' | 'text') => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        const res = await TauriDocxService.insertText(text, splitTabId);
        setCaret(res.caret);
        syncTableState();
        setPages(res.pages);
        syncContentFromPages(res.pages);
        notifySelectionChange();
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
      }
    } catch (err) {
      console.warn('Context menu paste failed:', err);
    }
  }, [splitTabId, syncTableState, syncContentFromPages, notifySelectionChange, renderPageCanvas]);

  const handleContextMenuSelectAll = useCallback(() => {
    TauriDocxService.getEngine(splitTabId).selectAll();
    setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
    notifySelectionChange();
    pages.forEach((p, idx) => {
      const c = canvasRefs.current[idx];
      if (c) renderPageCanvas(p, c);
    });
  }, [splitTabId, notifySelectionChange, pages, renderPageCanvas]);

  const handleContextMenuFormatPicture = useCallback(() => {
    useDocumentStore.getState().setIsPictureActive(true);
    useDocumentStore.getState().setActiveTab('picture_format');
    if (imageOverlay?.src) {
      useDocumentStore.getState().setActivePictureSrc(imageOverlay.src);
      useDocumentStore.getState().setPictureDimensions({ width: imageOverlay.width, height: imageOverlay.height });
    }
  }, [imageOverlay]);

  const handleContextMenuSaveAsPicture = useCallback(() => {
    if (!imageOverlay?.src) return;
    const link = document.createElement('a');
    link.href = imageOverlay.src;
    link.download = `picture-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [imageOverlay]);

  const handleContextMenuChangePicture = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (ev: Event) => {
      const file = (ev.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (re) => {
          const dataUrl = re.target?.result as string;
          if (dataUrl) {
            const updated = await TauriDocxService.changePicture(dataUrl, imageOverlay?.id);
            setPages([...updated]);
            syncContentFromPages(updated);
            setImageOverlay((prev: any) => (prev ? { ...prev, src: dataUrl } : null));
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          }
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  }, [imageOverlay, syncContentFromPages, renderPageCanvas]);

  // Right-click context menu (Authentic Microsoft Word Parity across Image, Table, Spell, Text, Canvas)
  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    e.preventDefault();
    e.stopPropagation();

    // Close any previous popovers or mini-toolbars
    setSpellPopover((p) => ({ ...p, isOpen: false }));
    setMiniToolbarState((prev) => (prev.isVisible ? { isVisible: false, x: 0, y: 0 } : prev));

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    // 1. Check if clicked directly on an Image
    const clickedImage = pages[pageIdx]?.items.find(
      (it): it is ({ type: 'Image' } & ImageItem) =>
        it.type === 'Image' &&
        clickX >= it.x &&
        clickX <= it.x + it.width &&
        clickY >= it.y &&
        clickY <= it.y + it.height
    );

    if (clickedImage) {
      const prevOverlayPageIdx = imageOverlay?.pageIndex;
      setImageOverlay({
        id: clickedImage.id,
        pageIndex: pageIdx,
        top: clickedImage.y,
        left: clickedImage.x,
        width: clickedImage.width,
        height: clickedImage.height,
        src: clickedImage.src,
        styleId: clickedImage.styleId,
        borderColor: clickedImage.borderColor,
        borderWidth: clickedImage.borderWidth,
        borderStyle: clickedImage.borderStyle,
        effectId: clickedImage.effectId,
        brightness: clickedImage.brightness,
        contrast: clickedImage.contrast,
        colorPreset: clickedImage.colorPreset,
        artisticEffect: clickedImage.artisticEffect,
        crop: clickedImage.crop,
        rotation: clickedImage.rotation,
        flipH: clickedImage.flipH,
        flipV: clickedImage.flipV,
        opacity: clickedImage.opacity,
      });
      useDocumentStore.getState().setIsPictureActive(true);
      useDocumentStore.getState().setActiveTab('picture_format');
      useDocumentStore.getState().setActivePictureSrc(clickedImage.src);
      useDocumentStore.getState().setPictureDimensions({ width: clickedImage.width, height: clickedImage.height });
      requestAnimationFrame(() => {
        const c = canvasRefs.current[pageIdx];
        if (c && pages[pageIdx]) renderPageCanvas(pages[pageIdx], c);
        if (prevOverlayPageIdx !== undefined && prevOverlayPageIdx !== pageIdx) {
          const prevC = canvasRefs.current[prevOverlayPageIdx];
          if (prevC && pages[prevOverlayPageIdx]) renderPageCanvas(pages[prevOverlayPageIdx], prevC);
        }
      });

      setContextMenu({
        isOpen: true,
        x: e.clientX,
        y: e.clientY,
        target: 'image',
        pageIndex: pageIdx,
      });
      return;
    }

    // If an image overlay is currently active and clicked within its boundaries
    if (
      imageOverlay &&
      imageOverlay.pageIndex === pageIdx &&
      clickX >= imageOverlay.left &&
      clickX <= imageOverlay.left + imageOverlay.width &&
      clickY >= imageOverlay.top &&
      clickY <= imageOverlay.top + imageOverlay.height
    ) {
      setContextMenu({
        isOpen: true,
        x: e.clientX,
        y: e.clientY,
        target: 'image',
        pageIndex: pageIdx,
      });
      return;
    }

    // 2. Check if clicked directly on a misspelled word
    const pageBoxes = misspelledBoxesRef.current.get(pageIdx) || [];
    const clickedBox = pageBoxes.find(
      (b) => clickX >= b.x && clickX <= b.x + b.width && clickY >= b.y && clickY <= b.y + b.height
    );

    if (clickedBox && isSpellCheckEnabled) {
      const suggestions = getSuggestions(clickedBox.word);
      setContextMenu({
        isOpen: true,
        x: e.clientX,
        y: e.clientY,
        target: 'spell',
        pageIndex: pageIdx,
        misspelledWord: clickedBox.word,
        misspelledSuggestions: suggestions.slice(0, 5),
      });
      return;
    }

    // 3. Hit-test text / table canvas synchronously in memory
    const engine = TauriDocxService.getEngine(splitTabId);
    const currentSelectedText = engine.getSelectedText();

    // If there is no active text selection, position caret at the clicked point synchronously
    if (!currentSelectedText || !currentSelectedText.trim()) {
      try {
        const hit = engine.hitTest(pageIdx, clickX, clickY);
        setCaret(hit);
        setCurrentPage(pageIdx + 1);
        setIsCaretVisible(true);
        syncTableState();
        const fmt = engine.getActiveFormatting();
        syncFormatting(fmt);
        requestAnimationFrame(() => {
          const c = canvasRefs.current[pageIdx];
          if (c && pages[pageIdx]) renderPageCanvas(pages[pageIdx], c);
        });
      } catch (err) {
        console.warn('Hit test failed on contextmenu:', err);
      }
    }

    // Check if caret is inside a table
    const isInTable = engine.isCaretInTable();
    if (isInTable) {
      setContextMenu({
        isOpen: true,
        x: e.clientX,
        y: e.clientY,
        target: 'table',
        pageIndex: pageIdx,
        selectedText: currentSelectedText || undefined,
      });
      return;
    }

    // Check if we have selected text or a word at caret
    const activeWordInfo = TauriDocxService.getWordAtCaret(splitTabId);
    if (currentSelectedText && currentSelectedText.trim()) {
      setContextMenu({
        isOpen: true,
        x: e.clientX,
        y: e.clientY,
        target: 'text',
        pageIndex: pageIdx,
        selectedText: currentSelectedText,
        wordAtCaret: activeWordInfo?.word,
      });
      return;
    }

    if (activeWordInfo && activeWordInfo.word && activeWordInfo.word.trim()) {
      setContextMenu({
        isOpen: true,
        x: e.clientX,
        y: e.clientY,
        target: 'text',
        pageIndex: pageIdx,
        wordAtCaret: activeWordInfo.word,
      });
      return;
    }

    // 4. Default to Canvas context menu
    setContextMenu({
      isOpen: true,
      x: e.clientX,
      y: e.clientY,
      target: 'canvas',
      pageIndex: pageIdx,
    });
  };

  // Execute any bound keyboard shortcut command against the active document engine or workspace store
  const executeEditorShortcutCommand = useCallback(
    async (commandId: string): Promise<boolean> => {
      const engine = TauriDocxService.getEngine(splitTabId);
      const repaintAll = (updatedPages: PageDisplayList[]) => {
        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      };

      const applySimpleFormat = async (cmd: string, val = '') => {
        const res = await TauriDocxService.applyFormat(cmd, val);
        setPages([...res.pages]);
        setCaret(engine.getCaretRect());
        syncFormatting(res.formatting);
        syncContentFromPages(res.pages, true);
        useDocumentStore.getState().setHasUnsavedChanges(true);
        useDocumentStore.getState().refreshHistory();
        repaintAll(res.pages);
      };

      if (commandId === 'undo' || commandId === 'redo') {
        const res = await (commandId === 'redo'
          ? useDocumentStore.getState().redo()
          : useDocumentStore.getState().undo());
        if (res && res.pages) {
          setCaret(res.caret);
          setPages([...res.pages]);
          syncContentFromPages(res.pages, true);
          syncTableState();
          TauriDocxService.getFormatting().then(syncFormatting);
          repaintAll(res.pages);
        }
        return true;
      }

      if (commandId === 'saveDocument') {
        await useDocumentStore.getState().saveDocument();
        return true;
      }

      const FORMAT_COMMAND_MAP: Record<string, [string, string?]> = {
        bold: ['bold'],
        italic: ['italic'],
        underline: ['underline'],
        strikethrough: ['strikethrough'],
        subscript: ['subscript'],
        superscript: ['superscript'],
        increaseFontSize: ['increaseFontSize'],
        decreaseFontSize: ['decreaseFontSize'],
        clearFormatting: ['clearFormatting'],
        uppercase: ['changeCase', 'uppercase'],
        changeCase: ['changeCase', 'toggle'],
        highlightText: ['hiliteColor', '#FEF08A'],
        alignLeft: ['justifyLeft'],
        alignCenter: ['justifyCenter'],
        alignRight: ['justifyRight'],
        alignJustify: ['justifyFull'],
        bulletList: ['insertUnorderedList'],
        numberedList: ['insertOrderedList'],
        increaseIndent: ['indent'],
        decreaseIndent: ['outdent'],
        lineSpacing1: ['lineSpacing', '1'],
        lineSpacing15: ['lineSpacing', '1.5'],
        lineSpacing2: ['lineSpacing', '2'],
        insertCodeBlock: ['toggleCodeBlock'],
      };

      if (commandId in FORMAT_COMMAND_MAP) {
        const [fmtCmd, fmtVal] = FORMAT_COMMAND_MAP[commandId];
        await applySimpleFormat(fmtCmd, fmtVal || '');
        return true;
      }

      if (commandId === 'doubleUnderline') {
        const updated = await TauriDocxService.setUnderlineStyle('double');
        setPages([...updated]);
        syncContentFromPages(updated, true);
        useDocumentStore.getState().setHasUnsavedChanges(true);
        useDocumentStore.getState().refreshHistory();
        repaintAll(updated);
        return true;
      }

      const STYLE_MAP: Record<string, string> = {
        styleNormal: 'Normal',
        styleHeading1: 'Heading 1',
        styleHeading2: 'Heading 2',
        styleHeading3: 'Heading 3',
      };
      if (commandId in STYLE_MAP) {
        const res = await TauriDocxService.applyStyle(STYLE_MAP[commandId]);
        setPages([...res.pages]);
        syncFormatting(res.formatting);
        syncContentFromPages(res.pages, true);
        useDocumentStore.getState().setHasUnsavedChanges(true);
        useDocumentStore.getState().refreshHistory();
        repaintAll(res.pages);
        return true;
      }

      if (commandId === 'copyFormatting') {
        const fmt = engine.getActiveFormatting();
        copiedFormattingRef.current = fmt;
        useDocumentStore.getState().setFormatPainter(true, fmt as any);
        return true;
      }

      if (commandId === 'selectAll') {
        engine.selectAll();
        notifySelectionChange();
        pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
        updateMiniToolbar();
        return true;
      }

      if (commandId === 'copy') {
        const selText = engine.getSelectedText();
        if (selText) {
          navigator.clipboard.writeText(selText).catch(() => {});
        }
        return true;
      }

      if (commandId === 'cut') {
        const selText = engine.getSelectedText();
        if (selText) {
          navigator.clipboard.writeText(selText).catch(() => {});
          const state = useDocumentStore.getState();
          if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
            const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
            reviewService.trackDeleteSelection(selText, peek?.fullWord, {
              x: caret.x,
              y: caret.y,
              height: caret.height,
              pageIndex: caret.page_index,
              blockIdx: engine.caret.block_idx,
              runIdx: engine.caret.run_idx,
              charOffset: engine.caret.char_offset,
              beforeWord: peek?.fullWord,
            });
            useDocumentStore.setState({
              trackedRevisions: reviewService.getRevisions(),
              activeRevisionId: reviewService.getActiveRevisionId(),
            });
          }
          const res = engine.deleteSelection();
          setCaret(res.caret);
          syncTableState();
          setPages(res.pages);
          syncContentFromPages(res.pages, true);
          useDocumentStore.getState().setHasUnsavedChanges(true);
          useDocumentStore.getState().refreshHistory();
          repaintAll(res.pages);
        }
        return true;
      }

      if (commandId === 'paste' || commandId === 'pastePlainText') {
        try {
          const clipText = await navigator.clipboard.readText();
          if (clipText) {
            const state = useDocumentStore.getState();
            if (state.isTrackChangesActive && !state.isTrackChangesPaused && engine.selection) {
              const selText = engine.getSelectedText();
              if (selText) {
                const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
                reviewService.trackDeleteSelection(selText, peek?.fullWord, {
                  x: caret.x,
                  y: caret.y,
                  height: caret.height,
                  pageIndex: caret.page_index,
                  blockIdx: engine.caret.block_idx,
                  runIdx: engine.caret.run_idx,
                  charOffset: engine.caret.char_offset,
                  beforeWord: peek?.fullWord,
                });
              }
            }
            const res = await TauriDocxService.insertText(clipText, splitTabId);
            setCaret(res.caret);
            syncTableState();
            setPages(res.pages);
            syncContentFromPages(res.pages, true);
            useDocumentStore.getState().setHasUnsavedChanges(true);
            useDocumentStore.getState().refreshHistory();

            if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
              reviewService.trackTypingInsertion(clipText, {
                x: caret.x,
                y: caret.y,
                height: caret.height,
                pageIndex: caret.page_index,
                blockIdx: engine.caret.block_idx,
                runIdx: engine.caret.run_idx,
                charOffset: engine.caret.char_offset,
                fullWord: clipText,
                afterWord: clipText,
              });
              useDocumentStore.setState({
                trackedRevisions: reviewService.getRevisions(),
                activeRevisionId: reviewService.getActiveRevisionId(),
              });
            }

            repaintAll(res.pages);
          }
        } catch {}
        return true;
      }

      if (commandId === 'insertPageBreak') {
        const updated = await TauriDocxService.insertPageBreak('dotted');
        setPages([...updated]);
        setCaret(engine.getCaretRect());
        syncContentFromPages(updated, true);
        setIsCaretVisible(true);
        useDocumentStore.getState().refreshHistory();
        repaintAll(updated);
        return true;
      }

      if (commandId === 'insertBlankPage') {
        const updated = await TauriDocxService.insertBlankPage();
        setPages([...updated]);
        setCaret(engine.getCaretRect());
        syncContentFromPages(updated, true);
        setIsCaretVisible(true);
        useDocumentStore.getState().refreshHistory();
        repaintAll(updated);
        return true;
      }

      if (commandId === 'insertDate' || commandId === 'insertTime') {
        const text =
          commandId === 'insertDate'
            ? new Date().toLocaleDateString()
            : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const res = await TauriDocxService.insertText(text, splitTabId);
        setCaret(res.caret);
        syncTableState();
        setPages(res.pages);
        syncContentFromPages(res.pages, true);
        useDocumentStore.getState().setHasUnsavedChanges(true);
        useDocumentStore.getState().refreshHistory();
        repaintAll(res.pages);
        return true;
      }

      return executeWorkspaceShortcutCommand(commandId, {
        selectedText: engine.getSelectedText(),
      });
    },
    [
      caret.height,
      caret.page_index,
      caret.x,
      caret.y,
      notifySelectionChange,
      pages,
      renderPageCanvas,
      splitTabId,
      syncContentFromPages,
      syncFormatting,
      syncTableState,
      updateMiniToolbar,
    ]
  );

  // Keyboard Input Handler (Typing, Backspace, Enter, Arrows, Customizable Shortcuts)
  const handleKeyDown = async (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isAiLoading) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (aiPendingDiff) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleRejectAiDiff();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        handleAcceptAiDiff();
        return;
      }
    }
    const currentKeyBindings = useDocumentStore.getState().keyBindings;
    const matchedShortcutCommand = findCommandForKeyEvent(currentKeyBindings, e);

    if (isDocumentProtected) {
      const isNav = [
        'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
        'Home', 'End', 'PageUp', 'PageDown', 'Escape'
      ].includes(e.key);
      const isAllowed =
        matchedShortcutCommand === 'copy' ||
        matchedShortcutCommand === 'selectAll' ||
        matchedShortcutCommand === 'find';
      if (!isNav && !isAllowed) {
        e.preventDefault();
        return;
      }
    }
    if (imageOverlayRef.current && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      handleDeleteImage();
      return;
    }
    if (imageOverlayRef.current && e.key === 'Escape') {
      e.preventDefault();
      handleDeselectImage();
      return;
    }
    const curMultiIll = useDocumentStore.getState().selectedIllustrationIds;
    if ((activeIllustrationId || curMultiIll.length > 0) && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      handleDeleteIllustration(activeIllustrationId || curMultiIll[0]);
      return;
    }
    const curSelectedStrokes = useDocumentStore.getState().selectedStrokeIds;
    if (curSelectedStrokes.length > 0 && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      useDocumentStore.getState().deleteDrawnStrokes(curSelectedStrokes);
      return;
    }
    if (matchedShortcutCommand) {
      e.preventDefault();
      e.stopPropagation();
      await executeEditorShortcutCommand(matchedShortcutCommand);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && e.code === 'KeyZ') {
      e.preventDefault();
      e.stopPropagation();
      await executeEditorShortcutCommand('redo');
      return;
    }

    const banglaHandled = await processBanglaKeyDown(e, splitTabId);
    if (banglaHandled.handled) {
      if (banglaHandled.res) {
        const bRes = banglaHandled.res;
        setCaret(bRes.caret);
        syncTableState();
        setPages([...bRes.pages]);
        syncContentFromPages(bRes.pages, true);
        syncFormatting(TauriDocxService.getEngine(splitTabId).getActiveFormatting());
        useDocumentStore.getState().setHasUnsavedChanges(true);
        setIsCaretVisible(true);
        triggerRefreshHistory(false);
        const bIdx = bRes.caret.page_index;
        const bCanvas = canvasRefs.current[bIdx];
        if (bCanvas && bRes.pages[bIdx]) {
          (renderPageCanvasRef.current || renderPageCanvas)(bRes.pages[bIdx], bCanvas);
        }
      }
      return;
    }

    const handleNavKey = (dir: 'left' | 'right' | 'up' | 'down' | 'home' | 'end', isShift: boolean) => {
      const engine = TauriDocxService.getEngine(splitTabId);
      const hadSelection = Boolean(engine.selection);
      const prevRects = hadSelection ? engine.getSelectionRects() : [];

      let anchor = engine.selection ? { ...engine.selection.start } : null;
      if (isShift && !anchor) {
        anchor = {
          block_idx: engine.caret.block_idx,
          run_idx: engine.caret.run_idx,
          char_offset: engine.caret.char_offset,
          table_cell: engine.caret.table_cell ? { ...engine.caret.table_cell } : undefined,
        };
      }

      const res = TauriDocxService.moveCaret(dir);
      setCaret(res);
      syncTableState();
      setIsCaretVisible(true);

      if (isShift && anchor) {
        const newPos = {
          block_idx: engine.caret.block_idx,
          run_idx: engine.caret.run_idx,
          char_offset: engine.caret.char_offset,
          table_cell: engine.caret.table_cell ? { ...engine.caret.table_cell } : undefined,
        };
        engine.setSelection(anchor, newPos);
        notifySelectionChange();
        updateMiniToolbar();

        const currentRects = engine.getSelectionRects();
        const dirtyPages = new Set<number>();
        for (const r of prevRects) dirtyPages.add(r.page_index);
        for (const r of currentRects) dirtyPages.add(r.page_index);
        dirtyPages.add(res.page_index);

        dirtyPages.forEach((idx) => {
          const p = pages[idx];
          const c = canvasRefs.current[idx];
          if (p && c) {
            (renderPageCanvasRef.current || renderPageCanvas)(p, c);
          }
        });
      } else if (hadSelection) {
        engine.clearSelection();
        notifySelectionChange();
        updateMiniToolbar();

        const dirtyPages = new Set<number>();
        for (const r of prevRects) dirtyPages.add(r.page_index);
        dirtyPages.add(res.page_index);

        dirtyPages.forEach((idx) => {
          const p = pages[idx];
          const c = canvasRefs.current[idx];
          if (p && c) {
            (renderPageCanvasRef.current || renderPageCanvas)(p, c);
          }
        });
      }
    };

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleNavKey('left', e.shiftKey);
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNavKey('right', e.shiftKey);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleNavKey('up', e.shiftKey);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleNavKey('down', e.shiftKey);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setMiniToolbarState({ isVisible: false, x: 0, y: 0 });
      if (TauriDocxService.getEngine().isCaretInTable()) {
        const res = TauriDocxService.deselectTable();
        setCaret(res);
        syncTableState();
        setPages([...TauriDocxService.getEngine().pages]);
        setIsCaretVisible(true);
        return;
      }
    }
    if (e.key === 'Home') {
      e.preventDefault();
      handleNavKey('home', e.shiftKey);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      handleNavKey('end', e.shiftKey);
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      const state = useDocumentStore.getState();
      if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
        const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
        if (peek) {
          if (peek.isSelection && peek.selectedText) {
            reviewService.trackDeleteSelection(peek.selectedText, peek.fullWord, {
              x: caret.x,
              y: caret.y,
              height: caret.height,
              pageIndex: caret.page_index,
              blockIdx: peek.blockIdx,
              runIdx: peek.runIdx,
              charOffset: peek.charOffset,
            });
          } else {
            reviewService.trackDeletionChar(peek.char, peek.fullWord, {
              x: caret.x,
              y: caret.y,
              height: caret.height,
              pageIndex: caret.page_index,
              blockIdx: peek.blockIdx,
              runIdx: peek.runIdx,
              charOffset: peek.charOffset,
            });
          }
          useDocumentStore.setState({
            trackedRevisions: reviewService.getRevisions(),
            activeRevisionId: reviewService.getActiveRevisionId(),
          });
        } else {
          state.trackBackspaceChar();
        }
      }
      const res = await TauriDocxService.backspace(splitTabId);
      setCaret(res.caret);
      syncTableState();
      setPages([...res.pages]);
      syncContentFromPages(res.pages, true);
      useDocumentStore.getState().setHasUnsavedChanges(true);
      setIsCaretVisible(true);
      triggerRefreshHistory(false);
      if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
        const docRevs = TauriDocxService.getTrackedRevisionsFromDoc(splitTabId);
        if (docRevs && docRevs.length > 0) {
          const merged = reviewService.syncDocRevisions(docRevs);
          useDocumentStore.setState({
            trackedRevisions: merged,
            activeRevisionId: reviewService.getActiveRevisionId(),
          });
        }
      }
      const backspaceActiveIdx = res.caret.page_index;
      const backspaceCanvas = canvasRefs.current[backspaceActiveIdx];
      if (backspaceCanvas && res.pages[backspaceActiveIdx]) {
        if (renderPageCanvasRef.current) {
          renderPageCanvasRef.current(res.pages[backspaceActiveIdx], backspaceCanvas);
        } else {
          renderPageCanvas(res.pages[backspaceActiveIdx], backspaceCanvas);
        }
      }
      requestAnimationFrame(() => {
        const visible = visiblePagesRef.current;
        const pageCountChanged = res.pages.length !== pages.length;
        res.pages.forEach((p, idx) => {
          if (!pageCountChanged && idx === backspaceActiveIdx) return;
          if (res.pages.length <= 3 || visible.has(idx) || idx >= backspaceActiveIdx) {
            const c = canvasRefs.current[idx];
            if (c) {
              if (renderPageCanvasRef.current) {
                renderPageCanvasRef.current(p, c);
              } else {
                renderPageCanvas(p, c);
              }
            }
          }
        });
      });
    } else if (e.key === 'Delete') {
      e.preventDefault();
      const state = useDocumentStore.getState();
      if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
        const peek = TauriDocxService.peekCharAndWordAfterCaret(splitTabId);
        if (peek) {
          if (peek.isSelection && peek.selectedText) {
            reviewService.trackDeleteSelection(peek.selectedText, peek.fullWord, {
              x: caret.x,
              y: caret.y,
              height: caret.height,
              pageIndex: caret.page_index,
              blockIdx: peek.blockIdx,
              runIdx: peek.runIdx,
              charOffset: peek.charOffset,
            });
          } else {
            reviewService.trackForwardDeleteChar(peek.char, peek.fullWord, {
              x: caret.x,
              y: caret.y,
              height: caret.height,
              pageIndex: caret.page_index,
              blockIdx: peek.blockIdx,
              runIdx: peek.runIdx,
              charOffset: peek.charOffset,
            });
          }
          useDocumentStore.setState({
            trackedRevisions: reviewService.getRevisions(),
            activeRevisionId: reviewService.getActiveRevisionId(),
          });
        } else {
          state.trackBackspaceChar();
        }
      }
      const res = await TauriDocxService.deleteForward(splitTabId);
      setCaret(res.caret);
      syncTableState();
      setPages([...res.pages]);
      syncContentFromPages(res.pages, true);
      useDocumentStore.getState().setHasUnsavedChanges(true);
      setIsCaretVisible(true);
      triggerRefreshHistory(false);
      if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
        const docRevs = TauriDocxService.getTrackedRevisionsFromDoc(splitTabId);
        if (docRevs && docRevs.length > 0) {
          const merged = reviewService.syncDocRevisions(docRevs);
          useDocumentStore.setState({
            trackedRevisions: merged,
            activeRevisionId: reviewService.getActiveRevisionId(),
          });
        }
      }
      const delActiveIdx = res.caret.page_index;
      const delCanvas = canvasRefs.current[delActiveIdx];
      if (delCanvas && res.pages[delActiveIdx]) {
        if (renderPageCanvasRef.current) {
          renderPageCanvasRef.current(res.pages[delActiveIdx], delCanvas);
        } else {
          renderPageCanvas(res.pages[delActiveIdx], delCanvas);
        }
      }
      requestAnimationFrame(() => {
        const visible = visiblePagesRef.current;
        const pageCountChanged = res.pages.length !== pages.length;
        res.pages.forEach((p, idx) => {
          if (!pageCountChanged && idx === delActiveIdx) return;
          if (res.pages.length <= 3 || visible.has(idx) || idx >= delActiveIdx) {
            const c = canvasRefs.current[idx];
            if (c) {
              if (renderPageCanvasRef.current) {
                renderPageCanvasRef.current(p, c);
              } else {
                renderPageCanvas(p, c);
              }
            }
          }
        });
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const state = useDocumentStore.getState();
      const engine = TauriDocxService.getEngine(splitTabId);
      if (state.isTrackChangesActive && !state.isTrackChangesPaused && engine.selection) {
        const selText = engine.getSelectedText();
        if (selText) {
          const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
          reviewService.trackDeleteSelection(selText, peek?.fullWord, {
            x: caret.x,
            y: caret.y,
            height: caret.height,
            pageIndex: caret.page_index,
            blockIdx: engine.caret.block_idx,
            runIdx: engine.caret.run_idx,
            charOffset: engine.caret.char_offset,
            beforeWord: peek?.fullWord,
          });
          useDocumentStore.setState({
            trackedRevisions: reviewService.getRevisions(),
            activeRevisionId: reviewService.getActiveRevisionId(),
          });
        }
      }
      if (state.isAutoCorrectEnabled && state.autoCorrectRules.length > 0 && !engine.selection) {
        TauriDocxService.applyAutoCorrect(0, state.autoCorrectRules, splitTabId);
      }
      const res = await TauriDocxService.enter(splitTabId);
      setCaret(res.caret);
      syncTableState();
      setPages([...res.pages]);
      syncContentFromPages(res.pages, true);
      useDocumentStore.getState().setHasUnsavedChanges(true);
      setIsCaretVisible(true);
      triggerRefreshHistory(false);
      if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
        const docRevs = TauriDocxService.getTrackedRevisionsFromDoc(splitTabId);
        if (docRevs && docRevs.length > 0) {
          const merged = reviewService.syncDocRevisions(docRevs);
          useDocumentStore.setState({
            trackedRevisions: merged,
            activeRevisionId: reviewService.getActiveRevisionId(),
          });
        }
      }
      const enterActiveIdx = res.caret.page_index;
      const enterCanvas = canvasRefs.current[enterActiveIdx];
      if (enterCanvas && res.pages[enterActiveIdx]) {
        if (renderPageCanvasRef.current) {
          renderPageCanvasRef.current(res.pages[enterActiveIdx], enterCanvas);
        } else {
          renderPageCanvas(res.pages[enterActiveIdx], enterCanvas);
        }
      }
      requestAnimationFrame(() => {
        const visible = visiblePagesRef.current;
        const pageCountChanged = res.pages.length !== pages.length;
        res.pages.forEach((p, idx) => {
          if (!pageCountChanged && idx === enterActiveIdx) return;
          if (res.pages.length <= 3 || visible.has(idx) || idx >= enterActiveIdx) {
            const c = canvasRefs.current[idx];
            if (c) {
              if (renderPageCanvasRef.current) {
                renderPageCanvasRef.current(p, c);
              } else {
                renderPageCanvas(p, c);
              }
            }
          }
        });
      });
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (TauriDocxService.getEngine().isCaretInTable()) {
        const nextCaret = TauriDocxService.getEngine().navigateTableCell(e.shiftKey ? 'prev' : 'next');
        setCaret(nextCaret);
        syncTableState();
        setPages([...TauriDocxService.getEngine().pages]);
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          TauriDocxService.getEngine().pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        return;
      }
      const cmd = e.shiftKey ? 'outdent' : 'indent';
      const res = await TauriDocxService.applyFormat(cmd);
      setPages(res.pages);
      syncFormatting(res.formatting);
      useDocumentStore.getState().setHasUnsavedChanges(true);
      useDocumentStore.getState().refreshHistory();
      setCaret(TauriDocxService.getEngine().getCaretRect());
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    }
  };

  const handleInput = async (e: React.FormEvent<HTMLTextAreaElement>) => {
    if (isAiLoading) {
      e.currentTarget.value = '';
      return;
    }
    if (isDocumentProtected) {
      e.currentTarget.value = '';
      return;
    }
    setMiniToolbarState({ isVisible: false, x: 0, y: 0 });
    const target = e.currentTarget;
    const val = target.value;
    if (val) {
      target.value = '';
      const state = useDocumentStore.getState();
      const engine = TauriDocxService.getEngine(splitTabId);

      // Pre-capture AST position and surrounding word before insertion
      const startPos = {
        blockIdx: engine.caret.block_idx,
        runIdx: engine.caret.run_idx,
        charOffset: engine.caret.char_offset,
      };
      const beforeWordInfo = engine.getWordAtCaret();
      const beforeWord = beforeWordInfo?.word || '';

      // If replacing an existing selection, record the deletion first
      if (state.isTrackChangesActive && !state.isTrackChangesPaused && engine.selection) {
        const selText = engine.getSelectedText();
        if (selText) {
          const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
          reviewService.trackDeleteSelection(selText, peek?.fullWord, {
            x: caret.x,
            y: caret.y,
            height: caret.height,
            pageIndex: caret.page_index,
            blockIdx: startPos.blockIdx,
            runIdx: startPos.runIdx,
            charOffset: startPos.charOffset,
            beforeWord: peek?.fullWord,
          });
        }
      }

      const res = await TauriDocxService.insertText(val, splitTabId);
      let activeCaret = res.caret;
      let activePages = res.pages;
      if (
        state.isAutoCorrectEnabled &&
        state.autoCorrectRules.length > 0 &&
        val.length <= 16 &&
        AUTOCORRECT_DELIMITER_REGEX.test(val)
      ) {
        const acRes = TauriDocxService.applyAutoCorrect(1, state.autoCorrectRules, splitTabId);
        if (acRes.applied && acRes.caret && acRes.pages) {
          activeCaret = acRes.caret;
          activePages = acRes.pages;
        }
      }
      setCaret(activeCaret);
      syncTableState();
      setPages([...activePages]);
      syncContentFromPages(activePages, true);
      useDocumentStore.getState().setHasUnsavedChanges(true);
      setIsCaretVisible(true);
      triggerRefreshHistory(false);

      // Post-capture updated word and register with ReviewService
      if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
        const afterWordInfo = engine.getWordAtCaret();
        const afterWord = afterWordInfo?.word || val;
        let affectedWord = afterWord;
        if (beforeWord && beforeWord !== afterWord && !/^\s+$/.test(val)) {
          affectedWord = `${beforeWord} → ${afterWord}`;
        }

        reviewService.trackTypingInsertion(val, {
          x: caret.x,
          y: caret.y,
          height: caret.height,
          pageIndex: caret.page_index,
          blockIdx: startPos.blockIdx,
          runIdx: startPos.runIdx,
          charOffset: startPos.charOffset,
          fullWord: afterWord,
          affectedWord: affectedWord,
          beforeWord: beforeWord,
          afterWord: afterWord,
        });
        const docRevs = TauriDocxService.getTrackedRevisionsFromDoc(splitTabId);
        if (docRevs && docRevs.length > 0) {
          const merged = reviewService.syncDocRevisions(docRevs);
          useDocumentStore.setState({
            trackedRevisions: merged,
            activeRevisionId: reviewService.getActiveRevisionId(),
          });
        } else {
          useDocumentStore.setState({
            trackedRevisions: reviewService.getRevisions(),
            activeRevisionId: reviewService.getActiveRevisionId(),
          });
        }
      }

      // Fast-path immediate active page render for zero-latency keystroke feedback
      const inputActiveIdx = activeCaret.page_index;
      const inputCanvas = canvasRefs.current[inputActiveIdx];
      if (inputCanvas && activePages[inputActiveIdx]) {
        if (renderPageCanvasRef.current) {
          renderPageCanvasRef.current(activePages[inputActiveIdx], inputCanvas);
        } else {
          renderPageCanvas(activePages[inputActiveIdx], inputCanvas);
        }
      }

      requestAnimationFrame(() => {
        const visible = visiblePagesRef.current;
        const pageCountChanged = activePages.length !== pages.length;
        activePages.forEach((p, idx) => {
          if (!pageCountChanged && idx === inputActiveIdx) return;
          if (activePages.length <= 3 || visible.has(idx) || idx >= inputActiveIdx) {
            const c = canvasRefs.current[idx];
            if (c) {
              if (renderPageCanvasRef.current) {
                renderPageCanvasRef.current(p, c);
              } else {
                renderPageCanvas(p, c);
              }
            }
          }
        });
      });
    }
  };

  const [aiPendingDiff, setAiPendingDiff] = useState<AiPendingDiff | null>(null);

  const handleAcceptAiDiff = useCallback(() => {
    setAiPendingDiff(null);
  }, []);

  const handleRejectAiDiff = useCallback(() => {
    setAiPendingDiff((currentDiff) => {
      if (!currentDiff) return null;
      try {
        const engine = TauriDocxService.getEngine(splitTabId);
        engine.document = currentDiff.previousDoc;
        engine.caret = currentDiff.previousCaret;
        engine.selection = currentDiff.previousSelection;
        engine.refreshLayout();

        const updatedPages = [...engine.pages];
        setPages(updatedPages);
        setCaret(engine.getCaretRect());
        syncContentFromPages(updatedPages);
        useDocumentStore.getState().setContent(currentDiff.previousContent);
        useDocumentStore.getState().refreshHistory();

        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      } catch (err) {
        console.warn('handleRejectAiDiff error:', err);
      }
      return null;
    });
  }, [splitTabId, syncContentFromPages, renderPageCanvas]);

  const performInsertImage = useCallback(
    async (src: string, width: number = 350, height: number = 220) => {
      const updated = await TauriDocxService.insertImage(src, width, height);
      setPages([...updated]);
      const newCaret = TauriDocxService.getEngine().getCaretRect();
      setCaret(newCaret);
      syncContentFromPages(updated, true);
      const engine = TauriDocxService.getEngine();
      const insertedBlock = engine.document?.body?.[engine.caret.block_idx];
      const imgBlock = (insertedBlock?.type === 'image' ? insertedBlock.data : undefined) || engine.getImage();
      let pageIdx = newCaret.page_index || 0;
      let imgItem = updated[pageIdx]?.items.find(
        (it): it is ({ type: 'Image' } & ImageItem) => it.type === 'Image' && it.id === imgBlock?.id
      );
      if (!imgItem && imgBlock?.id) {
        for (let pi = 0; pi < updated.length; pi++) {
          const match = updated[pi]?.items.find(
            (it): it is ({ type: 'Image' } & ImageItem) => it.type === 'Image' && it.id === imgBlock.id
          );
          if (match) {
            imgItem = match;
            pageIdx = pi;
            break;
          }
        }
      }
      if (!imgItem) {
        for (let pi = updated.length - 1; pi >= 0; pi--) {
          const imgs = updated[pi]?.items.filter((it): it is ({ type: 'Image' } & ImageItem) => it.type === 'Image') || [];
          if (imgs.length > 0) {
            imgItem = imgs[imgs.length - 1];
            pageIdx = pi;
            break;
          }
        }
      }
      setImageOverlay({
        id: imgBlock?.id || imgItem?.id || `img-${Date.now()}`,
        pageIndex: pageIdx,
        top: imgItem?.y ?? newCaret.y,
        left: imgItem?.x ?? newCaret.x,
        width: imgItem?.width ?? width,
        height: imgItem?.height ?? height,
        src,
      });
      useDocumentStore.getState().setIsPictureActive(true);
      useDocumentStore.getState().setActiveTab('picture_format');
      useDocumentStore.getState().setActivePictureSrc(src);
      useDocumentStore.getState().setPictureDimensions({ width: imgItem?.width ?? width, height: imgItem?.height ?? height });
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },
    [syncContentFromPages, renderPageCanvas]
  );

  // Complete 100% DocumentCanvasHandle Implementation
  useImperativeHandle(ref, () => ({
    executeShortcutCommand: executeEditorShortcutCommand,
    executeCommand: async (command: string, value?: string) => {
      hideMiniToolbar();
      try {
        if (command === 'insertText' && value) {
          const engine = TauriDocxService.getEngine(splitTabId);
          const state = useDocumentStore.getState();
          if (state.isTrackChangesActive && !state.isTrackChangesPaused && engine.selection) {
            const selText = engine.getSelectedText();
            if (selText) {
              const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
              reviewService.trackDeleteSelection(selText, peek?.fullWord, {
                x: caret.x,
                y: caret.y,
                height: caret.height,
                pageIndex: caret.page_index,
                blockIdx: engine.caret.block_idx,
                runIdx: engine.caret.run_idx,
                charOffset: engine.caret.char_offset,
                beforeWord: peek?.fullWord,
              });
            }
          }
          const res = await TauriDocxService.insertText(value, splitTabId);
          setCaret(res.caret);
          setPages(res.pages);
          syncContentFromPages(res.pages);
          setIsCaretVisible(true);
          useDocumentStore.getState().refreshHistory();

          if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
            reviewService.trackTypingInsertion(value, {
              x: caret.x,
              y: caret.y,
              height: caret.height,
              pageIndex: caret.page_index,
              blockIdx: engine.caret.block_idx,
              runIdx: engine.caret.run_idx,
              charOffset: engine.caret.char_offset,
              fullWord: value,
              afterWord: value,
            });
            useDocumentStore.setState({
              trackedRevisions: reviewService.getRevisions(),
              activeRevisionId: reviewService.getActiveRevisionId(),
            });
          }

          requestAnimationFrame(() => {
            res.pages.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          return;
        }

        if (command === 'selectAll') {
          TauriDocxService.getEngine(splitTabId).selectAll();
          const pages = TauriDocxService.getEngine(splitTabId).pages;
          requestAnimationFrame(() => {
            pages.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          return;
        }

        if (command === 'cut') {
          const engine = TauriDocxService.getEngine(splitTabId);
          const selText = engine.getSelectedText();
          if (selText) {
            navigator.clipboard.writeText(selText).catch(() => {});
            const state = useDocumentStore.getState();
            if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
              const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
              reviewService.trackDeleteSelection(selText, peek?.fullWord, {
                x: caret.x,
                y: caret.y,
                height: caret.height,
                pageIndex: caret.page_index,
                blockIdx: engine.caret.block_idx,
                runIdx: engine.caret.run_idx,
                charOffset: engine.caret.char_offset,
                beforeWord: peek?.fullWord,
              });
              useDocumentStore.setState({
                trackedRevisions: reviewService.getRevisions(),
                activeRevisionId: reviewService.getActiveRevisionId(),
              });
            }
            const res = engine.deleteSelection();
            setCaret(res.caret);
            syncTableState();
            setPages(res.pages);
            syncContentFromPages(res.pages);
            useDocumentStore.getState().refreshHistory();
            requestAnimationFrame(() => {
              res.pages.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          }
          return;
        }

        if (command === 'copy') {
          const selText = TauriDocxService.getEngine(splitTabId).getSelectedText();
          if (selText) {
            navigator.clipboard.writeText(selText).catch(() => {});
          }
          return;
        }

        if (command === 'paste') {
          try {
            const clipText = await navigator.clipboard.readText();
            if (clipText) {
              const engine = TauriDocxService.getEngine(splitTabId);
              const state = useDocumentStore.getState();
              if (state.isTrackChangesActive && !state.isTrackChangesPaused && engine.selection) {
                const selText = engine.getSelectedText();
                if (selText) {
                  const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
                  reviewService.trackDeleteSelection(selText, peek?.fullWord, {
                    x: caret.x,
                    y: caret.y,
                    height: caret.height,
                    pageIndex: caret.page_index,
                    blockIdx: engine.caret.block_idx,
                    runIdx: engine.caret.run_idx,
                    charOffset: engine.caret.char_offset,
                    beforeWord: peek?.fullWord,
                  });
                }
              }
              const res = await TauriDocxService.insertText(clipText, splitTabId);
              setCaret(res.caret);
              syncTableState();
              setPages(res.pages);
              syncContentFromPages(res.pages);
              useDocumentStore.getState().refreshHistory();

              if (state.isTrackChangesActive && !state.isTrackChangesPaused) {
                reviewService.trackTypingInsertion(clipText, {
                  x: caret.x,
                  y: caret.y,
                  height: caret.height,
                  pageIndex: caret.page_index,
                  blockIdx: engine.caret.block_idx,
                  runIdx: engine.caret.run_idx,
                  charOffset: engine.caret.char_offset,
                  fullWord: clipText,
                  afterWord: clipText,
                });
                useDocumentStore.setState({
                  trackedRevisions: reviewService.getRevisions(),
                  activeRevisionId: reviewService.getActiveRevisionId(),
                });
              }

              requestAnimationFrame(() => {
                res.pages.forEach((p, idx) => {
                  const c = canvasRefs.current[idx];
                  if (c) renderPageCanvas(p, c);
                });
              });
            }
          } catch {}
          return;
        }

        if (command === 'insertHTML' && value) {
          const updatedPages = await TauriDocxService.insertHtml(value);
          setPages(updatedPages);
          syncContentFromPages(updatedPages);
          useDocumentStore.getState().refreshHistory();
          requestAnimationFrame(() => {
            updatedPages.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          return;
        }

        const res = await TauriDocxService.applyFormat(command, value || '');
        setPages([...res.pages]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncFormatting(res.formatting);
        if (command === 'dropCap' || usePluginStore.getState().isPluginActive('curly-templates')) {
          syncContentFromPages(res.pages, command !== 'dropCap');
        }
        useDocumentStore.getState().refreshHistory();
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      } catch (err) {
        console.warn(`executeCommand (${command}):`, err);
      }
    },

    insertHtml: async (html: string) => {
      try {
        const updatedPages = await TauriDocxService.insertHtml(html);
        setPages([...updatedPages]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncContentFromPages(updatedPages);
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
      } catch (err) {
        console.warn('insertHtml:', err);
      }
    },

    replaceSelection: async (html: string) => {
      try {
        const clean = html ? html.trim() : '';
        if (!clean) {
          console.warn('replaceSelection aborted: replacement HTML is empty');
          return;
        }
        if (TauriDocxService.getEngine().selection) {
          TauriDocxService.getEngine().deleteSelection();
        }
        const updatedPages = await TauriDocxService.insertHtml(clean);
        setPages([...updatedPages]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncContentFromPages(updatedPages);
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
      } catch (err) {
        console.warn('replaceSelection:', err);
      }
    },

    insertAiOutput: async (html: string, mode: 'insert' | 'replace' = 'insert') => {
      try {
        const clean = html ? html.trim() : '';
        if (!clean) {
          console.warn('insertAiOutput aborted: HTML is empty');
          return;
        }

        const engine = TauriDocxService.getEngine(splitTabId);

        // 1. Snapshot previous state with deep cloning
        const previousDoc = JSON.parse(JSON.stringify(engine.document));
        const previousCaret = JSON.parse(JSON.stringify(engine.caret));
        const previousSelection = engine.selection ? JSON.parse(JSON.stringify(engine.selection)) : null;
        const previousContent = useDocumentStore.getState().content;

        // 2. Identify start block index and block count before insertion
        const blocksBefore = engine.document.body.length;
        let startBlockIdx = engine.caret.block_idx;

        if (mode === 'replace' && engine.selection) {
          startBlockIdx = Math.min(engine.selection.start.block_idx, engine.selection.end.block_idx);
          engine.deleteSelection();
        }

        // 3. Execute insertion into DOCX engine
        const updatedPages = await TauriDocxService.insertHtml(clean);
        const blocksAfter = engine.document.body.length;
        const deltaBlocks = Math.max(0, blocksAfter - blocksBefore);
        const endBlockIdx = startBlockIdx + deltaBlocks;

        setPages([...updatedPages]);
        setCaret(engine.getCaretRect());
        syncContentFromPages(updatedPages);
        setIsCaretVisible(true);

        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });

        useDocumentStore.getState().refreshHistory();

        // 4. Calculate bounding box of the whole edited part across affected pages
        const rects: AiDiffRect[] = [];
        for (const page of updatedPages) {
          const affectedItems = page.items.filter((it: any) => {
            if (it.block_idx === undefined || it.block_idx === null) return false;
            return it.block_idx >= startBlockIdx && it.block_idx <= endBlockIdx;
          });

          if (affectedItems.length > 0) {
            let minX = Infinity;
            let maxX = -Infinity;
            let minY = Infinity;
            let maxY = -Infinity;

            for (const it of affectedItems) {
              const anyIt = it as any;
              const itemX = anyIt.x !== undefined ? anyIt.x : Math.min(anyIt.x1 ?? Infinity, anyIt.x2 ?? Infinity);
              const itemY = anyIt.y !== undefined ? anyIt.y : Math.min(anyIt.y1 ?? Infinity, anyIt.y2 ?? Infinity);
              const w = anyIt.width_px || anyIt.width || (anyIt.x2 !== undefined && anyIt.x1 !== undefined ? Math.abs(anyIt.x2 - anyIt.x1) : 0);
              const h = anyIt.height_px || anyIt.height || (anyIt.y2 !== undefined && anyIt.y1 !== undefined ? Math.abs(anyIt.y2 - anyIt.y1) : 0);
              if (itemX !== Infinity && itemY !== Infinity) {
                minX = Math.min(minX, itemX);
                maxX = Math.max(maxX, itemX + w);
                minY = Math.min(minY, itemY);
                maxY = Math.max(maxY, itemY + h);
              }
            }

            if (minX !== Infinity && maxX > minX && maxY > minY) {
              const padX = 14;
              const padY = 10;
              const boxX = Math.max(12, minX - padX);
              const boxY = Math.max(12, minY - padY);
              const boxW = Math.min(page.width_px - boxX - 12, (maxX - minX) + (padX * 2));
              const boxH = (maxY - minY) + (padY * 2);

              rects.push({
                pageIndex: page.page_index,
                x: boxX,
                y: boxY,
                width: boxW,
                height: boxH,
              });
            }
          }
        }

        // Fallback if no specific block items found (e.g. inline insert)
        if (rects.length === 0) {
          const caretRect = engine.getCaretRect();
          const page = updatedPages.find((p) => p.page_index === caretRect.page_index) || updatedPages[0];
          rects.push({
            pageIndex: caretRect.page_index,
            x: Math.max(20, caretRect.x - 20),
            y: Math.max(20, caretRect.y - 12),
            width: Math.min(page.width_px - 40, 240),
            height: Math.max(40, caretRect.height + 24),
          });
        }

        setAiPendingDiff({
          id: `ai-diff-${Date.now()}`,
          previousDoc,
          previousCaret,
          previousSelection,
          previousContent,
          rects,
          startBlockIdx,
          endBlockIdx,
          timestamp: Date.now(),
        });

        // Smooth scroll the target page into view so the green box is immediately visible
        if (rects.length > 0) {
          const firstRect = rects[0];
          const pageEl = pageSheetRefs.current[firstRect.pageIndex];
          if (pageEl) {
            pageEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      } catch (err) {
        console.warn('insertAiOutput error:', err);
      }
    },

    acceptAiDiff: () => {
      handleAcceptAiDiff();
    },

    rejectAiDiff: () => {
      handleRejectAiDiff();
    },

    insertTable: async (rows: number, cols: number, stylePreset?: string) => {
      try {
        const currentThemeColor = useDocumentStore.getState().tableThemeColor || '#185ABD';
        const updatedPages = await TauriDocxService.insertTable(rows, cols, stylePreset, currentThemeColor);
        setPages(updatedPages);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncContentFromPages(updatedPages);
        useDocumentStore.getState().setIsTableActive(true);
        useDocumentStore.getState().setActiveTab('table_design');
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
      } catch (err) {
        console.warn('insertTable:', err);
      }
    },

    formatTable: async (stylePreset: string, themeColor?: string) => {
      const activeColor = themeColor || useDocumentStore.getState().tableThemeColor;
      const updated = await TauriDocxService.formatTable(stylePreset, activeColor);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    updateTableStyleOptions: async (options: any, themeColor?: string) => {
      const activeColor = themeColor || useDocumentStore.getState().tableThemeColor;
      const updated = await TauriDocxService.updateTableStyleOptions(options, activeColor);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTableThemeColor: async (color: string) => {
      const updated = await TauriDocxService.setTableThemeColor(color);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    insertTableRow: async (position?: 'above' | 'below') => {
      const updated = await TauriDocxService.insertTableRow(position);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    insertTableColumn: async (position?: 'left' | 'right') => {
      const updated = await TauriDocxService.insertTableColumn(position);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    deleteTableRow: async () => {
      const updated = await TauriDocxService.deleteTableRow();
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    deleteTableColumn: async () => {
      const updated = await TauriDocxService.deleteTableColumn();
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    deleteTable: async () => {
      const updated = await TauriDocxService.deleteTable();
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      const store = useDocumentStore.getState();
      store.setIsTableActive(false);
      if (store.activeTab === 'table_design') {
        store.setActiveTab('home');
      }
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTableCellShading: async (color: string) => {
      const updated = await TauriDocxService.setTableCellShading(color);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTableCellAlignment: async (align: string) => {
      const updated = await TauriDocxService.setTableCellAlignment(align as any);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    mergeSelectedCells: () => {
      const updated = TauriDocxService.mergeSelectedCells();
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    splitTableCell: () => {
      const updated = TauriDocxService.splitTableCell();
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    distributeColumnsEvenly: () => {
      const updated = TauriDocxService.distributeColumnsEvenly();
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    resizeTableColumn: (colIdx: number, deltaPx: number) => {
      const updated = TauriDocxService.resizeTableColumn(colIdx, deltaPx);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    setTableColumnWidth: (colIdx: number, widthPx: number) => {
      const updated = TauriDocxService.setTableColumnWidth(colIdx, widthPx);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    setTableBorders: async (borderType: string) => {
      useDocumentStore.getState().setTableBorderType(borderType);
      const updated = await TauriDocxService.setTableBorders(borderType);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    insertImage: async (src: string, width: number = 350, height: number = 220) => {
      await performInsertImage(src, width, height);
    },

    getSelectedText: () => TauriDocxService.getEngine().getSelectedText(),

    changeCase: async (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => {
      const res = await TauriDocxService.applyFormat('changeCase', type);
      setPages(res.pages);
      syncContentFromPages(res.pages);
    },

    clearFormatting: async () => {
      const res = await TauriDocxService.applyFormat('clearFormatting');
      setPages(res.pages);
      syncFormatting(res.formatting);
    },

    sortParagraphs: async (ascending: boolean = true) => {
      const updated = await TauriDocxService.sortParagraphs(ascending);
      setPages(updated);
      syncContentFromPages(updated);
    },

    applyStyle: async (styleName: string) => {
      const res = await TauriDocxService.applyStyle(styleName);
      setPages([...res.pages]);
      syncFormatting(res.formatting);
      syncContentFromPages(res.pages);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setUnderlineStyle: async (style: string, color?: string) => {
      const updated = await TauriDocxService.setUnderlineStyle(style, color);
      setPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setParagraphShading: async (color: string) => {
      const updated = await TauriDocxService.setParagraphShading(color);
      setPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setParagraphBorder: async (borderType: string) => {
      const updated = await TauriDocxService.setParagraphBorder(borderType);
      setPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTextEffect: async (effectType: string) => {
      const updated = TauriDocxService.setTextEffect(effectType);
      setPages([...updated]);
      syncFormatting(TauriDocxService.getEngine().getActiveFormatting());
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    copyFormatting: () => {
      const fmt = TauriDocxService.getEngine().getActiveFormatting();
      copiedFormattingRef.current = fmt;
    },

    selectCurrentBlock: () => {
      TauriDocxService.getEngine().selectCurrentBlock();
      setCaret(TauriDocxService.getEngine().getCaretRect());
      notifySelectionChange();
      pages.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvas(p, c);
      });
    },

    cut: () => {
      const selText = TauriDocxService.getEngine().getSelectedText();
      if (selText) {
        navigator.clipboard.writeText(selText).catch(() => {});
        const res = TauriDocxService.getEngine().deleteSelection();
        setCaret(res.caret);
        syncTableState();
        setPages(res.pages);
        syncContentFromPages(res.pages);
        notifySelectionChange();
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      }
    },

    copy: () => {
      const selText = TauriDocxService.getEngine().getSelectedText();
      if (selText) {
        navigator.clipboard.writeText(selText).catch(() => {});
      }
    },

    paste: async (mode?: 'source' | 'merge' | 'text') => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          const res = await TauriDocxService.insertText(text);
          setCaret(res.caret);
          syncTableState();
          setPages(res.pages);
          syncContentFromPages(res.pages);
          notifySelectionChange();
          requestAnimationFrame(() => {
            res.pages.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
        }
      } catch {}
    },

    findText: (
      query: string,
      matchCase: boolean = false,
      forward: boolean = true,
      wholeWord: boolean = false,
      useWildcards: boolean = false
    ) => {
      const res = TauriDocxService.findText(query, matchCase, forward, wholeWord, useWildcards);
      const total = res.total ?? 0;
      const activeIdx = res.activeIndex ?? -1;
      setSearchMatchInfo(activeIdx, total);
      const rawMatches = TauriDocxService.getSearchHighlights();
      setFindMatches(
        rawMatches.map((m) => ({
          index: m.match_index,
          pageIndex: m.page_index,
          x: m.x,
          y: m.y,
          width: m.width,
          height: m.height,
          isActive: m.is_active,
          blockIdx: m.block_idx,
          runIdx: m.run_idx,
          charStart: m.char_start,
          length: m.length,
        }))
      );
      if (res.found && res.caret) {
        setCaret(res.caret);
        setCurrentPage(res.caret.page_index + 1);
        setIsCaretVisible(true);
        notifySelectionChange();
      }
      requestAnimationFrame(() => {
        TauriDocxService.getEngine().pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      return res.found;
    },

    findNext: (forward: boolean = true) => {
      const res = TauriDocxService.findNextMatch(forward);
      setSearchMatchInfo(res.activeIndex, res.total);
      const rawMatches = TauriDocxService.getSearchHighlights();
      setFindMatches(
        rawMatches.map((m) => ({
          index: m.match_index,
          pageIndex: m.page_index,
          x: m.x,
          y: m.y,
          width: m.width,
          height: m.height,
          isActive: m.is_active,
          blockIdx: m.block_idx,
          runIdx: m.run_idx,
          charStart: m.char_start,
          length: m.length,
        }))
      );
      if (res.caret) {
        setCaret(res.caret);
        setCurrentPage(res.caret.page_index + 1);
        setIsCaretVisible(true);
        notifySelectionChange();
      }
      requestAnimationFrame(() => {
        TauriDocxService.getEngine().pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      return res.total > 0;
    },

    clearSearch: () => {
      TauriDocxService.clearSearchHighlights();
      setSearchMatchInfo(-1, 0);
      setFindMatches([]);
      requestAnimationFrame(() => {
        TauriDocxService.getEngine().pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    replaceText: (
      findText: string,
      replaceText: string,
      replaceAll: boolean = false,
      matchCase: boolean = false,
      wholeWord: boolean = false,
      useWildcards: boolean = false
    ) => {
      const res = TauriDocxService.replaceText(findText, replaceText, replaceAll, matchCase, wholeWord, useWildcards);
      const searchRes = TauriDocxService.getSearchHighlights();
      const activeIdx = TauriDocxService.getEngine().getActiveSearchIndex();
      setSearchMatchInfo(activeIdx, searchRes.length);
      setFindMatches(
        searchRes.map((m) => ({
          index: m.match_index,
          pageIndex: m.page_index,
          x: m.x,
          y: m.y,
          width: m.width,
          height: m.height,
          isActive: m.is_active,
          blockIdx: m.block_idx,
          runIdx: m.run_idx,
          charStart: m.char_start,
          length: m.length,
        }))
      );
      setPages(res.pages);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(res.pages);
      notifySelectionChange();
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      return { count: res.count };
    },

    replaceWord: (oldWord: string, newWord: string, replaceAll: boolean = false) => {
      const updated = TauriDocxService.replaceWord(oldWord, newWord, replaceAll);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyFontSettings: async (settings: any) => {
      TauriDocxService.getEngine().pushUndoSnapshot();
      if (settings.fontFamily) await TauriDocxService.applyFormat('fontName', settings.fontFamily);
      if (settings.fontSize) await TauriDocxService.applyFormat('fontSize', settings.fontSize);
      if (settings.bold !== undefined) await TauriDocxService.applyFormat('bold', settings.bold ? 'true' : 'false');
      if (settings.italic !== undefined) await TauriDocxService.applyFormat('italic', settings.italic ? 'true' : 'false');
      if (settings.underline && settings.underline !== 'none') await TauriDocxService.applyFormat('underline', settings.underline);
      if (settings.strikethrough) await TauriDocxService.applyFormat('strikethrough');
      if (settings.color) await TauriDocxService.applyFormat('foreColor', settings.color);
      const pages = TauriDocxService.getEngine().pages;
      setPages([...pages]);
      syncFormatting(TauriDocxService.getEngine().getActiveFormatting());
      requestAnimationFrame(() => {
        pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyParagraphSettings: async (settings: any) => {
      TauriDocxService.getEngine().pushUndoSnapshot();
      if (settings.align === 'left') await TauriDocxService.applyFormat('justifyLeft');
      else if (settings.align === 'center') await TauriDocxService.applyFormat('justifyCenter');
      else if (settings.align === 'right') await TauriDocxService.applyFormat('justifyRight');
      else if (settings.align === 'justify') await TauriDocxService.applyFormat('justifyFull');
      if (settings.lineSpacing) await TauriDocxService.applyFormat('lineSpacing', settings.lineSpacing);
      if (settings.spaceBefore !== undefined) await TauriDocxService.setParagraphSpacing('before', settings.spaceBefore);
      if (settings.spaceAfter !== undefined) await TauriDocxService.setParagraphSpacing('after', settings.spaceAfter);
      const pages = TauriDocxService.getEngine().pages;
      setPages([...pages]);
      requestAnimationFrame(() => {
        pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    previewFont: (fontFamily: string) => {
      TauriDocxService.previewFont(fontFamily).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    },
    previewFontSize: (fontSize: string) => {
      TauriDocxService.previewFontSize(fontSize).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    },
    previewStyle: (styleName: string) => {
      TauriDocxService.previewStyle(styleName).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    },
    previewWordArt: async (preset: string) => {
      const updated = await TauriDocxService.previewWordArt(preset);
      setPages([...updated]);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },
    revertPreview: () => {
      TauriDocxService.revertPreview().then((res) => {
        if (!res) return;
        setPages([...res.pages]);
        syncFormatting(res.formatting);
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    },

    insertBlankPage: async () => {
      const updated = await TauriDocxService.insertBlankPage();
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertPageBreak: async (style?: 'dotted' | 'solid') => {
      const updated = await TauriDocxService.insertPageBreak(style || 'dotted');
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertBookmark: (name: string) => {
      const updated = TauriDocxService.insertBookmark(name);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertLink: (url: string, displayText?: string) => {
      const updated = TauriDocxService.insertLink(url, displayText);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertComment: (commentText: string, author?: string) => {
      const updated = TauriDocxService.insertComment(commentText, author);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      if (!isSecondarySplit) {
        useDocumentStore.getState().syncCommentsFromEngine();
      }
      setIsCaretVisible(true);
      for (const p of updated) {
        if (p.comments && p.comments.length > 0) {
          const latest = p.comments[p.comments.length - 1];
          setOpenCommentId(latest.id);
          setActiveCommentId(latest.id);
          break;
        }
      }
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertColumnBreak: async (options?: {
      style?: 'dotted' | 'solid' | 'dashed' | 'clean';
      spacing?: 'compact' | 'normal' | 'generous';
      label?: string;
    }) => {
      const updated = await TauriDocxService.insertColumnBreak(options);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertTextBox: async (style: string = 'simple') => {
      const updated = await TauriDocxService.insertTextBox(style);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertWordArt: async (stylePreset: string = 'blue_gradient') => {
      const updated = await TauriDocxService.insertWordArt(stylePreset);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertCodeBlock: (codeText?: string, language?: string) => {
      const updated = TauriDocxService.insertCodeBlock(codeText, language);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    toggleCodeBlock: (language?: string) => {
      const updated = TauriDocxService.toggleCodeBlock(language);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    setParagraphIndent: async (type: 'left' | 'right', val: number) => {
      const updated = await TauriDocxService.setParagraphIndent(type, val);
      setPages([...updated]);
      syncContentFromPages(updated, true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    setParagraphSpacing: async (type: 'before' | 'after', val: number) => {
      const updated = await TauriDocxService.setParagraphSpacing(type, val);
      setPages([...updated]);
      syncContentFromPages(updated, true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    rotateElement: async (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.rotateElement(deg, flip, activeId, isAbsolute);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    alignElement: async (align: string) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.alignElement(align, activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    wrapTextElement: async (mode: string) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.wrapElement(mode, activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    positionElement: async (pos: string) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.positionElement(pos, activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    bringForwardElement: async (sendToFront?: boolean) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.arrangeElementLayer(sendToFront ? 'front' : 'forward', activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    sendBackwardElement: async (sendToBack?: boolean) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.arrangeElementLayer(sendToBack ? 'back' : 'backward', activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    groupElements: () => {},

    // SmartArt, Chart & Icons
    insertSmartArt: async (layout?: string, theme?: string) => {
      const chosenTheme = theme || 'colorful';
      const chosenLayout = layout || 'basic_list';
      const updated = await TauriDocxService.insertSmartArt(chosenLayout, chosenTheme);
      setPages([...updated]);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'smartart');
      if (ill) setActiveIllustrationId(ill.id);
      setIsSmartArtActive(true);
      setIsChartActive(false);
      setIsDrawingActive(false);
      setActiveTab('smartart_design');
      setSmartArtLayout(chosenLayout as any);
      setSmartArtColorTheme(chosenTheme);
      if (ill?.data?.items) setSmartArtItems(ill.data.items);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertChart: async (type?: string, initialData?: any) => {
      const updated = await TauriDocxService.insertChart(type, undefined, initialData);
      setPages([...updated]);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'chart');
      if (ill) setActiveIllustrationId(ill.id);
      setIsChartActive(true);
      setIsSmartArtActive(false);
      setIsDrawingActive(false);
      setActiveTab('chart_design');
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertShape: async (shapeId: string, options?: any) => {
      const updated = await TauriDocxService.insertShape(shapeId, options);
      setPages([...updated]);
      const ill = updated
        .flatMap((p) => p.items)
        .filter((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'shape')
        .pop();
      if (ill) setActiveIllustrationId(ill.id);
      setIsDrawingActive(true);
      setIsChartActive(false);
      setIsSmartArtActive(false);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertDrawing: async (dataUrl: string, width?: number, height?: number, drawingData?: any) => {
      const updated = await TauriDocxService.insertDrawing(dataUrl, width, height, drawingData);
      setPages([...updated]);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'drawing');
      if (ill) setActiveIllustrationId(ill.id);
      setIsDrawingActive(true);
      setIsSmartArtActive(false);
      setIsChartActive(false);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      useDocumentStore.getState().refreshHistory();
    },

    insertIcon: async (svgHtml: string) => {
      try {
        let dataUri = '';
        if (svgHtml && svgHtml.includes('<svg')) {
          const match = svgHtml.match(/<svg[\s\S]*?<\/svg>/i);
          if (match) {
            dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(match[0])}`;
          }
        }
        if (!dataUri && svgHtml && svgHtml.startsWith('data:image')) {
          dataUri = svgHtml;
        }

        let updated: PageDisplayList[];
        if (dataUri) {
          updated = await TauriDocxService.insertImage(dataUri, 64, 64);
        } else {
          updated = await TauriDocxService.insertHtml(svgHtml || '★');
        }

        setPages([...updated]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncContentFromPages(updated);
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
      } catch (err) {
        console.warn('insertIcon error:', err);
      }
    },

    updateActiveSmartArt: async (layout?: string, theme?: string) => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.updateActiveSmartArt(layout, theme, activeId);
      setPages(updated);
      if (theme) setSmartArtColorTheme(theme);
      if (layout) setSmartArtLayout(layout as any);
      syncContentFromPages(updated);
    },

    updateSmartArtItems: async (items: SmartArtItem[]) => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.updateSmartArtItems(items, activeId);
      setPages(updated);
      setSmartArtItems(items);
      syncContentFromPages(updated);
    },

    updateActiveChart: async (
      type?: string,
      title?: string,
      showLegend?: boolean,
      legendPos?: string,
      showDataLabels?: boolean,
      widthPt?: number,
      heightPt?: number,
      data?: any
    ) => {
      const updated = await TauriDocxService.updateActiveChart(
        type,
        title,
        showLegend,
        legendPos,
        showDataLabels,
        widthPt,
        heightPt,
        data
      );
      setPages(updated);
    },

    addSmartArtShape: async () => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.addSmartArtShape(activeId);
      setPages(updated);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.id === activeId);
      if (ill?.data?.items) setSmartArtItems(ill.data.items);
      syncContentFromPages(updated);
    },

    promoteSmartArtItem: async () => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.promoteSmartArtItem(activeId);
      setPages(updated);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.id === activeId);
      if (ill?.data?.items) setSmartArtItems(ill.data.items);
      syncContentFromPages(updated);
    },

    demoteSmartArtItem: async () => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.demoteSmartArtItem(activeId);
      setPages(updated);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.id === activeId);
      if (ill?.data?.items) setSmartArtItems(ill.data.items);
      syncContentFromPages(updated);
    },

    resetSmartArt: async () => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.resetSmartArt(activeId);
      setPages(updated);
      setSmartArtLayout('basic_list');
      setSmartArtColorTheme('colorful');
      syncContentFromPages(updated);
    },

    updateActiveDrawing: async (updates?: any) => {
      const activeId = useDocumentStore.getState().activeIllustrationId;
      const updated = await TauriDocxService.updateActiveDrawing(updates, activeId || undefined);
      setPages([...updated]);
      syncContentFromPages(updated);
    },

    insertSignatureLine: async (config: any, width: number = 340, height: number = 136) => {
      const updated = await TauriDocxService.insertSignatureLine(config, width, height);
      setPages([...updated]);
      const inserted = updated
        .flatMap((p) => p.items)
        .filter((it): it is IllustrationItem => it.type === 'Illustration' && it.data?.kind === 'signature_line')
        .pop();
      if (inserted) setActiveIllustrationId(inserted.id);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    updateSignatureLine: async (id: string, config: any) => {
      const updated = await TauriDocxService.updateSignatureLine(id, config);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    deleteActiveIllustration: async () => {
      const activeId = useDocumentStore.getState().activeIllustrationId;
      if (activeId) {
        await handleDeleteIllustration(activeId);
      }
    },

    // Picture Format
    applyPictureStyle: async (styleId: string) => {
      const updated = await TauriDocxService.applyPictureStyle(styleId, imageOverlay?.id);
      setImageOverlay((prev: any) => (prev ? { ...prev, styleId } : null));
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureBorder: async (color: string, width?: number, style?: string) => {
      const updated = await TauriDocxService.applyPictureBorder(color, width, style, imageOverlay?.id);
      setImageOverlay((prev: any) =>
        prev
          ? {
              ...prev,
              borderColor: color,
              borderWidth: width !== undefined ? width : prev.borderWidth,
              borderStyle: style !== undefined ? style : prev.borderStyle,
            }
          : null
      );
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureEffect: async (effectId: string) => {
      const updated = await TauriDocxService.applyPictureEffect(effectId, imageOverlay?.id);
      setImageOverlay((prev: any) => (prev ? { ...prev, effectId } : null));
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureCorrection: async (brightness: number, contrast: number, isDelta: boolean = true) => {
      const updated = await TauriDocxService.applyPictureCorrection(brightness, contrast, imageOverlay?.id, isDelta);
      const curImg = TauriDocxService.getEngine().getImage(imageOverlay?.id);
      setImageOverlay((prev: any) =>
        prev
          ? {
              ...prev,
              brightness: curImg?.brightness ?? 0,
              contrast: curImg?.contrast ?? 0,
            }
          : null
      );
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureColor: async (preset: string) => {
      const updated = await TauriDocxService.applyPictureColor(preset, imageOverlay?.id);
      setImageOverlay((prev: any) => (prev ? { ...prev, colorPreset: preset } : null));
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureArtisticEffect: async (effectId: string) => {
      const updated = await TauriDocxService.applyPictureArtisticEffect(effectId, imageOverlay?.id);
      setImageOverlay((prev: any) => (prev ? { ...prev, artisticEffect: effectId } : null));
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    resetPicture: async () => {
      const updated = await TauriDocxService.resetPicture(imageOverlay?.id);
      setImageOverlay((prev: any) =>
        prev
          ? {
              ...prev,
              styleId: undefined,
              borderColor: undefined,
              borderWidth: 0,
              borderStyle: 'solid',
              effectId: undefined,
              brightness: 0,
              contrast: 0,
              colorPreset: undefined,
              artisticEffect: undefined,
              crop: undefined,
            }
          : null
      );
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    changePicture: async (newSrc: string) => {
      const updated = await TauriDocxService.changePicture(newSrc, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      setImageOverlay((prev: any) => (prev ? { ...prev, src: newSrc } : null));
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setPictureAltText: async (alt: string) => {
      await TauriDocxService.setPictureAltText(alt, imageOverlay?.id);
    },

    setPictureDimensions: async (width?: number, height?: number) => {
      const updated = await TauriDocxService.setPictureDimensions(width, height, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      setImageOverlay((prev: any) => (prev ? { ...prev, width: width ?? prev.width, height: height ?? prev.height } : null));
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureCrop: async (type: string, value?: any) => {
      const updated = await TauriDocxService.applyPictureCrop(type, value, imageOverlay?.id);
      const cropVal = type === 'reset' ? undefined : { type, value };
      setImageOverlay((prev: any) => (prev ? { ...prev, crop: cropVal } : null));
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    deleteImage: handleDeleteImage,
    deletePicture: handleDeleteImage,
  }));

  // Watch for Page Setup metadata changes (Margins, PageSize, Columns)
  useEffect(() => {
    const topTwips = Math.round((metadata.margins?.top ?? 1) * 1440);
    const bottomTwips = Math.round((metadata.margins?.bottom ?? 1) * 1440);
    const leftTwips = Math.round((metadata.margins?.left ?? 1) * 1440);
    const rightTwips = Math.round((metadata.margins?.right ?? 1) * 1440);

    TauriDocxService.setPageSetup(
      metadata.pageSize || 'a4',
      metadata.orientation || 'portrait',
      topTwips,
      bottomTwips,
      leftTwips,
      rightTwips,
      metadata.columns || 1
    ).then((updated) => {
      setPages(updated);
      syncContentFromPages(updated);
    });
  }, [
    metadata.pageSize,
    metadata.orientation,
    metadata.margins,
    metadata.columns,
    syncContentFromPages,
  ]);

  // Watch for Watermark changes
  useEffect(() => {
    if (metadata.watermark) {
      TauriDocxService.setWatermark({
        enabled: metadata.watermark.enabled,
        text: metadata.watermark.text || '',
        font: metadata.watermark.font || 'Calibri',
        fontSize: metadata.watermark.fontSize || 72,
        color: metadata.watermark.color || '#CBD5E1',
        layout: metadata.watermark.layout || 'diagonal',
        opacity: metadata.watermark.opacity ?? 0.15,
      }).then((updated) => setPages(updated));
    }
  }, [metadata.watermark]);

  // Watch for Page Border changes
  useEffect(() => {
    if (metadata.pageBorder) {
      TauriDocxService.setPageBorder({
        ...metadata.pageBorder,
      }).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    }
  }, [metadata.pageBorder, renderPageCanvas]);

  // Watch for Page Number format and position changes
  useEffect(() => {
    if (metadata.pageNumberFormat) {
      const updated = TauriDocxService.setPageNumber(
        metadata.pageNumberFormat,
        metadata.pageNumberPosition || 'right'
      );
      setPages([...updated]);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    }
  }, [metadata.pageNumberFormat, metadata.pageNumberPosition, renderPageCanvas]);

  // Synchronize with external Undo/Redo actions & Reversible Rejection events
  useEffect(() => {
    if (isSecondarySplit) return;
    const handleUndoRedo = async (e?: Event) => {
      const customEvent = e as CustomEvent<{ pages?: PageDisplayList[] }>;
      const pageList = customEvent?.detail?.pages || (await TauriDocxService.getPages(splitTabId));
      setPages([...pageList]);
      syncContentFromPages(pageList, true);
      useDocumentStore.getState().syncCommentsFromEngine(splitTabId);
      const activeCaret = await TauriDocxService.getCaret(splitTabId);
      setCaret(activeCaret);
      syncTableState();
      const fmt = await TauriDocxService.getFormatting(splitTabId);
      syncFormatting(fmt);
      requestAnimationFrame(() => {
        pageList.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) {
            if (renderPageCanvasRef.current) {
              renderPageCanvasRef.current(p, c);
            } else {
              renderPageCanvas(p, c);
            }
          }
        });
      });
    };
    window.addEventListener('native-docx-undo-redo', handleUndoRedo);
    return () => window.removeEventListener('native-docx-undo-redo', handleUndoRedo);
  }, [syncContentFromPages, syncFormatting, renderPageCanvas, splitTabId]);

  // Listen for navigation heading/bookmark caret jumps
  useEffect(() => {
    const handleCaretJump = (e: Event) => {
      const customEvent = e as CustomEvent<{ caret?: CaretRect; targetPage?: number }>;
      if (customEvent.detail?.caret) {
        setCaret(customEvent.detail.caret);
        setIsCaretVisible(true);
        setCurrentPage(customEvent.detail.caret.page_index + 1);
        scrollToCaretRect(customEvent.detail.caret);
        inputRef.current?.focus();
        try {
          TauriDocxService.getFormatting().then((fmt) => {
            syncFormatting(fmt);
          }).catch(() => {});
        } catch {}
      }
    };
    window.addEventListener('native-docx-caret-jump', handleCaretJump);
    return () => window.removeEventListener('native-docx-caret-jump', handleCaretJump);
  }, [syncFormatting, setCurrentPage, scrollToCaretRect]);

  // Watch for Theme, Style Set, Color Palette, Font Pairing, and Paragraph Spacing changes
  // Only apply document-wide rewrites when the active tab's design property actually changes,
  // avoiding unintended font/spacing overwrites on mount, tab switch, or canvas callback updates.
  const prevDesignRef = useRef<{
    docId?: string;
    theme?: string;
    styleSet?: string;
    colorPalette?: string;
    fontPairing?: string;
    paragraphSpacing?: string;
  }>({
    docId: metadata.id,
    theme: metadata.theme,
    styleSet: metadata.styleSet,
    colorPalette: metadata.colorPalette,
    fontPairing: metadata.fontPairing,
    paragraphSpacing: metadata.paragraphSpacing,
  });

  const paintUpdatedPages = (updated: PageDisplayList[]) => {
    setPages([...updated]);
    syncContentFromPagesRef.current(updated);
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvasRef.current(p, c);
      });
    });
  };

  useEffect(() => {
    if (prevDesignRef.current.docId !== metadata.id) {
      prevDesignRef.current = {
        docId: metadata.id,
        theme: metadata.theme,
        styleSet: metadata.styleSet,
        colorPalette: metadata.colorPalette,
        fontPairing: metadata.fontPairing,
        paragraphSpacing: metadata.paragraphSpacing,
      };
      return;
    }
    if (metadata.theme && prevDesignRef.current.theme !== metadata.theme) {
      prevDesignRef.current.theme = metadata.theme;
      TauriDocxService.setTheme(metadata.theme).then(paintUpdatedPages);
    }
  }, [metadata.id, metadata.theme]);

  useEffect(() => {
    if (prevDesignRef.current.docId !== metadata.id) return;
    if (metadata.styleSet && prevDesignRef.current.styleSet !== metadata.styleSet) {
      prevDesignRef.current.styleSet = metadata.styleSet;
      TauriDocxService.setStyleSet(metadata.styleSet).then(paintUpdatedPages);
    }
  }, [metadata.id, metadata.styleSet]);

  useEffect(() => {
    if (prevDesignRef.current.docId !== metadata.id) return;
    if (metadata.colorPalette && prevDesignRef.current.colorPalette !== metadata.colorPalette) {
      prevDesignRef.current.colorPalette = metadata.colorPalette;
      TauriDocxService.setColorPalette(metadata.colorPalette).then(paintUpdatedPages);
    }
  }, [metadata.id, metadata.colorPalette]);

  useEffect(() => {
    if (prevDesignRef.current.docId !== metadata.id) return;
    if (metadata.fontPairing && prevDesignRef.current.fontPairing !== metadata.fontPairing) {
      prevDesignRef.current.fontPairing = metadata.fontPairing;
      TauriDocxService.setFontPairing(metadata.fontPairing).then(paintUpdatedPages);
    }
  }, [metadata.id, metadata.fontPairing]);

  useEffect(() => {
    if (prevDesignRef.current.docId !== metadata.id) return;
    if (metadata.paragraphSpacing && prevDesignRef.current.paragraphSpacing !== metadata.paragraphSpacing) {
      prevDesignRef.current.paragraphSpacing = metadata.paragraphSpacing;
      TauriDocxService.setDocParagraphSpacing(metadata.paragraphSpacing).then(paintUpdatedPages);
    }
  }, [metadata.id, metadata.paragraphSpacing]);

  // Watch for Page Color changes
  useEffect(() => {
    if (metadata.pageColor) {
      TauriDocxService.setPageColor(metadata.pageColor).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvasRef.current(p, c);
          });
        });
      });
    }
  }, [metadata.pageColor]);

  // Watch for Header & Footer changes
  useEffect(() => {
    const updated = TauriDocxService.setHeaderFooter(
      metadata.headerText || '',
      metadata.footerText || '',
      metadata.showHeader ?? false,
      metadata.showFooter ?? false
    );
    setPages([...updated]);
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvasRef.current(p, c);
      });
    });
  }, [
    metadata.headerText,
    metadata.footerText,
    metadata.showHeader,
    metadata.showFooter,
  ]);

  // Watch for Page Number changes
  useEffect(() => {
    const updated = TauriDocxService.setPageNumber(
      metadata.pageNumberFormat || 'none',
      metadata.pageNumberPosition || 'right'
    );
    setPages([...updated]);
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvasRef.current(p, c);
      });
    });
  }, [metadata.pageNumberFormat, metadata.pageNumberPosition]);

  // Read Mode View Layout
  if (isReadMode || viewMode === 'read') {
    const engineHtml = TauriDocxService.getEngine().toHtml();
    const isEngineHtmlValid =
      Boolean(engineHtml) &&
      engineHtml.trim().length > 0 &&
      engineHtml.replace(/<[^>]+>/g, '').trim().length > 0;
    const effectiveContent = isEngineHtmlValid ? engineHtml : (content || engineHtml || '');
    return (
      <ReadModeView
        content={effectiveContent}
        onExitReadMode={() => {
          setReadMode(false);
          useDocumentStore.getState().setViewMode('print');
        }}
      />
    );
  }

  // Web Layout View (Dedicated full-height responsive viewport)
  if (viewMode === 'web') {
    return (
      <div className="flex-1 flex flex-col h-full overflow-hidden transition-colors duration-200 bg-canvas-bg relative">
        {/* Sticky Web Layout Viewport Toolbar */}
        <WebLayoutToolbar
          webViewport={webViewport}
          setWebViewport={setWebViewport}
          onReturnToPrintView={() => useDocumentStore.getState().setViewMode('print')}
        />

        {/* Dedicated Full-Height Scrollable Web Viewport */}
        <div className="flex-1 overflow-y-auto py-8 px-4 flex justify-center">
          <div
            className={`w-full h-fit transition-all duration-200 bg-surface-primary text-surface-text shadow-xl rounded-sm border border-surface-border p-8 sm:p-16 ${
              webViewport === 'mobile'
                ? 'max-w-[440px]'
                : webViewport === 'tablet'
                ? 'max-w-[768px]'
                : webViewport === 'desktop'
                ? 'max-w-[1024px]'
                : 'max-w-5xl'
            }`}
          >
            <div
              ref={webEditorRef}
              contentEditable={!isAiLoading}
              suppressContentEditableWarning
              onInput={handleWebInput}
              onBlur={handleWebBlur}
              className={`web-layout-content doc-html-content focus:outline-none min-h-[500px] text-[15px] leading-relaxed select-text ${
                isAiLoading ? 'pointer-events-none opacity-85' : ''
              }`}
              dangerouslySetInnerHTML={{ __html: webHtmlContent }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Dedicated Outline View
  if (viewMode === 'outline') {
    return (
      <OutlineView
        onClose={() => useDocumentStore.getState().setViewMode('print')}
        onRefresh={() => {
          const eng = TauriDocxService.getEngine(splitTabId);
          if (eng) {
            setPages([...eng.pages]);
            if (!isSecondarySplit) {
              setTotalPages(eng.pages.length);
            }
            syncContentFromPages(eng.pages);
          }
        }}
      />
    );
  }

  // Dedicated Draft View
  if (viewMode === 'draft') {
    return (
      <DraftView
        onClose={() => useDocumentStore.getState().setViewMode('print')}
        onRefresh={() => {
          const eng = TauriDocxService.getEngine(splitTabId);
          if (eng) {
            setPages([...eng.pages]);
            if (!isSecondarySplit) {
              setTotalPages(eng.pages.length);
            }
            syncContentFromPages(eng.pages);
          }
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      id={isSecondarySplit ? "docx-canvas-scroll-container-secondary" : "docx-canvas-scroll-container"}
      className={`docx-canvas-scroll-container flex-1 relative select-none transition-colors duration-200 ${
        pageMovement === 'side-to-side'
          ? 'overflow-auto flex flex-row items-start justify-start py-8 [scroll-snap-type:x_mandatory]'
          : 'overflow-y-auto overflow-x-auto flex flex-col items-center py-8'
      } bg-canvas-bg`}
      style={{
        minHeight: '100%',
        paddingLeft: pageMovement === 'side-to-side' ? 'max(48px, calc(50% - 440px))' : undefined,
        paddingRight: pageMovement === 'side-to-side' ? 'max(48px, calc(50% - 440px))' : undefined,
      }}
      onContextMenu={(e) => {
        const el = e.target as HTMLElement | null;
        if (el?.closest('[data-page-index]') || el?.tagName === 'INPUT' || el?.tagName === 'TEXTAREA') {
          return;
        }
        openWorkspaceMenu(e);
      }}
      onClick={(e) => {
        // If clicking on the canvas background outside page sheets
        if (e.target === e.currentTarget) {
          handleDeselectIllustration();
          if (TauriDocxService.getEngine().isCaretInTable()) {
            const res = TauriDocxService.deselectTable();
            setCaret(res);
            syncTableState();
            setPages([...TauriDocxService.getEngine().pages]);
            setIsCaretVisible(true);
          }
        }
        inputRef.current?.focus();
      }}
    >
      {/* Focus & Typewriter Mode Sticky HUD Pill */}
      {!isSecondarySplit && !isReadMode && <FocusModeCanvasPill />}

      {/* Immersive Learning Tools Header Bar */}
      {isImmersiveLearningActive && (
        <div className="w-full bg-titlebar-bg text-titlebar-text border-b border-titlebar-border px-4 py-2 flex flex-wrap items-center justify-between text-xs shrink-0 mb-4 shadow-md z-30 no-print">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-bold flex items-center gap-1.5">
              <LearningToolsRibbonIcon />
              Learning Tools
            </span>

            {/* Column Width */}
            <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded">
              <span className="text-[11px] text-white/80">Column Width:</span>
              {(['narrow', 'moderate', 'wide'] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setImmersiveColumnWidth(w)}
                  className={`px-2 py-0.5 rounded text-[11px] capitalize cursor-pointer transition ${
                    immersiveColumnWidth === w ? 'bg-white text-[#185ABD] font-bold' : 'hover:bg-white/20'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>

            {/* Page Color */}
            <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded">
              <span className="text-[11px] text-white/80">Page Color:</span>
              <button
                onClick={() => setImmersivePageColor('none')}
                className={`w-4 h-4 rounded-full border border-white cursor-pointer ${immersivePageColor === 'none' ? 'ring-2 ring-amber-400' : ''}`}
                style={{ backgroundColor: '#FFFFFF' }}
                title="White"
              />
              <button
                onClick={() => setImmersivePageColor('sepia')}
                className={`w-4 h-4 rounded-full border border-white cursor-pointer ${immersivePageColor === 'sepia' ? 'ring-2 ring-amber-400' : ''}`}
                style={{ backgroundColor: '#FBF0D9' }}
                title="Sepia"
              />
              <button
                onClick={() => setImmersivePageColor('dark')}
                className={`w-4 h-4 rounded-full border border-white cursor-pointer ${immersivePageColor === 'dark' ? 'ring-2 ring-amber-400' : ''}`}
                style={{ backgroundColor: '#1E1E1E' }}
                title="Inverse"
              />
              <button
                onClick={() => setImmersivePageColor('mint')}
                className={`w-4 h-4 rounded-full border border-white cursor-pointer ${immersivePageColor === 'mint' ? 'ring-2 ring-amber-400' : ''}`}
                style={{ backgroundColor: '#E2F0D9' }}
                title="Soft Mint"
              />
            </div>

            {/* Text Spacing */}
            <button
              onClick={toggleImmersiveTextSpacing}
              className={`px-2.5 py-1 rounded text-xs cursor-pointer transition ${
                immersiveTextSpacing ? 'bg-white text-[#185ABD] font-bold' : 'bg-white/15 hover:bg-white/25'
              }`}
            >
              Text Spacing {immersiveTextSpacing ? 'ON' : 'OFF'}
            </button>

            {/* Syllables */}
            <button
              onClick={toggleImmersiveSyllables}
              className={`px-2.5 py-1 rounded text-xs cursor-pointer transition ${
                immersiveSyllables ? 'bg-white text-[#185ABD] font-bold' : 'bg-white/15 hover:bg-white/25'
              }`}
            >
              Syllables {immersiveSyllables ? 'ON' : 'OFF'}
            </button>

            {/* Read Aloud */}
            <button
              onClick={handleReadAloudToggle}
              className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 ${
                isSpeaking ? 'bg-emerald-400 text-slate-900 animate-pulse' : 'bg-white/20 hover:bg-white/30 text-white'
              }`}
            >
              <span>{isSpeaking ? '⏸ Pause' : '▶ Read Aloud'}</span>
            </button>
          </div>

          <button
            onClick={toggleImmersiveLearning}
            className="px-3 py-1 bg-white hover:bg-slate-100 text-[#185ABD] rounded text-xs font-semibold shadow-xs cursor-pointer transition"
          >
            Close Learning Tools
          </button>
        </div>
      )}

      {/* Floating Side-to-Side Carousel Page Turner Arrows & Status Pill */}
      {pageMovement === 'side-to-side' && (
        <div className="no-print">
          <button
            onClick={() => {
              const prevIdx = Math.max(0, currentPage - 2);
              scrollToSidePage(prevIdx);
            }}
            disabled={currentPage <= 1}
            className={`fixed left-4 top-1/2 -translate-y-1/2 z-30 p-3.5 bg-surface-primary/95 hover:bg-surface-hover shadow-2xl rounded-full border border-surface-border text-surface-text transition ${
              currentPage <= 1
                ? 'opacity-25 cursor-not-allowed pointer-events-none'
                : 'cursor-pointer hover:scale-110 active:scale-95'
            }`}
            title="Previous Page (Side to Side)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              const nextIdx = Math.min(pages.length - 1, currentPage);
              scrollToSidePage(nextIdx);
            }}
            disabled={currentPage >= pages.length}
            className={`fixed right-4 top-1/2 -translate-y-1/2 z-30 p-3.5 bg-surface-primary/95 hover:bg-surface-hover shadow-2xl rounded-full border border-surface-border text-surface-text transition ${
              currentPage >= pages.length
                ? 'opacity-25 cursor-not-allowed pointer-events-none'
                : 'cursor-pointer hover:scale-110 active:scale-95'
            }`}
            title="Next Page (Side to Side)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Floating carousel status indicator pill */}
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 bg-slate-900/85 backdrop-blur-md text-white px-4 py-1.5 rounded-full shadow-2xl border border-white/20 text-xs font-mono">
            <button
              onClick={() => {
                const prevIdx = Math.max(0, currentPage - 2);
                scrollToSidePage(prevIdx);
              }}
              disabled={currentPage <= 1}
              className={`p-1 rounded-full transition ${
                currentPage <= 1
                  ? 'text-white/30 cursor-not-allowed'
                  : 'hover:bg-white/20 text-white/80 hover:text-white cursor-pointer'
              }`}
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="select-none font-semibold px-1">
              Page {currentPage} of {pages.length || totalPages}
            </span>
            <button
              onClick={() => {
                const nextIdx = Math.min(pages.length - 1, currentPage);
                scrollToSidePage(nextIdx);
              }}
              disabled={currentPage >= pages.length}
              className={`p-1 rounded-full transition ${
                currentPage >= pages.length
                  ? 'text-white/30 cursor-not-allowed'
                  : 'hover:bg-white/20 text-white/80 hover:text-white cursor-pointer'
              }`}
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Virtualized High-DPI Page Sheets */}
      <div
        className={
          pageMovement === 'side-to-side'
            ? 'flex flex-row items-center gap-12 shrink-0 my-auto'
            : isMultiPageLayout
            ? 'flex flex-col items-center'
            : 'flex flex-col items-center'
        }
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            handleDeselectIllustration();
            if (TauriDocxService.getEngine().isCaretInTable()) {
              const res = TauriDocxService.deselectTable();
              setCaret(res);
              syncTableState();
              setPages([...TauriDocxService.getEngine().pages]);
              setIsCaretVisible(true);
            }
          }
        }}
        style={{
          transform: `scale(${zoomFactor})`,
          transformOrigin: pageMovement === 'side-to-side' ? 'top center' : 'top center',
          transition: pageMovement === 'side-to-side' ? 'none' : 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1)',
          willChange: 'transform',
          width: isMultiPageLayout ? `${pageWidth * 2 + 64}px` : undefined,
          marginBottom: zoomFactor > 1 && pageMovement !== 'side-to-side' ? `${Math.round(48 * zoomFactor)}px` : undefined,
        }}
      >
        {/* Inner Pages Grid: Capped to strictly 2 pages wide */}
        <div
          className={`relative ${
            pageMovement === 'side-to-side'
              ? 'flex flex-row items-center gap-12'
              : isMultiPageLayout
              ? 'flex flex-row flex-wrap items-start justify-center gap-8 mx-auto'
              : 'flex flex-col items-center gap-8'
          } ${pendingShapeToDraw ? '!cursor-crosshair' : ''}`}
          style={{
            width: isMultiPageLayout ? `${pageWidth * 2 + 64}px` : undefined,
            maxWidth: isMultiPageLayout ? `${pageWidth * 2 + 64}px` : undefined,
            paddingTop:
              isFocusDimEnabled && focusTypewriterCentering && pageMovement !== 'side-to-side'
                ? '30vh'
                : undefined,
            paddingBottom:
              isFocusDimEnabled && focusTypewriterCentering && pageMovement !== 'side-to-side'
                ? '42vh'
                : undefined,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleDeselectIllustration();
              if (TauriDocxService.getEngine().isCaretInTable()) {
                const res = TauriDocxService.deselectTable();
                setCaret(res);
                syncTableState();
                setPages([...TauriDocxService.getEngine().pages]);
                setIsCaretVisible(true);
              }
            }
          }}
        >
        {pages.map((page, idx) => (
          <div
            key={page.page_index}
            id={`page-sheet-${page.page_index}`}
            data-page-index={page.page_index}
            ref={(el) => {
              pageSheetRefs.current[idx] = el;
            }}
            className={`relative shadow-[0_4px_20px_rgba(0,0,0,0.15)] bg-canvas-paper ${
              dropTargetPageIdx === page.page_index ? 'ring-2 ring-[#185ABD] ring-offset-2' : ''
            } ${
              pendingShapeToDraw
                ? '!cursor-crosshair'
                : colDragRef.current || isOverColBorder
                ? 'cursor-col-resize'
                : 'cursor-text'
            } transition-shadow duration-150 shrink-0 ${
              pageMovement === 'side-to-side' ? '[scroll-snap-align:center] [scroll-snap-stop:always]' : ''
            }`}
            style={{
              width: `${page.width_px}px`,
              height: `${page.height_px}px`,
            }}
            onMouseDown={(e) => handleMouseDown(e, page.page_index)}
            onMouseMove={(e) => handleMouseMove(e, page.page_index)}
            onMouseLeave={() => {
              if (!colDragRef.current) {
                hoveredColBorderRef.current = null;
                setIsOverColBorder(false);
              }
            }}
            onClick={(e) => handlePageClick(e, page.page_index)}
            onDoubleClick={(e) => handlePageDoubleClick(e, page.page_index)}
            onContextMenu={(e) => handleContextMenu(e, page.page_index)}
            onDragOver={async (e) => {
              if (e.dataTransfer?.types?.includes('application/x-signet-curly-tag')) {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = 'copy';
                return;
              }
              if (isExternalFileDrag(e.dataTransfer)) {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                setDropTargetPageIdx(page.page_index);
                const hasImgItem = Array.from(e.dataTransfer?.items || []).some(
                  (it) => it.kind === 'file' && it.type.toLowerCase().startsWith('image/')
                );
                if (hasImgItem) {
                  const sheetEl = pageSheetRefs.current[page.page_index];
                  if (sheetEl) {
                    const rect = sheetEl.getBoundingClientRect();
                    const localX = (e.clientX - rect.left) / zoomFactor;
                    const localY = (e.clientY - rect.top) / zoomFactor;
                    try {
                      const hitCaret = await TauriDocxService.hitTest(page.page_index, localX, localY);
                      setCaret(hitCaret);
                      setIsCaretVisible(true);
                    } catch {}
                  }
                }
              }
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setDropTargetPageIdx((cur) => (cur === page.page_index ? null : cur));
              }
            }}
            onDrop={async (e) => {
              setDropTargetPageIdx(null);
              const tagToken = e.dataTransfer?.getData('application/x-signet-curly-tag');
              if (tagToken) {
                e.preventDefault();
                e.stopPropagation();
                window.dispatchEvent(new CustomEvent('signet:file-drop-handled'));
                const sheetEl = pageSheetRefs.current[page.page_index];
                if (sheetEl) {
                  const rect = sheetEl.getBoundingClientRect();
                  const localX = (e.clientX - rect.left) / zoomFactor;
                  const localY = (e.clientY - rect.top) / zoomFactor;
                  try {
                    const hitCaret = await TauriDocxService.hitTest(page.page_index, localX, localY);
                    setCaret(hitCaret);
                  } catch {}
                }
                const res = await TauriDocxService.insertText(tagToken, splitTabId);
                setCaret(res.caret);
                syncTableState();
                setPages(res.pages);
                syncContentFromPages(res.pages, true);
                useDocumentStore.getState().setHasUnsavedChanges(true);
                useDocumentStore.getState().refreshHistory();
                useCurlyTemplatesStore.getState().syncTagsFromContent(TauriDocxService.getEngine(splitTabId).toHtml());
                setIsCaretVisible(true);
                inputRef.current?.focus();
                requestAnimationFrame(() => {
                  res.pages.forEach((p, pageIdx) => {
                    const c = canvasRefs.current[pageIdx];
                    if (c) renderPageCanvas(p, c);
                  });
                });
                return;
              }

              const droppedFiles = Array.from(e.dataTransfer?.files || []);
              const imageFiles = droppedFiles.filter((f) => classifyDroppedFile(f) === 'image');
              if (imageFiles.length === 0) {
                // Let document files (.docx, .md, .txt, .html) bubble up to the global importer
                return;
              }

              e.preventDefault();
              e.stopPropagation();
              window.dispatchEvent(new CustomEvent('signet:file-drop-handled'));

              const sheetEl = pageSheetRefs.current[page.page_index];
              if (sheetEl) {
                const rect = sheetEl.getBoundingClientRect();
                const localX = (e.clientX - rect.left) / zoomFactor;
                const localY = (e.clientY - rect.top) / zoomFactor;
                try {
                  const hitCaret = await TauriDocxService.hitTest(page.page_index, localX, localY);
                  setCaret(hitCaret);
                } catch {}
              }

              for (const imgFile of imageFiles) {
                try {
                  if (imgFile.size === 0) continue;
                  const { src, width, height } = await readImageFileWithFittedSize(imgFile);
                  await performInsertImage(src, width, height);
                } catch (err) {
                  console.warn('Dropped image insertion failed:', err);
                }
              }
              inputRef.current?.focus();
            }}
          >
                {/* Native Hardware-Accelerated 2D Canvas */}
                <canvas
                  ref={(el) => {
                    canvasRefs.current[idx] = el;
                  }}
                  className="absolute inset-0 block pointer-events-none"
                />

                {/* Column Resize Visual Guideline Indicator */}
                {colResizeGuide && colResizeGuide.pageIdx === page.page_index && (
                  <div
                    className="absolute pointer-events-none z-30 flex items-center justify-center no-print"
                    style={{
                      left: `${colResizeGuide.x - 1}px`,
                      top: `${colResizeGuide.top}px`,
                      height: `${colResizeGuide.height}px`,
                      width: '2px',
                      backgroundColor: '#0f6cbd',
                      boxShadow: '0 0 6px rgba(15, 108, 189, 0.75)',
                    }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 px-1 py-0.5 rounded bg-[#0f6cbd] text-white text-[9px] font-sans font-medium whitespace-nowrap shadow-md">
                      ↔
                    </div>
                  </div>
                )}

                {/* AI Output Review: Big Green Box & Floating Action Buttons */}
                {aiPendingDiff &&
                  aiPendingDiff.rects
                    .filter((r) => r.pageIndex === page.page_index)
                    .map((r, rIdx) => {
                      const isNearTop = r.y < 46;
                      return (
                        <div
                          key={`ai-diff-overlay-${r.pageIndex}-${rIdx}`}
                          className="absolute z-30 transition-all duration-200 animate-in fade-in zoom-in-95 pointer-events-none no-print"
                          style={{
                            left: `${r.x}px`,
                            top: `${r.y}px`,
                            width: `${r.width}px`,
                            height: `${r.height}px`,
                          }}
                        >
                          {/* Big Green Box Surrounding the Whole Edited Part */}
                          <div className="w-full h-full rounded-xl border-2 border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/15 shadow-[0_0_20px_rgba(16,185,129,0.22)] ring-2 ring-emerald-400/30 transition-all pointer-events-none" />

                          {/* Floating Controls: Accept & Reject Buttons and AI Badge (shown on top rect) */}
                          {rIdx === 0 && (
                            <div
                              className={`absolute left-0 right-0 flex items-center justify-between px-1 pointer-events-auto select-none z-50 ${
                                isNearTop ? 'top-2 right-2 justify-end gap-2' : '-top-9'
                              }`}
                            >
                              {!isNearTop && (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-700 text-white text-[11px] font-sans font-semibold shadow-md border border-emerald-600">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                                  <span>AI Generated Output</span>
                                </div>
                              )}

                              <div className="flex items-center gap-2 ml-auto shadow-xl rounded-lg p-0.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-emerald-500/40">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    handleAcceptAiDiff();
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-semibold text-xs rounded-md shadow-sm transition-all cursor-pointer"
                                  title="Accept changes (Keep new AI text)"
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  <span>Accept</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    handleRejectAiDiff();
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/80 active:scale-95 text-rose-700 dark:text-rose-300 font-semibold text-xs rounded-md shadow-sm border border-rose-200 dark:border-rose-800 transition-all cursor-pointer"
                                  title="Reject changes (Revert back to previous state)"
                                >
                                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                                  <span>Reject</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                {/* Tracked Revision Word-Style Pinpoint Focus Overlay */}
                {activeRevisionFocus &&
                  activeRevisionFocus.rect &&
                  activeRevisionFocus.rect.pageIndex === page.page_index && (
                    <div
                      className={`absolute pointer-events-none z-30 transition-all duration-200 animate-in fade-in zoom-in-95 ${
                        activeRevisionFocus.type === 'delete'
                          ? 'border-2 border-rose-500 bg-rose-500/15 ring-2 ring-rose-400/40'
                          : activeRevisionFocus.type === 'format'
                          ? 'border-2 border-blue-500 bg-blue-500/15 ring-2 ring-blue-400/40'
                          : 'border-2 border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-400/40'
                      } rounded`}
                      style={{
                        left: `${Math.max(0, activeRevisionFocus.rect.x - 2)}px`,
                        top: `${Math.max(0, activeRevisionFocus.rect.y - 2)}px`,
                        width: `${Math.max(24, activeRevisionFocus.rect.width + 4)}px`,
                        height: `${Math.max(16, activeRevisionFocus.rect.height + 4)}px`,
                      }}
                    >
                      <div
                        className={`absolute -top-6 left-0 px-1.5 py-0.5 rounded text-[10px] font-sans font-semibold shadow-md whitespace-nowrap flex items-center gap-1 z-40 ${
                          activeRevisionFocus.type === 'delete'
                            ? 'bg-rose-600 text-white'
                            : activeRevisionFocus.type === 'format'
                            ? 'bg-blue-600 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {activeRevisionFocus.type === 'delete' ? (
                          <>
                            <span>✗ Deleted</span>
                            <span className="opacity-80 max-w-[120px] truncate">"{activeRevisionFocus.text}"</span>
                          </>
                        ) : activeRevisionFocus.type === 'format' ? (
                          <>
                            <span>✎ Formatted</span>
                            <span className="opacity-80 max-w-[120px] truncate">"{activeRevisionFocus.text}"</span>
                          </>
                        ) : (
                          <>
                            <span>✓ Inserted</span>
                            <span className="opacity-80 max-w-[120px] truncate">"{activeRevisionFocus.text}"</span>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                {/* Document Comments: Single yellow speech icon + toggled floating note with top-left kink and close X */}
                {isCommentsVisible && page.comments && page.comments.map((comment) => (
                  <div key={comment.id} className="no-print">
                    <CanvasCommentItem
                      comment={comment}
                      pageWidth={page.width_px}
                      isOpen={openCommentId === comment.id || activeCommentId === comment.id}
                      onToggleOpen={(id) => {
                        setOpenCommentId(id);
                        setActiveCommentId(id);
                      }}
                      onCommentDeleted={() => {
                        const updated = TauriDocxService.getEngine().pages;
                        setPages([...updated]);
                        syncContentFromPages(updated);
                      }}
                    />
                  </div>
                ))}

                {/* Document Comment Anchor Yellow Highlight Spans */}
                {page.items
                  .filter((it): it is ({ type: 'Text' } & TextItem) => it.type === 'Text' && Boolean(it.comment_id))
                  .map((it, anchorIdx) => {
                    const cMeta = TauriDocxService.getEngine(splitTabId).document.comments?.[it.comment_id!];
                    const isResolved = Boolean(cMeta?.resolved);
                    const isFocused = activeCommentId === it.comment_id || openCommentId === it.comment_id;
                    return (
                      <span
                        key={`comment-anchor-span-${it.comment_id}-${anchorIdx}`}
                        data-comment-anchor-id={it.comment_id}
                        data-testid={`comment-anchor-span-${it.comment_id}`}
                        data-resolved={isResolved ? 'true' : 'false'}
                        className={`doc-comment-anchor-span absolute pointer-events-none rounded-[2px] border-b-2 transition-colors no-print ${
                          isResolved
                            ? 'bg-yellow-200/35 border-amber-400/50 z-15'
                            : isFocused
                            ? 'bg-yellow-300/60 border-amber-600 ring-1 ring-amber-400/70 z-20'
                            : 'bg-yellow-300/40 border-amber-500/80 z-15'
                        }`}
                        style={{
                          left: `${it.x - 1}px`,
                          top: `${it.y - it.font_size_px * 0.85}px`,
                          width: `${it.width_px + 2}px`,
                          height: `${it.font_size_px * 1.15}px`,
                        }}
                      />
                    );
                  })}

                {/* Search Match Overlay Spans (DOM representation for all matches on canvas) */}
                {findMatches && findMatches.length > 0 && findMatches
                  .filter((m) => m.pageIndex === page.page_index)
                  .map((m) => (
                    <span
                      key={`search-span-${m.index}`}
                      data-match-index={m.index}
                      data-active={m.isActive ? 'true' : 'false'}
                      className={`absolute pointer-events-none rounded-[1px] transition-all duration-150 no-print ${
                        m.isActive
                          ? 'bg-amber-400/70 border border-amber-600 ring-1 ring-amber-400 shadow-xs z-25'
                          : 'bg-yellow-300/40 dark:bg-amber-400/25 z-20'
                      }`}
                      style={{
                        left: `${m.x}px`,
                        top: `${m.y}px`,
                        width: `${m.width}px`,
                        height: `${m.height}px`,
                      }}
                    />
                  ))}

                {/* Caret-Tethered Invisible Input Bridge */}
                {caret.page_index === page.page_index && (
                  <textarea
                    ref={inputRef}
                    id="native-docx-caret-input"
                    data-native-docx-caret="true"
                    disabled={isAiLoading}
                    readOnly={isAiLoading}
                    className="native-docx-caret-input absolute opacity-0 resize-none p-0 m-0 border-0 outline-none z-20 cursor-text no-print disabled:pointer-events-none"
                    style={{
                      left: `${caret.x}px`,
                      top: `${caret.y}px`,
                      width: '2px',
                      height: `${caret.height}px`,
                    }}
                    autoFocus
                    tabIndex={0}
                    onKeyDown={handleKeyDown}
                    onInput={handleInput}
                  />
                )}

                {/* Blinking Native Caret (hidden while AI is generating on selection) */}
                {caret.page_index === page.page_index && isCaretVisible && !isAiLoading && (
                  <div
                    className="absolute bg-brand-primary pointer-events-none z-10 no-print"
                    style={{
                      left: `${caret.x}px`,
                      top: `${caret.y}px`,
                      width: '2px',
                      height: `${caret.height}px`,
                    }}
                  />
                )}

                {/* Live Bangla Phonetic Candidate Bar */}
                {isBanglaPluginActive &&
                  caret.page_index === page.page_index &&
                  banglaShowPreview &&
                  banglaPhoneticBuffer &&
                  banglaPhoneticCandidates.length > 0 && (
                    <div
                      data-testid="bangla-phonetic-bar"
                      onMouseDown={(ev) => {
                        ev.preventDefault();
                        ev.stopPropagation();
                      }}
                      className="absolute z-40 no-print bg-surface-primary border border-emerald-500/40 rounded-lg shadow-xl px-2 py-1 flex items-center gap-1.5 text-xs"
                      style={{
                        left: `${Math.max(16, Math.min(page.width_px - 220, caret.x))}px`,
                        top: `${Math.min(page.height_px - 42, caret.y + caret.height + 6)}px`,
                      }}
                    >
                      <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                        {banglaPhoneticBuffer}
                      </span>
                      {banglaPhoneticCandidates.slice(0, 3).map((cand, cIdx) => {
                        const isSelectedCand = banglaLastConverted ? cand === banglaLastConverted : cIdx === 0;
                        return (
                          <button
                            key={`${cand}-${cIdx}`}
                            type="button"
                            data-testid={`bangla-phonetic-candidate-${cIdx}`}
                            title={`Choose spelling "${cand}" (Alt+${cIdx + 1})`}
                            onClick={async () => {
                              const updated = await applyPhoneticCandidateChoice(cand, splitTabId);
                              if (updated) {
                                setCaret(updated.caret);
                                syncTableState();
                                setPages([...updated.pages]);
                                syncContentFromPages(updated.pages, true);
                                const cCanvas = canvasRefs.current[updated.caret.page_index];
                                if (cCanvas && updated.pages[updated.caret.page_index]) {
                                  (renderPageCanvasRef.current || renderPageCanvas)(
                                    updated.pages[updated.caret.page_index],
                                    cCanvas
                                  );
                                }
                              }
                              inputRef.current?.focus();
                            }}
                            className={`px-2 py-0.5 rounded transition cursor-pointer flex items-center gap-1 ${
                              isSelectedCand
                                ? 'bg-emerald-600 text-white font-semibold'
                                : 'hover:bg-surface-hover text-surface-text'
                            }`}
                            style={{ fontFamily: `"${banglaActiveFont}", "Noto Sans Bengali", sans-serif` }}
                          >
                            <span className={`text-[9px] font-mono ${isSelectedCand ? 'text-emerald-100' : 'text-surface-text-muted'}`}>
                              {cIdx + 1}
                            </span>
                            <span>{cand}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                {/* Hybrid HTML DOM Illustrations (SmartArt, Chart, Drawing) */}
                {page.items
                  .filter((it): it is IllustrationItem => it.type === 'Illustration')
                  .map((ill) => (
                    <CanvasIllustrationItem
                      key={ill.id}
                      ill={ill}
                      pageIndex={idx}
                      isSelected={selectedIllustrationIds.includes(ill.id) || activeIllustrationId === ill.id}
                      resizingIllustration={resizingIllustration}
                      rotatingState={rotatingState}
                      onSelect={handleSelectIllustration}
                      onDelete={handleDeleteIllustration}
                      onDragStart={handleIllustrationDragStart}
                      onRotateStart={handleIllustrationRotateStart}
                      onResizeStart={handleIllustrationResize}
                    />
                  ))}

                {/* Real-time Inking Overlay & Word Stencil Ruler (Draw Tab Parity) */}
                <DrawingCanvasOverlay
                  pageIndex={idx}
                  width={page.width_px}
                  height={page.height_px}
                  scale={zoomFactor}
                />

                {/* Precision Crosshair Shape Drawing Capture Layer */}
                {pendingShapeToDraw && (
                  <div
                    className="absolute inset-0 z-35 cursor-crosshair"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const startX = (e.clientX - rect.left) / zoomFactor;
                      const startY = (e.clientY - rect.top) / zoomFactor;
                      setDrawingShapePreview({
                        pageIndex: page.page_index,
                        shapeId: pendingShapeToDraw,
                        startX,
                        startY,
                        currentX: startX,
                        currentY: startY,
                      });
                    }}
                  />
                )}

                {/* Real-time Interactive Shape Placement Drag Preview (MS Word Parity) */}
                {drawingShapePreview && drawingShapePreview.pageIndex === page.page_index && (() => {
                  const shapeDef = findShapeDefinition(drawingShapePreview.shapeId) || SHAPE_DEFINITIONS[0];
                  const isLine = Boolean(shapeDef.isLineOnly || shapeDef.category === 'lines' || shapeDef.id.startsWith('line_'));

                  if (isLine) {
                    const sx = drawingShapePreview.startX;
                    const sy = drawingShapePreview.startY;
                    const cx = drawingShapePreview.currentX;
                    const cy = drawingShapePreview.currentY;
                    const len = Math.round(Math.hypot(cx - sx, cy - sy));
                    const angleRad = Math.atan2(cy - sy, cx - sx);
                    let angleDeg = Math.round((angleRad * 180) / Math.PI);
                    if (angleDeg < 0) angleDeg += 360;

                    return (
                      <div className="absolute inset-0 pointer-events-none z-50">
                        <svg className="w-full h-full pointer-events-none overflow-visible">
                          <line
                            x1={sx}
                            y1={sy}
                            x2={cx}
                            y2={cy}
                            stroke="#0078D4"
                            strokeWidth={2.5}
                            strokeLinecap="round"
                          />
                          {/* Start Point Handle */}
                          <circle
                            cx={sx}
                            cy={sy}
                            r={4}
                            fill="#FFFFFF"
                            stroke="#0078D4"
                            strokeWidth={1.75}
                          />
                          {/* End Point Handle */}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={4}
                            fill="#FFFFFF"
                            stroke="#0078D4"
                            strokeWidth={1.75}
                          />
                        </svg>
                        <div
                          className="absolute bg-[#0078D4] text-white text-[10px] font-mono font-semibold px-2 py-0.5 rounded shadow-sm whitespace-nowrap pointer-events-none z-50"
                          style={{
                            left: `${(sx + cx) / 2}px`,
                            top: `${(sy + cy) / 2 - 14}px`,
                            transform: 'translate(-50%, -100%)',
                          }}
                        >
                          L: {len}px · {angleDeg}°
                        </div>
                      </div>
                    );
                  }

                  const rawX = Math.min(drawingShapePreview.startX, drawingShapePreview.currentX);
                  const rawY = Math.min(drawingShapePreview.startY, drawingShapePreview.currentY);
                  let rawW = Math.abs(drawingShapePreview.currentX - drawingShapePreview.startX);
                  let rawH = Math.abs(drawingShapePreview.currentY - drawingShapePreview.startY);
                  const isClick = rawW < 8 && rawH < 8;
                  const previewW = isClick ? shapeDef.defaultWidth : Math.max(16, Math.round(rawW));
                  const previewH = isClick ? shapeDef.defaultHeight : Math.max(16, Math.round(rawH));
                  const previewX = isClick ? Math.max(0, Math.round(drawingShapePreview.startX - previewW / 2)) : Math.round(rawX);
                  const previewY = isClick ? Math.max(0, Math.round(drawingShapePreview.startY - previewH / 2)) : Math.round(rawY);
                  const svgHtml = renderShapeSvg(shapeDef, {
                    width: previewW,
                    height: previewH,
                    fill: 'none',
                    stroke: '#0078D4',
                    strokeWidth: 1.5,
                  });
                  return (
                    <div
                      className="absolute pointer-events-none z-50 transition-none"
                      style={{
                        left: `${previewX}px`,
                        top: `${previewY}px`,
                        width: `${previewW}px`,
                        height: `${previewH}px`,
                      }}
                    >
                      <div
                        className="w-full h-full flex items-center justify-center opacity-90 pointer-events-none"
                        dangerouslySetInnerHTML={{ __html: svgHtml }}
                      />
                      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-[#0078D4] text-white text-[10px] font-mono font-semibold px-2 py-0.5 rounded shadow-sm whitespace-nowrap pointer-events-none">
                        {Math.round(previewW)} × {Math.round(previewH)} px
                      </div>
                    </div>
                  );
                })()}

                {/* SmartArt Interactive Overlay */}
                {smartArtOverlay && smartArtOverlay.pageIndex === idx && (
                  <div className="no-print">
                    <SmartArtOverlay
                      overlay={smartArtOverlay}
                      onResizeStart={() => {}}
                      onToggleTextPane={() => useDocumentStore.getState().setSmartArtTextPaneOpen(true)}
                      onOpenLayoutsGallery={() => useDocumentStore.getState().setSmartArtGalleryOpen(true)}
                      onDelete={() => setSmartArtOverlay(null)}
                    />
                  </div>
                )}

                {/* Image Format Interactive Overlay */}
                {imageOverlay && imageOverlay.pageIndex === idx && (
                  <div className="no-print">
                    <ImageOverlay
                      overlay={imageOverlay}
                      isRotating={Boolean(rotatingState && rotatingState.id === imageOverlay.id)}
                      rotationAngle={(rotatingState && rotatingState.id === imageOverlay.id) ? rotatingState.angle : imageOverlay.rotation}
                      isSnapped={Boolean(rotatingState && rotatingState.id === imageOverlay.id && rotatingState.isSnapped)}
                      onResizeStart={handleImageResizeStart}
                      onDragStart={handleImageDragStart}
                      onRotateStart={handleImageRotateStart}
                      onOpenCrop={() => useDocumentStore.getState().setCropDialogOpen(true)}
                      onOpenPictureFormat={() => useDocumentStore.getState().setActiveTab('picture_format')}
                      onDelete={(id) => handleDeleteImage(id || imageOverlay?.id)}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      {/* Fixed Word-style Proofing & Dictionary Panel */}
      <div className="no-print">
        <SpellingPopover
          spellPopover={spellPopover}
          spellPopoverRef={spellPopoverRef}
          onClose={() => setSpellPopover((p) => ({ ...p, isOpen: false }))}
          onReplaceWord={(word, replacement, all) => {
            TauriDocxService.replaceWord(word, replacement, all);
            replaceDocumentWord(word, replacement, all);
            const updated = TauriDocxService.getEngine().pages;
            setPages([...updated]);
            syncContentFromPages(updated);
            setSpellPopover((p) => ({ ...p, isOpen: false }));
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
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

      {/* Microsoft Word 365 Floating Mini Formatting Toolbar */}
      <MiniFormatToolbar
        position={miniToolbarState.isVisible ? { x: miniToolbarState.x, y: miniToolbarState.y } : null}
        isVisible={miniToolbarState.isVisible}
        onExecuteCommand={handleMiniToolbarExecute}
        onCopyFormatting={handleMiniToolbarCopyFormatting}
        onInsertComment={handleMiniToolbarInsertComment}
        onApplyStyle={handleMiniToolbarApplyStyle}
        onOpenStylesPane={() => useDocumentStore.getState().setStylesPaneOpen(true)}
        onMergeCells={handleMiniToolbarMergeCells}
      />

      {/* Authentic Microsoft Word Context Menu */}
      <WordContextMenu
        isOpen={contextMenu.isOpen}
        x={contextMenu.x}
        y={contextMenu.y}
        target={contextMenu.target}
        pageIndex={contextMenu.pageIndex}
        onClose={() => setContextMenu((prev) => ({ ...prev, isOpen: false }))}
        imageOverlay={imageOverlay}
        misspelledWord={contextMenu.misspelledWord}
        misspelledSuggestions={contextMenu.misspelledSuggestions}
        selectedText={contextMenu.selectedText}
        wordAtCaret={contextMenu.wordAtCaret}
        isTableActive={useDocumentStore.getState().isTableActive}
        canMergeCells={useDocumentStore.getState().canMergeTableCells}
        canSplitCells={useDocumentStore.getState().canSplitTableCell}
        isDocumentProtected={isDocumentProtected}
        onCut={handleContextMenuCut}
        onCopy={handleContextMenuCopy}
        onPaste={handleContextMenuPaste}
        onSelectAll={handleContextMenuSelectAll}
        onApplyFormat={(command, value) => handleMiniToolbarExecute(command, value ? String(value) : undefined)}
        activeFormatting={{
          bold: useDocumentStore.getState().activeFormatting?.bold,
          italic: useDocumentStore.getState().activeFormatting?.italic,
          underline: useDocumentStore.getState().activeFormatting?.underline,
          strikethrough: useDocumentStore.getState().activeFormatting?.strikethrough,
          fontFamily: useDocumentStore.getState().activeFormatting?.fontName,
          fontSize: useDocumentStore.getState().activeFormatting?.fontSize,
          color: useDocumentStore.getState().activeFormatting?.color,
          highlight: useDocumentStore.getState().activeFormatting?.highlight,
          align: useDocumentStore.getState().activeFormatting?.align,
        }}
        onFormatPicture={handleContextMenuFormatPicture}
        onSaveAsPicture={handleContextMenuSaveAsPicture}
        onChangePicture={handleContextMenuChangePicture}
        onBringForward={(toFront) => {
          const activeId = imageOverlay?.id || activeIllustrationId || undefined;
          TauriDocxService.arrangeElementLayer(toFront ? 'front' : 'forward', activeId).then((updated) => {
            setPages([...updated]);
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onSendBackward={(toBack) => {
          const activeId = imageOverlay?.id || activeIllustrationId || undefined;
          TauriDocxService.arrangeElementLayer(toBack ? 'back' : 'backward', activeId).then((updated) => {
            setPages([...updated]);
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onWrapText={(mode) => {
          const activeId = imageOverlay?.id || activeIllustrationId || undefined;
          TauriDocxService.wrapElement(mode, activeId).then((updated) => {
            setPages([...updated]);
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onOpenPictureCrop={() => useDocumentStore.getState().setCropDialogOpen(true)}
        onInsertTableRow={(pos) => {
          TauriDocxService.insertTableRow(pos).then((updated) => {
            setPages([...updated]);
            setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
            syncTableState();
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onInsertTableColumn={(pos) => {
          TauriDocxService.insertTableColumn(pos).then((updated) => {
            setPages([...updated]);
            setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
            syncTableState();
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onDeleteTableRow={() => {
          TauriDocxService.deleteTableRow().then((updated) => {
            setPages([...updated]);
            setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
            syncTableState();
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onDeleteTableColumn={() => {
          TauriDocxService.deleteTableColumn().then((updated) => {
            setPages([...updated]);
            setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
            syncTableState();
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onDeleteTable={() => {
          TauriDocxService.deleteTable().then((updated) => {
            setPages([...updated]);
            setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
            const store = useDocumentStore.getState();
            store.setIsTableActive(false);
            if (store.activeTab === 'table_design') {
              store.setActiveTab('home');
            }
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onMergeCells={() => {
          const updated = TauriDocxService.mergeSelectedCells();
          setPages([...updated]);
          setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
          syncTableState();
          syncContentFromPages(updated);
          requestAnimationFrame(() => {
            updated.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          useDocumentStore.getState().refreshHistory();
        }}
        onSplitCells={() => {
          const updated = TauriDocxService.splitTableCell();
          setPages([...updated]);
          setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
          syncTableState();
          syncContentFromPages(updated);
          requestAnimationFrame(() => {
            updated.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          useDocumentStore.getState().refreshHistory();
        }}
        onSetTableCellAlignment={(align) => {
          TauriDocxService.setTableCellAlignment(align as any).then((updated) => {
            setPages([...updated]);
            setCaret(TauriDocxService.getEngine(splitTabId).getCaretRect());
            syncTableState();
            syncContentFromPages(updated);
            requestAnimationFrame(() => {
              updated.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          });
        }}
        onOpenFontDialog={() => useDocumentStore.getState().setFontDialogOpen(true)}
        onOpenParagraphDialog={() => useDocumentStore.getState().setParagraphDialogOpen(true)}
        onOpenLinkModal={(initialText) => useDocumentStore.getState().setLinkModalOpen(true, undefined, initialText)}
        onOpenCommentModal={() => useDocumentStore.getState().setCommentModalOpen(true)}
        onOpenBookmarkModal={() => useDocumentStore.getState().setBookmarksModalOpen(true)}
        onOpenCaptionDialog={() => useDocumentStore.getState().setCaptionDialogOpen(true)}
        onOpenPageSetupDialog={() => useDocumentStore.getState().setPageSetupDialogOpen(true)}
        onOpenThesaurusDialog={(word) => useDocumentStore.getState().setThesaurusDialogOpen(true, word || '')}
        onOpenSmartLookup={(query) => useDocumentStore.getState().setSmartLookupOpen(true, query || '')}
        onReplaceWord={(word, replacement) => {
          TauriDocxService.replaceWord(word, replacement, false);
          replaceDocumentWord(word, replacement, false);
          const updated = TauriDocxService.getEngine(splitTabId).pages;
          setPages([...updated]);
          syncContentFromPages(updated);
          requestAnimationFrame(() => {
            updated.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
        }}
        onIgnoreOnce={(word) => ignoreOnce(word)}
        onIgnoreAll={(word) => ignoreAll(word)}
        onAddToDictionary={(word) => addToDictionary(word)}
        onExecuteCopilotAction={(action, prompt, label) => {
          const selText = TauriDocxService.getEngine(splitTabId).getSelectedText();
          useDocumentStore.getState().setCopilotOpen(true);
          useCopilotStore.getState().triggerAction({
            id: `ctx-${Date.now()}`,
            action: (action as any) || 'rewrite',
            prompt: prompt || (selText ? `Help me with: ${selText}` : 'Help me draft content'),
            label: label || 'Copilot Assistance',
            autoRun: true,
          });
        }}
      />
      <DesktopContextMenu
        isOpen={workspaceMenu.isOpen}
        x={workspaceMenu.x}
        y={workspaceMenu.y}
        onClose={closeWorkspaceMenu}
        testId="canvas-workspace-context-menu"
        ariaLabel="Canvas Workspace Context Menu"
        items={(() => {
          const store = useDocumentStore.getState();
          const curZoom = store.metadata.zoom || 100;
          return [
            { type: 'header', label: 'Workspace & View' },
            {
              type: 'item',
              id: 'ws-zoom-100',
              label: 'Zoom to 100%',
              checked: curZoom === 100,
              onSelect: () => store.setZoom(100),
            },
            {
              type: 'item',
              id: 'ws-zoom-in',
              label: 'Zoom In (+10%)',
              onSelect: () => store.setZoom(Math.min(200, curZoom + 10)),
            },
            {
              type: 'item',
              id: 'ws-zoom-out',
              label: 'Zoom Out (-10%)',
              onSelect: () => store.setZoom(Math.max(50, curZoom - 10)),
            },
            { type: 'divider' },
            {
              type: 'item',
              id: 'ws-dark-canvas',
              label: 'Dark Canvas Page',
              checked: store.isDarkCanvas,
              onSelect: () => store.toggleDarkCanvas(),
            },
            {
              type: 'item',
              id: 'ws-ruler',
              label: 'Show Ruler',
              checked: store.isRulerVisible,
              onSelect: () => store.toggleRuler(),
            },
            {
              type: 'item',
              id: 'ws-gridlines',
              label: 'Show Gridlines',
              checked: store.isGridlinesVisible,
              onSelect: () => store.toggleGridlines(),
            },
            { type: 'divider' },
            {
              type: 'item',
              id: 'ws-page-setup',
              label: 'Page Setup...',
              onSelect: () => store.setPageSetupDialogOpen(true),
            },
          ];
        })()}
      />
    </div>
  );
}));

DocumentCanvas.displayName = 'DocumentCanvas';
