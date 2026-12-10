import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronDown, Check, Sun, Moon, Laptop, Plus } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import { TauriDocxService } from '../../../services/tauriDocxService';
import {
  ReadModeRibbonIcon,
  PrintLayoutRibbonIcon,
  WebLayoutRibbonIcon,
  OutlineViewRibbonIcon,
  DraftViewRibbonIcon,
  LearningToolsRibbonIcon,
  PageMovementVerticalRibbonIcon,
  PageMovementSideBySideRibbonIcon,
  SwitchModesRibbonIcon,
  WindowThemeRibbonIcon,
  ZoomDialogRibbonIcon,
  Zoom100PercentRibbonIcon,
  OnePageRibbonIcon,
  MultiplePagesRibbonIcon,
  PageWidthRibbonIcon,
  NewWindowRibbonIcon,
  ArrangeAllRibbonIcon,
  SplitWindowRibbonIcon,
  ViewSideBySideRibbonIcon,
  SynchronousScrollingRibbonIcon,
  ResetWindowPositionRibbonIcon,
  SwitchWindowsRibbonIcon,
  MacrosRibbonIcon,
} from '../../icons/OfficeIcons';
import { MinimalistThemeIcon } from '../../icons/MinimalistThemeIcon';

export interface ViewTabProps {
  activeMenu?: string | null;
  toggleMenu?: (name: string) => void;
  closeAllMenus?: () => void;
}

