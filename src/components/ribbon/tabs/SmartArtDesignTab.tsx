import React from 'react';
import { List, ChevronDown, Check, RotateCcw } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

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
}) => {
  const {
    smartArtLayout,
    smartArtColorTheme,
    isSmartArtTextPaneOpen,
    toggleSmartArtTextPane,
    setSmartArtGalleryOpen,
  } = useDocumentStore();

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
            className={`flex flex-col items-center justify-center min-w-[60px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
              showSmartArtColorsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
            }`}
            title="Change SmartArt Graphic Color Theme"
          >
            <div className="flex items-center -space-x-1 mb-0.5">
              <div className="w-3.5 h-3.5 rounded-full bg-blue-500 border border-white" />
              <div className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-white" />
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white" />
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
              className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-64 text-slate-800 text-xs animate-in fade-in duration-100"
            >
              <span className="text-[10px] font-semibold text-slate-400 px-1.5 py-1 block uppercase tracking-wider">
                Color Palettes
              </span>
              {[
                { id: 'colorful', label: 'Colorful Accent', colors: ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5'] },
                { id: 'accent_blue', label: 'Primary Blues', colors: ['#185ABD', '#2B78E4', '#5599F5', '#80B5FA', '#ABCEFC'] },
                { id: 'emerald', label: 'Forest & Emerald', colors: ['#107C41', '#1FA65A', '#38C172', '#6EE7B7', '#A7F3D0'] },
                { id: 'sunset', label: 'Sunset Warm', colors: ['#EA580C', '#F97316', '#FB923C', '#FBBF24', '#FCD34D'] },
              ].map((th) => {
                const isCurrent = (smartArtColorTheme || 'colorful') === th.id;
                return (
                  <button
                    key={th.id}
                    onClick={() => {
                      onUpdateSmartArtColorTheme?.(th.id);
                      closeAllMenus();
                    }}
                    className={`w-full text-left p-1.5 hover:bg-slate-100 rounded flex items-center justify-between cursor-pointer transition mb-1 ${
                      isCurrent ? 'bg-blue-50 ring-1 ring-blue-300' : ''
                    }`}
                  >
                    <div>
                      <span className="font-medium text-xs block mb-1">{th.label}</span>
                      <div className="flex items-center gap-1">
                        {th.colors.map((c, i) => (
                          <div
                            key={i}
                            className="w-5 h-3 rounded-xs border border-black/10"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                    {isCurrent && <Check className="w-4 h-4 text-[#185ABD]" />}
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
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0">
        <button
          onClick={() => onResetSmartArt?.()}
          className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
          title="Reset SmartArt Graphic to Default Styling"
        >
          <RotateCcw className="w-5 h-5 text-slate-600 group-hover:text-[#185ABD] transition" />
          <span className="text-[10.5px] leading-tight text-center mt-1 font-sans group-hover:text-[#185ABD]">
            Reset Graphic
          </span>
        </button>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Reset
        </span>
      </div>
    </div>
  );
});
SmartArtDesignTab.displayName = 'SmartArtDesignTab';
