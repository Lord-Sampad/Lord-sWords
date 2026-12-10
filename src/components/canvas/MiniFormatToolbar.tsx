import React, { useState, useRef, useEffect } from 'react';
import { usePluginStore } from '../../store/pluginStore';
import { ChevronDown, Check, Strikethrough, AlignLeft, AlignCenter, AlignRight, TableCellsMerge, Pin, SlidersHorizontal, RotateCcw } from 'lucide-react';
import {
  DEFAULT_MINI_TOOLBAR_GROUPS,
  MiniToolbarGroupId,
  useDocumentStore,
} from '../../store/documentStore';
import { CustomColorsSection } from '../shared/CustomColorsSection';

export interface MiniFormatToolbarProps {
  position: { x: number; y: number } | null;
  isVisible: boolean;
  onExecuteCommand: (command: string, value?: string) => void;
  onCopyFormatting: () => void;
  onInsertComment: (commentText?: string) => void;
  onApplyStyle?: (styleName: string) => void;
  onOpenStylesPane?: () => void;
  onMergeCells?: () => void;
}

// ================= WORD 365 MINI TOOLBAR SVG ICONS =================

const MiniGrowFontIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <text x="1" y="14" fontSize="13" fontWeight="600" fill="currentColor" fontFamily="Segoe UI, Calibri, sans-serif">
      A
    </text>
    <path d="M12 6L14.5 2.5L17 6H12Z" fill="#185ABD" />
  </svg>
);

const MiniShrinkFontIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <text x="2" y="14" fontSize="11" fontWeight="600" fill="currentColor" fontFamily="Segoe UI, Calibri, sans-serif">
      A
    </text>
    <path d="M12 9L14.5 12.5L17 9H12Z" fill="#185ABD" />
  </svg>
);

const MiniFormatPainterIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    {/* Ferrule & bristles */}
    <path d="M5.5 8L9.5 4L13.5 8L9.5 12L5.5 8Z" fill="#C49A45" />
    <path d="M5 8.5L3 10.5C2.5 11 2.5 11.8 3 12.3L5.7 15C6.2 15.5 7 15.5 7.5 15L9.5 13L5 8.5Z" fill="#E8C374" />
    {/* Handle */}
    <path d="M12 6.5L14.5 4C15.2 3.3 16.3 3.3 17 4C17.7 4.7 17.7 5.8 17 6.5L14.5 9L12 6.5Z" fill="#8C4A1F" />
  </svg>
);

const MiniHighlightIcon: React.FC<{ color?: string }> = ({ color }) => (
  <svg width="20" height="18" viewBox="0 0 20 18" fill="none" className="shrink-0">
    <text x="1" y="11" fontSize="9" fontWeight="700" fill="#334155" fontFamily="Segoe UI, sans-serif">
      ab
    </text>
    <path d="M10 10L14 3L16 4.5L12 11.5L10 10Z" fill="#475569" />
    <path d="M9.5 11L8.5 12.5L10.5 12L9.5 11Z" fill="#0F172A" />
    <rect x="1" y="13.5" width="16" height="3" rx="0.5" fill={color && color !== 'transparent' ? color : '#FFFF00'} />
  </svg>
);

const MiniFontColorIcon: React.FC<{ color?: string }> = ({ color }) => (
  <svg width="20" height="18" viewBox="0 0 20 18" fill="none" className="shrink-0">
    <text x="4" y="12" fontSize="13" fontWeight="700" fill="currentColor" fontFamily="Segoe UI, sans-serif">
      A
    </text>
    <rect x="2" y="13.5" width="14" height="3" rx="0.5" fill={color && color !== 'inherit' ? color : '#FF0000'} />
  </svg>
);

const MiniBulletListIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <circle cx="3" cy="5" r="1.5" fill="#2563EB" />
    <line x1="7" y1="5" x2="16" y2="5" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="3" cy="9.5" r="1.5" fill="#2563EB" />
    <line x1="7" y1="9.5" x2="16" y2="9.5" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="3" cy="14" r="1.5" fill="#2563EB" />
    <line x1="7" y1="14" x2="16" y2="14" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const MiniNumberListIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <text x="1.5" y="6" fontSize="5.5" fontWeight="700" fill="#2563EB" fontFamily="Segoe UI, sans-serif">
      1
    </text>
    <line x1="7" y1="5" x2="16" y2="5" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
    <text x="1.5" y="10.5" fontSize="5.5" fontWeight="700" fill="#2563EB" fontFamily="Segoe UI, sans-serif">
      2
    </text>
    <line x1="7" y1="9.5" x2="16" y2="9.5" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
    <text x="1.5" y="15" fontSize="5.5" fontWeight="700" fill="#2563EB" fontFamily="Segoe UI, sans-serif">
      3
    </text>
    <line x1="7" y1="14" x2="16" y2="14" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const MiniStylesIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" className="shrink-0">
    <text x="4" y="15" fontSize="16" fontWeight="700" fill="#185ABD" fontFamily="Segoe UI, Georgia, serif">
      A
    </text>
    {/* Blue paintbrush sweep underneath A */}
    <path d="M3 18C6.5 16.5 13 16.5 17 18C14 19.5 7.5 19.5 3 18Z" fill="#3B82F6" />
    {/* Down chevron */}
    <path d="M16 11L18 13.5L20 11H16Z" fill="#64748B" />
  </svg>
);

