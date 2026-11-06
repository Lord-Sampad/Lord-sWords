import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import {
  ReadModeRibbonIcon,
  PrintLayoutRibbonIcon,
  WebLayoutRibbonIcon,
  OutlineViewRibbonIcon,
  DraftViewRibbonIcon,
  LearningToolsRibbonIcon,
  PageMovementVerticalRibbonIcon,
  PageMovementSideBySideRibbonIcon,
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
    isSynchronousScrolling,
    toggleSynchronousScrolling,
    setSplitRatio,
    isMacrosDialogOpen,
    setMacrosDialogOpen,
    metadata,
    recentDocuments,
    loadDocument,
    content,
  } = useDocumentStore();

  // Local fallback if activeMenu / toggleMenu not provided
  const [localSwitchWindowsOpen, setLocalSwitchWindowsOpen] = useState(false);
  const [localMacrosMenuOpen, setLocalMacrosMenuOpen] = useState(false);

  const switchWindowsRef = useRef<HTMLDivElement>(null);
  const macrosMenuRef = useRef<HTMLDivElement>(null);

  const showSwitchWindows =
    activeMenu !== undefined
      ? activeMenu === 'switchWindows'
      : localSwitchWindowsOpen;

  const showMacrosMenu =
    activeMenu !== undefined
      ? activeMenu === 'macros'
      : localMacrosMenuOpen;

  const handleToggleSwitchWindows = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (toggleMenu) {
      toggleMenu('switchWindows');
    } else {
      setLocalSwitchWindowsOpen((prev) => !prev);
      setLocalMacrosMenuOpen(false);
    }
  }, [toggleMenu]);

  const handleToggleMacrosMenu = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (toggleMenu) {
      toggleMenu('macros');
    } else {
      setLocalMacrosMenuOpen((prev) => !prev);
      setLocalSwitchWindowsOpen(false);
    }
  }, [toggleMenu]);

  const handleCloseMenus = useCallback(() => {
    if (closeAllMenus) {
      closeAllMenus();
    }
    setLocalSwitchWindowsOpen(false);
    setLocalMacrosMenuOpen(false);
  }, [closeAllMenus]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        switchWindowsRef.current &&
        !switchWindowsRef.current.contains(target) &&
        macrosMenuRef.current &&
        !macrosMenuRef.current.contains(target)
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
    setZoom(zoom);
    setFitMode('one-page');
  };

  const handleMultiplePages = () => {
    const container = document.getElementById('docx-canvas-scroll-container');
    const w = container ? container.clientWidth - 100 : 816 * 2;
    const zoom = Math.max(10, Math.min(500, Math.round((w / (816 * 2)) * 100)));
    setZoom(zoom);
    setFitMode('multiple-pages');
  };

  const handlePageWidth = () => {
    const container = document.getElementById('docx-canvas-scroll-container');
    const w = container ? container.clientWidth - 80 : 816;
    const zoom = Math.max(10, Math.min(500, Math.round((w / 816) * 100)));
    setZoom(zoom);
    setFitMode('page-width');
  };

  const handleNewWindow = () => {
    window.open(window.location.href, '_blank');
  };

  const handleArrangeAll = () => {
    const container = document.getElementById('docx-canvas-scroll-container');
    if (container) {
      container.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
    setZoom(100);
    setFitMode('custom');
  };

  const handleResetWindowPosition = () => {
    setSplitRatio(50);
  };

  return (
    <div className="flex items-center gap-1.5 h-full px-2 py-0.5 select-none overflow-visible relative text-xs">
      {/* ==================== GROUP 1: VIEWS ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 pr-2.5 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Read Mode */}
          <button
            onClick={() => setViewMode(viewMode === 'read' ? 'print' : 'read')}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[50px] ${
              viewMode === 'read'
                ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600 shadow-2xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title="Read Mode: Maximizes reading space and hides toolbars (Esc to exit)"
          >
            <ReadModeRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">Read<br />Mode</span>
          </button>

          {/* Print Layout */}
          <button
            onClick={() => setViewMode('print')}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[50px] ${
              viewMode === 'print'
                ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600 shadow-2xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title="Print Layout: View document as it will appear on the printed page"
          >
            <PrintLayoutRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">Print<br />Layout</span>
          </button>

          {/* Web Layout */}
          <button
            onClick={() => setViewMode(viewMode === 'web' ? 'print' : 'web')}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[50px] ${
              viewMode === 'web'
                ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600 shadow-2xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title="Web Layout: Continuous responsive webpage layout"
          >
            <WebLayoutRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">Web<br />Layout</span>
          </button>

          {/* Stacked: Outline & Draft */}
          <div className="flex flex-col justify-center gap-1 pl-1">
            <button
              onClick={() => setViewMode(viewMode === 'outline' ? 'print' : 'outline')}
              className={`flex items-center gap-1.5 px-2 py-1 rounded transition cursor-pointer text-left ${
                viewMode === 'outline'
                  ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600'
                  : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title="Outline: View document structure by heading levels"
            >
              <OutlineViewRibbonIcon />
              <span className="text-[10.5px]">Outline</span>
            </button>

            <button
              onClick={() => setViewMode(viewMode === 'draft' ? 'print' : 'draft')}
              className={`flex items-center gap-1.5 px-2 py-1 rounded transition cursor-pointer text-left ${
                viewMode === 'draft'
                  ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600'
                  : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title="Draft: Fast editing mode without page margins or headers"
            >
              <DraftViewRibbonIcon />
              <span className="text-[10.5px]">Draft</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Views</span>
      </div>

      {/* ==================== GROUP 2: IMMERSIVE ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 pr-2.5 shrink-0">
        <div className="flex items-center h-[68px]">
          <button
            onClick={toggleImmersiveLearning}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[56px] ${
              isImmersiveLearningActive
                ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600 shadow-2xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title="Learning Tools / Immersive Reader: Enhances reading fluency with custom column width, syllables, and text-to-speech read aloud"
          >
            <LearningToolsRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">Learning<br />Tools</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Immersive</span>
      </div>

      {/* ==================== GROUP 3: PAGE MOVEMENT ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 pr-2.5 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Vertical */}
          <button
            onClick={() => setPageMovement('vertical')}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[50px] ${
              pageMovement === 'vertical'
                ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600 shadow-2xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title="Vertical: Scroll pages vertically from top to bottom"
          >
            <PageMovementVerticalRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">Vertical</span>
          </button>

          {/* Side to Side */}
          <button
            onClick={() => setPageMovement('side-to-side')}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[50px] ${
              pageMovement === 'side-to-side'
                ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600 shadow-2xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title="Side to Side: Slide pages horizontally side by side like a book"
          >
            <PageMovementSideBySideRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">Side to<br />Side</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Page Movement</span>
      </div>

      {/* ==================== GROUP 4: SHOW ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 pr-3 shrink-0">
        <div className="flex flex-col justify-center gap-1.5 h-[68px]">
          {/* Ruler */}
          <label className="flex items-center gap-1.5 cursor-pointer text-xs select-none hover:text-[#185ABD]">
            <input
              type="checkbox"
              checked={isRulerVisible}
              onChange={toggleRuler}
              className="accent-[#185ABD] w-3.5 h-3.5 rounded"
            />
            <span className="text-[11px] text-slate-700 dark:text-slate-300">Ruler</span>
          </label>

          {/* Gridlines */}
          <label className="flex items-center gap-1.5 cursor-pointer text-xs select-none hover:text-[#185ABD]">
            <input
              type="checkbox"
              checked={isGridlinesVisible}
              onChange={toggleGridlines}
              className="accent-[#185ABD] w-3.5 h-3.5 rounded"
            />
            <span className="text-[11px] text-slate-700 dark:text-slate-300">Gridlines</span>
          </label>

          {/* Navigation Pane */}
          <label className="flex items-center gap-1.5 cursor-pointer text-xs select-none hover:text-[#185ABD]">
            <input
              type="checkbox"
              checked={isNavigationPaneVisible}
              onChange={toggleNavigationPane}
              className="accent-[#185ABD] w-3.5 h-3.5 rounded"
            />
            <span className="text-[11px] text-slate-700 dark:text-slate-300">Navigation Pane</span>
          </label>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Show</span>
      </div>

      {/* ==================== GROUP 5: ZOOM ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 pr-2.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Zoom Dialog Button */}
          <button
            onClick={() => setZoomDialogOpen(true)}
            className="flex flex-col items-center justify-center p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer min-w-[48px]"
            title="Zoom: Open Zoom dialog to specify exact magnification level"
          >
            <ZoomDialogRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">Zoom</span>
          </button>

          {/* 100% */}
          <button
            onClick={() => {
              setZoom(100);
              setFitMode('custom');
            }}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[48px] ${
              metadata.zoom === 100 && fitMode === 'custom'
                ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title="100%: Zoom document to 100% of normal size"
          >
            <Zoom100PercentRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">100%</span>
          </button>

          {/* Stacked: One Page / Multiple Pages / Page Width */}
          <div className="flex flex-col justify-center gap-0.5">
            <button
              onClick={handleOnePage}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded transition cursor-pointer ${
                fitMode === 'one-page'
                  ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold'
                  : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title="One Page: Zoom so that an entire page fits in the window"
            >
              <OnePageRibbonIcon />
              <span className="text-[10px]">One Page</span>
            </button>

            <button
              onClick={handleMultiplePages}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded transition cursor-pointer ${
                fitMode === 'multiple-pages'
                  ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold'
                  : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title="Multiple Pages: Zoom so you can see multiple pages side by side"
            >
              <MultiplePagesRibbonIcon />
              <span className="text-[10px]">Multiple Pages</span>
            </button>

            <button
              onClick={handlePageWidth}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded transition cursor-pointer ${
                fitMode === 'page-width'
                  ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold'
                  : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title="Page Width: Zoom so the width of the page matches the width of the window"
            >
              <PageWidthRibbonIcon />
              <span className="text-[10px]">Page Width</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Zoom</span>
      </div>

      {/* ==================== GROUP 6: WINDOW ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 pr-2.5 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* New Window */}
          <button
            onClick={handleNewWindow}
            className="flex flex-col items-center justify-center p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer min-w-[50px]"
            title="New Window: Open a second window for your document so you can work in different places at the same time"
          >
            <NewWindowRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">New<br />Window</span>
          </button>

          {/* Arrange All */}
          <button
            onClick={handleArrangeAll}
            className="flex flex-col items-center justify-center p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer min-w-[50px]"
            title="Arrange All: Reset and neatly arrange document window position and zoom"
          >
            <ArrangeAllRibbonIcon />
            <span className="text-[10px] mt-1 text-center leading-tight">Arrange<br />All</span>
          </button>

          {/* Split */}
          <button
            onClick={toggleSplitWindow}
            className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[48px] ${
              isSplitWindowActive
                ? 'bg-[#D2D0CE] dark:bg-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold border border-[#A19F9D] dark:border-slate-600 shadow-2xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
            title={isSplitWindowActive ? "Remove Split: Return to single continuous view" : "Split: See two sections of your document at the same time"}
          >
            <SplitWindowRibbonIcon active={isSplitWindowActive} />
            <span className="text-[10px] mt-1 text-center leading-tight">
              {isSplitWindowActive ? 'Remove\nSplit' : 'Split'}
            </span>
          </button>

          {/* Stacked Window Options */}
          <div className="flex flex-col justify-center gap-0.5">
            {/* View Side by Side */}
            <button
              onClick={() => {
                if (!isSplitWindowActive) toggleSplitWindow();
              }}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
              title="View Side by Side: Compare two sections of the document simultaneously"
            >
              <ViewSideBySideRibbonIcon />
              <span className="text-[10px]">View Side by Side</span>
            </button>

            {/* Synchronous Scrolling */}
            <button
              onClick={toggleSynchronousScrolling}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded transition cursor-pointer ${
                isSynchronousScrolling
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-[#185ABD] dark:text-blue-400 font-semibold'
                  : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
              title="Synchronous Scrolling: Synchronize scrolling between two views"
            >
              <SynchronousScrollingRibbonIcon />
              <span className="text-[10px]">Synchronous Scrolling</span>
            </button>

            {/* Reset Window Position */}
            <button
              onClick={handleResetWindowPosition}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
              title="Reset Window Position: Balance split panes equally 50/50"
            >
              <ResetWindowPositionRibbonIcon />
              <span className="text-[10px]">Reset Window Position</span>
            </button>
          </div>

          {/* Switch Windows Dropdown */}
          <div className="relative" ref={switchWindowsRef}>
            <button
              onClick={handleToggleSwitchWindows}
              className={`flex flex-col items-center justify-center p-1 rounded transition cursor-pointer min-w-[52px] ${
                showSwitchWindows
                  ? 'bg-slate-200 dark:bg-slate-700 text-[#185ABD] dark:text-blue-400'
                  : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title="Switch Windows: Switch to another open document window"
            >
              <SwitchWindowsRibbonIcon />
              <div className="flex items-center gap-0.5 mt-1">
                <span className="text-[10px] leading-tight">Switch</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {/* Absolute Overlay Dropdown Menu */}
            {showSwitchWindows && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-md shadow-2xl py-1 w-56 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs"
              >
                <div className="px-3 py-1 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  Current Document
                </div>
                <div className="w-full text-left px-3 py-1.5 bg-blue-50/70 dark:bg-blue-950/40 text-[#185ABD] dark:text-blue-400 flex items-center justify-between font-medium cursor-default">
                  <span className="truncate">1 {metadata.title || 'Document 1'}</span>
                  <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />
                </div>

                {recentDocuments && recentDocuments.length > 0 && (
                  <>
                    <div className="h-px bg-slate-200 dark:bg-slate-700 my-1" />
                    <div className="px-3 py-1 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                      Other Documents
                    </div>
                    {recentDocuments.slice(0, 4).map((doc, idx) => (
                      <button
                        key={doc.id}
                        onClick={() => {
                          handleCloseMenus();
                          loadDocument(doc.title, doc.content || content);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 text-slate-700 dark:text-slate-200 cursor-pointer transition truncate"
                      >
                        <span className="text-slate-400 text-[10px] font-mono">{idx + 2}</span>
                        <span className="truncate">{doc.title}</span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Window</span>
      </div>

      {/* ==================== GROUP 7: MACROS ==================== */}
      <div className="flex flex-col items-center justify-between h-full pr-1 shrink-0 relative" ref={macrosMenuRef}>
        <div className="flex items-center h-[68px]">
          <div className="relative flex items-center rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition">
            <button
              onClick={() => setMacrosDialogOpen(true)}
              className="flex flex-col items-center justify-center p-1 text-slate-700 dark:text-slate-200 cursor-pointer min-w-[48px]"
              title="Macros: View, run, or create automated document macros"
            >
              <MacrosRibbonIcon />
              <span className="text-[10px] mt-1 text-center leading-tight">Macros</span>
            </button>
            <button
              onClick={handleToggleMacrosMenu}
              className={`p-1 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-r text-slate-600 dark:text-slate-300 cursor-pointer self-stretch flex items-center ${
                showMacrosMenu ? 'bg-slate-300 dark:bg-slate-600' : ''
              }`}
              title="Macros Menu"
            >
              <ChevronDown className="w-3 h-3" />
            </button>

            {/* Absolute Overlay Dropdown Menu */}
            {showMacrosMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-md shadow-2xl py-1 w-48 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs"
              >
                <button
                  onClick={() => {
                    handleCloseMenus();
                    setMacrosDialogOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-between cursor-pointer"
                >
                  <span>View Macros...</span>
                  <span className="text-[10px] text-slate-400 font-mono">Alt+F8</span>
                </button>
                <button
                  onClick={() => {
                    handleCloseMenus();
                    setMacrosDialogOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Record Macro...
                </button>
                <div className="h-px bg-slate-200 dark:bg-slate-700 my-1" />
                <div className="px-3 py-1 text-[10px] text-slate-400">
                  Document Automation
                </div>
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Macros</span>
      </div>
    </div>
  );
});

ViewTab.displayName = 'ViewTab';
