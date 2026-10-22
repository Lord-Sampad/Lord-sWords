import React, { useState, useEffect } from 'react';
import {
  Save,
  Undo2,
  Redo2,
  Printer,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Wifi,
  WifiOff,
  Minus,
  Square,
  X,
  FileCode2,
  Download,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { exportToPdf } from '../../lib/exportEngine';

export const WindowsTitlebar: React.FC = () => {
  const {
    metadata,
    setTitle,
    saveDocumentLocally,
    hasUnsavedChanges,
    isAutoSaveEnabled,
    toggleAutoSave,
    isAutoSaving,
    autoSaveCountdownSeconds,
    lastAutoSavedAt,
    undo,
    redo,
    canUndo,
    canRedo,
    setDesktopModalOpen,
  } = useDocumentStore();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(metadata.title);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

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

  const handleTitleSubmit = () => {
    if (titleInput.trim()) {
      setTitle(titleInput.trim());
    } else {
      setTitleInput(metadata.title);
    }
    setIsEditingTitle(false);
  };

  const handleWindowAction = (action: 'min' | 'max' | 'close') => {
    if (action === 'max') {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } else if (action === 'min') {
      // Gentle minimize feedback
      window.blur();
    } else if (action === 'close') {
      if (confirm('Are you sure you want to exit DocuWord Pro? Ensure your document is saved.')) {
        window.close();
      }
    }
  };

  return (
    <div className="h-10 bg-[#185ABD] text-white flex items-center justify-between px-2 select-none text-xs border-b border-[#104A9B] shrink-0 no-print">
      {/* Left: Brand Icon, Quick Access Toolbar, and Document Title */}
      <div className="flex items-center gap-2 overflow-hidden">
        {/* Word 365 Logo */}
        <div className="flex items-center gap-1.5 pl-1 pr-2 border-r border-white/20 shrink-0">
          <div className="w-6 h-6 bg-white rounded flex items-center justify-center shadow-sm">
            <span className="text-[#185ABD] font-black text-sm leading-none font-sans">W</span>
          </div>
          <span className="font-semibold text-white tracking-tight hidden sm:inline">DocuWord Pro</span>
        </div>

        {/* Word 365 AutoSave Toggle Switch */}
        <button
          onClick={toggleAutoSave}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-white/15 transition select-none group border border-white/20 shrink-0 cursor-pointer"
          title={`AutoSave is ${isAutoSaveEnabled ? 'ON (Saves every 30s to local storage)' : 'OFF'}. Click to toggle.`}
        >
          <span className="text-[11px] font-semibold text-white/95">AutoSave</span>
          <div
            className={`w-7 h-3.5 rounded-full transition-colors flex items-center p-0.5 ${
              isAutoSaveEnabled ? 'bg-emerald-400 justify-end' : 'bg-white/30 justify-start'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-white shadow-xs" />
          </div>
        </button>

        {/* Quick Access Icons */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => saveDocumentLocally(false)}
            title="Save (Ctrl+S)"
            className="p-1.5 hover:bg-white/15 rounded text-white transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={undo}
            disabled={!canUndo()}
            title="Undo (Ctrl+Z)"
            className={`p-1.5 rounded transition-colors ${
              canUndo() ? 'hover:bg-white/15 text-white' : 'text-white/40 cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo()}
            title="Redo (Ctrl+Y)"
            className={`p-1.5 rounded transition-colors ${
              canRedo() ? 'hover:bg-white/15 text-white' : 'text-white/40 cursor-not-allowed'
            }`}
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => exportToPdf(metadata.title)}
            title="Quick Print (Ctrl+P)"
            className="p-1.5 hover:bg-white/15 rounded text-white transition-colors hidden md:inline-flex"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Document Title Rename Field */}
        <div className="flex items-center gap-2 pl-2">
          {isEditingTitle ? (
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
              autoFocus
              className="bg-white/20 text-white px-2 py-0.5 rounded outline-none border border-white/40 text-xs font-medium max-w-[240px]"
            />
          ) : (
            <button
              onClick={() => setIsEditingTitle(true)}
              title="Click to rename document"
              className="font-medium text-white/95 hover:bg-white/15 px-2 py-0.5 rounded transition truncate max-w-[220px] text-left"
            >
              {metadata.title || 'Untitled Document'}
            </button>
          )}

          {/* Saved Status Indicator */}
          <div className="hidden lg:flex items-center gap-1 text-[11px]">
            {isAutoSaving ? (
              <span className="flex items-center gap-1 text-cyan-200 animate-pulse font-medium">
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Auto-saving...</span>
              </span>
            ) : hasUnsavedChanges ? (
              <span
                className="flex items-center gap-1 text-amber-200 font-medium"
                title={
                  isAutoSaveEnabled
                    ? `Auto-saving in ${autoSaveCountdownSeconds}s to localStorage`
                    : 'Unsaved changes (AutoSave paused)'
                }
              >
                <AlertCircle className="w-3 h-3" />
                <span>
                  {isAutoSaveEnabled ? `Saving in ${autoSaveCountdownSeconds}s` : 'Unsaved'}
                </span>
              </span>
            ) : (
              <span
                className="flex items-center gap-1 text-emerald-200 font-medium"
                title={
                  lastAutoSavedAt
                    ? `Saved to PC at ${new Date(lastAutoSavedAt).toLocaleTimeString()}`
                    : 'Saved to PC'
                }
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>Saved to PC</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Center: Search / Help */}
      <div className="hidden xl:flex items-center justify-center flex-1 max-w-sm px-4">
        <div className="w-full bg-white/15 hover:bg-white/25 transition rounded-md px-3 py-1 flex items-center justify-center text-white/80 cursor-default text-[11px]">
          <span>Search tools, help, or press Ctrl+F...</span>
        </div>
      </div>

      {/* Right: Tauri .exe Badge, Network Status, and Windows Window Controls */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Native Windows .exe Badge */}
        <button
          onClick={() => setDesktopModalOpen(true)}
          className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white px-2.5 py-1 rounded text-[11px] font-medium transition mr-1"
          title="Native Windows Desktop App (.exe) and Rust Tauri packaging"
        >
          <FileCode2 className="w-3 h-3 text-cyan-200" />
          <span>Windows .exe App</span>
        </button>

        {/* Online / Offline status */}
        <div
          className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-white/80"
          title={isOnline ? 'Online (AI Copilot available)' : 'Offline (Word Processor 100% active)'}
        >
          {isOnline ? (
            <Wifi className="w-3 h-3 text-emerald-300" />
          ) : (
            <WifiOff className="w-3 h-3 text-amber-300" />
          )}
          <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        {/* Windows Window Buttons: Minimize, Maximize, Close */}
        <div className="flex items-center ml-1">
          <button
            onClick={() => handleWindowAction('min')}
            className="w-9 h-10 flex items-center justify-center hover:bg-white/15 transition-colors"
            title="Minimize"
          >
            <Minus className="w-3.5 h-3.5 text-white/90" />
          </button>
          <button
            onClick={() => handleWindowAction('max')}
            className="w-9 h-10 flex items-center justify-center hover:bg-white/15 transition-colors"
            title="Maximize"
          >
            <Square className="w-3 h-3 text-white/90" />
          </button>
          <button
            onClick={() => handleWindowAction('close')}
            className="w-10 h-10 flex items-center justify-center hover:bg-rose-600 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
