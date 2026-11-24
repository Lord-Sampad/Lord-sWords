import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon, Globe, Check, AlertCircle } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface InsertPictureUrlDialogProps {
  onInsertPicture: (url: string) => void;
}

export const InsertPictureUrlDialog: React.FC<InsertPictureUrlDialogProps> = ({ onInsertPicture }) => {
  const { isInsertPictureUrlDialogOpen, setInsertPictureUrlDialogOpen } = useDocumentStore();

  const [url, setUrl] = useState('');
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (!isInsertPictureUrlDialogOpen) return;
    setUrl('https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80');
    setPreviewError(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setInsertPictureUrlDialogOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInsertPictureUrlDialogOpen, setInsertPictureUrlDialogOpen]);

  if (!isInsertPictureUrlDialogOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    onInsertPicture(url.trim());
    setInsertPictureUrlDialogOpen(false);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text.trim());
        setPreviewError(false);
      }
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 select-none animate-in fade-in duration-100 no-print"
      onClick={() => setInsertPictureUrlDialogOpen(false)}
    >
      <div
        className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-md overflow-hidden text-xs animate-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 flex items-center justify-between border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Insert Picture from Web URL</span>
          </div>
          <button
            onClick={() => setInsertPictureUrlDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Cancel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="image-url-input" className="text-[11px] font-semibold text-dialog-text">
                Image Web Address (URL):
              </label>
              <button
                type="button"
                onClick={handlePaste}
                className="text-[10px] text-brand-primary hover:underline cursor-pointer"
              >
                Paste from Clipboard
              </button>
            </div>
            <input
              id="image-url-input"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setPreviewError(false);
              }}
              placeholder="https://example.com/image.jpg"
              className="w-full px-2.5 py-1.5 bg-input-bg text-input-text border border-input-border rounded font-mono text-xs outline-none focus:border-input-border-focus"
              autoFocus
            />
          </div>

          {/* Preview Container */}
          <div className="border border-dialog-panel-border rounded p-2 bg-dialog-panel-bg flex flex-col items-center justify-center min-h-[140px] max-h-[180px] overflow-hidden">
            {url.trim() && !previewError ? (
              <img
                src={url}
                alt="Preview"
                onError={() => setPreviewError(true)}
                className="max-h-[160px] max-w-full object-contain rounded shadow-xs"
              />
            ) : previewError ? (
              <div className="flex flex-col items-center text-dialog-text-muted gap-1 py-4">
                <AlertCircle className="w-6 h-6 text-amber-500" />
                <span className="text-[11px]">Unable to load preview from this URL</span>
                <span className="text-[10px] text-dialog-text-muted">You can still try inserting it</span>
              </div>
            ) : (
              <div className="flex flex-col items-center text-dialog-text-muted gap-1 py-4">
                <ImageIcon className="w-6 h-6 text-dialog-text-muted" />
                <span className="text-[11px]">Enter a URL above to preview image</span>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-dialog-panel-border">
            <button
              type="submit"
              disabled={!url.trim()}
              className="bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-50 text-white px-5 py-1.5 rounded text-xs font-semibold shadow-xs transition cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Insert Picture</span>
            </button>
            <button
              type="button"
              onClick={() => setInsertPictureUrlDialogOpen(false)}
              className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-4 py-1.5 rounded text-xs font-medium transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
