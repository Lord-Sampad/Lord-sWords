import React from 'react';
import { Check } from 'lucide-react';

interface PageSetupColumnsTabProps {
  columnsVal: number;
  setColumnsVal: (val: number) => void;
  columnGapVal: string;
  setColumnGapVal: (gap: string) => void;
  columnLineBetweenVal: boolean;
  setColumnLineBetweenVal: (val: boolean) => void;
  columnPresetVal: 'one' | 'two' | 'three' | 'left' | 'right';
  setColumnPresetVal: (preset: 'one' | 'two' | 'three' | 'left' | 'right') => void;
  equalWidth: boolean;
  setEqualWidth: (equal: boolean) => void;
  onPresetSelect: (preset: 'one' | 'two' | 'three' | 'left' | 'right') => void;
}

export const PageSetupColumnsTab: React.FC<PageSetupColumnsTabProps> = ({
  columnsVal,
  setColumnsVal,
  columnGapVal,
  setColumnGapVal,
  columnLineBetweenVal,
  setColumnLineBetweenVal,
  columnPresetVal,
  setColumnPresetVal,
  equalWidth,
  setEqualWidth,
  onPresetSelect,
}) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-100">
      {/* Presets Gallery */}
      <div className="border border-slate-200 rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
          Presets
        </span>
        <div className="grid grid-cols-5 gap-2 pt-1">
          {/* One */}
          <button
            type="button"
            onClick={() => onPresetSelect('one')}
            className={`relative flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
              columnPresetVal === 'one' && columnsVal === 1
                ? 'border-[#185ABD] bg-blue-50/70 ring-2 ring-[#185ABD]/20 text-[#185ABD] font-semibold'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            {columnPresetVal === 'one' && columnsVal === 1 && (
              <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-1 right-1" />
            )}
            <div className="w-8 h-10 border border-slate-400 bg-white p-1 flex flex-col justify-center gap-0.5 shadow-2xs">
              <div className="w-full h-1 bg-slate-300" />
              <div className="w-full h-1 bg-slate-200" />
              <div className="w-full h-1 bg-slate-200" />
              <div className="w-full h-1 bg-slate-200" />
            </div>
            <span className="text-[10.5px] font-medium">One</span>
          </button>

          {/* Two */}
          <button
            type="button"
            onClick={() => onPresetSelect('two')}
            className={`relative flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
              columnPresetVal === 'two' && columnsVal === 2
                ? 'border-[#185ABD] bg-blue-50/70 ring-2 ring-[#185ABD]/20 text-[#185ABD] font-semibold'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            {columnPresetVal === 'two' && columnsVal === 2 && (
              <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-1 right-1" />
            )}
            <div className="w-8 h-10 border border-slate-400 bg-white p-1 flex justify-between gap-1 shadow-2xs">
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
            </div>
            <span className="text-[10.5px] font-medium">Two</span>
          </button>

          {/* Three */}
          <button
            type="button"
            onClick={() => onPresetSelect('three')}
            className={`relative flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
              columnPresetVal === 'three' && columnsVal === 3
                ? 'border-[#185ABD] bg-blue-50/70 ring-2 ring-[#185ABD]/20 text-[#185ABD] font-semibold'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            {columnPresetVal === 'three' && columnsVal === 3 && (
              <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-1 right-1" />
            )}
            <div className="w-8 h-10 border border-slate-400 bg-white p-0.5 flex justify-between gap-0.5 shadow-2xs">
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
            </div>
            <span className="text-[10.5px] font-medium">Three</span>
          </button>

          {/* Left */}
          <button
            type="button"
            onClick={() => onPresetSelect('left')}
            className={`relative flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
              columnPresetVal === 'left'
                ? 'border-[#185ABD] bg-blue-50/70 ring-2 ring-[#185ABD]/20 text-[#185ABD] font-semibold'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            {columnPresetVal === 'left' && (
              <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-1 right-1" />
            )}
            <div className="w-8 h-10 border border-slate-400 bg-white p-1 flex justify-between gap-1 shadow-2xs">
              <div className="w-2 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
            </div>
            <span className="text-[10.5px] font-medium">Left</span>
          </button>

          {/* Right */}
          <button
            type="button"
            onClick={() => onPresetSelect('right')}
            className={`relative flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
              columnPresetVal === 'right'
                ? 'border-[#185ABD] bg-blue-50/70 ring-2 ring-[#185ABD]/20 text-[#185ABD] font-semibold'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            {columnPresetVal === 'right' && (
              <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-1 right-1" />
            )}
            <div className="w-8 h-10 border border-slate-400 bg-white p-1 flex justify-between gap-1 shadow-2xs">
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
              <div className="w-2 flex flex-col justify-center gap-0.5">
                <div className="w-full h-1 bg-slate-300" />
                <div className="w-full h-1 bg-slate-200" />
              </div>
            </div>
            <span className="text-[10.5px] font-medium">Right</span>
          </button>
        </div>
      </div>

      {/* Number of columns & Line between */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center justify-between border border-slate-200 rounded p-2.5">
          <label className="text-slate-700 font-medium">Number of columns:</label>
          <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-2 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-20 justify-between">
            <span className="font-semibold text-slate-800">{columnsVal}</span>
            <div className="flex flex-col -space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(4, columnsVal + 1);
                  setColumnsVal(next);
                  setColumnPresetVal(next === 1 ? 'one' : next === 2 ? 'two' : 'three');
                }}
                className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = Math.max(1, columnsVal - 1);
                  setColumnsVal(next);
                  setColumnPresetVal(next === 1 ? 'one' : next === 2 ? 'two' : 'three');
                }}
                className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
              >
                ▼
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center border border-slate-200 rounded p-2.5">
          <label className="flex items-center gap-2 cursor-pointer text-slate-700 select-none">
            <input
              type="checkbox"
              checked={columnLineBetweenVal}
              onChange={(e) => setColumnLineBetweenVal(e.target.checked)}
              className="rounded text-[#185ABD] focus:ring-0"
            />
            <span className="font-medium">Line between columns</span>
          </label>
        </div>
      </div>

      {/* Width and Spacing */}
      <div className="border border-slate-200 rounded p-3 relative space-y-2.5">
        <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
          Width and Spacing
        </span>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label className="text-slate-600">Column spacing (Gap):</label>
            <select
              value={columnGapVal}
              onChange={(e) => setColumnGapVal(e.target.value)}
              className="border border-slate-300 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 text-xs outline-none focus:border-[#185ABD]"
            >
              <option value="0.25in">0.25 in (Narrow)</option>
              <option value="0.35in">0.35 in</option>
              <option value="0.5in">0.5 in (Standard)</option>
              <option value="0.75in">0.75 in</option>
              <option value="1.0in">1.0 in (Wide)</option>
            </select>
          </div>

          <div className="flex items-center">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 select-none">
              <input
                type="checkbox"
                checked={equalWidth}
                onChange={(e) => setEqualWidth(e.target.checked)}
                className="rounded text-[#185ABD] focus:ring-0"
              />
              <span>Equal column width</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
