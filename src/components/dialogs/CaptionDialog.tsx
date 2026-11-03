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
    if (onCaptionInserted) onCaptionInserted();
    onClose();
  };

  const previewStr = `${label} ${nextNumber}${captionText ? `: ${captionText}` : ''}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#185ABD] dark:bg-[#252526] text-white px-4 py-2.5 flex items-center justify-between border-b border-[#14489a] dark:border-[#383838]">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-white" />
            <span className="font-semibold text-sm">Insert Caption</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded transition text-white/80 hover:text-white"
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Label
              </label>
              <select
                value={label}
                onChange={(e) => setLabel(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="Figure">Figure</option>
                <option value="Table">Table</option>
                <option value="Equation">Equation</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Position
              </label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="below">Below selected item</option>
                <option value="above">Above selected item</option>
              </select>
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
