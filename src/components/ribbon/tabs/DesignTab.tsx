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
  X,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { TauriDocxService } from '../../../services/tauriDocxService';
import { CustomColorsSection } from '../../shared/CustomColorsSection';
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
import { MinimalistThemeIcon } from '../../icons/MinimalistThemeIcon';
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
    appTheme,
    isDarkCanvas,
    metadata,
    setDocumentTheme,
    setStyleSet,
    setColorPalette,
    setFontPairing,
    setDocParagraphSpacing,
    setEffectsTheme,
    setPageColor,
    setWatermark,
    customWatermarks,
    removeCustomWatermark,
    setWatermarkDialogOpen,
    setPageBorderDialogOpen,
    setPageBorder,
    toggleSampleDoc,
    isSampleDocActive,
    resetDesignToDefault,
  } = useDocumentStore();

  const isDarkMode = appTheme === 'dark' || appTheme === 'colorful-dark' || (appTheme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) || isDarkCanvas;

  const [styleSetScrollIndex, setStyleSetScrollIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showThemesMenu = activeMenu === 'designThemes';
  const showColorsMenu = activeMenu === 'designColors';
  const showFontsMenu = activeMenu === 'designFonts';
  const showSpacingMenu = activeMenu === 'designSpacing';
  const showEffectsMenu = activeMenu === 'designEffects';
  const showWatermarkMenu = activeMenu === 'designWatermark';
  const showPageColorMenu = activeMenu === 'designPageColor';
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

  // Live Preview on Hover Handlers
  const handlePreviewTheme = (themeId: string) => {
    TauriDocxService.previewTheme(themeId).then(() => {
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    });
  };

  const handleApplyTheme = (themeId: string) => {
    TauriDocxService.commitPreview();
    setDocumentTheme(themeId);
    const th = OFFICE_THEMES.find((t) => t.id === themeId);
    setToastMessage(`Theme '${th?.name || themeId}' applied`);
    setTimeout(() => setToastMessage(null), 2500);
    closeAllMenus();
  };

  const handlePreviewStyleSet = (styleSetId: string) => {
    TauriDocxService.previewStyleSet(styleSetId).then(() => {
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    });
  };

  const handleApplyStyleSet = (styleSetId: string) => {
    TauriDocxService.commitPreview();
    setStyleSet(styleSetId);
    const st = DOCUMENT_STYLE_SETS.find((s) => s.id === styleSetId);
    setToastMessage(`Style Set '${st?.name || styleSetId}' applied`);
    setTimeout(() => setToastMessage(null), 2500);
    closeAllMenus();
  };

  const handlePreviewPalette = (paletteId: string) => {
    TauriDocxService.previewColorPalette(paletteId).then(() => {
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    });
  };

  const handleApplyPalette = (paletteId: string) => {
    TauriDocxService.commitPreview();
    setColorPalette(paletteId);
    const pal = COLOR_PALETTES.find((p) => p.id === paletteId);
    setToastMessage(`Color Palette '${pal?.name || paletteId}' applied`);
    setTimeout(() => setToastMessage(null), 2500);
    closeAllMenus();
  };

  const handlePreviewFontPairing = (pairingId: string) => {
    TauriDocxService.previewFontPairing(pairingId).then(() => {
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    });
  };

  const handleApplyFontPairing = (pairingId: string) => {
    TauriDocxService.commitPreview();
    setFontPairing(pairingId);
    const fp = FONT_PAIRINGS.find((p) => p.id === pairingId);
    setToastMessage(`Font Pairing '${fp?.name || pairingId}' applied`);
    setTimeout(() => setToastMessage(null), 2500);
    closeAllMenus();
  };

  const handlePreviewSpacing = (spacingId: string) => {
    TauriDocxService.previewDocParagraphSpacing(spacingId).then(() => {
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    });
  };

  const handleApplySpacing = (spacingId: string) => {
    TauriDocxService.commitPreview();
    setDocParagraphSpacing(spacingId as any);
    const sp = PARAGRAPH_SPACING_PRESETS.find((p) => p.id === spacingId);
    setToastMessage(`Paragraph Spacing '${sp?.name || spacingId}' applied`);
    setTimeout(() => setToastMessage(null), 2500);
    closeAllMenus();
  };

  const handleRevertPreview = () => {
    TauriDocxService.revertPreview().then((res) => {
      if (res) {
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
      }
    });
  };

  const handleToggleSampleDoc = async () => {
    const isActive = await toggleSampleDoc();
    if (isActive) {
      setToastMessage('Sample Document active! Click again to revert to your original document.');
    } else {
      setToastMessage('Reverted to original document data.');
    }
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleResetToDefaults = async () => {
    let defaultThemeName = 'Office';
    let isCustom = false;
    try {
      const stored = localStorage.getItem('signet_word_default_design') || localStorage.getItem('lords_words_default_design');
      if (stored) {
        const parsed = JSON.parse(stored);
        const th = OFFICE_THEMES.find((t) => t.id === parsed.theme);
        if (th) defaultThemeName = th.name;
        isCustom = true;
      }
    } catch {}

    await resetDesignToDefault();
    setToastMessage(
      isCustom
        ? `Reset formatting to your saved default template (${defaultThemeName})`
        : `Reset formatting to standard default (${defaultThemeName})`
    );
    setTimeout(() => setToastMessage(null), 3500);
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
      localStorage.setItem('signet_word_default_design', JSON.stringify(defaultSettings));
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
              <MinimalistThemeIcon iconId="design_themes" fallback={<ThemesRibbonIcon />} />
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
                    <MinimalistThemeIcon iconId="design_themes" fallback={<ThemesRibbonIcon />} />
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">Office Themes</h4>
                      <p className="text-[11px] text-slate-500">
                        Hover to preview themes in real-time. Click to apply cohesive fonts, colors, and accents.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleToggleSampleDoc}
                      className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md font-medium transition cursor-pointer shadow-2xs ${
                        isSampleDocActive
                          ? 'bg-[#185ABD] text-white hover:bg-[#104A9B]'
                          : 'text-[#185ABD] bg-blue-50 hover:bg-blue-100 border border-blue-200'
                      }`}
                      title={
                        isSampleDocActive
                          ? 'Sample document is active. Click to revert to your original document.'
                          : 'Insert sample formatted text with headings, quote, and table to test themes'
                      }
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isSampleDocActive ? 'Revert to Original' : 'Sample Document'}</span>
                    </button>
                    <span className="text-[10px] text-slate-400 font-mono">29 Themes</span>
                  </div>
                </div>

                {/* 29 Themes Grid (Matching user image 2) */}
                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-7 gap-3 mb-4">
                  {OFFICE_THEMES.map((th) => {
                    const isSelected = th.id === currentThemeId;
                    return (
                      <button
                        key={th.id}
                        onMouseEnter={() => handlePreviewTheme(th.id)}
                        onMouseLeave={handleRevertPreview}
                        onClick={() => handleApplyTheme(th.id)}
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
          <div className="flex items-center border border-slate-300 dark:border-[#383838] rounded bg-white dark:bg-[#1E1E1E] shadow-2xs p-1 relative">
            <div className="flex items-center gap-1.5 overflow-hidden">
              {visibleStyleSets.map((st) => {
                const isSelected = st.id === currentStyleSetId;
                return (
                  <button
                    key={st.id}
                    onMouseEnter={() => handlePreviewStyleSet(st.id)}
                    onMouseLeave={handleRevertPreview}
                    onClick={() => handleApplyStyleSet(st.id)}
                    className={`h-[56px] w-[86px] rounded p-1 flex flex-col justify-between text-left border transition cursor-pointer select-none group relative overflow-hidden ${
    isSelected
      ? 'border-[#185ABD] bg-blue-50/50 dark:bg-blue-950/50 ring-2 ring-[#185ABD]/40 shadow-xs'
      : 'border-slate-200 dark:border-[#383838] hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-[#252526] hover:bg-slate-50/80 dark:hover:bg-[#2D2D2D]'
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
                            color: st.titleColorType === 'primary' ? currentTheme.primaryColor : isDarkMode ? '#E2E8F0' : '#1E293B',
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
                          color: st.heading1ColorType === 'primary' ? currentTheme.primaryColor : isDarkMode ? '#CBD5E1' : '#475569',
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
                        <div className="h-0.5 w-full bg-slate-300 dark:bg-slate-600 rounded-full" />
                        <div className="h-0.5 w-3/4 bg-slate-200 dark:bg-slate-700 rounded-full" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 3-Button Carousel Controls on Right (Up, Down, More dropdown) */}
            <div className="flex flex-col border-l border-slate-200 dark:border-slate-700 pl-0.5 ml-1 h-[56px] justify-between">
              <button
                disabled={styleSetScrollIndex <= 0}
                onClick={handleScrollStylesUp}
                className="w-4 h-4 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-400 disabled:opacity-30 cursor-pointer"
                title="Scroll styles up"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
              <button
                disabled={styleSetScrollIndex >= DOCUMENT_STYLE_SETS.length - VISIBLE_COUNT}
                onClick={handleScrollStylesDown}
                className="w-4 h-4 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-400 disabled:opacity-30 cursor-pointer"
                title="Scroll styles down"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('designStyleSetsGallery');
                }}
                className={`w-4 h-4 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-400 cursor-pointer ${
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
                className="absolute top-full mt-1 left-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-2xl p-3 z-50 w-[540px] max-h-[440px] overflow-y-auto text-slate-800 dark:text-slate-100 text-xs animate-in fade-in duration-100"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700 mb-2.5">
                  <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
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
                        onMouseEnter={() => handlePreviewStyleSet(st.id)}
                        onMouseLeave={handleRevertPreview}
                        onClick={() => handleApplyStyleSet(st.id)}
                        className={`p-2 rounded border text-left transition cursor-pointer flex flex-col justify-between h-[80px] ${
                          isSelected
                            ? 'border-[#185ABD] bg-blue-50/70 dark:bg-blue-950/50 ring-2 ring-[#185ABD]/30'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 bg-white dark:bg-[#1E1E1E] hover:bg-slate-50 dark:hover:bg-[#2A2A2A]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">{st.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400" />}
                          </div>
                          <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block line-clamp-2 leading-tight mt-0.5">
                            {st.description}
                          </span>
                        </div>
                        <div className="w-full flex items-center justify-between text-[9px] text-slate-400 dark:text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-700 font-mono">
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
                <MinimalistThemeIcon iconId="design_colors" fallback={<ColorsRibbonIcon />} />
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
                          onMouseEnter={() => handlePreviewPalette(pal.id)}
                          onMouseLeave={handleRevertPreview}
                          onClick={() => handleApplyPalette(pal.id)}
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
                <MinimalistThemeIcon iconId="design_fonts" fallback={<FontsRibbonIcon />} />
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
                          onMouseEnter={() => handlePreviewFontPairing(fp.id)}
                          onMouseLeave={handleRevertPreview}
                          onClick={() => handleApplyFontPairing(fp.id)}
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
                <MinimalistThemeIcon iconId="design_paragraph_spacing" fallback={<ParagraphSpacingRibbonIcon />} />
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
                          onMouseEnter={() => handlePreviewSpacing(sp.id)}
                          onMouseLeave={handleRevertPreview}
                          onClick={() => handleApplySpacing(sp.id)}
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
                <MinimalistThemeIcon iconId="design_effects" fallback={<EffectsRibbonIcon />} />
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
          </div>

          {/* Divider */}
          <div className="h-10 w-px bg-slate-200 dark:bg-[#3E3E3E] mx-1 shrink-0" />

          {/* BIG BUTTON: Sample Doc Toggle */}
          <button
            onClick={handleToggleSampleDoc}
            className={`flex flex-col items-center justify-center min-w-[56px] h-[58px] p-1 rounded border transition cursor-pointer group select-none relative ${
              isSampleDocActive
                ? 'bg-blue-100/90 dark:bg-blue-900/40 border-[#185ABD] dark:border-blue-400 text-[#185ABD] dark:text-blue-200 ring-2 ring-blue-300/60 shadow-xs'
                : 'hover:bg-slate-100 dark:hover:bg-[#2D2D2D] hover:border-slate-300 border-transparent text-slate-700 dark:text-slate-200'
            }`}
            title={
              isSampleDocActive
                ? 'Sample Document is currently ACTIVE. Click to revert to your original document.'
                : 'Toggle Sample Document: Click to view sample formatted document with headings, quotes, and table. Click again to revert.'
            }
          >
            {isSampleDocActive && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#185ABD] ring-1 ring-white animate-pulse" />
            )}
            <div className={`p-1 rounded-md transition ${isSampleDocActive ? 'bg-[#185ABD] text-white shadow-2xs' : 'text-[#185ABD] group-hover:scale-110'}`}>
              <MinimalistThemeIcon
                iconId="design_sample_doc"
                active={isSampleDocActive}
                fallback={<Sparkles className="w-4 h-4" />}
              />
            </div>
            <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans font-medium">
              {isSampleDocActive ? (
                <>Revert<br />Sample</>
              ) : (
                <>Sample<br />Doc</>
              )}
            </span>
          </button>

          {/* Reset to Defaults & Set as Default Stack */}
          <div className="flex flex-col justify-center h-[58px] gap-1 pl-1 border-l border-slate-200 dark:border-[#3E3E3E]">
            {/* Reset to Defaults */}
            <button
              onClick={handleResetToDefaults}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10.5px] hover:bg-amber-50 hover:text-amber-800 text-slate-700 dark:text-slate-200 transition cursor-pointer font-medium border border-transparent hover:border-amber-200"
              title="Reset to Defaults: Revert document theme, colors, fonts, and spacing to your selected default"
            >
              <MinimalistThemeIcon iconId="design_reset_defaults" fallback={<RotateCcw className="w-3 h-3 text-amber-600 shrink-0" />} />
              <span className="whitespace-nowrap">Reset to Defaults</span>
            </button>

            {/* Set as Default */}
            <button
              onClick={handleSetAsDefault}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10.5px] hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 dark:text-slate-200 transition cursor-pointer font-medium border border-transparent hover:border-emerald-200"
              title="Set as Default: Save current theme, colors, and formatting as your default for all new documents"
            >
              <MinimalistThemeIcon iconId="design_set_default" fallback={<SetAsDefaultRibbonIcon />} />
              <span className="whitespace-nowrap">Set as Default</span>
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
              <MinimalistThemeIcon iconId="design_watermark" fallback={<WatermarkRibbonIcon />} />
              <div className="flex items-center gap-0.5 text-[11px] font-sans mt-0.5 group-hover:text-[#185ABD]">
                <span>Watermark</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {showWatermarkMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-1 right-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-[308px] max-h-[420px] overflow-y-auto text-slate-800 text-xs animate-in fade-in duration-100"
              >
                {customWatermarks.length > 0 && (
                  <div className="mb-3 pb-2.5 border-b border-slate-200">
                    <div className="font-semibold text-brand-primary text-[11px] uppercase tracking-wider mb-1.5">
                      Saved Custom Presets
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {customWatermarks.map((wm) => (
                        <div key={wm.id} className="relative group">
                          <button
                            type="button"
                            onClick={() => {
                              setWatermark({
                                enabled: true,
                                type: 'text',
                                text: wm.text,
                                layout: wm.layout,
                                font: wm.font,
                                fontSize: wm.fontSize,
                                color: wm.color,
                                opacity: wm.opacity,
                                isCustom: true,
                              });
                              closeAllMenus();
                            }}
                            className="w-full border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50/40 rounded p-2 text-center transition cursor-pointer flex flex-col items-center justify-center h-16 bg-slate-50/60 overflow-hidden"
                            title={`${wm.name} (${wm.text})`}
                          >
                            <span
                              className="text-[11px] font-bold select-none truncate max-w-full"
                              style={{
                                color: wm.color,
                                fontFamily: wm.font,
                                opacity: Math.max(0.45, wm.opacity * 2),
                                transform: wm.layout === 'diagonal' ? 'rotate(-22deg)' : 'none',
                              }}
                            >
                              {wm.text}
                            </span>
                            <span className="text-[9px] text-slate-600 font-medium mt-auto truncate max-w-full">
                              {wm.name}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeCustomWatermark(wm.id);
                            }}
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white border border-slate-300 text-slate-400 hover:text-rose-600 hidden group-hover:flex items-center justify-center shadow-2xs cursor-pointer"
                            title={`Delete "${wm.name}"`}
                            aria-label={`Delete preset ${wm.name}`}
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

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
              <MinimalistThemeIcon iconId="design_page_color" fallback={<PageColorRibbonIcon />} />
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

                <CustomColorsSection
                  currentColor={currentPageColor}
                  onSelectColor={(c) => {
                    setPageColor(c);
                    closeAllMenus();
                  }}
                  onBeforeOpenEditor={closeAllMenus}
                  editorTitle="Custom Page Color"
                  swatchClassName="w-6 h-6"
                />
              </div>
            )}
          </div>

          {/* Page Borders Button & Popover (Moved from Layout tab to Design tab!) */}
          <div className="relative">
            <button
              onClick={() => {
                closeAllMenus();
                setPageBorderDialogOpen(true);
              }}
              className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
              title="Page Borders: Add, customize, or remove borders around pages in your document"
            >
              <MinimalistThemeIcon iconId="design_page_borders" fallback={<PageBordersRibbonIcon />} />
              <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                <span>Page<br />Borders</span>
              </span>
            </button>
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