const MiniNewCommentIcon: React.FC = () => (
  <svg width="24" height="22" viewBox="0 0 24 22" fill="none" className="shrink-0">
    {/* Speech balloon */}
    <path
      d="M3 4h12a1 1 0 011 1v7a1 1 0 01-1 1H6l-3.5 3V5a1 1 0 011-1z"
      stroke="#64748B"
      strokeWidth="1.4"
      fill="#FFFFFF"
      strokeLinejoin="round"
    />
    {/* Green circular badge with white plus */}
    <circle cx="18" cy="5" r="4.5" fill="#FFFFFF" />
    <circle cx="18" cy="5" r="3.5" fill="#16A34A" />
    <line x1="18" y1="3" x2="18" y2="7" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="16" y1="5" x2="20" y2="5" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

// Standard Word Font Families
const FONT_FAMILIES = [
  'Aptos (Body)',
  'Calibri',
  'Arial',
  'Times New Roman',
  'Segoe UI',
  'Georgia',
  'Garamond',
  'Courier New',
  'JetBrains Mono',
  'Trebuchet MS',
  'Verdana',
];

// Standard Word Font Sizes
const FONT_SIZES = ['8', '9', '10', '11', '12', '14', '16', '18', '20', '24', '28', '36', '48', '72'];

// Authentic Office Highlight Colors (15 colors)
const HIGHLIGHT_COLORS = [
  '#FFFF00', '#00FF00', '#00FFFF', '#FF00FF', '#0000FF',
  '#FF0000', '#000080', '#008080', '#008000', '#800080',
  '#800000', '#808000', '#808080', '#C0C0C0', '#000000',
];

// Authentic Office Theme Colors Palette (10 columns x 6 rows)
const THEME_COLORS = [
  ['#FFFFFF', '#F2F2F2', '#D9D9D9', '#BFBFBF', '#A6A6A6', '#7F7F7F'],
  ['#000000', '#7F7F7F', '#595959', '#3F3F3F', '#262626', '#0C0C0C'],
  ['#E7E6E6', '#F2F2F2', '#D9D9D9', '#BFBFBF', '#A6A6A6', '#7F7F7F'],
  ['#44546A', '#D5DCE4', '#ACB9CA', '#8496B0', '#323E4F', '#222A35'],
  ['#4472C4', '#D9E2F3', '#B4C6E7', '#8EAADB', '#2F5496', '#1F3864'],
  ['#ED7D31', '#FBE5D5', '#F7CBAC', '#F4B183', '#C55A11', '#833C0B'],
  ['#A5A5A5', '#EDEDED', '#DBDBDB', '#C9C9C9', '#7B7B7B', '#525252'],
  ['#FFC000', '#FFF2CC', '#FFE599', '#FFD966', '#BF9000', '#7F6000'],
  ['#5B9BD5', '#DDEBF7', '#BDD7EE', '#9BC2E6', '#2E75B5', '#1E4E79'],
  ['#70AD47', '#E2EFDA', '#C5E0B3', '#A8D08D', '#538135', '#375623'],
];

const STANDARD_COLORS = [
  '#C00000', '#FF0000', '#ED7D31', '#FFC000', '#A9D18E',
  '#70AD47', '#5B9BD5', '#4472C4', '#1F4E79', '#7030A0',
];

// Quick Styles definitions for Mini Toolbar popover
const QUICK_STYLES = [
  { name: 'Normal', sample: 'AaBbCc', desc: 'Normal Body', bold: false, italic: false, color: '#1E293B' },
  { name: 'Heading 1', sample: 'AaBbCc', desc: 'Primary Title', bold: true, italic: false, color: '#185ABD' },
  { name: 'Heading 2', sample: 'AaBbCc', desc: 'Section Heading', bold: true, italic: false, color: '#2563EB' },
  { name: 'Heading 3', sample: 'AaBbCc', desc: 'Subheading', bold: true, italic: false, color: '#3B82F6' },
  { name: 'Title', sample: 'AaBbCc', desc: 'Document Title', bold: true, italic: false, color: '#0F172A' },
  { name: 'Subtitle', sample: 'AaBbCc', desc: 'Subtitle Text', bold: false, italic: true, color: '#64748B' },
  { name: 'Quote', sample: 'AaBbCc', desc: 'Blockquote', bold: false, italic: true, color: '#475569' },
  { name: 'Code', sample: 'AaBbCc', desc: 'Monospace Snippet', bold: false, italic: false, color: '#0F766E' },
];

export const MiniFormatToolbar: React.FC<MiniFormatToolbarProps> = React.memo(({
  position,
  isVisible,
  onExecuteCommand,
  onCopyFormatting,
  onInsertComment,
  onApplyStyle,
  onOpenStylesPane,
  onMergeCells,
}) => {
  const {
    activeFormatting,
    isFormatPainterActive,
    setStylesPaneOpen,
    canMergeTableCells,
    recentFonts,
    pinnedFonts,
    addRecentFont,
    togglePinFont,
    miniToolbarEnabledGroups,
    toggleMiniToolbarGroup,
    resetMiniToolbarGroups,
  } = useDocumentStore();

  const [activeMenu, setActiveMenu] = useState<
    'none' | 'fontFamily' | 'fontSize' | 'highlight' | 'fontColor' | 'bullets' | 'numbering' | 'styles' | 'customize'
  >('none');

  const [lastHighlightColor, setLastHighlightColor] = useState<string>('#FFFF00');
  const [lastFontColor, setLastFontColor] = useState<string>('#FF0000');
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  // Sync colors from active formatting
  useEffect(() => {
    if (activeFormatting.highlight && activeFormatting.highlight !== 'inherit' && activeFormatting.highlight !== 'transparent') {
      setLastHighlightColor(activeFormatting.highlight);
    }
  }, [activeFormatting.highlight]);

  useEffect(() => {
    if (activeFormatting.color && activeFormatting.color !== 'inherit') {
      setLastFontColor(activeFormatting.color);
    }
  }, [activeFormatting.color]);

  // Close menus on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setActiveMenu('none');
      }
    };
    if (activeMenu !== 'none') {
      document.addEventListener('mousedown', handleOutsideClick);
      return () => document.removeEventListener('mousedown', handleOutsideClick);
    }
  }, [activeMenu]);

  // Close menus when toolbar is hidden
  useEffect(() => {
    if (!isVisible) {
      setActiveMenu('none');
    }
  }, [isVisible]);

  const banglaRuntime = usePluginStore((s) => s.getBanglaRuntime());
  const allFontFamilies = React.useMemo(() => {
    const banglaFonts = banglaRuntime?.BANGLA_FONTS?.map((f) => f.name) || [];
    return banglaFonts.length > 0 ? [...FONT_FAMILIES, ...banglaFonts] : FONT_FAMILIES;
  }, [banglaRuntime]);

  if (!isVisible || !position) return null;

  const toggleMenu = (menu: 'fontFamily' | 'fontSize' | 'highlight' | 'fontColor' | 'bullets' | 'numbering' | 'styles' | 'customize') => {
    setActiveMenu((prev) => (prev === menu ? 'none' : menu));
  };

  const closeMenu = () => setActiveMenu('none');

  const isGroupEnabled = (id: MiniToolbarGroupId) => miniToolbarEnabledGroups.includes(id);
  const showFontControls = isGroupEnabled('font_controls');
  const showTextFormatting = isGroupEnabled('text_formatting');
  const showAlignment = isGroupEnabled('alignment');
  const showColors = isGroupEnabled('colors');
  const showLists = isGroupEnabled('lists');
  const showStyles = isGroupEnabled('styles');
  const showComments = isGroupEnabled('comments');
  const hasRow2 = showTextFormatting || showAlignment || showColors || showLists;
  const hasLeftSection = showFontControls || hasRow2;

  const currentFont = activeFormatting.fontName || 'Times New Roman';
  const currentSize = activeFormatting.fontSize ? activeFormatting.fontSize.replace('pt', '') : '12';

  const isFontActive = (font: string) => {
    const cur = (activeFormatting.fontName || 'Times New Roman').replace(' (Body)', '').trim().toLowerCase();
    const target = font.replace(' (Body)', '').trim().toLowerCase();
    return cur === target;
  };

  const isFontPinned = (font: string) => {
    const target = font.replace(' (Body)', '').trim().toLowerCase();
    return pinnedFonts.some((p) => p.replace(' (Body)', '').trim().toLowerCase() === target);
  };

  const handleSelectFont = (font: string) => {
    const cleanFont = font.replace(' (Body)', '').trim();
    addRecentFont(cleanFont);
    onExecuteCommand('fontName', cleanFont);
    closeMenu();
  };

  return (
    <div
      ref={toolbarRef}
      data-testid="mini-format-toolbar"
      data-menu-open={activeMenu !== 'none' ? 'true' : 'false'}
      className="fixed z-50 select-none bg-white/95 dark:bg-[#252526]/95 backdrop-blur-md border border-[#C8C8C8] dark:border-slate-700 rounded shadow-[0_4px_18px_rgba(0,0,0,0.18)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.6)] p-1 flex items-center gap-1 opacity-95 hover:opacity-100 transition-opacity duration-150 animate-in fade-in zoom-in-95 font-sans no-print"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      onMouseDown={(e) => {
        // Prevent default on toolbar background to keep document text selected!
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* LEFT SECTION: 2 STACKED ROWS */}
      {hasLeftSection && (
      <div className="flex flex-col gap-0.5 shrink-0">
        {/* ROW 1: Font Family, Font Size, Grow Font, Shrink Font, Format Painter */}
        {showFontControls && (
        <div className="flex items-center gap-1">
          {/* Font Family Dropdown */}
          <div className="relative">
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => toggleMenu('fontFamily')}
              className="h-[22px] px-1.5 py-0.5 bg-white dark:bg-[#1E1E1E] border border-[#BCBCBC] dark:border-slate-600 rounded-[2px] flex items-center justify-between gap-1 w-[108px] text-[11px] text-slate-800 dark:text-slate-100 cursor-pointer hover:border-[#70C0E7] hover:bg-[#F2F8FC] dark:hover:bg-[#2D2D2D] transition-colors"
              title={`Font: ${currentFont}`}
            >
              <span className="truncate text-left font-medium" style={{ fontFamily: currentFont }}>
                {currentFont}
              </span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0" />
            </button>

            {activeMenu === 'fontFamily' && (
              <div
                className="absolute top-6 left-0 z-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl py-1 w-56 max-h-60 overflow-y-auto text-xs text-slate-800 dark:text-slate-100 animate-in fade-in duration-100"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                {/* Pinned Fonts */}
                {pinnedFonts.length > 0 && (
                  <>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      <Pin className="w-2.5 h-2.5 fill-current rotate-45 text-[#185ABD] dark:text-blue-400" />
                      <span>Pinned</span>
                    </div>
                    {pinnedFonts.map((font) => {
                      const active = isFontActive(font);
                      return (
                        <div
                          key={`pinned-${font}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onClick={() => handleSelectFont(font)}
                          className="group/font w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-[#185ABD] dark:hover:text-blue-400 flex items-center justify-between text-xs transition-colors cursor-pointer"
                        >
                          <span className="truncate flex-1" style={{ fontFamily: font.replace(' (Body)', '') }}>
                            {font}
                          </span>
                          <div className="flex items-center gap-1 shrink-0 ml-1.5">
                            {active && (
                              <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400 shrink-0" />
                            )}
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                togglePinFont(font);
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
                    <div className="px-2 py-0.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Recently Used
                    </div>
                    {recentFonts.slice(0, 5).map((font) => {
                      const active = isFontActive(font);
                      const pinned = isFontPinned(font);
                      return (
                        <div
                          key={`recent-${font}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onClick={() => handleSelectFont(font)}
                          className="group/font w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-[#185ABD] dark:hover:text-blue-400 flex items-center justify-between text-xs transition-colors cursor-pointer"
                        >
                          <span className="truncate flex-1" style={{ fontFamily: font.replace(' (Body)', '') }}>
                            {font}
                          </span>
                          <div className="flex items-center gap-1 shrink-0 ml-1.5">
                            {active && (
                              <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400 shrink-0" />
                            )}
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                togglePinFont(font);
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
                <div className="px-2 py-0.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  All Fonts
                </div>
                {allFontFamilies.map((font) => {
                  const active = isFontActive(font);
                  const pinned = isFontPinned(font);
                  return (
                    <div
                      key={`all-${font}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={() => handleSelectFont(font)}
                      className="group/font w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-[#185ABD] dark:hover:text-blue-400 flex items-center justify-between text-xs transition-colors cursor-pointer"
                    >
                      <span className="truncate flex-1" style={{ fontFamily: font.replace(' (Body)', '') }}>
                        {font}
                      </span>
                      <div className="flex items-center gap-1 shrink-0 ml-1.5">
                        {active && (
                          <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400 shrink-0" />
                        )}
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            togglePinFont(font);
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

          {/* Font Size Dropdown */}
          <div className="relative">
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => toggleMenu('fontSize')}
              className="h-[22px] px-1 py-0.5 bg-white dark:bg-[#1E1E1E] border border-[#BCBCBC] dark:border-slate-600 rounded-[2px] flex items-center justify-between gap-0.5 w-[38px] text-[11px] font-mono text-slate-800 dark:text-slate-100 cursor-pointer hover:border-[#70C0E7] hover:bg-[#F2F8FC] dark:hover:bg-[#2D2D2D] transition-colors"
              title={`Font Size: ${currentSize}pt`}
            >
              <span>{currentSize}</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0" />
            </button>

            {activeMenu === 'fontSize' && (
              <div
                className="absolute top-6 left-0 z-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl py-1 w-20 max-h-52 overflow-y-auto text-xs text-slate-800 dark:text-slate-100 animate-in fade-in duration-100"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                {FONT_SIZES.map((sz) => (
                  <button
                    key={sz}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={() => {
                      onExecuteCommand('fontSize', sz);
                      closeMenu();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-[#185ABD] dark:hover:text-blue-400 flex items-center justify-between text-xs font-mono transition-colors cursor-pointer"
                  >
                    <span>{sz}</span>
                    {currentSize === sz && <Check className="w-3 h-3 text-[#185ABD] dark:text-blue-400 shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Grow Font A^ */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('increaseFontSize')}
            className="w-[22px] h-[22px] flex items-center justify-center rounded-[2px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            title="Increase Font Size (Ctrl+>)"
          >
            <MiniGrowFontIcon />
          </button>

          {/* Shrink Font Av */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('decreaseFontSize')}
            className="w-[22px] h-[22px] flex items-center justify-center rounded-[2px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            title="Decrease Font Size (Ctrl+<)"
          >
            <MiniShrinkFontIcon />
          </button>

          {/* Format Painter */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onCopyFormatting()}
            className={`w-[22px] h-[22px] flex items-center justify-center rounded-[2px] transition-colors cursor-pointer ${
              isFormatPainterActive
                ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF]'
                : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7]'
            }`}
            title="Format Painter (Ctrl+Shift+C / Ctrl+Shift+V)"
          >
            <MiniFormatPainterIcon />
          </button>
        </div>
        )}

        {/* ROW 2: Bold, Italic, Underline, Strikethrough | Alignment | Highlight, Font Color | Bullets, Numbering */}
        {hasRow2 && (
        <div className="flex items-center gap-1">
          {showTextFormatting && (
          <>
          {/* Bold */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('bold')}
            className={`w-[22px] h-[22px] flex items-center justify-center rounded-[2px] text-xs font-bold font-serif transition-colors cursor-pointer ${
              activeFormatting.bold
                ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF] text-[#185ABD] dark:text-blue-400'
                : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-800 dark:text-slate-200'
            }`}
            title="Bold (Ctrl+B)"
          >
            B
          </button>

          {/* Italic */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('italic')}
            className={`w-[22px] h-[22px] flex items-center justify-center rounded-[2px] text-xs font-bold italic font-serif transition-colors cursor-pointer ${
              activeFormatting.italic
                ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF] text-[#185ABD] dark:text-blue-400'
                : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-800 dark:text-slate-200'
            }`}
            title="Italic (Ctrl+I)"
          >
            I
          </button>

          {/* Underline */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('underline')}
            className={`w-[22px] h-[22px] flex items-center justify-center rounded-[2px] text-xs font-bold underline font-serif transition-colors cursor-pointer ${
              activeFormatting.underline
                ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF] text-[#185ABD] dark:text-blue-400'
                : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-800 dark:text-slate-200'
            }`}
            title="Underline (Ctrl+U)"
          >
            U
          </button>

          {/* Strikethrough */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('strikeThrough')}
            className={`w-[22px] h-[22px] flex items-center justify-center rounded-[2px] transition-colors cursor-pointer ${
              activeFormatting.strikethrough
                ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF] text-[#185ABD] dark:text-blue-400'
                : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-800 dark:text-slate-200'
            }`}
            title="Strikethrough"
          >
            <Strikethrough className="w-3.5 h-3.5" />
          </button>
          </>
          )}

          {/* Divider */}
          {showTextFormatting && (showAlignment || showColors || showLists) && (
            <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-slate-600 mx-0.5 shrink-0" />
          )}

          {showAlignment && (
          <>
          {/* Align Left */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('justifyLeft')}
            className={`w-[22px] h-[22px] flex items-center justify-center rounded-[2px] transition-colors cursor-pointer ${
              activeFormatting.align === 'left' || (!activeFormatting.align && activeFormatting.align !== 'center' && activeFormatting.align !== 'right' && activeFormatting.align !== 'justify')
                ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF] text-[#185ABD] dark:text-blue-400'
                : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-800 dark:text-slate-200'
            }`}
            title="Align Left (Ctrl+L)"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>

          {/* Align Center */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('justifyCenter')}
            className={`w-[22px] h-[22px] flex items-center justify-center rounded-[2px] transition-colors cursor-pointer ${
              activeFormatting.align === 'center'
                ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF] text-[#185ABD] dark:text-blue-400'
                : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-800 dark:text-slate-200'
            }`}
            title="Center (Ctrl+E)"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>

          {/* Align Right */}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onExecuteCommand('justifyRight')}
            className={`w-[22px] h-[22px] flex items-center justify-center rounded-[2px] transition-colors cursor-pointer ${
              activeFormatting.align === 'right'
                ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF] text-[#185ABD] dark:text-blue-400'
                : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-800 dark:text-slate-200'
            }`}
            title="Align Right (Ctrl+R)"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
          </>
          )}

          {/* Divider */}
          {showAlignment && (showColors || showLists) && (
            <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-slate-600 mx-0.5 shrink-0" />
          )}

          {showColors && (
          <>
          {/* Highlight Color Split Button */}
          <div className="relative flex items-center">
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => onExecuteCommand('hiliteColor', lastHighlightColor)}
              className="h-[22px] px-0.5 flex items-center justify-center rounded-l-[2px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] transition-colors cursor-pointer"
              title={`Highlight Color (${lastHighlightColor})`}
            >
              <MiniHighlightIcon color={lastHighlightColor} />
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => toggleMenu('highlight')}
              className="h-[22px] px-0.5 flex items-center justify-center rounded-r-[2px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] transition-colors cursor-pointer"
              title="Highlight Color Palette"
            >
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </button>

            {activeMenu === 'highlight' && (
              <div
                className="absolute top-6 left-0 z-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 w-44 text-xs animate-in fade-in duration-100"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Highlight Colors
                </div>
                <div className="grid grid-cols-5 gap-1 mb-2">
                  {HIGHLIGHT_COLORS.map((c) => (
                    <button
                      key={c}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={() => {
                        setLastHighlightColor(c);
                        onExecuteCommand('hiliteColor', c);
                        closeMenu();
                      }}
                      style={{ backgroundColor: c }}
                      className="w-5 h-5 rounded-[2px] border border-slate-300 dark:border-slate-600 hover:scale-110 transition-transform cursor-pointer"
                    />
                  ))}
                </div>
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={() => {
                    setLastHighlightColor('transparent');
                    onExecuteCommand('hiliteColor', 'transparent');
                    closeMenu();
                  }}
                  className="w-full text-center py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-[11px] text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-700 cursor-pointer"
                >
                  No Color
                </button>

                <CustomColorsSection
                  currentColor={lastHighlightColor.startsWith('#') ? lastHighlightColor : '#FFFF00'}
                  onSelectColor={(c) => {
                    setLastHighlightColor(c);
                    onExecuteCommand('hiliteColor', c);
                    closeMenu();
                  }}
                  onBeforeOpenEditor={closeMenu}
                  editorTitle="Custom Highlight Color"
                  swatchClassName="w-5 h-5"
                  preserveSelection
                />
              </div>
            )}
          </div>

          {/* Font Color Split Button */}
          <div className="relative flex items-center">
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => onExecuteCommand('foreColor', lastFontColor)}
              className="h-[22px] px-0.5 flex items-center justify-center rounded-l-[2px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
              title={`Font Color (${lastFontColor})`}
            >
              <MiniFontColorIcon color={lastFontColor} />
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => toggleMenu('fontColor')}
              className="h-[22px] px-0.5 flex items-center justify-center rounded-r-[2px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] transition-colors cursor-pointer"
              title="Font Color Palette"
            >
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </button>

            {activeMenu === 'fontColor' && (
              <div
                className="absolute top-6 left-0 z-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 w-52 text-xs animate-in fade-in duration-100"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Theme Colors
                </div>
                <div className="flex gap-1 mb-2">
                  {THEME_COLORS.map((col, cIdx) => (
                    <div key={cIdx} className="flex flex-col gap-0.5">
                      {col.map((color, rIdx) => (
                        <button
                          key={rIdx}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onClick={() => {
                            setLastFontColor(color);
                            onExecuteCommand('foreColor', color);
                            closeMenu();
                          }}
                          style={{ backgroundColor: color }}
                          className="w-4 h-4 rounded-[1px] border border-slate-200 dark:border-slate-700 hover:scale-115 transition-transform cursor-pointer"
                        />
                      ))}
                    </div>
                  ))}
                </div>

                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Standard Colors
                </div>
                <div className="flex gap-1 mb-2">
                  {STANDARD_COLORS.map((color) => (
                    <button
                      key={color}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={() => {
                        setLastFontColor(color);
                        onExecuteCommand('foreColor', color);
                        closeMenu();
                      }}
                      style={{ backgroundColor: color }}
                      className="w-4 h-4 rounded-[1px] border border-slate-200 dark:border-slate-700 hover:scale-115 transition-transform cursor-pointer"
                    />
                  ))}
                </div>

                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={() => {
                    setLastFontColor('#000000');
                    onExecuteCommand('foreColor', '#000000');
                    closeMenu();
                  }}
                  className="w-full text-center py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-[11px] text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-700 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span className="w-3 h-3 bg-black rounded-full" />
                  <span>Automatic (Black)</span>
                </button>

                <CustomColorsSection
                  currentColor={lastFontColor.startsWith('#') ? lastFontColor : '#C00000'}
                  onSelectColor={(c) => {
                    setLastFontColor(c);
                    onExecuteCommand('foreColor', c);
                    closeMenu();
                  }}
                  onBeforeOpenEditor={closeMenu}
                  editorTitle="Custom Font Color"
                  swatchClassName="w-4 h-4"
                  preserveSelection
                />
              </div>
            )}
          </div>
          </>
          )}

          {showColors && showLists && (
            <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-slate-600 mx-0.5 shrink-0" />
          )}

          {showLists && (
          <>
          {/* Bullets List Split Button */}
          <div className="relative flex items-center">
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => onExecuteCommand('insertUnorderedList')}
              className={`h-[22px] px-0.5 flex items-center justify-center rounded-l-[2px] transition-colors cursor-pointer ${
                activeFormatting.isBulletList
                  ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF]'
                  : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7]'
              }`}
              title="Bullet List"
            >
              <MiniBulletListIcon />
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => toggleMenu('bullets')}
              className="h-[22px] px-0.5 flex items-center justify-center rounded-r-[2px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] transition-colors cursor-pointer"
              title="Bullet Styles"
            >
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </button>

            {activeMenu === 'bullets' && (
              <div
                className="absolute top-6 left-0 z-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 w-40 text-xs animate-in fade-in duration-100"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Bullet Library
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {['•', '○', '■', '◆', '➢', '✔'].map((sym) => (
                    <button
                      key={sym}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={() => {
                        onExecuteCommand('insertUnorderedList');
                        closeMenu();
                      }}
                      className="h-8 border border-slate-200 dark:border-slate-700 hover:border-[#185ABD] hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded flex items-center justify-center text-sm font-semibold cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Numbering List Split Button */}
          <div className="relative flex items-center">
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => onExecuteCommand('insertOrderedList')}
              className={`h-[22px] px-0.5 flex items-center justify-center rounded-l-[2px] transition-colors cursor-pointer ${
                activeFormatting.isOrderedList
                  ? 'bg-[#CCE8FF] dark:bg-blue-950 border border-[#99D1FF]'
                  : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7]'
              }`}
              title="Numbered List"
            >
              <MiniNumberListIcon />
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => toggleMenu('numbering')}
              className="h-[22px] px-0.5 flex items-center justify-center rounded-r-[2px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] transition-colors cursor-pointer"
              title="Numbering Styles"
            >
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </button>

            {activeMenu === 'numbering' && (
              <div
                className="absolute top-6 left-0 z-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 w-40 text-xs animate-in fade-in duration-100"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Numbering Formats
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px]">
                  {['1. 2. 3.', '1) 2) 3)', 'a. b. c.', 'A. B. C.', 'i. ii. iii.', 'I. II. III.'].map((fmt) => (
                    <button
                      key={fmt}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={() => {
                        onExecuteCommand('insertOrderedList');
                        closeMenu();
                      }}
                      className="px-2 py-1.5 border border-slate-200 dark:border-slate-700 hover:border-[#185ABD] hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded text-center font-mono cursor-pointer"
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          </>
          )}
        </div>
        )}
      </div>
      )}

      {/* RIGHT SECTION: STYLES BUTTON (Spanning both rows) */}
      {showStyles && (
      <div className="relative">
        <button
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onClick={() => toggleMenu('styles')}
          className="h-[46px] w-[46px] p-0.5 flex flex-col items-center justify-center rounded-[3px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-700 dark:text-slate-200 cursor-pointer transition-colors group"
          title="Styles Gallery"
        >
          <MiniStylesIcon />
          <span className="text-[9.5px] font-sans text-slate-700 dark:text-slate-300 leading-none mt-0.5 group-hover:text-[#185ABD] dark:group-hover:text-blue-400">
            Styles
          </span>
        </button>

        {activeMenu === 'styles' && (
          <div
            className="absolute top-12 right-0 z-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-2 w-56 text-xs animate-in fade-in duration-100"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Quick Styles
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto mb-2 pr-0.5">
              {QUICK_STYLES.map((st) => (
                <button
                  key={st.name}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={() => {
                    if (onApplyStyle) {
                      onApplyStyle(st.name);
                    } else {
                      onExecuteCommand('style', st.name);
                    }
                    closeMenu();
                  }}
                  className="h-12 p-1.5 border border-slate-200 dark:border-slate-700 hover:border-[#185ABD] hover:bg-blue-50/60 dark:hover:bg-blue-950/40 rounded flex flex-col justify-between text-left cursor-pointer transition-colors"
                >
                  <span
                    className="text-xs truncate font-medium"
                    style={{
                      color: st.color,
                      fontWeight: st.bold ? 700 : 400,
                      fontStyle: st.italic ? 'italic' : 'normal',
                    }}
                  >
                    {st.sample}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{st.name}</span>
                </button>
              ))}
            </div>

            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => {
                closeMenu();
                if (onOpenStylesPane) onOpenStylesPane();
                else setStylesPaneOpen(true);
              }}
              className="w-full text-center py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-xs font-semibold text-[#185ABD] dark:text-blue-400 border-t border-slate-100 dark:border-slate-700 cursor-pointer"
            >
              Open Styles Pane...
            </button>
          </div>
        )}
      </div>
      )}

      {/* 1PX VERTICAL DIVIDER */}
      {showComments && (hasLeftSection || showStyles) && (
        <div className="w-[1px] h-[38px] bg-[#D4D4D4] dark:bg-slate-600 mx-0.5 shrink-0" />
      )}

      {/* RIGHT SECTION: NEW COMMENT BUTTON (Spanning both rows) */}
      {showComments && (
      <button
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={() => onInsertComment('')}
        className="h-[46px] w-[50px] p-0.5 flex flex-col items-center justify-center rounded-[3px] hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-transparent hover:border-[#70C0E7] text-slate-700 dark:text-slate-200 cursor-pointer transition-colors group shrink-0"
        title="Add a New Comment (Ctrl+Alt+M)"
      >
        <MiniNewCommentIcon />
        <span className="text-[9.5px] font-sans text-slate-700 dark:text-slate-300 leading-tight text-center mt-0.5 group-hover:text-[#185ABD] dark:group-hover:text-blue-400">
          New<br />Comment
        </span>
      </button>
      )}

      {/* MERGE TABLE CELLS BUTTON (Shown when multi-cells are selected) */}
      {canMergeTableCells && (
        <>
          <div className="w-[1px] h-[38px] bg-[#D4D4D4] dark:bg-slate-600 mx-0.5 shrink-0" />
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => onMergeCells?.()}
            className="h-[46px] px-2 p-0.5 flex flex-col items-center justify-center rounded-[3px] bg-blue-50 dark:bg-blue-950/40 hover:bg-[#E5F1FB] dark:hover:bg-slate-700 border border-blue-300 dark:border-blue-700 text-[#185ABD] dark:text-blue-400 cursor-pointer transition-colors group shrink-0"
            title="Merge selected cells into one cell"
          >
            <TableCellsMerge className="w-4 h-4 text-[#185ABD] dark:text-blue-400" />
            <span className="text-[9.5px] font-sans leading-tight text-center mt-0.5 font-semibold text-[#185ABD] dark:text-blue-400">
              Merge<br />Cells
            </span>
          </button>
        </>
      )}

      {/* CUSTOMIZE FLOATING TOOLBAR BUTTON & POPOVER */}
      <div className="relative flex items-center shrink-0 pl-0.5 border-l border-[#E0E0E0] dark:border-slate-700">
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onClick={() => toggleMenu('customize')}
          className={`h-[46px] w-5 flex items-center justify-center rounded-[3px] transition-colors cursor-pointer ${
            activeMenu === 'customize'
              ? 'bg-[#CCE8FF] dark:bg-blue-950 text-[#185ABD] dark:text-blue-400 border border-[#99D1FF]'
              : 'hover:bg-[#E5F1FB] dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-[#185ABD] border border-transparent hover:border-[#70C0E7]'
          }`}
          title="Customize floating quick access bar"
          aria-label="Customize floating bar"
        >
          <SlidersHorizontal className="w-3 h-3" />
        </button>

        {activeMenu === 'customize' && (
          <div
            className="absolute top-12 right-0 z-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-md shadow-2xl p-2 w-60 text-xs animate-in fade-in duration-100"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-200 dark:border-slate-700">
              <span className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Floating Bar Groups
              </span>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={() => resetMiniToolbarGroups()}
                className="inline-flex items-center gap-1 text-[10px] text-brand-primary hover:underline cursor-pointer"
                title="Restore all groups"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reset</span>
              </button>
            </div>
            <div className="space-y-1">
              {DEFAULT_MINI_TOOLBAR_GROUPS.map((grp) => {
                const enabled = isGroupEnabled(grp.id);
                const isLast = enabled && miniToolbarEnabledGroups.length <= 1;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    disabled={isLast}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={() => toggleMiniToolbarGroup(grp.id)}
                    className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between gap-2 transition ${
                      isLast
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-slate-800 dark:text-slate-100 truncate">
                        {grp.label}
                      </div>
                      <div className="text-[9.5px] text-slate-400 truncate">
                        {grp.description}
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 ${
                        enabled
                          ? 'bg-brand-primary border-brand-primary text-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                      }`}
                    >
                      {enabled && <Check className="w-3 h-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

MiniFormatToolbar.displayName = 'MiniFormatToolbar';
