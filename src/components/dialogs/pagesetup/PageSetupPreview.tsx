import React from 'react';
import { PageOrientation, PageSize } from '../../../types/document';

interface PageSetupPreviewProps {
  top: number;
  bottom: number;
  left: number;
  right: number;
  orientationVal: PageOrientation;
  sizeVal: PageSize;
  columnsVal: number;
  columnGapVal: string;
  columnPresetVal: 'one' | 'two' | 'three' | 'left' | 'right';
  columnLineBetweenVal: boolean;
}

export const PageSetupPreview: React.FC<PageSetupPreviewProps> = ({
  top,
  bottom,
  left,
  right,
  orientationVal,
  sizeVal,
  columnsVal,
  columnGapVal,
  columnPresetVal,
  columnLineBetweenVal,
}) => {
  const isLandscape = orientationVal === 'landscape';

  return (
    <div className="border border-slate-200 rounded p-2.5 bg-slate-50 flex items-center justify-between dark:bg-[#252526] dark:border-slate-700">
      <div>
        <span className="font-semibold text-slate-700 block text-[11px]">Preview</span>
        <span className="text-slate-500 text-[10px]">
          {orientationVal.toUpperCase()} · {sizeVal.toUpperCase()} ·{' '}
          {columnsVal === 1 ? '1 Column' : `${columnsVal} Columns (${columnGapVal} gap)`}
        </span>
      </div>
      <div
        className={`border border-slate-300 bg-white shadow-xs transition-all relative ${
          isLandscape ? 'w-20 h-14' : 'w-14 h-20'
        }`}
      >
        {/* Margin border representation */}
        <div
          style={{
            top: `${Math.min(10, top * 4)}px`,
            bottom: `${Math.min(10, bottom * 4)}px`,
            left: `${Math.min(10, left * 4)}px`,
            right: `${Math.min(10, right * 4)}px`,
          }}
          className="absolute border border-dashed border-[#185ABD]/60 bg-blue-50/20 p-0.5 overflow-hidden flex gap-1 justify-between"
        >
          {/* 1 Column preview */}
          {columnsVal === 1 && (
            <div className="w-full flex flex-col justify-center gap-0.5">
              <div className="w-full h-0.5 bg-slate-300" />
              <div className="w-3/4 h-0.5 bg-slate-200" />
              <div className="w-4/5 h-0.5 bg-slate-200" />
            </div>
          )}

          {/* 2 Columns preview */}
          {columnsVal === 2 && (
            <>
              <div className={`${columnPresetVal === 'left' ? 'w-1/3' : columnPresetVal === 'right' ? 'w-2/3' : 'flex-1'} flex flex-col justify-center gap-0.5`}>
                <div className="w-full h-0.5 bg-slate-300" />
                <div className="w-3/4 h-0.5 bg-slate-200" />
                <div className="w-full h-0.5 bg-slate-200" />
              </div>
              {columnLineBetweenVal && <div className="w-[1px] bg-slate-300 h-full my-auto" />}
              <div className={`${columnPresetVal === 'left' ? 'w-2/3' : columnPresetVal === 'right' ? 'w-1/3' : 'flex-1'} flex flex-col justify-center gap-0.5`}>
                <div className="w-full h-0.5 bg-slate-300" />
                <div className="w-3/4 h-0.5 bg-slate-200" />
                <div className="w-4/5 h-0.5 bg-slate-200" />
              </div>
            </>
          )}

          {/* 3 Columns preview */}
          {columnsVal >= 3 && (
            <>
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-0.5 bg-slate-300" />
                <div className="w-3/4 h-0.5 bg-slate-200" />
                <div className="w-full h-0.5 bg-slate-200" />
              </div>
              {columnLineBetweenVal && <div className="w-[1px] bg-slate-300 h-full my-auto" />}
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-0.5 bg-slate-300" />
                <div className="w-3/4 h-0.5 bg-slate-200" />
                <div className="w-full h-0.5 bg-slate-200" />
              </div>
              {columnLineBetweenVal && <div className="w-[1px] bg-slate-300 h-full my-auto" />}
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <div className="w-full h-0.5 bg-slate-300" />
                <div className="w-3/4 h-0.5 bg-slate-200" />
                <div className="w-full h-0.5 bg-slate-200" />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
