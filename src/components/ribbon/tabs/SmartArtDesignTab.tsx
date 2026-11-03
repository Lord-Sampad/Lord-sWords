import React from 'react';
import {
  List,
  ChevronDown,
  Check,
  RotateCcw,
  Move,
  WrapText,
  RotateCw,
  Layers,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

export const SMARTART_COLOR_PALETTES = [
  { id: 'colorful', label: 'Colorful Accent', colors: ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5'] },
  { id: 'accent_blue', label: 'Primary Blues', colors: ['#185ABD', '#2B78E4', '#5599F5', '#80B5FA', '#ABCEFC'] },
  { id: 'emerald', label: 'Forest & Emerald', colors: ['#107C41', '#1FA65A', '#38C172', '#6EE7B7', '#A7F3D0'] },
  { id: 'sunset', label: 'Sunset Warm', colors: ['#EA580C', '#F97316', '#FB923C', '#FBBF24', '#FCD34D'] },
  { id: 'purple', label: 'Modern Purple', colors: ['#7C3AED', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE'] },
  { id: 'slate', label: 'Executive Slate', colors: ['#334155', '#475569', '#64748B', '#94A3B8', '#CBD5E1'] },
  { id: 'teal', label: 'Electric Teal', colors: ['#0D9488', '#14B8A6', '#2DD4BF', '#5EEAD4', '#99F6E4'] },
  { id: 'rose', label: 'Crimson Rose', colors: ['#E11D48', '#F43F5E', '#FB7185', '#FDA4AF', '#FECDD3'] },
];

export interface SmartArtDesignTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onAddSmartArtShape?: () => void;
  onPromoteSmartArtItem?: () => void;
  onDemoteSmartArtItem?: () => void;
  onUpdateSmartArtLayout?: (layout: string) => void;
  onUpdateSmartArtColorTheme?: (theme: string) => void;
  onResetSmartArt?: () => void;
  onWrapTextElement?: (mode: string) => void;
  onPositionElement?: (pos: string) => void;
  onRotateElement?: (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => void;
  onBringForwardElement?: (toFront?: boolean) => void;
  onSendBackwardElement?: (toBack?: boolean) => void;
  onAlignElement?: (align: string) => void;
}

export const SmartArtDesignTab: React.FC<SmartArtDesignTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onAddSmartArtShape,
  onPromoteSmartArtItem,
  onDemoteSmartArtItem,
  onUpdateSmartArtLayout,
  onUpdateSmartArtColorTheme,
  onResetSmartArt,
  onWrapTextElement,
  onPositionElement,
  onRotateElement,
  onBringForwardElement,
  onSendBackwardElement,
  onAlignElement,
}) => {
  const {
    smartArtLayout,
    smartArtColorTheme,
    setSmartArtColorTheme,
    setSmartArtLayout,
    isSmartArtTextPaneOpen,
    toggleSmartArtTextPane,
    setSmartArtGalleryOpen,
  } = useDocumentStore();

  const currentThemeId = (smartArtColorTheme || 'colorful').toLowerCase().trim();
  const activePalette =
    SMARTART_COLOR_PALETTES.find((p) => p.id === currentThemeId) || SMARTART_COLOR_PALETTES[0];

  const showSmartArtColorsMenu = activeMenu === 'smartArtColors';

  return (
    <div className="flex items-center gap-2 h-full">
      {/* GROUP 1: CREATE GRAPHIC */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
        <div className="flex items-center gap-2 h-[68px]">
          {/* Add Shape Large Button with Green Plus */}
          <button
            onClick={() => onAddSmartArtShape?.()}
            className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
            title="Add Shape to SmartArt Graphic"
          >
            <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <span className="text-base font-bold leading-none">+</span>
            </div>
            <span className="text-[10.5px] leading-tight text-center mt-1 font-sans group-hover:text-[#185ABD]">
              Add Shape
            </span>
          </button>

          {/* Promote, Demote, Text Pane Stack */}
          <div className="flex flex-col justify-between h-[58px] py-0.5 border-l border-slate-200 pl-2">
            <button
              onClick={() => onPromoteSmartArtItem?.()}
              className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 transition cursor-pointer"
              title="Promote selected item level"
            >
              <span className="font-mono text-xs font-bold text-blue-600">&lt;≡</span>
              <span>Promote</span>
            </button>
            <button
              onClick={() => onDemoteSmartArtItem?.()}
              className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 transition cursor-pointer"
              title="Demote selected item level"
            >
              <span className="font-mono text-xs font-bold text-blue-600">&gt;≡</span>
              <span>Demote</span>
            </button>
            <button
              onClick={() => {
                closeAllMenus();
                toggleSmartArtTextPane();
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans transition cursor-pointer ${
                isSmartArtTextPaneOpen
                  ? 'bg-blue-100 border border-[#185ABD] text-[#185ABD] font-semibold'
                  : 'hover:bg-slate-200/80 text-slate-700'
              }`}
              title="Toggle Text Pane"
            >
              <List className="w-3.5 h-3.5 text-slate-600" />
              <span>Text Pane</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Create Graphic
        </span>
      </div>

      {/* GROUP 2: LAYOUTS (8 DISTINCT THUMBNAIL CARDS MATCHING SCREENSHOT) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="grid grid-rows-2 grid-flow-col gap-1.5 h-[68px] items-center">
            {[
              { id: 'basic_list', label: 'Basic List', icon: '▤' },
              { id: 'basic_process', label: 'Basic Process', icon: '➔' },
              { id: 'basic_cycle', label: 'Basic Cycle', icon: '↺' },
              { id: 'hierarchy', label: 'Hierarchy', icon: '┬' },
              { id: 'basic_pyramid', label: 'Basic Pyramid', icon: '▲' },
              { id: 'basic_radial', label: 'Basic Radial', icon: '✱' },
              { id: 'basic_matrix', label: 'Basic Matrix', icon: '⊞' },
              { id: 'basic_venn', label: 'Basic Venn', icon: '◯' },
            ].map((lo) => {
              const isSelected = smartArtLayout === lo.id;
              return (
                <button
                  key={lo.id}
                  onClick={() => {
                    setSmartArtLayout(lo.id as any);
                    onUpdateSmartArtLayout?.(lo.id);
                  }}
                  className={`px-2 py-1 h-[28px] rounded border text-[10px] font-sans flex items-center gap-1.5 transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-100 border-[#185ABD] text-[#185ABD] font-bold shadow-2xs ring-1 ring-blue-300'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                  title={lo.label}
                >
                  <span className="font-mono text-slate-500 font-semibold">{lo.icon}</span>
                  <span className="truncate max-w-[80px]">{lo.label}</span>
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setSmartArtGalleryOpen(true)}
            className="h-[58px] px-2 flex flex-col items-center justify-center rounded border border-dashed border-slate-300 hover:border-[#185ABD] hover:bg-blue-50/50 text-[10px] text-slate-600 hover:text-[#185ABD] transition cursor-pointer"
            title="Open Full SmartArt Layout Gallery (Different Smart Arts)"
          >
            <span className="text-base font-bold leading-none mb-0.5">▦</span>
            <span>More</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Layouts
        </span>
      </div>

      {/* GROUP 3: SMARTART STYLES (CHANGE COLORS) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0 relative">
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleMenu('smartArtColors');
            }}
            className={`flex flex-col items-center justify-center min-w-[62px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
              showSmartArtColorsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
            }`}
            title={`Change SmartArt Graphic Color Theme (Active: ${activePalette.label})`}
          >
            <div className="flex items-center -space-x-1 mb-0.5">
              <div
                className="w-3.5 h-3.5 rounded-full border border-white shadow-2xs"
                style={{ backgroundColor: activePalette.colors[0] }}
              />
              <div
                className="w-3.5 h-3.5 rounded-full border border-white shadow-2xs"
                style={{ backgroundColor: activePalette.colors[1] }}
              />
              <div
                className="w-3.5 h-3.5 rounded-full border border-white shadow-2xs"
                style={{ backgroundColor: activePalette.colors[2] }}
              />
            </div>
            <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
              <span>Change Colors</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </span>
          </button>

          {/* Change Colors Dropdown */}
          {showSmartArtColorsMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute top-14 left-0 bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded-lg shadow-2xl p-2 z-50 w-72 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in zoom-in-95 duration-100 max-h-[380px] overflow-y-auto"
            >
              <div className="flex items-center justify-between px-1.5 py-1 mb-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Color Themes
                </span>
                <span className="text-[10px] font-semibold text-[#185ABD] bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded">
                  Current: {activePalette.label}
                </span>
              </div>
              {SMARTART_COLOR_PALETTES.map((th) => {
                const isCurrent = currentThemeId === th.id;
                return (
                  <button
                    key={th.id}
                    onClick={() => {
                      setSmartArtColorTheme(th.id);
                      onUpdateSmartArtColorTheme?.(th.id);
                      closeAllMenus();
                    }}
                    className={`w-full text-left p-2 rounded-md flex items-center justify-between cursor-pointer transition mb-1 border ${
                      isCurrent
                        ? 'bg-blue-50/90 dark:bg-blue-950/50 border-[#185ABD] shadow-2xs ring-1 ring-[#185ABD]/30 text-[#185ABD]'
                        : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-xs block ${isCurrent ? 'font-bold text-[#185ABD] dark:text-blue-400' : 'font-medium text-slate-800 dark:text-slate-200'}`}>
                          {th.label}
                        </span>
                        {isCurrent && (
                          <span className="text-[9.5px] bg-[#185ABD] text-white px-1.5 py-0.2 rounded font-semibold uppercase tracking-wider">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {th.colors.map((c, i) => (
                          <div
                            key={i}
                            className={`h-3.5 flex-1 rounded-xs border ${isCurrent ? 'border-black/20 shadow-xs' : 'border-black/10'}`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                    {isCurrent && (
                      <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/60 flex items-center justify-center shrink-0 ml-1">
                        <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400 stroke-[2.5]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          SmartArt Styles
        </span>
      </div>

      {/* GROUP 4: RESET */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 px-2.5 shrink-0">
        <button
          onClick={() => {
            setSmartArtLayout('basic_list');
            setSmartArtColorTheme('colorful');
            onResetSmartArt?.();
          }}
          className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700 dark:text-slate-200"
          title="Reset SmartArt Graphic to Default Styling"
        >
          <RotateCcw className="w-5 h-5 text-slate-600 dark:text-slate-300 group-hover:text-[#185ABD] transition" />
          <span className="text-[10.5px] leading-tight text-center mt-1 font-sans group-hover:text-[#185ABD]">
            Reset Graphic
          </span>
        </button>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Reset
        </span>
      </div>

      {/* GROUP 5: ARRANGE (WordCraft / Word Layout Controls) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 px-2 shrink-0 relative">
        <div className="flex items-center gap-2 h-[68px]">
          {/* Position & Wrap Text */}
          <div className="flex flex-col justify-center gap-1">
            {/* Position Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('smartArtPosition');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-xs transition font-medium cursor-pointer"
                title="Position SmartArt on Page"
              >
                <Move className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Position</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {activeMenu === 'smartArtPosition' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-8 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 dark:text-slate-200 text-xs"
                >
                  {[
                    { id: 'top_left', label: 'Top Left' },
                    { id: 'top_center', label: 'Top Center' },
                    { id: 'top_right', label: 'Top Right' },
                    { id: 'middle_center', label: 'Middle Center' },
                    { id: 'bottom_center', label: 'Bottom Center' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onPositionElement?.(p.id);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Wrap Text Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('smartArtWrap');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-xs transition font-medium cursor-pointer"
                title="Wrap Text Around SmartArt"
              >
                <WrapText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Wrap Text</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {activeMenu === 'smartArtWrap' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-8 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 dark:text-slate-200 text-xs"
                >
                  {[
                    { id: 'inline', label: 'In Line with Text' },
                    { id: 'square', label: 'Square Wrapping' },
                    { id: 'tight', label: 'Tight' },
                    { id: 'top_bottom', label: 'Top and Bottom' },
                    { id: 'behind', label: 'Behind Text' },
                    { id: 'in_front', label: 'In Front of Text' },
                  ].map((w) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        onWrapTextElement?.(w.id);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition"
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Forward / Backward & Rotate */}
          <div className="flex flex-col justify-center gap-1 pl-1 border-l border-slate-200/70 dark:border-slate-700">
            <div className="flex items-center gap-1">
              <button
                onClick={() => onBringForwardElement?.(false)}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition cursor-pointer"
                title="Bring Forward"
              >
                <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </button>
              <button
                onClick={() => onSendBackwardElement?.(false)}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition cursor-pointer"
                title="Send Backward"
              >
                <Layers className="w-3.5 h-3.5 text-slate-500 rotate-180" />
              </button>
            </div>

            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('smartArtRotate');
                }}
                className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-xs transition cursor-pointer"
                title="Rotate SmartArt"
              >
                <RotateCw className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span className="text-[10px]">Rotate</span>
              </button>

              {activeMenu === 'smartArtRotate' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-7 right-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 z-50 w-36 text-slate-800 dark:text-slate-200 text-xs"
                >
                  <button
                    onClick={() => {
                      onRotateElement?.(90);
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-blue-50 dark:hover:bg-slate-700 rounded text-[11px]"
                  >
                    Rotate Right 90°
                  </button>
                  <button
                    onClick={() => {
                      onRotateElement?.(-90);
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-blue-50 dark:hover:bg-slate-700 rounded text-[11px]"
                  >
                    Rotate Left 90°
                  </button>
                  <button
                    onClick={() => {
                      onRotateElement?.(0, 'x');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-blue-50 dark:hover:bg-slate-700 rounded text-[11px]"
                  >
                    Flip Horizontal
                  </button>
                  <button
                    onClick={() => {
                      onRotateElement?.(0, 'y');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-blue-50 dark:hover:bg-slate-700 rounded text-[11px]"
                  >
                    Flip Vertical
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Arrange
        </span>
      </div>
    </div>
  );
});
SmartArtDesignTab.displayName = 'SmartArtDesignTab';
