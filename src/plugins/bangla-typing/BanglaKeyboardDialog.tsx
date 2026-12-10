import React, { useEffect, useMemo, useState } from 'react';
import { X, Keyboard, Sparkles, ArrowUp } from 'lucide-react';
import {
  BANGLA_LAYOUT_LABELS,
  BanglaKeyboardLayoutId,
  useBanglaTypingStore,
} from '../../store/banglaTypingStore';
import { usePluginStore } from '../../store/pluginStore';
import { BanglaKeycap } from '../../lib/pluginLoader';

interface BanglaKeyboardDialogProps {
  onInsertText: (text: string) => void;
}

const AVRO_QUICK_RULES = [
  { key: 'kh / gh / chh', val: 'খ / ঘ / ছ', note: 'Aspirated' },
  { key: 'ksh / x / gg', val: 'ক্ষ / ক্ষ / জ্ঞ', note: 'Conjuncts' },
  { key: 'sh / Sh / S', val: 'শ / ষ / স', note: 'Sibilants' },
  { key: 't / T / d / D', val: 'ত / ট / দ / ড', note: 'Dental / Retro' },
  { key: 'rri / OI / OU', val: 'ঋ (ৃ) / ঐ (ৈ) / ঔ (ৌ)', note: 'Vowels' },
  { key: ',, / . / .. / $', val: '্ / । / . / ৳', note: 'Marks' },
];

