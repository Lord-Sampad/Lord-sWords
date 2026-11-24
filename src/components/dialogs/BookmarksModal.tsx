import React, { useState, useEffect, useCallback } from 'react';
import { X, Bookmark, Plus, Trash2, ArrowRight, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

interface BookmarksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertBookmark?: (name: string) => void;
}

interface BookmarkItem {
  id: string;
  name: string;
}

export const BookmarksModal: React.FC<BookmarksModalProps> = ({ isOpen, onClose, onInsertBookmark }) => {
  const { content, selectedBookmarkForEdit } = useDocumentStore();
  const [bookmarkName, setBookmarkName] = useState('');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [selectedBookmark, setSelectedBookmark] = useState<string | null>(null);

  const loadBookmarks = useCallback(() => {
    // 1. Fetch from TauriDocxService native engine
    const engineBookmarks = TauriDocxService.getBookmarks();
    if (engineBookmarks && engineBookmarks.length > 0) {
      setBookmarks(engineBookmarks.map((bm) => ({ id: bm.id, name: bm.name })));
      if (selectedBookmarkForEdit) {
        setSelectedBookmark(selectedBookmarkForEdit);
        setBookmarkName(selectedBookmarkForEdit);
      } else if (!selectedBookmark) {
        setSelectedBookmark(engineBookmarks[0].name);
      }
      return;
    }

    // 2. Fallback to scanning HTML content
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const elements = tempDiv.querySelectorAll('[data-bookmark-name], [id^="bookmark-"], .doc-bookmark');
    const list: BookmarkItem[] = [];
    elements.forEach((el, index) => {
      const name =
        el.getAttribute('data-bookmark-name') ||
        el.id.replace('bookmark-', '') ||
        el.textContent?.replace(/[🔖🏷️🏷]/gu, '').replace(/[[\]]/g, '').trim() ||
        `Bookmark_${index + 1}`;
      if (!list.some((b) => b.name === name)) {
        list.push({ id: el.id || `bm_${index}`, name });
      }
    });
    setBookmarks(list);
    if (selectedBookmarkForEdit) {
      setSelectedBookmark(selectedBookmarkForEdit);
      setBookmarkName(selectedBookmarkForEdit);
    } else if (list.length > 0 && !selectedBookmark) {
      setSelectedBookmark(list[0].name);
    }
  }, [content, selectedBookmarkForEdit, selectedBookmark]);

  useEffect(() => {
    if (isOpen) {
      loadBookmarks();
      if (selectedBookmarkForEdit) {
        setBookmarkName(selectedBookmarkForEdit);
      }
    }
  }, [isOpen, selectedBookmarkForEdit, loadBookmarks]);

  if (!isOpen) return null;

  const handleAdd = () => {
    const cleanName = bookmarkName.trim().replace(/\s+/g, '_');
    if (!cleanName) return;

    if (onInsertBookmark) {
      onInsertBookmark(cleanName);
    } else {
      TauriDocxService.insertBookmark(cleanName);
    }

    setBookmarkName('');
    setSelectedBookmark(cleanName);
    // Reload bookmarks immediately so it shows right in the list!
    loadBookmarks();
  };

  const handleGoTo = (name: string) => {
    TauriDocxService.goToBookmark(name);
    onClose();
  };

  const handleDelete = (name: string) => {
    TauriDocxService.deleteBookmark(name);
    setBookmarks((prev) => prev.filter((b) => b.name !== name));
    if (selectedBookmark === name) setSelectedBookmark(null);
    loadBookmarks();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Bookmark Manager</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1">Bookmark Name:</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={bookmarkName}
                onChange={(e) => setBookmarkName(e.target.value)}
                placeholder="e.g. ExecutiveSummary or Table_1"
                className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-600 dark:bg-[#252526] dark:text-slate-100 rounded outline-none focus:border-[#185ABD]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAdd();
                }}
              />
              <button
                onClick={handleAdd}
                disabled={!bookmarkName.trim()}
                className="px-3 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border dark:border-[#383838] rounded font-medium hover:bg-[#104A9B] disabled:opacity-40 flex items-center gap-1 shadow-2xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div>
            <span className="block text-slate-700 dark:text-slate-200 font-semibold mb-1.5">
              Bookmarks in this Document ({bookmarks.length}):
            </span>
            <div className="border border-slate-300 dark:border-slate-700 rounded bg-slate-50 dark:bg-[#252526] min-h-[140px] max-h-[200px] overflow-y-auto p-1 divide-y divide-slate-100 dark:divide-slate-700">
              {bookmarks.length === 0 ? (
                <div className="py-8 text-center text-slate-400 italic text-[11px]">
                  No bookmarks defined yet. Enter a name above to create one.
                </div>
              ) : (
                bookmarks.map((bm) => (
                  <div
                    key={bm.name}
                    onClick={() => {
                      setSelectedBookmark(bm.name);
                      setBookmarkName(bm.name);
                    }}
                    className={`p-2 rounded flex items-center justify-between cursor-pointer transition ${
                      selectedBookmark === bm.name
                        ? 'bg-blue-50/80 border border-[#185ABD] text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {selectedBookmark === bm.name ? (
                        <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      )}
                      <span>{bm.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGoTo(bm.name);
                        }}
                        className="px-2 py-0.5 bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-slate-700 hover:border-[#185ABD] text-[#185ABD] dark:text-blue-400 rounded text-[11px] flex items-center gap-1 shadow-2xs"
                        title="Jump to this bookmark"
                      >
                        <span>Go To</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(bm.name);
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-white dark:hover:bg-slate-700"
                        title="Delete bookmark"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-end gap-2 dark:bg-[#252526] dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
