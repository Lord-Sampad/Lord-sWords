import React from 'react';
import { Check, Settings, Sparkles } from 'lucide-react';
import { CustomColorsSection } from '../../shared/CustomColorsSection';
import {
  TopBorderIcon,
  BottomBorderIcon,
  LeftBorderIcon,
  RightBorderIcon,
  NonePresetIcon,
  BoxPresetIcon,
  ShadowPresetIcon,
  ThreeDPresetIcon,
  CustomPresetIcon,
  ArtPresetIcon,
  OFFICE_COLORS,
} from './PageBorderIcons';

interface PageBorderTabProps {
  setting: string;
  onSettingChange: (setting: string) => void;
  lineStyle: string;
  setLineStyle: (style: string) => void;
  color: string;
  setColor: (color: string) => void;
  widthPt: number;
  setWidthPt: (width: number) => void;
  artStyle: string;
  setArtStyle: (art: string) => void;
  applyTo: string;
  setApplyTo: (applyTo: string) => void;
  edges: { top: boolean; bottom: boolean; left: boolean; right: boolean };
  toggleEdge: (edge: 'top' | 'bottom' | 'left' | 'right') => void;
  setAllEdges: (state: boolean) => void;
  getBorderCss: (edgeActive: boolean) => string;
  onOpenOptions: () => void;
}