export const BanglaKeyboardDialog: React.FC<BanglaKeyboardDialogProps> = ({
  onInsertText,
}) => {
  const {
    isKeyboardDialogOpen,
    setKeyboardDialogOpen,
    activeLayout,
    setActiveLayout,
    activeBanglaFont,
    useBanglaNumerals,
  } = useBanglaTypingStore();
  const runtime = usePluginStore((s) => s.getBanglaRuntime());

  const [shiftHeld, setShiftHeld] = useState(false);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [previewModeLayout, setPreviewModeLayout] =
    useState<BanglaKeyboardLayoutId>(activeLayout);

  useEffect(() => {
    setPreviewModeLayout(activeLayout);
  }, [activeLayout, isKeyboardDialogOpen]);

  useEffect(() => {
    if (!isKeyboardDialogOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setShiftHeld(true);
      if (e.key.length === 1) setPressedKey(e.key.toLowerCase());
      if (e.key === 'Escape') setKeyboardDialogOpen(false);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setShiftHeld(false);
      setPressedKey(null);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isKeyboardDialogOpen, setKeyboardDialogOpen]);

  const rows: BanglaKeycap[][] = useMemo(() => {
    return runtime?.getKeyboardLayoutMatrix?.(previewModeLayout) || [];
  }, [runtime, previewModeLayout]);

  if (!isKeyboardDialogOpen) return null;

  const handleKeycapClick = (cap: BanglaKeycap) => {
    if (previewModeLayout === 'avro') {
      const sample = shiftHeld ? cap.shift : cap.normal;
      // Pick first concrete Bangla glyph if Avro shows alternatives like "আ / া"
      const firstToken = sample.split('/')[0].replace(/\(.*\)/g, '').trim();
      if (firstToken) {
        onInsertText(firstToken);
      }
      return;
    }

    const translated = runtime?.translateFixedKey?.(previewModeLayout, cap.key, {
      shiftKey: shiftHeld,
      useBanglaNumerals,
    });
    const glyph =
      typeof translated === 'string'
        ? translated
        : translated?.text || (shiftHeld ? cap.shift : cap.normal);
    if (glyph) onInsertText(glyph);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="bangla-keyboard-dialog"
      className="fixed inset-0 z-[110] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setKeyboardDialogOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-xs tracking-wide">
              Bangla Keyboard Keycaps &amp; Phonetic Map (বাংলা কীবোর্ড)
            </span>
          </div>
          <button
            type="button"
            data-testid="bangla-keyboard-dialog-close"
            onClick={() => setKeyboardDialogOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Layout Selector & Controls */}
        <div className="px-4 py-2.5 bg-dialog-panel-bg border-b border-dialog-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(BANGLA_LAYOUT_LABELS) as BanglaKeyboardLayoutId[]).map((layoutId) => {
              const selected = previewModeLayout === layoutId;
              return (
                <button
                  key={layoutId}
                  type="button"
                  data-testid={`bangla-kbd-layout-${layoutId}`}
                  onClick={() => {
                    setPreviewModeLayout(layoutId);
                    setActiveLayout(layoutId);
                  }}
                  className={`px-2.5 py-1 rounded-md border font-medium transition cursor-pointer ${
                    selected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                      : 'bg-surface-primary border-surface-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  {BANGLA_LAYOUT_LABELS[layoutId]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="bangla-kbd-shift-toggle"
            onClick={() => setShiftHeld((s) => !s)}
            className={`px-2.5 py-1 rounded-md border flex items-center gap-1 font-medium cursor-pointer transition ${
              shiftHeld
                ? 'bg-brand-primary text-white border-brand-primary'
                : 'bg-surface-primary border-surface-border text-surface-text hover:bg-surface-hover'
            }`}
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Shift {shiftHeld ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Visual QWERTY Keyboard Grid */}
        <div className="p-4 overflow-y-auto space-y-4">
          <div className="p-3 rounded-xl bg-surface-secondary border border-surface-border space-y-2 select-none">
            {rows.map((row, rIdx) => (
              <div
                key={`kbd-row-${rIdx}`}
                className="flex items-center justify-center gap-1.5"
                style={{
                  paddingLeft: rIdx === 1 ? '14px' : rIdx === 2 ? '24px' : rIdx === 3 ? '36px' : '0px',
                }}
              >
                {row.map((cap) => {
                  const isPressed = pressedKey === cap.key.toLowerCase();
                  const primaryText = shiftHeld ? cap.shift : cap.normal;
                  const secondaryText = shiftHeld ? cap.normal : cap.shift;
                  return (
                    <button
                      key={`cap-${rIdx}-${cap.key}`}
                      type="button"
                      data-testid={`bangla-keycap-${cap.key}`}
                      onClick={() => handleKeycapClick(cap)}
                      title={`Click to insert "${primaryText}" (Key ${cap.label}: Normal ${cap.normal} | Shift ${cap.shift})`}
                      className={`min-w-[46px] flex-1 max-w-[66px] h-[54px] rounded-lg border px-1.5 py-1 flex flex-col justify-between transition cursor-pointer shadow-2xs ${
                        isPressed
                          ? 'bg-emerald-600 text-white border-emerald-500 scale-95'
                          : 'bg-surface-primary hover:bg-emerald-50 dark:hover:bg-emerald-950/35 border-surface-border hover:border-emerald-500/60 text-surface-text'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full text-[9.5px] leading-none">
                        <span className="font-mono font-semibold opacity-65">{cap.label}</span>
                        <span
                          className="opacity-60 truncate max-w-[30px]"
                          style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                        >
                          {secondaryText}
                        </span>
                      </div>
                      <div
                        className="text-sm font-semibold text-center leading-tight truncate w-full"
                        style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                      >
                        {primaryText}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}

            {/* Spacebar Row */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onInsertText(' ')}
                className="w-72 h-9 rounded-lg border border-surface-border bg-surface-primary hover:bg-surface-hover text-[11px] font-medium text-surface-text-muted cursor-pointer transition"
              >
                Space — Commit Word &amp; Insert Space
              </button>
              <button
                type="button"
                onClick={() => onInsertText('। ')}
                className="px-3 h-9 rounded-lg border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer transition"
                style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
              >
                । (Dari)
              </button>
              <button
                type="button"
                onClick={() => onInsertText('্')}
                className="px-3 h-9 rounded-lg border border-indigo-500/35 bg-indigo-500/10 hover:bg-indigo-500/20 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer transition"
                style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
              >
                ্ (Hasanta)
              </button>
            </div>
          </div>

          {/* Avro Phonetic Quick Reference */}
          <div className="p-3 rounded-xl bg-dialog-panel-bg border border-dialog-panel-border space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-dialog-text-muted">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                <span>Avro Phonetic &amp; Conjunct Shortcuts</span>
              </span>
              <span className="font-mono text-[10px]">Toggle Bangla: Ctrl+M</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {AVRO_QUICK_RULES.map((rule) => (
                <div
                  key={rule.key}
                  className="px-2.5 py-1.5 rounded-lg bg-surface-primary border border-surface-border flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-mono text-[11px] font-semibold text-brand-primary">
                      {rule.key}
                    </div>
                    <div className="text-[10px] text-dialog-text-muted">{rule.note}</div>
                  </div>
                  <div
                    className="text-sm font-semibold text-surface-text"
                    style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                  >
                    {rule.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-dialog-footer-bg border-t border-dialog-footer-border flex items-center justify-between text-[11px] text-dialog-text-muted">
          <span>Click any keycap above to insert its Bangla glyph directly at your cursor.</span>
          <button
            type="button"
            onClick={() => setKeyboardDialogOpen(false)}
            className="px-3.5 py-1 rounded bg-brand-primary text-white font-semibold hover:bg-brand-primary-hover cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
