import React from 'react';
import { Check } from 'lucide-react';
import { CustomColorsSection } from '../../shared/CustomColorsSection';

interface ShadingTabProps {
  shadingColor: string;
  setShadingColor: (color: string) => void;
  shadingPattern: string;
  setShadingPattern: (pattern: string) => void;
}

export const ShadingTab: React.FC<ShadingTabProps> = ({
  shadingColor,
  setShadingColor,
  shadingPattern,
  setShadingPattern,
}) => {
  return (
    <div className="grid grid-cols-12 gap-5 py-2">
      <div className="col-span-7 flex flex-col gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Fill Color:
            </span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={shadingColor === 'transparent' ? '#FFFFFF' : shadingColor}
                onChange={(e) => setShadingColor(e.target.value)}
                className="w-7 h-6 p-0 border border-slate-300 rounded cursor-pointer shadow-xs"
                title="Pick custom background fill color"
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 border border-slate-200 rounded-md p-2.5 bg-slate-50 dark:bg-[#252526] dark:border-slate-700">
            {[
              { name: 'No Color', val: '#FFFFFF' },
              { name: 'Light Blue', val: '#E0F2FE' },
              { name: 'Light Green', val: '#DCFCE7' },
              { name: 'Light Yellow', val: '#FEF9C3' },
              { name: 'Light Orange', val: '#FFEDD5' },
              { name: 'Light Red', val: '#FEE2E2' },
              { name: 'Light Purple', val: '#F3E8FF' },
              { name: 'Light Slate', val: '#F1F5F9' },
              { name: 'Warm Cream', val: '#FFFBEB' },
              { name: 'Dark Navy', val: '#0F172A' },
            ].map((swatch) => (
              <button
                key={swatch.val}
                onClick={() => setShadingColor(swatch.val)}
                className={`h-7 rounded border flex items-center justify-center cursor-pointer transition ${
                  shadingColor === swatch.val
                    ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                    : 'border-slate-300 hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.val }}
                title={swatch.name}
              >
                {shadingColor === swatch.val && (
                  <Check className={`w-3.5 h-3.5 ${swatch.val === '#0F172A' ? 'text-white' : 'text-[#185ABD]'}`} />
                )}
              </button>
            ))}
          </div>
          <CustomColorsSection
            currentColor={shadingColor === 'transparent' ? '#FFFFFF' : shadingColor}
            onSelectColor={(hex) => setShadingColor(hex)}
            editorTitle="Custom Fill Color"
            swatchClassName="w-6 h-6"
          />
        </div>

        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
            Patterns / Tint:
          </span>
          <div className="flex items-center gap-2">
            <select
              value={shadingPattern}
              onChange={(e) => setShadingPattern(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] shadow-xs cursor-pointer"
            >
              <option value="clear">Clear (Solid Fill)</option>
              <option value="5%">5% Tint</option>
              <option value="10%">10% Tint</option>
              <option value="20%">20% Tint</option>
              <option value="25%">25% Tint</option>
              <option value="50%">50% Tint</option>
              <option value="75%">75% Tint</option>
            </select>
          </div>
        </div>

        <div className="mt-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
            Apply to:
          </span>
          <select className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] shadow-xs cursor-pointer">
            <option>Paragraph</option>
            <option>Text</option>
          </select>
        </div>
      </div>

      <div className="col-span-5 flex flex-col gap-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
          Shading Preview:
        </span>
        <div className="border border-slate-300 rounded-md bg-slate-100 p-4 flex flex-col items-center justify-center min-h-[190px]">
          <div
            className="w-40 h-28 rounded border border-slate-300 p-3 shadow-xs flex flex-col justify-center gap-2 transition-colors"
            style={{ backgroundColor: shadingColor === 'transparent' ? '#FFFFFF' : shadingColor }}
          >
            <div className="w-full h-1.5 bg-slate-700/60 rounded-xs" />
            <div className="w-4/5 h-1.5 bg-slate-500/60 rounded-xs" />
            <div className="w-3/4 h-1.5 bg-slate-500/60 rounded-xs" />
            <div className="w-1/2 h-1.5 bg-slate-400/60 rounded-xs" />
          </div>
        </div>
      </div>
    </div>
  );
};