export const PageBorderTab: React.FC<PageBorderTabProps> = ({
  setting,
  onSettingChange,
  lineStyle,
  setLineStyle,
  color,
  setColor,
  widthPt,
  setWidthPt,
  artStyle,
  setArtStyle,
  applyTo,
  setApplyTo,
  edges,
  toggleEdge,
  setAllEdges,
  getBorderCss,
  onOpenOptions,
}) => {
  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Left Column: Setting Presets */}
      <div className="col-span-3 border border-slate-200 rounded-md p-2 bg-slate-50 flex flex-col gap-1.5 shadow-xs dark:bg-[#252526] dark:border-slate-700">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 block">
          Setting:
        </span>
        {[
          { id: 'none', label: 'None', desc: 'No border', icon: <NonePresetIcon /> },
          { id: 'box', label: 'Box', desc: '4 sides', icon: <BoxPresetIcon /> },
          { id: 'shadow', label: 'Shadow', desc: 'Offset shadow', icon: <ShadowPresetIcon /> },
          { id: '3d', label: '3-D', desc: 'Bevel frame', icon: <ThreeDPresetIcon /> },
          { id: 'custom', label: 'Custom', desc: 'Custom sides', icon: <CustomPresetIcon /> },
          { id: 'art', label: 'Art', desc: 'Decorative', icon: <ArtPresetIcon /> },
        ].map((s) => (
          <button
            key={s.id}
            onClick={() => onSettingChange(s.id)}
            className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md text-left transition cursor-pointer border ${
              setting === s.id
                ? 'bg-blue-50/80 border-[#185ABD] text-[#185ABD] font-semibold shadow-xs ring-1 ring-[#185ABD]/20'
                : 'bg-white hover:bg-slate-100 border-slate-200/80 text-slate-700'
            }`}
          >
            <div className="shrink-0 flex items-center justify-center">
              {s.icon}
            </div>
            <div className="flex-1 min-w-0">
              <span className="block font-medium text-xs leading-tight">{s.label}</span>
              <span className="text-[9.5px] text-slate-400 block leading-tight">{s.desc}</span>
            </div>
            {setting === s.id && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
          </button>
        ))}
      </div>

      {/* Center Column: Style, Color, Width, Art */}
      <div className="col-span-5 flex flex-col gap-3">
        {/* Style Selector */}
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
            Style:
          </span>
          <div className="border border-slate-300 dark:border-slate-700 rounded-md h-[132px] overflow-y-auto bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 p-1 flex flex-col gap-1 shadow-inner">
            {[
              { id: 'solid', label: 'Solid Line', render: <div style={{ borderTop: `2px solid ${color}`, width: '100%' }} /> },
              { id: 'dotted', label: 'Dotted Line', render: <div style={{ borderTop: `2px dotted ${color}`, width: '100%' }} /> },
              { id: 'dashed', label: 'Dashed Line', render: <div style={{ borderTop: `2px dashed ${color}`, width: '100%' }} /> },
              { id: 'double', label: 'Double Line', render: <div style={{ borderTop: `3px double ${color}`, width: '100%' }} /> },
              { id: 'triple', label: 'Triple Line', render: (
                <div className="w-full flex flex-col gap-[1px]">
                  <div style={{ height: '1px', background: color }} />
                  <div style={{ height: '1px', background: color }} />
                  <div style={{ height: '1px', background: color }} />
                </div>
              )},
              { id: 'groove', label: 'Groove 3-D', render: <div style={{ borderTop: `3px groove ${color}`, width: '100%' }} /> },
              { id: 'inset', label: 'Inset Bevel', render: <div style={{ borderTop: `3px inset ${color}`, width: '100%' }} /> },
              { id: 'wave', label: 'Sinusoidal Wave', render: (
                <svg className="w-full h-2" viewBox="0 0 100 8" preserveAspectRatio="none">
                  <path d="M 0 4 Q 10 0 20 4 T 40 4 T 60 4 T 80 4 T 100 4" fill="none" stroke={color} strokeWidth="1.5" />
                </svg>
              )},
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => {
                  setLineStyle(st.id);
                  if (setting === 'none') onSettingChange('box');
                }}
                className={`p-1.5 rounded flex flex-col gap-1 text-left transition cursor-pointer border ${
                  lineStyle === st.id
                    ? 'bg-blue-50/90 border-[#185ABD] shadow-xs'
                    : 'hover:bg-slate-100 border-transparent'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-600 font-medium">{st.label}</span>
                  {lineStyle === st.id && (
                    <span className="text-[9px] text-[#185ABD] font-semibold flex items-center gap-0.5">
                      <Check className="w-3 h-3 text-[#185ABD]" />
                      <span>Active</span>
                    </span>
                  )}
                </div>
                <div className="py-0.5">{st.render}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Color Selector */}
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
            Color:
          </span>
          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-7 p-0 border border-slate-300 rounded cursor-pointer shadow-xs"
                title="Choose custom color"
              />
            </div>
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="flex-1 px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded text-xs outline-none bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 focus:border-[#185ABD] shadow-xs cursor-pointer"
            >
              {OFFICE_COLORS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <CustomColorsSection
            currentColor={color}
            onSelectColor={(hex) => setColor(hex)}
            editorTitle="Custom Border Color"
            swatchClassName="w-5 h-5"
          />
        </div>

        {/* Width Selector */}
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
            Width:
          </span>
          <select
            value={widthPt}
            onChange={(e) => setWidthPt(parseFloat(e.target.value))}
            className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs outline-none bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] focus:border-[#185ABD] shadow-xs cursor-pointer"
          >
            <option value={0.25}>¼ pt</option>
            <option value={0.5}>½ pt</option>
            <option value={0.75}>¾ pt</option>
            <option value={1}>1 pt</option>
            <option value={1.5}>1 ½ pt (Standard Word)</option>
            <option value={2.25}>2 ¼ pt</option>
            <option value={3}>3 pt (Bold)</option>
            <option value={4.5}>4 ½ pt</option>
            <option value={6}>6 pt (Heavy)</option>
          </select>
        </div>

        {/* Art Frame Selector */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Art:
            </span>
            {setting === 'art' && (
              <span className="inline-flex items-center gap-1 text-[9.5px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                <Sparkles className="w-2.5 h-2.5" /> Art Frame Active
              </span>
            )}
          </div>
          <select
            value={artStyle}
            onChange={(e) => {
              const val = e.target.value;
              setArtStyle(val);
              if (val !== 'none') {
                onSettingChange('art');
              } else if (setting === 'art') {
                onSettingChange('box');
              }
            }}
            className={`w-full px-2.5 py-1.5 border rounded text-xs outline-none shadow-xs cursor-pointer transition ${
              setting === 'art'
                ? 'border-amber-300 bg-amber-50/70 text-amber-900 font-medium focus:border-amber-600'
                : 'border-slate-300 bg-white text-slate-700 focus:border-[#185ABD]'
            }`}
          >
            <option value="none">(none)</option>
            <option value="gold_frame">Gold Filigree Frame</option>
            <option value="stars">Award Stars</option>
            <option value="classic_certificate">Certificate Ribbon</option>
            <option value="modern_ribbon">Modern Ribbon</option>
            <option value="deco_lines">Art Deco Border</option>
            <option value="vintage_filigree">Vintage Corner</option>
          </select>
        </div>
      </div>

      {/* Right Column: Live Interactive Preview & Edge Toggles */}
      <div className="col-span-4 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Preview:
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setAllEdges(true)}
              title="Turn on all borders"
              className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium cursor-pointer"
            >
              All
            </button>
            <button
              onClick={() => setAllEdges(false)}
              title="Clear all borders"
              className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
        <span className="text-[9.5px] text-slate-500 block -mt-1 leading-tight">
          Click edges on sheet or use buttons to toggle:
        </span>

        {/* Drafting Desk Preview Area */}
        <div className="border border-slate-300 rounded-md bg-gradient-to-b from-slate-100 to-slate-200/90 p-3 flex flex-col items-center justify-center relative min-h-[190px] shadow-inner select-none">
          {/* Top Edge Button */}
          <button
            onClick={() => toggleEdge('top')}
            title={edges.top ? 'Remove Top Border' : 'Apply Top Border'}
            className={`mb-2 w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
              edges.top
                ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
            }`}
          >
            <TopBorderIcon active={edges.top} />
          </button>

          <div className="flex items-center gap-2.5 w-full justify-center">
            {/* Left Edge Button */}
            <button
              onClick={() => toggleEdge('left')}
              title={edges.left ? 'Remove Left Border' : 'Apply Left Border'}
              className={`w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                edges.left
                  ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                  : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
              }`}
            >
              <LeftBorderIcon active={edges.left} />
            </button>

            {/* Miniature Paper Sheet with interactive edges */}
            <div className="relative">
              {setting === 'shadow' && (
                <div
                  className="absolute -bottom-1.5 -right-1.5 w-24 h-32 bg-slate-400/80 rounded-xs pointer-events-none transition-all"
                  style={{
                    display: edges.bottom || edges.right ? 'block' : 'none',
                  }}
                />
              )}

              <div
                className={`w-24 h-32 bg-white rounded-xs relative transition-all overflow-hidden ${
                  setting === '3d' ? 'shadow-inner' : 'shadow-md'
                }`}
                style={{
                  borderTop: getBorderCss(edges.top),
                  borderBottom: getBorderCss(edges.bottom),
                  borderLeft: getBorderCss(edges.left),
                  borderRight: getBorderCss(edges.right),
                }}
              >
                {setting === 'art' && artStyle !== 'none' && (
                  <div className="absolute inset-0 pointer-events-none border border-amber-400/80 m-0.5 flex flex-col justify-between p-0.5">
                    <div className="flex justify-between items-center text-[7px] text-amber-600">
                      <span>★</span>
                      <span>★</span>
                    </div>
                    <div className="flex justify-between items-center text-[7px] text-amber-600">
                      <span>★</span>
                      <span>★</span>
                    </div>
                  </div>
                )}

                {/* Interactive Clickable Hotspots directly on page edges */}
                <div
                  onClick={() => toggleEdge('top')}
                  title="Click to toggle top border"
                  className="absolute top-0 left-0 right-0 h-4.5 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                />
                <div
                  onClick={() => toggleEdge('bottom')}
                  title="Click to toggle bottom border"
                  className="absolute bottom-0 left-0 right-0 h-4.5 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                />
                <div
                  onClick={() => toggleEdge('left')}
                  title="Click to toggle left border"
                  className="absolute top-0 bottom-0 left-0 w-4.5 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                />
                <div
                  onClick={() => toggleEdge('right')}
                  title="Click to toggle right border"
                  className="absolute top-0 bottom-0 right-0 w-4.5 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                />

                {/* Document skeleton text lines */}
                <div className="p-2 flex flex-col gap-1.5 opacity-35 pointer-events-none">
                  <div className="w-10 h-1 bg-slate-700 rounded-xs mb-0.5" />
                  <div className="w-full h-1 bg-slate-500 rounded-xs" />
                  <div className="w-4/5 h-1 bg-slate-400 rounded-xs" />
                  <div className="w-full h-1 bg-slate-400 rounded-xs" />
                  <div className="w-3/5 h-1 bg-slate-400 rounded-xs" />
                  <div className="w-full h-1 bg-slate-300 rounded-xs mt-1" />
                  <div className="w-2/3 h-1 bg-slate-300 rounded-xs" />
                </div>
              </div>
            </div>

            {/* Right Edge Button */}
            <button
              onClick={() => toggleEdge('right')}
              title={edges.right ? 'Remove Right Border' : 'Apply Right Border'}
              className={`w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                edges.right
                  ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                  : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
              }`}
            >
              <RightBorderIcon active={edges.right} />
            </button>
          </div>

          {/* Bottom Edge Button */}
          <button
            onClick={() => toggleEdge('bottom')}
            title={edges.bottom ? 'Remove Bottom Border' : 'Apply Bottom Border'}
            className={`mt-2 w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
              edges.bottom
                ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
            }`}
          >
            <BottomBorderIcon active={edges.bottom} />
          </button>
        </div>

        {/* Apply To Dropdown */}
        <div className="mt-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
            Apply to:
          </span>
          <select
            value={applyTo}
            onChange={(e) => setApplyTo(e.target.value)}
            className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] focus:border-[#185ABD] shadow-xs cursor-pointer"
          >
            <option value="all_pages">Whole document</option>
            <option value="first_page">This section - First page only</option>
            <option value="except_first">This section - All except first page</option>
          </select>
        </div>

        {/* Options Button */}
        <div className="flex justify-end">
          <button
            onClick={onOpenOptions}
            className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-slate-700 text-xs font-medium transition cursor-pointer shadow-xs"
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            Options...
          </button>
        </div>
      </div>
    </div>
  );
};
