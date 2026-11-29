import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  Check,
  Square,
  TableCellsMerge,
  TableCellsSplit,
  Columns3,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { CustomColorsSection } from '../../shared/CustomColorsSection';
import {
  TableOptionIcon,
  PlainGridThumb,
  LightShadingThumb,
  LightGridThumb,
  HorizontalRulesThumb,
  HeaderFirstColThumb,
  ArtistPaletteIcon,
  CellShadingIcon,
  InsertRowAboveIcon,
  InsertRowBelowIcon,
  InsertColLeftIcon,
  InsertColRightIcon,
  DeleteTableMenuIcon,
} from '../../icons';

export interface TableDesignTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onUpdateTableStyleOptions?: (options: any) => void;
  onFormatTable?: (preset: string) => void;
  onSetTableThemeColor?: (color: string) => void;
  onSetTableCellShading?: (color: string) => void;
  onSetTableBorders?: (border: string) => void;
  onSetTableCellAlignment?: (align: string) => void;
  onInsertTableRow?: (position?: 'above' | 'below') => void;
  onInsertTableColumn?: (position?: 'left' | 'right') => void;
  onDeleteTableRow?: () => void;
  onDeleteTableColumn?: () => void;
  onDeleteTable?: () => void;
  onMergeCells?: () => void;
  onSplitCells?: () => void;
  onDistributeColumns?: () => void;
}