export const ViewTab: React.FC<ViewTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
}) => {
  const {
    viewMode,
    setViewMode,
    isRulerVisible,
    toggleRuler,
    isGridlinesVisible,
    toggleGridlines,
    isNavigationPaneVisible,
    toggleNavigationPane,
    isImmersiveLearningActive,
    toggleImmersiveLearning,
    pageMovement,
    setPageMovement,
    setZoom,
    setZoomDialogOpen,
    setFitMode,
    fitMode,
    isSplitWindowActive,
    toggleSplitWindow,
    setSplitWindowActive,
    splitOrientation,
    setSplitOrientation,
    isSynchronousScrolling,
    toggleSynchronousScrolling,
    setSplitRatio,
    splitRatio,
    isMacrosDialogOpen,
    setMacrosDialogOpen,
    zoom,
    recentDocuments,
    loadDocument,
    appTheme,
    setAppTheme,
    isDarkCanvas,
    toggleDarkCanvas,
    setDarkCanvas,
    documentTabs = [],
    activeTabId,
    openNewDocumentTab,
    switchDocumentTab,
  } = useDocumentStore(
    useShallow((s) => ({
      viewMode: s.viewMode,
      setViewMode: s.setViewMode,
      isRulerVisible: s.isRulerVisible,
      toggleRuler: s.toggleRuler,
      isGridlinesVisible: s.isGridlinesVisible,
      toggleGridlines: s.toggleGridlines,
      isNavigationPaneVisible: s.isNavigationPaneVisible,
      toggleNavigationPane: s.toggleNavigationPane,
      isImmersiveLearningActive: s.isImmersiveLearningActive,
      toggleImmersiveLearning: s.toggleImmersiveLearning,
      pageMovement: s.pageMovement,
      setPageMovement: s.setPageMovement,
      setZoom: s.setZoom,
      setZoomDialogOpen: s.setZoomDialogOpen,
      setFitMode: s.setFitMode,
      fitMode: s.fitMode,
      isSplitWindowActive: s.isSplitWindowActive,
      toggleSplitWindow: s.toggleSplitWindow,
      setSplitWindowActive: s.setSplitWindowActive,
      splitOrientation: s.splitOrientation,
      setSplitOrientation: s.setSplitOrientation,
      isSynchronousScrolling: s.isSynchronousScrolling,
      toggleSynchronousScrolling: s.toggleSynchronousScrolling,
      setSplitRatio: s.setSplitRatio,
      splitRatio: s.splitRatio,
      isMacrosDialogOpen: s.isMacrosDialogOpen,
      setMacrosDialogOpen: s.setMacrosDialogOpen,
      zoom: s.metadata.zoom,
      recentDocuments: s.recentDocuments,
      loadDocument: s.loadDocument,
      appTheme: s.appTheme,
      setAppTheme: s.setAppTheme,
      isDarkCanvas: s.isDarkCanvas,
      toggleDarkCanvas: s.toggleDarkCanvas,
      setDarkCanvas: s.setDarkCanvas,
      documentTabs: s.documentTabs,
      activeTabId: s.activeTabId,
      openNewDocumentTab: s.openNewDocumentTab,
      switchDocumentTab: s.switchDocumentTab,
    }))
  );
  const metadata = React.useMemo(() => ({ zoom }), [zoom]);

  // Local fallback if activeMenu / toggleMenu not provided
  const [localSwitchWindowsOpen, setLocalSwitchWindowsOpen] = useState(false);
  const [localMacrosMenuOpen, setLocalMacrosMenuOpen] = useState(false);
  const [localWindowThemeOpen, setLocalWindowThemeOpen] = useState(false);
  const [localCanvasThemeOpen, setLocalCanvasThemeOpen] = useState(false);

  const switchWindowsRef = useRef<HTMLDivElement>(null);
  const macrosMenuRef = useRef<HTMLDivElement>(null);
  const windowThemeRef = useRef<HTMLDivElement>(null);
  const canvasThemeRef = useRef<HTMLDivElement>(null);

  const showSwitchWindows =
    activeMenu !== undefined
      ? activeMenu === 'switchWindows'
      : localSwitchWindowsOpen;

  const showMacrosMenu =
    activeMenu !== undefined
      ? activeMenu === 'macros'
      : localMacrosMenuOpen;

  const showWindowThemeMenu =
    activeMenu !== undefined
      ? activeMenu === 'windowTheme'
      : localWindowThemeOpen;

  const showCanvasThemeMenu =
    activeMenu !== undefined
      ? activeMenu === 'canvasTheme'
      : localCanvasThemeOpen;

  const handleToggleWindowThemeMenu = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (toggleMenu) {
      toggleMenu('windowTheme');
    } else {
      setLocalWindowThemeOpen((prev) => !prev);
      setLocalCanvasThemeOpen(false);
      setLocalSwitchWindowsOpen(false);
      setLocalMacrosMenuOpen(false);
    }
  }, [toggleMenu]);

  const handleToggleCanvasThemeMenu = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (toggleMenu) {
      toggleMenu('canvasTheme');
    } else {
      setLocalCanvasThemeOpen((prev) => !prev);
      setLocalWindowThemeOpen(false);
      setLocalSwitchWindowsOpen(false);
      setLocalMacrosMenuOpen(false);
    }
  }, [toggleMenu]);

  const handleToggleSwitchWindows = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (toggleMenu) {
      toggleMenu('switchWindows');
    } else {
      setLocalSwitchWindowsOpen((prev) => !prev);
      setLocalMacrosMenuOpen(false);
      setLocalWindowThemeOpen(false);
      setLocalCanvasThemeOpen(false);
    }
  }, [toggleMenu]);

  const handleToggleMacrosMenu = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (toggleMenu) {
      toggleMenu('macros');
    } else {
      setLocalMacrosMenuOpen((prev) => !prev);
      setLocalSwitchWindowsOpen(false);
      setLocalWindowThemeOpen(false);
      setLocalCanvasThemeOpen(false);
    }
  }, [toggleMenu]);

  const handleCloseMenus = useCallback(() => {
    if (closeAllMenus) {
      closeAllMenus();
    }
    setLocalSwitchWindowsOpen(false);
    setLocalMacrosMenuOpen(false);
    setLocalWindowThemeOpen(false);
    setLocalCanvasThemeOpen(false);
  }, [closeAllMenus]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        switchWindowsRef.current &&
        !switchWindowsRef.current.contains(target) &&
        macrosMenuRef.current &&
        !macrosMenuRef.current.contains(target) &&
        windowThemeRef.current &&
        !windowThemeRef.current.contains(target) &&
        canvasThemeRef.current &&
        !canvasThemeRef.current.contains(target)
      ) {
        handleCloseMenus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleCloseMenus]);

  // Zoom helpers - view only, do not change document content or dirtiness
  const handleOnePage = () => {
    const container = document.getElementById('docx-canvas-scroll-container');
    const h = container ? container.clientHeight - 80 : 1056;
    const zoom = Math.max(10, Math.min(500, Math.round((h / 1056) * 100)));
    setZoom(zoom, true);
    setFitMode('one-page');
  };

  const handleMultiplePages = () => {
    const container = document.getElementById('docx-canvas-scroll-container');
    const w = container ? container.clientWidth - 100 : 816 * 2;
    const zoom = Math.max(10, Math.min(500, Math.round((w / (816 * 2 + 24)) * 100)));
    setZoom(zoom, true);
    setFitMode('multiple-pages');
  };

  const handlePageWidth = () => {
    const container = document.getElementById('docx-canvas-scroll-container');
    const w = container ? container.clientWidth - 80 : 816;
    const zoom = Math.max(10, Math.min(500, Math.round((w / 816) * 100)));
    setZoom(zoom, true);
    setFitMode('page-width');
  };

  const handleNewWindow = () => {
    const newDocId = openNewDocumentTab();
    if (isSplitWindowActive) {
      useDocumentStore.getState().setSecondaryTabId(newDocId);
    }
  };

  const handleArrangeAll = () => {
    if (!isSplitWindowActive) {
      setSplitOrientation('horizontal');
      setSplitWindowActive(true);
    }
    setSplitRatio(50);
    const container1 = document.getElementById('split-pane-1')?.querySelector('#docx-canvas-scroll-container') || document.getElementById('docx-canvas-scroll-container');
    const container2 = document.getElementById('split-pane-2')?.querySelector('#docx-canvas-scroll-container');
    if (container1) (container1 as HTMLElement).scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    if (container2) (container2 as HTMLElement).scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    setZoom(100);
    setFitMode('custom');
  };

  const handleSideBySide = () => {
    if (isSplitWindowActive && splitOrientation === 'vertical') {
      setSplitWindowActive(false);
    } else {
      setSplitOrientation('vertical');
      setSplitWindowActive(true);
      setSplitRatio(50);
      if (!isSynchronousScrolling) {
        toggleSynchronousScrolling();
      }
    }
  };

  const handleSynchronousScrolling = () => {
    if (!isSplitWindowActive) {
      setSplitOrientation('vertical');
      setSplitWindowActive(true);
      setSplitRatio(50);
      if (!isSynchronousScrolling) {
        toggleSynchronousScrolling();
      }
    } else {
      toggleSynchronousScrolling();
    }
  };

  const handleResetWindowPosition = () => {
    setSplitRatio(50);
    const container1 = document.getElementById('split-pane-1')?.querySelector('#docx-canvas-scroll-container') || document.getElementById('docx-canvas-scroll-container');
    const container2 = document.getElementById('split-pane-2')?.querySelector('#docx-canvas-scroll-container');
    if (container1) (container1 as HTMLElement).scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    if (container2) (container2 as HTMLElement).scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex items-center gap-1 h-full px-1.5 py-0.5 select-none overflow-visible relative text-xs">
      {/* ==================== GROUP 1: VIEWS ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border pr-1.5 shrink-0">
        <div className="flex items-center gap-0.5 h-[68px]">
          {/* Read Mode */}
          <button
            onClick={() => setViewMode(viewMode === 'read' ? 'print' : 'read')}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[44px] ${
              viewMode === 'read'
                ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border shadow-2xs'
                : 'hover:bg-ribbon-btn-hover text-ribbon-text'
            }`}
            title="Read Mode: Maximizes reading space and hides toolbars (Esc to exit)"
          >
            <MinimalistThemeIcon iconId="view_read_mode" fallback={<ReadModeRibbonIcon />} />
            <span className="text-[9.5px] mt-0.5 text-center leading-tight">Read<br />Mode</span>
          </button>

          {/* Print Layout */}
          <button
            onClick={() => setViewMode('print')}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[44px] ${
              viewMode === 'print'
                ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border shadow-2xs'
                : 'hover:bg-ribbon-btn-hover text-ribbon-text'
            }`}
            title="Print Layout: View document as it will appear on the printed page"
          >
            <MinimalistThemeIcon iconId="view_print_layout" fallback={<PrintLayoutRibbonIcon />} />
            <span className="text-[9.5px] mt-0.5 text-center leading-tight">Print<br />Layout</span>
          </button>

          {/* Web Layout */}
          <button
            onClick={() => setViewMode(viewMode === 'web' ? 'print' : 'web')}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[44px] ${
              viewMode === 'web'
                ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border shadow-2xs'
                : 'hover:bg-ribbon-btn-hover text-ribbon-text'
            }`}
            title="Web Layout: Continuous responsive webpage layout"
          >
            <MinimalistThemeIcon iconId="view_web_layout" fallback={<WebLayoutRibbonIcon />} />
            <span className="text-[9.5px] mt-0.5 text-center leading-tight">Web<br />Layout</span>
          </button>

          {/* Stacked: Outline & Draft */}
          <div className="flex flex-col justify-center gap-0.5 pl-0.5">
            <button
              onClick={() => setViewMode(viewMode === 'outline' ? 'print' : 'outline')}
              className={`flex items-center gap-1.5 px-1.5 py-1 rounded transition cursor-pointer text-left ${
                viewMode === 'outline'
                  ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="Outline: View document structure by heading levels"
            >
              <MinimalistThemeIcon iconId="view_outline" fallback={<OutlineViewRibbonIcon />} />
              <span className="text-[10px]">Outline</span>
            </button>

            <button
              onClick={() => setViewMode(viewMode === 'draft' ? 'print' : 'draft')}
              className={`flex items-center gap-1.5 px-1.5 py-1 rounded transition cursor-pointer text-left ${
                viewMode === 'draft'
                  ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="Draft: Fast editing mode without page margins or headers"
            >
              <MinimalistThemeIcon iconId="view_draft" fallback={<DraftViewRibbonIcon />} />
              <span className="text-[10px]">Draft</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium mt-auto">Views</span>
      </div>

      {/* ==================== GROUP 2: IMMERSIVE ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border pr-1.5 shrink-0">
        <div className="flex items-center h-[68px]">
          <button
            onClick={toggleImmersiveLearning}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[48px] ${
              isImmersiveLearningActive
                ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border shadow-2xs'
                : 'hover:bg-ribbon-btn-hover text-ribbon-text'
            }`}
            title="Learning Tools / Immersive Reader: Enhances reading fluency with custom column width, syllables, and text-to-speech read aloud"
          >
            <MinimalistThemeIcon iconId="view_learning_tools" fallback={<LearningToolsRibbonIcon />} />
            <span className="text-[9.5px] mt-0.5 text-center leading-tight">Learning<br />Tools</span>
          </button>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium mt-auto">Immersive</span>
      </div>

      {/* ==================== GROUP 3: PAGE MOVEMENT (2-Row Compact Stack) ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border pr-1.5 shrink-0">
        <div className="flex flex-col justify-center gap-0.5 h-[68px]">
          {/* Vertical */}
          <button
            onClick={() => setPageMovement('vertical')}
            className={`flex items-center gap-1.5 px-1.5 py-1 rounded transition cursor-pointer ${
              pageMovement === 'vertical'
                ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border shadow-2xs'
                : 'hover:bg-ribbon-btn-hover text-ribbon-text'
            }`}
            title="Vertical: Scroll pages vertically from top to bottom"
          >
            <span className="w-4 h-4 shrink-0 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
              <MinimalistThemeIcon iconId="view_movement_vertical" fallback={<PageMovementVerticalRibbonIcon />} />
            </span>
            <span className="text-[10px]">Vertical</span>
          </button>

          {/* Side to Side */}
          <button
            onClick={() => {
              setPageMovement('side-to-side');
              const container = document.getElementById('docx-canvas-scroll-container');
              if (container && container.clientHeight > 0) {
                const targetZoom = Math.max(10, Math.min(100, Math.round(((container.clientHeight - 64) / 1056) * 100)));
                if ((metadata.zoom || 100) > targetZoom) {
                  setZoom(targetZoom, true);
                }
              }
            }}
            className={`flex items-center gap-1.5 px-1.5 py-1 rounded transition cursor-pointer ${
              pageMovement === 'side-to-side'
                ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border shadow-2xs'
                : 'hover:bg-ribbon-btn-hover text-ribbon-text'
            }`}
            title="Side to Side: Slide pages horizontally side by side like a book"
          >
            <span className="w-4 h-4 shrink-0 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
              <MinimalistThemeIcon iconId="view_movement_side" fallback={<PageMovementSideBySideRibbonIcon />} />
            </span>
            <span className="text-[10px] whitespace-nowrap">Side to Side</span>
          </button>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium mt-auto">Page Movement</span>
      </div>

      {/* ==================== GROUP 4: DARK MODE & APPEARANCE (2-Row Stack) ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border pr-1.5 shrink-0">
        <div className="flex flex-col justify-center gap-0.5 h-[68px]">
          {/* 1. Switch Modes (Canvas Theme) */}
          <div className="relative" ref={canvasThemeRef}>
            <div className="flex items-center rounded hover:bg-ribbon-btn-hover transition">
              <button
                onClick={toggleDarkCanvas}
                className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded-l transition cursor-pointer ${
                  isDarkCanvas
                    ? 'bg-ribbon-btn-active text-brand-primary font-semibold'
                    : 'text-ribbon-text'
                }`}
                title={isDarkCanvas ? "Canvas Theme: Switch to Light Canvas (White pages)" : "Canvas Theme: Switch to Dark Canvas (Dark pages)"}
              >
                <span className="w-4 h-4 shrink-0 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                  <MinimalistThemeIcon iconId="view_switch_modes" active={isDarkCanvas} fallback={<SwitchModesRibbonIcon active={isDarkCanvas} />} />
                </span>
                <span className="text-[10px] whitespace-nowrap">Switch Modes</span>
              </button>
              <button
                onClick={handleToggleCanvasThemeMenu}
                className={`px-1 py-1 hover:bg-ribbon-btn-active rounded-r text-ribbon-text cursor-pointer flex items-center ${
                  showCanvasThemeMenu ? 'bg-ribbon-btn-active' : ''
                }`}
                title="Canvas Theme Options"
              >
                <ChevronDown className="w-2.5 h-2.5" />
              </button>
            </div>

            {/* Absolute Overlay Dropdown for Canvas Theme */}
            {showCanvasThemeMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-full mt-1 bg-surface-primary text-surface-text border border-surface-border rounded-md shadow-2xl py-1 w-52 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs"
              >
                <div className="px-3 py-1 text-[10px] text-surface-text-muted font-semibold uppercase tracking-wider">
                  Canvas Page Mode
                </div>
                <button
                  onClick={() => {
                    setDarkCanvas(false);
                    handleCloseMenus();
                  }}
                  className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition ${
                    !isDarkCanvas
                      ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                      : 'hover:bg-surface-hover text-surface-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    <span>Light Canvas (White)</span>
                  </div>
                  {!isDarkCanvas && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                </button>
                <button
                  onClick={() => {
                    setDarkCanvas(true);
                    handleCloseMenus();
                  }}
                  className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition ${
                    isDarkCanvas
                      ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                      : 'hover:bg-surface-hover text-surface-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Moon className="w-3.5 h-3.5 text-sky-400" />
                    <span>Dark Canvas (Dark)</span>
                  </div>
                  {isDarkCanvas && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                </button>
              </div>
            )}
          </div>

          {/* 2. Window Theme (Office App Theme) */}
          <div className="relative" ref={windowThemeRef}>
            <button
              onClick={handleToggleWindowThemeMenu}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition cursor-pointer w-full ${
                showWindowThemeMenu
                  ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="Window Theme: Change application window theme (Colorful, Dark, Light, System)"
            >
              <span className="w-4 h-4 shrink-0 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                <MinimalistThemeIcon iconId="view_window_theme" fallback={<WindowThemeRibbonIcon />} />
              </span>
              <span className="text-[10px] whitespace-nowrap">Window Theme</span>
              <ChevronDown className="w-2.5 h-2.5 text-ribbon-text-muted ml-auto" />
            </button>

            {/* Absolute Overlay Dropdown for Window Theme */}
            {showWindowThemeMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-full mt-1 bg-surface-primary text-surface-text border border-surface-border rounded-md shadow-2xl py-1 w-56 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs"
              >
                <div className="px-3 py-1 text-[10px] text-surface-text-muted font-semibold uppercase tracking-wider">
                  Office Window Theme
                </div>

                <button
                  onClick={() => {
                    setAppTheme('colorful');
                    handleCloseMenus();
                  }}
                  className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition ${
                    appTheme === 'colorful'
                      ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                      : 'hover:bg-surface-hover text-surface-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded bg-brand-primary border border-brand-primary/40 shrink-0" />
                    <span>Colorful Light (Word Blue)</span>
                  </div>
                  {appTheme === 'colorful' && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                </button>

                <button
                  onClick={() => {
                    setAppTheme('colorful-dark');
                    handleCloseMenus();
                  }}
                  className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition ${
                    appTheme === 'colorful-dark'
                      ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                      : 'hover:bg-surface-hover text-surface-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded bg-gradient-to-br from-brand-primary via-brand-primary to-[#14171F] border border-brand-primary/50 shrink-0" />
                    <span>Colorful Dark</span>
                  </div>
                  {appTheme === 'colorful-dark' && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                </button>

                <button
                  onClick={() => {
                    setAppTheme('dark');
                    handleCloseMenus();
                  }}
                  className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition ${
                    appTheme === 'dark'
                      ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                      : 'hover:bg-surface-hover text-surface-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Moon className="w-3.5 h-3.5 text-surface-text-muted" />
                    <span>Dark (Black / Charcoal)</span>
                  </div>
                  {appTheme === 'dark' && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                </button>

                <button
                  onClick={() => {
                    setAppTheme('light');
                    handleCloseMenus();
                  }}
                  className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition ${
                    appTheme === 'light'
                      ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                      : 'hover:bg-surface-hover text-surface-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    <span>Light (White)</span>
                  </div>
                  {appTheme === 'light' && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                </button>

                <button
                  onClick={() => {
                    setAppTheme('system');
                    handleCloseMenus();
                  }}
                  className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition ${
                    appTheme === 'system'
                      ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                      : 'hover:bg-surface-hover text-surface-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Laptop className="w-3.5 h-3.5 text-surface-text-muted" />
                    <span>System Setting</span>
                  </div>
                  {appTheme === 'system' && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                </button>
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium mt-auto">Dark Mode</span>
      </div>

      {/* ==================== GROUP 5: SHOW ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border pr-2 shrink-0">
        <div className="flex flex-col justify-center gap-1 h-[68px]">
          {/* Ruler */}
          <label className="flex items-center gap-1.5 cursor-pointer text-xs select-none hover:text-brand-primary">
            <input
              type="checkbox"
              checked={isRulerVisible}
              onChange={toggleRuler}
              className="accent-brand-primary w-3.5 h-3.5 rounded"
            />
            <span className="text-[10.5px] text-ribbon-text">Ruler</span>
          </label>

          {/* Gridlines */}
          <label className="flex items-center gap-1.5 cursor-pointer text-xs select-none hover:text-brand-primary">
            <input
              type="checkbox"
              checked={isGridlinesVisible}
              onChange={toggleGridlines}
              className="accent-brand-primary w-3.5 h-3.5 rounded"
            />
            <span className="text-[10.5px] text-ribbon-text">Gridlines</span>
          </label>

          {/* Navigation Pane */}
          <label className="flex items-center gap-1.5 cursor-pointer text-xs select-none hover:text-brand-primary">
            <input
              type="checkbox"
              checked={isNavigationPaneVisible}
              onChange={toggleNavigationPane}
              className="accent-brand-primary w-3.5 h-3.5 rounded"
            />
            <span className="text-[10.5px] text-ribbon-text whitespace-nowrap">Navigation Pane</span>
          </label>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium mt-auto">Show</span>
      </div>

      {/* ==================== GROUP 6: ZOOM ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border pr-1.5 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Zoom Dialog Button */}
          <button
            onClick={() => setZoomDialogOpen(true)}
            className="flex flex-col items-center justify-center p-1 rounded hover:bg-ribbon-btn-hover text-ribbon-text transition cursor-pointer min-w-[40px]"
            title="Zoom: Open Zoom dialog to specify exact magnification level"
          >
            <MinimalistThemeIcon iconId="view_zoom_dialog" fallback={<ZoomDialogRibbonIcon />} />
            <span className="text-[9.5px] mt-0.5 text-center leading-tight">Zoom</span>
          </button>

          {/* 100% */}
          <button
            onClick={() => {
              setZoom(100);
              setFitMode('custom');
            }}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[38px] ${
              metadata.zoom === 100 && fitMode === 'custom'
                ? 'bg-ribbon-btn-active text-brand-primary font-semibold border border-surface-border'
                : 'hover:bg-ribbon-btn-hover text-ribbon-text'
            }`}
            title="100%: Zoom document to 100% of normal size"
          >
            <MinimalistThemeIcon iconId="view_zoom_100" fallback={<Zoom100PercentRibbonIcon />} />
            <span className="text-[9.5px] mt-0.5 text-center leading-tight">100%</span>
          </button>

          {/* Stacked: One Page / Multiple Pages / Page Width */}
          <div className="flex flex-col justify-center gap-0.5">
            <button
              onClick={handleOnePage}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition cursor-pointer ${
                fitMode === 'one-page'
                  ? 'bg-ribbon-btn-active text-brand-primary font-semibold'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="One Page: Zoom so that an entire page fits in the window"
            >
              <MinimalistThemeIcon iconId="view_one_page" fallback={<OnePageRibbonIcon />} />
              <span className="text-[10px] whitespace-nowrap">One Page</span>
            </button>

            <button
              onClick={handleMultiplePages}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition cursor-pointer ${
                fitMode === 'multiple-pages'
                  ? 'bg-ribbon-btn-active text-brand-primary font-semibold'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="Multiple Pages: Zoom so you can see multiple pages side by side"
            >
              <MinimalistThemeIcon iconId="view_multiple_pages" fallback={<MultiplePagesRibbonIcon />} />
              <span className="text-[10px] whitespace-nowrap">Multiple Pages</span>
            </button>

            <button
              onClick={handlePageWidth}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition cursor-pointer ${
                fitMode === 'page-width'
                  ? 'bg-ribbon-btn-active text-brand-primary font-semibold'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="Page Width: Zoom so the width of the page matches the width of the window"
            >
              <MinimalistThemeIcon iconId="view_page_width" fallback={<PageWidthRibbonIcon />} />
              <span className="text-[10px] whitespace-nowrap">Page Width</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium mt-auto">Zoom</span>
      </div>

      {/* ==================== GROUP 7: WINDOW (Restructured Multi-Column) ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border pr-1.5 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Column 1: Window Setup (New Window, Arrange All, Split) - 3 rows */}
          <div className="flex flex-col justify-center gap-0.5">
            <button
              onClick={handleNewWindow}
              className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-ribbon-btn-hover text-ribbon-text transition cursor-pointer whitespace-nowrap"
              title="New Window: Open a second window for your document so you can work in different places at the same time"
            >
              <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center [&>svg]:w-3.5 [&>svg]:h-3.5">
                <MinimalistThemeIcon iconId="view_new_window" fallback={<NewWindowRibbonIcon />} />
              </span>
              <span className="text-[10px]">New Window</span>
            </button>

            <button
              onClick={handleArrangeAll}
              className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-ribbon-btn-hover text-ribbon-text transition cursor-pointer whitespace-nowrap"
              title="Arrange All: Reset and neatly arrange document window position and zoom"
            >
              <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center [&>svg]:w-3.5 [&>svg]:h-3.5">
                <MinimalistThemeIcon iconId="view_arrange_all" fallback={<ArrangeAllRibbonIcon />} />
              </span>
              <span className="text-[10px]">Arrange All</span>
            </button>

            <button
              onClick={() => {
                setSplitOrientation('horizontal');
                toggleSplitWindow();
              }}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition cursor-pointer whitespace-nowrap ${
                isSplitWindowActive && splitOrientation === 'horizontal'
                  ? 'bg-ribbon-btn-active text-brand-primary font-semibold'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title={isSplitWindowActive && splitOrientation === 'horizontal' ? "Remove Split: Return to single continuous view" : "Split: See two sections of your document horizontally at the same time"}
            >
              <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center [&>svg]:w-3.5 [&>svg]:h-3.5">
                <MinimalistThemeIcon
                  iconId="view_split_window"
                  active={isSplitWindowActive && splitOrientation === 'horizontal'}
                  fallback={<SplitWindowRibbonIcon active={isSplitWindowActive && splitOrientation === 'horizontal'} />}
                />
              </span>
              <span className="text-[10px]">
                {isSplitWindowActive && splitOrientation === 'horizontal' ? 'Remove Split' : 'Split'}
              </span>
            </button>
          </div>

          {/* Column 2: Side-by-Side Comparison (View Side by Side, Sync Scrolling, Reset Position) - 3 rows */}
          <div className="flex flex-col justify-center gap-0.5 pl-0.5">
            <button
              onClick={handleSideBySide}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition cursor-pointer whitespace-nowrap ${
                isSplitWindowActive && splitOrientation === 'vertical'
                  ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="View Side by Side: Compare two sections of the document side by side"
            >
              <MinimalistThemeIcon iconId="view_side_by_side" fallback={<ViewSideBySideRibbonIcon />} />
              <span className="text-[10px]">Side by Side</span>
            </button>

            <button
              onClick={handleSynchronousScrolling}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition cursor-pointer whitespace-nowrap ${
                isSynchronousScrolling
                  ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="Synchronous Scrolling: Synchronize scrolling between two views"
            >
              <MinimalistThemeIcon iconId="view_sync_scrolling" fallback={<SynchronousScrollingRibbonIcon />} />
              <span className="text-[10px]">Sync Scrolling</span>
            </button>

            <button
              onClick={handleResetWindowPosition}
              className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-ribbon-btn-hover text-ribbon-text transition cursor-pointer whitespace-nowrap"
              title="Reset Window Position: Balance split panes equally 50/50"
            >
              <MinimalistThemeIcon iconId="view_reset_position" fallback={<ResetWindowPositionRibbonIcon />} />
              <span className="text-[10px]">Reset Position</span>
            </button>
          </div>

          {/* Column 3: Switch Windows Dropdown */}
          <div className="relative pl-0.5" ref={switchWindowsRef}>
            <button
              onClick={handleToggleSwitchWindows}
              className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[44px] ${
                showSwitchWindows
                  ? 'bg-ribbon-btn-active text-brand-primary'
                  : 'hover:bg-ribbon-btn-hover text-ribbon-text'
              }`}
              title="Switch Windows: Switch to another open document window"
            >
              <MinimalistThemeIcon iconId="view_switch_windows" fallback={<SwitchWindowsRibbonIcon />} />
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[9.5px] leading-tight">Switch</span>
                <ChevronDown className="w-2.5 h-2.5 text-ribbon-text-muted" />
              </div>
            </button>

            {/* Absolute Overlay Dropdown Menu */}
            {showSwitchWindows && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1 bg-surface-primary text-surface-text border border-surface-border rounded-md shadow-2xl py-1 w-64 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs"
              >
                <div className="px-3 py-1 text-[10px] text-surface-text-muted font-semibold uppercase tracking-wider flex items-center justify-between">
                  <span>Open Document Windows ({documentTabs.length})</span>
                </div>
                {documentTabs.map((tab, idx) => {
                  const isActive = tab.id === activeTabId;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        handleCloseMenus();
                        switchDocumentTab(tab.id);
                      }}
                      className={`w-full text-left px-3 py-1.5 flex items-center justify-between font-medium cursor-pointer transition ${
                        isActive
                          ? 'bg-brand-primary/10 text-brand-primary'
                          : 'hover:bg-surface-hover text-surface-text'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span className="text-surface-text-muted text-[10px] font-mono shrink-0">{idx + 1}</span>
                        <span className="truncate">{tab.title || `Document ${idx + 1}`}</span>
                        {tab.hasUnsavedChanges && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" title="Unsaved changes" />
                        )}
                      </div>
                      {isActive && <Check className="w-3.5 h-3.5 text-brand-primary shrink-0 ml-1" />}
                    </button>
                  );
                })}

                <div className="h-px bg-surface-border my-1" />
                <button
                  onClick={() => {
                    handleCloseMenus();
                    openNewDocumentTab();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-surface-hover flex items-center justify-between text-surface-text cursor-pointer transition"
                >
                  <div className="flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5 text-brand-primary" />
                    <span className="font-medium">New Document Tab</span>
                  </div>
                  <span className="text-[10px] text-surface-text-muted font-mono">Ctrl+T</span>
                </button>

                {recentDocuments && recentDocuments.length > 0 && (
                  <>
                    <div className="h-px bg-surface-border my-1" />
                    <div className="px-3 py-1 text-[10px] text-surface-text-muted font-semibold uppercase tracking-wider">
                      Other Documents
                    </div>
                    {recentDocuments.slice(0, 4).map((doc, idx) => (
                      <button
                        key={doc.id}
                        onClick={() => {
                          handleCloseMenus();
                          if (!doc.content || !doc.content.trim()) {
                            useDocumentStore.getState().showMessageBox({
                              title: 'File Not Found',
                              message: `Cannot open "${doc.title}". The file is not present on this device or has been moved, renamed, or deleted.`,
                              type: 'error',
                            });
                            return;
                          }
                          loadDocument(doc.title, doc.content);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-surface-hover flex items-center gap-2 text-surface-text cursor-pointer transition truncate"
                      >
                        <span className="text-surface-text-muted text-[10px] font-mono">{idx + 2}</span>
                        <span className="truncate">{doc.title}</span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium mt-auto">Window</span>
      </div>

      {/* ==================== GROUP 8: MACROS ==================== */}
      <div className="flex flex-col items-center justify-between h-full pr-1 shrink-0 relative" ref={macrosMenuRef}>
        <div className="flex items-center h-[68px]">
          <div className="relative flex items-center rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition">
            <button
              onClick={() => setMacrosDialogOpen(true, 'view')}
              className="flex flex-col items-center justify-center p-1 text-slate-700 dark:text-slate-200 cursor-pointer min-w-[42px]"
              title="Macros: View, run, or create automated document macros"
            >
              <MinimalistThemeIcon iconId="view_macros" fallback={<MacrosRibbonIcon />} />
              <span className="text-[9.5px] mt-0.5 text-center leading-tight">Macros</span>
            </button>
            <button
              onClick={handleToggleMacrosMenu}
              className={`p-1 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-r text-slate-600 dark:text-slate-300 cursor-pointer self-stretch flex items-center ${
                showMacrosMenu ? 'bg-slate-300 dark:bg-slate-600' : ''
              }`}
              title="Macros Menu"
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            {/* Absolute Overlay Dropdown Menu */}
            {showMacrosMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1 bg-surface-primary text-surface-text border border-surface-border rounded-md shadow-2xl py-1 w-48 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs"
              >
                <button
                  onClick={() => {
                    handleCloseMenus();
                    setMacrosDialogOpen(true, 'view');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-surface-hover text-surface-text flex items-center justify-between cursor-pointer"
                >
                  <span>View Macros...</span>
                  <span className="text-[10px] text-surface-text-muted font-mono">Alt+F8</span>
                </button>
                <button
                  onClick={() => {
                    handleCloseMenus();
                    setMacrosDialogOpen(true, 'record');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-surface-hover text-surface-text cursor-pointer"
                >
                  Record Macro...
                </button>
                <div className="h-px bg-surface-border my-1" />
                <div className="px-3 py-1 text-[10px] text-surface-text-muted">
                  Document Automation
                </div>
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium mt-auto">Macros</span>
      </div>
    </div>
  );
});

ViewTab.displayName = 'ViewTab';
