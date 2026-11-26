import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

interface DropCapDialogProps {
  onApplyDropCap: (config: { mode: 'none' | 'drop' | 'margin'; lines: number; distancePt: number; font: string }) => void;
}

const DROP_CAP_FONTS = [
  'Calibri',
  'Aptos',
  'Times New Roman',
  'Georgia',
  'Garamond',
  'Arial',
  'Segoe UI',
  'Cambria',
  'Verdana',
  'Palatino Linotype',
];

export const DropCapDialog: React.FC<DropCapDialogProps> = ({ onApplyDropCap }) => {
  const isOpen = useDocumentStore((s) => s.isDropCapDialogOpen);
  const setOpen = useDocumentStore((s) => s.setDropCapDialogOpen);

  const [mode, setMode] = useState<'none' | 'drop' | 'margin'>('drop');
  const [font, setFont] = useState('Calibri');
  const [lines, setLines] = useState(3);
  const [distancePt, setDistancePt] = useState(0);

  useEffect(() => {
    if (isOpen) {
      try {
        const current = TauriDocxService.getActiveDropCap();
        setMode(current.mode === 'none' ? 'drop' : current.mode);
        setFont(current.font || 'Calibri');
        setLines(current.lines || 3);
        setDistancePt(current.distancePt || 0);
      } catch {}
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyDropCap({
      mode,
      lines: Math.max(1, Math.min(10, lines)),
      distancePt: Math.max(0, Math.min(72, distancePt)),
      font,
    });
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-[1px] font-sans"
      onClick={() => setOpen(false)}
    >
      <div
        className="bg-white border border-slate-300 rounded-md shadow-2xl w-[360px] text-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
          <span className="text-xs font-semibold text-slate-800">Drop Cap</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-4 space-y-4 text-xs">
          {/* Position Section */}
          <div>
            <span className="text-[11px] font-semibold text-slate-600 block mb-2">Position</span>
            <div className="grid grid-cols-3 gap-2.5">
              {/* None */}
              <button
                type="button"
                onClick={() => setMode('none')}
                className={`flex flex-col items-center p-2 rounded border transition cursor-pointer ${
                  mode === 'none'
                    ? 'border-[#185ABD] bg-blue-50/70 ring-1 ring-[#185ABD]'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <svg width="46" height="40" viewBox="0 0 46 40" className="mb-1.5">
                  <rect x="1" y="1" width="44" height="38" fill="#FFF" stroke="#CBD5E1" strokeWidth="1" />
                  <line x1="7" y1="8" x2="39" y2="8" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="7" y1="14" x2="39" y2="14" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="7" y1="20" x2="39" y2="20" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="7" y1="26" x2="39" y2="26" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="7" y1="32" x2="30" y2="32" stroke="#64748B" strokeWidth="1.5" />
                </svg>
                <span className="text-[11px] font-medium">None</span>
              </button>

              {/* Dropped */}
              <button
                type="button"
                onClick={() => setMode('drop')}
                className={`flex flex-col items-center p-2 rounded border transition cursor-pointer ${
                  mode === 'drop'
                    ? 'border-[#185ABD] bg-blue-50/70 ring-1 ring-[#185ABD]'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <svg width="46" height="40" viewBox="0 0 46 40" className="mb-1.5">
                  <rect x="1" y="1" width="44" height="38" fill="#FFF" stroke="#CBD5E1" strokeWidth="1" />
                  <text x="6" y="21" fontSize="17" fontWeight="700" fill="#185ABD" fontFamily="Georgia, serif">
                    A
                  </text>
                  <line x1="21" y1="9" x2="39" y2="9" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="21" y1="14.5" x2="39" y2="14.5" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="21" y1="20" x2="39" y2="20" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="7" y1="26.5" x2="39" y2="26.5" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="7" y1="32" x2="32" y2="32" stroke="#64748B" strokeWidth="1.5" />
                </svg>
                <span className="text-[11px] font-medium">Dropped</span>
              </button>

              {/* In margin */}
              <button
                type="button"
                onClick={() => setMode('margin')}
                className={`flex flex-col items-center p-2 rounded border transition cursor-pointer ${
                  mode === 'margin'
                    ? 'border-[#185ABD] bg-blue-50/70 ring-1 ring-[#185ABD]'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <svg width="46" height="40" viewBox="0 0 46 40" className="mb-1.5">
                  <rect x="1" y="1" width="44" height="38" fill="#FFF" stroke="#CBD5E1" strokeWidth="1" />
                  <text x="4" y="21" fontSize="16" fontWeight="700" fill="#185ABD" fontFamily="Georgia, serif">
                    A
                  </text>
                  <line x1="18" y1="9" x2="40" y2="9" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="18" y1="14.5" x2="40" y2="14.5" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="18" y1="20" x2="40" y2="20" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="18" y1="26" x2="40" y2="26" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="18" y1="31.5" x2="35" y2="31.5" stroke="#64748B" strokeWidth="1.5" />
                </svg>
                <span className="text-[11px] font-medium">In margin</span>
              </button>
            </div>
          </div>

          {/* Options Section */}
          <div className="pt-2 border-t border-slate-200 space-y-2.5">
            <span className="text-[11px] font-semibold text-slate-600 block">Options</span>

            <div className="flex items-center justify-between gap-3">
              <label className="text-slate-700 w-32">Font:</label>
              <select
                value={font}
                disabled={mode === 'none'}
                onChange={(e) => setFont(e.target.value)}
                className="flex-1 px-2 py-1 border border-slate-300 rounded bg-white disabled:bg-slate-100 disabled:text-slate-400 outline-none focus:border-[#185ABD]"
              >
                {DROP_CAP_FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="text-slate-700 w-32">Lines to drop:</label>
              <input
                type="number"
                min={1}
                max={10}
                value={lines}
                disabled={mode === 'none'}
                onChange={(e) => setLines(Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)))}
                className="w-24 px-2 py-1 border border-slate-300 rounded bg-white disabled:bg-slate-100 disabled:text-slate-400 outline-none focus:border-[#185ABD]"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="text-slate-700 w-32">Distance from text (pt):</label>
              <input
                type="number"
                min={0}
                max={72}
                step={1}
                value={distancePt}
                disabled={mode === 'none'}
                onChange={(e) => setDistancePt(Math.max(0, Math.min(72, parseFloat(e.target.value) || 0)))}
                className="w-24 px-2 py-1 border border-slate-300 rounded bg-white disabled:bg-slate-100 disabled:text-slate-400 outline-none focus:border-[#185ABD]"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-1.5 border border-slate-300 rounded bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-1.5 rounded bg-[#185ABD] hover:bg-[#104A9B] text-white font-medium cursor-pointer transition shadow-xs"
            >
              OK
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
