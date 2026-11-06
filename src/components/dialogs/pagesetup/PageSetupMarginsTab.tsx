import React from 'react';
import { PageOrientation } from '../../../types/document';

interface PageSetupMarginsTabProps {
  top: number;
  setTop: (val: number) => void;
  bottom: number;
  setBottom: (val: number) => void;
  left: number;
  setLeft: (val: number) => void;
  right: number;
  setRight: (val: number) => void;
  orientationVal: PageOrientation;
  setOrientationVal: (val: PageOrientation) => void;
}

export const PageSetupMarginsTab: React.FC<PageSetupMarginsTabProps> = ({
  top,
  setTop,
  bottom,
  setBottom,
  left,
  setLeft,
  right,
  setRight,
  orientationVal,
  setOrientationVal,
}) => {
  return (
    <div className="space-y-4">
      <div className="border border-slate-200 rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
          Margins
        </span>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label className="text-slate-600">Top:</label>
            <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-24">
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={top}
                onChange={(e) => setTop(parseFloat(e.target.value) || 0)}
                className="w-full text-right outline-none text-xs"
              />
              <span className="text-slate-400 ml-1">"</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-slate-600">Bottom:</label>
            <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-24">
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={bottom}
                onChange={(e) => setBottom(parseFloat(e.target.value) || 0)}
                className="w-full text-right outline-none text-xs"
              />
              <span className="text-slate-400 ml-1">"</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-slate-600">Left:</label>
            <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-24">
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={left}
                onChange={(e) => setLeft(parseFloat(e.target.value) || 0)}
                className="w-full text-right outline-none text-xs"
              />
              <span className="text-slate-400 ml-1">"</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-slate-600">Right:</label>
            <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-24">
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={right}
                onChange={(e) => setRight(parseFloat(e.target.value) || 0)}
                className="w-full text-right outline-none text-xs"
              />
              <span className="text-slate-400 ml-1">"</span>
            </div>
          </div>
        </div>
      </div>

      {/* Orientation Group */}
      <div className="border border-slate-200 rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
          Orientation
        </span>
        <div className="flex items-center gap-4 pt-1">
          <button
            type="button"
            onClick={() => setOrientationVal('portrait')}
            className={`flex flex-col items-center gap-1.5 p-2.5 rounded border transition cursor-pointer flex-1 ${
              orientationVal === 'portrait'
                ? 'border-[#185ABD] bg-blue-50/50 text-[#185ABD] ring-1 ring-[#185ABD]'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className="w-8 h-11 border-2 border-slate-400 rounded-xs bg-white shadow-xs flex flex-col p-1 gap-0.5">
              <div className="w-full h-1 bg-slate-300 rounded-full" />
              <div className="w-3/4 h-1 bg-slate-200 rounded-full" />
              <div className="w-full h-1 bg-slate-200 rounded-full" />
            </div>
            <span className="text-xs font-medium">Portrait</span>
          </button>

          <button
            type="button"
            onClick={() => setOrientationVal('landscape')}
            className={`flex flex-col items-center gap-1.5 p-2.5 rounded border transition cursor-pointer flex-1 ${
              orientationVal === 'landscape'
                ? 'border-[#185ABD] bg-blue-50/50 text-[#185ABD] ring-1 ring-[#185ABD]'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className="w-11 h-8 border-2 border-slate-400 rounded-xs bg-white shadow-xs flex flex-col p-1 gap-0.5">
              <div className="w-full h-1 bg-slate-300 rounded-full" />
              <div className="w-3/4 h-1 bg-slate-200 rounded-full" />
            </div>
            <span className="text-xs font-medium">Landscape</span>
          </button>
        </div>
      </div>
    </div>
  );
};
