import React from 'react';
import {
  Paintbrush,
  Palette,
  Square,
  Sparkles,
  AlignLeft,
  RotateCw,
  Trash2,
  ChevronDown,
  Layers,
  Check,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

export interface DrawingToolsTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onOpenDrawingEditor?: () => void;
  onUpdateDrawingStyle?: (updates: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    shadow?: boolean;
    rounded?: boolean;
  }) => void;
  onDeleteDrawing?: () => void;
}

export const DrawingToolsTab: React.FC<DrawingToolsTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onOpenDrawingEditor,
  onUpdateDrawingStyle,
  onDeleteDrawing,
}) => {
  const {
    drawingFillColor,
    setDrawingFillColor,
    drawingStrokeColor,
    setDrawingStrokeColor,
    drawingStrokeWidth,
    setDrawingStrokeWidth,
    drawingEffect,
    setDrawingEffect,
  } = useDocumentStore();

  const showFillMenu = activeMenu === 'drawingFill';
  const showOutlineMenu = activeMenu === 'drawingOutline';
  const showEffectsMenu = activeMenu === 'drawingEffects';

  const fillColors = [
    { name: 'None / Transparent', value: 'transparent' },
    { name: 'Pure White', value: '#FFFFFF' },
    { name: 'Soft Slate', value: '#F8FAFC' },
    { name: 'Ice Blue', value: '#EFF6FF' },
    { name: 'Pale Mint', value: '#F0FDF4' },
    { name: 'Soft Amber', value: '#FFFBEB' },
    { name: 'Warm Rose', value: '#FFF1F2' },
    { name: 'Dark Slate', value: '#1E293B' },
  ];

  const outlineColors = [
    { name: 'Primary Blue', value: '#0078D4' },
    { name: 'Emerald Green', value: '#107C41' },
    { name: 'Crimson Red', value: '#D13438' },
    { name: 'Amber Orange', value: '#D83B01' },
    { name: 'Royal Purple', value: '#5C2D91' },
    { name: 'Slate Gray', value: '#64748B' },
    { name: 'Dark Navy', value: '#0F172A' },
    { name: 'No Outline', value: 'transparent' },
  ];

  return (
    <div className="flex items-center gap-2 h-full select-none">
      {/* GROUP 1: EDIT DRAWING */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] pr-2.5 shrink-0">
        <div className="flex items-center gap-2 h-[68px]">
          <button
            onClick={() => onOpenDrawingEditor?.()}
            className="flex flex-col items-center justify-center min-w-[58px] h-[58px] p-1 rounded hover:bg-slate-100 dark:hover:bg-[#2D2D2D] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent transition cursor-pointer group text-slate-700 dark:text-slate-200"
            title="Edit Drawing Canvas Strokes & Shapes"
          >
            <div className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <Paintbrush className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10.5px] leading-tight text-center mt-1 font-sans group-hover:text-[#185ABD] dark:group-hover:text-blue-400">
              Edit Drawing
            </span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Drawing
        </span>
      </div>

      {/* GROUP 2: SHAPE STYLES (FILL, OUTLINE, EFFECTS) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] px-2.5 shrink-0">
        <div className="flex flex-col justify-between h-[58px] py-0.5">
          {/* Shape Fill Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('drawingFill');
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-[#333333] transition cursor-pointer ${
                showFillMenu ? 'bg-slate-200 dark:bg-[#383838] font-semibold' : ''
              }`}
              title="Shape Fill Color"
            >
              <Palette className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Shape Fill</span>
              <div
                className="w-3 h-3 rounded-2xs border border-slate-300 dark:border-slate-600"
                style={{ backgroundColor: drawingFillColor }}
              />
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </button>

            {showFillMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-48 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100"
              >
                <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Fill Colors
                </div>
                {fillColors.map((fc) => (
                  <button
                    key={fc.value}
                    onClick={() => {
                      setDrawingFillColor(fc.value);
                      onUpdateDrawingStyle?.({ fill: fc.value });
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded flex items-center justify-between transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3.5 h-3.5 rounded-2xs border border-slate-300 dark:border-slate-600"
                        style={{ backgroundColor: fc.value }}
                      />
                      <span>{fc.name}</span>
                    </div>
                    {drawingFillColor === fc.value && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Shape Outline Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('drawingOutline');
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-[#333333] transition cursor-pointer ${
                showOutlineMenu ? 'bg-slate-200 dark:bg-[#383838] font-semibold' : ''
              }`}
              title="Shape Outline Color & Weight"
            >
              <Square className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Shape Outline</span>
              <div
                className="w-3 h-3 rounded-2xs border border-slate-300 dark:border-slate-600"
                style={{ backgroundColor: drawingStrokeColor }}
              />
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </button>

            {showOutlineMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100"
              >
                <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Outline Colors
                </div>
                {outlineColors.map((oc) => (
                  <button
                    key={oc.value}
                    onClick={() => {
                      setDrawingStrokeColor(oc.value);
                      onUpdateDrawingStyle?.({ stroke: oc.value });
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded flex items-center justify-between transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3.5 h-3.5 rounded-2xs border border-slate-300 dark:border-slate-600"
                        style={{ backgroundColor: oc.value }}
                      />
                      <span>{oc.name}</span>
                    </div>
                    {drawingStrokeColor === oc.value && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                ))}
                <div className="border-t border-slate-200 dark:border-slate-700 my-1" />
                <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Outline Weight
                </div>
                {[1, 1.5, 2, 3, 4, 6].map((w) => (
                  <button
                    key={w}
                    onClick={() => {
                      setDrawingStrokeWidth(w);
                      onUpdateDrawingStyle?.({ strokeWidth: w });
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded flex items-center justify-between transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2 w-full">
                      <div className="w-16 bg-slate-700 dark:bg-slate-300" style={{ height: `${w}px` }} />
                      <span className="text-[10px] text-slate-500">{w} pt</span>
                    </div>
                    {drawingStrokeWidth === w && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Shape Effects Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('drawingEffects');
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-[#333333] transition cursor-pointer ${
                showEffectsMenu ? 'bg-slate-200 dark:bg-[#383838] font-semibold' : ''
              }`}
              title="Shape Effects (Shadow, Card, Soft Glow)"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Shape Effects</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </button>

            {showEffectsMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100"
              >
                {[
                  { id: 'none', label: 'None' },
                  { id: 'shadow', label: 'Subtle Drop Shadow' },
                  { id: 'glow', label: 'Soft Edge Glow' },
                  { id: 'card', label: 'Elevated Card' },
                ].map((eff) => (
                  <button
                    key={eff.id}
                    onClick={() => {
                      setDrawingEffect(eff.id);
                      onUpdateDrawingStyle?.({ shadow: eff.id !== 'none' });
                      closeAllMenus();
                    }}
                    className={`w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded flex items-center justify-between ${
                      drawingEffect === eff.id ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 font-semibold' : ''
                    }`}
                  >
                    <span>{eff.label}</span>
                    {drawingEffect === eff.id && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Shape Styles
        </span>
      </div>

      {/* GROUP 3: ARRANGE & ROTATE */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] px-2.5 shrink-0">
        <div className="flex flex-col justify-between h-[58px] py-0.5">
          <div className="flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-sans text-slate-700 dark:text-slate-200">
            <AlignLeft className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Wrap Text: In Line</span>
          </div>
          <button
            onClick={() => onUpdateDrawingStyle?.({ rounded: true })}
            className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 dark:hover:bg-[#333333] rounded text-[11px] font-sans text-slate-700 dark:text-slate-200 transition cursor-pointer"
            title="Round corners of illustration"
          >
            <RotateCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Round Corners</span>
          </button>
          <button
            onClick={() => onDeleteDrawing?.()}
            className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-rose-100 dark:hover:bg-rose-950/40 text-rose-600 rounded text-[11px] font-sans transition cursor-pointer"
            title="Delete Selected Drawing"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>Delete Drawing</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Arrange
        </span>
      </div>
    </div>
  );
});

DrawingToolsTab.displayName = 'DrawingToolsTab';
