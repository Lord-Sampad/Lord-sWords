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
  Lock,
  Download,
  Loader2,
} from 'lucide-react';
import { usePluginStore } from '../../store/pluginStore';
import { useBanglaTypingStore } from '../../store/banglaTypingStore';
import { FocusModeStatusWidget } from '../../plugins/focus-typewriter/FocusModeHud';
import {
  PROOFING_LANGUAGES,
  getProofingLanguageDef,
  isDictionaryPluginDownloaded,
  isProofingLanguageUnlocked,
} from '../../lib/proofingDictionaries';
import {
  useDocumentStore,
  formatPageNumber,
  formatAutoSaveInterval,
  DEFAULT_STATUS_BAR_ITEMS,
  StatusBarItemId,
} from '../../store/documentStore';
import { broadcastContextMenuOpen } from '../shared/DesktopContextMenu';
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
    proofingLanguage,
    setProofingLanguage,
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
    visibleStatusBarItems,
    toggleStatusBarItem,
    resetStatusBarItems,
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
      proofingLanguage: s.proofingLanguage,
      setProofingLanguage: s.setProofingLanguage,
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
      visibleStatusBarItems: s.visibleStatusBarItems,
      toggleStatusBarItem: s.toggleStatusBarItem,
      resetStatusBarItems: s.resetStatusBarItems,
    }))
  );
  const metadata = React.useMemo(
    () => ({ zoom, wordCount, pageNumberFormat, pageNumberPosition }),
    [zoom, wordCount, pageNumberFormat, pageNumberPosition]
  );

  const [showPageMenu, setShowPageMenu] = useState(false);
  const [showZoomMenu, setShowZoomMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showCustomizeMenu, setShowCustomizeMenu] = useState(false);
  const [customizeMenuX, setCustomizeMenuX] = useState(12);
  const [customZoomInput, setCustomZoomInput] = useState(metadata.zoom.toString());
  const [hunspellReady, setHunspellReady] = useState(() => getHunspellStatus().isReady);
  const menuRef = useRef<HTMLDivElement>(null);
  const zoomMenuRef = useRef<HTMLDivElement>(null);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const customizeMenuRef = useRef<HTMLDivElement>(null);

  const installedPlugins = usePluginStore((s) => s.installedPlugins);
  const downloadingPlugins = usePluginStore((s) => s.downloadingPlugins);
  const installPlugin = usePluginStore((s) => s.installPlugin);
  const isBanglaPluginActive = usePluginStore((s) => s.isPluginActive('bangla-typing'));
  const isBanglaTypingActive = useBanglaTypingStore((s) => s.isTypingActive);
  const banglaLayout = useBanglaTypingStore((s) => s.activeLayout);
  const activeLangDef = getProofingLanguageDef(proofingLanguage);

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
      if (languageMenuRef.current && !languageMenuRef.current.contains(e.target as Node)) {
        setShowLanguageMenu(false);
      }
      if (customizeMenuRef.current && !customizeMenuRef.current.contains(e.target as Node)) {
        setShowCustomizeMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPageMenu(false);
        setShowZoomMenu(false);
        setShowLanguageMenu(false);
        setShowCustomizeMenu(false);
      }
    };
    if (showPageMenu || showZoomMenu || showLanguageMenu || showCustomizeMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    const handleExternalMenu = (ev: Event) => {
      if ((ev as CustomEvent<string>).detail !== 'status-bar') {
        setShowCustomizeMenu(false);
      }
    };
    window.addEventListener('signet:contextmenu-open', handleExternalMenu);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('signet:contextmenu-open', handleExternalMenu);
    };
  }, [showPageMenu, showZoomMenu, showLanguageMenu, showCustomizeMenu]);

  const isItemVisible = (id: StatusBarItemId) => visibleStatusBarItems.includes(id);

  const handleStatusBarContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    broadcastContextMenuOpen('status-bar');
    setShowPageMenu(false);
    setShowZoomMenu(false);
    const maxW = typeof window !== 'undefined' ? window.innerWidth - 280 : 800;
    setCustomizeMenuX(Math.max(8, Math.min(e.clientX, maxW)));
    setShowCustomizeMenu(true);
  };

  const getStatusPreviewValue = (id: StatusBarItemId): string => {
    switch (id) {
      case 'pageNumber':
        return currentDisplayStr;
      case 'wordCount':
        return `${metadata.wordCount} words`;
      case 'spellCheck':
        return !isSpellCheckEnabled ? 'Off' : spellErrorCount > 0 ? `${spellErrorCount} errors` : 'No errors';
      case 'autoSave':
        return isAutoSaveEnabled && autoSaveIntervalSeconds > 0 ? 'On' : 'Off';
      case 'language':
        return 'English (US)';
      case 'zoomSlider':
        return `${metadata.zoom}%`;
      case 'viewModes':
        return viewMode === 'read' ? 'Read' : viewMode === 'web' ? 'Web' : 'Print';
      case 'hunspellStatus':
        return hunspellReady ? 'Ready' : 'Loading';
      case 'workersStatus':
        return 'Ready';
    }
  };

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
    <div
      onContextMenu={handleStatusBarContextMenu}
      data-testid="status-bar"
      className="signet-statusbar relative h-6 bg-statusbar-bg text-statusbar-text flex items-center justify-between px-3 select-none text-[11px] font-sans border-t border-statusbar-border shrink-0 no-print z-40"
    >
      {/* Customize Status Bar Right-Click Context Menu */}
      {showCustomizeMenu && (
        <div
          ref={customizeMenuRef}
          role="menu"
          aria-label="Customize Status Bar"
          style={{ left: `${customizeMenuX}px` }}
          className="fixed bottom-7 w-64 bg-surface-primary text-surface-text rounded-lg shadow-2xl border border-surface-border py-1.5 z-50"
        >
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-surface-border mb-1">
            <span className="font-semibold text-xs text-surface-text">Customize Status Bar</span>
            <button
              type="button"
              onClick={() => resetStatusBarItems()}
              className="text-[10px] font-medium text-brand-primary hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto px-1">
            {DEFAULT_STATUS_BAR_ITEMS.map((item, idx) => {
              const checked = isItemVisible(item.id);
              const prevItem = idx > 0 ? DEFAULT_STATUS_BAR_ITEMS[idx - 1] : null;
              const showDivider = prevItem && prevItem.section !== item.section;
              return (
                <React.Fragment key={item.id}>
                  {showDivider && <div className="my-1 border-t border-surface-border" />}
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={checked}
                    data-status-bar-toggle={item.id}
                    onClick={() => toggleStatusBarItem(item.id)}
                    className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded text-xs hover:bg-surface-hover transition cursor-pointer text-left"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center border shrink-0 transition ${
                          checked
                            ? 'bg-brand-primary border-brand-primary text-white'
                            : 'border-surface-border bg-surface-secondary'
                        }`}
                      >
                        {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span className="truncate font-medium text-surface-text">{item.label}</span>
                    </span>
                    <span className="text-[10px] text-surface-text-muted font-mono shrink-0">
                      {getStatusPreviewValue(item.id)}
                    </span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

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
        ) : isItemVisible('pageNumber') ? (
          <button
            data-status-bar-item="pageNumber"
            onClick={() => setShowPageMenu(!showPageMenu)}
            className="hover:bg-white/20 px-2 py-0.5 rounded cursor-pointer transition flex items-center gap-1 text-white font-medium bg-white/10"
            title="Click to toggle 'Page X of Y' and change page numbering style"
          >
            <Hash className="w-3 h-3 text-cyan-200" />
            <span>{currentDisplayStr}</span>
            <span className="text-[9px] text-white/70">▾</span>
          </button>
        ) : null}

        {/* Word count - Clickable to open Word Statistics dialog */}
        {isItemVisible('wordCount') && (
          <button
            data-status-bar-item="wordCount"
            onClick={() => setStatsOpen(true)}
            className="hover:bg-white/15 px-1.5 py-0.5 rounded cursor-pointer transition flex items-center gap-1 font-mono tabular-nums text-white"
            title="Click to view detailed document statistics"
          >
            <span>{metadata.wordCount} words</span>
          </button>
        )}

        {/* Proofing status */}
        {isItemVisible('spellCheck') && (
          <button
            data-status-bar-item="spellCheck"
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
        )}

        {/* AutoSave Status Pill & Save State Indicator */}
        {isItemVisible('autoSave') && (
          <>
            <button
              data-status-bar-item="autoSave"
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
          </>
        )}

        {/* Language */}
        {isItemVisible('language') && (
          <div className="relative hidden sm:block" ref={languageMenuRef}>
            <button
              type="button"
              data-status-bar-item="language"
              data-lang-id={activeLangDef.id}
              data-dict-ready={hunspellReady ? 'true' : 'false'}
              onClick={() => {
                setShowLanguageMenu((prev) => !prev);
                setShowPageMenu(false);
                setShowZoomMenu(false);
                setShowCustomizeMenu(false);
              }}
              className="flex items-center gap-1 text-white/85 hover:bg-white/15 px-1.5 py-0.5 rounded cursor-pointer transition"
              title={`Proofing Language: ${activeLangDef.name} (${activeLangDef.sourceName})`}
            >
              <Globe className="w-3 h-3 text-white/75" />
              <span>{activeLangDef.name}</span>
            </button>

            {showLanguageMenu && (
              <div
                data-testid="statusbar-language-popover"
                className="absolute bottom-8 left-0 w-72 max-h-80 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xl p-1.5 z-50 text-slate-800 dark:text-slate-100"
              >
                <div className="flex items-center justify-between px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <span>Proofing Language</span>
                  <span className="text-amber-600 flex items-center gap-0.5 font-medium normal-case">
                    <Lock className="w-2.5 h-2.5" /> Locked until downloaded
                  </span>
                </div>
                <div className="space-y-0.5">
                  {PROOFING_LANGUAGES.map((lang) => {
                    const unlocked = isProofingLanguageUnlocked(lang.id, installedPlugins);
                    const downloaded = isDictionaryPluginDownloaded(lang.id, installedPlugins);
                    const isSelected = proofingLanguage === lang.id;
                    const dl = downloadingPlugins[lang.pluginId];

                    return (
                      <div
                        key={lang.id}
                        className={`flex items-center justify-between gap-1.5 px-1.5 py-1 rounded ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-[#185ABD] dark:text-blue-300'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => {
                            if (!unlocked) return;
                            setProofingLanguage(lang.id);
                            setShowLanguageMenu(false);
                          }}
                          className={`flex-1 min-w-0 text-left flex items-center gap-1.5 ${
                            unlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-65'
                          }`}
                        >
                          {unlocked ? (
                            isSelected ? (
                              <Check className="w-3 h-3 shrink-0 text-[#185ABD]" />
                            ) : (
                              <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-500" />
                            )
                          ) : (
                            <Lock className="w-3 h-3 shrink-0 text-amber-500" />
                          )}
                          <span className="truncate text-[11px] font-medium">{lang.name}</span>
                        </button>

                        {dl ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-[#185ABD]">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            {Math.round(dl.progress)}%
                          </span>
                        ) : !downloaded ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void installPlugin(lang.pluginId);
                            }}
                            className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#185ABD]/30 text-[#185ABD] hover:bg-[#185ABD] hover:text-white text-[10px] font-medium cursor-pointer transition"
                          >
                            <Download className="w-2.5 h-2.5" />
                            <span>{lang.builtIn ? 'Upgrade' : 'Get'}</span>
                          </button>
                        ) : (
                          <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium px-1">
                            Ready
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bangla Typing Mode Toggle Pill (when bangla-typing plugin is enabled) */}
        {isBanglaPluginActive && (
          <button
            type="button"
            data-testid="statusbar-bangla-toggle"
            onClick={() => useBanglaTypingStore.getState().toggleTypingActive()}
            className={`flex items-center gap-1 px-2 py-0.5 rounded transition cursor-pointer select-none font-medium ${
              isBanglaTypingActive
                ? 'bg-emerald-500/85 text-white shadow-2xs'
                : 'text-white/90 hover:bg-white/15 bg-white/10'
            }`}
            title="Toggle Bangla Typing (Ctrl+M)"
          >
            <span className="font-bold">অ</span>
            <span>
              {isBanglaTypingActive
                ? banglaLayout === 'avro'
                  ? 'Avro'
                  : banglaLayout === 'probhat'
                  ? 'Probhat'
                  : banglaLayout === 'national'
                  ? 'Jatiya'
                  : 'Bijoy'
                : 'EN'}
            </span>
          </button>
        )}

        {/* Focus & Typewriter Mode Toggle Pill (when focus-typewriter plugin is enabled) */}
        <FocusModeStatusWidget />

        {/* Dictionary Status Indicator */}
        {isItemVisible('hunspellStatus') && (
          <div
            data-status-bar-item="hunspellStatus"
            className="hidden md:flex items-center gap-1.5 text-white/90 hover:bg-white/15 px-2 py-0.5 rounded cursor-default select-none bg-white/10"
            title={
              hunspellReady
                ? `Offline ${activeLangDef.name} spellcheck dictionary ready (${activeLangDef.sourceName}).`
                : `Loading ${activeLangDef.name} spellcheck dictionary...`
            }
          >
            <span className={`w-1.5 h-1.5 rounded-full ${hunspellReady ? "bg-cyan-300" : "bg-amber-300 animate-pulse"}`} />
            <span>{hunspellReady ? `${activeLangDef.shortCode} Dict: Ready` : `${activeLangDef.shortCode} Dict: Loading...`}</span>
          </div>
        )}

        {/* Background Sync Indicator */}
        {isItemVisible('workersStatus') && (
          <div
            data-status-bar-item="workersStatus"
            className="hidden xl:flex items-center gap-1.5 text-white/90 hover:bg-white/15 px-2 py-0.5 rounded cursor-pointer transition select-none bg-white/10"
            title="Background spellcheck and indexing active."
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Background: Ready</span>
          </div>
        )}
      </div>

      {/* Right: Layout modes & Zoom controls */}
      <div className="flex items-center gap-2">
        {/* View Mode icons with Read, Print, and Webview Toggle */}
        {isItemVisible('viewModes') && (
          <div
            data-status-bar-item="viewModes"
            className={`flex items-center gap-1 ${isItemVisible('zoomSlider') ? 'border-r border-white/20 pr-2 mr-1' : ''}`}
          >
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
        )}

        {/* Zoom Controls with Scale Transform Slider & Presets Popover */}
        {isItemVisible('zoomSlider') && (
          <div data-status-bar-item="zoomSlider" className="flex items-center gap-1.5 relative">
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
        )}
      </div>
    </div>
  );
});
StatusBar.displayName = 'StatusBar';
