import React, { useState } from 'react';
import {
  Keyboard,
  Languages,
  Bold,
  Italic,
  ArrowLeftRight,
  CalendarDays,
  Grid3X3,
  Printer,
  SlidersHorizontal,
  Hash,
  Sparkles,
  ChevronDown,
  AlignJustify,
} from 'lucide-react';
import {
  BANGLA_LAYOUT_LABELS,
  BanglaKeyboardLayoutId,
  useBanglaTypingStore,
} from '../../store/banglaTypingStore';
import { useDocumentStore } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import { MinimalistThemeIcon } from '../../components/icons/MinimalistThemeIcon';

interface BanglaRibbonTabProps {
  onExecuteCommand: (cmd: string, val?: string) => void;
  onInsertText: (text: string, applyFont?: string) => void;
  selectedText?: string;
}

export const BanglaRibbonTab: React.FC<BanglaRibbonTabProps> = ({
  onExecuteCommand,
  onInsertText,
  selectedText,
}) => {
  const {
    isTypingActive,
    toggleTypingActive,
    activeLayout,
    setActiveLayout,
    activeBanglaFont,
    setActiveBanglaFont,
    autoApplyBanglaFont,
    setAutoApplyBanglaFont,
    useBanglaNumerals,
    setUseBanglaNumerals,
    setKeyboardDialogOpen,
    setConjunctsDialogOpen,
    setConverterDialogOpen,
  } = useBanglaTypingStore();

  const runtime = usePluginStore((s) => s.getBanglaRuntime());
  const activeFormatting = useDocumentStore((s) => s.activeFormatting);
  const ribbonDensity = useDocumentStore((s) => s.ribbonDensity);

  const [fontMenuOpen, setFontMenuOpen] = useState(false);

  const fonts = runtime?.BANGLA_FONTS || [];
  const btnPadding =
    ribbonDensity === 'compact' ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-[11px]';

  const handleSelectBanglaFont = (fontName: string) => {
    setActiveBanglaFont(fontName);
    useDocumentStore.getState().addRecentFont(fontName);
    onExecuteCommand('fontName', fontName);
    setFontMenuOpen(false);
  };

  const handleToggleNumeralsInSelection = () => {
    const sample = selectedText || '';
    if (!sample) {
      onInsertText('০১২৩৪৫৬৭৮৯', activeBanglaFont);
      return;
    }
    const hasBanglaDigit = /[০-৯]/.test(sample);
    const converted = hasBanglaDigit
      ? runtime?.toEnglishDigits?.(sample) || sample
      : runtime?.toBanglaDigits?.(sample) || sample;
    onInsertText(converted, hasBanglaDigit ? undefined : activeBanglaFont);
  };

  const quickMarks = ['।', '৳', '্', 'ং', 'ঁ', 'ৎ'];

  return (
    <div
      data-testid="bangla-ribbon-tab-content"
      className="flex items-stretch h-[92px] py-1 px-1 text-ribbon-text select-none"
    >
      {/* Group 1: Bangla Input & Layout */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          <button
            type="button"
            data-testid="bangla-btn-toggle-typing"
            onClick={() => toggleTypingActive()}
            className={`flex flex-col items-center justify-center rounded border transition cursor-pointer min-w-[64px] ${btnPadding} ${
              isTypingActive
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                : 'border-transparent hover:bg-ribbon-btn-hover'
            }`}
            title="Toggle Bangla Typing Mode (Ctrl+M)"
          >
            <MinimalistThemeIcon
              iconId="bangla_toggle"
              active={isTypingActive}
              fallback={<Languages className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-0.5" />}
            />
            <span className="font-semibold leading-tight mt-0.5">
              {isTypingActive ? 'বাংলা ON' : 'Bangla OFF'}
            </span>
          </button>

          <div className="flex flex-col gap-1">
            <label className="text-[9.5px] font-semibold uppercase tracking-wide text-ribbon-text-muted">
              Layout
            </label>
            <select
              data-testid="bangla-layout-select"
              value={activeLayout}
              onChange={(e) => setActiveLayout(e.target.value as BanglaKeyboardLayoutId)}
              className="bg-input-bg border border-input-border text-input-text rounded px-2 py-1 text-[11px] font-medium focus:border-brand-primary focus:outline-none cursor-pointer"
              title="Switch Bangla Keyboard Layout"
            >
              {(Object.keys(BANGLA_LAYOUT_LABELS) as BanglaKeyboardLayoutId[]).map((id) => (
                <option key={id} value={id}>
                  {BANGLA_LAYOUT_LABELS[id]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium">Typing (Ctrl+M)</span>
      </div>

      {/* Group 2: Bangla Typography & Formatting */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0 relative">
        <div className="flex items-center gap-1.5 h-[68px]">
          <div className="flex flex-col gap-1">
            <div className="relative flex items-center gap-1">
              <button
                type="button"
                data-testid="bangla-font-picker-btn"
                onClick={() => setFontMenuOpen((o) => !o)}
                className="bg-input-bg border border-input-border text-input-text hover:border-brand-primary rounded px-2 py-1 text-xs w-44 flex items-center justify-between cursor-pointer"
                title="Choose OpenType Unicode Bangla Font"
              >
                <span
                  className="truncate font-medium"
                  style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                >
                  {activeBanglaFont}
                </span>
                <ChevronDown className="w-3 h-3 opacity-60 shrink-0 ml-1" />
              </button>

              {fontMenuOpen && (
                <div
                  data-testid="bangla-font-dropdown"
                  className="absolute top-8 left-0 z-50 w-72 max-h-80 overflow-y-auto bg-surface-primary border border-surface-border rounded-lg shadow-2xl p-1.5 space-y-0.5"
                >
                  {fonts.map((f) => {
                    const isCur =
                      (activeFormatting.fontName || activeBanglaFont).toLowerCase() === f.name.toLowerCase() ||
                      activeBanglaFont === f.name;
                    return (
                      <button
                        key={f.name}
                        type="button"
                        data-testid={`bangla-font-option-${f.name}`}
                        onClick={() => handleSelectBanglaFont(f.name)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between gap-2 transition cursor-pointer ${
                          isCur
                            ? 'bg-option-active-bg text-option-active-text font-semibold'
                            : 'hover:bg-surface-hover text-surface-text'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs truncate">{f.name}</div>
                          <div className="text-[10px] text-surface-text-muted">{f.style}</div>
                        </div>
                        <span
                          className="text-sm shrink-0"
                          style={{ fontFamily: `"${f.name}", "Noto Sans Bengali", sans-serif` }}
                        >
                          {f.sample}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onExecuteCommand('bold')}
                className={`p-1 rounded border cursor-pointer ${
                  activeFormatting.bold
                    ? 'bg-ribbon-btn-active border-brand-primary/40 text-brand-primary'
                    : 'border-transparent hover:bg-ribbon-btn-hover'
                }`}
                title="Bold Bangla Text (Ctrl+B)"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onExecuteCommand('italic')}
                className={`p-1 rounded border cursor-pointer ${
                  activeFormatting.italic
                    ? 'bg-ribbon-btn-active border-brand-primary/40 text-brand-primary'
                    : 'border-transparent hover:bg-ribbon-btn-hover'
                }`}
                title="Italicize Bangla Text (Ctrl+I)"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="bangla-btn-comfort-spacing"
                onClick={() => onExecuteCommand('lineSpacing', '1.35')}
                className="px-1.5 py-0.5 rounded border border-transparent hover:bg-ribbon-btn-hover text-[10.5px] font-medium flex items-center gap-1 cursor-pointer"
                title="Set 1.35x Bangla Line Spacing for Stacked Conjuncts & Kars"
              >
                <MinimalistThemeIcon
                  iconId="bangla_line_spacing"
                  fallback={<AlignJustify className="w-3 h-3 text-sky-600" />}
                />
                <span>1.35×</span>
              </button>
              <button
                type="button"
                data-testid="bangla-btn-numerals-toggle"
                onClick={() => setUseBanglaNumerals(!useBanglaNumerals)}
                className={`px-1.5 py-0.5 rounded border text-[10.5px] font-semibold cursor-pointer ${
                  useBanglaNumerals
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35'
                    : 'border-transparent hover:bg-ribbon-btn-hover text-ribbon-text-muted'
                }`}
                title="Toggle Bangla Digits (০-৯) while typing"
              >
                ০-৯
              </button>
              <button
                type="button"
                onClick={() => setAutoApplyBanglaFont(!autoApplyBanglaFont)}
                className={`px-1.5 py-0.5 rounded border text-[10px] font-medium cursor-pointer ${
                  autoApplyBanglaFont
                    ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                    : 'border-transparent hover:bg-ribbon-btn-hover text-ribbon-text-muted'
                }`}
                title="Auto-apply selected Bangla font when typing Bangla"
              >
                Auto-Font
              </button>
            </div>
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium">Bangla Fonts &amp; Format</span>
      </div>

      {/* Group 3: Keyboard Keys & Conjuncts */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="bangla-btn-keyboard-dialog"
            onClick={() => setKeyboardDialogOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Show Interactive Bangla Keyboard Keys Map (Avro, Probhat, Jatiya, Bijoy)"
          >
            <MinimalistThemeIcon
              iconId="bangla_keyboard_map"
              fallback={<Keyboard className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">Keyboard Keys</span>
          </button>

          <button
            type="button"
            data-testid="bangla-btn-conjuncts"
            onClick={() => setConjunctsDialogOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Browse & Insert Bangla Conjuncts (যুক্তাক্ষর), Vowels & Kars"
          >
            <MinimalistThemeIcon
              iconId="bangla_conjuncts"
              fallback={<Grid3X3 className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">Conjuncts</span>
          </button>

          <div className="grid grid-cols-3 gap-1 pl-1">
            {quickMarks.map((mark) => (
              <button
                key={mark}
                type="button"
                onClick={() => onInsertText(mark, activeBanglaFont)}
                className="w-6 h-6 rounded border border-surface-border bg-surface-primary hover:border-brand-primary hover:bg-surface-hover text-xs font-semibold flex items-center justify-center cursor-pointer"
                style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                title={`Insert "${mark}"`}
              >
                {mark}
              </button>
            ))}
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium">Keyboard &amp; Glyphs</span>
      </div>

      {/* Group 4: Conversion & Print */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="bangla-btn-eng-to-bng"
            onClick={() => setConverterDialogOpen(true, 'english_to_bangla')}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Convert English/Banglish Pronunciation to Bengali with 3 Spelling Options (e.g. ami bhaat khai |)"
          >
            <MinimalistThemeIcon
              iconId="bangla_eng_to_bng"
              fallback={<Languages className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">Eng → বাং</span>
          </button>

          <button
            type="button"
            data-testid="bangla-btn-converter"
            onClick={() => setConverterDialogOpen(true, 'bijoy_to_unicode')}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Convert Bijoy ANSI (SutonnyMJ) ↔ Unicode Bangla"
          >
            <MinimalistThemeIcon
              iconId="bangla_converter"
              fallback={<ArrowLeftRight className="w-5 h-5 text-amber-600 dark:text-amber-400 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">Bijoy ↔ Uni</span>
          </button>

          <button
            type="button"
            data-testid="bangla-btn-convert-digits"
            onClick={handleToggleNumeralsInSelection}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Convert Selected Digits (123 ↔ ১২৩) or Insert Bangla Digits"
          >
            <MinimalistThemeIcon
              iconId="bangla_numerals"
              fallback={<Hash className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">১২৩ Swap</span>
          </button>

          <button
            type="button"
            data-testid="bangla-btn-insert-date"
            onClick={() =>
              onInsertText(runtime?.formatBanglaDate?.() || 'আজ', activeBanglaFont)
            }
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Insert Today's Date in Bangla"
          >
            <MinimalistThemeIcon
              iconId="bangla_date"
              fallback={<CalendarDays className="w-5 h-5 text-rose-600 dark:text-rose-400 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">Bangla Date</span>
          </button>

          <button
            type="button"
            data-testid="bangla-btn-print-preview"
            onClick={() => useDocumentStore.getState().setBackstageOpen(true, 'print')}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Open Print Preview (Verifies Calibrated Bangla Fonts & Line Spacing)"
          >
            <MinimalistThemeIcon
              iconId="bangla_print"
              fallback={<Printer className="w-5 h-5 text-slate-600 dark:text-slate-300 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">Print</span>
          </button>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium">Tools &amp; Print</span>
      </div>

      {/* Group 5: Plugin */}
      <div className="flex flex-col items-center justify-between px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="bangla-btn-settings"
            onClick={() => useDocumentStore.getState().openOptionsToTab('plugin_bangla-typing')}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Bangla Typing & Font Plugin Settings"
          >
            <MinimalistThemeIcon
              iconId="bangla_settings"
              fallback={<SlidersHorizontal className="w-4 h-4 text-sky-600 dark:text-sky-400 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">Settings</span>
          </button>

          <button
            type="button"
            onClick={() => usePluginStore.getState().setPluginManagerOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Open Plugin Store"
          >
            <MinimalistThemeIcon
              iconId="bangla_store"
              fallback={<Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 mb-0.5" />}
            />
            <span className="font-medium leading-tight mt-0.5">Plugins</span>
          </button>
        </div>
        <span className="text-[10px] text-ribbon-text-muted font-medium">Plugin</span>
      </div>
    </div>
  );
};
