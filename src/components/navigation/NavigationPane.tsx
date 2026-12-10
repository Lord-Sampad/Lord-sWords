import React, { useState, useMemo, useEffect } from 'react';
import { X, Search, FileText, List, Layers, ChevronRight, ChevronDown, Hash } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';
import {
  DesktopContextMenu,
  useDesktopContextMenu,
} from '../shared/DesktopContextMenu';

interface HeadingItem {
  id: string;
  blockIdx: number;
  level: number;
  text: string;
}

export const NavigationPane: React.FC = () => {
  const {
    isNavigationPaneVisible,
    setNavigationPaneVisible,
    currentPage,
    totalPages,
    setCurrentPage,
    searchMatchIndex,
    searchMatchTotal,
    content,
    activeTabId,
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'headings' | 'pages' | 'results'>('headings');
  const [navSearchQuery, setNavSearchQuery] = useState('');
  const [collapsedHeadings, setCollapsedHeadings] = useState<Record<string, boolean>>({});
  const [refreshTick, setRefreshTick] = useState(0);
  const { menuState: navMenu, openMenu: openNavMenu, closeMenu: closeNavMenu } =
    useDesktopContextMenu<
      { kind: 'heading'; heading: HeadingItem } | { kind: 'page'; pageIdx: number }
    >();

  // Re-sync headings when canvas changes or document is updated
  useEffect(() => {
    const onDocChange = () => setRefreshTick((t) => t + 1);
    window.addEventListener('native-docx-undo-redo', onDocChange);
    window.addEventListener('signetword:canvas-updated', onDocChange);
    window.addEventListener('lordswords:canvas-updated', onDocChange);
    return () => {
      window.removeEventListener('native-docx-undo-redo', onDocChange);
      window.removeEventListener('signetword:canvas-updated', onDocChange);
      window.removeEventListener('lordswords:canvas-updated', onDocChange);
    };
  }, []);

  // Extract Headings from docx AST (re-evaluates on document content or tab switch)
  const headings = useMemo<HeadingItem[]>(() => {
    try {
      const eng = TauriDocxService.getEngine();
      if (!eng || !eng.document || !eng.document.body) return [];
      const list: HeadingItem[] = [];
      eng.document.body.forEach((blk, idx) => {
        if (blk.type === 'paragraph' && blk.data.heading_level) {
          const text = blk.data.runs.map((r) => r.text || '').join('').trim();
          if (text) {
            list.push({
              id: `h-${idx}`,
              blockIdx: idx,
              level: blk.data.heading_level,
              text,
            });
          }
        }
      });
      return list;
    } catch {
      return [];
    }
  }, [isNavigationPaneVisible, totalPages, content, activeTabId, refreshTick]);

  // Search Results
  const searchResults = useMemo(() => {
    if (!navSearchQuery.trim()) return [];
    try {
      const eng = TauriDocxService.getEngine();
      if (!eng || !eng.document || !eng.document.body) return [];
      const queryLower = navSearchQuery.toLowerCase();
      const results: { blockIdx: number; excerpt: string; page?: number }[] = [];

      eng.document.body.forEach((blk, bIdx) => {
        if (blk.type === 'paragraph') {
          const fullText = blk.data.runs.map((r) => r.text || '').join('');
          const matchIdx = fullText.toLowerCase().indexOf(queryLower);
          if (matchIdx !== -1) {
            const start = Math.max(0, matchIdx - 24);
            const end = Math.min(fullText.length, matchIdx + navSearchQuery.length + 32);
            const excerpt = (start > 0 ? '...' : '') + fullText.substring(start, end) + (end < fullText.length ? '...' : '');
            results.push({ blockIdx: bIdx, excerpt });
          }
        }
      });
      return results;
    } catch {
      return [];
    }
  }, [navSearchQuery]);

  if (!isNavigationPaneVisible) return null;

  const handleSearchChange = (query: string) => {
    setNavSearchQuery(query);
    if (query.trim()) {
      setActiveTab('results');
      TauriDocxService.searchDocument(query, false);
      const res = TauriDocxService.findNextMatch(true);
      if (res.activeMatch) {
        useDocumentStore.getState().setSearchMatchInfo(res.activeIndex, res.total);
      }
    } else {
      TauriDocxService.clearSearchHighlights();
      useDocumentStore.getState().setSearchMatchInfo(-1, 0);
    }
  };

  const handleJumpToHeading = (h: HeadingItem) => {
    try {
      const eng = TauriDocxService.getEngine();
      eng.setCaret({ block_idx: h.blockIdx, run_idx: 0, char_offset: 0 });

      // 1. Locate heading's exact page sheet and physical coordinates in page display list
      let targetPage = 0;
      let headingX = 96;
      let headingY = 96;
      let foundExact = false;

      if (eng && eng.pages) {
        for (let p = 0; p < eng.pages.length; p++) {
          const item = eng.pages[p].items.find(
            (it) => it.type === 'Text' && it.block_idx === h.blockIdx
          );
          if (item && item.type === 'Text') {
            targetPage = p;
            headingX = item.x;
            headingY = item.y - item.font_size_px * 0.85;
            foundExact = true;
            break;
          }
        }
      }

      // If not found in items, fallback to caretRect
      if (!foundExact) {
        const caretRect = eng.getCaretRect();
        if (caretRect && caretRect.page_index !== undefined) {
          targetPage = caretRect.page_index;
          headingX = caretRect.x;
          headingY = caretRect.y;
        }
      }

      setCurrentPage(targetPage + 1);

      // 2. Dispatch caret jump event so DocumentCanvas updates blinking cursor & focus
      window.dispatchEvent(
        new CustomEvent('native-docx-caret-jump', {
          detail: {
            caret: {
              page_index: targetPage,
              x: headingX,
              y: headingY,
              height: 20,
              visible: true,
            },
            targetPage,
          },
        })
      );

      // 3. Scroll container smoothly to line up the heading perfectly near top of viewport
      const container = document.getElementById('docx-canvas-scroll-container');
      const pageEl = document.getElementById(`page-sheet-${targetPage}`) ||
                     document.querySelector(`[data-page-index="${targetPage}"]`);

      if (container && pageEl) {
        const pageMovement = useDocumentStore.getState().pageMovement;
        if (pageMovement === 'side-to-side') {
          pageEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } else {
          const containerRect = container.getBoundingClientRect();
          const pageRect = pageEl.getBoundingClientRect();
          const zoom = (useDocumentStore.getState().metadata.zoom || 100) / 100;

          // Invariant: page top inside scrollable content = (pageRect.top - containerRect.top) + container.scrollTop
          const pageContentTop = pageRect.top - containerRect.top + container.scrollTop;
          const headingContentTop = pageContentTop + headingY * zoom;
          // Target 56px below container top (comfortable viewing margin beneath ribbon/ruler)
          const targetScrollTop = Math.max(0, Math.round(headingContentTop - 56));

          container.scrollTo({
            top: targetScrollTop,
            behavior: 'smooth',
          });
        }
      }
    } catch (e) {
      console.warn('Failed to jump to heading:', e);
    }
  };

  const handleJumpToPage = (pIdx: number) => {
    setCurrentPage(pIdx + 1);
    const pageEl = document.getElementById(`page-sheet-${pIdx}`) ||
                   document.querySelector(`[data-page-index="${pIdx}"]`);
    if (pageEl) {
      const pageMovement = useDocumentStore.getState().pageMovement;
      if (pageMovement === 'side-to-side') {
        pageEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } else {
        const container = document.getElementById('docx-canvas-scroll-container');
        if (container) {
          const containerRect = container.getBoundingClientRect();
          const pageRect = pageEl.getBoundingClientRect();
          const pageContentTop = pageRect.top - containerRect.top + container.scrollTop;
          container.scrollTo({ top: Math.max(0, Math.round(pageContentTop - 32)), behavior: 'smooth' });
        } else {
          pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
  };

  const handleJumpToResult = (_r: { blockIdx: number }) => {
    const res = TauriDocxService.findNextMatch(true);
    if (res.activeMatch) {
      useDocumentStore.getState().setSearchMatchInfo(res.activeIndex, res.total);
      const container = document.getElementById('docx-canvas-scroll-container');
      if (container) {
        container.scrollTo({ top: Math.max(0, res.activeMatch.y - 120), behavior: 'smooth' });
      }
    }
  };

  return (
    <aside className="w-64 bg-pane-bg border-r border-pane-border flex flex-col h-full shrink-0 select-none z-20 font-sans text-xs no-print anim-drawer-left shadow-lg">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-pane-border bg-pane-header-bg">
        <span className="font-semibold text-surface-text text-xs">Navigation</span>
        <button
          onClick={() => setNavigationPaneVisible(false)}
          className="p-1 hover:bg-surface-hover rounded transition text-surface-text-muted hover:text-surface-text"
          title="Close Navigation Pane"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-2.5 border-b border-pane-border bg-pane-bg">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-surface-text-muted absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            value={navSearchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search document"
            className="w-full pl-8 pr-7 py-1.5 bg-input-bg border border-input-border rounded text-xs text-input-text outline-none focus:border-brand-primary transition"
          />
          {navSearchQuery && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-2 p-0.5 hover:bg-surface-hover rounded text-surface-text-muted hover:text-surface-text"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs (Headings, Pages, Results) */}
      <div className="flex items-center border-b border-pane-border bg-pane-header-bg px-1">
        <button
          onClick={() => setActiveTab('headings')}
          className={`flex-1 py-1.5 text-center font-medium transition cursor-pointer border-b-2 ${
            activeTab === 'headings'
              ? 'border-brand-primary text-brand-primary font-semibold'
              : 'border-transparent text-surface-text-muted hover:text-surface-text'
          }`}
          title="Document Headings & Outline"
        >
          Headings {headings.length > 0 && `(${headings.length})`}
        </button>
        <button
          onClick={() => setActiveTab('pages')}
          className={`flex-1 py-1.5 text-center font-medium transition cursor-pointer border-b-2 ${
            activeTab === 'pages'
              ? 'border-brand-primary text-brand-primary font-semibold'
              : 'border-transparent text-surface-text-muted hover:text-surface-text'
          }`}
        >
          Pages
        </button>
        <button
          onClick={() => setActiveTab('results')}
          className={`flex-1 py-1.5 text-center font-medium transition cursor-pointer border-b-2 ${
            activeTab === 'results'
              ? 'border-brand-primary text-brand-primary font-semibold'
              : 'border-transparent text-surface-text-muted hover:text-surface-text'
          }`}
        >
          Results {searchResults.length > 0 && `(${searchResults.length})`}
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto p-2">
        {/* Headings / Outline Tab */}
        {activeTab === 'headings' && (
          <div className="space-y-1">
            <div className="flex items-center justify-between px-1 pt-0.5 pb-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              <span>Document Outline</span>
              {headings.length > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                  {headings.length}
                </span>
              )}
            </div>

            {headings.length === 0 ? (
              <div className="text-center py-8 px-4 text-slate-400 space-y-2">
                <Hash className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">No headings found</p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Format headings (Heading 1, 2, or 3) from the Home tab to build your document outline and navigate structure here.
                </p>
              </div>
            ) : (
              headings.map((h) => {
                const isLvl1 = h.level === 1;
                const isLvl2 = h.level === 2;
                return (
                  <button
                    key={h.id}
                    onClick={() => handleJumpToHeading(h)}
                    onContextMenu={(e) => openNavMenu(e, { kind: 'heading', heading: h })}
                    style={{ paddingLeft: `${Math.max(8, (h.level - 1) * 14 + 8)}px` }}
                    className="w-full text-left py-1.5 pr-2 rounded-md hover:bg-surface-secondary text-slate-700 dark:text-slate-300 hover:text-brand-primary flex items-center gap-2 transition group cursor-pointer"
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 transition-transform group-hover:scale-125 ${
                        isLvl1 ? 'bg-brand-primary shadow-2xs' : isLvl2 ? 'bg-cyan-500' : 'bg-slate-400'
                      }`}
                    />
                    <span
                      className={`truncate text-xs ${
                        isLvl1
                          ? 'font-bold text-slate-900 dark:text-slate-100'
                          : isLvl2
                          ? 'font-semibold text-slate-800 dark:text-slate-200'
                          : 'font-normal text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {h.text}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Pages Tab */}
        {activeTab === 'pages' && (
          <div className="grid grid-cols-2 gap-2 p-1">
            {Array.from({ length: totalPages }, (_, i) => i).map((pIdx) => {
              const isCurrent = currentPage === pIdx + 1;
              return (
                <div
                  key={pIdx}
                  onClick={() => handleJumpToPage(pIdx)}
                  onContextMenu={(e) => openNavMenu(e, { kind: 'page', pageIdx: pIdx })}
                  className={`border rounded p-2 flex flex-col items-center justify-between cursor-pointer transition shadow-2xs aspect-[3/4] ${
                    isCurrent
                      ? 'border-brand-primary bg-surface-active ring-1 ring-brand-primary'
                      : 'border-pane-border bg-surface-primary hover:border-slate-400'
                  }`}
                >
                  <div className="w-full flex-1 bg-slate-50 dark:bg-slate-800 rounded border border-slate-100 dark:border-slate-700 p-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="w-3/4 h-1 bg-slate-300 dark:bg-slate-600 rounded" />
                      <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded" />
                      <div className="w-5/6 h-1 bg-slate-200 dark:bg-slate-700 rounded" />
                    </div>
                    <FileText className="w-4 h-4 text-slate-300 dark:text-slate-600 self-center" />
                  </div>
                  <span className={`text-[10px] mt-1 font-medium ${isCurrent ? 'text-brand-primary font-bold' : 'text-surface-text-muted'}`}>
                    Page {pIdx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Results Tab */}
        {activeTab === 'results' && (
          <div className="space-y-1">
            {searchResults.length === 0 ? (
              <div className="text-center py-8 text-slate-400 px-4">
                <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="font-medium text-slate-600 dark:text-slate-300 mb-1">
                  {navSearchQuery ? 'No results found' : 'Search your document'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {navSearchQuery ? `No text matched "${navSearchQuery}".` : 'Type text above to search the document.'}
                </p>
              </div>
            ) : (
              searchResults.map((r, idx) => (
                <div
                  key={idx}
                  onClick={() => handleJumpToResult(r)}
                  className="p-2 rounded border border-pane-border bg-surface-primary hover:bg-surface-active hover:border-brand-primary cursor-pointer transition"
                >
                  <p className="text-[11px] text-slate-700 dark:text-slate-200 line-clamp-2">
                    {r.excerpt}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      <DesktopContextMenu
        isOpen={navMenu.isOpen}
        x={navMenu.x}
        y={navMenu.y}
        onClose={closeNavMenu}
        testId="navigation-context-menu"
        ariaLabel="Navigation Pane Context Menu"
        items={(() => {
          const payload = navMenu.payload;
          if (!payload) return [];
          if (payload.kind === 'heading') {
            return [
              { type: 'header', label: payload.heading.text },
              {
                type: 'item',
                id: 'nav-jump-heading',
                label: 'Go to Heading',
                onSelect: () => handleJumpToHeading(payload.heading),
              },
              {
                type: 'item',
                id: 'nav-copy-heading',
                label: 'Copy Heading Text',
                onSelect: () => navigator.clipboard?.writeText(payload.heading.text).catch(() => {}),
              },
              { type: 'divider' },
              {
                type: 'item',
                id: 'nav-view-pages',
                label: 'Switch to Pages View',
                onSelect: () => setActiveTab('pages'),
              },
            ];
          }
          return [
            { type: 'header', label: `Page ${payload.pageIdx + 1}` },
            {
              type: 'item',
              id: 'nav-go-page',
              label: `Go to Page ${payload.pageIdx + 1}`,
              onSelect: () => handleJumpToPage(payload.pageIdx),
            },
            {
              type: 'item',
              id: 'nav-page-setup',
              label: 'Page Setup...',
              onSelect: () => useDocumentStore.getState().setPageSetupDialogOpen(true),
            },
          ];
        })()}
      />
    </aside>
  );
};
