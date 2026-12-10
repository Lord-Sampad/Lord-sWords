import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Check,
  ArrowUpRight,
  FileText,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import {
  MarginsRibbonIcon,
  OrientationRibbonIcon,
  SizeRibbonIcon,
  ColumnsRibbonIcon,
  BreaksRibbonIcon,
  ColumnBreakRibbonIcon,
  LineNumbersRibbonIcon,
  HyphenationRibbonIcon,
  SelectionPaneRibbonIcon,
  GroupRibbonIcon,
  RotateRibbonIcon,
  IndentLeftIcon,
  IndentRightIcon,
  SpacingBeforeIcon,
  SpacingAfterIcon,
  LayoutWrappingRibbonIcon,
  LayoutBringForwardRibbonIcon,
  LayoutSendBackwardRibbonIcon,
  LayoutAlignRibbonIcon,
} from '../../icons';
import { MinimalistThemeIcon } from '../../icons/MinimalistThemeIcon';

const RibbonDropdownChevron: React.FC = () => (
  <svg width="7" height="4" viewBox="0 0 7 4" fill="none" className="shrink-0 text-slate-500 dark:text-slate-400">
    <path d="M1 1L3.5 3L6 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface ParagraphInputBoxProps {
  value: number;
  unit: string;
  step: number;
  min: number;
  max: number;
  decimals: number;
  onChange: (val: number) => void;
  titleIncrement?: string;
  titleDecrement?: string;
}

