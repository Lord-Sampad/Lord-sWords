import React from 'react';

interface PageSetupLayoutTabProps {
  differentFirstPage: boolean;
  setDifferentFirstPage: (val: boolean) => void;
  columnsVal: number;
  columnGapVal: string;
  columnLineBetweenVal: boolean;
  onGoToColumns: () => void;
}

export const PageSetupLayoutTab: React.FC<PageSetupLayoutTabProps> = ({
  differentFirstPage,
  setDifferentFirstPage,
  columnsVal,
  columnGapVal,
  columnLineBetweenVal,
  onGoToColumns,
}) => {
  return (
    <div className="space-y-4">
      <div className="border border-slate-200 rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
          Section & Page
        </span>
        <div className="space-y-3 pt-1">
          <div>
            <label className="text-slate-600 block mb-1">Section start:</label>
            <select className="w-full border border-slate-300 rounded p-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-700 outline-none">
              <option>New page</option>
              <option>Continuous</option>
              <option>Even page</option>
              <option>Odd page</option>
            </select>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={differentFirstPage}
                onChange={(e) => setDifferentFirstPage(e.target.checked)}
                className="rounded text-[#185ABD] focus:ring-0"
              />
              <span>Different first page header and footer</span>
            </label>
          </div>
        </div>
      </div>

      {/* Quick Columns summary link under Layout */}
      <div className="border border-slate-200 rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
          Document Columns
        </span>
        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="font-semibold text-slate-800 block">
              {columnsVal === 1 ? '1 Column (Standard)' : `${columnsVal} Columns`}
            </span>
            <span className="text-[10px] text-slate-500">
              Gap: {columnGapVal} {columnLineBetweenVal ? '· Line Between' : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={onGoToColumns}
            className="px-2.5 py-1 bg-blue-50 text-[#185ABD] hover:bg-blue-100 font-semibold rounded text-xs transition cursor-pointer"
          >
            Configure Columns...
          </button>
        </div>
      </div>
    </div>
  );
};
