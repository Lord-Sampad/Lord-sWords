import React, { useState } from 'react';
import {
  ChevronDown,
  Check,
  Image as ImageIcon,
  Sparkles,
  Globe,
  Hash,
  FileSpreadsheet,
  Code,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import {
  BlankPageIcon,
  PageBreakIcon,
  ColumnBreakRibbonIcon,
  TableGridIcon,
  PictureIcon,
  DrawingIcon,
  StockIconsIllustrationIcon,
  SmartArtIllustrationIcon,
  ChartIllustrationIcon,
  LinkChainIcon,
  BookmarksIcon,
  OnlineVideoIcon,
  NewCommentIcon,
  HeaderFooterIcon,
  PageNumbersIcon,
  TextBoxIcon,
  WordArtIcon,
  EquationIcon,
  SymbolOmegaIcon,
  EmojiFaceIcon,
  INSERT_QUICK_SYMBOLS,
} from '../../icons';
import { EmojiPopover } from '../../dialogs/EmojiPopover';

export interface InsertTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onExecuteCommand: (cmd: string, val?: string) => void;
  onInsertTable: (rows: number, cols: number, style?: string) => void;
  onInsertBlankPage?: () => void;
  onInsertTextBox?: (style?: string) => void;
  onInsertWordArt?: (preset?: string) => void;
  onInsertCodeBlock?: (codeText?: string, language?: string) => void;
  onInsertImage: () => void;
  onInsertLink: () => void;
  onPageBreak?: (style?: 'dotted' | 'solid') => void;
  onInsertHtml?: (html: string) => void;
  onInsertChart?: () => void;
  onInsertColumnBreak?: (options?: any) => void;
  onPreviewWordArt?: (preset: string) => void;
  onRevertPreview?: () => void;
  onOpenDrawingModal: () => void;
  onOpenOnlineVideoModal: () => void;
  onOpenStockImagesModal: () => void;
  onOpenBookmarksModal: () => void;
  onOpenCommentModal: () => void;
  onOpenHeaderFooterModal: () => void;
  onOpenEquationModal: () => void;
  onOpenSymbolModal: () => void;
}

