import React, { useEffect, useMemo, useState } from 'react';
import { X, ArrowLeftRight, Copy, Check, Grid3X3 } from 'lucide-react';
import { useBanglaTypingStore } from '../../store/banglaTypingStore';
import { usePluginStore } from '../../store/pluginStore';
import { useDocumentStore } from '../../store/documentStore';

interface BanglaToolsDialogsProps {
  selectedText?: string;
  onInsertText: (text: string, applyFont?: string) => void;
  onReplaceSelectionText?: (text: string, applyFont?: string) => void;
}

export const BanglaConjunctsDialog: React.FC<BanglaToolsDialogsProps> = ({
  onInsertText,
}) => {
  const {
    isConjunctsDialogOpen,
    setConjunctsDialogOpen,
    activeBanglaFont,
  } = useBanglaTypingStore();
  const runtime = usePluginStore((s) => s.getBanglaRuntime());
  const [tab, setTab] = useState<'conjuncts' | 'vowels' | 'symbols'>('conjuncts');

  if (!isConjunctsDialogOpen) return null;

  const conjuncts = runtime?.BANGLA_CONJUNCTS || [];
  const vowels = runtime?.BANGLA_VOWELS_AND_SIGNS || [];
  const symbols = [
    { glyph: '।', label: 'Dari (দাঁড়ি)' },
    { glyph: '॥', label: 'Double Dari' },
    { glyph: '৳', label: 'Taka Sign' },
    { glyph: '্', label: 'Hasanta / Virama' },
    { glyph: 'ং', label: 'Anusvara (ং)' },
    { glyph: 'ঃ', label: 'Visarga (ঃ)' },
    { glyph: 'ঁ', label: 'Chandrabindu (ঁ)' },
    { glyph: 'ৎ', label: 'Khanda Ta (ৎ)' },
    { glyph: 'ড়', label: 'Rra (ড়)' },
    { glyph: 'ঢ়', label: 'Rha (ঢ়)' },
    { glyph: 'য়', label: 'Yya (য়)' },
    { glyph: '\u200D', label: 'ZWJ (র‍্য)' },
    { glyph: '\u200C', label: 'ZWNJ' },
    ...['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'].map((d, i) => ({
      glyph: d,
      label: `Digit ${i}`,
    })),
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="bangla-conjuncts-dialog"
      className="fixed inset-0 z-[110] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setConjunctsDialogOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Grid3X3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="font-semibold text-xs">Bangla Conjuncts, Vowels &amp; Marks (যুক্তাক্ষর ও চিহ্ন)</span>
          </div>
          <button
            type="button"
            onClick={() => setConjunctsDialogOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2 bg-dialog-panel-bg border-b border-dialog-border flex items-center gap-1.5 text-xs">
          {[
            { id: 'conjuncts', label: 'Conjuncts (যুক্তাক্ষর)' },
            { id: 'vowels', label: 'Vowels & Kars (স্বর ও কার)' },
            { id: 'symbols', label: 'Digits & Marks (০-৯, ।, ৳)' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as any)}
              className={`px-3 py-1 rounded-md border font-medium cursor-pointer transition ${
                tab === item.id
                  ? 'bg-brand-primary text-white border-brand-primary'
                  : 'bg-surface-primary border-surface-border text-surface-text hover:bg-surface-hover'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-2">
          {tab === 'conjuncts' &&
            conjuncts.map((c) => (
              <button
                key={c.glyph}
                type="button"
                data-testid={`bangla-conjunct-${c.glyph}`}
                onClick={() => onInsertText(c.glyph, activeBanglaFont)}
                className="p-2.5 rounded-lg border border-surface-border bg-surface-primary hover:border-brand-primary hover:bg-surface-hover text-left transition cursor-pointer flex items-center justify-between gap-2"
              >
                <span
                  className="text-xl font-semibold text-surface-text"
                  style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                >
                  {c.glyph}
                </span>
                <div className="text-right min-w-0">
                  <div className="font-mono text-[10px] font-semibold text-brand-primary truncate">
                    {c.avro}
                  </div>
                  <div className="text-[9.5px] text-dialog-text-muted truncate">{c.formula}</div>
                </div>
              </button>
            ))}

          {tab === 'vowels' &&
            vowels.map((v) => (
              <div
                key={v.glyph}
                className="p-2 rounded-lg border border-surface-border bg-surface-primary space-y-1.5"
              >
                <div className="flex items-center justify-between text-[10px] text-dialog-text-muted">
                  <span>{v.name}</span>
                  <span className="font-mono text-brand-primary font-semibold">{v.keyHint}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onInsertText(v.glyph, activeBanglaFont)}
                    className="flex-1 py-1 rounded border border-surface-border bg-surface-secondary hover:border-brand-primary font-semibold text-base cursor-pointer"
                    style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                  >
                    {v.glyph}
                  </button>
                  {v.kar && (
                    <button
                      type="button"
                      onClick={() => onInsertText(v.kar, activeBanglaFont)}
                      className="flex-1 py-1 rounded border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 font-semibold text-base text-emerald-700 dark:text-emerald-300 cursor-pointer"
                      style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                      title={`Insert kar sign (${v.kar})`}
                    >
                      ক{v.kar}
                    </button>
                  )}
                </div>
              </div>
            ))}

          {tab === 'symbols' &&
            symbols.map((sym, idx) => (
              <button
                key={`${sym.label}-${idx}`}
                type="button"
                onClick={() => onInsertText(sym.glyph, activeBanglaFont)}
                className="p-2.5 rounded-lg border border-surface-border bg-surface-primary hover:border-brand-primary hover:bg-surface-hover flex items-center justify-between cursor-pointer"
              >
                <span
                  className="text-lg font-semibold text-surface-text"
                  style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                >
                  {sym.glyph.trim() ? sym.glyph : '⎵'}
                </span>
                <span className="text-[10px] text-dialog-text-muted">{sym.label}</span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export const BanglaConverterDialog: React.FC<BanglaToolsDialogsProps> = ({
  selectedText,
  onInsertText,
  onReplaceSelectionText,
}) => {
  const {
    isConverterDialogOpen,
    setConverterDialogOpen,
    converterInitialDirection,
    activeBanglaFont,
    useBanglaNumerals,
  } = useBanglaTypingStore();
  const runtime = usePluginStore((s) => s.getBanglaRuntime());

  const [direction, setDirection] = useState<'english_to_bangla' | 'bijoy_to_unicode' | 'unicode_to_bijoy'>(
    converterInitialDirection || 'bijoy_to_unicode'
  );
  const [sourceText, setSourceText] = useState('');
  const [wordOverrides, setWordOverrides] = useState<Record<number, string>>({});
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isConverterDialogOpen) {
      setDirection(converterInitialDirection || 'bijoy_to_unicode');
      if (selectedText && !sourceText) {
        setSourceText(selectedText);
      }
    } else {
      setActiveWordIdx(null);
    }
  }, [isConverterDialogOpen, converterInitialDirection, selectedText]);

  const engTokens = useMemo(() => {
    if (direction !== 'english_to_bangla' || !sourceText) return [];
    return (
      runtime?.tokenizeEnglishToBangla?.(sourceText, {
        useBanglaNumerals,
        limit: 3,
      }) || []
    );
  }, [direction, sourceText, runtime, useBanglaNumerals]);

  if (!isConverterDialogOpen) return null;

  const convertedText =
    direction === 'english_to_bangla'
      ? engTokens
          .map((tok, idx) => (tok.isWord && wordOverrides[idx] ? wordOverrides[idx] : tok.selected))
          .join('')
          .normalize('NFC')
      : direction === 'bijoy_to_unicode'
      ? runtime?.bijoyAnsiToUnicode?.(sourceText) || ''
      : runtime?.unicodeToBijoyAnsi?.(sourceText) || '';

  const wordTokenEntries = engTokens
    .map((tok, idx) => ({ ...tok, idx }))
    .filter((tok) => tok.isWord && tok.candidates.length > 0);
  const resolvedActiveWordIdx =
    activeWordIdx !== null && engTokens[activeWordIdx]?.isWord
      ? activeWordIdx
      : wordTokenEntries[0]?.idx ?? null;
  const activeWordToken =
    resolvedActiveWordIdx !== null ? engTokens[resolvedActiveWordIdx] : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(convertedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="bangla-converter-dialog"
      className="fixed inset-0 z-[110] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setConverterDialogOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="font-semibold text-xs">
              {direction === 'english_to_bangla'
                ? 'English → বাংলা Smart Phonetic Transliteration (3 Pronunciation Options)'
                : 'Bijoy ANSI (SutonnyMJ) ↔ Unicode Converter'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setConverterDialogOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'english_to_bangla', label: 'English → বাংলা', testId: 'bangla-converter-mode-eng' },
                { id: 'bijoy_to_unicode', label: 'Bijoy → Unicode', testId: 'bangla-converter-mode-bijoy' },
                { id: 'unicode_to_bijoy', label: 'Unicode → Bijoy', testId: 'bangla-converter-mode-uni' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-testid={m.testId}
                  onClick={() => {
                    setDirection(m.id as any);
                    setWordOverrides({});
                    setActiveWordIdx(null);
                  }}
                  className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer transition ${
                    direction === m.id
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-surface-primary border-surface-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  {m.label}
                </button>
              ))}
              {direction !== 'english_to_bangla' && (
                <button
                  type="button"
                  data-testid="bangla-converter-swap-btn"
                  onClick={() =>
                    setDirection((d) =>
                      d === 'bijoy_to_unicode' ? 'unicode_to_bijoy' : 'bijoy_to_unicode'
                    )
                  }
                  className="px-2.5 py-1 rounded-md border border-surface-border bg-surface-primary hover:bg-surface-hover font-medium flex items-center gap-1 cursor-pointer"
                  title="Swap Bijoy ↔ Unicode direction"
                >
                  <ArrowLeftRight className="w-3 h-3 text-brand-primary" />
                  <span>Swap</span>
                </button>
              )}
            </div>

            <button
              type="button"
              data-testid="bangla-converter-sample-btn"
              onClick={() => {
                setWordOverrides({});
                setActiveWordIdx(null);
                setSourceText(
                  direction === 'english_to_bangla'
                    ? 'ami bhaat khai | '
                    : direction === 'bijoy_to_unicode'
                    ? 'Avwg evsjvq Mvb MvB|'
                    : 'আমি বাংলায় গান গাই।'
                );
              }}
              className="px-2.5 py-1 rounded border border-surface-border text-dialog-text-muted hover:text-dialog-text cursor-pointer"
            >
              Load Sample
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-semibold text-[11px] text-dialog-text-muted">
                {direction === 'english_to_bangla'
                  ? 'Input (English / Banglish Pronunciation, use | or . for ।)'
                  : direction === 'bijoy_to_unicode'
                  ? 'Input (Bijoy / SutonnyMJ ANSI)'
                  : 'Input (Unicode Bangla)'}
              </label>
              <textarea
                data-testid="bangla-converter-input"
                value={sourceText}
                onChange={(e) => {
                  setSourceText(e.target.value);
                  setWordOverrides({});
                  setActiveWordIdx(null);
                }}
                rows={5}
                placeholder={
                  direction === 'english_to_bangla'
                    ? 'Type in English pronunciation (e.g. ami bhaat khai | )...'
                    : direction === 'bijoy_to_unicode'
                    ? 'Paste SutonnyMJ ANSI text (e.g. Avwg)...'
                    : 'Paste Unicode Bangla text...'
                }
                className="w-full rounded-lg border border-input-border bg-input-bg text-input-text p-2.5 text-xs focus:border-brand-primary focus:outline-none"
                style={
                  direction === 'unicode_to_bijoy'
                    ? { fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }
                    : undefined
                }
              />
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-[11px] text-dialog-text-muted">
                {direction === 'english_to_bangla'
                  ? 'Converted Unicode Bangla (OpenXML Ready)'
                  : direction === 'bijoy_to_unicode'
                  ? 'Converted Unicode Output'
                  : 'Converted Bijoy ANSI Output'}
              </label>
              <textarea
                data-testid="bangla-converter-output"
                value={convertedText}
                readOnly
                rows={5}
                className="w-full rounded-lg border border-input-border bg-surface-secondary text-surface-text p-2.5 text-xs focus:outline-none"
                style={
                  direction !== 'unicode_to_bijoy'
                    ? { fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }
                    : undefined
                }
              />
            </div>
          </div>

          {direction === 'english_to_bangla' && wordTokenEntries.length > 0 && (
            <div
              data-testid="bangla-eng-word-picker"
              className="rounded-lg border border-surface-border bg-surface-primary p-2.5 space-y-2"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10.5px] font-semibold text-dialog-text-muted mr-1">
                  Words:
                </span>
                {wordTokenEntries.map((wt) => {
                  const chosen = wordOverrides[wt.idx] || wt.selected;
                  const isActive = wt.idx === resolvedActiveWordIdx;
                  return (
                    <button
                      key={`${wt.source}-${wt.idx}`}
                      type="button"
                      data-testid={`bangla-eng-word-${wt.idx}`}
                      onClick={() => setActiveWordIdx(wt.idx)}
                      className={`px-2 py-0.5 rounded border text-xs cursor-pointer transition flex items-center gap-1 ${
                        isActive
                          ? 'bg-emerald-600/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold'
                          : 'border-surface-border bg-surface-secondary hover:bg-surface-hover text-surface-text'
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-70">{wt.source}</span>
                      <span>→</span>
                      <span style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}>
                        {chosen}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeWordToken && resolvedActiveWordIdx !== null && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-surface-border/70">
                  <span className="text-[10.5px] font-semibold text-dialog-text-muted mr-1">
                    3 Pronunciation Spellings for &ldquo;{activeWordToken.source}&rdquo;:
                  </span>
                  {activeWordToken.candidates.slice(0, 3).map((cand, cIdx) => {
                    const currentChoice =
                      wordOverrides[resolvedActiveWordIdx] || activeWordToken.selected;
                    const isChosen = cand === currentChoice;
                    return (
                      <button
                        key={`${cand}-${cIdx}`}
                        type="button"
                        data-testid={`bangla-eng-option-${resolvedActiveWordIdx}-${cIdx}`}
                        onClick={() =>
                          setWordOverrides((prev) => ({
                            ...prev,
                            [resolvedActiveWordIdx]: cand,
                          }))
                        }
                        className={`px-2.5 py-1 rounded-md border text-xs cursor-pointer transition flex items-center gap-1.5 ${
                          isChosen
                            ? 'bg-emerald-600 text-white border-emerald-700 font-semibold'
                            : 'bg-surface-secondary border-surface-border hover:border-emerald-500 text-surface-text'
                        }`}
                        style={{ fontFamily: `"${activeBanglaFont}", "Noto Sans Bengali", sans-serif` }}
                      >
                        <span className="font-mono text-[10px] opacity-80">{cIdx + 1}</span>
                        <span>{cand}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 bg-dialog-footer-bg border-t border-dialog-footer-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => void handleCopy()}
            disabled={!convertedText}
            className="px-3 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg text-dialog-btn-secondary-text hover:bg-dialog-btn-secondary-hover flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Output'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="bangla-converter-insert-btn"
              disabled={!convertedText}
              onClick={() => {
                const fontToApply = direction !== 'unicode_to_bijoy' ? activeBanglaFont : undefined;
                if (selectedText && onReplaceSelectionText) {
                  onReplaceSelectionText(convertedText, fontToApply);
                } else {
                  onInsertText(convertedText, fontToApply);
                }
                setConverterDialogOpen(false);
                useDocumentStore.getState().showMessageBox({
                  title: 'Bangla Converter',
                  message: 'Inserted converted Bangla text into your document.',
                  type: 'info',
                });
              }}
              className="px-3.5 py-1.5 rounded bg-brand-primary text-white font-semibold hover:bg-brand-primary-hover cursor-pointer disabled:opacity-40"
            >
              Insert into Document
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
