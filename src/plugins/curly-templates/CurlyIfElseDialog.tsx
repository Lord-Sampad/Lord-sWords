import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GitBranch, X, Check, ChevronDown } from 'lucide-react';
import { useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { usePluginStore } from '../../store/pluginStore';
import { useDocumentStore } from '../../store/documentStore';
import { getActiveDocumentHtml } from './CurlyExportHelper';

interface CurlyIfElseDialogProps {
  onInsertText: (text: string) => void;
}

const OPERATORS = [
  { id: '==', label: 'Equals (==)', unary: false },
  { id: '!=', label: 'Not equal to (!=)', unary: false },
  { id: 'contains', label: 'Contains text', unary: false },
  { id: 'not_contains', label: 'Does not contain', unary: false },
  { id: '>', label: 'Greater than (>)', unary: false },
  { id: '<', label: 'Less than (<)', unary: false },
  { id: '>=', label: 'Greater or equal (>=)', unary: false },
  { id: '<=', label: 'Less or equal (<=)', unary: false },
  { id: 'is_empty', label: 'Is empty / blank', unary: true },
  { id: 'not_empty', label: 'Is not empty', unary: true },
  { id: 'is_true', label: 'Is true / checked', unary: true },
  { id: 'is_false', label: 'Is false / unchecked', unary: true },
];

export const CurlyIfElseDialog: React.FC<CurlyIfElseDialogProps> = ({ onInsertText }) => {
  const {
    isIfElseOpen,
    setIfElseOpen,
    tagDefs,
    detectedTags,
    datasetRows,
    tagFormats,
    fillValues,
    upsertTagDef,
    syncTagsFromContent,
  } = useCurlyTemplatesStore();
  const runtime = usePluginStore((s) => s.getCurlyRuntime());
  const docContent = useDocumentStore((s) => s.content);

  const availableTags = useMemo(() => {
    const seenLower = new Set<string>();
    const list: string[] = [];
    const add = (raw: string) => {
      const clean = String(raw || '').trim();
      if (!clean) return;
      const lower = clean.toLowerCase();
      if (!seenLower.has(lower)) {
        seenLower.add(lower);
        list.push(clean);
      }
    };
    for (const t of detectedTags) add(t);
    for (const d of tagDefs) add(d.name);
    for (const row of datasetRows) {
      for (const k of Object.keys(row || {})) add(k);
    }
    for (const k of Object.keys(tagFormats || {})) add(k);
    return list;
  }, [tagDefs, detectedTags, datasetRows, tagFormats]);

  const [field, setField] = useState('Plan');
  const [op, setOp] = useState('==');
  const [compareValue, setCompareValue] = useState('');
  const [thenText, setThenText] = useState('');
  const [elseText, setElseText] = useState('');
  const [isFieldDropdownOpen, setIsFieldDropdownOpen] = useState(false);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isIfElseOpen) {
      setIsFieldDropdownOpen(false);
      return;
    }
    const html = getActiveDocumentHtml() || docContent;
    const synced = syncTagsFromContent(html);
    const candidateTags = Array.from(
      new Set<string>([
        ...synced,
        ...detectedTags,
        ...tagDefs.map((d) => d.name),
      ])
    ).filter(Boolean);
    if (
      candidateTags.length > 0 &&
      !candidateTags.some((t) => t.toLowerCase() === field.toLowerCase())
    ) {
      setField(candidateTags[0]);
    }
    setCompareValue('');
    setThenText('');
    setElseText('');
  }, [isIfElseOpen]);

  useEffect(() => {
    if (!isFieldDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node)
      ) {
        setIsFieldDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isFieldDropdownOpen]);

  if (!isIfElseOpen) return null;

  const isUnary = OPERATORS.find((o) => o.id === op)?.unary ?? false;
  const syntaxPreview = runtime
    ? runtime.formatIfElseToken(field, op, compareValue, thenText, elseText)
    : `{#if ${field} ${op} "${compareValue}"}${thenText}${elseText ? `{#else}${elseText}` : ''}{/if}`;

  const evaluatedPreview = runtime
    ? runtime.renderCurlyTemplate(syntaxPreview, fillValues, { isHtml: false, keepMissing: true })
    : syntaxPreview;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!field.trim()) return;
    upsertTagDef({ name: field.trim(), label: field.trim(), type: 'text', defaultValue: '' });
    onInsertText(syntaxPreview);
    setIfElseOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="curly-ifelse-dialog"
      className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setIfElseOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden text-xs"
      >
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-violet-500" />
            <span className="font-semibold">Insert IF-ELSE Logic Block</span>
          </div>
          <button
            type="button"
            onClick={() => setIfElseOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div ref={dropdownContainerRef} className="relative">
              <label className="block font-semibold mb-1">Condition Tag</label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  data-testid="curly-if-field"
                  value={field}
                  onFocus={() => {
                    if (availableTags.length > 0) setIsFieldDropdownOpen(true);
                  }}
                  onClick={() => {
                    if (availableTags.length > 0) setIsFieldDropdownOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsFieldDropdownOpen(false);
                    if (e.key === 'ArrowDown' && availableTags.length > 0) {
                      setIsFieldDropdownOpen(true);
                    }
                  }}
                  onChange={(e) => setField(e.target.value)}
                  placeholder="e.g. Tier"
                  className="w-full bg-input-bg border border-input-border rounded pl-2.5 pr-7 py-1.5 font-mono text-input-text focus:border-brand-primary focus:outline-none"
                />
                <button
                  type="button"
                  data-testid="curly-if-field-dropdown-btn"
                  aria-label="Toggle available tags dropdown"
                  aria-expanded={isFieldDropdownOpen}
                  onClick={() => setIsFieldDropdownOpen((prev) => !prev)}
                  className="absolute right-1 p-1 rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isFieldDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
              {isFieldDropdownOpen && (
                <div
                  role="listbox"
                  data-testid="curly-if-tags-dropdown"
                  className="absolute left-0 right-0 top-full mt-1 max-h-48 overflow-y-auto rounded-lg border border-dialog-border bg-dialog-bg shadow-2xl py-1 z-30"
                >
                  {availableTags.length === 0 ? (
                    <div className="px-2.5 py-2 text-[11px] text-dialog-text-muted italic">
                      No tags detected in document yet.
                    </div>
                  ) : (
                    availableTags.map((t) => {
                      const isSelected = t.toLowerCase() === field.trim().toLowerCase();
                      return (
                        <button
                          key={t}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          data-curly-if-tag-option={t}
                          onClick={() => {
                            setField(t);
                            setIsFieldDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left font-mono text-[11px] cursor-pointer transition ${
                            isSelected
                              ? 'bg-brand-primary/15 text-brand-primary font-semibold'
                              : 'text-dialog-text hover:bg-surface-hover'
                          }`}
                        >
                          <span className="truncate">{`{{${t}}}`}</span>
                          {isSelected && <Check className="w-3 h-3 shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold mb-1">Comparison</label>
              <select
                data-testid="curly-if-op"
                value={op}
                onChange={(e) => setOp(e.target.value)}
                className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
              >
                {OPERATORS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">Compare Value</label>
              <input
                type="text"
                data-testid="curly-if-value"
                disabled={isUnary}
                value={isUnary ? '' : compareValue}
                onChange={(e) => setCompareValue(e.target.value)}
                placeholder={isUnary ? '(Not required)' : 'e.g. VIP'}
                className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <label className="font-semibold shrink-0 pt-0.5">IF Condition Is True (THEN)</label>
              {availableTags.length > 0 && (
                <div className="flex flex-wrap justify-end gap-1 max-h-14 overflow-y-auto">
                  {availableTags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setThenText((p) => `${p}{{${t}}}`)}
                      className="px-1.5 py-0.5 rounded bg-amber-100/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-mono text-[10px] cursor-pointer"
                    >
                      +{`{{${t}}}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <textarea
              rows={2}
              data-testid="curly-if-then"
              value={thenText}
              onChange={(e) => setThenText(e.target.value)}
              placeholder="Text or {{tags}} shown when condition matches..."
              className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <label className="font-semibold shrink-0 pt-0.5">Otherwise (ELSE, Optional)</label>
              {availableTags.length > 0 && (
                <div className="flex flex-wrap justify-end gap-1 max-h-14 overflow-y-auto">
                  {availableTags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setElseText((p) => `${p}{{${t}}}`)}
                      className="px-1.5 py-0.5 rounded bg-amber-100/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-mono text-[10px] cursor-pointer"
                    >
                      +{`{{${t}}}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <textarea
              rows={2}
              data-testid="curly-if-else"
              value={elseText}
              onChange={(e) => setElseText(e.target.value)}
              placeholder="Text or {{tags}} shown when condition does not match..."
              className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
            />
          </div>

          {/* Live Syntax Preview */}
          <div className="p-2.5 rounded-lg bg-dialog-panel-bg border border-dialog-panel-border space-y-1">
            <div className="text-[10px] font-semibold uppercase text-dialog-text-muted">
              Generated Logic Syntax
            </div>
            <code className="block font-mono text-[11px] text-violet-700 dark:text-violet-300 break-all">
              {syntaxPreview}
            </code>
            <div className="text-[10.5px] text-dialog-text-muted pt-1 border-t border-dialog-border">
              Current Record Result: <span className="font-medium text-dialog-text">{evaluatedPreview || '(empty)'}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-dialog-border flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIfElseOpen(false)}
              className="px-3.5 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg text-dialog-btn-secondary-text cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="curly-if-insert-btn"
              className="px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Insert IF-ELSE</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
