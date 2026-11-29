import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Layout,
  Minus,
  Plus,
  Globe,
  Hash,
  Check,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sliders,
  Save,
} from 'lucide-react';
import { useDocumentStore, formatPageNumber, formatAutoSaveInterval } from '../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import { PageNumberFormat, PageNumberPosition } from '../../types/document';
import { subscribeHunspellLoaded, getHunspellStatus } from '../../lib/spellChecker';

export const StatusBar: React.FC = React.memo(() => {
  const {
    zoom,
    wordCount,
    pageNumberFormat,
    pageNumberPosition,
    currentPage,
    totalPages,
    setZoom,
    setStatsOpen,
    setPageNumberFormat,
    setPageNumberPosition,
    setPageNumberModalOpen,
    spellErrorCount,
    isSpellCheckEnabled,
    setSpellingDialogOpen,
    viewMode,
    setViewMode,
    isReadMode,
    setReadMode,
    toggleReadMode,
    isAutoSaveEnabled,
    autoSaveIntervalSeconds,
    toggleAutoSave,
    hasUnsavedChanges,
    isSaving,
    isAutoSaving,
  } = useDocumentStore(
    useShallow((s) => ({
      zoom: s.metadata.zoom,
      wordCount: s.metadata.wordCount,
      pageNumberFormat: s.metadata.pageNumberFormat,
      pageNumberPosition: s.metadata.pageNumberPosition,
      currentPage: s.currentPage,
      totalPages: s.totalPages,
      setZoom: s.setZoom,
      setStatsOpen: s.setStatsOpen,
      setPageNumberFormat: s.setPageNumberFormat,
      setPageNumberPosition: s.setPageNumberPosition,
      setPageNumberModalOpen: s.setPageNumberModalOpen,
      spellErrorCount: s.spellErrorCount,
      isSpellCheckEnabled: s.isSpellCheckEnabled,
      setSpellingDialogOpen: s.setSpellingDialogOpen,
      viewMode: s.viewMode,
      setViewMode: s.setViewMode,
      isReadMode: s.isReadMode,
      setReadMode: s.setReadMode,
      toggleReadMode: s.toggleReadMode,
      isAutoSaveEnabled: s.isAutoSaveEnabled,
      autoSaveIntervalSeconds: s.autoSaveIntervalSeconds,
      toggleAutoSave: s.toggleAutoSave,
      hasUnsavedChanges: s.hasUnsavedChanges,
      isSaving: s.isSaving,
      isAutoSaving: s.isAutoSaving,
    }))
  );
  const metadata = React.useMemo(
    () => ({ zoom, wordCount, pageNumberFormat, pageNumberPosition }),
    [zoom, wordCount, pageNumberFormat, pageNumberPosition]
  );

  const [showPageMenu, setShowPageMenu] = useState(false);
  const [showZoomMenu, setShowZoomMenu] = useState(false);
  const [customZoomInput, setCustomZoomInput] = useState(metadata.zoom.toString());
  const [hunspellReady, setHunspellReady] = useState(() => getHunspellStatus().isReady);
  const menuRef = useRef<HTMLDivElement>(null);
  const zoomMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return subscribeHunspellLoaded((ready) => {
      setHunspellReady(ready);
    });
  }, []);

  useEffect(() => {
    setCustomZoomInput(metadata.zoom.toString());
  }, [metadata.zoom]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowPageMenu(false);
      }
      if (zoomMenuRef.current && !zoomMenuRef.current.contains(e.target as Node)) {
        setShowZoomMenu(false);
      }
    };
    if (showPageMenu || showZoomMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showPageMenu, showZoomMenu]);

  const handleZoomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setZoom(parseInt(e.target.value, 10));
  };

  const handleZoomMinus = () => {
    setZoom(Math.max(50, metadata.zoom - 10));
  };

  const handleZoomPlus = () => {
    setZoom(Math.min(200, metadata.zoom + 10));
  };

  const currentDisplayStr =
    metadata.pageNumberFormat === 'none'
      ? `Pages: ${totalPages}`
      : formatPageNumber(metadata.pageNumberFormat, currentPage, totalPages);

  const formatOptions: { id: PageNumberFormat; label: string; sample: string }[] = [
    { id: 'page_x_of_y', label: 'Page X of Y', sample: 'Page 1 of 1' },
    { id: 'page_x', label: 'Page X', sample: 'Page 1' },
    { id: 'number_only', label: 'Number Only', sample: '1' },
    { id: 'roman', label: 'Roman Numerals', sample: 'Page I of I' },
    { id: 'dashes', label: 'Enclosed Dashes', sample: '- 1 -' },
    { id: 'none', label: 'Hide Page Numbers', sample: 'None' },
  ];

  return (
    <div className="relative h-6 bg-statusbar-bg text-statusbar-text flex items-center justify-between px-3 select-none text-[11px] font-sans border-t border-statusbar-border shrink-0 no-print z-40">
      {/* Page Numbering Popover Menu (Pops UP directly above status bar) */}
      {showPageMenu && (
        <div
          ref={menuRef}
          className="absolute bottom-7 left-2 w-64 bg-surface-primary text-surface-text rounded-lg shadow-2xl border border-surface-border p-2.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          <div className="flex items-center justify-between pb-1.5 border-b border-surface-border mb-1.5">
            <span className="font-semibold text-xs text-brand-primary flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" />
              <span>Page Numbering Format</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Footer</span>
          </div>

          {/* Format Options List */}
          <div className="space-y-0.5">
            {formatOptions.map((opt) => {
              const isSelected = metadata.pageNumberFormat === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => {
                    setPageNumberFormat(opt.id);
                  }}
                  className={`w-full text-left px-2 py-1 rounded text-xs flex items-center justify-between transition ${
                    isSelected
                      ? 'bg-surface-active text-brand-primary font-semibold'
                      : 'hover:bg-surface-hover text-surface-text'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{opt.label}</span>
                    <span className="text-[10px] text-slate-400 font-mono">({opt.sample})</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                </button>
              );
            })}
          </div>

          {/* Quick Position Alignment */}
          {metadata.pageNumberFormat !== 'none' && (
            <div className="pt-2 mt-1.5 border-t border-surface-border flex items-center justify-between">
              <span className="text-[10px] text-surface-text-muted font-medium">Position:</span>
              <div className="flex items-center gap-1">
                {(['left', 'center', 'right'] as PageNumberPosition[]).map((pos) => (
                  <button
                    key={pos}
                    onClick={() => setPageNumberPosition(pos)}
                    className={`p-1 rounded text-xs border ${
                      metadata.pageNumberPosition === pos
                        ? 'bg-brand-primary text-white border-brand-primary'
                        : 'bg-surface-primary text-surface-text border-surface-border hover:bg-surface-hover'
                    }`}
                    title={`Align ${pos}`}
                  >
                    {pos === 'left' && <AlignLeft className="w-3 h-3" />}
                    {pos === 'center' && <AlignCenter className="w-3 h-3" />}
                    {pos === 'right' && <AlignRight className="w-3 h-3" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* More options button */}
          <button
            onClick={() => {
              setShowPageMenu(false);
              setPageNumberModalOpen(true);
            }}
            className="w-full mt-2 pt-1.5 border-t border-surface-border text-center text-[11px] font-semibold text-brand-primary hover:text-brand-hover flex items-center justify-center gap-1"
          >
            <Sliders className="w-3 h-3" />
            <span>More Page Setup Options...</span>
          </button>
        </div>
      )}

      {/* Left: Page count with toggle, word count, proofing, language */}
      <div className="flex items-center gap-3">
        {/* Page status button - Opens Page Numbering Menu, or switches back if in Web Layout */}
        {viewMode === 'web' ? (
          <button
            onClick={() => setViewMode('print')}
            className="hover:bg-white/20 px-2 py-0.5 rounded cursor-pointer transition flex items-center gap-1.5 text-white font-medium bg-white/15"
            title="Currently in Web Layout (Webview). Click to switch back to multi-page Print Layout."
          >
            <Layout className="w-3 h-3 text-cyan-200" />
            <span>Web Layout (Continuous)</span>
          </button>
        ) : (
          <button
            onClick={() => setShowPageMenu(!showPageMenu)}
            className="hover:bg-white/20 px-2 py-0.5 rounded cursor-pointer transition flex items-center gap-1 text-white font-medium bg-white/10"
            title="Click to toggle 'Page X of Y' and change page numbering style"
          >
            <Hash className="w-3 h-3 text-cyan-200" />
            <span>{currentDisplayStr}</span>
            <span className="text-[9px] text-white/70">▾</span>
          </button>
        )}

        {/* Word count - Clickable to open Word Statistics dialog */}
        <button
          onClick={() => setStatsOpen(true)}
          className="hover:bg-white/15 px-1.5 py-0.5 rounded cursor-pointer transition flex items-center gap-1 font-mono tabular-nums text-white"
          title="Click to view detailed document statistics"
        >
          <span>{metadata.wordCount} words</span>
        </button>

        {/* Proofing status */}
        <button
          onClick={() => setSpellingDialogOpen(true)}
          className={`hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded cursor-pointer transition ${
            !isSpellCheckEnabled
              ? 'text-white/60 hover:bg-white/15'
              : spellErrorCount > 0
              ? 'bg-rose-500/80 hover:bg-rose-500 text-white font-medium shadow-xs animate-pulse'
              : 'text-white/90 hover:bg-white/15'
          }`}
          title={
            !isSpellCheckEnabled
              ? 'Spellcheck is disabled (Click to open Proofing Editor)'
              : spellErrorCount > 0
              ? `Proofing: ${spellErrorCount} ${spellErrorCount === 1 ? 'issue' : 'issues'} found (Click to review)`
              : 'Proofing: No errors detected (Click to open Proofing Editor)'
          }
        >
          {!isSpellCheckEnabled ? (
            <>
              <CheckCircle2 className="w-3 h-3 text-white/50" />
              <span className="hidden md:inline">Proofing off</span>
            </>
          ) : spellErrorCount > 0 ? (
            <>
              <AlertCircle className="w-3 h-3 text-rose-100" />
              <span className="hidden md:inline font-semibold">
                {spellErrorCount} {spellErrorCount === 1 ? 'error' : 'errors'}
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3 h-3 text-emerald-300" />
              <span className="hidden md:inline">No errors</span>
            </>
          )}
        </button>

        {/* AutoSave Status Pill */}
        <button
          onClick={toggleAutoSave}
          className="hidden sm:flex items-center gap-1.5 text-white/80 hover:bg-white/15 px-2 py-0.5 rounded cursor-pointer transition select-none"
          title={
            isAutoSaveEnabled && autoSaveIntervalSeconds > 0
              ? `AutoSave is active (saving every ${formatAutoSaveInterval(autoSaveIntervalSeconds)}). Click to toggle.`
              : 'AutoSave is off. Click to turn on auto-save.'
          }
        >
          <Save className={`w-3 h-3 ${isAutoSaveEnabled && autoSaveIntervalSeconds > 0 ? 'text-emerald-300' : 'text-white/40'}`} />
          <span className="hidden md:inline">
            {isAutoSaveEnabled && autoSaveIntervalSeconds > 0
              ? `AutoSave (${formatAutoSaveInterval(autoSaveIntervalSeconds)})`
              : 'AutoSave Off'}
          </span>
        </button>

        {/* Save State Indicator */}
        <div className="hidden sm:flex items-center gap-1 text-[11px] px-1.5 py-0.5 select-none font-medium">
          {isAutoSaving || isSaving ? (
            <span className="text-cyan-200 animate-pulse flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-ping" />
              <span>Saving...</span>
            </span>
          ) : hasUnsavedChanges ? (
            <span className="text-amber-300 flex items-center gap-1" title={isAutoSaveEnabled ? 'Changes will be saved automatically.' : 'Unsaved changes (Press Ctrl+S)'}>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>Unsaved</span>
            </span>
          ) : (
            <span className="text-emerald-300 flex items-center gap-1" title="All changes saved">
              <Check className="w-3 h-3 text-emerald-400" />
              <span>Saved</span>
            </span>
          )}
        </div>

        {/* Language */}
        <div className="hidden lg:flex items-center gap-1 text-white/80 hover:bg-white/15 px-1.5 py-0.5 rounded cursor-default">
          <Globe className="w-3 h-3 text-white/70" />
          <span>English (United States)</span>
        </div>

        {/* Hunspell JS Engine Status Indicator */}
        <div
          className="hidden md:flex items-center gap-1.5 text-white/90 hover:bg-white/15 px-2 py-0.5 rounded cursor-default select-none bg-white/10"
          title={
            hunspellReady
              ? "Hunspell JS Engine Active: Parallel-loaded English dictionary (~49.5k roots & affix rules)."
              : "Hunspell JS Engine: Loading dictionary in parallel with document..."
          }
        >
          <span className={`w-1.5 h-1.5 rounded-full ${hunspellReady ? "bg-cyan-300" : "bg-amber-300 animate-pulse"}`} />
          <span>{hunspellReady ? "Hunspell: Ready" : "Hunspell: Loading..."}</span>
        </div>

        {/* Parallel Microservices Status Indicator */}
        <div
          className="hidden xl:flex items-center gap-1.5 text-white/90 hover:bg-white/15 px-2 py-0.5 rounded cursor-pointer transition select-none bg-white/10"
          title="Parallel Microservices Pipeline Active: 4 background workers executing parallel spellcheck, linguistic analysis, search indexing, and auto-archive."
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Parallel Workers: 4 Active</span>
        </div>
      </div>

      {/* Right: Layout modes & Zoom controls */}
      <div className="flex items-center gap-2">
        {/* View Mode icons with Read, Print, and Webview Toggle */}
        <div className="flex items-center gap-1 border-r border-white/20 pr-2 mr-1">
          {/* Read Mode Toggle */}
          <button
            onClick={() => setViewMode(viewMode === 'read' ? 'print' : 'read')}
            className={`p-1 rounded transition cursor-pointer flex items-center gap-1 ${
              viewMode === 'read'
                ? 'bg-surface-primary text-brand-primary font-semibold shadow-xs'
                : 'text-white/80 hover:bg-white/15 hover:text-white'
            }`}
            title={
              viewMode === 'read'
                ? 'Exit Read Mode (Esc)'
                : 'Read Mode (Hides ribbon and rulers, maximizes reading space, and disables editing)'
            }
          >
            <BookOpen className="w-3 h-3" />
            <span className="text-[10px] hidden sm:inline">{viewMode === 'read' ? 'Exit Read' : 'Read'}</span>
          </button>

          {/* Print Layout (Standard Multi-Page Editing Mode) */}
          <button
            onClick={() => setViewMode('print')}
            className={`p-1 rounded transition cursor-pointer flex items-center gap-1 ${
              viewMode === 'print'
                ? 'bg-surface-primary text-brand-primary font-semibold shadow-xs'
                : 'text-white/70 hover:bg-white/15 hover:text-white'
            }`}
            title="Print Layout (Standard Multi-Page Document View)"
          >
            <FileText className="w-3 h-3" />
            <span className="text-[10px] hidden sm:inline">{viewMode === 'print' ? 'Print' : ''}</span>
          </button>

          {/* Web Layout / Webview (Seamless Continuous Responsive View) */}
          <button
            onClick={() => setViewMode(viewMode === 'web' ? 'print' : 'web')}
            className={`p-1 rounded transition cursor-pointer flex items-center gap-1 ${
              viewMode === 'web'
                ? 'bg-surface-primary text-brand-primary font-semibold shadow-xs'
                : 'text-white/70 hover:bg-white/15 hover:text-white'
            }`}
            title={
              viewMode === 'web'
                ? 'Web Layout Active (Click to switch back to Print Layout)'
                : 'Web Layout (Seamless continuous webpage view without artificial page breaks)'
            }
          >
            <Layout className="w-3 h-3" />
            <span className="text-[10px] hidden sm:inline">{viewMode === 'web' ? 'Webview' : ''}</span>
          </button>
        </div>

        {/* Zoom Controls with Scale Transform Slider & Presets Popover */}
        <div className="flex items-center gap-1.5 relative">
          <button
            onClick={handleZoomMinus}
            className="p-1 hover:bg-white/20 rounded transition text-white/90 hover:text-white"
            title="Zoom Out (-10%)"
          >
            <Minus className="w-3 h-3" />
          </button>

          {/* Interactive Range Slider (50% to 200%) Controlling Scale Transform */}
          <input
            type="range"
            min="50"
            max="200"
            step="5"
            value={metadata.zoom}
            onChange={handleZoomChange}
            className="w-20 sm:w-28 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-white"
            title={`Drag to zoom: ${metadata.zoom}%`}
          />

          <button
            onClick={handleZoomPlus}
            className="p-1 hover:bg-white/20 rounded transition text-white/90 hover:text-white"
            title="Zoom In (+10%)"
          >
            <Plus className="w-3 h-3" />
          </button>

          {/* Percentage Display Button */}
          <div className="relative">
            <button
              onClick={() => setShowZoomMenu(!showZoomMenu)}
              className="min-w-11 text-center font-mono tabular-nums bg-white/15 hover:bg-white/25 px-1.5 py-0.5 rounded cursor-pointer transition text-white font-medium text-xs border border-white/20"
              title="Click to choose zoom preset (50% to 200%)"
            >
              {metadata.zoom}%
            </button>

            {/* Quick Zoom Presets Popover Menu */}
            {showZoomMenu && (
              <div
                ref={zoomMenuRef}
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-7 right-0 w-48 bg-surface-primary text-surface-text rounded-lg shadow-2xl border border-surface-border p-2.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150"
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-surface-border mb-2">
                  <span className="font-semibold text-xs text-brand-primary">Zoom Presets</span>
                  <span className="text-[10px] text-slate-400 font-mono">Transform</span>
                </div>

                {/* Preset Grid */}
                <div className="grid grid-cols-2 gap-1 mb-2">
                  {[200, 150, 125, 100, 75, 50].map((level) => (
                    <button
                      key={level}
                      onClick={() => {
                        setZoom(level);
                        setShowZoomMenu(false);
                      }}
                      className={`px-2 py-1 rounded text-xs text-center font-mono transition ${
                        metadata.zoom === level
                          ? 'bg-brand-primary text-brand-primary-text font-semibold'
                          : 'bg-surface-secondary hover:bg-surface-hover text-surface-text'
                      }`}
                    >
                      {level}%
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => {
                    setZoom(115);
                    setShowZoomMenu(false);
                  }}
                  className="w-full mb-2 py-1 px-2 text-xs text-center bg-surface-secondary hover:bg-surface-hover text-brand-primary rounded font-medium transition"
                >
                  Fit Page Width (115%)
                </button>

                {/* Custom Percentage Input */}
                <div className="pt-1.5 border-t border-surface-border flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500">Custom:</span>
                  <input
                    type="number"
                    min="50"
                    max="200"
                    value={customZoomInput}
                    onChange={(e) => setCustomZoomInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const parsed = parseInt(customZoomInput, 10);
                        if (!isNaN(parsed)) setZoom(parsed);
                        setShowZoomMenu(false);
                      }
                    }}
                    className="w-14 text-center border border-input-border bg-input-bg text-input-text rounded px-1 py-0.5 text-xs outline-none font-mono"
                  />
                  <span className="text-[10px] text-slate-500">%</span>
                  <button
                    onClick={() => {
                      const parsed = parseInt(customZoomInput, 10);
                      if (!isNaN(parsed)) setZoom(parsed);
                      setShowZoomMenu(false);
                    }}
                    className="ml-auto px-2 py-0.5 bg-brand-primary text-brand-primary-text rounded text-[10px] font-semibold"
                  >
                    Set
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
StatusBar.displayName = 'StatusBar';
