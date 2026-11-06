import React from 'react';
import { PageSize } from '../../../types/document';

interface PageSetupPaperTabProps {
  sizeVal: PageSize;
  setSizeVal: (size: PageSize) => void;
}

export const PageSetupPaperTab: React.FC<PageSetupPaperTabProps> = ({
  sizeVal,
  setSizeVal,
}) => {
  return (
    <div className="space-y-4">
      <div className="border border-slate-200 rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
          Paper Size
        </span>
        <div className="space-y-3 pt-1">
          <div>
            <label className="text-slate-600 block mb-1">Paper size:</label>
            <select
              value={sizeVal}
              onChange={(e) => setSizeVal(e.target.value as PageSize)}
              className="w-full border border-slate-300 rounded p-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-700 outline-none focus:border-[#185ABD]"
            >
              <option value="letter">Letter (8.5" × 11")</option>
              <option value="legal">Legal (8.5" × 14")</option>
              <option value="executive">Executive (7.25" × 10.5")</option>
              <option value="a4">A4 (8.27" × 11.69" / 210 × 297 mm)</option>
              <option value="a5">A5 (5.83" × 8.27" / 148 × 210 mm)</option>
              <option value="a3">A3 (11.69" × 16.54" / 297 × 420 mm)</option>
              <option value="b5">B5 (7.17" × 10.12" / 182 × 257 mm)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Standard Width:</span>
              <span className="font-semibold text-slate-800">
                {sizeVal === 'letter' || sizeVal === 'legal' ? '8.5"' : sizeVal === 'a4' ? '8.27"' : sizeVal === 'a5' ? '5.83"' : '7.25"'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Standard Height:</span>
              <span className="font-semibold text-slate-800">
                {sizeVal === 'letter' ? '11"' : sizeVal === 'legal' ? '14"' : sizeVal === 'a4' ? '11.69"' : sizeVal === 'a5' ? '8.27"' : '10.5"'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