export const TableDesignTab: React.FC<TableDesignTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onUpdateTableStyleOptions,
  onFormatTable,
  onSetTableThemeColor,
  onSetTableCellShading,
  onSetTableBorders,
  onSetTableCellAlignment,
  onInsertTableRow,
  onInsertTableColumn,
  onDeleteTableRow,
  onDeleteTableColumn,
  onDeleteTable,
  onMergeCells,
  onSplitCells,
  onDistributeColumns,
}) => {
  const {
    isTableActive,
    tableStyleOptions,
    setTableStyleOptions,
    tableThemeColor,
    setTableThemeColor,
    tableStylePreset,
    setTableStylePreset,
    tableBorderType = 'all',
    setTableBorderType,
    canMergeTableCells,
    canSplitTableCell,
  } = useDocumentStore();

  const showTableStylesMenu = activeMenu === 'tableStyles';
  const showTableStylesMoreMenu = activeMenu === 'tableStylesMore';
  const showTableColorsMenu = activeMenu === 'tableColors';
  const showTableShadingMenu = activeMenu === 'tableShading';
  const showTableBordersMenu = activeMenu === 'tableBorders';
  const showTableDeleteMenu = activeMenu === 'tableDelete';
  
  const currentPreset = tableStylePreset || 'plain_grid';

  const handleApplyPreset = (presetId: string) => {
    setTableStylePreset(presetId);
    onFormatTable?.(presetId);
  };

  if (!isTableActive) return null;

  return (
            <div className="flex items-center h-full px-1 overflow-visible select-none gap-2">
              {/* GROUP 1: TABLE STYLE OPTIONS (Matches Screenshot Exactly) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 pt-0.5">
                  {/* Left Column */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { headerRow: !tableStyleOptions.headerRow };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.headerRow
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Header Row: Display special formatting for the first row of the table"
                  >
                    <TableOptionIcon type="header" checked={tableStyleOptions.headerRow} />
                    <span className="whitespace-nowrap">Header Row</span>
                  </button>

                  {/* Right Column: First Column */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { firstColumn: !tableStyleOptions.firstColumn };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.firstColumn
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="First Column: Display special formatting for the first column of the table"
                  >
                    <TableOptionIcon type="firstCol" checked={tableStyleOptions.firstColumn} />
                    <span className="whitespace-nowrap">First Column</span>
                  </button>

                  {/* Left Column: Total Row */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { totalRow: !tableStyleOptions.totalRow };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.totalRow
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Total Row: Display special formatting for the last row of the table"
                  >
                    <TableOptionIcon type="total" checked={tableStyleOptions.totalRow} />
                    <span className="whitespace-nowrap">Total Row</span>
                  </button>

                  {/* Right Column: Last Column */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { lastColumn: !tableStyleOptions.lastColumn };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.lastColumn
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Last Column: Display special formatting for the last column of the table"
                  >
                    <TableOptionIcon type="lastCol" checked={tableStyleOptions.lastColumn} />
                    <span className="whitespace-nowrap">Last Column</span>
                  </button>

                  {/* Left Column: Banded Rows */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { bandedRows: !tableStyleOptions.bandedRows };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.bandedRows
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Banded Rows: Display odd and even rows differently for easier reading"
                  >
                    <TableOptionIcon type="bandedRows" checked={tableStyleOptions.bandedRows} />
                    <span className="whitespace-nowrap">Banded Rows</span>
                  </button>

                  {/* Right Column: Banded Columns */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { bandedColumns: !tableStyleOptions.bandedColumns };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.bandedColumns
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Banded Columns: Display odd and even columns differently for easier reading"
                  >
                    <TableOptionIcon type="bandedCols" checked={tableStyleOptions.bandedColumns} />
                    <span className="whitespace-nowrap">Banded Columns</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Table Style Options
                </span>
              </div>

              {/* GROUP 2: TABLE STYLES GALLERY & CHANGE COLORS (Matches Screenshot Exactly) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1.5 pt-0.5">
                  {/* Framed white gallery box with 5 thumbnails + dropdown arrow */}
                  <div className="flex items-center bg-white dark:bg-[#1E1E1E] p-0.5 rounded border border-slate-300 dark:border-[#383838] shadow-2xs h-[56px] relative">
                    {/* Thumbnail 1: Plain Grid */}
                    <button
                      onClick={() => handleApplyPreset('plain_grid')}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#2A2A2A] ${
                        currentPreset === 'plain_grid'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                      title="Table Grid (Plain Grid)"
                    >
                      <PlainGridThumb />
                    </button>

                    {/* Thumbnail 2: Light Shading */}
                    <button
                      onClick={() => handleApplyPreset('light_shading')}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#2A2A2A] ${
                        currentPreset === 'light_shading'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                      title="Light Shading"
                    >
                      <LightShadingThumb />
                    </button>

                    {/* Thumbnail 3: Light Grid */}
                    <button
                      onClick={() => handleApplyPreset('light_grid')}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#2A2A2A] ${
                        currentPreset === 'light_grid'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                      title="Light Grid"
                    >
                      <LightGridThumb />
                    </button>

                    {/* Thumbnail 4: Horizontal Rules (List Table) */}
                    <button
                      onClick={() => handleApplyPreset('list_table')}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#2A2A2A] ${
                        currentPreset === 'list_table'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                      title="Horizontal Rules (List Table)"
                    >
                      <HorizontalRulesThumb />
                    </button>

                    {/* Thumbnail 5: Header and First Column Rules */}
                    <button
                      onClick={() => handleApplyPreset('first_col_header')}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#2A2A2A] ${
                        currentPreset === 'first_col_header'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                      title="First Column & Header Accent"
                    >
                      <HeaderFirstColThumb />
                    </button>

                    {/* Gallery Down Arrow Button */}
                    <div className="h-full border-l border-slate-200 dark:border-slate-700 ml-0.5 pl-0.5 flex items-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('tableStylesMore');
                        }}
                        className={`h-full px-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition ${
                          showTableStylesMoreMenu ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100' : ''
                        }`}
                        title="More Table Styles Gallery"
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Extended Table Styles Gallery Dropdown */}
                    {showTableStylesMoreMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2.5 z-50 w-80 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                          Built-in Table Styles:
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'plain_grid', label: 'Plain Grid', preview: <PlainGridThumb /> },
                            { id: 'light_shading', label: 'Light Shading', preview: <LightShadingThumb /> },
                            { id: 'light_grid', label: 'Light Grid', preview: <LightGridThumb /> },
                            { id: 'list_table', label: 'List Table', preview: <HorizontalRulesThumb /> },
                            { id: 'first_col_header', label: 'First Col Accent', preview: <HeaderFirstColThumb /> },
                            {
                              id: 'accent_header',
                              label: 'Accent Header',
                              preview: (
                                <div className="w-full h-full flex flex-col border border-slate-300 rounded-xs overflow-hidden">
                                  <div className="h-3 w-full" style={{ backgroundColor: tableThemeColor }} />
                                  <div className="flex-1 bg-white border-t border-slate-200" />
                                </div>
                              ),
                            },
                            {
                              id: 'accent_banded',
                              label: 'Accent Banded',
                              preview: (
                                <div className="w-full h-full flex flex-col border border-slate-300 rounded-xs overflow-hidden">
                                  <div className="h-2.5 w-full" style={{ backgroundColor: tableThemeColor }} />
                                  <div className="h-2 w-full bg-white border-t border-slate-200" />
                                  <div className="h-2 w-full bg-blue-50 border-t border-slate-200" />
                                </div>
                              ),
                            },
                            {
                              id: 'dark_slate',
                              label: 'Dark Slate',
                              preview: (
                                <div className="w-full h-full flex flex-col border border-slate-300 rounded-xs overflow-hidden">
                                  <div className="h-3 w-full bg-slate-800" />
                                  <div className="flex-1 bg-slate-100 border-t border-slate-300" />
                                </div>
                              ),
                            },
                            {
                              id: 'borderless',
                              label: 'Borderless',
                              preview: (
                                <div className="w-full h-full border border-dashed border-slate-300 rounded-xs flex items-center justify-center text-[10px] text-slate-400">
                                  Clean
                                </div>
                              ),
                            },
                          ].map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                handleApplyPreset(item.id);
                                closeAllMenus();
                              }}
                              className={`p-1 rounded border text-left flex flex-col gap-1 items-center hover:bg-slate-50 transition cursor-pointer ${
                                currentPreset === item.id ? 'border-[#185ABD] ring-1 ring-[#185ABD]' : 'border-slate-200'
                              }`}
                            >
                              <div className="w-full h-7 flex items-center justify-center">{item.preview}</div>
                              <span className="text-[10px] text-slate-600 truncate w-full text-center">{item.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Change Colors Dropdown (Vertical Button Matching Screenshot) */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('tableColors');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTableColorsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Change Colors: Change the color palette used for table styles"
                    >
                      <ArtistPaletteIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5">
                        <span>Change<br />Colors</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showTableColorsMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 z-50 w-60 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                          Header Row Theme Palettes:
                        </span>
                        <div className="space-y-1">
                          {[
                            { name: 'Office Blue (Default)', color: '#185ABD' },
                            { name: 'Executive Slate', color: '#334155' },
                            { name: 'Forest Emerald', color: '#059669' },
                            { name: 'Warm Amber', color: '#D97706' },
                            { name: 'Crimson Rose', color: '#E11D48' },
                            { name: 'Modern Purple', color: '#7C3AED' },
                            { name: 'Electric Teal', color: '#0D9488' },
                          ].map((pal) => (
                            <button
                              key={pal.color}
                              onClick={() => {
                                setTableThemeColor(pal.color);
                                onSetTableThemeColor?.(pal.color);
                                closeAllMenus();
                              }}
                              className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded flex items-center justify-between transition cursor-pointer ${
                                tableThemeColor === pal.color ? 'bg-blue-50 dark:bg-blue-950/50 font-semibold border border-blue-200 dark:border-blue-800' : 'border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-4 rounded-xs border border-slate-300 dark:border-slate-600 shadow-2xs overflow-hidden flex flex-col shrink-0">
                                  <div className="h-2.5 w-full" style={{ backgroundColor: pal.color }} />
                                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700" />
                                </div>
                                <span className="text-xs font-medium">{pal.name}</span>
                              </div>
                              {tableThemeColor === pal.color && <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-[#60A5FA]" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Table Styles
                </span>
              </div>

              {/* GROUP 3: CELL SHADING (Matches Screenshot Exactly) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="relative pt-0.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('tableShading');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showTableShadingMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Shading: Color the background behind selected cells"
                  >
                    <CellShadingIcon color={tableThemeColor} />
                    <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5">
                      <span>Cell<br />Shading</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {showTableShadingMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 z-50 w-56 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100"
                    >
                      <span className="text-[10px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                        Theme Colors:
                      </span>
                      <div className="grid grid-cols-6 gap-1 mb-2">
                        {[
                          '#FFFFFF', '#F1F5F9', '#E2E8F0', '#CBD5E1', '#94A3B8', '#64748B',
                          '#DBEAFE', '#BFDBFE', '#93C5FD', '#60A5FA', '#3B82F6', '#1D4ED8',
                          '#DCFCE7', '#BBF7D0', '#86EFAC', '#4ADE80', '#22C55E', '#15803D',
                          '#FEF3C7', '#FDE68A', '#FCD34D', '#F59E0B', '#D97706', '#B45309',
                          '#FFE4E6', '#FECDD3', '#FDA4AF', '#FB7185', '#F43F5E', '#BE123C',
                          '#F3E8FF', '#E9D5FF', '#D8B4FE', '#C084FC', '#A855F7', '#7E22CE',
                        ].map((c) => (
                          <button
                            key={c}
                            onClick={() => {
                              onSetTableCellShading?.(c);
                              closeAllMenus();
                            }}
                            style={{ backgroundColor: c }}
                            className="w-6 h-6 rounded border border-slate-200 hover:scale-115 transition hover:shadow-xs cursor-pointer"
                            title={c}
                          />
                        ))}
                      </div>

                      <div className="pt-1.5 border-t border-slate-100 dark:border-slate-700">
                        <button
                          onClick={() => {
                            onSetTableCellShading?.('transparent');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-xs flex items-center gap-2"
                        >
                          <span className="w-4 h-4 rounded border border-slate-300 bg-white flex items-center justify-center text-rose-500 font-bold text-[10px]">✕</span>
                          <span>No Color (Transparent)</span>
                        </button>
                      </div>

                      <CustomColorsSection
                        currentColor="#DBEAFE"
                        onSelectColor={(c) => {
                          onSetTableCellShading?.(c);
                          closeAllMenus();
                        }}
                        onBeforeOpenEditor={closeAllMenus}
                        editorTitle="Custom Table Cell Shading"
                        swatchClassName="w-6 h-6"
                      />
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Shading
                </span>
              </div>

              {/* GROUP 4: ROWS & COLUMNS (Compact, polished Office layout) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1.5 pt-0.5">
                  {/* Delete split dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('tableDelete');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[46px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTableDeleteMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Delete rows, columns, or the entire table"
                    >
                      <DeleteTableMenuIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5">
                        <span>Delete</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showTableDeleteMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            onDeleteTableColumn?.();
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded flex items-center gap-2"
                        >
                          <span className="text-slate-500 font-mono text-[11px] font-bold">|||</span>
                          <span>Delete Columns</span>
                        </button>
                        <button
                          onClick={() => {
                            onDeleteTableRow?.();
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded flex items-center gap-2"
                        >
                          <span className="text-slate-500 font-mono text-[11px] font-bold">≡</span>
                          <span>Delete Rows</span>
                        </button>
                        <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
                        <button
                          onClick={() => {
                            onDeleteTable?.();
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-400 font-semibold rounded flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          <span>Delete Table</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Compact 2x2 grid of Insert buttons */}
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      onClick={() => onInsertTableRow?.('above')}
                      className="flex items-center gap-1 px-1.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-700 text-[10px] font-medium shadow-2xs transition"
                      title="Insert Row Above"
                    >
                      <InsertRowAboveIcon />
                      <span>Above</span>
                    </button>
                    <button
                      onClick={() => onInsertTableRow?.('below')}
                      className="flex items-center gap-1 px-1.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-700 text-[10px] font-medium shadow-2xs transition"
                      title="Insert Row Below"
                    >
                      <InsertRowBelowIcon />
                      <span>Below</span>
                    </button>
                    <button
                      onClick={() => onInsertTableColumn?.('left')}
                      className="flex items-center gap-1 px-1.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-700 text-[10px] font-medium shadow-2xs transition"
                      title="Insert Column Left"
                    >
                      <InsertColLeftIcon />
                      <span>Left</span>
                    </button>
                    <button
                      onClick={() => onInsertTableColumn?.('right')}
                      className="flex items-center gap-1 px-1.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-700 text-[10px] font-medium shadow-2xs transition"
                      title="Insert Column Right"
                    >
                      <InsertColRightIcon />
                      <span>Right</span>
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Rows & Columns
                </span>
              </div>

              {/* GROUP 4.5: MERGE & CELL SIZING */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1 pt-0.5">
                  {/* Merge Cells Button */}
                  <button
                    disabled={!canMergeTableCells}
                    onClick={() => onMergeCells?.()}
                    className={`flex flex-col items-center justify-center min-w-[46px] h-[58px] p-1 rounded border transition font-sans ${
                      canMergeTableCells
                        ? 'hover:bg-slate-100 hover:border-slate-300 border-transparent text-slate-700 dark:text-slate-200 cursor-pointer active:scale-95'
                        : 'opacity-40 cursor-not-allowed border-transparent text-slate-400 dark:text-slate-500'
                    }`}
                    title={canMergeTableCells ? 'Merge selected cells into one cell' : 'Select multiple cells to merge them'}
                  >
                    <TableCellsMerge className={`w-5 h-5 ${canMergeTableCells ? 'text-[#0f6cbd]' : 'text-slate-400'}`} />
                    <span className="text-[10px] leading-tight text-center mt-1">
                      Merge<br />Cells
                    </span>
                  </button>

                  {/* Split Cells Button */}
                  <button
                    disabled={!canSplitTableCell}
                    onClick={() => onSplitCells?.()}
                    className={`flex flex-col items-center justify-center min-w-[46px] h-[58px] p-1 rounded border transition font-sans ${
                      canSplitTableCell
                        ? 'hover:bg-slate-100 hover:border-slate-300 border-transparent text-slate-700 dark:text-slate-200 cursor-pointer active:scale-95'
                        : 'opacity-40 cursor-not-allowed border-transparent text-slate-400 dark:text-slate-500'
                    }`}
                    title={canSplitTableCell ? 'Split merged cell back into individual cells' : 'Select a merged cell to split'}
                  >
                    <TableCellsSplit className={`w-5 h-5 ${canSplitTableCell ? 'text-[#0f6cbd]' : 'text-slate-400'}`} />
                    <span className="text-[10px] leading-tight text-center mt-1">
                      Split<br />Cell
                    </span>
                  </button>

                  {/* Distribute Columns Evenly Button */}
                  <button
                    onClick={() => onDistributeColumns?.()}
                    className="flex flex-col items-center justify-center min-w-[48px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer text-slate-700 dark:text-slate-200 font-sans active:scale-95"
                    title="Distribute columns evenly across the table width"
                  >
                    <Columns3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-[10px] leading-tight text-center mt-1">
                      Distribute<br />Columns
                    </span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Merge & Sizing
                </span>
              </div>

              {/* GROUP 5: BORDERS & ALIGNMENT (Compact) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-2 pt-0.5">
                  {/* Borders Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('tableBorders');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[46px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTableBordersMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Table Borders: Apply borders to cells or entire table"
                    >
                      {tableBorderType === 'bottom' ? (
                        <div className="w-5 h-5 border border-dashed border-slate-300 relative shrink-0">
                          <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-800" />
                        </div>
                      ) : tableBorderType === 'top' ? (
                        <div className="w-5 h-5 border border-dashed border-slate-300 relative shrink-0">
                          <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-slate-800" />
                        </div>
                      ) : tableBorderType === 'left' ? (
                        <div className="w-5 h-5 border border-dashed border-slate-300 relative shrink-0">
                          <div className="absolute top-0 bottom-0 left-0 w-[2.5px] bg-slate-800" />
                        </div>
                      ) : tableBorderType === 'right' ? (
                        <div className="w-5 h-5 border border-dashed border-slate-300 relative shrink-0">
                          <div className="absolute top-0 bottom-0 right-0 w-[2.5px] bg-slate-800" />
                        </div>
                      ) : tableBorderType === 'none' ? (
                        <div className="w-5 h-5 border border-dashed border-slate-300 bg-white shrink-0" />
                      ) : tableBorderType === 'outside' ? (
                        <div className="w-5 h-5 border-[2px] border-slate-800 bg-white shrink-0" />
                      ) : tableBorderType === 'thick_outside' ? (
                        <div className="w-5 h-5 border-[3px] border-slate-800 bg-white shrink-0" />
                      ) : tableBorderType === 'top_bottom' ? (
                        <div className="w-5 h-5 border border-transparent relative shrink-0">
                          <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-slate-800" />
                          <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-800" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 border border-slate-800 grid grid-cols-2 grid-rows-2 shrink-0">
                          <div className="border-r border-b border-slate-800" />
                          <div className="border-b border-slate-800" />
                          <div className="border-r border-slate-800" />
                          <div />
                        </div>
                      )}
                      <span className="text-[10px] font-sans flex items-center justify-center gap-0.5 mt-1 leading-tight text-center">
                        <span>Borders</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showTableBordersMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-56 text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100 max-h-[380px] overflow-y-auto"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block px-2 py-0.5 uppercase tracking-wider">
                          Table Borders:
                        </span>
                        
                        {/* Section 1: Single edge borders */}
                        <div className="space-y-0.5 py-1 border-b border-slate-100 dark:border-slate-700">
                          {[
                            {
                              id: 'bottom',
                              label: 'Bottom Border',
                              icon: (
                                <div className="w-4 h-4 border border-dashed border-slate-300 relative shrink-0">
                                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-800" />
                                </div>
                              ),
                            },
                            {
                              id: 'top',
                              label: 'Top Border',
                              icon: (
                                <div className="w-4 h-4 border border-dashed border-slate-300 relative shrink-0">
                                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-slate-800" />
                                </div>
                              ),
                            },
                            {
                              id: 'left',
                              label: 'Left Border',
                              icon: (
                                <div className="w-4 h-4 border border-dashed border-slate-300 relative shrink-0">
                                  <div className="absolute top-0 bottom-0 left-0 w-[2px] bg-slate-800" />
                                </div>
                              ),
                            },
                            {
                              id: 'right',
                              label: 'Right Border',
                              icon: (
                                <div className="w-4 h-4 border border-dashed border-slate-300 relative shrink-0">
                                  <div className="absolute top-0 bottom-0 right-0 w-[2px] bg-slate-800" />
                                </div>
                              ),
                            },
                          ].map((b) => {
                            const isSelected = (tableBorderType || 'all') === b.id;
                            return (
                              <button
                                key={b.id}
                                onClick={() => {
                                  setTableBorderType?.(b.id);
                                  onSetTableBorders?.(b.id);
                                  closeAllMenus();
                                }}
                                className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between transition cursor-pointer ${
                                  isSelected
                                    ? 'bg-blue-50 dark:bg-blue-950/50 text-[#185ABD] dark:text-[#60A5FA] font-semibold border border-blue-200 dark:border-blue-800'
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-transparent'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  {b.icon}
                                  <span>{b.label}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-[#60A5FA] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>

                        {/* Section 2: Full & Outside borders */}
                        <div className="space-y-0.5 py-1 border-b border-slate-100 dark:border-slate-700">
                          {[
                            {
                              id: 'none',
                              label: 'No Border',
                              icon: <div className="w-4 h-4 border border-dashed border-slate-300 bg-white shrink-0" />,
                            },
                            {
                              id: 'all',
                              label: 'All Borders',
                              icon: (
                                <div className="w-4 h-4 border border-slate-800 grid grid-cols-2 grid-rows-2 shrink-0">
                                  <div className="border-r border-b border-slate-800" />
                                  <div className="border-b border-slate-800" />
                                  <div className="border-r border-slate-800" />
                                  <div />
                                </div>
                              ),
                            },
                            {
                              id: 'outside',
                              label: 'Outside Borders',
                              icon: <div className="w-4 h-4 border-[1.5px] border-slate-800 bg-white shrink-0" />,
                            },
                            {
                              id: 'thick_outside',
                              label: 'Thick Outside Border',
                              icon: <div className="w-4 h-4 border-[2.5px] border-slate-800 bg-white shrink-0" />,
                            },
                            {
                              id: 'top_bottom',
                              label: 'Top and Bottom Borders',
                              icon: (
                                <div className="w-4 h-4 border border-transparent relative shrink-0">
                                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-slate-800" />
                                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-800" />
                                </div>
                              ),
                            },
                          ].map((b) => {
                            const isSelected = (tableBorderType || 'all') === b.id;
                            return (
                              <button
                                key={b.id}
                                onClick={() => {
                                  setTableBorderType?.(b.id);
                                  onSetTableBorders?.(b.id);
                                  closeAllMenus();
                                }}
                                className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between transition cursor-pointer ${
                                  isSelected
                                    ? 'bg-blue-50 dark:bg-blue-950/50 text-[#185ABD] dark:text-[#60A5FA] font-semibold border border-blue-200 dark:border-blue-800'
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-transparent'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  {b.icon}
                                  <span>{b.label}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-[#60A5FA] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>

                        {/* Section 3: Interior dividers */}
                        <div className="space-y-0.5 pt-1">
                          {[
                            {
                              id: 'inside',
                              label: 'Inside Borders',
                              icon: (
                                <div className="w-4 h-4 border border-dashed border-slate-300 grid grid-cols-2 grid-rows-2 shrink-0">
                                  <div className="border-r border-b border-slate-800" />
                                  <div className="border-b border-slate-800" />
                                  <div className="border-r border-slate-800" />
                                  <div />
                                </div>
                              ),
                            },
                            {
                              id: 'inside_horizontal',
                              label: 'Inside Horizontal Border',
                              icon: (
                                <div className="w-4 h-4 border border-dashed border-slate-300 flex items-center shrink-0">
                                  <div className="w-full h-[1.5px] bg-slate-800" />
                                </div>
                              ),
                            },
                            {
                              id: 'inside_vertical',
                              label: 'Inside Vertical Border',
                              icon: (
                                <div className="w-4 h-4 border border-dashed border-slate-300 flex justify-center shrink-0">
                                  <div className="h-full w-[1.5px] bg-slate-800" />
                                </div>
                              ),
                            },
                          ].map((b) => {
                            const isSelected = (tableBorderType || 'all') === b.id;
                            return (
                              <button
                                key={b.id}
                                onClick={() => {
                                  setTableBorderType?.(b.id);
                                  onSetTableBorders?.(b.id);
                                  closeAllMenus();
                                }}
                                className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between transition cursor-pointer ${
                                  isSelected
                                    ? 'bg-blue-50 dark:bg-blue-950/50 text-[#185ABD] dark:text-[#60A5FA] font-semibold border border-blue-200 dark:border-blue-800'
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-transparent'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  {b.icon}
                                  <span>{b.label}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-[#60A5FA] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Cell Alignment buttons */}
                  <div className="flex flex-col gap-1 border-l border-slate-200 pl-2">
                    <span className="text-[9px] text-slate-400 uppercase font-semibold text-center">Align</span>
                    <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded border border-slate-200">
                      <button
                        onClick={() => onSetTableCellAlignment?.('left')}
                        className="p-1 hover:bg-white rounded text-slate-700 hover:shadow-2xs transition"
                        title="Align Cell Left"
                      >
                        <AlignLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onSetTableCellAlignment?.('center')}
                        className="p-1 hover:bg-white rounded text-slate-700 hover:shadow-2xs transition"
                        title="Align Cell Center"
                      >
                        <AlignCenter className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onSetTableCellAlignment?.('right')}
                        className="p-1 hover:bg-white rounded text-slate-700 hover:shadow-2xs transition"
                        title="Align Cell Right"
                      >
                        <AlignRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Borders
                </span>
              </div>
            </div>
  );
});
TableDesignTab.displayName = 'TableDesignTab';
