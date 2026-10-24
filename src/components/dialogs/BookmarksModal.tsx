import React, { useState, useEffect } from 'react';
import { X, Bookmark, Plus, Trash2, ArrowRight, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface BookmarksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertBookmark: (name: string) => void;
}

interface BookmarkItem {
  id: string;
  name: string;
}

export const BookmarksModal: React.FC<BookmarksModalProps> = ({ isOpen, onClose, onInsertBookmark }) => {
  const { content, setContent } = useDocumentStore();
  const [bookmarkName, setBookmarkName] = useState('');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [selectedBookmark, setSelectedBookmark] = useState<string | null>(null);

  // Scan document for bookmarks
  useEffect(() => {
    if (!isOpen) return;
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const elements = tempDiv.querySelectorAll('[data-bookmark-name], [id^="bookmark-"], .doc-bookmark');
    const list: BookmarkItem[] = [];
    elements.forEach((el, index) => {
      const name =
        el.getAttribute('data-bookmark-name') ||
        el.id.replace('bookmark-', '') ||
        el.textContent?.replace('🔖', '').trim() ||
        `Bookmark_${index + 1}`;
      list.push({ id: el.id || `bm_${index}`, name });
    });
    setBookmarks(list);
    if (list.length > 0 && !selectedBookmark) {
      setSelectedBookmark(list[0].name);
    }
  }, [isOpen, content]);

  if (!isOpen) return null;

  const handleAdd = () => {
    const cleanName = bookmarkName.trim().replace(/\s+/g, '_');
    if (!cleanName) return;
    onInsertBookmark(cleanName);
    setBookmarkName('');
  };

  const handleGoTo = (name: string) => {
    onClose();
    setTimeout(() => {
      const el = document.querySelector(`[data-bookmark-name="${name}"], #bookmark-${name}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Flash animation
        el.classList.add('bg-blue-200');
        setTimeout(() => el.classList.remove('bg-blue-200'), 1500);
      }
    }, 100);
  };

  const handleDelete = (name: string) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const targets = tempDiv.querySelectorAll(`[data-bookmark-name="${name}"], #bookmark-${name}`);
    targets.forEach((t) => t.remove());
    setContent(tempDiv.innerHTML);
    setBookmarks((prev) => prev.filter((b) => b.name !== name));
    if (selectedBookmark === name) setSelectedBookmark(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white rounded-lg shadow-2xl border border-slate-300 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#185ABD] text-white px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
              <Bookmark className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">Bookmark Manager</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded transition text-white/80 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Bookmark Name:</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={bookmarkName}
                onChange={(e) => setBookmarkName(e.target.value)}
                placeholder="e.g. ExecutiveSummary or Table_1"
                className="flex-1 px-3 py-1.5 border border-slate-300 rounded outline-none focus:border-[#185ABD]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAdd();
                }}
              />
              <button
                onClick={handleAdd}
                disabled={!bookmarkName.trim()}
                className="px-3 py-1.5 bg-[#185ABD] text-white rounded font-medium hover:bg-[#104A9B] disabled:opacity-40 flex items-center gap-1 shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div>
            <span className="block text-slate-700 font-semibold mb-1.5">
              Bookmarks in this Document ({bookmarks.length}):
            </span>
            <div className="border border-slate-300 rounded bg-slate-50 min-h-[140px] max-h-[200px] overflow-y-auto p-1 divide-y divide-slate-100">
              {bookmarks.length === 0 ? (
                <div className="py-8 text-center text-slate-400 italic text-[11px]">
                  No bookmarks defined yet. Enter a name above to create one.
                </div>
              ) : (
                bookmarks.map((bm) => (
                  <div
                    key={bm.name}
                    onClick={() => setSelectedBookmark(bm.name)}
                    className={`p-2 rounded flex items-center justify-between cursor-pointer transition ${
                      selectedBookmark === bm.name ? 'bg-blue-100/70 text-[#185ABD] font-semibold' : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Bookmark className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{bm.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGoTo(bm.name);
                        }}
                        className="px-2 py-0.5 bg-white border border-slate-200 hover:border-[#185ABD] text-[#185ABD] rounded text-[11px] flex items-center gap-1 shadow-2xs"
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
                        className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-white"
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
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