const ParagraphInputBox: React.FC<ParagraphInputBoxProps> = ({
  value,
  unit,
  step,
  min,
  max,
  decimals,
  onChange,
  titleIncrement,
  titleDecrement,
}) => {
  const [text, setText] = useState<string>(() => `${value}${unit}`);
  const [isFocused, setIsFocused] = useState(false);

  React.useEffect(() => {
    if (!isFocused) {
      setText(`${value}${unit}`);
    }
  }, [value, unit, isFocused]);

  const commitValue = (raw: string) => {
    const cleaned = raw.replace(/[^\d.-]/g, '');
    let parsed = parseFloat(cleaned);
    if (isNaN(parsed)) {
      parsed = value;
    }
    const clamped = Math.max(min, Math.min(max, parsed));
    const factor = Math.pow(10, decimals);
    const rounded = Math.round(clamped * factor) / factor;
    onChange(rounded);
    setText(`${rounded}${unit}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      commitValue(text);
      (e.target as HTMLInputElement).blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(max, Math.round((value + step) * Math.pow(10, decimals)) / Math.pow(10, decimals));
      onChange(next);
      setText(`${next}${unit}`);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.max(min, Math.round((value - step) * Math.pow(10, decimals)) / Math.pow(10, decimals));
      onChange(next);
      setText(`${next}${unit}`);
    }
  };

  const stepUp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = Math.min(max, Math.round((value + step) * Math.pow(10, decimals)) / Math.pow(10, decimals));
    onChange(next);
    setText(`${next}${unit}`);
  };

  const stepDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = Math.max(min, Math.round((value - step) * Math.pow(10, decimals)) / Math.pow(10, decimals));
    onChange(next);
    setText(`${next}${unit}`);
  };

  return (
    <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] px-1 py-0.5 shadow-2xs w-[82px] justify-between focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-400">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setIsFocused(false);
          commitValue(text);
        }}
        onKeyDown={handleKeyDown}
        className="w-[52px] text-[11px] font-medium text-slate-800 dark:text-slate-100 bg-transparent outline-none text-right pr-0.5 select-text cursor-text"
      />
      <div className="flex flex-col -space-y-0.5 shrink-0">
        <button
          type="button"
          tabIndex={-1}
          onClick={stepUp}
          className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none cursor-pointer"
          title={titleIncrement}
        >
          ▲
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={stepDown}
          className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none cursor-pointer"
          title={titleDecrement}
        >
          ▼
        </button>
      </div>
    </div>
  );
};

export interface LayoutTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onExecuteCommand: (cmd: string, val?: string) => void;
  onSetParagraphIndent?: (type: 'left' | 'right', val: number) => void;
  onSetParagraphSpacing?: (type: 'before' | 'after', val: number) => void;
  onRotateElement?: (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => void;
  onAlignElement?: (align: string) => void;
  onWrapTextElement?: (mode: string) => void;
  onPositionElement?: (pos: string) => void;
  onBringForwardElement?: (toFront?: boolean) => void;
  onSendBackwardElement?: (toBack?: boolean) => void;
  onGroupElements?: (ungroup?: boolean) => void;
  onInsertColumnBreak?: (options?: any) => void;
  onPageBreak?: (style?: 'dotted' | 'solid') => void;
  onInsertBlankPage?: () => void;
}

export const LayoutTab: React.FC<LayoutTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onExecuteCommand,
  onSetParagraphIndent,
  onSetParagraphSpacing,
  onRotateElement,
  onAlignElement,
  onWrapTextElement,
  onPositionElement,
  onBringForwardElement,
  onSendBackwardElement,
  onGroupElements,
  onInsertColumnBreak,
  onPageBreak,
  onInsertBlankPage,
}) => {
  const {
    margins,
    orientation,
    pageSize,
    columns,
    columnPreset,
    lineNumbers,
    hyphenation,
    leftIndent,
    rightIndent,
    spacingBefore,
    spacingAfter,
    setMargins,
    setOrientation,
    setPageSize,
    setColumns,
    setLineNumbers,
    setHyphenation,
    setParagraphIndent,
    setParagraphSpacing,
    isSelectionPaneOpen,
    toggleSelectionPane,
    setPageSetupDialogOpen,
    setColumnsDialogOpen,
    setParagraphDialogOpen,
  } = useDocumentStore(
    useShallow((s) => ({
      margins: s.metadata.margins,
      orientation: s.metadata.orientation,
      pageSize: s.metadata.pageSize,
      columns: s.metadata.columns,
      columnPreset: s.metadata.columnPreset,
      lineNumbers: s.metadata.lineNumbers,
      hyphenation: s.metadata.hyphenation,
      leftIndent: s.metadata.leftIndent,
      rightIndent: s.metadata.rightIndent,
      spacingBefore: s.metadata.spacingBefore,
      spacingAfter: s.metadata.spacingAfter,
      setMargins: s.setMargins,
      setOrientation: s.setOrientation,
      setPageSize: s.setPageSize,
      setColumns: s.setColumns,
      setLineNumbers: s.setLineNumbers,
      setHyphenation: s.setHyphenation,
      setParagraphIndent: s.setParagraphIndent,
      setParagraphSpacing: s.setParagraphSpacing,
      isSelectionPaneOpen: s.isSelectionPaneOpen,
      toggleSelectionPane: s.toggleSelectionPane,
      setPageSetupDialogOpen: s.setPageSetupDialogOpen,
      setColumnsDialogOpen: s.setColumnsDialogOpen,
      setParagraphDialogOpen: s.setParagraphDialogOpen,
    }))
  );
  const metadata = React.useMemo(
    () => ({
      margins,
      orientation,
      pageSize,
      columns,
      columnPreset,
      lineNumbers,
      hyphenation,
      leftIndent,
      rightIndent,
      spacingBefore,
      spacingAfter,
    }),
    [
      margins,
      orientation,
      pageSize,
      columns,
      columnPreset,
      lineNumbers,
      hyphenation,
      leftIndent,
      rightIndent,
      spacingBefore,
      spacingAfter,
    ]
  );

  const [columnBreakStyle, setColumnBreakStyle] = useState<'dotted' | 'solid' | 'dashed' | 'clean'>('dotted');
  const [columnBreakSpacing, setColumnBreakSpacing] = useState<'compact' | 'normal' | 'generous'>('normal');
  const [columnBreakLabel, setColumnBreakLabel] = useState<string>('');

  const showMarginsMenu = activeMenu === 'layoutMargins';
  const showOrientationMenu = activeMenu === 'layoutOrientation';
  const showSizeMenu = activeMenu === 'layoutSize';
  const showColumnsMenu = activeMenu === 'layoutColumns';
  const showBreaksMenu = activeMenu === 'layoutBreaks';
  const showColumnBreakMenu = activeMenu === 'columnBreak';
  const showPositionMenu = activeMenu === 'layoutPosition';
  const showWrapTextMenu = activeMenu === 'layoutWrapText';
  const showBringForwardMenu = activeMenu === 'layoutBringForward';
  const showSendBackwardMenu = activeMenu === 'layoutSendBackward';
  const showAlignMenu = activeMenu === 'layoutAlign';
  const showGroupMenu = activeMenu === 'layoutGroup';
  const showRotateMenu = activeMenu === 'layoutRotate';

  return (
            <div className="flex items-center gap-2 h-full">
              {/* GROUP 1: PAGE SETUP (SCREENSHOT 1) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1 h-[68px]">
                  {/* Margins Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutMargins');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showMarginsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Adjust Page Margins"
                    >
                      <MinimalistThemeIcon iconId="layout_margins" fallback={<MarginsRibbonIcon />} />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Margins</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Margins Dropdown */}
                    {showMarginsMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-72 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">
                          Margin Presets
                        </span>

                        {/* Normal Margin */}
                        <button
                          onClick={() => {
                            setMargins({ top: 1, bottom: 1, left: 1, right: 1 });
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.margins.top === 1 && metadata.margins.left === 1 ? 'bg-blue-50 text-[#185ABD]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-7 border border-slate-400 bg-white shadow-xs p-0.5 flex flex-col justify-between">
                              <div className="w-full h-0.5 bg-blue-300" />
                              <div className="w-full h-0.5 bg-blue-300" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Normal</span>
                              <span className="text-[10px] text-slate-500 block">Top: 1" · Bottom: 1" · Left: 1" · Right: 1"</span>
                            </div>
                          </div>
                          {metadata.margins.top === 1 && metadata.margins.left === 1 && (
                            <Check className="w-4 h-4 text-[#185ABD]" />
                          )}
                        </button>

                        {/* Narrow Margin */}
                        <button
                          onClick={() => {
                            setMargins({ top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 });
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.margins.top === 0.5 && metadata.margins.left === 0.5 ? 'bg-blue-50 text-[#185ABD]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-7 border border-slate-400 bg-white shadow-xs p-0.5 flex flex-col justify-between">
                              <div className="w-full h-0.5 bg-blue-400" />
                              <div className="w-full h-0.5 bg-blue-400" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Narrow</span>
                              <span className="text-[10px] text-slate-500 block">Top: 0.5" · Bottom: 0.5" · Left: 0.5" · Right: 0.5"</span>
                            </div>
                          </div>
                          {metadata.margins.top === 0.5 && metadata.margins.left === 0.5 && (
                            <Check className="w-4 h-4 text-[#185ABD]" />
                          )}
                        </button>

                        {/* Moderate Margin */}
                        <button
                          onClick={() => {
                            setMargins({ top: 1, bottom: 1, left: 0.75, right: 0.75 });
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.margins.top === 1 && metadata.margins.left === 0.75 ? 'bg-blue-50 text-[#185ABD]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-7 border border-slate-400 bg-white shadow-xs p-0.5 flex flex-col justify-between">
                              <div className="w-full h-0.5 bg-slate-300" />
                              <div className="w-full h-0.5 bg-slate-300" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Moderate</span>
                              <span className="text-[10px] text-slate-500 block">Top: 1" · Bottom: 1" · Left: 0.75" · Right: 0.75"</span>
                            </div>
                          </div>
                          {metadata.margins.top === 1 && metadata.margins.left === 0.75 && (
                            <Check className="w-4 h-4 text-[#185ABD]" />
                          )}
                        </button>

                        {/* Wide Margin */}
                        <button
                          onClick={() => {
                            setMargins({ top: 1, bottom: 1, left: 1.5, right: 1.5 });
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.margins.top === 1 && metadata.margins.left === 1.5 ? 'bg-blue-50 text-[#185ABD]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-7 border border-slate-400 bg-white shadow-xs p-0.5 flex flex-col justify-between">
                              <div className="w-full h-0.5 bg-slate-300" />
                              <div className="w-full h-0.5 bg-slate-300" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Wide</span>
                              <span className="text-[10px] text-slate-500 block">Top: 1" · Bottom: 1" · Left: 1.5" · Right: 1.5"</span>
                            </div>
                          </div>
                          {metadata.margins.top === 1 && metadata.margins.left === 1.5 && (
                            <Check className="w-4 h-4 text-[#185ABD]" />
                          )}
                        </button>

                        <div className="border-t border-slate-200 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setPageSetupDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 text-[#185ABD] font-semibold rounded text-xs transition"
                          >
                            Custom Margins...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Orientation Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutOrientation');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showOrientationMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Switch Page Orientation"
                    >
                      <MinimalistThemeIcon iconId="layout_orientation" fallback={<OrientationRibbonIcon />} />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Orientation</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Orientation Dropdown */}
                    {showOrientationMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            setOrientation('portrait');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-2 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.orientation === 'portrait' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-4 h-6 border border-slate-500 bg-white rounded-xs shadow-2xs" />
                            <span>Portrait</span>
                          </div>
                          {metadata.orientation === 'portrait' && <Check className="w-4 h-4 text-[#185ABD]" />}
                        </button>

                        <button
                          onClick={() => {
                            setOrientation('landscape');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-2 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.orientation === 'landscape' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-4 border border-slate-500 bg-white rounded-xs shadow-2xs" />
                            <span>Landscape</span>
                          </div>
                          {metadata.orientation === 'landscape' && <Check className="w-4 h-4 text-[#185ABD]" />}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Size Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutSize');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showSizeMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Choose Paper Size"
                    >
                      <MinimalistThemeIcon iconId="layout_size" fallback={<SizeRibbonIcon />} />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Size</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Size Dropdown */}
                    {showSizeMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-60 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">Paper Sizes</span>
                        {[
                          { id: 'letter', name: 'Letter', dims: '8.5" × 11"' },
                          { id: 'legal', name: 'Legal', dims: '8.5" × 14"' },
                          { id: 'executive', name: 'Executive', dims: '7.25" × 10.5"' },
                          { id: 'a4', name: 'A4', dims: '8.27" × 11.69" (210×297 mm)' },
                          { id: 'a5', name: 'A5', dims: '5.83" × 8.27" (148×210 mm)' },
                          { id: 'a3', name: 'A3', dims: '11.69" × 16.54" (297×420 mm)' },
                          { id: 'b5', name: 'B5', dims: '7.17" × 10.12" (182×257 mm)' },
                        ].map((sz) => (
                          <button
                            key={sz.id}
                            onClick={() => {
                              setPageSize(sz.id as any);
                              closeAllMenus();
                            }}
                            className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                              metadata.pageSize === sz.id ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                            }`}
                          >
                            <div>
                              <span className="block text-xs">{sz.name}</span>
                              <span className="text-[10px] text-slate-400 block">{sz.dims}</span>
                            </div>
                            {metadata.pageSize === sz.id && <Check className="w-4 h-4 text-[#185ABD]" />}
                          </button>
                        ))}
                        <div className="border-t border-slate-200 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setPageSetupDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 text-[#185ABD] font-semibold rounded text-xs transition"
                          >
                            More Paper Sizes...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Columns Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutColumns');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showColumnsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Split Document into Columns"
                    >
                      <MinimalistThemeIcon iconId="layout_columns" fallback={<ColumnsRibbonIcon />} />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Columns</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Columns Dropdown */}
                    {showColumnsMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        {[
                          { count: 1, id: 'one', label: 'One', desc: 'Single continuous column' },
                          { count: 2, id: 'two', label: 'Two', desc: 'Two equal columns' },
                          { count: 3, id: 'three', label: 'Three', desc: 'Three equal columns' },
                          { count: 2, id: 'left', label: 'Left', desc: 'Narrow column on left' },
                          { count: 2, id: 'right', label: 'Right', desc: 'Narrow column on right' },
                        ].map((col) => {
                          const isCurrent =
                            (metadata.columns || 1) === col.count &&
                            (metadata.columnPreset ? metadata.columnPreset === col.id : (col.count === 1 && col.id === 'one') || (col.count === 2 && col.id === 'two') || (col.count === 3 && col.id === 'three'));
                          return (
                            <button
                              key={col.id}
                              onClick={() => {
                                setColumns(
                                  col.count,
                                  col.id === 'left' ? '0.35in' : col.id === 'right' ? '0.35in' : '0.5in',
                                  true,
                                  col.id as any
                                );
                                closeAllMenus();
                              }}
                              className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between cursor-pointer ${
                                isCurrent ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-5 border border-slate-400 bg-white p-0.5 flex gap-0.5 justify-between shadow-2xs">
                                  {col.id === 'one' && <div className="w-full bg-slate-300 h-full" />}
                                  {col.id === 'two' && (
                                    <>
                                      <div className="flex-1 bg-slate-300 h-full" />
                                      <div className="flex-1 bg-slate-300 h-full" />
                                    </>
                                  )}
                                  {col.id === 'three' && (
                                    <>
                                      <div className="flex-1 bg-slate-300 h-full" />
                                      <div className="flex-1 bg-slate-300 h-full" />
                                      <div className="flex-1 bg-slate-300 h-full" />
                                    </>
                                  )}
                                  {col.id === 'left' && (
                                    <>
                                      <div className="w-1 bg-slate-300 h-full" />
                                      <div className="flex-1 bg-slate-300 h-full" />
                                    </>
                                  )}
                                  {col.id === 'right' && (
                                    <>
                                      <div className="flex-1 bg-slate-300 h-full" />
                                      <div className="w-1 bg-slate-300 h-full" />
                                    </>
                                  )}
                                </div>
                                <div>
                                  <span className="block text-xs">{col.label}</span>
                                  <span className="text-[10px] text-slate-400 block">{col.desc}</span>
                                </div>
                              </div>
                              {isCurrent && <Check className="w-4 h-4 text-[#185ABD]" />}
                            </button>
                          );
                        })}

                        <div className="border-t border-slate-200 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setColumnsDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 text-[#185ABD] font-semibold rounded text-xs transition cursor-pointer"
                          >
                            More Columns...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Breaks Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutBreaks');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[48px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showBreaksMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Page and Section Breaks"
                    >
                      <MinimalistThemeIcon iconId="layout_breaks" fallback={<BreaksRibbonIcon />} />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Breaks</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showBreaksMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-0.5 block">Page Breaks</span>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPageBreak) onPageBreak('dotted');
                            else onInsertBlankPage?.();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-600" />
                          <div>
                            <span className="block font-medium">Page Break</span>
                            <span className="text-[10px] text-slate-400 block">Mark the point where one page ends and next begins</span>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPageBreak) onPageBreak('solid');
                            else onInsertBlankPage?.();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2 border-t border-slate-100 mt-1 pt-1 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-600" />
                          <div>
                            <span className="block font-medium">Solid Page Break</span>
                            <span className="text-[10px] text-slate-400 block">Insert clean solid page divider</span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

               </div>

                {/* Group Footer Label + Corner Dialog Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Page Setup</span>
                  <button
                    onClick={() => setPageSetupDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                    title="Page Setup Dialog"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 2: PARAGRAPH (SCREENSHOT 2) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-3 h-[68px] px-1">
                  {/* Sub-column 1: Indent */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 block pl-0.5">Indent</span>

                    {/* Left Indent Row */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <MinimalistThemeIcon iconId="layout_indent_left" fallback={<IndentLeftIcon />} />
                      </div>
                      <span className="text-[11px] text-slate-600 dark:text-slate-300 w-9">Left:</span>
                      <ParagraphInputBox
                        value={metadata.leftIndent ?? 0}
                        unit='"'
                        step={0.1}
                        min={0}
                        max={10}
                        decimals={1}
                        onChange={(val) => {
                          setParagraphIndent({ left: val });
                          onSetParagraphIndent?.('left', val);
                        }}
                        titleIncrement="Increase Left Indent by 0.1 inch"
                        titleDecrement="Decrease Left Indent by 0.1 inch"
                      />
                    </div>

                    {/* Right Indent Row */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <MinimalistThemeIcon iconId="layout_indent_right" fallback={<IndentRightIcon />} />
                      </div>
                      <span className="text-[11px] text-slate-600 dark:text-slate-300 w-9">Right:</span>
                      <ParagraphInputBox
                        value={metadata.rightIndent ?? 0}
                        unit='"'
                        step={0.1}
                        min={0}
                        max={10}
                        decimals={1}
                        onChange={(val) => {
                          setParagraphIndent({ right: val });
                          onSetParagraphIndent?.('right', val);
                        }}
                        titleIncrement="Increase Right Indent by 0.1 inch"
                        titleDecrement="Decrease Right Indent by 0.1 inch"
                      />
                    </div>
                  </div>

                  {/* Sub-column 2: Spacing */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 block pl-0.5">Spacing</span>

                    {/* Before Spacing Row */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <MinimalistThemeIcon iconId="layout_spacing_before" fallback={<SpacingBeforeIcon />} />
                      </div>
                      <span className="text-[11px] text-slate-600 dark:text-slate-300 w-11">Before:</span>
                      <ParagraphInputBox
                        value={metadata.spacingBefore ?? 0}
                        unit=" pt"
                        step={6}
                        min={0}
                        max={144}
                        decimals={0}
                        onChange={(val) => {
                          setParagraphSpacing({ before: val });
                          onSetParagraphSpacing?.('before', val);
                        }}
                        titleIncrement="Increase Paragraph Spacing Before by 6 pt"
                        titleDecrement="Decrease Paragraph Spacing Before by 6 pt"
                      />
                    </div>

                    {/* After Spacing Row */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <MinimalistThemeIcon iconId="layout_spacing_after" fallback={<SpacingAfterIcon />} />
                      </div>
                      <span className="text-[11px] text-slate-600 dark:text-slate-300 w-11">After:</span>
                      <ParagraphInputBox
                        value={metadata.spacingAfter !== undefined ? metadata.spacingAfter : 8}
                        unit=" pt"
                        step={6}
                        min={0}
                        max={144}
                        decimals={0}
                        onChange={(val) => {
                          setParagraphSpacing({ after: val });
                          onSetParagraphSpacing?.('after', val);
                        }}
                        titleIncrement="Increase Paragraph Spacing After by 6 pt"
                        titleDecrement="Decrease Paragraph Spacing After by 6 pt"
                      />
                    </div>
                  </div>
                </div>

                {/* Group Footer Label + Corner Dialog Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Paragraph</span>
                  <button
                    onClick={() => setParagraphDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                    title="Paragraph Dialog (Indents & Spacing)"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 3: ARRANGE (MS Word Parity) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1 h-[68px]">
                  {/* 1. Wrapping Ribbon Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutWrapText');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] py-1 px-1.5 rounded hover:bg-slate-100 hover:border-slate-300 dark:hover:bg-slate-700/50 dark:hover:border-slate-600 border transition cursor-pointer group ${
                        showWrapTextMenu ? 'bg-slate-100 dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Wrap Text around Objects"
                    >
                      <div className="h-[26px] flex items-center justify-center shrink-0 mb-1">
                        <MinimalistThemeIcon iconId="layout_wrap_text" fallback={<LayoutWrappingRibbonIcon />} />
                      </div>
                      <div className="flex flex-col items-center justify-center leading-none text-slate-600 dark:text-slate-300 group-hover:text-[#185ABD]">
                        <span className="text-[11px] font-sans">Wrapping</span>
                        <span className="mt-1">
                          <RibbonDropdownChevron />
                        </span>
                      </div>
                    </button>

                    {showWrapTextMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 dark:text-slate-100 text-xs anim-dropdown"
                      >
                        <button
                          onClick={() => {
                            onWrapTextElement?.('inline');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          In Line with Text
                        </button>
                        <button
                          onClick={() => {
                            onWrapTextElement?.('square');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Square
                        </button>
                        <button
                          onClick={() => {
                            onWrapTextElement?.('tight');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Tight
                        </button>
                        <button
                          onClick={() => {
                            onWrapTextElement?.('top_bottom');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Top and Bottom
                        </button>
                        <button
                          onClick={() => {
                            onWrapTextElement?.('behind');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Behind Text
                        </button>
                        <button
                          onClick={() => {
                            onWrapTextElement?.('in_front');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          In Front of Text
                        </button>

                        <div className="border-t border-slate-200 dark:border-slate-700 my-1" />
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-0.5 block">
                          Position Presets
                        </span>
                        <button
                          onClick={() => {
                            onPositionElement?.('top_left');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Top Left
                        </button>
                        <button
                          onClick={() => {
                            onPositionElement?.('center');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Center
                        </button>
                        <button
                          onClick={() => {
                            onPositionElement?.('top_right');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Top Right
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 2. Bring Forward Ribbon Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutBringForward');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[58px] h-[58px] py-1 px-1.5 rounded hover:bg-slate-100 hover:border-slate-300 dark:hover:bg-slate-700/50 dark:hover:border-slate-600 border transition cursor-pointer group ${
                        showBringForwardMenu ? 'bg-slate-100 dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Bring Object Forward"
                    >
                      <div className="h-[26px] flex items-center justify-center shrink-0 mb-1">
                        <MinimalistThemeIcon iconId="layout_bring_forward" fallback={<LayoutBringForwardRibbonIcon />} />
                      </div>
                      <div className="flex flex-col items-center justify-center leading-none text-slate-600 dark:text-slate-300 group-hover:text-[#185ABD]">
                        <span className="text-[11px] font-sans">Bring</span>
                        <span className="text-[11px] font-sans flex items-center justify-center gap-1 mt-0.5">
                          <span>Forward</span>
                          <RibbonDropdownChevron />
                        </span>
                      </div>
                    </button>

                    {showBringForwardMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 dark:text-slate-100 text-xs anim-dropdown"
                      >
                        <button
                          onClick={() => {
                            onBringForwardElement?.(false);
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded flex items-center gap-2"
                        >
                          <span>Bring Forward</span>
                        </button>
                        <button
                          onClick={() => {
                            onBringForwardElement?.(true);
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded flex items-center gap-2"
                        >
                          <span>Bring to Front</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 3. Send Backward Ribbon Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutSendBackward');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[62px] h-[58px] py-1 px-1.5 rounded hover:bg-slate-100 hover:border-slate-300 dark:hover:bg-slate-700/50 dark:hover:border-slate-600 border transition cursor-pointer group ${
                        showSendBackwardMenu ? 'bg-slate-100 dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Send Object Backward"
                    >
                      <div className="h-[26px] flex items-center justify-center shrink-0 mb-1">
                        <MinimalistThemeIcon iconId="layout_send_backward" fallback={<LayoutSendBackwardRibbonIcon />} />
                      </div>
                      <div className="flex flex-col items-center justify-center leading-none text-slate-600 dark:text-slate-300 group-hover:text-[#185ABD]">
                        <span className="text-[11px] font-sans">Send</span>
                        <span className="text-[11px] font-sans flex items-center justify-center gap-1 mt-0.5">
                          <span>Backward</span>
                          <RibbonDropdownChevron />
                        </span>
                      </div>
                    </button>

                    {showSendBackwardMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 dark:text-slate-100 text-xs anim-dropdown"
                      >
                        <button
                          onClick={() => {
                            onSendBackwardElement?.(false);
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded flex items-center gap-2"
                        >
                          <span>Send Backward</span>
                        </button>
                        <button
                          onClick={() => {
                            onSendBackwardElement?.(true);
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded flex items-center gap-2"
                        >
                          <span>Send to Back</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 4. Align Ribbon Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutAlign');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[48px] h-[58px] py-1 px-1.5 rounded hover:bg-slate-100 hover:border-slate-300 dark:hover:bg-slate-700/50 dark:hover:border-slate-600 border transition cursor-pointer group ${
                        showAlignMenu ? 'bg-slate-100 dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Align Objects"
                    >
                      <div className="h-[26px] flex items-center justify-center shrink-0 mb-1">
                        <MinimalistThemeIcon iconId="layout_align" fallback={<LayoutAlignRibbonIcon />} />
                      </div>
                      <div className="flex flex-col items-center justify-center leading-none text-slate-600 dark:text-slate-300 group-hover:text-[#185ABD]">
                        <span className="text-[11px] font-sans">Align</span>
                        <span className="mt-1">
                          <RibbonDropdownChevron />
                        </span>
                      </div>
                    </button>

                    {showAlignMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-48 text-slate-800 dark:text-slate-100 text-xs anim-dropdown"
                      >
                        <button
                          onClick={() => {
                            onAlignElement?.('left');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Align Left
                        </button>
                        <button
                          onClick={() => {
                            onAlignElement?.('center');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Align Center
                        </button>
                        <button
                          onClick={() => {
                            onAlignElement?.('right');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Align Right
                        </button>
                        <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
                        <button
                          onClick={() => {
                            onAlignElement?.('top');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Align Top
                        </button>
                        <button
                          onClick={() => {
                            onAlignElement?.('middle');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Align Middle
                        </button>
                        <button
                          onClick={() => {
                            onAlignElement?.('bottom');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Align Bottom
                        </button>
                        <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
                        <button
                          onClick={() => {
                            onAlignElement?.('distribute_h');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Distribute Horizontally
                        </button>
                        <button
                          onClick={() => {
                            onAlignElement?.('distribute_v');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          Distribute Vertically
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Compact Stack: Group & Rotate */}
                  <div className="flex flex-col justify-center gap-0.5 pl-1 border-l border-slate-200">
                    {/* Group Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('layoutGroup');
                        }}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition hover:bg-slate-200 text-slate-700 ${
                          showGroupMenu ? 'bg-slate-200 font-semibold' : ''
                        }`}
                        title="Group Objects"
                      >
                        <MinimalistThemeIcon iconId="layout_group" fallback={<GroupRibbonIcon />} />
                        <span>Group</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showGroupMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-40 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <button
                            onClick={() => {
                              onGroupElements?.(false);
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Group
                          </button>
                          <button
                            onClick={() => {
                              onGroupElements?.(true);
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Ungroup
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Rotate Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('layoutRotate');
                        }}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition hover:bg-slate-200 text-slate-700 ${
                          showRotateMenu ? 'bg-slate-200 font-semibold' : ''
                        }`}
                        title="Rotate or Flip Selected Element"
                      >
                        <MinimalistThemeIcon iconId="layout_rotate" fallback={<RotateRibbonIcon />} />
                        <span>Rotate</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showRotateMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-48 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <button
                            onClick={() => {
                              onRotateElement?.(90);
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Rotate Right 90°</span>
                          </button>
                          <button
                            onClick={() => {
                              onRotateElement?.(-90);
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Rotate Left 90°</span>
                          </button>
                          <button
                            onClick={() => {
                              onRotateElement?.(0, 'y');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Flip Vertical
                          </button>
                          <button
                            onClick={() => {
                              onRotateElement?.(0, 'x');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Flip Horizontal
                          </button>
                          <div className="border-t border-slate-100 mt-1 pt-1">
                            <button
                              onClick={() => {
                                onRotateElement?.(0, undefined, true);
                                closeAllMenus();
                              }}
                              className="w-full text-left px-2 py-0.5 text-slate-500 hover:bg-slate-100 rounded text-[10.5px]"
                            >
                              Reset Rotation
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Selection Pane Large Button */}
                  <button
                    onClick={() => {
                      closeAllMenus();
                      toggleSelectionPane();
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      isSelectionPaneOpen ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Toggle Selection Pane"
                  >
                    <MinimalistThemeIcon iconId="layout_selection_pane" fallback={<SelectionPaneRibbonIcon />} />
                    <span className="text-[10px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Selection<br />Pane
                    </span>
                  </button>
                </div>

                {/* Group Footer Label */}
                <div className="w-full flex items-center justify-center px-0.5 text-[10px] text-slate-400 font-medium">
                  <span>Arrange</span>
                </div>
              </div>
            </div>
  );
});
LayoutTab.displayName = 'LayoutTab';
