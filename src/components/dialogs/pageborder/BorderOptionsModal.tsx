import React from 'react';
import { X } from 'lucide-react';

interface BorderOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  topDistancePt: number;
  setTopDistancePt: (val: number) => void;
  bottomDistancePt: number;
  setBottomDistancePt: (val: number) => void;
  leftDistancePt: number;
  setLeftDistancePt: (val: number) => void;
  rightDistancePt: number;
  setRightDistancePt: (val: number) => void;
  measureFrom: 'edge' | 'text';
  setMeasureFrom: (val: 'edge' | 'text') => void;
  surroundHeader: boolean;
  setSurroundHeader: (val: boolean) => void;
  surroundFooter: boolean;
  setSurroundFooter: (val: boolean) => void;
}

export const BorderOptionsModal: React.FC<BorderOptionsModalProps> = ({
  isOpen,
  onClose,
  topDistancePt,
  setTopDistancePt,
  bottomDistancePt,
  setBottomDistancePt,
  leftDistancePt,
  setLeftDistancePt,
  rightDistancePt,
  setRightDistancePt,
  measureFrom,
  setMeasureFrom,
  surroundHeader,
  setSurroundHeader,
  surroundFooter,
  setSurroundFooter,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 backdrop-blur-[1px] p-4">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-[420px] overflow-hidden text-slate-800 text-xs animate-in zoom-in-95 duration-100">
        {/* Header */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
          <span className="font-semibold tracking-wide">Borders and Shading Options</span>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white rounded p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col gap-3.5">
          <div>
            <span className="font-bold text-slate-700 block mb-1.5">Margin Distances (pt):</span>
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-2.5 rounded border border-slate-200 dark:bg-[#252526] dark:border-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Top:</span>
                <input
                  type="number"
                  value={topDistancePt}
                  onChange={(e) => setTopDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                  className="w-16 px-1.5 py-1 border border-slate-300 dark:border-slate-700 rounded text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 shadow-2xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Bottom:</span>
                <input
                  type="number"
                  value={bottomDistancePt}
                  onChange={(e) => setBottomDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                  className="w-16 px-1.5 py-1 border border-slate-300 dark:border-slate-700 rounded text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 shadow-2xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Left:</span>
                <input
                  type="number"
                  value={leftDistancePt}
                  onChange={(e) => setLeftDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                  className="w-16 px-1.5 py-1 border border-slate-300 dark:border-slate-700 rounded text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 shadow-2xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Right:</span>
                <input
                  type="number"
                  value={rightDistancePt}
                  onChange={(e) => setRightDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                  className="w-16 px-1.5 py-1 border border-slate-300 dark:border-slate-700 rounded text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 shadow-2xs"
                />
              </div>
            </div>
          </div>

          <div>
            <span className="font-bold text-slate-700 block mb-1">Measure from:</span>
            <select
              value={measureFrom}
              onChange={(e) => setMeasureFrom(e.target.value as any)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] shadow-2xs cursor-pointer"
            >
              <option value="edge">Edge of page</option>
              <option value="text">Text margins</option>
            </select>
          </div>

          <div className="bg-slate-50 p-2.5 rounded border border-slate-200 flex flex-col gap-2 dark:bg-[#252526] dark:border-slate-700">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={surroundHeader}
                onChange={(e) => setSurroundHeader(e.target.checked)}
                className="rounded text-[#185ABD] cursor-pointer"
              />
              <span>Surround header</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={surroundFooter}
                onChange={(e) => setSurroundFooter(e.target.checked)}
                className="rounded text-[#185ABD] cursor-pointer"
              />
              <span>Surround footer</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-1 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-medium rounded text-xs transition cursor-pointer shadow-xs"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
