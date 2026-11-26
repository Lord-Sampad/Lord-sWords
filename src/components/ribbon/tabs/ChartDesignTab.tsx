import React from 'react';
import {
  Type,
  ChevronDown,
  Check,
  Sliders,
  Table as TableIcon,
  Move,
  WrapText,
  RotateCw,
  Layers,
  FileSpreadsheet,
  BarChart2,
  ExternalLink,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

export interface ChartDesignTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onUpdateChartType?: (type: string) => void;
  onUpdateChartTitle?: (title: string) => void;
  onUpdateChartLegend?: (pos: string) => void;
  onUpdateChartDataLabels?: (show: boolean) => void;
  onUpdateChartDimensions?: (w: number, h: number) => void;
  onOpenChartDataEditor?: () => void;
  onWrapTextElement?: (mode: string) => void;
  onPositionElement?: (pos: string) => void;
  onRotateElement?: (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => void;
  onBringForwardElement?: (toFront?: boolean) => void;
  onSendBackwardElement?: (toBack?: boolean) => void;
  onAlignElement?: (align: string) => void;
}

export const ChartDesignTab: React.FC<ChartDesignTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onUpdateChartType,
  onUpdateChartTitle,
  onUpdateChartLegend,
  onUpdateChartDataLabels,
  onUpdateChartDimensions,
  onOpenChartDataEditor,
  onWrapTextElement,
  onPositionElement,
  onRotateElement,
  onBringForwardElement,
  onSendBackwardElement,
  onAlignElement,
}) => {
  const {
    chartType,
    chartTitle,
    chartShowLegend,
    chartLegendPosition,
    chartShowDataLabels,
    chartWidthPt,
    chartHeightPt,
  } = useDocumentStore();

  const showChartTitleMenu = activeMenu === 'chartTitle';
  const showChartLegendMenu = activeMenu === 'chartLegend';
  const showChartDataLabelsMenu = activeMenu === 'chartDataLabels';
  const showChartTypeMenu = activeMenu === 'chartType';

  return (
    <div className="flex items-center gap-2 h-full">
      {/* GROUP 1: CHART LAYOUTS (Chart Title ▾, Legend ▾, Data Labels ▾) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
        <div className="flex flex-col justify-between h-[68px] py-0.5">
          {/* Chart Title Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('chartTitle');
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 hover:bg-slate-200/80 transition cursor-pointer ${
                showChartTitleMenu ? 'bg-slate-200 font-semibold' : ''
              }`}
              title="Chart Title Options"
            >
              <Type className="w-3.5 h-3.5 text-blue-600" />
              <span>Chart Title</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </button>

            {showChartTitleMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 text-xs animate-in fade-in duration-100"
              >
                <button
                  onClick={() => {
                    onUpdateChartTitle?.('');
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    !chartTitle ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  None
                </button>
                <button
                  onClick={() => {
                    onUpdateChartTitle?.('Sales Performance');
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    chartTitle === 'Sales Performance' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  Above Chart
                </button>
                <button
                  onClick={() => {
                    onUpdateChartTitle?.('Executive Overview');
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    chartTitle === 'Executive Overview' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  Centered Overlay
                </button>
              </div>
            )}
          </div>

          {/* Legend Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('chartLegend');
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 hover:bg-slate-200/80 transition cursor-pointer ${
                showChartLegendMenu ? 'bg-slate-200 font-semibold' : ''
              }`}
              title="Chart Legend Placement"
            >
              <Sliders className="w-3.5 h-3.5 text-emerald-600" />
              <span>Legend</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </button>

            {showChartLegendMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-36 text-slate-800 text-xs animate-in fade-in duration-100"
              >
                <button
                  onClick={() => {
                    onUpdateChartLegend?.('none');
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    !chartShowLegend ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  None
                </button>
                <button
                  onClick={() => {
                    onUpdateChartLegend?.('right');
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    chartShowLegend && chartLegendPosition === 'right' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  Right
                </button>
                <button
                  onClick={() => {
                    onUpdateChartLegend?.('top');
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    chartShowLegend && chartLegendPosition === 'top' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  Top
                </button>
                <button
                  onClick={() => {
                    onUpdateChartLegend?.('bottom');
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    chartShowLegend && chartLegendPosition === 'bottom' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  Bottom
                </button>
              </div>
            )}
          </div>

          {/* Data Labels Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('chartDataLabels');
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 hover:bg-slate-200/80 transition cursor-pointer ${
                showChartDataLabelsMenu ? 'bg-slate-200 font-semibold' : ''
              }`}
              title="Show or Hide Value Data Labels on Series"
            >
              <span className="font-mono text-xs font-bold text-amber-600">123</span>
              <span>Data Labels</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </button>

            {showChartDataLabelsMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-36 text-slate-800 text-xs animate-in fade-in duration-100"
              >
                <button
                  onClick={() => {
                    onUpdateChartDataLabels?.(false);
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    !chartShowDataLabels ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  None
                </button>
                <button
                  onClick={() => {
                    onUpdateChartDataLabels?.(true);
                    closeAllMenus();
                  }}
                  className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                    chartShowDataLabels ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                  }`}
                >
                  Outside End
                </button>
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Chart Layouts
        </span>
      </div>

      {/* GROUP 2: DATA (Edit Data in Grid & Import Spreadsheet Buttons) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
        <div className="flex items-center justify-center gap-1.5 h-[68px]">
          <button
            onClick={() => {
              closeAllMenus();
              onOpenChartDataEditor?.();
            }}
            className="flex flex-col items-center justify-center min-w-[56px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
            title="Edit Category Labels and Series Values in Table"
          >
            <div className="w-7 h-7 rounded bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <TableIcon className="w-4 h-4" />
            </div>
            <span className="text-[10.5px] leading-tight text-center mt-1 font-sans font-medium group-hover:text-[#185ABD]">
              Edit Data
            </span>
          </button>

          {/* Standalone Import Spreadsheet / Data Button */}
          <button
            onClick={() => {
              closeAllMenus();
              useDocumentStore.getState().setDataImportModalOpen(true, 'chart');
            }}
            className="flex flex-col items-center justify-center min-w-[56px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
            title="Import Spreadsheet: Load data from Excel (.xlsx, .xls), CSV, or ODS to update or create charts"
          >
            <div className="w-7 h-7 rounded bg-[#107C41] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <span className="text-[10.5px] leading-tight text-center mt-1 font-sans font-medium group-hover:text-[#107C41]">
              Import Data
            </span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Data
        </span>
      </div>

      {/* GROUP 3: TYPE (Change Chart Type Dropdown & Full Gallery Modal) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
        <div className="flex items-center justify-center h-[68px]">
          <button
            onClick={() => {
              closeAllMenus();
              useDocumentStore.getState().setInsertChartModalOpen(true, 'change');
            }}
            className="flex flex-col items-center justify-center min-w-[62px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
            title="Change Chart Type: Open Word Chart Gallery Dialog"
          >
            <div className="w-7 h-7 rounded bg-[#185ABD] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <BarChart2 className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center gap-0.5 mt-1">
              <span className="text-[10.5px] leading-tight font-sans font-medium group-hover:text-[#185ABD]">
                Change Type
              </span>
            </div>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleMenu('chartType');
            }}
            className="h-[58px] px-1 hover:bg-slate-100 rounded flex items-center justify-center text-slate-500 hover:text-slate-800 transition cursor-pointer"
            title="Quick Switch Chart Type"
          >
            <ChevronDown className="w-3 h-3" />
          </button>

          {showChartTypeMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 text-xs animate-in fade-in duration-100 max-h-80 overflow-y-auto"
            >
              <button
                onClick={() => {
                  closeAllMenus();
                  useDocumentStore.getState().setInsertChartModalOpen(true, 'change');
                }}
                className="w-full text-left px-2 py-1.5 hover:bg-blue-50 rounded flex items-center justify-between cursor-pointer font-semibold text-[#185ABD] border-b border-slate-200 mb-1"
              >
                <div className="flex items-center gap-2">
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>All Chart Types...</span>
                </div>
                <ExternalLink className="w-3 h-3" />
              </button>

              {[
                { id: 'column', label: 'Clustered Column', icon: '📊' },
                { id: 'stacked_column', label: 'Stacked Column', icon: '📊' },
                { id: '3d_clustered_column', label: '3-D Clustered Column', icon: '🧊' },
                { id: 'line', label: 'Line', icon: '📈' },
                { id: 'line_markers', label: 'Line with Markers', icon: '📈' },
                { id: 'pie', label: '2-D Pie Chart', icon: '🥧' },
                { id: '3d_pie', label: '3-D Pie Chart', icon: '🥧' },
                { id: 'doughnut', label: 'Doughnut Chart', icon: '🍩' },
                { id: 'bar', label: 'Clustered Bar', icon: '📉' },
                { id: 'area', label: 'Area Chart', icon: '📉' },
                { id: 'stock_hlc', label: 'High-Low-Close Stock', icon: '🕯️' },
                { id: 'scatter_smooth_markers', label: 'XY Scatter (Smooth)', icon: '⚬' },
                { id: 'radar', label: 'Radar Chart', icon: '🕸️' },
                { id: 'combo_column_line', label: 'Combo (Column + Line)', icon: '📊' },
              ].map((ct) => {
                const isCurrent = (chartType || 'column') === ct.id;
                return (
                  <button
                    key={ct.id}
                    onClick={() => {
                      onUpdateChartType?.(ct.id);
                      closeAllMenus();
                    }}
                    className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between cursor-pointer transition ${
                      isCurrent ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs">{ct.icon}</span>
                      <span className="truncate">{ct.label}</span>
                    </div>
                    {isCurrent && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Type
        </span>
      </div>

      {/* GROUP 4: SIZE (H & W INPUTS MATCHING IMAGE 3) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0">
        <div className="flex flex-col justify-center gap-1.5 h-[68px]">
          <div className="flex items-center gap-1 text-[11px] font-sans">
            <span className="font-semibold text-slate-600 w-4">H:</span>
            <input
              type="number"
              step="10"
              min="100"
              max="800"
              value={chartHeightPt || 212.6}
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 212.6;
                onUpdateChartDimensions?.(chartWidthPt, val);
              }}
              className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-[11px] font-mono text-right bg-white outline-none focus:border-[#185ABD]"
            />
            <span className="text-slate-400 text-[10px]">pt</span>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-sans">
            <span className="font-semibold text-slate-600 w-4">W:</span>
            <input
              type="number"
              step="10"
              min="150"
              max="1000"
              value={chartWidthPt || 425.2}
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 425.2;
                onUpdateChartDimensions?.(val, chartHeightPt);
              }}
              className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-[11px] font-mono text-right bg-white outline-none focus:border-[#185ABD]"
            />
            <span className="text-slate-400 text-[10px]">pt</span>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Size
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
                  toggleMenu('chartPosition');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-xs transition font-medium cursor-pointer"
                title="Position Chart on Page"
              >
                <Move className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Position</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {activeMenu === 'chartPosition' && (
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
                  toggleMenu('chartWrap');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-xs transition font-medium cursor-pointer"
                title="Wrap Text Around Chart"
              >
                <WrapText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Wrap Text</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {activeMenu === 'chartWrap' && (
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
                  toggleMenu('chartRotate');
                }}
                className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-xs transition cursor-pointer"
                title="Rotate Chart"
              >
                <RotateCw className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span className="text-[10px]">Rotate</span>
              </button>

              {activeMenu === 'chartRotate' && (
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
ChartDesignTab.displayName = 'ChartDesignTab';
