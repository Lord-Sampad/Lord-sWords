import React, { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Indent,
  Outdent,
  Table as TableIcon,
  Image as ImageIcon,
  Link as LinkIcon,
  Search,
  Sparkles,
  FileText,
  Palette,
  Highlighter,
  Quote,
  Scissors,
  Copy,
  Clipboard,
  Minus,
  Hash,
  Trash2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Paintbrush,
  ArrowDownAZ,
  Pilcrow,
  PaintBucket,
  MousePointer,
  RotateCcw,
  Sliders,
  Type,
  Square,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { RibbonTab, PageNumberFormat, PageNumberPosition } from '../../types/document';

interface RibbonProps {
  onExecuteCommand: (command: string, value?: string) => void;
  onInsertTable: (rows: number, cols: number) => void;
  onInsertImage: () => void;
  onInsertLink: () => void;
  onPageBreak: () => void;
  onChangeCase?: (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => void;
  onClearFormatting?: () => void;
  onSortParagraphs?: (ascending?: boolean) => void;
  onApplyStyle?: (styleName: string) => void;
  onSetUnderlineStyle?: (style: string, color?: string) => void;
  onSetParagraphShading?: (color: string) => void;
  onSetParagraphBorder?: (borderType: string) => void;
  onSetTextEffect?: (effectType: string) => void;
  onCopyFormatting?: () => void;
  onSelectCurrentBlock?: () => void;
  // Clipboard & Preview handlers
  onCut?: () => void;
  onCopy?: () => void;
  onPaste?: (mode?: 'source' | 'merge' | 'text') => void;
  onPreviewFont?: (fontFamily: string) => void;
  onPreviewFontSize?: (fontSize: string) => void;
  onPreviewStyle?: (styleName: string) => void;
  onRevertPreview?: () => void;
}

export const OfficeRibbon: React.FC<RibbonProps> = ({
  onExecuteCommand,
  onInsertTable,
  onInsertImage,
  onInsertLink,
  onPageBreak,
  onChangeCase,
  onClearFormatting,
  onSortParagraphs,
  onApplyStyle,
  onSetUnderlineStyle,
  onSetParagraphShading,
  onSetParagraphBorder,
  onSetTextEffect,
  onCopyFormatting,
  onSelectCurrentBlock,
  onCut,
  onCopy,
  onPaste,
  onPreviewFont,
  onPreviewFontSize,
  onPreviewStyle,
  onRevertPreview,
}) => {
  const {
    activeTab,
    setActiveTab,
    setBackstageOpen,
    setCopilotOpen,
    setFindReplaceOpen,
    setStatsOpen,
    metadata,
    setMargins,
    setOrientation,
    setPageSize,
    setZoom,
    isRulerVisible,
    toggleRuler,
    isDarkCanvas,
    toggleDarkCanvas,
    setPageNumberFormat,
    setPageNumberPosition,
    setPageNumberModalOpen,
    // Ribbon collapse state
    isRibbonCollapsed,
    toggleRibbonCollapsed,
    // Formatting marks & format painter
    showFormattingMarks,
    toggleFormattingMarks,
    isFormatPainterActive,
    activeFormatting,
    // Dialog launchers
    setClipboardDialogOpen,
    setFontDialogOpen,
    setParagraphDialogOpen,
    setStylesPaneOpen,
    spellErrorCount,
    setSpellingDialogOpen,
  } = useDocumentStore();

  // Unified single-active-menu tracker so opening one immediately closes any other
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const toggleMenu = (menuName: string) => {
    setActiveMenu((prev) => (prev === menuName ? null : menuName));
  };

  const closeAllMenus = () => {
    setActiveMenu(null);
  };

  // Dropdown states derived from activeMenu
  const showPasteMenu = activeMenu === 'paste';
  const showChangeCaseMenu = activeMenu === 'changeCase';
  const showUnderlineMenu = activeMenu === 'underline';
  const showTextEffectsMenu = activeMenu === 'textEffects';
  const showHighlightMenu = activeMenu === 'highlight';
  const showFontColorMenu = activeMenu === 'fontColor';
  const showFontFamilyMenu = activeMenu === 'fontFamily';
  const showFontSizeMenu = activeMenu === 'fontSize';
  const showBulletsMenu = activeMenu === 'bullets';
  const showNumberingMenu = activeMenu === 'numbering';
  const showMultilevelMenu = activeMenu === 'multilevel';
  const showLineSpacingMenu = activeMenu === 'lineSpacing';
  const showShadingMenu = activeMenu === 'shading';
  const showBordersMenu = activeMenu === 'borders';
  const showFindMenu = activeMenu === 'find';
  const showSelectMenu = activeMenu === 'select';
  const showTablePicker = activeMenu === 'table';
  const showPageNumberPicker = activeMenu === 'pageNumber';

  const [tableGridHover, setTableGridHover] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const [lastFontColor, setLastFontColor] = useState<string>('#C00000');
  const [lastHighlightColor, setLastHighlightColor] = useState<string>('#FFFF00');

  useEffect(() => {
    if (activeFormatting.color && activeFormatting.color !== 'inherit') {
      setLastFontColor(activeFormatting.color);
    }
  }, [activeFormatting.color]);

  useEffect(() => {
    if (activeFormatting.highlight && activeFormatting.highlight !== 'inherit') {
      setLastHighlightColor(activeFormatting.highlight);
    }
  }, [activeFormatting.highlight]);

  // Refs for outside click closing
  const ribbonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ribbonRef.current && !ribbonRef.current.contains(e.target as Node)) {
        closeAllMenus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fontFamilies = [
    'Aptos (Body)',
    'Calibri',
    'Arial',
    'Times New Roman',
    'Georgia',
    'Segoe UI',
    'Garamond',
    'JetBrains Mono',
    'Courier New',
    'Trebuchet MS',
  ];

  const fontSizes = [
    '8', '9', '10', '11', '12', '14', '16', '18', '20', '22', '24', '26', '28', '36', '48', '72',
  ];

  const themeColors = [
    ['#FFFFFF', '#F2F2F2', '#D9D9D9', '#BFBFBF', '#A6A6A6', '#7F7F7F'],
    ['#000000', '#7F7F7F', '#595959', '#3F3F3F', '#262626', '#0C0C0C'],
    ['#E7E6E6', '#F2F2F2', '#D9D9D9', '#BFBFBF', '#A6A6A6', '#333333'],
    ['#44546A', '#D5DCE4', '#ACB9CA', '#8497B0', '#2E3B4E', '#16202C'],
    ['#4472C4', '#D9E1F2', '#B4C6E7', '#8EA9DB', '#2F5597', '#1F3864'],
    ['#ED7D31', '#FCE4D6', '#F8CBAD', '#F4B084', '#C65911', '#833C0C'],
    ['#A5A5A5', '#EDEDED', '#DBDBDB', '#C9C9C9', '#7B7B7B', '#525252'],
    ['#FFC000', '#FFF2CC', '#FFE699', '#FFD966', '#BF8F00', '#7F6000'],
    ['#5B9BD5', '#DDEBF7', '#BDD7EE', '#9CC2E5', '#1F4E79', '#16365C'],
    ['#70AD47', '#E2EFDA', '#C6E0B4', '#A9D08E', '#375623', '#273C19'],
  ];

  const standardColors = [
    '#C00000', '#FF0000', '#FFC000', '#FFFF00', '#92D050', '#00B050', '#00B0F0', '#0070C0', '#002060', '#7030A0',
  ];

  const highlightColors = [
    { label: 'Yellow', color: '#FFFF00' },
    { label: 'Bright Green', color: '#00FF00' },
    { label: 'Cyan', color: '#00FFFF' },
    { label: 'Magenta', color: '#FF00FF' },
    { label: 'Blue', color: '#0000FF' },
    { label: 'Red', color: '#FF0000' },
    { label: 'Dark Blue', color: '#000080' },
    { label: 'Teal', color: '#008080' },
    { label: 'Green', color: '#008000' },
    { label: 'Violet', color: '#800080' },
    { label: 'Dark Red', color: '#800000' },
    { label: 'Dark Yellow', color: '#808000' },
    { label: '50% Gray', color: '#808080' },
    { label: '25% Gray', color: '#C0C0C0' },
    { label: 'Black', color: '#000000' },
  ];

  const tabList: { id: RibbonTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'insert', label: 'Insert' },
    { id: 'layout', label: 'Layout' },
    { id: 'review', label: 'Review' },
    { id: 'view', label: 'View' },
    { id: 'copilot', label: 'Copilot AI' },
  ];

  const handleFontChange = (val: string) => {
    const cleanFont = val.replace(' (Body)', '');
    onExecuteCommand('fontName', cleanFont);
  };

  const quickStyles = [
    { name: 'Normal', sample: 'AaBbCcD', color: '#1E293B', bold: false, italic: false },
    { name: 'No Spacing', sample: 'AaBbCcD', color: '#1E293B', bold: false, italic: false },
    { name: 'Heading 1', sample: 'AaBbCcD', color: '#185ABD', bold: true, italic: false },
    { name: 'Heading 2', sample: 'AaBbCcD', color: '#2B579A', bold: true, italic: false },
    { name: 'Title', sample: 'AaBbCcD', color: '#185ABD', bold: true, italic: false },
    { name: 'Subtitle', sample: 'AaBbCcD', color: '#64748B', bold: false, italic: true },
    { name: 'Quote', sample: '“AaBbCcD”', color: '#334155', bold: false, italic: true },
    { name: 'Emphasis', sample: 'AaBbCcD', color: '#185ABD', bold: false, italic: true },
    { name: 'Strong', sample: 'AaBbCcD', color: '#0F172A', bold: true, italic: false },
  ];

  const [styleIndex, setStyleIndex] = useState(0);

  return (
    <div
      ref={ribbonRef}
      className="relative z-40 bg-[#F3F2F1] border-b border-[#D2D0CE] select-none text-slate-700 shrink-0 shadow-sm no-print"
    >
      {/* 1. Ribbon Tabs Header Row */}
      <div className="flex items-center justify-between px-2 pt-1 border-b border-[#E1DFDD] bg-white">
        <div className="flex items-center space-x-0.5">
          {/* File Button (Backstage View) */}
          <button
            onClick={() => setBackstageOpen(true, 'info')}
            className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#104A9B] text-white font-semibold text-xs rounded-t transition-colors mr-1 flex items-center gap-1.5"
            title="Open File Menu and Document Operations"
          >
            <span>File</span>
          </button>

          {/* Standard Tabs */}
          {tabList.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-[#185ABD] font-semibold bg-[#F3F2F1] rounded-t'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-1">
                  {tab.id === 'copilot' && <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />}
                  {tab.label}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right side of tab header */}
        <div className="flex items-center gap-2 pb-1">
          <button
            onClick={() => setCopilotOpen(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 hover:border-blue-400 text-[#185ABD] px-3 py-1 rounded text-xs font-medium transition shadow-xs"
            title="Open AI Copilot Writing Assistant"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Copilot Assistant</span>
          </button>

          {/* Header Quick Expand/Collapse Button */}
          <button
            onClick={toggleRibbonCollapsed}
            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition"
            title={isRibbonCollapsed ? 'Expand Ribbon (Ctrl+F1)' : 'Collapse Ribbon (Ctrl+F1)'}
          >
            {isRibbonCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. Ribbon Content Toolbar Body - Only visible when expanded */}
      {!isRibbonCollapsed && (
        <div className="h-24 px-2 py-1 flex items-center gap-2 text-xs bg-[#F9FBFD] relative z-40 overflow-visible">
          {/* ================= HOME TAB (EXACT MS WORD REPLICA) ================= */}
          {activeTab === 'home' && (
            <>
              {/* GROUP 1: CLIPBOARD */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1 h-[68px]">
                  {/* Large Paste Split Button */}
                  <div className="relative flex flex-col items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        if (onPaste) onPaste('source');
                        else onExecuteCommand('paste');
                      }}
                      className="flex flex-col items-center justify-center px-2 py-1 hover:bg-slate-200 rounded transition group"
                      title="Paste (Ctrl+V)"
                    >
                      {/* Authentic MS Word Gold Clipboard SVG */}
                      <svg className="w-7 h-7" viewBox="0 0 32 32" fill="none">
                        <rect x="7" y="6" width="18" height="23" rx="2" fill="#E69500" stroke="#C27D00" strokeWidth="1.2" />
                        <rect x="10" y="9" width="15" height="20" rx="1" fill="#FFFFFF" />
                        <line x1="13" y1="14" x2="22" y2="14" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
                        <line x1="13" y1="18" x2="22" y2="18" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
                        <line x1="13" y1="22" x2="19" y2="22" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
                        <path d="M12 4H20V7H12V4Z" fill="#C27D00" rx="1" />
                        <circle cx="16" cy="5.5" r="1.2" fill="#FFFFFF" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('paste');
                      }}
                      className="flex items-center gap-0.5 text-[10px] px-1 hover:bg-slate-200 rounded text-slate-700"
                      title="Paste Options"
                    >
                      <span>Paste</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </button>

                    {/* Paste Options Dropdown */}
                    {showPasteMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 text-xs"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">Paste Options:</span>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPaste) onPaste('source');
                            else onExecuteCommand('paste');
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <Clipboard className="w-3.5 h-3.5 text-[#185ABD]" />
                          <span>Keep Source Formatting (Ctrl+V)</span>
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPaste) onPaste('merge');
                            else onExecuteCommand('paste');
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-600" />
                          <span>Merge Formatting</span>
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPaste) onPaste('text');
                            else onExecuteCommand('paste');
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <Type className="w-3.5 h-3.5 text-slate-600" />
                          <span>Keep Text Only</span>
                        </button>
                        <div className="border-t border-slate-100 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setClipboardDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px]"
                          >
                            Paste Special...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Cut, Copy, Format Painter Stack */}
                  <div className="flex flex-col justify-center gap-0.5">
                    <button
                      onClick={() => {
                        if (onCut) onCut();
                        else onExecuteCommand('cut');
                      }}
                      className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200 rounded text-[11px] text-slate-700"
                      title="Cut (Ctrl+X)"
                    >
                      <Scissors className="w-3.5 h-3.5 text-slate-600" />
                      <span>Cut</span>
                    </button>
                    <button
                      onClick={() => {
                        if (onCopy) onCopy();
                        else onExecuteCommand('copy');
                      }}
                      className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200 rounded text-[11px] text-slate-700"
                      title="Copy (Ctrl+C)"
                    >
                      <Copy className="w-3.5 h-3.5 text-slate-600" />
                      <span>Copy</span>
                    </button>
                    <button
                      onClick={() => {
                        if (onCopyFormatting) onCopyFormatting();
                      }}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] transition ${
                        isFormatPainterActive
                          ? 'bg-blue-100 text-[#185ABD] ring-1 ring-blue-300 font-semibold'
                          : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Format Painter (Ctrl+Shift+C / Ctrl+Shift+V)"
                    >
                      <Paintbrush className="w-3.5 h-3.5 text-amber-600" />
                      <span>Format Painter</span>
                    </button>
                  </div>
                </div>

                {/* Group Footer Label + Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Clipboard</span>
                  <button
                    onClick={() => setClipboardDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700"
                    title="Clipboard Options"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 2: FONT */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex flex-col gap-1 w-full h-[68px] justify-center">
                  {/* Row 1: Font picker, size picker, grow, shrink, change case, clear format */}
                  <div className="flex items-center gap-1">
                    {/* Font Family Custom Dropdown with Live Hover Preview */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('fontFamily');
                        }}
                        className="bg-white border border-[#D2D0CE] hover:border-[#8A8886] rounded-md px-2 py-0.5 text-xs outline-none focus:border-[#185ABD] w-32 cursor-pointer shadow-2xs flex items-center justify-between text-left"
                        title="Font Family"
                      >
                        <span className="truncate">{activeFormatting.fontName || 'Aptos (Body)'}</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0 ml-1" />
                      </button>

                      {showFontFamilyMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-48 text-slate-800 text-xs max-h-64 overflow-y-auto"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">Theme Fonts:</span>
                          {fontFamilies.map((f) => (
                            <button
                              key={f}
                              onMouseEnter={() => onPreviewFont?.(f)}
                              onMouseLeave={() => onRevertPreview?.()}
                              onClick={() => {
                                handleFontChange(f);
                                closeAllMenus();
                              }}
                              style={{ fontFamily: f.replace(' (Body)', '') }}
                              className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-xs flex items-center justify-between transition"
                            >
                              <span>{f}</span>
                              {(activeFormatting.fontName === f || (f.startsWith('Aptos') && !activeFormatting.fontName)) && (
                                <Check className="w-3 h-3 text-[#185ABD]" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Font Size Custom Dropdown with Live Hover Preview */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('fontSize');
                        }}
                        className="bg-white border border-[#D2D0CE] hover:border-[#8A8886] rounded-md px-1.5 py-0.5 text-xs outline-none focus:border-[#185ABD] w-12 cursor-pointer shadow-2xs flex items-center justify-between text-left"
                        title="Font Size"
                      >
                        <span>{activeFormatting.fontSize ? activeFormatting.fontSize.replace('pt', '') : '11'}</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0 ml-0.5" />
                      </button>

                      {showFontSizeMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-24 text-slate-800 text-xs max-h-56 overflow-y-auto"
                        >
                          {fontSizes.map((s) => (
                            <button
                              key={s}
                              onMouseEnter={() => onPreviewFontSize?.(s)}
                              onMouseLeave={() => onRevertPreview?.()}
                              onClick={() => {
                                onExecuteCommand('fontSize', s);
                                closeAllMenus();
                              }}
                              className="w-full text-left px-2 py-1 hover:bg-blue-50 hover:text-[#185ABD] rounded text-xs flex items-center justify-between transition font-mono"
                            >
                              <span>{s}</span>
                              {activeFormatting.fontSize?.replace('pt', '') === s && (
                                <Check className="w-3 h-3 text-[#185ABD]" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Grow Font A^ */}
                    <button
                      onClick={() => onExecuteCommand('increaseFontSize')}
                      className="p-1 hover:bg-slate-200 rounded flex items-center justify-center"
                      title="Increase Font Size (Ctrl+>)"
                    >
                      <span className="font-semibold text-xs text-slate-700">A</span>
                      <ChevronUp className="w-2.5 h-2.5 text-blue-600 -ml-0.5 -mt-1 font-bold" />
                    </button>

                    {/* Shrink Font Av */}
                    <button
                      onClick={() => onExecuteCommand('decreaseFontSize')}
                      className="p-1 hover:bg-slate-200 rounded flex items-center justify-center"
                      title="Decrease Font Size (Ctrl+<)"
                    >
                      <span className="text-[10px] text-slate-700">A</span>
                      <ChevronDown className="w-2.5 h-2.5 text-blue-600 -ml-0.5 mt-0.5 font-bold" />
                    </button>

                    {/* Change Case (Aa ▾) */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('changeCase');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5"
                        title="Change Case"
                      >
                        <span className="text-xs font-semibold text-slate-700">Aa</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showChangeCaseMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-8 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 text-xs"
                        >
                          <button
                            onClick={() => {
                              onChangeCase?.('sentence');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Sentence case.
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('lowercase');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            lowercase
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('uppercase');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            UPPERCASE
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('capitalize');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Capitalize Each Word
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('toggle');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            tOGGLE cASE
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Clear All Formatting (A with purple eraser) */}
                    <button
                      onClick={() => onClearFormatting?.()}
                      className="p-1 hover:bg-slate-200 rounded flex items-center justify-center relative"
                      title="Clear All Formatting"
                    >
                      <span className="font-semibold text-xs text-slate-700">A</span>
                      <span className="text-[9px] -ml-0.5 text-purple-600 font-bold">🧹</span>
                    </button>
                  </div>

                  {/* Row 2: B, I, U ▾, abc, x₂, x², Text Effects ▾, Highlight ▾, Font Color ▾ */}
                  <div className="flex items-center gap-0.5">
                    {/* Bold */}
                    <button
                      onClick={() => onExecuteCommand('bold')}
                      className={`p-1 rounded transition ${
                        activeFormatting.bold ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Bold (Ctrl+B)"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>

                    {/* Italic */}
                    <button
                      onClick={() => onExecuteCommand('italic')}
                      className={`p-1 rounded transition ${
                        activeFormatting.italic ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Italic (Ctrl+I)"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>

                    {/* Underline with ▾ dropdown */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('underline')}
                        className={`p-1 rounded-l transition ${
                          activeFormatting.underline ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                        }`}
                        title="Underline (Ctrl+U)"
                      >
                        <Underline className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('underline');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Underline Styles"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showUnderlineMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-48 text-slate-800 text-xs"
                        >
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('solid');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Single</span>
                            <span className="font-mono text-slate-500 underline">______</span>
                          </button>
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('double');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Double</span>
                            <span className="font-mono text-slate-500 underline decoration-double">======</span>
                          </button>
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('dotted');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Dotted</span>
                            <span className="font-mono text-slate-500 underline decoration-dotted">......</span>
                          </button>
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('dashed');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Dashed</span>
                            <span className="font-mono text-slate-500 underline decoration-dashed">------</span>
                          </button>
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('wavy');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Wavy</span>
                            <span className="font-mono text-slate-500 underline decoration-wavy">~~~~~~</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Strikethrough (abc) */}
                    <button
                      onClick={() => onExecuteCommand('strikeThrough')}
                      className={`p-1 rounded transition ${
                        activeFormatting.strikethrough ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Strikethrough"
                    >
                      <Strikethrough className="w-3.5 h-3.5" />
                    </button>

                    {/* Subscript (x₂) */}
                    <button
                      onClick={() => onExecuteCommand('subscript')}
                      className={`p-1 rounded transition ${
                        activeFormatting.subscript ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Subscript (Ctrl+=)"
                    >
                      <Subscript className="w-3.5 h-3.5" />
                    </button>

                    {/* Superscript (x²) */}
                    <button
                      onClick={() => onExecuteCommand('superscript')}
                      className={`p-1 rounded transition ${
                        activeFormatting.superscript ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Superscript (Ctrl+Shift++)"
                    >
                      <Superscript className="w-3.5 h-3.5" />
                    </button>

                    {/* Text Effects and Typography (A with blue glow + ▾) */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('textEffects');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5"
                        title="Text Effects and Typography"
                      >
                        <span className="font-bold text-xs text-blue-600 drop-shadow-xs">A</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showTextEffectsMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Text Effects:</span>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('shadow');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Shadow
                          </button>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('reflection');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Reflection
                          </button>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('glow');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Glow
                          </button>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('outline');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Outline
                          </button>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 text-rose-600 rounded border-t border-slate-100 mt-1"
                          >
                            Clear Effects
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Text Highlight Color (Pen with dynamic color bar + ▾) */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('hiliteColor', lastHighlightColor)}
                        className="p-1 hover:bg-slate-200 rounded-l flex flex-col items-center"
                        title={`Text Highlight Color (${lastHighlightColor})`}
                      >
                        <Highlighter className="w-3.5 h-3.5 text-slate-700" />
                        <div
                          className="w-3.5 h-1 -mt-0.5 rounded-full border border-black/10"
                          style={{
                            backgroundColor:
                              lastHighlightColor === 'transparent' ? '#CBD5E1' : lastHighlightColor,
                          }}
                        />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('highlight');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Highlight Color Palette"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showHighlightMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-52 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Highlight Colors:</span>
                          <div className="grid grid-cols-5 gap-1.5 mb-2">
                            {highlightColors.map((hc) => (
                              <button
                                key={hc.color}
                                onClick={() => {
                                  setLastHighlightColor(hc.color);
                                  onExecuteCommand('hiliteColor', hc.color);
                                  closeAllMenus();
                                }}
                                style={{ backgroundColor: hc.color }}
                                className="w-6 h-6 rounded border border-slate-300 hover:scale-110 transition shadow-2xs cursor-pointer"
                                title={hc.label}
                              />
                            ))}
                          </div>
                          <button
                            onClick={() => {
                              setLastHighlightColor('transparent');
                              onExecuteCommand('hiliteColor', 'transparent');
                              closeAllMenus();
                            }}
                            className="w-full text-center py-1 hover:bg-slate-100 rounded text-[11px] text-slate-600 border-t border-slate-100 mb-2"
                          >
                            No Color
                          </button>

                          {/* Custom Highlight Color Picker */}
                          <div
                            className="pt-1.5 border-t border-slate-100 flex items-center justify-between"
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                          >
                            <label
                              className="flex items-center gap-1.5 cursor-pointer text-slate-700 hover:text-[#185ABD]"
                              onClick={(e) => e.stopPropagation()}
                              onMouseDown={(e) => e.stopPropagation()}
                            >
                              <input
                                type="color"
                                value={lastHighlightColor.startsWith('#') ? lastHighlightColor : '#FFFF00'}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setLastHighlightColor(val);
                                  onExecuteCommand('hiliteColor', val);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => e.stopPropagation()}
                                className="w-6 h-6 rounded border border-slate-300 cursor-pointer p-0 bg-white shadow-2xs"
                                title="Custom Highlight Color"
                              />
                              <span className="text-[11px] font-medium">Custom Highlight...</span>
                            </label>
                            <button
                              onClick={() => closeAllMenus()}
                              className="px-2 py-0.5 text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Font Color (A with dynamic color bar + ▾) */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('foreColor', lastFontColor)}
                        className="p-1 hover:bg-slate-200 rounded-l flex flex-col items-center"
                        title={`Font Color (${lastFontColor})`}
                      >
                        <span className="font-bold text-xs text-slate-800">A</span>
                        <div
                          className="w-3.5 h-1 -mt-0.5 rounded-full border border-black/10"
                          style={{ backgroundColor: lastFontColor }}
                        />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('fontColor');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Font Color Palette"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showFontColorMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-56 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Theme Colors:</span>
                          <div className="flex gap-1 mb-2">
                            {themeColors.map((column, idx) => (
                              <div key={idx} className="flex flex-col gap-0.5">
                                {column.map((color, cIdx) => (
                                  <button
                                    key={cIdx}
                                    onClick={() => {
                                      setLastFontColor(color);
                                      onExecuteCommand('foreColor', color);
                                      closeAllMenus();
                                    }}
                                    style={{ backgroundColor: color }}
                                    className="w-4 h-4 rounded-xs border border-slate-200 hover:scale-110 transition cursor-pointer"
                                  />
                                ))}
                              </div>
                            ))}
                          </div>

                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Standard Colors:</span>
                          <div className="flex gap-1 mb-2">
                            {standardColors.map((sc) => (
                              <button
                                key={sc}
                                onClick={() => {
                                  setLastFontColor(sc);
                                  onExecuteCommand('foreColor', sc);
                                  closeAllMenus();
                                }}
                                style={{ backgroundColor: sc }}
                                className="w-4 h-4 rounded-xs border border-slate-300 hover:scale-110 transition cursor-pointer"
                              />
                            ))}
                          </div>

                          {/* Clickable Custom Color Wheel without dialog auto-close */}
                          <div
                            className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2"
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                          >
                            <label
                              className="flex items-center gap-2 cursor-pointer text-slate-700 hover:text-[#185ABD] select-none"
                              onClick={(e) => e.stopPropagation()}
                              onMouseDown={(e) => e.stopPropagation()}
                            >
                              <input
                                type="color"
                                value={lastFontColor.startsWith('#') ? lastFontColor : '#C00000'}
                                onChange={(e) => {
                                  const newColor = e.target.value;
                                  setLastFontColor(newColor);
                                  onExecuteCommand('foreColor', newColor);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => e.stopPropagation()}
                                className="w-7 h-7 rounded border border-slate-300 cursor-pointer p-0.5 bg-white shadow-xs"
                                title="Click to open Color Wheel / Custom Picker"
                              />
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-slate-800">Color Wheel</span>
                                <span className="text-[10px] text-slate-400 font-mono">{lastFontColor}</span>
                              </div>
                            </label>
                            <button
                              onClick={() => closeAllMenus()}
                              className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group Footer Label + Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Font</span>
                  <button
                    onClick={() => setFontDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700"
                    title="Font Settings"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 3: PARAGRAPH */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex flex-col gap-1 w-full h-[68px] justify-center">
                  {/* Row 1: Bullets ▾, Numbering ▾, Multilevel ▾, Decrease Indent, Increase Indent, Sort, Pilcrow */}
                  <div className="flex items-center gap-0.5">
                    {/* Bullets with dropdown */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('insertUnorderedList')}
                        className={`p-1 rounded-l transition ${
                          activeFormatting.isBulletList ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                        }`}
                        title="Bullets"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('bullets');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Bullet Library"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showBulletsMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Bullet Library:</span>
                          <div className="grid grid-cols-3 gap-1">
                            {['•', '○', '■', '◆', '➢', '✔'].map((sym) => (
                              <button
                                key={sym}
                                onClick={() => {
                                  onExecuteCommand('insertUnorderedList');
                                  closeAllMenus();
                                }}
                                className="h-8 border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50 rounded flex items-center justify-center text-sm font-semibold"
                              >
                                {sym}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Numbering with dropdown */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('insertOrderedList')}
                        className={`p-1 rounded-l transition ${
                          activeFormatting.isOrderedList ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                        }`}
                        title="Numbering"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('numbering');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Numbering Library"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showNumberingMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-48 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Numbering Library:</span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {['1. 2. 3.', '1) 2) 3)', 'A. B. C.', 'a) b) c)', 'I. II. III.', 'i) ii) iii)'].map((style) => (
                              <button
                                key={style}
                                onClick={() => {
                                  onExecuteCommand('insertOrderedList');
                                  closeAllMenus();
                                }}
                                className="p-1.5 border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50 rounded text-[11px] font-mono text-center"
                              >
                                {style}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Multilevel List with dropdown */}
                    <div className="relative flex items-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('multilevel');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 text-slate-700"
                        title="Multilevel List"
                      >
                        <span className="text-[10px] font-mono leading-none">1<sub className="text-[8px]">a</sub></span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showMultilevelMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-52 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">List Library:</span>
                          <div className="space-y-1">
                            <button
                              onClick={() => {
                                onExecuteCommand('insertOrderedList');
                                closeAllMenus();
                              }}
                              className="w-full text-left p-1.5 hover:bg-slate-100 rounded font-mono text-[11px]"
                            >
                              1) / a) / i)
                            </button>
                            <button
                              onClick={() => {
                                onExecuteCommand('insertOrderedList');
                                closeAllMenus();
                              }}
                              className="w-full text-left p-1.5 hover:bg-slate-100 rounded font-mono text-[11px]"
                            >
                              1. / 1.1 / 1.1.1
                            </button>
                            <button
                              onClick={() => {
                                onExecuteCommand('insertOrderedList');
                                closeAllMenus();
                              }}
                              className="w-full text-left p-1.5 hover:bg-slate-100 rounded font-mono text-[11px]"
                            >
                              Article I / Section 1.01
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Decrease Indent */}
                    <button
                      onClick={() => onExecuteCommand('outdent')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-700"
                      title="Decrease Indent (Ctrl+Shift+M)"
                    >
                      <Outdent className="w-3.5 h-3.5" />
                    </button>

                    {/* Increase Indent */}
                    <button
                      onClick={() => onExecuteCommand('indent')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-700"
                      title="Increase Indent (Ctrl+M)"
                    >
                      <Indent className="w-3.5 h-3.5" />
                    </button>

                    {/* Sort AZ */}
                    <button
                      onClick={() => onSortParagraphs?.(true)}
                      className="p-1 hover:bg-slate-200 rounded text-slate-700"
                      title="Sort Paragraphs (A to Z)"
                    >
                      <ArrowDownAZ className="w-3.5 h-3.5" />
                    </button>

                    {/* Show/Hide Formatting Marks ¶ */}
                    <button
                      onClick={toggleFormattingMarks}
                      className={`p-1 rounded transition ${
                        showFormattingMarks ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Show/Hide Formatting Marks (¶)"
                    >
                      <Pilcrow className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Row 2: Align Left, Center, Align Right, Justify, Line Spacing ▾, Shading ▾, Borders ▾ */}
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => onExecuteCommand('justifyLeft')}
                      className={`p-1 rounded transition ${
                        activeFormatting.align === 'left' ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Align Left (Ctrl+L)"
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onExecuteCommand('justifyCenter')}
                      className={`p-1 rounded transition ${
                        activeFormatting.align === 'center' ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Center (Ctrl+E)"
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onExecuteCommand('justifyRight')}
                      className={`p-1 rounded transition ${
                        activeFormatting.align === 'right' ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Align Right (Ctrl+R)"
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onExecuteCommand('justifyFull')}
                      className={`p-1 rounded transition ${
                        activeFormatting.align === 'justify' ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Justify (Ctrl+J)"
                    >
                      <AlignJustify className="w-3.5 h-3.5" />
                    </button>

                    {/* Line & Paragraph Spacing Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('lineSpacing');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 text-slate-700"
                        title="Line and Paragraph Spacing"
                      >
                        <span className="text-[11px] font-mono leading-none">↕≡</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showLineSpacingMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 text-xs"
                        >
                          {['1.0', '1.15', '1.5', '2.0', '2.5', '3.0'].map((spacing) => (
                            <button
                              key={spacing}
                              onClick={() => {
                                onExecuteCommand('lineSpacing', spacing);
                                closeAllMenus();
                              }}
                              className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded flex items-center justify-between"
                            >
                              <span>{spacing}</span>
                              {activeFormatting.lineSpacing === spacing && <Check className="w-3 h-3 text-[#185ABD]" />}
                            </button>
                          ))}
                          <div className="border-t border-slate-100 my-1 pt-1">
                            <button
                              onClick={() => {
                                closeAllMenus();
                                setParagraphDialogOpen(true);
                              }}
                              className="w-full text-left px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px]"
                            >
                              Line Spacing Options...
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Shading / Bucket Fill Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('shading');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 text-slate-700"
                        title="Shading / Background Fill"
                      >
                        <PaintBucket className="w-3.5 h-3.5" />
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showShadingMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-48 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Theme Colors:</span>
                          <div className="grid grid-cols-6 gap-1 mb-2">
                            {['#F8FAFC', '#F1F5F9', '#E2E8F0', '#DBEAFE', '#FEF3C7', '#DCFCE7'].map((c) => (
                              <button
                                key={c}
                                onClick={() => {
                                  onSetParagraphShading?.(c);
                                  closeAllMenus();
                                }}
                                style={{ backgroundColor: c }}
                                className="w-5 h-5 rounded border border-slate-300 hover:scale-110 transition"
                              />
                            ))}
                          </div>
                          <button
                            onClick={() => {
                              onSetParagraphShading?.('transparent');
                              closeAllMenus();
                            }}
                            className="w-full text-center py-1 text-[11px] text-slate-600 hover:bg-slate-100 rounded border-t border-slate-100"
                          >
                            No Color
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Borders Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('borders');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 text-slate-700"
                        title="Borders"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showBordersMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 text-xs"
                        >
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('bottom');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Bottom Border
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('top');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Top Border
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('left');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Left Border
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('right');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Right Border
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('box');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Outside Borders
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 text-rose-600 hover:bg-rose-50 rounded border-t border-slate-100"
                          >
                            No Border
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group Footer Label + Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Paragraph</span>
                  <button
                    onClick={() => setParagraphDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700"
                    title="Paragraph Settings"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 4: STYLES (Restored MS Word Style Cards + Direct Styles Pane Launcher) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1.5 h-[68px]">
                  {/* Style Cards Strip */}
                  <div className="flex items-center gap-1">
                    {quickStyles.slice(styleIndex, styleIndex + 4).map((st) => {
                      const isActive =
                        activeFormatting.heading === st.name ||
                        (st.name === 'Normal' && (!activeFormatting.heading || activeFormatting.heading === 'Normal'));
                      return (
                        <button
                          key={st.name}
                          onClick={() => {
                            if (onApplyStyle) onApplyStyle(st.name);
                          }}
                          className={`w-[68px] h-[58px] p-1.5 rounded-sm border transition flex flex-col justify-between items-start text-left bg-white shadow-2xs group cursor-pointer ${
                            isActive
                              ? 'border-[#185ABD] bg-blue-50/70 ring-1 ring-[#185ABD]/40'
                              : 'border-slate-200 hover:border-[#185ABD] hover:bg-slate-50'
                          }`}
                          title={`Apply ${st.name} Style`}
                        >
                          <span
                            className="text-xs truncate w-full"
                            style={{
                              color: st.color,
                              fontWeight: st.bold ? 700 : 400,
                              fontStyle: st.italic ? 'italic' : 'normal',
                            }}
                          >
                            {st.sample}
                          </span>
                          <span className="text-[10px] text-slate-600 truncate w-full font-sans group-hover:text-[#185ABD]">
                            {st.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Vertical Quick Navigation Buttons: Up, Down, More */}
                  <div className="flex flex-col h-[58px] justify-between border border-slate-200 rounded-sm bg-white overflow-hidden shadow-2xs">
                    {/* Up button */}
                    <button
                      onClick={() => setStyleIndex((prev) => Math.max(0, prev - 1))}
                      disabled={styleIndex === 0}
                      className="px-1 py-0.5 hover:bg-slate-100 disabled:opacity-25 disabled:hover:bg-white text-slate-600 flex items-center justify-center transition border-b border-slate-100"
                      title="Previous Styles"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>

                    {/* Down button */}
                    <button
                      onClick={() => setStyleIndex((prev) => Math.min(quickStyles.length - 4, prev + 1))}
                      disabled={styleIndex >= quickStyles.length - 4}
                      className="px-1 py-0.5 hover:bg-slate-100 disabled:opacity-25 disabled:hover:bg-white text-slate-600 flex items-center justify-center transition border-b border-slate-100"
                      title="Next Styles"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>

                    {/* More button: directly opens Styles Pane */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setStylesPaneOpen(true);
                      }}
                      className="px-1 py-0.5 hover:bg-blue-50 text-slate-700 hover:text-[#185ABD] flex flex-col items-center justify-center transition"
                      title="More Styles (Open Styles Pane)"
                    >
                      <Minus className="w-2.5 h-1 -mb-1 text-slate-500" />
                      <ChevronDown className="w-3 h-2.5" />
                    </button>
                  </div>
                </div>

                {/* Group Footer Label + Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Styles</span>
                  <button
                    onClick={() => {
                      closeAllMenus();
                      setStylesPaneOpen(true);
                    }}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700"
                    title="Open Styles Pane"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 5: EDITING */}
              <div className="flex flex-col items-center justify-between h-full pr-1 shrink-0 relative">
                <div className="flex flex-col justify-center gap-0.5 h-[68px]">
                  {/* Find ▾ */}
                  <div className="relative">
                    <button
                      onClick={() => setFindReplaceOpen(true)}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-xs text-slate-700 w-full"
                      title="Find (Ctrl+F)"
                    >
                      <Search className="w-3.5 h-3.5 text-slate-600" />
                      <span>Find</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-400 ml-auto" />
                    </button>
                  </div>

                  {/* Replace */}
                  <button
                    onClick={() => setFindReplaceOpen(true)}
                    className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-xs text-slate-700 w-full"
                    title="Replace (Ctrl+H)"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
                    <span>Replace</span>
                  </button>

                  {/* Select ▾ */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('select');
                      }}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-xs text-slate-700 w-full"
                      title="Select"
                    >
                      <MousePointer className="w-3.5 h-3.5 text-slate-600" />
                      <span>Select</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-400 ml-auto" />
                    </button>

                    {showSelectMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-7 right-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-48 text-slate-800 text-xs"
                      >
                        <button
                          onClick={() => {
                            onExecuteCommand('selectAll');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                        >
                          <span>Select All</span>
                          <span className="text-[10px] text-slate-400 font-mono">Ctrl+A</span>
                        </button>
                        <button
                          onClick={() => {
                            onSelectCurrentBlock?.();
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded"
                        >
                          Select Current Paragraph
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Group Footer Label */}
                <div className="w-full text-center text-[10px] text-slate-400 font-medium">
                  <span>Editing</span>
                </div>
              </div>
            </>
          )}

          {/* ================= INSERT TAB ================= */}
          {activeTab === 'insert' && (
            <>
              {/* Pages & Page Numbers */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={onPageBreak}
                    className="flex flex-col items-center p-1.5 hover:bg-slate-200 rounded transition"
                    title="Insert Page Break"
                  >
                    <FileText className="w-5 h-5 text-[#185ABD]" />
                    <span className="text-[10px] mt-0.5">Page Break</span>
                  </button>
                  <button
                    onClick={() => onExecuteCommand('insertHorizontalRule')}
                    className="flex flex-col items-center p-1.5 hover:bg-slate-200 rounded transition"
                    title="Insert Horizontal Line"
                  >
                    <Minus className="w-5 h-5 text-slate-600" />
                    <span className="text-[10px] mt-0.5">Divider</span>
                  </button>

                  {/* Page Number Button & Dropdown */}
                  {/* Page Number Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('pageNumber');
                      }}
                      className={`flex flex-col items-center p-1.5 rounded transition ${
                        showPageNumberPicker
                          ? 'bg-blue-100 text-[#185ABD] ring-1 ring-blue-300'
                          : metadata.pageNumberFormat !== 'none'
                          ? 'bg-blue-50/80 text-[#185ABD] hover:bg-blue-100'
                          : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Insert or remove page numbering (Page X of Y, simple, roman, etc.)"
                    >
                      <Hash className="w-5 h-5 text-[#185ABD]" />
                      <span className="text-[10px] mt-0.5 font-medium whitespace-nowrap">Page Number ▾</span>
                    </button>

                    {showPageNumberPicker && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-12 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2.5 z-50 w-72 text-slate-800 animate-in fade-in duration-100"
                      >
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 mb-1.5">
                          <span className="text-xs font-bold text-[#185ABD] flex items-center gap-1.5">
                            <Hash className="w-3.5 h-3.5" />
                            <span>Page Numbering</span>
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {metadata.pageNumberFormat === 'none' ? 'None' : metadata.pageNumberPosition}
                          </span>
                        </div>

                        <div className="space-y-0.5">
                          <button
                            onClick={() => {
                              setPageNumberFormat('page_x_of_y');
                              setPageNumberPosition('right');
                              closeAllMenus();
                            }}
                            className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center justify-between transition ${
                              metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'right'
                                ? 'bg-blue-50 text-[#185ABD] font-semibold'
                                : 'hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            <div>
                              <span className="block font-medium">Page X of Y (Bottom Right)</span>
                              <span className="text-[10px] text-slate-400 font-mono">Page 1 of 1</span>
                            </div>
                            {metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'right' && (
                              <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                            )}
                          </button>

                          <button
                            onClick={() => {
                              setPageNumberFormat('page_x_of_y');
                              setPageNumberPosition('center');
                              closeAllMenus();
                            }}
                            className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center justify-between transition ${
                              metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'center'
                                ? 'bg-blue-50 text-[#185ABD] font-semibold'
                                : 'hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            <div>
                              <span className="block font-medium">Page X of Y (Bottom Center)</span>
                              <span className="text-[10px] text-slate-400 font-mono">Page 1 of 1</span>
                            </div>
                            {metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'center' && (
                              <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                            )}
                          </button>

                          <button
                            onClick={() => {
                              setPageNumberFormat('page_x');
                              setPageNumberPosition('right');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded text-xs flex items-center justify-between"
                          >
                            <span>Page X (Simple)</span>
                            <span className="text-[10px] text-slate-400 font-mono">Page 1</span>
                          </button>

                          <button
                            onClick={() => {
                              setPageNumberFormat('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-rose-50 text-rose-600 rounded text-xs flex items-center justify-between font-medium border-t border-slate-100 mt-1 transition"
                            title="Remove pagination from document footer"
                          >
                            <div className="flex items-center gap-1.5">
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                              <span>Remove Page Numbers</span>
                            </div>
                            {metadata.pageNumberFormat === 'none' && <Check className="w-3.5 h-3.5 text-rose-600" />}
                          </button>
                        </div>

                        <div className="pt-2 mt-1.5 border-t border-slate-100">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setPageNumberModalOpen(true);
                            }}
                            className="w-full text-center py-1 text-xs font-semibold text-[#185ABD] hover:text-[#104A9B] hover:underline flex items-center justify-center gap-1"
                          >
                            <Sliders className="w-3 h-3" />
                            <span>Format Page Numbers & Footer...</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Pages</span>
              </div>

              {/* Tables Group */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('table');
                    }}
                    className="flex flex-col items-center p-1.5 hover:bg-slate-200 rounded transition"
                    title="Insert Table Grid"
                  >
                    <TableIcon className="w-5 h-5 text-[#185ABD]" />
                    <span className="text-[10px] mt-0.5">Table ▾</span>
                  </button>

                  {showTablePicker && (
                    <div className="absolute top-12 left-0 bg-white border border-slate-300 rounded shadow-lg p-3 z-50 w-52">
                      <span className="text-xs font-semibold text-slate-700 block mb-2">
                        Insert Table ({tableGridHover.c} × {tableGridHover.r})
                      </span>
                      <div className="grid grid-cols-6 gap-1 mb-3">
                        {Array.from({ length: 30 }).map((_, idx) => {
                          const r = Math.floor(idx / 6) + 1;
                          const c = (idx % 6) + 1;
                          const isHovered = r <= tableGridHover.r && c <= tableGridHover.c;
                          return (
                            <div
                              key={idx}
                              onMouseEnter={() => setTableGridHover({ r, c })}
                              onClick={() => {
                                onInsertTable(tableGridHover.r, tableGridHover.c);
                                closeAllMenus();
                              }}
                              className={`w-6 h-6 border rounded-xs cursor-pointer transition-colors ${
                                isHovered ? 'bg-[#185ABD] border-[#104A9B]' : 'bg-slate-50 border-slate-300'
                              }`}
                            />
                          );
                        })}
                      </div>
                      <button
                        onClick={() => {
                          onInsertTable(3, 3);
                          closeAllMenus();
                        }}
                        className="w-full text-center text-xs py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-medium"
                      >
                        Default (3 × 3)
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Tables</span>
              </div>

              {/* Illustrations Group */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <button
                  onClick={onInsertImage}
                  className="flex flex-col items-center p-1.5 hover:bg-slate-200 rounded transition"
                  title="Insert Local Picture"
                >
                  <ImageIcon className="w-5 h-5 text-[#185ABD]" />
                  <span className="text-[10px] mt-0.5">Pictures</span>
                </button>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Illustrations</span>
              </div>

              {/* Links & Quotes */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={onInsertLink}
                    className="flex flex-col items-center p-1.5 hover:bg-slate-200 rounded transition"
                    title="Insert Hyperlink"
                  >
                    <LinkIcon className="w-5 h-5 text-[#185ABD]" />
                    <span className="text-[10px] mt-0.5">Link</span>
                  </button>
                  <button
                    onClick={() => onExecuteCommand('formatBlock', 'blockquote')}
                    className="flex flex-col items-center p-1.5 hover:bg-slate-200 rounded transition"
                    title="Insert Quote Callout"
                  >
                    <Quote className="w-5 h-5 text-slate-600" />
                    <span className="text-[10px] mt-0.5">Quote Box</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Links & Quotes</span>
              </div>
            </>
          )}

          {/* ================= LAYOUT TAB ================= */}
          {activeTab === 'layout' && (
            <>
              {/* Margins */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-slate-700">Margins:</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setMargins({ top: 1, bottom: 1, left: 1, right: 1 })}
                      className={`px-2 py-1 rounded text-xs border ${
                        metadata.margins.left === 1
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Normal (1")
                    </button>
                    <button
                      onClick={() => setMargins({ top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 })}
                      className={`px-2 py-1 rounded text-xs border ${
                        metadata.margins.left === 0.5
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Narrow (0.5")
                    </button>
                    <button
                      onClick={() => setMargins({ top: 1, bottom: 1, left: 1.5, right: 1.5 })}
                      className={`px-2 py-1 rounded text-xs border ${
                        metadata.margins.left === 1.5
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Wide (1.5")
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Page Margins</span>
              </div>

              {/* Orientation */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-slate-700">Orientation:</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setOrientation('portrait')}
                      className={`px-2.5 py-1 rounded text-xs border ${
                        metadata.orientation === 'portrait'
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Portrait
                    </button>
                    <button
                      onClick={() => setOrientation('landscape')}
                      className={`px-2.5 py-1 rounded text-xs border ${
                        metadata.orientation === 'landscape'
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Landscape
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Orientation</span>
              </div>

              {/* Paper Size */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-slate-700">Paper Size:</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPageSize('a4')}
                      className={`px-3 py-1 rounded text-xs border ${
                        metadata.pageSize === 'a4'
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      A4 (210×297mm)
                    </button>
                    <button
                      onClick={() => setPageSize('letter')}
                      className={`px-3 py-1 rounded text-xs border ${
                        metadata.pageSize === 'letter'
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      US Letter
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Page Setup</span>
              </div>
            </>
          )}

          {/* ================= REVIEW TAB ================= */}
          {activeTab === 'review' && (
            <div className="flex items-center gap-2 h-full">
              {/* Proofing Group */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex items-center gap-2 h-[68px]">
                  {/* Spelling & Grammar Editor Button */}
                  <button
                    onClick={() => setSpellingDialogOpen(true)}
                    className="flex flex-col items-center justify-center p-2 hover:bg-slate-200 rounded transition relative group"
                    title="Check Document Spelling & Grammar"
                  >
                    <div className="relative">
                      <CheckCircle2 className={`w-7 h-7 ${spellErrorCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`} />
                      {spellErrorCount > 0 && (
                        <span className="absolute -top-1 -right-2 bg-rose-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-white animate-pulse">
                          {spellErrorCount}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] mt-1 font-medium text-slate-700">Spelling</span>
                  </button>

                  {/* Word Count */}
                  <button
                    onClick={() => setStatsOpen(true)}
                    className="flex flex-col items-center justify-center p-2 hover:bg-slate-200 rounded transition"
                    title="View Word Count and Document Statistics"
                  >
                    <FileText className="w-6 h-6 text-[#185ABD]" />
                    <span className="text-[10px] mt-1 font-medium text-slate-700">Word Count</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Proofing</span>
              </div>
            </div>
          )}

          {/* ================= VIEW TAB ================= */}
          {activeTab === 'view' && (
            <>
              {/* Show / Hide */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={isRulerVisible}
                      onChange={toggleRuler}
                      className="accent-[#185ABD] w-4 h-4 rounded"
                    />
                    <span>Ruler</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={isDarkCanvas}
                      onChange={toggleDarkCanvas}
                      className="accent-[#185ABD] w-4 h-4 rounded"
                    />
                    <span>Dark Canvas</span>
                  </label>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Show</span>
              </div>

              {/* Zoom Presets */}
              <div className="flex flex-col items-center justify-between h-full pr-3 shrink-0">
                <div className="flex items-center gap-1">
                  {[75, 100, 125, 150].map((z) => (
                    <button
                      key={z}
                      onClick={() => setZoom(z)}
                      className={`px-2 py-1 rounded text-xs border ${
                        metadata.zoom === z
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {z}%
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Zoom</span>
              </div>
            </>
          )}

          {/* ================= COPILOT TAB ================= */}
          {activeTab === 'copilot' && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCopilotOpen(true)}
                className="flex items-center gap-2 bg-[#185ABD] text-white px-4 py-2 rounded font-medium text-xs shadow-xs hover:bg-[#104A9B] transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Copilot Studio</span>
              </button>
              <span className="text-xs text-slate-500">
                Draft new chapters, polish tone, summarize text, or generate comparative data tables instantly.
              </span>
            </div>
          )}

          {/* ARROW AT RIGHT DOWN CORNER OF RIBBON TO EXPAND AND COLLAPSE IT */}
          <div className="ml-auto self-end pb-1 pr-1">
            <button
              onClick={toggleRibbonCollapsed}
              className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition flex items-center justify-center bg-white/80 border border-slate-200 shadow-2xs"
              title="Collapse Ribbon (Ctrl+F1)"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* When ribbon is collapsed, show minimal expand arrow bar at bottom right */}
      {isRibbonCollapsed && (
        <div className="absolute right-2 top-1.5 z-50">
          <button
            onClick={toggleRibbonCollapsed}
            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition flex items-center gap-1 bg-white border border-slate-200 shadow-xs text-[11px]"
            title="Expand Ribbon (Ctrl+F1)"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
