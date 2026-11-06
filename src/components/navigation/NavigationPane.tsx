import React, { useState, useMemo } from 'react';
import { X, Search, FileText, List, Layers, ChevronRight, ChevronDown } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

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
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'headings' | 'pages' | 'results'>('headings');
  const [navSearchQuery, setNavSearchQuery] = useState('');
  const [collapsedHeadings, setCollapsedHeadings] = useState<Record<string, boolean>>({});

  // Extract Headings from docx AST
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
  }, [isNavigationPaneVisible, totalPages]);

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
    const eng = TauriDocxService.getEngine();
    eng.setCaret({ block_idx: h.blockIdx, run_idx: 0, char_offset: 0 });
    const caretRect = eng.getCaretRect();
    if (caretRect && caretRect.page_index !== undefined) {
      setCurrentPage(caretRect.page_index + 1);
    }
    const container = document.getElementById('docx-canvas-scroll-container');
    if (container && caretRect) {
      container.scrollTo({ top: Math.max(0, caretRect.y * 1.0 - 120), behavior: 'smooth' });
    }
  };

  const handleJumpToPage = (pIdx: number) => {
    setCurrentPage(pIdx + 1);
    const container = document.getElementById('docx-canvas-scroll-container');
    if (container) {
      // 1056 is default page height + 32 gap
      container.scrollTo({ top: pIdx * (1056 + 32), behavior: 'smooth' });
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
    <aside className="w-64 bg-[#F8FAFC] dark:bg-[#1E1E1E] border-r border-[#E2E8F0] dark:border-slate-800 flex flex-col h-full shrink-0 select-none z-20 transition-all font-sans text-xs">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#252526]">
        <span className="font-semibold text-slate-800 dark:text-slate-100 text-xs">Navigation</span>
        <button
          onClick={() => setNavigationPaneVisible(false)}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          title="Close Navigation Pane"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-2.5 border-b border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#252526]">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            value={navSearchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search document"
            className="w-full pl-8 pr-7 py-1.5 bg-slate-100 dark:bg-[#2D2D2D] border border-slate-200 dark:border-slate-700 rounded text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-[#185ABD] transition"
          />
          {navSearchQuery && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-2 p-0.5 hover:bg-slate-200 dark:hover:bg-slate-600 rounded text-slate-400 hover:text-slate-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs (Headings, Pages, Results) */}
      <div className="flex items-center border-b border-[#E2E8F0] dark:border-slate-800 bg-slate-50 dark:bg-[#252526] px-1">
        <button
          onClick={() => setActiveTab('headings')}
          className={`flex-1 py-1.5 text-center font-medium transition cursor-pointer border-b-2 ${
            activeTab === 'headings'
              ? 'border-[#185ABD] text-[#185ABD] font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Headings
        </button>
        <button
          onClick={() => setActiveTab('pages')}
          className={`flex-1 py-1.5 text-center font-medium transition cursor-pointer border-b-2 ${
            activeTab === 'pages'
              ? 'border-[#185ABD] text-[#185ABD] font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Pages
        </button>
        <button
          onClick={() => setActiveTab('results')}
          className={`flex-1 py-1.5 text-center font-medium transition cursor-pointer border-b-2 ${
            activeTab === 'results'
              ? 'border-[#185ABD] text-[#185ABD] font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Results {searchResults.length > 0 && `(${searchResults.length})`}
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto p-2">
        {/* Headings Tab */}
        {activeTab === 'headings' && (
          <div className="space-y-1">
            {headings.length === 0 ? (
              <div className="text-center py-8 text-slate-400 px-4">
                <List className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="font-medium text-slate-600 dark:text-slate-300 mb-1">No headings found</p>
                <p className="text-[11px] text-slate-400">Apply Heading styles from the Home tab to organize your document.</p>
              </div>
            ) : (
              headings.map((h) => {
                const indent = h.level === 1 ? 'pl-1 font-semibold' : h.level === 2 ? 'pl-4' : 'pl-7 text-slate-600 dark:text-slate-400';
                return (
                  <div
                    key={h.id}
                    onClick={() => handleJumpToHeading(h)}
                    className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition hover:bg-slate-200/60 dark:hover:bg-slate-800 ${indent}`}
                  >
                    <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{h.text}</span>
                  </div>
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
                  className={`border rounded p-2 flex flex-col items-center justify-between cursor-pointer transition shadow-2xs aspect-[3/4] ${
                    isCurrent
                      ? 'border-[#185ABD] bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-[#185ABD]'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#252526] hover:border-slate-400'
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
                  <span className={`text-[10px] mt-1 font-medium ${isCurrent ? 'text-[#185ABD] font-bold' : 'text-slate-500'}`}>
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
                  className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#252526] hover:bg-blue-50/50 dark:hover:bg-blue-950/20 hover:border-[#185ABD] cursor-pointer transition"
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
    </aside>
  );
};
