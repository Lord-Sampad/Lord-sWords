import React, { useState, useEffect } from 'react';
import {
  Save,
  Undo2,
  Redo2,
  ChevronDown,
  History,
  Printer,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Wifi,
  WifiOff,
  Search,
  FileCode2,
} from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useDocumentStore } from '../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import { TauriDocxService } from '../../services/tauriDocxService';

export const WindowsTitlebar: React.FC = () => {
  const {
    title,
    filePath,
    setTitle,
    saveDocument,
    saveDocumentLocally,
    hasUnsavedChanges,
    isAutoSaveEnabled,
    toggleAutoSave,
    isAutoSaving,
    isSaving,
    lastAutoSavedAt,
    undo,
    redo,
    undoMultiple,
    redoMultiple,
    canUndo,
    canRedo,
    undoHistory,
    redoHistory,
    refreshHistory,
    setDesktopModalOpen,
    setExitConfirmOpen,
  } = useDocumentStore(
    useShallow((s) => ({
      title: s.metadata.title,
      filePath: s.metadata.filePath,
      setTitle: s.setTitle,
      saveDocument: s.saveDocument,
      saveDocumentLocally: s.saveDocumentLocally,
      hasUnsavedChanges: s.hasUnsavedChanges,
      isAutoSaveEnabled: s.isAutoSaveEnabled,
      toggleAutoSave: s.toggleAutoSave,
      isAutoSaving: s.isAutoSaving,
      isSaving: s.isSaving,
      lastAutoSavedAt: s.lastAutoSavedAt,
      undo: s.undo,
      redo: s.redo,
      undoMultiple: s.undoMultiple,
      redoMultiple: s.redoMultiple,
      canUndo: s.canUndo,
      canRedo: s.canRedo,
      undoHistory: s.undoHistory,
      redoHistory: s.redoHistory,
      refreshHistory: s.refreshHistory,
      setDesktopModalOpen: s.setDesktopModalOpen,
      setExitConfirmOpen: s.setExitConfirmOpen,
    }))
  );
  const metadata = React.useMemo(() => ({ title, filePath }), [title, filePath]);

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(metadata.title);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isMaximized, setIsMaximized] = useState(false);

  // Undo / Redo dropdown history popover states
  const [isUndoMenuOpen, setIsUndoMenuOpen] = useState(false);
  const [isRedoMenuOpen, setIsRedoMenuOpen] = useState(false);
  const [hoveredUndoIndex, setHoveredUndoIndex] = useState<number | null>(null);
  const [hoveredRedoIndex, setHoveredRedoIndex] = useState<number | null>(null);
  const undoContainerRef = React.useRef<HTMLDivElement>(null);
  const redoContainerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTitleInput(metadata.title);
  }, [metadata.title]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    refreshHistory();
    const handleUpdate = () => {
      refreshHistory();
    };
    window.addEventListener('native-docx-undo-redo', handleUpdate);
    window.addEventListener('native-docx-history-changed', handleUpdate);
    return () => {
      window.removeEventListener('native-docx-undo-redo', handleUpdate);
      window.removeEventListener('native-docx-history-changed', handleUpdate);
    };
  }, [refreshHistory]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (undoContainerRef.current && !undoContainerRef.current.contains(e.target as Node)) {
        setIsUndoMenuOpen(false);
      }
      if (redoContainerRef.current && !redoContainerRef.current.contains(e.target as Node)) {
        setIsRedoMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsUndoMenuOpen(false);
        setIsRedoMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Sync window maximization state from Tauri
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        const appWin = getCurrentWindow();
        appWin.isMaximized().then(setIsMaximized).catch(() => {});
        appWin.onResized(() => {
          appWin.isMaximized().then(setIsMaximized).catch(() => {});
        }).then((fn) => {
          unlisten = fn;
        }).catch(() => {});
      } catch {
        // ignore in non-tauri context
      }
    }
    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  const handleTitleSubmit = () => {
    if (titleInput.trim()) {
      setTitle(titleInput.trim());
    } else {
      setTitleInput(metadata.title);
    }
    setIsEditingTitle(false);
  };

  const handleMinimize = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        await getCurrentWindow().minimize();
        return;
      } catch (err) {
        console.warn('Tauri minimize failed:', err);
      }
    }
    window.blur();
  };

  const handleToggleMaximize = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        const appWin = getCurrentWindow();
        await appWin.toggleMaximize();
        const max = await appWin.isMaximized();
        setIsMaximized(max);
        return;
      } catch (err) {
        console.warn('Tauri toggleMaximize failed:', err);
      }
    }
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsMaximized(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsMaximized(false);
    }
  };

  const handleClose = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (hasUnsavedChanges) {
      setExitConfirmOpen(true);
      return;
    }
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        await getCurrentWindow().close();
        return;
      } catch (err) {
        console.warn('Tauri close failed:', err);
      }
    }
    window.close();
  };

  return (
    <div
      data-tauri-drag-region
      onDoubleClick={handleToggleMaximize}
      className="h-8 bg-titlebar-bg text-titlebar-text flex items-center justify-between select-none text-xs border-b border-titlebar-border shrink-0 no-print cursor-default pl-1.5 pr-0 relative z-40 overflow-visible"
    >
      {/* Left: Brand Icon, Quick Access Toolbar, and Document Title */}
      <div className="flex items-center gap-1.5 overflow-visible" data-tauri-drag-region>
        {/* Lord's Word Logo */}
        <div className="flex items-center gap-1.5 pl-0.5 pr-1.5 border-r border-white/20 shrink-0" data-tauri-drag-region>
          <div className="w-5 h-5 flex items-center justify-center shrink-0">
            <img src="/app-icon.png" alt="Lord's Word" className="w-full h-full object-contain filter drop-shadow(0 1px 2px rgba(0,0,0,0.4))" />
          </div>
          <span className="font-semibold text-white text-[11px] tracking-tight hidden sm:inline select-none">Lord's Word</span>
        </div>

        {/* Word 365 AutoSave Toggle Switch */}
        <button
          onClick={toggleAutoSave}
          className="flex items-center gap-1.5 px-1.5 h-5.5 rounded-[3px] bg-black/10 hover:bg-white/15 active:bg-white/25 border border-white/25 hover:border-white/40 transition-colors select-none group shrink-0 cursor-pointer"
          title={`AutoSave is ${isAutoSaveEnabled ? 'ON (Saves every 30s to local storage)' : 'OFF'}. Click to toggle.`}
        >
          <span className="text-[10px] font-medium text-white">AutoSave</span>
          <div
            className={`w-5.5 h-2.5 rounded-full transition-colors flex items-center p-0.5 border ${
              isAutoSaveEnabled ? 'bg-[#107C41] border-emerald-300 justify-end' : 'bg-black/25 border-white/30 justify-start'
            }`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-white shadow-xs" />
          </div>
        </button>

        {/* Quick Access Icons */}
        <div className="flex items-center gap-0.5 shrink-0 overflow-visible relative">
          <button
            onClick={() => {
              saveDocument();
            }}
            title={hasUnsavedChanges ? 'Save (Ctrl+S) - Unsaved changes' : 'Save (Ctrl+S)'}
            className="w-6 h-6 flex items-center justify-center rounded-[3px] border border-transparent hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 transition-colors cursor-pointer relative"
          >
            <Save className="w-3 h-3 text-white" strokeWidth={2.2} />
            {hasUnsavedChanges && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400 ring-1 ring-[#185ABD]" />
            )}
          </button>
          {/* Word 365 Undo Split Button with Dropdown Arrow */}
          <div className="relative flex items-center" ref={undoContainerRef}>
            <button
              onClick={() => undo()}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              className={`h-6 px-1.5 flex items-center justify-center rounded-l-[3px] border border-transparent transition-colors ${
                canUndo
                  ? 'hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 cursor-pointer'
                  : 'text-white/30 cursor-not-allowed'
              }`}
            >
              <Undo2 className="w-3 h-3" strokeWidth={2.2} />
            </button>
            <button
              onClick={async () => {
                await refreshHistory();
                setIsUndoMenuOpen((prev) => !prev);
                setIsRedoMenuOpen(false);
              }}
              title="Undo History - Move back to a point in document"
              className={`h-6 px-0.5 flex items-center justify-center rounded-r-[3px] border-r border-y border-transparent transition-colors hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 cursor-pointer ${
                isUndoMenuOpen ? 'bg-white/20 border-white/25' : ''
              }`}
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            {/* Undo History Dropdown Dialog */}
            {isUndoMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-surface-primary border border-surface-border rounded-md shadow-2xl z-50 w-60 text-surface-text text-xs overflow-hidden animate-in fade-in-50 zoom-in-95 duration-100"
              >
                <div className="bg-surface-secondary px-3 py-1.5 border-b border-surface-border flex items-center justify-between text-[11px] font-semibold text-surface-text">
                  <span className="flex items-center gap-1.5">
                    <History className="w-3 h-3 text-brand-primary" />
                    Undo History
                  </span>
                  <span className="text-[10px] text-surface-text-muted font-normal">
                    {undoHistory.length} {undoHistory.length === 1 ? 'action' : 'actions'}
                  </span>
                </div>

                <div className="max-h-56 overflow-y-auto py-1">
                  {undoHistory.length === 0 ? (
                    <div className="px-3 py-3 text-center text-surface-text-muted text-[11px] italic">
                      No actions to undo
                    </div>
                  ) : (
                    undoHistory.map((item, idx) => {
                      const isHovered = hoveredUndoIndex !== null && idx <= hoveredUndoIndex;
                      return (
                        <button
                          key={item.id || idx}
                          onMouseEnter={() => setHoveredUndoIndex(idx)}
                          onMouseLeave={() => setHoveredUndoIndex(null)}
                          onClick={async () => {
                            await undoMultiple(idx + 1);
                            setIsUndoMenuOpen(false);
                            setHoveredUndoIndex(null);
                          }}
                          className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition-colors text-xs ${
                            isHovered
                              ? 'bg-blue-100/90 dark:bg-blue-900/40 text-brand-primary dark:text-blue-300 font-medium'
                              : 'hover:bg-surface-hover text-surface-text'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="text-[9.5px] text-surface-text-muted ml-2 shrink-0">
                            {idx === 0 ? 'Latest' : `-${idx}`}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {undoHistory.length > 0 && (
                  <div className="bg-surface-secondary px-3 py-1.5 border-t border-surface-border text-center text-[10px] text-brand-primary font-semibold">
                    {hoveredUndoIndex !== null
                      ? `Undo ${hoveredUndoIndex + 1} action${hoveredUndoIndex > 0 ? 's' : ''}`
                      : 'Hover to select point in document'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Word 365 Redo Split Button with Dropdown Arrow */}
          <div className="relative flex items-center" ref={redoContainerRef}>
            <button
              onClick={() => redo()}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              className={`h-6 px-1.5 flex items-center justify-center rounded-l-[3px] border border-transparent transition-colors ${
                canRedo
                  ? 'hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 cursor-pointer'
                  : 'text-white/30 cursor-not-allowed'
              }`}
            >
              <Redo2 className="w-3 h-3" strokeWidth={2.2} />
            </button>
            <button
              onClick={async () => {
                await refreshHistory();
                setIsRedoMenuOpen((prev) => !prev);
                setIsUndoMenuOpen(false);
              }}
              title="Redo History - Move forward to a point in document"
              className={`h-6 px-0.5 flex items-center justify-center rounded-r-[3px] border-r border-y border-transparent transition-colors hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 cursor-pointer ${
                isRedoMenuOpen ? 'bg-white/20 border-white/25' : ''
              }`}
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            {/* Redo History Dropdown Dialog */}
            {isRedoMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-surface-primary border border-surface-border rounded-md shadow-2xl z-50 w-60 text-surface-text text-xs overflow-hidden animate-in fade-in-50 zoom-in-95 duration-100"
              >
                <div className="bg-surface-secondary px-3 py-1.5 border-b border-surface-border flex items-center justify-between text-[11px] font-semibold text-surface-text">
                  <span className="flex items-center gap-1.5">
                    <History className="w-3 h-3 text-brand-primary" />
                    Redo History
                  </span>
                  <span className="text-[10px] text-surface-text-muted font-normal">
                    {redoHistory.length} {redoHistory.length === 1 ? 'action' : 'actions'}
                  </span>
                </div>

                <div className="max-h-56 overflow-y-auto py-1">
                  {redoHistory.length === 0 ? (
                    <div className="px-3 py-3 text-center text-surface-text-muted text-[11px] italic">
                      No actions to redo
                    </div>
                  ) : (
                    redoHistory.map((item, idx) => {
                      const isHovered = hoveredRedoIndex !== null && idx <= hoveredRedoIndex;
                      return (
                        <button
                          key={item.id || idx}
                          onMouseEnter={() => setHoveredRedoIndex(idx)}
                          onMouseLeave={() => setHoveredRedoIndex(null)}
                          onClick={async () => {
                            await redoMultiple(idx + 1);
                            setIsRedoMenuOpen(false);
                            setHoveredRedoIndex(null);
                          }}
                          className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition-colors text-xs ${
                            isHovered
                              ? 'bg-blue-100/90 dark:bg-blue-900/40 text-brand-primary dark:text-blue-300 font-medium'
                              : 'hover:bg-surface-hover text-surface-text'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="text-[9.5px] text-surface-text-muted ml-2 shrink-0">
                            {idx === 0 ? 'Next' : `+${idx}`}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {redoHistory.length > 0 && (
                  <div className="bg-surface-secondary px-3 py-1.5 border-t border-surface-border text-center text-[10px] text-brand-primary font-semibold">
                    {hoveredRedoIndex !== null
                      ? `Redo ${hoveredRedoIndex + 1} action${hoveredRedoIndex > 0 ? 's' : ''}`
                      : 'Hover to select point in document'}
                  </div>
                )}
              </div>
            )}
          </div>
          <button
            onClick={() => {
              import('../../lib/exportEngine').then(({ exportToPdf }) => {
                exportToPdf(metadata.title);
              });
            }}
            title="Quick Print (Ctrl+P)"
            className="w-6 h-6 hidden md:flex items-center justify-center rounded-[3px] border border-transparent hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 transition-colors cursor-pointer"
          >
            <Printer className="w-3 h-3" strokeWidth={2.2} />
          </button>
        </div>

        {/* Divider */}
        <div className="h-3.5 w-px bg-white/20 mx-0.5 shrink-0" data-tauri-drag-region />

        {/* Document Title Rename Field */}
        <div className="flex items-center gap-1.5 pl-0.5">
          {isEditingTitle ? (
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
              autoFocus
              className="bg-white/20 text-white px-1.5 py-0 rounded-[3px] text-[11px] font-medium outline-none border border-white/50 max-w-[200px] h-5.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
            />
          ) : (
            <button
              onClick={() => setIsEditingTitle(true)}
              title="Click to rename document"
              className="font-medium text-white hover:bg-white/15 hover:border-white/25 border border-transparent px-1.5 rounded-[3px] text-[11px] transition-colors truncate max-w-[200px] text-left cursor-pointer h-5.5 flex items-center"
            >
              {metadata.title || 'Untitled document'}
            </button>
          )}

          {/* Saved Status Indicator */}
          <div className="flex items-center gap-1 text-[10px] select-none" data-tauri-drag-region>
            {isAutoSaving || isSaving ? (
              <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 animate-pulse font-medium border border-cyan-400/30">
                <RefreshCw className="w-2.5 h-2.5 animate-spin" strokeWidth={2.2} />
                <span>{isAutoSaving ? 'Auto-saving...' : 'Saving...'}</span>
              </span>
            ) : hasUnsavedChanges ? (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 font-medium border border-amber-400/30"
                title={
                  metadata.filePath
                    ? `Unsaved changes in ${metadata.filePath} (Press Ctrl+S to save)`
                    : 'Unsaved document (Press Ctrl+S to save to disk)'
                }
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                <span>Unsaved</span>
              </span>
            ) : metadata.filePath ? (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-200 font-medium border border-emerald-400/25"
                title={`Saved to disk at ${metadata.filePath}`}
              >
                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-300 shrink-0" strokeWidth={2.2} />
                <span>Saved</span>
              </span>
            ) : lastAutoSavedAt ? (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-200 font-medium border border-blue-400/25"
                title={`Saved locally at ${new Date(lastAutoSavedAt).toLocaleTimeString()}`}
              >
                <CheckCircle2 className="w-2.5 h-2.5 text-blue-300 shrink-0" strokeWidth={2.2} />
                <span>Saved locally</span>
              </span>
            ) : (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 text-white/70 font-medium border border-white/20"
                title="New untitled document (Press Ctrl+S to save to PC)"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white/50 shrink-0" />
                <span>Not saved</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Center: Sleek Word 365 Search / Drag Area */}
      <div className="hidden xl:flex items-center justify-center flex-1 max-w-xs px-3" data-tauri-drag-region>
        <div
          data-tauri-drag-region
          className="w-full bg-black/15 hover:bg-white/15 border border-white/20 hover:border-white/35 transition-colors rounded-[4px] px-2.5 h-5.5 flex items-center gap-1.5 text-white/80 cursor-default text-[10px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.15)]"
        >
          <Search className="w-2.5 h-2.5 text-white/70 shrink-0" strokeWidth={2.2} />
          <span data-tauri-drag-region className="truncate">Search tools, help, or press Ctrl+F...</span>
        </div>
      </div>

      {/* Right: Tauri .exe Badge, Network Status, and Windows Window Controls */}
      <div className="flex items-center shrink-0">
        {/* Native Windows .exe Badge */}
        <button
          onClick={() => setDesktopModalOpen(true)}
          className="flex items-center gap-1 bg-black/15 hover:bg-white/15 text-white px-2 h-5.5 rounded-[3px] text-[10px] font-medium transition-colors mr-1 cursor-pointer border border-white/20 hover:border-white/35"
          title="Native Windows Desktop App (.exe) and Rust Tauri packaging"
        >
          <FileCode2 className="w-2.5 h-2.5 text-cyan-200" strokeWidth={2.2} />
          <span>Windows .exe App</span>
        </button>

        {/* Online / Offline status */}
        <div
          className="flex items-center gap-1 px-1.5 h-5.5 rounded-[3px] text-[10px] text-white/85 select-none mr-1.5"
          title={isOnline ? 'Online (AI Copilot available)' : 'Offline (Word Processor 100% active)'}
          data-tauri-drag-region
        >
          {isOnline ? (
            <Wifi className="w-2.5 h-2.5 text-emerald-300" strokeWidth={2.2} />
          ) : (
            <WifiOff className="w-2.5 h-2.5 text-amber-300" strokeWidth={2.2} />
          )}
          <span className="hidden sm:inline" data-tauri-drag-region>{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        {/* Sharp Windows Window Buttons: Minimize, Maximize/Restore, Close */}
        <div className="flex items-center shrink-0 h-8">
          <button
            onClick={handleMinimize}
            className="w-11 h-8 rounded-none flex items-center justify-center text-white/90 hover:text-white hover:bg-white/15 active:bg-white/25 transition-colors duration-75 cursor-pointer"
            title="Minimize"
          >
            <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" shapeRendering="crispEdges">
              <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
          <button
            onClick={handleToggleMaximize}
            className="w-11 h-8 rounded-none flex items-center justify-center text-white/90 hover:text-white hover:bg-white/15 active:bg-white/25 transition-colors duration-75 cursor-pointer"
            title={isMaximized ? 'Restore Down' : 'Maximize'}
          >
            {isMaximized ? (
              <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1" shapeRendering="crispEdges">
                <path d="M 2.5 0.5 L 9.5 0.5 L 9.5 7.5 L 7.5 7.5 M 7.5 2.5 L 0.5 2.5 L 0.5 9.5 L 7.5 9.5 Z" />
              </svg>
            ) : (
              <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1" shapeRendering="crispEdges">
                <rect x="0.5" y="0.5" width="9" height="9" />
              </svg>
            )}
          </button>
          <button
            onClick={handleClose}
            className="w-11.5 h-8 rounded-none flex items-center justify-center text-white/90 hover:text-white hover:bg-[#C42B1C] active:bg-[#B32719] transition-colors duration-75 cursor-pointer"
            title="Close"
          >
            <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1" strokeLinecap="square">
              <line x1="0.5" y1="0.5" x2="9.5" y2="9.5" />
              <line x1="9.5" y1="0.5" x2="0.5" y2="9.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
