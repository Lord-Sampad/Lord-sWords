import React, { useState, useEffect } from 'react';
import { X, Scale, Check } from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';

interface MarkAuthorityDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthorityMarked?: () => void;
}

export const MarkAuthorityDialog: React.FC<MarkAuthorityDialogProps> = ({
  isOpen,
  onClose,
  onAuthorityMarked,
}) => {
  const [citationText, setCitationText] = useState('');
  const [category, setCategory] = useState<'cases' | 'statutes' | 'rules' | 'other'>('cases');
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const sel = TauriDocxService.getSelectedText().trim();
      setCitationText(sel || '');
      setSuccessMsg(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleMark = () => {
    if (!citationText.trim()) return;
    TauriDocxService.markCitationAuthority(citationText.trim(), category);
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret: false },
      })
    );
    setSuccessMsg(true);
    if (onAuthorityMarked) onAuthorityMarked();
    setTimeout(() => {
      setSuccessMsg(false);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Mark Citation (Table of Authorities)</span>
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
              Selected text / Citation:
            </label>
            <textarea
              rows={3}
              value={citationText}
              onChange={(e) => setCitationText(e.target.value)}
              placeholder="e.g. Roe v. Wade, 410 U.S. 113 (1973)"
              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Category:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'cases', label: 'Cases' },
                { id: 'statutes', label: 'Statutes' },
                { id: 'rules', label: 'Rules & Regulations' },
                { id: 'other', label: 'Other Authorities' },
              ].map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id as any)}
                    className={`p-2 rounded-lg border text-center transition cursor-pointer flex items-center justify-between text-xs ${
                      isSelected
                        ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20 shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>{cat.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {successMsg && (
            <div className="p-2 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 rounded border border-green-200 dark:border-green-800 text-[11px] flex items-center gap-1.5 animate-in fade-in">
              <Check className="w-3.5 h-3.5 text-green-600" />
              <span>Authority citation marked successfully.</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#2A2A2A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition"
          >
            Close
          </button>
          <button
            onClick={handleMark}
            disabled={!citationText.trim()}
            className="px-4 py-1.5 rounded bg-[#185ABD] hover:bg-[#154fa8] text-white font-medium text-xs shadow-xs transition disabled:opacity-50"
          >
            Mark
          </button>
        </div>
      </div>
    </div>
  );
};
