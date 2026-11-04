import React, { useState, useEffect } from 'react';
import { X, Link2, Check, ExternalLink, Bookmark, Globe } from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';

interface LinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertLink: (url: string, displayText?: string, openNewTab?: boolean) => void;
  initialText?: string;
  initialUrl?: string;
}

export const LinkModal: React.FC<LinkModalProps> = ({
  isOpen,
  onClose,
  onInsertLink,
  initialText = '',
  initialUrl = 'https://',
}) => {
  const [url, setUrl] = useState('https://');
  const [displayText, setDisplayText] = useState('');
  const [openNewTab, setOpenNewTab] = useState(true);
  const [activeMode, setActiveMode] = useState<'url' | 'bookmark'>('url');
  const [bookmarks, setBookmarks] = useState<{ id: string; name: string }[]>([]);
  const [selectedBookmark, setSelectedBookmark] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDisplayText(initialText || '');
      const defaultUrl = initialUrl || 'https://';
      setUrl(defaultUrl);

      // Load document bookmarks
      let bms = TauriDocxService.getBookmarks() || [];
      if (bms.length === 0) {
        try {
          const content = (window as any)?.__LORD_WORDS_CONTENT__ || document.querySelector('.document-page')?.innerHTML || '';
          if (content) {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = content;
            const elements = tempDiv.querySelectorAll('[data-bookmark-name], [id^="bookmark-"], .doc-bookmark');
            const list: { id: string; name: string }[] = [];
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
            bms = list;
          }
        } catch {
          // Ignore
        }
      }
      setBookmarks(bms);

      if (defaultUrl.startsWith('#')) {
        setActiveMode('bookmark');
        const bmName = defaultUrl.substring(1);
        setSelectedBookmark(bmName);
      } else {
        setActiveMode('url');
        setSelectedBookmark(null);
      }
    }
  }, [isOpen, initialText, initialUrl]);

  if (!isOpen) return null;

  const handleSelectBookmark = (name: string) => {
    setSelectedBookmark(name);
    setUrl(`#${name}`);
    if (!displayText.trim() || bookmarks.some((b) => b.name === displayText.trim())) {
      setDisplayText(name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl || (cleanUrl === 'https://' && activeMode === 'url')) return;

    onInsertLink(cleanUrl, displayText.trim() || cleanUrl, openNewTab && !cleanUrl.startsWith('#'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">Insert / Edit Hyperlink</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded transition text-white/80 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection: Web Address vs Place in this Document (Bookmark) */}
        <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#252526] px-4 pt-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setActiveMode('url');
              if (url.startsWith('#')) setUrl('https://');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-medium border-b-2 transition-all cursor-pointer ${
              activeMode === 'url'
                ? 'border-[#185ABD] text-[#185ABD] dark:text-blue-400 font-semibold bg-white dark:bg-[#1E1E1E] rounded-t'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Web Address (URL)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveMode('bookmark');
              if (bookmarks.length > 0 && !selectedBookmark) {
                handleSelectBookmark(bookmarks[0].name);
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-medium border-b-2 transition-all cursor-pointer ${
              activeMode === 'bookmark'
                ? 'border-[#185ABD] text-[#185ABD] dark:text-blue-400 font-semibold bg-white dark:bg-[#1E1E1E] rounded-t'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Bookmark in this Document ({bookmarks.length})</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs text-slate-700 dark:text-slate-200">
          <div>
            <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1">Text to display:</label>
            <input
              type="text"
              value={displayText}
              onChange={(e) => setDisplayText(e.target.value)}
              placeholder="e.g. Executive Summary or Company Website"
              className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-600 dark:bg-[#252526] dark:text-slate-100 rounded outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD]"
              autoFocus={!initialText}
            />
          </div>

          {activeMode === 'url' ? (
            <>
              <div>
                <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1">Address (URL):</label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-600 dark:bg-[#252526] dark:text-slate-100 rounded outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD] font-mono text-[11px]"
                  autoFocus={!!initialText}
                />
              </div>

              {/* Quick Shortcuts */}
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span>Quick:</span>
                <button
                  type="button"
                  onClick={() => {
                    setUrl('https://www.google.com');
                    if (!displayText) setDisplayText('Google Search');
                  }}
                  className="text-[#185ABD] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Google
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => {
                    setUrl('https://en.wikipedia.org');
                    if (!displayText) setDisplayText('Wikipedia Reference');
                  }}
                  className="text-[#185ABD] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Wikipedia
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => {
                    setUrl('https://github.com');
                    if (!displayText) setDisplayText('GitHub Repository');
                  }}
                  className="text-[#185ABD] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  GitHub
                </button>
              </div>

              <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={openNewTab}
                  onChange={(e) => setOpenNewTab(e.target.checked)}
                  className="rounded text-[#185ABD]"
                />
                <span className="flex items-center gap-1">
                  <span>Open link in a new browser tab</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </span>
              </label>
            </>
          ) : (
            <div>
              <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1">
                Select a Bookmark to Link to:
              </label>
              <div className="border border-slate-300 dark:border-slate-700 rounded bg-slate-50 dark:bg-[#252526] min-h-[140px] max-h-[180px] overflow-y-auto p-1 divide-y divide-slate-100 dark:divide-slate-700">
                {bookmarks.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 italic text-[11px]">
                    No bookmarks defined in this document yet. Create bookmarks on the Insert tab first.
                  </div>
                ) : (
                  bookmarks.map((bm) => (
                    <div
                      key={bm.name}
                      onClick={() => handleSelectBookmark(bm.name)}
                      className={`p-2 rounded flex items-center justify-between cursor-pointer transition ${
                        selectedBookmark === bm.name
                          ? 'bg-blue-100/70 dark:bg-blue-900/40 text-[#185ABD] dark:text-blue-300 font-semibold'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Bookmark className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>{bm.name}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">#{bm.name}</span>
                    </div>
                  ))
                )}
              </div>
              {selectedBookmark && (
                <div className="mt-2 text-[11px] text-[#185ABD] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 p-2 rounded border border-blue-200 dark:border-blue-900 flex items-center gap-1.5">
                  <Bookmark className="w-3 h-3 shrink-0" />
                  <span>Target Bookmark: <strong>{selectedBookmark}</strong> (href=&quot;#{selectedBookmark}&quot;)</span>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!url.trim() || (url.trim() === 'https://' && activeMode === 'url')}
              className="px-4 py-1.5 font-semibold bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border dark:border-[#383838] hover:bg-[#104A9B] disabled:opacity-40 rounded shadow-sm flex items-center gap-1.5 transition cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{initialUrl && initialUrl !== 'https://' ? 'Update Link' : 'Insert Link'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