export const InsertTab: React.FC<InsertTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onExecuteCommand,
  onInsertTable,
  onInsertBlankPage,
  onInsertTextBox,
  onInsertWordArt,
  onInsertCodeBlock,
  onInsertImage,
  onInsertLink,
  onPageBreak,
  onInsertHtml,
  onInsertChart,
  onInsertColumnBreak,
  onPreviewWordArt,
  onRevertPreview,
  onOpenDrawingModal,
  onOpenOnlineVideoModal,
  onOpenStockImagesModal,
  onOpenBookmarksModal,
  onOpenCommentModal,
  onOpenHeaderFooterModal,
  onOpenEquationModal,
  onOpenSymbolModal,
}) => {
  const {
    metadata,
    setIconLibraryOpen,
    setSmartArtGalleryOpen,
    setPageNumberFormat,
    setPageNumberPosition,
    setPageNumberModalOpen,
  } = useDocumentStore();

  const [tableGridHover, setTableGridHover] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const [selectedTableStyle, setSelectedTableStyle] = useState<string>('plain_grid');
  const [columnBreakStyle, setColumnBreakStyle] = useState<'dotted' | 'solid' | 'dashed' | 'clean'>('dotted');
  const [columnBreakSpacing, setColumnBreakSpacing] = useState<'compact' | 'normal' | 'generous'>('normal');
  const [columnBreakLabel, setColumnBreakLabel] = useState<string>('');

  const showTablePicker = activeMenu === 'table';
  const showColumnBreakMenu = activeMenu === 'columnBreak';
  const showPageBreakMenu = activeMenu === 'pageBreak';
  const showPictureMenu = activeMenu === 'picture';
  const showLinkMenu = activeMenu === 'link';
  const showBookmarksMenu = activeMenu === 'bookmarks';
  const showHeaderFooterMenu = activeMenu === 'headerFooter';
  const showPageNumberPicker = activeMenu === 'pageNumber';
  const showTextBoxMenu = activeMenu === 'textBox';
  const showWordArtMenu = activeMenu === 'wordArt';
  const showSymbolMenu = activeMenu === 'symbol';
  const showEmojiPicker = activeMenu === 'emoji';

  return (
            <div className="flex items-center h-full px-1 overflow-visible select-none">
              {/* GROUP 1: PAGES */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0">
                <div className="flex items-center gap-1">
                  {/* Blank Page Button */}
                  <button
                    onClick={() => {
                      closeAllMenus();
                      if (onInsertBlankPage) onInsertBlankPage();
                    }}
                    className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Insert Blank Page: Add a new blank page to your document"
                  >
                    <BlankPageIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Blank<br />Page
                    </span>
                  </button>

                  {/* Page Break Split Button (Dotted / Solid Divider) */}
                  <div className="relative flex items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        onPageBreak?.('dotted');
                      }}
                      className="flex flex-col items-center justify-center min-w-[48px] h-[58px] p-1 rounded-l hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                      title="Insert Page Break (Dotted Divider)"
                    >
                      <PageBreakIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                        Page<br />Break
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('pageBreak');
                      }}
                      className="h-[58px] px-1 hover:bg-slate-100 rounded-r border-l border-transparent hover:border-slate-300 text-slate-500 cursor-pointer"
                      title="Choose Page Break Divider Style"
                    >
                      <ChevronDown className="w-2.5 h-2.5" />
                    </button>

                    {showPageBreakMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            onPageBreak?.('dotted');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex flex-col"
                        >
                          <span className="font-semibold text-xs text-slate-800">Dotted Page Break</span>
                          <span className="text-[10px] text-slate-400 font-mono">···· Page Break ····</span>
                        </button>
                        <button
                          onClick={() => {
                            onPageBreak?.('solid');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex flex-col border-t border-slate-100 mt-1 pt-1"
                        >
                          <span className="font-semibold text-xs text-slate-800">Solid Page Break</span>
                          <span className="text-[10px] text-slate-400 font-mono">———— Page Break ————</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Column Break Split Button (Moved from Layout Tab & Fully Customizable) */}
                  <div className="relative flex items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        onInsertColumnBreak?.({
                          style: columnBreakStyle,
                          spacing: columnBreakSpacing,
                          label: columnBreakLabel.trim() || undefined,
                        });
                      }}
                      className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded-l hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                      title="Insert Column Break (Text following break begins in next column)"
                    >
                      <ColumnBreakRibbonIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                        Column<br />Break
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('columnBreak');
                      }}
                      className="h-[58px] px-1 hover:bg-slate-100 rounded-r border-l border-transparent hover:border-slate-300 text-slate-500 cursor-pointer"
                      title="Choose & Customize Column Break Style and Spacing"
                    >
                      <ChevronDown className="w-2.5 h-2.5" />
                    </button>

                    {showColumnBreakMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-72 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 mb-2">
                          <span className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                            <ColumnBreakRibbonIcon />
                            <span>Column Break Options</span>
                          </span>
                          <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-medium">Page Breaks</span>
                        </div>

                        {/* Break Style Options */}
                        <div className="space-y-1 mb-2.5">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                            Break Visual Style
                          </span>
                          {[
                            { id: 'dotted', label: 'Dotted Line Divider', sample: '···· Column Break ····' },
                            { id: 'solid', label: 'Solid Line Divider', sample: '———— Column Break ————' },
                            { id: 'dashed', label: 'Dashed Line Divider', sample: '- - - Column Break - - -' },
                            { id: 'clean', label: 'Clean (Invisible Break)', sample: 'Seamless column flow' },
                          ].map((st) => (
                            <button
                              key={st.id}
                              onClick={() => setColumnBreakStyle(st.id as any)}
                              className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center justify-between transition cursor-pointer ${
                                columnBreakStyle === st.id ? 'bg-blue-50 text-[#185ABD] font-semibold ring-1 ring-blue-200' : 'hover:bg-slate-100'
                              }`}
                            >
                              <div>
                                <span className="block font-medium">{st.label}</span>
                                <span className="text-[10px] text-slate-400 font-mono">{st.sample}</span>
                              </div>
                              {columnBreakStyle === st.id && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                            </button>
                          ))}
                        </div>

                        {/* Spacing Selector */}
                        <div className="mb-2.5">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                            Break Spacing
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'compact', label: 'Compact', pt: '6 pt' },
                              { id: 'normal', label: 'Normal', pt: '14 pt' },
                              { id: 'generous', label: 'Generous', pt: '24 pt' },
                            ].map((sp) => (
                              <button
                                key={sp.id}
                                onClick={() => setColumnBreakSpacing(sp.id as any)}
                                className={`px-1.5 py-1 text-center rounded border text-[11px] transition cursor-pointer ${
                                  columnBreakSpacing === sp.id
                                    ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                }`}
                              >
                                <div>{sp.label}</div>
                                <div className="text-[9px] text-slate-400">{sp.pt}</div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Optional Custom Label */}
                        <div className="mb-2.5">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                            Break Label Note (Optional)
                          </span>
                          <input
                            type="text"
                            value={columnBreakLabel}
                            onChange={(e) => setColumnBreakLabel(e.target.value)}
                            placeholder="e.g. Column Break"
                            className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-blue-200"
                          />
                        </div>

                        {/* Single Column Helper Notice */}
                        {(metadata.columns || 1) < 2 && (
                          <div className="p-2 mb-2.5 bg-blue-50/80 border border-blue-200/90 rounded text-[11px] text-blue-900 leading-tight">
                            <span className="font-semibold block mb-0.5">Single-column layout detected</span>
                            Inserting this break will automatically set your document to 2 columns so text flows immediately across columns.
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-200">
                          <button
                            onClick={() => {
                              onInsertColumnBreak?.({
                                style: columnBreakStyle,
                                spacing: columnBreakSpacing,
                                label: columnBreakLabel.trim() || undefined,
                              });
                              closeAllMenus();
                            }}
                            className="w-full bg-[#185ABD] hover:bg-[#104A9B] text-white py-1.5 rounded font-medium text-xs shadow-xs transition cursor-pointer"
                          >
                            Insert Column Break
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Pages
                </span>
              </div>

              {/* GROUP 2: TABLES (Clean Empty Table Grid) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('table');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showTablePicker ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Empty Table Grid"
                  >
                    <TableGridIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Table</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Clean Empty Table Grid Picker */}
                  {showTablePicker && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-64 animate-in fade-in duration-100 text-slate-800 text-xs"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-slate-800">
                          Insert Table ({tableGridHover.c} Ã— {tableGridHover.r})
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {tableGridHover.c} Cols Ã— {tableGridHover.r} Rows
                        </span>
                      </div>

                      {/* 8 x 6 Grid cells */}
                      <div className="grid grid-cols-8 gap-1 mb-3 bg-slate-50 p-1.5 rounded border border-slate-200">
                        {Array.from({ length: 48 }).map((_, idx) => {
                          const r = Math.floor(idx / 8) + 1;
                          const c = (idx % 8) + 1;
                          const isHovered = r <= tableGridHover.r && c <= tableGridHover.c;
                          return (
                            <div
                              key={idx}
                              onMouseEnter={() => setTableGridHover({ r, c })}
                              onClick={() => {
                                onInsertTable(tableGridHover.r, tableGridHover.c, 'plain_grid');
                                closeAllMenus();
                              }}
                              className={`w-5 h-5 border rounded-xs cursor-pointer transition-colors ${
                                isHovered ? 'bg-[#185ABD] border-[#104A9B]' : 'bg-white border-slate-300 hover:border-slate-400'
                              }`}
                            />
                          );
                        })}
                      </div>

                      {/* Custom Empty Table Dialog Action */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex flex-col gap-1">
                        <button
                          onClick={() => {
                            closeAllMenus();
                            useDocumentStore.getState().setInsertTableDialogOpen(true);
                          }}
                          className="w-full text-center py-1.5 text-slate-700 dark:text-slate-200 hover:text-[#185ABD] dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/60 rounded font-medium text-[11px] border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                        >
                          Insert Custom Empty Table...
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            useDocumentStore.getState().setDataImportModalOpen(true, 'table');
                          }}
                          className="w-full text-center py-1.5 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded font-medium text-[11px] border border-emerald-200 dark:border-emerald-800 transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-[#107C41]" />
                          <span>Import Table from Spreadsheet...</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Tables
                </span>
              </div>

              {/* GROUP 3: PICTURE */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('picture');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showPictureMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Picture"
                  >
                    <PictureIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Picture</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Picture Dropdown Menu */}
                  {showPictureMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 animate-in fade-in duration-100 text-slate-800 text-xs"
                    >
                      <button
                        onClick={() => {
                          closeAllMenus();
                          onInsertImage();
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                      >
                        <ImageIcon className="w-4 h-4 text-blue-600" />
                        <div>
                          <span className="block font-medium">This Device...</span>
                          <span className="text-[10px] text-slate-400">Choose from local storage</span>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          closeAllMenus();
                          onOpenStockImagesModal();
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                      >
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <div>
                          <span className="block font-medium">Stock Images...</span>
                          <span className="text-[10px] text-slate-400">Curated high-res photography</span>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          closeAllMenus();
                          onOpenStockImagesModal();
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                      >
                        <Globe className="w-4 h-4 text-emerald-600" />
                        <div>
                          <span className="block font-medium">Online Pictures (URL)...</span>
                          <span className="text-[10px] text-slate-400">Paste any web image link</span>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Picture
                </span>
              </div>

              {/* GROUP 4: ILLUSTRATIONS (DRAWING, ICONS, SMARTART, CHART) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0">
                <div className="flex items-center gap-1.5 h-[68px]">
                  {/* Drawing large button */}
                  <button
                    onClick={() => onOpenDrawingModal()}
                    className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Drawing Canvas and Custom Shapes"
                  >
                    <DrawingIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Drawing
                    </span>
                  </button>

                  {/* Vertical 3-button stack: Icons, SmartArt, Chart matching image_ca12f64a.png */}
                  <div className="flex flex-col justify-between h-[58px] py-0.5">
                    {/* Icons Button */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setIconLibraryOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Insert Icons from Stock Icon Library"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                        <line x1="9" y1="9" x2="9.01" y2="9" />
                        <line x1="15" y1="9" x2="15.01" y2="9" />
                      </svg>
                      <span className="font-medium">Icons</span>
                    </button>

                    {/* SmartArt Button */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setSmartArtGalleryOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Choose and Insert SmartArt Graphic"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0">
                        <rect x="7" y="2" width="10" height="5" rx="1" fill="#185ABD" />
                        <line x1="12" y1="7" x2="12" y2="12" stroke="#94A3B8" strokeWidth="1.5" />
                        <line x1="4" y1="12" x2="20" y2="12" stroke="#94A3B8" strokeWidth="1.5" />
                        <line x1="4" y1="12" x2="4" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
                        <line x1="12" y1="12" x2="12" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
                        <line x1="20" y1="12" x2="20" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
                        <rect x="1" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
                        <rect x="9" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
                        <rect x="17" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
                      </svg>
                      <span className="font-medium">SmartArt</span>
                    </button>

                    {/* Chart Dropdown / Split Action */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => {
                          closeAllMenus();
                          if (onInsertChart) onInsertChart();
                        }}
                        className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                        title="Insert Chart and Open Chart Design Tab"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0">
                          <rect x="2.5" y="9" width="4.5" height="12" rx="1" fill="#4472C4" />
                          <rect x="9.5" y="4" width="4.5" height="17" rx="1" fill="#ED7D31" />
                          <rect x="16.5" y="7" width="4.5" height="14" rx="1" fill="#70AD47" />
                          <line x1="1" y1="21.5" x2="23" y2="21.5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                        <span className="font-medium">Chart</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('chartMenu');
                        }}
                        className="px-1 py-0.5 hover:bg-slate-200/80 rounded text-slate-500 hover:text-slate-800 transition cursor-pointer"
                        title="Chart Options"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {activeMenu === 'chartMenu' && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded shadow-xl z-50 py-1 w-52 text-slate-700 text-xs animate-in fade-in zoom-in-95 duration-100"
                        >
                          <button
                            onClick={() => {
                              closeAllMenus();
                              if (onInsertChart) onInsertChart();
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                          >
                            <span>Insert Standard Chart</span>
                          </button>
                          <button
                            onClick={() => {
                              closeAllMenus();
                              useDocumentStore.getState().setDataImportModalOpen(true, 'chart');
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 text-emerald-700 font-medium cursor-pointer"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5 text-[#107C41]" />
                            <span>Chart from Spreadsheet...</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Illustrations
                </span>
              </div>

              {/* GROUP 5: LINKS */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('link');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showLinkMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Hyperlink (Ctrl+K)"
                  >
                    <LinkChainIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Link</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {showLinkMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-56 animate-in fade-in duration-100 text-slate-800 text-xs"
                    >
                      <button
                        onClick={() => {
                          closeAllMenus();
                          onInsertLink();
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                      >
                        <span className="font-medium">Insert Hyperlink...</span>
                        <span className="text-[10px] text-slate-400 font-mono">Ctrl+K</span>
                      </button>
                      <button
                        onClick={() => {
                          closeAllMenus();
                          onOpenBookmarksModal();
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                      >
                        <span>Link to Bookmark...</span>
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Links
                </span>
              </div>

              {/* GROUP 6: BOOKMARKS */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <button
                  onClick={() => onOpenBookmarksModal()}
                  className="flex flex-col items-center justify-center min-w-[58px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                  title="Bookmark Specific Locations"
                >
                  <BookmarksIcon />
                  <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                    <span>Bookmarks</span>
                    <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                  </span>
                </button>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Bookmarks
                </span>
              </div>

              {/* GROUP 7: MEDIA (ONLINE VIDEO) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0">
                <button
                  onClick={() => onOpenOnlineVideoModal()}
                  className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                  title="Insert Online Video (YouTube, Vimeo, MP4)"
                >
                  <OnlineVideoIcon />
                  <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                    Online<br />Video
                  </span>
                </button>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Media
                </span>
              </div>

              {/* GROUP 8: COMMENTS */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0">
                <button
                  onClick={() => onOpenCommentModal()}
                  className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                  title="Add a New Comment"
                >
                  <NewCommentIcon />
                  <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                    New<br />Comment
                  </span>
                </button>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Comments
                </span>
              </div>

              {/* GROUP 9: HEADER & FOOTER */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="flex items-center gap-1.5 h-[68px]">
                  {/* Header & Footer Button */}
                  <button
                    onClick={() => onOpenHeaderFooterModal()}
                    className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Configure Document Header and Footer"
                  >
                    <HeaderFooterIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Header &<br />Footer
                    </span>
                  </button>

                  {/* Page Number Split Button & Absolute Dropdown */}
                  <div className="relative flex items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setPageNumberModalOpen(true);
                      }}
                      className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded-l hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                      title="Open Page Number Settings Dialog"
                    >
                      <PageNumbersIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                        Page<br />Number
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('pageNumber');
                      }}
                      className={`h-[58px] px-1 hover:bg-slate-200 rounded-r border border-l-0 border-transparent transition cursor-pointer text-slate-500 hover:text-slate-800 ${
                        showPageNumberPicker ? 'bg-slate-200 border-slate-300' : ''
                      }`}
                      title="Page Number Placement Options"
                    >
                      <ChevronDown className="w-2.5 h-2.5" />
                    </button>

                    {/* Absolute Page Number Presets Dropdown */}
                    {showPageNumberPicker && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-1.5 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            closeAllMenus();
                            setPageNumberModalOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-2 hover:bg-blue-50 text-[#185ABD] font-semibold rounded flex items-center gap-2 border-b border-slate-100 mb-1 cursor-pointer transition"
                        >
                          <Hash className="w-4 h-4 text-[#185ABD]" />
                          <span>Page Number Settings...</span>
                        </button>

                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-0.5 block uppercase tracking-wider">
                          Quick Placements:
                        </span>
                        <button
                          onClick={() => {
                            setPageNumberFormat('page_x_of_y');
                            setPageNumberPosition('right');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'right'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Right (Page X of Y)</span>
                          {metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'right' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setPageNumberFormat('page_x');
                            setPageNumberPosition('center');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'page_x' && metadata.pageNumberPosition === 'center'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Center (Page X)</span>
                          {metadata.pageNumberFormat === 'page_x' && metadata.pageNumberPosition === 'center' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setPageNumberFormat('number_only');
                            setPageNumberPosition('right');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'number_only' && metadata.pageNumberPosition === 'right'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Right (Number Only)</span>
                          {metadata.pageNumberFormat === 'number_only' && metadata.pageNumberPosition === 'right' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>

                        <div className="border-t border-slate-100 mt-1 pt-1">
                          <button
                            onClick={() => {
                              setPageNumberFormat('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded text-xs transition cursor-pointer"
                          >
                            Remove Page Numbers
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Header & Footer
                </span>
              </div>

              {/* GROUP 10: TEXT (Text Box & WordArt) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="flex items-center gap-1">
                  {/* Text Box Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('textBox');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTextBoxMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Text Box"
                    >
                      <TextBoxIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Text Box</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showTextBoxMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1 uppercase tracking-wider">
                          Built-in Text Boxes:
                        </span>
                        <div className="space-y-1">
                          <button
                            onClick={() => {
                              onInsertTextBox?.('simple');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Simple Text Box</span>
                            <span className="text-[10px] text-slate-500">Standard clean container</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('sidebar');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Sidebar Accent Callout</span>
                            <span className="text-[10px] text-slate-500">Blue vertical border line</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('quote');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Quotation Box</span>
                            <span className="text-[10px] text-slate-500">Executive quote container</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('warning');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-amber-50 hover:text-amber-800 rounded border border-amber-200 transition"
                          >
                            <span className="font-semibold block text-xs">Notice & Caution Box</span>
                            <span className="text-[10px] text-amber-700">Amber highlighted callout</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* WordArt Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('wordArt');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showWordArtMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert WordArt (Stylized Typography)"
                    >
                      <WordArtIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>WordArt</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showWordArtMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2.5 z-50 w-72 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                          WordArt Gallery (Select Style):
                        </span>
                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { id: 'blue_gradient', label: 'Blue Horizon', sample: 'A', bg: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold' },
                            { id: 'gold_3d', label: '3D Gold', sample: 'A', bg: 'bg-gradient-to-br from-amber-500 to-yellow-600 text-white font-black' },
                            { id: 'neon_cyan', label: 'Neon Cyan', sample: 'A', bg: 'bg-slate-950 text-cyan-400 font-bold' },
                            { id: 'crimson', label: 'Crimson', sample: 'A', bg: 'bg-gradient-to-br from-rose-600 to-red-500 text-white font-bold' },
                            { id: 'emerald', label: 'Emerald', sample: 'A', bg: 'bg-gradient-to-br from-emerald-600 to-teal-500 text-white font-bold' },
                            { id: 'stencil', label: 'Stencil Outline', sample: 'A', bg: 'bg-white border-2 border-[#185ABD] text-[#185ABD] font-black' },
                            { id: 'classic_serif', label: 'Classic Serif', sample: 'A', bg: 'bg-slate-100 text-slate-800 font-serif font-bold italic' },
                            { id: 'purple_glow', label: 'Purple Pop', sample: 'A', bg: 'bg-gradient-to-br from-purple-600 to-pink-500 text-white font-bold' },
                          ].map((st) => (
                            <button
                              key={st.id}
                              onMouseEnter={() => onPreviewWordArt?.(st.id)}
                              onMouseLeave={() => onRevertPreview?.()}
                              onClick={() => {
                                onInsertWordArt?.(st.id);
                                closeAllMenus();
                              }}
                              className={`h-11 rounded-md border border-slate-200 hover:scale-110 hover:shadow-lg transition flex items-center justify-center text-lg cursor-pointer ${st.bg}`}
                              title={st.label}
                            >
                              {st.sample}
                            </button>
                          ))}
                        </div>
                        <div className="mt-2 pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 text-center">
                          Hover to live preview â€¢ Click to apply to selected text or insert
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Code Block Button */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        if (onInsertCodeBlock) {
                          onInsertCodeBlock();
                        } else {
                          onExecuteCommand('insertCodeBlock');
                        }
                        closeAllMenus();
                      }}
                      className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                      title="Insert Monospace Code Block"
                    >
                      <div className="w-8 h-8 rounded bg-slate-100 group-hover:bg-indigo-50 border border-slate-200 group-hover:border-indigo-300 flex items-center justify-center transition">
                        <Code className="w-4 h-4 text-indigo-600" />
                      </div>
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                        Code Block
                      </span>
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Text
                </span>
              </div>

              {/* GROUP 11: SYMBOLS (Equation + Symbol Ω) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="flex items-center gap-1">
                  {/* Equation Button */}
                  <button
                    onClick={() => onOpenEquationModal()}
                    className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Insert Mathematical Equation"
                  >
                    <EquationIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Equation
                    </span>
                  </button>

                  {/* Symbol Button & Quick Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('symbol');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showSymbolMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Special Characters and Symbols"
                    >
                      <SymbolOmegaIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Symbol</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showSymbolMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-60 animate-in fade-in duration-100 text-slate-800 text-xs"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1.5 uppercase">
                          Quick Symbols:
                        </span>
                        <div className="grid grid-cols-6 gap-1 mb-2">
                          {INSERT_QUICK_SYMBOLS.map((sym) => (
                            <button
                              key={sym}
                              onClick={() => {
                                onExecuteCommand('insertText', sym);
                                closeAllMenus();
                              }}
                              className="w-8 h-8 rounded border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50 font-serif text-base flex items-center justify-center transition cursor-pointer"
                              title={`Insert ${sym}`}
                            >
                              {sym}
                            </button>
                          ))}
                        </div>
                        <div className="pt-1.5 border-t border-slate-100">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              onOpenSymbolModal();
                            }}
                            className="w-full text-center py-1 font-semibold text-[#185ABD] hover:bg-blue-50 rounded transition"
                          >
                            More Symbols Character Map...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Symbols
                </span>
              </div>

              {/* GROUP 11: EMOJIS */}
              <div className="flex flex-col items-center justify-between h-full px-2 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('emoji');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showEmojiPicker ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Emojis"
                  >
                    <EmojiFaceIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Emoji</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Rich Categorized Emoji Popover */}
                  <EmojiPopover
                    isOpen={showEmojiPicker}
                    onClose={() => closeAllMenus()}
                    onInsertEmoji={(emojiChar) => {
                      onExecuteCommand('insertText', emojiChar);
                    }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Emojis
                </span>
              </div>
            </div>
  );
});
InsertTab.displayName = 'InsertTab';
