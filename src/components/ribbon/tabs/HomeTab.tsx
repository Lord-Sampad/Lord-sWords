import React from 'react';
import {
  Bold,
  FileText,
  Type,
  ChevronUp,
  Square,
  Minus,
  RotateCcw,
  Clipboard as ClipboardIcon,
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
  Search,
  Highlighter,
  Scissors,
  Copy,
  ChevronDown,
  ArrowUpRight,
  Paintbrush,
  ArrowDownAZ,
  Pilcrow,
  PaintBucket,
  MousePointer,
  Check,
  Code,
  Pin,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import { GoldClipboardIcon, EncryptLockIcon, ProtectDocIcon } from '../../icons';

export interface HomeTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onExecuteCommand: (cmd: string, val?: string) => void;
  onCut?: () => void;
  onCopy?: () => void;
  onPaste?: (mode?: 'source' | 'merge' | 'text') => void;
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
  onPreviewFont?: (font: string) => void;
  onPreviewFontSize?: (size: string) => void;
  onPreviewStyle?: (style: string) => void;
  onRevertPreview?: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onExecuteCommand,
  onCut,
  onCopy,
  onPaste,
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
  onPreviewFont,
  onPreviewFontSize,
  onPreviewStyle,
  onRevertPreview,
}) => {
  const {
    appTheme,
    isDarkCanvas,
    activeFormatting,
    isFormatPainterActive,
    showFormattingMarks,
    toggleFormattingMarks,
    setClipboardDialogOpen,
    setFontDialogOpen,
    setParagraphDialogOpen,
    setStylesPaneOpen,
    setFindReplaceOpen,
    setPageBorderDialogOpen,
    isDocumentProtected,
    setRestrictEditingDialogOpen,
    isDocumentEncrypted,
    setEncryptDialogOpen,
    recentFonts,
    pinnedFonts,
    addRecentFont,
    togglePinFont,
  } = useDocumentStore(
    useShallow((s) => ({
      appTheme: s.appTheme,
      isDarkCanvas: s.isDarkCanvas,
      activeFormatting: s.activeFormatting,
      isFormatPainterActive: s.isFormatPainterActive,
      showFormattingMarks: s.showFormattingMarks,
      toggleFormattingMarks: s.toggleFormattingMarks,
      setClipboardDialogOpen: s.setClipboardDialogOpen,
      setFontDialogOpen: s.setFontDialogOpen,
      setParagraphDialogOpen: s.setParagraphDialogOpen,
      setStylesPaneOpen: s.setStylesPaneOpen,
      setFindReplaceOpen: s.setFindReplaceOpen,
      setPageBorderDialogOpen: s.setPageBorderDialogOpen,
      isDocumentProtected: s.isDocumentProtected,
      setRestrictEditingDialogOpen: s.setRestrictEditingDialogOpen,
      isDocumentEncrypted: s.isDocumentEncrypted,
      setEncryptDialogOpen: s.setEncryptDialogOpen,
      recentFonts: s.recentFonts,
      pinnedFonts: s.pinnedFonts,
      addRecentFont: s.addRecentFont,
      togglePinFont: s.togglePinFont,
    }))
  );

  const isDarkMode = appTheme === 'dark' || (appTheme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) || isDarkCanvas;

  const [lastFontColor, setLastFontColor] = React.useState<string>('#C00000');
  const [lastHighlightColor, setLastHighlightColor] = React.useState<string>('#FFFF00');

  const isPreviewingStyleRef = React.useRef<boolean>(false);
  const isPreviewingFontRef = React.useRef<boolean>(false);
  const isPreviewingFontSizeRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    if (activeFormatting.color && activeFormatting.color !== 'inherit') {
      setLastFontColor(activeFormatting.color);
    }
  }, [activeFormatting.color]);

  React.useEffect(() => {
    if (activeFormatting.highlight && activeFormatting.highlight !== 'inherit') {
      setLastHighlightColor(activeFormatting.highlight);
    }
  }, [activeFormatting.highlight]);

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

  const [styleIndex, setStyleIndex] = React.useState(0);

  const isFontActive = (f: string) => {
    const current = (activeFormatting.fontName || 'Aptos').replace(' (Body)', '').trim().toLowerCase();
    const target = f.replace(' (Body)', '').trim().toLowerCase();
    return current === target;
  };

  const isFontPinned = (f: string) => {
    const target = f.replace(' (Body)', '').trim().toLowerCase();
    return pinnedFonts.some((p) => p.replace(' (Body)', '').trim().toLowerCase() === target);
  };

  const handleFontChange = (val: string) => {
    const cleanFont = val.replace(' (Body)', '').trim();
    addRecentFont(cleanFont);
    onExecuteCommand('fontName', cleanFont);
  };

  return (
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
                          <ClipboardIcon className="w-3.5 h-3.5 text-[#185ABD]" />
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
                        className="bg-input-bg border border-input-border text-input-text hover:border-surface-border rounded-md px-2 py-0.5 text-xs outline-none focus:border-brand-primary w-32 cursor-pointer shadow-2xs flex items-center justify-between text-left"
                        title="Font Family"
                      >
                        <span className="truncate">{activeFormatting.fontName || 'Aptos (Body)'}</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0 ml-1" />
                      </button>

                      {showFontFamilyMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onMouseLeave={() => {
                            if (isPreviewingFontRef.current) {
                              isPreviewingFontRef.current = false;
                              onRevertPreview?.();
                            }
                          }}
                          className="absolute top-7 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1 z-50 w-56 text-slate-800 dark:text-slate-100 text-xs max-h-72 overflow-y-auto"
                        >
                          {/* Pinned Fonts */}
                          {pinnedFonts.length > 0 && (
                            <>
                              <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                                <Pin className="w-2.5 h-2.5 fill-current rotate-45 text-[#185ABD] dark:text-blue-400" />
                                <span>Pinned</span>
                              </div>
                              {pinnedFonts.map((f) => {
                                const active = isFontActive(f);
                                return (
                                  <div
                                    key={`pinned-${f}`}
                                    onMouseEnter={() => {
                                      isPreviewingFontRef.current = true;
                                      onPreviewFont?.(f);
                                    }}
                                    onClick={() => {
                                      isPreviewingFontRef.current = false;
                                      handleFontChange(f);
                                      closeAllMenus();
                                    }}
                                    className="group/font w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-[#185ABD] dark:hover:text-blue-400 rounded text-xs flex items-center justify-between transition cursor-pointer"
                                  >
                                    <span className="truncate flex-1" style={{ fontFamily: f.replace(' (Body)', '') }}>
                                      {f}
                                    </span>
                                    <div className="flex items-center gap-1 shrink-0 ml-1.5">
                                      {active && (
                                        <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400" />
                                      )}
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          togglePinFont(f);
                                        }}
                                        title="Unpin font"
                                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-[#185ABD] dark:text-blue-400 transition"
                                      >
                                        <Pin className="w-3 h-3 fill-current rotate-45" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                              <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                            </>
                          )}

                          {/* Recently Used Fonts */}
                          {recentFonts.length > 0 && (
                            <>
                              <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                                Recently Used
                              </div>
                              {recentFonts.slice(0, 5).map((f) => {
                                const active = isFontActive(f);
                                const pinned = isFontPinned(f);
                                return (
                                  <div
                                    key={`recent-${f}`}
                                    onMouseEnter={() => {
                                      isPreviewingFontRef.current = true;
                                      onPreviewFont?.(f);
                                    }}
                                    onClick={() => {
                                      isPreviewingFontRef.current = false;
                                      handleFontChange(f);
                                      closeAllMenus();
                                    }}
                                    className="group/font w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-[#185ABD] dark:hover:text-blue-400 rounded text-xs flex items-center justify-between transition cursor-pointer"
                                  >
                                    <span className="truncate flex-1" style={{ fontFamily: f.replace(' (Body)', '') }}>
                                      {f}
                                    </span>
                                    <div className="flex items-center gap-1 shrink-0 ml-1.5">
                                      {active && (
                                        <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400" />
                                      )}
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          togglePinFont(f);
                                        }}
                                        title={pinned ? 'Unpin font' : 'Pin font'}
                                        className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition ${
                                          pinned
                                            ? 'text-[#185ABD] dark:text-blue-400 opacity-100'
                                            : 'text-slate-400 opacity-0 group-hover/font:opacity-100'
                                        }`}
                                      >
                                        <Pin className={`w-3 h-3 ${pinned ? 'fill-current rotate-45' : ''}`} />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                              <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                            </>
                          )}

                          {/* All Fonts */}
                          <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                            All Fonts
                          </div>
                          {fontFamilies.map((f) => {
                            const active = isFontActive(f);
                            const pinned = isFontPinned(f);
                            return (
                              <div
                                key={`all-${f}`}
                                onMouseEnter={() => {
                                  isPreviewingFontRef.current = true;
                                  onPreviewFont?.(f);
                                }}
                                onClick={() => {
                                  isPreviewingFontRef.current = false;
                                  handleFontChange(f);
                                  closeAllMenus();
                                }}
                                className="group/font w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-[#185ABD] dark:hover:text-blue-400 rounded text-xs flex items-center justify-between transition cursor-pointer"
                              >
                                <span className="truncate flex-1" style={{ fontFamily: f.replace(' (Body)', '') }}>
                                  {f}
                                </span>
                                <div className="flex items-center gap-1 shrink-0 ml-1.5">
                                  {active && (
                                    <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400" />
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      togglePinFont(f);
                                    }}
                                    title={pinned ? 'Unpin font' : 'Pin font'}
                                    className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition ${
                                      pinned
                                        ? 'text-[#185ABD] dark:text-blue-400 opacity-100'
                                        : 'text-slate-400 opacity-0 group-hover/font:opacity-100'
                                    }`}
                                  >
                                    <Pin className={`w-3 h-3 ${pinned ? 'fill-current rotate-45' : ''}`} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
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
                        className="bg-input-bg border border-input-border text-input-text hover:border-surface-border rounded-md px-1.5 py-0.5 text-xs outline-none focus:border-brand-primary w-12 cursor-pointer shadow-2xs flex items-center justify-between text-left"
                        title="Font Size"
                      >
                        <span>{activeFormatting.fontSize ? activeFormatting.fontSize.replace('pt', '') : '11'}</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0 ml-0.5" />
                      </button>

                      {showFontSizeMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onMouseLeave={() => {
                            if (isPreviewingFontSizeRef.current) {
                              isPreviewingFontSizeRef.current = false;
                              onRevertPreview?.();
                            }
                          }}
                          className="absolute top-7 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1 z-50 w-24 text-slate-800 dark:text-slate-100 text-xs max-h-56 overflow-y-auto"
                        >
                          {fontSizes.map((s) => (
                            <button
                              key={s}
                              onMouseEnter={() => {
                                isPreviewingFontSizeRef.current = true;
                                onPreviewFontSize?.(s);
                              }}
                              onClick={() => {
                                isPreviewingFontSizeRef.current = false;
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
                          className="absolute top-8 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 dark:text-slate-100 text-xs"
                        >
                          <button
                            onClick={() => {
                              onChangeCase?.('sentence');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                          >
                            Sentence case.
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('lowercase');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                          >
                            lowercase
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('uppercase');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                          >
                            UPPERCASE
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('capitalize');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                          >
                            Capitalize Each Word
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('toggle');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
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
                        className={`p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 cursor-pointer ${
                          activeFormatting.textEffect ? 'bg-blue-100 ring-1 ring-blue-400' : ''
                        }`}
                        title="Text Effects and Typography"
                      >
                        <span className="font-bold text-xs text-blue-600 drop-shadow-xs">A</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showTextEffectsMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">Text Effects & Typography:</span>
                          {[
                            { id: 'shadow', label: 'Shadow', preview: 'A', style: { textShadow: '2px 2px 3px rgba(0,0,0,0.45)', color: '#185ABD' } },
                            { id: 'reflection', label: 'Reflection', preview: 'A', style: { color: '#185ABD' } },
                            { id: 'glow', label: 'Glow', preview: 'A', style: { textShadow: '0 0 8px #3B82F6', color: '#185ABD' } },
                            { id: 'outline', label: 'Outline', preview: 'A', style: { WebkitTextStroke: '1px #185ABD', color: '#FFFFFF' } },
                          ].map((eff) => {
                            const isSelected = activeFormatting.textEffect === eff.id;
                            return (
                              <button
                                key={eff.id}
                                onClick={() => {
                                  onSetTextEffect?.(eff.id);
                                  closeAllMenus();
                                }}
                                className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between cursor-pointer transition ${
                                  isSelected ? 'bg-blue-50 font-semibold text-[#185ABD]' : ''
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <span className="w-5 text-center font-bold text-sm" style={eff.style}>
                                    {eff.preview}
                                  </span>
                                  <span>{eff.label}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                              </button>
                            );
                          })}
                          <button
                            onClick={() => {
                              onSetTextEffect?.('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 text-rose-600 rounded border-t border-slate-100 mt-1 cursor-pointer flex items-center justify-between"
                          >
                            <span>Clear Effects</span>
                            <span className="text-[10px] text-slate-400">None</span>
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

                    {/* Borders Split Button */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => {
                          onSetParagraphBorder?.('box');
                          closeAllMenus();
                        }}
                        className="p-1 hover:bg-slate-200 rounded-l flex items-center justify-center text-slate-700"
                        title="Outside Border (Click to apply border directly)"
                      >
                        <Square className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('borders');
                        }}
                        className="p-1 hover:bg-slate-200 rounded-r flex items-center justify-center text-slate-700 border-l border-slate-300 dark:border-slate-600"
                        title="Border Options"
                      >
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

                    {/* Code Block Toggle Button */}
                    <button
                      onClick={() => onExecuteCommand('codeBlock')}
                      className={`p-1 rounded transition ${
                        activeFormatting.isCodeBlock ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-400' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Monospace Code Block"
                    >
                      <Code className="w-3.5 h-3.5" />
                    </button>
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
                        activeFormatting.style === st.name ||
                        activeFormatting.heading === st.name ||
                        (st.name === 'Normal' &&
                          (!activeFormatting.style || activeFormatting.style === 'Normal') &&
                          (!activeFormatting.heading || activeFormatting.heading === 'Normal'));
                      return (
                        <button
                          key={st.name}
                          onMouseEnter={() => {
                            isPreviewingStyleRef.current = true;
                            onPreviewStyle?.(st.name);
                          }}
                          onMouseLeave={() => {
                            if (isPreviewingStyleRef.current) {
                              isPreviewingStyleRef.current = false;
                              onRevertPreview?.();
                            }
                          }}
                          onClick={() => {
                            isPreviewingStyleRef.current = false;
                            if (onApplyStyle) onApplyStyle(st.name);
                          }}
                          className={`w-[68px] h-[58px] p-1.5 rounded-sm border transition flex flex-col justify-between items-start text-left shadow-2xs group cursor-pointer ${
    isActive
      ? 'border-brand-primary bg-brand-primary/10 ring-1 ring-brand-primary/40'
      : 'border-surface-border hover:border-brand-primary bg-surface-primary hover:bg-surface-hover'
  }`}
                          title={`Apply ${st.name} Style`}
                        >
                          <span
                            className="text-xs truncate w-full"
                            style={{
                              color: ((isDarkMode || isDarkCanvas) && (st.color === '#1E293B' || st.color === '#000000')) ? '#E2E8F0' : st.color,
                              fontWeight: st.bold ? 700 : 400,
                              fontStyle: st.italic ? 'italic' : 'normal',
                            }}
                          >
                            {st.sample}
                          </span>
                          <span className="text-[10px] text-surface-text-muted truncate w-full font-sans group-hover:text-brand-primary">
                            {st.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Vertical Quick Navigation Buttons: Up, Down, More */}
                  <div className="flex flex-col h-[58px] justify-between border border-surface-border rounded-sm bg-surface-primary text-surface-text-muted overflow-hidden shadow-2xs">
                    {/* Up button */}
                    <button
                      onClick={() => setStyleIndex((prev) => Math.max(0, prev - 1))}
                      disabled={styleIndex === 0}
                      className="px-1 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-25 disabled:hover:bg-transparent text-slate-600 dark:text-slate-300 flex items-center justify-center transition border-b border-slate-100 dark:border-slate-700"
                      title="Previous Styles"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>

                    {/* Down button */}
                    <button
                      onClick={() => setStyleIndex((prev) => Math.min(quickStyles.length - 4, prev + 1))}
                      disabled={styleIndex >= quickStyles.length - 4}
                      className="px-1 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-25 disabled:hover:bg-transparent text-slate-600 dark:text-slate-300 flex items-center justify-center transition border-b border-slate-100 dark:border-slate-700"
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
                      className="px-1 py-0.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-300 hover:text-[#185ABD] dark:hover:text-blue-400 flex flex-col items-center justify-center transition"
                      title="More Styles (Open Styles Pane)"
                    >
                      <Minus className="w-2.5 h-1 -mb-1 text-slate-500 dark:text-slate-400" />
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
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-1.5 shrink-0 relative">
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
                    onClick={() => setFindReplaceOpen(true, 'replace')}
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

              {/* GROUP 6: PROTECT (Single-column Encrypt & Protect Document) */}
              <div className="flex flex-col items-center justify-between h-full px-1.5 shrink-0 relative">
                <div className="flex flex-col justify-center gap-1 h-[68px]">
                  <button
                    onClick={() => {
                      closeAllMenus();
                      setEncryptDialogOpen(true);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium transition cursor-pointer w-full whitespace-nowrap ${
                      isDocumentEncrypted
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-300 dark:ring-emerald-700'
                        : 'hover:bg-slate-200/80 dark:hover:bg-slate-700/70 text-slate-700 dark:text-slate-200 hover:text-[#185ABD]'
                    }`}
                    title={isDocumentEncrypted ? 'Document Encrypted — Click to manage or decrypt' : 'Encrypt Document with Password'}
                  >
                    <EncryptLockIcon />
                    <span>{isDocumentEncrypted ? 'Encrypted' : 'Encrypt'}</span>
                  </button>

                  <button
                    onClick={() => {
                      closeAllMenus();
                      setRestrictEditingDialogOpen(true);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium transition cursor-pointer w-full whitespace-nowrap ${
                      isDocumentProtected
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 ring-1 ring-amber-300 dark:ring-amber-700'
                        : 'hover:bg-slate-200/80 dark:hover:bg-slate-700/70 text-slate-700 dark:text-slate-200 hover:text-[#185ABD]'
                    }`}
                    title={isDocumentProtected ? 'Document Protected (Read-Only) — Click to unlock' : 'Protect Document / Restrict Editing'}
                  >
                    <ProtectDocIcon />
                    <span>{isDocumentProtected ? 'Protected' : 'Protect Document'}</span>
                  </button>
                </div>

                {/* Group Footer Label */}
                <div className="w-full text-center text-[10px] text-slate-400 font-medium">
                  <span>Protect</span>
                </div>
              </div>
            </>
  );
});
HomeTab.displayName = 'HomeTab';
