import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Check,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Upload,
  Save,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import {
  ThemesRibbonIcon,
  ColorsRibbonIcon,
  FontsRibbonIcon,
  ParagraphSpacingRibbonIcon,
  EffectsRibbonIcon,
  SetAsDefaultRibbonIcon,
  WatermarkRibbonIcon,
  PageColorRibbonIcon,
  PageBordersRibbonIcon,
} from '../../icons';
import {
  OFFICE_THEMES,
  DOCUMENT_STYLE_SETS,
  COLOR_PALETTES,
  FONT_PAIRINGS,
  PARAGRAPH_SPACING_PRESETS,
  EFFECTS_PRESETS,
  WATERMARK_PRESETS,
  STANDARD_PAGE_COLORS,
  OfficeTheme,
} from '../../../lib/designThemes';

export interface DesignTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onExecuteCommand?: (cmd: string, val?: string) => void;
}

export const DesignTab: React.FC<DesignTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onExecuteCommand,
}) => {
  const {
    metadata,
    setDocumentTheme,
    setStyleSet,
    setColorPalette,
    setFontPairing,
    setDocParagraphSpacing,
    setEffectsTheme,
    setPageColor,
    setWatermark,
    setWatermarkDialogOpen,
    setPageBorder,
  } = useDocumentStore();

  const [styleSetScrollIndex, setStyleSetScrollIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showThemesMenu = activeMenu === 'designThemes';
  const showColorsMenu = activeMenu === 'designColors';
  const showFontsMenu = activeMenu === 'designFonts';
  const showSpacingMenu = activeMenu === 'designSpacing';
  const showEffectsMenu = activeMenu === 'designEffects';
  const showWatermarkMenu = activeMenu === 'designWatermark';
  const showPageColorMenu = activeMenu === 'designPageColor';
  const showPageBordersMenu = activeMenu === 'designPageBorders';
  const showStyleSetsGallery = activeMenu === 'designStyleSetsGallery';

  const currentThemeId = metadata.theme || 'office';
  const currentTheme = OFFICE_THEMES.find((t) => t.id === currentThemeId) || OFFICE_THEMES[0];
  const currentStyleSetId = metadata.styleSet || 'default';
  const currentColorPaletteId = metadata.colorPalette || 'office';
  const currentFontPairingId = metadata.fontPairing || 'office';
  const currentSpacingId = metadata.paragraphSpacing || 'open';
  const currentEffectsId = metadata.effectsTheme || 'office';
  const currentPageColor = metadata.pageColor || '#FFFFFF';

  // Visible style sets in carousel (4 visible at once)
  const VISIBLE_COUNT = 4;
  const visibleStyleSets = DOCUMENT_STYLE_SETS.slice(
    styleSetScrollIndex,
    styleSetScrollIndex + VISIBLE_COUNT
  );

  const handleScrollStylesUp = () => {
    setStyleSetScrollIndex((prev) => Math.max(0, prev - 1));
  };

  const handleScrollStylesDown = () => {
    setStyleSetScrollIndex((prev) =>
      Math.min(DOCUMENT_STYLE_SETS.length - VISIBLE_COUNT, prev + 1)
    );
  };

  const handleSetAsDefault = () => {
    try {
      const defaultSettings = {
        theme: currentThemeId,
        styleSet: currentStyleSetId,
        colorPalette: currentColorPaletteId,
        fontPairing: currentFontPairingId,
        paragraphSpacing: currentSpacingId,
        effectsTheme: currentEffectsId,
        pageColor: currentPageColor,
      };
      localStorage.setItem('lords_words_default_design', JSON.stringify(defaultSettings));
      setToastMessage('Design template saved as default for all new documents');
      setTimeout(() => setToastMessage(null), 3000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex items-center gap-1.5 h-full px-2 select-none text-slate-700 relative overflow-visible">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-1 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-3 py-1.5 rounded shadow-lg z-50 flex items-center gap-1.5 animate-in fade-in duration-200">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          GROUP 1: THEMES (User image 2 with 29 themes grid)
          ========================================================================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0 relative">
        <div className="flex items-center h-[68px] px-0.5">
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('designThemes');
              }}
              className={`flex flex-col items-center justify-center min-w-[56px] h-[64px] px-2 py-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                showThemesMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
              }`}
              title="Themes: Pick a theme to give your document an instant personality and unified styling"
            >
              <ThemesRibbonIcon />
              <div className="flex items-center gap-0.5 text-[11px] font-sans font-medium mt-1 group-hover:text-[#185ABD]">
                <span>Themes</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {/* Themes Dropdown Gallery (29 Authentic Office Themes Grid) */}
            {showThemesMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-1 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-4 z-50 w-[720px] max-h-[520px] overflow-y-auto text-slate-800 text-xs animate-in fade-in duration-100"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-3">
                  <div className="flex items-center gap-2">
                    <ThemesRibbonIcon />
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">Office</h4>
                      <p className="text-[11px] text-slate-500">
                        Choose a cohesive theme with custom fonts, colors, and graphical accents.
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">29 Office Themes</span>
                </div>

                {/* 29 Themes Grid (Matching user image 2) */}
                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-7 gap-3 mb-4">
                  {OFFICE_THEMES.map((th) => {
                    const isSelected = th.id === currentThemeId;
                    return (
                      <button
                        key={th.id}
                        onClick={() => {
                          setDocumentTheme(th.id);
                          closeAllMenus();
                        }}
                        className={`flex flex-col items-center p-1.5 rounded-md border text-center transition cursor-pointer group ${
                          isSelected
                            ? 'border-[#185ABD] bg-blue-50/70 shadow-xs ring-2 ring-[#185ABD]/30'
                            : 'border-slate-200 hover:border-slate-400 hover:bg-slate-50'
                        }`}
                        title={`${th.name}: Headings in ${th.headingFont}, Body in ${th.bodyFont}`}
                      >
                        {/* Miniature Document Card (Matches user screenshot 2) */}
                        <div className="w-[66px] h-[52px] bg-white rounded border border-slate-300 shadow-2xs relative flex flex-col justify-between overflow-hidden p-1 group-hover:shadow-xs transition">
                          {/* Top Decorative Banner / Ribbon */}
                          <div
                            className="absolute top-0 right-0 w-4 h-4"
                            style={{
                              background: `linear-gradient(135deg, transparent 50%, ${th.cardBannerColor || th.primaryColor} 50%)`,
                            }}
                          />

                          {/* Top row: Big "Aa" */}
                          <div className="flex items-baseline gap-0.5 pt-0.5 pl-0.5">
                            <span
                              className="text-base font-bold leading-none"
                              style={{ color: th.primaryColor, fontFamily: th.headingFont }}
                            >
                              A
                            </span>
                            <span
                              className="text-xs font-medium leading-none text-slate-600"
                              style={{ fontFamily: th.bodyFont }}
                            >
                              a
                            </span>
                          </div>

                          {/* Middle: Document text lines */}
                          <div className="space-y-0.5 px-0.5 my-auto">
                            <div className="h-0.5 w-10 bg-slate-300 rounded-full" />
                            <div className="h-0.5 w-8 bg-slate-200 rounded-full" />
                          </div>

                          {/* Bottom: 6-color palette strip */}
                          <div className="flex h-1.5 w-full rounded-2xs overflow-hidden border border-slate-200 mt-auto">
                            {th.colors.map((c, i) => (
                              <div key={i} className="flex-1 h-full" style={{ backgroundColor: c }} />
                            ))}
                          </div>
                        </div>

                        {/* Theme Name */}
                        <span
                          className={`text-[10.5px] mt-1 font-sans truncate w-full ${
                            isSelected ? 'font-semibold text-[#185ABD]' : 'text-slate-700'
                          }`}
                        >
                          {th.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Themes Footer Utilities */}
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                  <button
                    onClick={() => {
                      setDocumentTheme('office');
                      closeAllMenus();
                    }}
                    className="hover:text-[#185ABD] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset to Theme from Template</span>
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = '.json';
                        input.onchange = (e: any) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              try {
                                const custom = JSON.parse(evt.target?.result as string);
                                if (custom.theme) setDocumentTheme(custom.theme);
                              } catch {
                                // ignore
                              }
                            };
                            reader.readAsText(file);
                          }
                        };
                        input.click();
                        closeAllMenus();
                      }}
                      className="hover:text-[#185ABD] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Browse for Themes...</span>
                    </button>

                    <button
                      onClick={() => {
                        const themeData = JSON.stringify(currentTheme, null, 2);
                        const blob = new Blob([themeData], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${currentTheme.name.toLowerCase().replace(/\s+/g, '_')}_theme.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                        closeAllMenus();
                      }}
                      className="hover:text-[#185ABD] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Save className="w-3 h-3" />
                      <span>Save Current Theme...</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Group Footer Label */}
        <div className="w-full text-center pb-0.5 text-[10px] text-slate-400 font-medium">
          Themes
        </div>
      </div>

      {/* =========================================================================
          GROUP 2: DOCUMENT FORMATTING (User image 1: Style Sets, Colors, Fonts, Spacing, Effects)
          ========================================================================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0 relative">
        <div className="flex items-center h-[68px] gap-2 px-1">
          {/* Style Sets Carousel Gallery (Horizontal Thumbnails) */}
          <div className="flex items-center border border-slate-300 rounded bg-white shadow-2xs p-1 relative">
            <div className="flex items-center gap-1.5 overflow-hidden">
              {visibleStyleSets.map((st) => {
                const isSelected = st.id === currentStyleSetId;
                return (
                  <button
                    key={st.id}
                    onClick={() => setStyleSet(st.id)}
                    className={`h-[56px] w-[86px] rounded p-1 flex flex-col justify-between text-left border transition cursor-pointer select-none group relative overflow-hidden ${
                      isSelected
                        ? 'border-[#185ABD] bg-blue-50/50 ring-2 ring-[#185ABD]/40 shadow-xs'
                        : 'border-slate-200 hover:border-slate-400 bg-white hover:bg-slate-50/80'
                    }`}
                    title={`${st.name}: ${st.description}`}
                  >
                    {/* Style Set Thumbnail Preview */}
                    <div className="w-full flex-1 flex flex-col justify-start">
                      {st.hasTitleBanner ? (
                        <div
                          className="w-full text-[8.5px] px-1 py-0.5 rounded-2xs text-center font-bold mb-0.5 truncate"
                          style={{
                            backgroundColor: st.titleBannerBg || currentTheme.primaryColor,
                            color: st.titleColorType === 'white' ? '#FFFFFF' : '#1E293B',
                            fontFamily: st.titleFont,
                          }}
                        >
                          Title
                        </div>
                      ) : (
                        <div
                          className={`text-[9px] leading-tight font-sans truncate ${st.titleWeight} ${
                            st.isCentered ? 'text-center' : ''
                          }`}
                          style={{
                            color: st.titleColorType === 'primary' ? currentTheme.primaryColor : '#1E293B',
                            fontFamily: st.titleFont,
                            textTransform: st.titleCase === 'uppercase' ? 'uppercase' : 'none',
                          }}
                        >
                          Title
                        </div>
                      )}

                      {/* Heading 1 Preview */}
                      <div
                        className={`text-[7px] leading-none truncate mt-0.5 font-medium flex items-center gap-0.5 ${
                          st.isCentered ? 'justify-center' : ''
                        }`}
                        style={{
                          color: st.heading1ColorType === 'primary' ? currentTheme.primaryColor : '#475569',
                          fontFamily: st.heading1Font,
                        }}
                      >
                        {st.hasHeadingLeftBar && (
                          <span
                            className="w-0.5 h-2 rounded-full inline-block"
                            style={{ backgroundColor: currentTheme.primaryColor }}
                          />
                        )}
                        <span className={st.isItalicHeading ? 'italic' : ''}>Heading 1</span>
                      </div>

                      {st.hasHeadingUnderline && (
                        <div
                          className="w-full h-px my-0.5"
                          style={{ backgroundColor: currentTheme.primaryColor }}
                        />
                      )}

                      {/* Mock body text */}
                      <div className="space-y-0.5 mt-auto pt-0.5 opacity-60">
                        <div className="h-0.5 w-full bg-slate-300 rounded-full" />
                        <div className="h-0.5 w-3/4 bg-slate-200 rounded-full" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 3-Button Carousel Controls on Right (Up, Down, More dropdown) */}
            <div className="flex flex-col border-l border-slate-200 pl-0.5 ml-1 h-[56px] justify-between">
              <button
                disabled={styleSetScrollIndex <= 0}
                onClick={handleScrollStylesUp}
                className="w-4 h-4 flex items-center justify-center hover:bg-slate-100 rounded text-slate-500 disabled:opacity-30 cursor-pointer"
                title="Scroll styles up"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
              <button
                disabled={styleSetScrollIndex >= DOCUMENT_STYLE_SETS.length - VISIBLE_COUNT}
                onClick={handleScrollStylesDown}
                className="w-4 h-4 flex items-center justify-center hover:bg-slate-100 rounded text-slate-500 disabled:opacity-30 cursor-pointer"
                title="Scroll styles down"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('designStyleSetsGallery');
                }}
                className={`w-4 h-4 flex items-center justify-center hover:bg-slate-100 rounded text-slate-500 cursor-pointer ${
                  showStyleSetsGallery ? 'bg-slate-200 text-[#185ABD]' : ''
                }`}
                title="More: Expand full Style Sets gallery"
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                  <line x1="1" y1="1.5" x2="9" y2="1.5" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M2 4.5L5 7.5L8 4.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </button>
            </div>

            {/* Expanded Full Style Sets Popover */}
            {showStyleSetsGallery && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-1 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-[540px] max-h-[440px] overflow-y-auto text-slate-800 text-xs animate-in fade-in duration-100"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2.5">
                  <span className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                    Document Formatting Style Sets
                  </span>
                  <span className="text-[10px] text-slate-400">15 Preset Styles</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {DOCUMENT_STYLE_SETS.map((st) => {
                    const isSelected = st.id === currentStyleSetId;
                    return (
                      <button
                        key={st.id}
                        onClick={() => {
                          setStyleSet(st.id);
                          closeAllMenus();
                        }}
                        className={`p-2 rounded border text-left transition cursor-pointer flex flex-col justify-between h-[80px] ${
                          isSelected
                            ? 'border-[#185ABD] bg-blue-50/70 ring-2 ring-[#185ABD]/30'
                            : 'border-slate-200 hover:border-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-800 truncate">{st.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                          </div>
                          <span className="text-[9.5px] text-slate-500 block line-clamp-2 leading-tight mt-0.5">
                            {st.description}
                          </span>
                        </div>
                        <div className="w-full flex items-center justify-between text-[9px] text-slate-400 pt-1 border-t border-slate-100 font-mono">
                          <span>{st.titleWeight.replace('font-', '')}</span>
                          <span>{st.titleCase}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Formatting Tools: Colors & Fonts */}
          <div className="flex items-center gap-1">
            {/* Colors Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('designColors');
                }}
                className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                  showColorsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                }`}
                title="Colors: Change the color palette for your theme"
              >
                <ColorsRibbonIcon />
                <div className="flex items-center gap-0.5 text-[11px] font-sans mt-0.5 group-hover:text-[#185ABD]">
                  <span>Colors</span>
                  <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                </div>
              </button>

              {showColorsMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-full mt-1 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2.5 z-50 w-[240px] max-h-[380px] overflow-y-auto text-slate-800 text-xs animate-in fade-in duration-100"
                >
                  <div className="pb-1.5 border-b border-slate-200 mb-1.5 px-1 font-semibold text-slate-700 text-[11px]">
                    Color Palettes
                  </div>
                  <div className="space-y-1">
                    {COLOR_PALETTES.map((pal) => {
                      const isSelected = pal.id === currentColorPaletteId;
                      return (
                        <button
                          key={pal.id}
                          onClick={() => {
                            setColorPalette(pal.id);
                            closeAllMenus();
                          }}
                          className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-left transition cursor-pointer ${
                            isSelected ? 'bg-blue-50 text-[#185ABD] font-semibold' : 'hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-xs truncate mr-2">{pal.name}</span>
                          <div className="flex items-center h-3 w-16 rounded-2xs overflow-hidden border border-slate-300 shrink-0">
                            {pal.colors.map((c, i) => (
                              <div key={i} className="flex-1 h-full" style={{ backgroundColor: c }} />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Fonts Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('designFonts');
                }}
                className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                  showFontsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                }`}
                title="Fonts: Customize heading and body font pairings"
              >
                <FontsRibbonIcon />
                <div className="flex items-center gap-0.5 text-[11px] font-sans mt-0.5 group-hover:text-[#185ABD]">
                  <span>Fonts</span>
                  <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                </div>
              </button>

              {showFontsMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-full mt-1 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2.5 z-50 w-[260px] max-h-[380px] overflow-y-auto text-slate-800 text-xs animate-in fade-in duration-100"
                >
                  <div className="pb-1.5 border-b border-slate-200 mb-1.5 px-1 font-semibold text-slate-700 text-[11px]">
                    Font Pairings
                  </div>
                  <div className="space-y-1">
                    {FONT_PAIRINGS.map((fp) => {
                      const isSelected = fp.id === currentFontPairingId;
                      return (
                        <button
                          key={fp.id}
                          onClick={() => {
                            setFontPairing(fp.id);
                            closeAllMenus();
                          }}
                          className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-left transition cursor-pointer ${
                            isSelected ? 'bg-blue-50 text-[#185ABD]' : 'hover:bg-slate-100'
                          }`}
                        >
                          <div>
                            <span className="font-semibold text-xs block text-slate-800">{fp.name}</span>
                            <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                              <span style={{ fontFamily: fp.headingFont }}>{fp.headingFont}</span>
                              <span>/</span>
                              <span style={{ fontFamily: fp.bodyFont }}>{fp.bodyFont}</span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Vertical Stack: Paragraph Spacing, Effects, Set as Default */}
          <div className="flex flex-col justify-center h-[60px] gap-0.5 pl-1 border-l border-slate-200">
            {/* Paragraph Spacing */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('designSpacing');
                }}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] hover:bg-slate-100 transition cursor-pointer text-slate-700 ${
                  showSpacingMenu ? 'bg-slate-100 text-[#185ABD] font-medium' : ''
                }`}
                title="Paragraph Spacing: Change line and paragraph spacing for the whole document"
              >
                <ParagraphSpacingRibbonIcon />
                <span>Paragraph Spacing</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </button>

              {showSpacingMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-full mt-1 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2 z-50 w-[250px] text-slate-800 text-xs animate-in fade-in duration-100"
                >
                  <div className="pb-1 border-b border-slate-200 mb-1 px-1 font-semibold text-slate-600 text-[11px]">
                    Built-In Spacing
                  </div>
                  <div className="space-y-0.5">
                    {PARAGRAPH_SPACING_PRESETS.map((sp) => {
                      const isSelected = sp.id === currentSpacingId;
                      return (
                        <button
                          key={sp.id}
                          onClick={() => {
                            setDocParagraphSpacing(sp.id);
                            closeAllMenus();
                          }}
                          className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-left transition cursor-pointer ${
                            isSelected ? 'bg-blue-50 text-[#185ABD] font-semibold' : 'hover:bg-slate-100'
                          }`}
                        >
                          <div>
                            <span className="text-xs block text-slate-800">{sp.name}</span>
                            <span className="text-[10px] text-slate-400 block">{sp.description}</span>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Effects */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('designEffects');
                }}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] hover:bg-slate-100 transition cursor-pointer text-slate-700 ${
                  showEffectsMenu ? 'bg-slate-100 text-[#185ABD] font-medium' : ''
                }`}
                title="Effects: Change the visual effects for shapes and graphics"
              >
                <EffectsRibbonIcon />
                <span>Effects</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </button>

              {showEffectsMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-full mt-1 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2 z-50 w-[200px] max-h-[300px] overflow-y-auto text-slate-800 text-xs animate-in fade-in duration-100"
                >
                  <div className="pb-1 border-b border-slate-200 mb-1 px-1 font-semibold text-slate-600 text-[11px]">
                    Effects Style
                  </div>
                  <div className="space-y-0.5">
                    {EFFECTS_PRESETS.map((eff) => {
                      const isSelected = eff.id === currentEffectsId;
                      return (
                        <button
                          key={eff.id}
                          onClick={() => {
                            setEffectsTheme(eff.id);
                            closeAllMenus();
                          }}
                          className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-left transition cursor-pointer ${
                            isSelected ? 'bg-blue-50 text-[#185ABD] font-semibold' : 'hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-xs text-slate-800">{eff.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Set as Default */}
            <button
              onClick={handleSetAsDefault}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] hover:bg-slate-100 transition cursor-pointer text-slate-700 hover:text-emerald-700"
              title="Set as Default: Use these current settings for all new documents"
            >
              <SetAsDefaultRibbonIcon />
              <span className="font-medium text-[11px]">Set as Default</span>
            </button>
          </div>
        </div>

        {/* Group Footer Label */}
        <div className="w-full text-center pb-0.5 text-[10px] text-slate-400 font-medium">
          Document Formatting
        </div>
      </div>

      {/* =========================================================================
          GROUP 3: PAGE BACKGROUND (Watermark, Page Color, Page Borders)
          ========================================================================= */}
      <div className="flex flex-col items-center justify-between h-full pr-1 shrink-0 relative">
        <div className="flex items-center h-[68px] gap-1 px-1">
          {/* Watermark Button & Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('designWatermark');
              }}
              className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                showWatermarkMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
              }`}
              title="Watermark: Insert ghosted text behind the document content"
            >
              <WatermarkRibbonIcon />
              <div className="flex items-center gap-0.5 text-[11px] font-sans mt-0.5 group-hover:text-[#185ABD]">
                <span>Watermark</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {showWatermarkMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-1 right-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-[300px] text-slate-800 text-xs animate-in fade-in duration-100"
              >
                <div className="font-semibold text-slate-700 text-xs mb-2">Watermark Presets</div>

                {/* Presets Grid */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {WATERMARK_PRESETS.slice(0, 6).map((wm) => (
                    <button
                      key={wm.id}
                      onClick={() => {
                        setWatermark({
                          enabled: true,
                          type: 'text',
                          text: wm.text,
                          layout: wm.layout,
                          font: 'Calibri',
                          fontSize: 72,
                          color: '#CBD5E1',
                          opacity: 0.15,
                        });
                        closeAllMenus();
                      }}
                      className="border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50/40 rounded p-2 text-center transition cursor-pointer flex flex-col items-center justify-center h-16 bg-slate-50/60"
                      title={wm.label}
                    >
                      <span
                        className="text-[11px] font-bold text-slate-400 select-none"
                        style={{
                          transform: wm.layout === 'diagonal' ? 'rotate(-25deg)' : 'none',
                        }}
                      >
                        {wm.text}
                      </span>
                      <span className="text-[9px] text-slate-500 mt-auto">{wm.label}</span>
                    </button>
                  ))}
                </div>

                <div className="border-t border-slate-200 pt-2 space-y-1">
                  <button
                    onClick={() => {
                      setWatermarkDialogOpen(true);
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-100 flex items-center justify-between text-xs text-slate-800 cursor-pointer"
                  >
                    <span>Custom Watermark...</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>

                  <button
                    onClick={() => {
                      setWatermark(null);
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1.5 rounded hover:bg-rose-50 text-rose-600 text-xs cursor-pointer font-medium"
                  >
                    Remove Watermark
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Page Color Button & Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('designPageColor');
              }}
              className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                showPageColorMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
              }`}
              title="Page Color: Add a pop of color to your document by changing the background color"
            >
              <PageColorRibbonIcon />
              <div className="flex items-center gap-0.5 text-[11px] font-sans mt-0.5 group-hover:text-[#185ABD]">
                <span>Page Color</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {showPageColorMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-1 right-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-[240px] text-slate-800 text-xs animate-in fade-in duration-100"
              >
                {/* No Color option */}
                <button
                  onClick={() => {
                    setPageColor('#FFFFFF');
                    closeAllMenus();
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-100 transition cursor-pointer mb-2"
                >
                  <div className="w-4 h-4 rounded border border-slate-300 bg-white relative">
                    <div className="absolute inset-0 border-t border-rose-500 rotate-45 top-1.5" />
                  </div>
                  <span className="text-xs">No Color</span>
                </button>

                {/* Theme Colors section */}
                <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Theme Colors
                </div>
                <div className="flex items-center gap-1 mb-3">
                  {currentTheme.colors.map((c, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setPageColor(c);
                        closeAllMenus();
                      }}
                      className="w-5 h-5 rounded-sm border border-slate-300 hover:scale-110 transition cursor-pointer"
                      style={{ backgroundColor: c }}
                      title={`Theme color ${i + 1}`}
                    />
                  ))}
                </div>

                {/* Standard Colors section */}
                <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Standard Colors
                </div>
                <div className="grid grid-cols-6 gap-1 mb-3">
                  {STANDARD_PAGE_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setPageColor(c);
                        closeAllMenus();
                      }}
                      className={`w-6 h-6 rounded-sm border transition cursor-pointer hover:scale-110 ${
                        currentPageColor.toLowerCase() === c.toLowerCase()
                          ? 'border-blue-600 ring-2 ring-blue-300'
                          : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>

                {/* More Colors Custom Picker */}
                <div className="pt-2 border-t border-slate-200">
                  <label className="flex items-center justify-between text-xs text-slate-700 hover:text-[#185ABD] cursor-pointer">
                    <span>More Colors...</span>
                    <input
                      type="color"
                      value={currentPageColor}
                      onChange={(e) => setPageColor(e.target.value)}
                      className="w-6 h-6 rounded border border-slate-300 p-0.5 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Page Borders Button & Popover (Moved from Layout tab to Design tab!) */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('designPageBorders');
              }}
              className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                showPageBordersMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
              }`}
              title="Page Borders: Add, customize, or remove borders around pages in your document"
            >
              <PageBordersRibbonIcon />
              <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                <span>Page<br />Borders</span>
              </span>
            </button>

            {showPageBordersMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-1 right-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3.5 z-50 w-[420px] text-slate-800 text-xs animate-in fade-in duration-100"
              >
                {/* Titlebar */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2.5">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800 text-sm">
                    <PageBordersRibbonIcon />
                    <span>Borders and Shading - Page Border</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Word 365 Design</span>
                </div>

                {/* Top Row: Presets & Preview */}
                <div className="grid grid-cols-12 gap-3 mb-3">
                  {/* Left Column: Setting Presets */}
                  <div className="col-span-4 flex flex-col gap-1 border-r border-slate-200 pr-2.5">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">
                      Setting Presets
                    </span>
                    {[
                      { id: 'none', label: 'None', desc: 'No border', enabled: false },
                      { id: 'box', label: 'Box', desc: 'Standard 4 sides', enabled: true },
                      { id: 'shadow', label: 'Shadow', desc: 'Right & bottom shadow', enabled: true },
                      { id: '3d', label: '3-D', desc: 'Deep bevel inset', enabled: true },
                      { id: 'custom', label: 'Custom', desc: 'Individual edges', enabled: true },
                      { id: 'art', label: 'Art', desc: 'Decorative frame', enabled: true },
                    ].map((preset) => {
                      const currentBorder = metadata.pageBorder;
                      const isCurrent =
                        preset.id === 'none'
                          ? !currentBorder?.enabled || currentBorder.style === 'none'
                          : Boolean(currentBorder?.enabled && currentBorder.style === preset.id);

                      return (
                        <button
                          key={preset.id}
                          onClick={() => {
                            if (preset.id === 'none') {
                              setPageBorder({ enabled: false, style: 'none' });
                            } else {
                              setPageBorder({
                                enabled: true,
                                style: preset.id as any,
                                edges: { top: true, bottom: true, left: true, right: true },
                              });
                            }
                          }}
                          className={`flex items-center justify-between px-2 py-1.5 rounded text-left transition cursor-pointer text-xs ${
                            isCurrent
                              ? 'bg-blue-50 border border-blue-400 font-semibold text-[#185ABD]'
                              : 'hover:bg-slate-100 border border-transparent text-slate-700'
                          }`}
                        >
                          <div>
                            <span className="block">{preset.label}</span>
                            <span className="text-[9.5px] text-slate-400 block leading-tight">{preset.desc}</span>
                          </div>
                          {isCurrent && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Middle Column: Style, Color, Width */}
                  <div className="col-span-4 flex flex-col gap-2.5">
                    {/* Line Style */}
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Line Style
                      </span>
                      <select
                        value={metadata.pageBorder?.lineStyle || 'solid'}
                        onChange={(e) => setPageBorder({ enabled: true, lineStyle: e.target.value as any })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none bg-white focus:border-[#185ABD]"
                      >
                        <option value="solid">Solid Line</option>
                        <option value="dashed">Dashed Line</option>
                        <option value="dotted">Dotted Line</option>
                        <option value="double">Double Line</option>
                        <option value="triple">Triple Line</option>
                        <option value="wave">Wavy Accent</option>
                        <option value="inset">Inset Bevel</option>
                        <option value="groove">Grooved Border</option>
                      </select>
                    </div>

                    {/* Color */}
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Color
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={metadata.pageBorder?.color || '#000000'}
                          onChange={(e) => setPageBorder({ enabled: true, color: e.target.value })}
                          className="w-7 h-7 rounded border border-slate-300 p-0.5 cursor-pointer"
                        />
                        <span className="text-xs font-mono text-slate-600">
                          {metadata.pageBorder?.color || '#000000'}
                        </span>
                      </div>
                    </div>

                    {/* Width */}
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Width
                      </span>
                      <select
                        value={metadata.pageBorder?.widthPt || 1.5}
                        onChange={(e) => setPageBorder({ enabled: true, widthPt: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none bg-white focus:border-[#185ABD]"
                      >
                        <option value={0.5}>½ pt</option>
                        <option value={1}>1 pt</option>
                        <option value={1.5}>1 ½ pt</option>
                        <option value={2.25}>2 ¼ pt</option>
                        <option value={3}>3 pt</option>
                        <option value={4.5}>4 ½ pt</option>
                        <option value={6}>6 pt</option>
                      </select>
                    </div>
                  </div>

                  {/* Right Column: Live Interactive Edge Preview */}
                  <div className="col-span-4 flex flex-col items-center justify-between border-l border-slate-200 pl-2.5">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                      Preview & Toggles
                    </span>

                    {/* Miniature Page Box */}
                    <div className="relative w-24 h-28 bg-slate-50 border border-slate-300 rounded shadow-inner flex items-center justify-center p-1.5">
                      {/* Top Edge Button */}
                      <button
                        onClick={() =>
                          setPageBorder({
                            enabled: true,
                            edges: {
                              ...metadata.pageBorder?.edges,
                              top: !(metadata.pageBorder?.edges?.top ?? true),
                            } as any,
                          })
                        }
                        className={`absolute top-1 left-2 right-2 h-2 rounded transition cursor-pointer ${
                          (metadata.pageBorder?.edges?.top ?? true) && metadata.pageBorder?.enabled
                            ? 'bg-blue-600'
                            : 'bg-slate-200 hover:bg-slate-300'
                        }`}
                        title="Toggle Top Border"
                      />

                      {/* Bottom Edge Button */}
                      <button
                        onClick={() =>
                          setPageBorder({
                            enabled: true,
                            edges: {
                              ...metadata.pageBorder?.edges,
                              bottom: !(metadata.pageBorder?.edges?.bottom ?? true),
                            } as any,
                          })
                        }
                        className={`absolute bottom-1 left-2 right-2 h-2 rounded transition cursor-pointer ${
                          (metadata.pageBorder?.edges?.bottom ?? true) && metadata.pageBorder?.enabled
                            ? 'bg-blue-600'
                            : 'bg-slate-200 hover:bg-slate-300'
                        }`}
                        title="Toggle Bottom Border"
                      />

                      {/* Left Edge Button */}
                      <button
                        onClick={() =>
                          setPageBorder({
                            enabled: true,
                            edges: {
                              ...metadata.pageBorder?.edges,
                              left: !(metadata.pageBorder?.edges?.left ?? true),
                            } as any,
                          })
                        }
                        className={`absolute top-4 bottom-4 left-1 w-2 rounded transition cursor-pointer ${
                          (metadata.pageBorder?.edges?.left ?? true) && metadata.pageBorder?.enabled
                            ? 'bg-blue-600'
                            : 'bg-slate-200 hover:bg-slate-300'
                        }`}
                        title="Toggle Left Border"
                      />

                      {/* Right Edge Button */}
                      <button
                        onClick={() =>
                          setPageBorder({
                            enabled: true,
                            edges: {
                              ...metadata.pageBorder?.edges,
                              right: !(metadata.pageBorder?.edges?.right ?? true),
                            } as any,
                          })
                        }
                        className={`absolute top-4 bottom-4 right-1 w-2 rounded transition cursor-pointer ${
                          (metadata.pageBorder?.edges?.right ?? true) && metadata.pageBorder?.enabled
                            ? 'bg-blue-600'
                            : 'bg-slate-200 hover:bg-slate-300'
                        }`}
                        title="Toggle Right Border"
                      />

                      {/* Page Mock Content */}
                      <div className="text-[8px] text-slate-400 select-none text-center font-serif leading-tight">
                        Page Content
                      </div>
                    </div>

                    <span className="text-[9.5px] text-slate-400 text-center leading-tight mt-1">
                      Click edges to toggle
                    </span>
                  </div>
                </div>

                {/* Bottom Options: Apply To & Distance */}
                <div className="grid grid-cols-2 gap-3 mb-3 pt-2.5 border-t border-slate-200">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                      Apply to:
                    </span>
                    <select
                      value={metadata.pageBorder?.applyTo || 'all_pages'}
                      onChange={(e) => setPageBorder({ enabled: true, applyTo: e.target.value as any })}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none bg-white focus:border-[#185ABD]"
                    >
                      <option value="all_pages">Whole document</option>
                      <option value="first_page">This section - First page only</option>
                      <option value="except_first">This section - All except first page</option>
                    </select>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                      Margin Distance:
                    </span>
                    <select
                      value={metadata.pageBorder?.distancePt || 18}
                      onChange={(e) => setPageBorder({ enabled: true, distancePt: parseInt(e.target.value, 10) })}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none bg-white focus:border-[#185ABD]"
                    >
                      <option value={12}>12 pt (Close to edge)</option>
                      <option value={18}>18 pt (Standard Word)</option>
                      <option value={24}>24 pt (Generous margin)</option>
                      <option value={31}>31 pt (Wide margin)</option>
                    </select>
                  </div>
                </div>

                {/* Art Styles (if Art preset selected) */}
                {metadata.pageBorder?.style === 'art' && (
                  <div className="mb-3 p-2 bg-amber-50/70 border border-amber-200/80 rounded">
                    <span className="text-[10px] font-semibold text-amber-800 uppercase tracking-wider block mb-1">
                      Art Frame Pattern
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'gold_frame', label: 'Gold Filigree' },
                        { id: 'stars', label: 'Award Stars' },
                        { id: 'classic_certificate', label: 'Certificate' },
                        { id: 'modern_ribbon', label: 'Modern Ribbon' },
                        { id: 'deco_lines', label: 'Art Deco' },
                        { id: 'vintage_filigree', label: 'Vintage Corner' },
                      ].map((art) => (
                        <button
                          key={art.id}
                          onClick={() => setPageBorder({ enabled: true, style: 'art', artStyle: art.id as any })}
                          className={`px-1.5 py-1 text-center rounded text-[11px] border transition cursor-pointer ${
                            (metadata.pageBorder?.artStyle || 'gold_frame') === art.id
                              ? 'bg-amber-100 border-amber-600 text-amber-900 font-semibold'
                              : 'border-amber-200/60 bg-white hover:bg-amber-50 text-slate-700'
                          }`}
                        >
                          {art.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                  <button
                    onClick={() => {
                      setPageBorder({ enabled: false, style: 'none' });
                      closeAllMenus();
                    }}
                    className="px-3 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded text-xs transition cursor-pointer"
                  >
                    Remove Borders
                  </button>
                  <button
                    onClick={() => {
                      if (!metadata.pageBorder?.enabled) {
                        setPageBorder({ enabled: true, style: 'box' });
                      }
                      closeAllMenus();
                    }}
                    className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#104A9B] text-white font-medium rounded text-xs shadow-xs transition cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Group Footer Label */}
        <div className="w-full text-center pb-0.5 text-[10px] text-slate-400 font-medium">
          Page Background
        </div>
      </div>
    </div>
  );
});
