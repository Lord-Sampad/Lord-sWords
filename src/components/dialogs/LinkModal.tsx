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
          const content = (window as any)?.__SIGNET_WORD_CONTENT__ || (window as any)?.__LORD_WORDS_CONTENT__ || document.querySelector('.document-page')?.innerHTML || '';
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
      <div className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 flex items-center justify-between border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide text-dialog-header-text">Insert / Edit Hyperlink</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection: Web Address vs Place in this Document (Bookmark) */}
        <div className="flex border-b border-dialog-panel-border bg-dialog-panel-bg px-4 pt-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setActiveMode('url');
              if (url.startsWith('#')) setUrl('https://');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-medium border-b-2 transition-all cursor-pointer ${
              activeMode === 'url'
                ? 'border-brand-primary text-brand-primary font-semibold bg-dialog-bg rounded-t'
                : 'border-transparent text-dialog-text-muted hover:text-dialog-text'
            }`}
          >
            {activeMode === 'url' ? <Check className="w-3.5 h-3.5 text-brand-primary" /> : <Globe className="w-3.5 h-3.5" />}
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
                ? 'border-brand-primary text-brand-primary font-semibold bg-dialog-bg rounded-t'
                : 'border-transparent text-dialog-text-muted hover:text-dialog-text'
            }`}
          >
            {activeMode === 'bookmark' ? <Check className="w-3.5 h-3.5 text-brand-primary" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span>Bookmark in this Document ({bookmarks.length})</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs text-dialog-text">
          <div>
            <label className="block text-dialog-text font-semibold mb-1">Text to display:</label>
            <input
              type="text"
              value={displayText}
              onChange={(e) => setDisplayText(e.target.value)}
              placeholder="e.g. Executive Summary or Company Website"
              className="w-full px-3 py-1.5 border border-input-border bg-input-bg text-input-text rounded outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              autoFocus={!initialText}
            />
          </div>

          {activeMode === 'url' ? (
            <>
              <div>
                <label className="block text-dialog-text font-semibold mb-1">Address (URL):</label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-1.5 border border-input-border bg-input-bg text-input-text rounded outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary font-mono text-[11px]"
                  autoFocus={!!initialText}
                />
              </div>

              {/* Quick Shortcuts */}
              <div className="flex items-center gap-1.5 text-[11px] text-dialog-text-muted">
                <span>Quick:</span>
                <button
                  type="button"
                  onClick={() => {
                    setUrl('https://www.google.com');
                    if (!displayText) setDisplayText('Google Search');
                  }}
                  className="text-brand-primary hover:underline cursor-pointer"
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
                  className="text-brand-primary hover:underline cursor-pointer"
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
                  className="text-brand-primary hover:underline cursor-pointer"
                >
                  GitHub
                </button>
              </div>

              <label className="flex items-center gap-2 text-dialog-text-muted cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={openNewTab}
                  onChange={(e) => setOpenNewTab(e.target.checked)}
                  className="rounded accent-brand-primary text-brand-primary"
                />
                <span className="flex items-center gap-1">
                  <span>Open link in a new browser tab</span>
                  <ExternalLink className="w-3 h-3 text-dialog-text-muted" />
                </span>
              </label>
            </>
          ) : (
            <div>
              <label className="block text-dialog-text font-semibold mb-1">
                Select a Bookmark to Link to:
              </label>
              <div className="border border-dialog-panel-border rounded bg-dialog-panel-bg min-h-[140px] max-h-[180px] overflow-y-auto p-1 divide-y divide-dialog-panel-border">
                {bookmarks.length === 0 ? (
                  <div className="py-8 text-center text-dialog-text-muted italic text-[11px]">
                    No bookmarks defined in this document yet. Create bookmarks on the Insert tab first.
                  </div>
                ) : (
                  bookmarks.map((bm) => (
                    <div
                      key={bm.name}
                      onClick={() => handleSelectBookmark(bm.name)}
                      className={`p-2 rounded flex items-center justify-between cursor-pointer transition ${
                        selectedBookmark === bm.name
                          ? 'bg-brand-primary/10 border border-brand-primary text-brand-primary font-semibold ring-1 ring-brand-primary/20'
                          : 'hover:bg-surface-hover text-dialog-text'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {selectedBookmark === bm.name ? (
                          <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                        )}
                        <span>{bm.name}</span>
                      </div>
                      <span className="font-mono text-[10px] text-dialog-text-muted">#{bm.name}</span>
                    </div>
                  ))
                )}
              </div>
              {selectedBookmark && (
                <div className="mt-2 text-[11px] text-brand-primary bg-brand-primary/10 p-2 rounded border border-brand-primary/20 flex items-center gap-1.5">
                  <Bookmark className="w-3 h-3 shrink-0" />
                  <span>Target Bookmark: <strong>{selectedBookmark}</strong> (href=&quot;#{selectedBookmark}&quot;)</span>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-dialog-footer-border">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover border border-dialog-btn-secondary-border text-dialog-btn-secondary-text rounded transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!url.trim() || (url.trim() === 'https://' && activeMode === 'url')}
              className="px-4 py-1.5 font-semibold bg-brand-primary hover:bg-brand-hover text-white disabled:opacity-40 rounded shadow-sm flex items-center gap-1.5 transition cursor-pointer"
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
