import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon, Table as TableIcon, Hash, Check } from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';

interface CaptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptionInserted?: () => void;
}

export const CaptionDialog: React.FC<CaptionDialogProps> = ({
  isOpen,
  onClose,
  onCaptionInserted,
}) => {
  const [label, setLabel] = useState<'Figure' | 'Table' | 'Equation'>('Figure');
  const [captionText, setCaptionText] = useState('');
  const [position, setPosition] = useState<'below' | 'above'>('below');
  const [nextNumber, setNextNumber] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const eng = TauriDocxService.getEngine();
      let count = 0;
      eng.document.body.forEach((b) => {
        if (b.type === 'paragraph' && b.data.is_caption && b.data.caption_label === label) {
          count++;
        }
      });
      setNextNumber(count + 1);
    } catch {
      setNextNumber(1);
    }
  }, [isOpen, label]);

  if (!isOpen) return null;

  const handleApply = () => {
    TauriDocxService.insertCaption(label, captionText.trim(), position);
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret: true },
      })
    );
    if (onCaptionInserted) onCaptionInserted();
    onClose();
  };

  const previewStr = `${label} ${nextNumber}${captionText ? `: ${captionText}` : ''}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Insert Caption</span>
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
        <div className="p-5 space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Caption
            </label>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1.5 bg-slate-100 dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                {label} {nextNumber}:
              </span>
              <input
                type="text"
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                placeholder="Description of figure, diagram, or chart..."
                autoFocus
                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Label Type:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Figure', 'Table', 'Equation'] as const).map((lbl) => {
                  const isSelected = label === lbl;
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setLabel(lbl)}
                      className={`p-2 rounded-lg border text-center transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                      <span>{lbl}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Position:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'below', label: 'Below selected item' },
                  { id: 'above', label: 'Above selected item' },
                ].map((pos) => {
                  const isSelected = position === pos.id;
                  return (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => setPosition(pos.id as any)}
                      className={`p-2 rounded-lg border text-center transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                      <span>{pos.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Preview Box */}
          <div className="bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-slate-700 rounded p-3 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Preview</span>
            <div className="text-xs italic text-slate-700 dark:text-slate-300 font-sans">
              {previewStr}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#2A2A2A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-4 py-1.5 rounded bg-[#185ABD] hover:bg-[#154fa8] text-white font-medium text-xs shadow-xs transition"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
