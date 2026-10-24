import React, { useState, useEffect } from 'react';
import { X, Link2, Check, ExternalLink } from 'lucide-react';

interface LinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertLink: (url: string, displayText?: string, openNewTab?: boolean) => void;
  initialText?: string;
}

export const LinkModal: React.FC<LinkModalProps> = ({
  isOpen,
  onClose,
  onInsertLink,
  initialText = '',
}) => {
  const [url, setUrl] = useState('https://');
  const [displayText, setDisplayText] = useState('');
  const [openNewTab, setOpenNewTab] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setDisplayText(initialText || '');
      setUrl('https://');
    }
  }, [isOpen, initialText]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl || cleanUrl === 'https://') return;

    onInsertLink(cleanUrl, displayText.trim() || cleanUrl, openNewTab);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white rounded-lg shadow-2xl border border-slate-300 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#185ABD] text-white px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">Insert Hyperlink</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded transition text-white/80 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs text-slate-700">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Text to display:</label>
            <input
              type="text"
              value={displayText}
              onChange={(e) => setDisplayText(e.target.value)}
              placeholder="e.g. Learn more about our strategy"
              className="w-full px-3 py-1.5 border border-slate-300 rounded outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD]"
              autoFocus={!initialText}
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Address (URL):</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3 py-1.5 border border-slate-300 rounded outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD] font-mono text-[11px]"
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
              className="text-[#185ABD] hover:underline"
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
              className="text-[#185ABD] hover:underline"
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
              className="text-[#185ABD] hover:underline"
            >
              GitHub
            </button>
          </div>

          <label className="flex items-center gap-2 text-slate-600 cursor-pointer pt-1">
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

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!url.trim() || url.trim() === 'https://'}
              className="px-4 py-1.5 font-semibold bg-[#185ABD] hover:bg-[#104A9B] disabled:opacity-40 text-white rounded shadow-sm flex items-center gap-1.5 transition"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Insert Link</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
