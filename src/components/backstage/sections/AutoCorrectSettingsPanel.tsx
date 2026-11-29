import React, { useState, useRef, useMemo } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Download,
  RotateCcw,
  Check,
  X,
  Search,
  Sparkles,
  FileUp,
} from 'lucide-react';
import { AutoCorrectRule, useDocumentStore } from '../../../store/documentStore';
import { parseImportedAutoCorrectRules } from '../../../lib/autoCorrectUtils';

interface AutoCorrectSettingsPanelProps {
  onShowToast: (msg: string) => void;
}

export const AutoCorrectSettingsPanel: React.FC<AutoCorrectSettingsPanelProps> = ({
  onShowToast,
}) => {
  const {
    autoCorrectRules,
    isAutoCorrectEnabled,
    setAutoCorrectEnabled,
    addAutoCorrectRule,
    updateAutoCorrectRule,
    deleteAutoCorrectRule,
    importAutoCorrectRules,
    resetAutoCorrectRules,
  } = useDocumentStore();

  const [newTrigger, setNewTrigger] = useState('');
  const [newReplacement, setNewReplacement] = useState('');
  const [newMatchCase, setNewMatchCase] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editTrigger, setEditTrigger] = useState('');
  const [editReplacement, setEditReplacement] = useState('');
  const [editMatchCase, setEditMatchCase] = useState(false);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredRulesWithIndex = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return autoCorrectRules
      .map((rule, idx) => ({ rule, idx }))
      .filter(({ rule }) => {
        if (!q) return true;
        return (
          rule.trigger.toLowerCase().includes(q) ||
          rule.replacement.toLowerCase().includes(q)
        );
      });
  }, [autoCorrectRules, searchTerm]);

  const activeCount = useMemo(
    () => autoCorrectRules.filter((r) => r.enabled !== false).length,
    [autoCorrectRules]
  );

  const handleAddRule = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trig = newTrigger.trim();
    if (!trig) {
      onShowToast('Please enter a trigger word or abbreviation (e.g. "btw").');
      return;
    }
    if (/\s/.test(trig)) {
      onShowToast('Trigger abbreviations cannot contain spaces.');
      return;
    }
    if (!newReplacement) {
      onShowToast('Please enter a replacement text or expansion.');
      return;
    }
    if (trig === newReplacement) {
      onShowToast('Trigger and replacement cannot be identical.');
      return;
    }

    const exists = autoCorrectRules.some((r) =>
      newMatchCase || r.matchCase
        ? r.trigger === trig
        : r.trigger.toLowerCase() === trig.toLowerCase()
    );
    addAutoCorrectRule({
      trigger: trig,
      replacement: newReplacement,
      enabled: true,
      matchCase: newMatchCase,
    });
    setNewTrigger('');
    setNewReplacement('');
    setNewMatchCase(false);
    onShowToast(
      exists
        ? `Updated AutoCorrect rule for "${trig}".`
        : `Added AutoCorrect rule: "${trig}" → "${newReplacement.split('\n')[0]}".`
    );
  };

  const startEdit = (idx: number, rule: AutoCorrectRule) => {
    setEditingIdx(idx);
    setEditTrigger(rule.trigger);
    setEditReplacement(rule.replacement);
    setEditMatchCase(Boolean(rule.matchCase));
  };

  const cancelEdit = () => {
    setEditingIdx(null);
    setEditTrigger('');
    setEditReplacement('');
    setEditMatchCase(false);
  };

  const saveEdit = (idx: number) => {
    const trig = editTrigger.trim();
    if (!trig || /\s/.test(trig)) {
      onShowToast('Trigger must be a non-empty word/symbol without spaces.');
      return;
    }
    if (!editReplacement) {
      onShowToast('Replacement text cannot be empty.');
      return;
    }
    if (trig === editReplacement) {
      onShowToast('Trigger and replacement cannot be identical.');
      return;
    }

    const existing = autoCorrectRules[idx];
    updateAutoCorrectRule(idx, {
      trigger: trig,
      replacement: editReplacement,
      enabled: existing?.enabled !== false,
      matchCase: editMatchCase,
    });
    cancelEdit();
    onShowToast(`Saved AutoCorrect rule for "${trig}".`);
  };

  const handleToggleRuleEnabled = (idx: number, rule: AutoCorrectRule) => {
    updateAutoCorrectRule(idx, {
      ...rule,
      enabled: rule.enabled === false,
    });
  };

  const handleImportSubmit = () => {
    const parsed = parseImportedAutoCorrectRules(importText);
    if (parsed.length === 0) {
      onShowToast(
        'No valid rules found. Use JSON or lines like "btw -> by the way".'
      );
      return;
    }
    const res = importAutoCorrectRules(parsed, importMode);
    setImportText('');
    setIsImportOpen(false);
    onShowToast(
      importMode === 'replace'
        ? `Replaced AutoCorrect list with ${res.added} imported rule(s).`
        : `Imported AutoCorrect rules: ${res.added} added, ${res.updated} updated.`
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      const parsed = parseImportedAutoCorrectRules(content);
      if (parsed.length === 0) {
        onShowToast('No valid rules found in selected file.');
        return;
      }
      const res = importAutoCorrectRules(parsed, importMode);
      setIsImportOpen(false);
      onShowToast(
        importMode === 'replace'
          ? `Imported ${res.added} rule(s) from ${file.name}.`
          : `Imported from ${file.name}: ${res.added} added, ${res.updated} updated.`
      );
    } catch {
      onShowToast('Failed to read rules file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportRules = () => {
    try {
      const json = JSON.stringify(autoCorrectRules, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'signet-word-autocorrect-rules.json';
      a.click();
      URL.revokeObjectURL(url);
      onShowToast(`Exported ${autoCorrectRules.length} AutoCorrect rule(s).`);
    } catch {
      onShowToast('Could not export AutoCorrect rules.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Performance Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-surface-primary border border-surface-border">
        <div className="space-y-1">
          <label className="flex items-center gap-2.5 text-xs font-semibold text-surface-text cursor-pointer">
            <input
              type="checkbox"
              checked={isAutoCorrectEnabled}
              onChange={(e) => {
                setAutoCorrectEnabled(e.target.checked);
                onShowToast(
                  e.target.checked
                    ? 'AutoCorrect & Text Expansion enabled.'
                    : 'AutoCorrect disabled for maximum typing speed.'
                );
              }}
              className="rounded text-brand-primary w-4 h-4 cursor-pointer"
            />
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
              Replace text as you type (AutoCorrect & Text Expansion)
            </span>
          </label>
          <p className="text-[11px] text-surface-text-muted pl-6">
            Automatically expands abbreviations and fixes typos after space, punctuation, or Enter. Uncheck this option if typing feels sluggish on your system.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${
              isAutoCorrectEnabled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
            }`}
          >
            {isAutoCorrectEnabled ? `Active · ${activeCount} rules` : 'Disabled'}
          </span>
        </div>
      </div>

      {/* Add New Rule Form */}
      <form
        onSubmit={handleAddRule}
        className="p-3.5 rounded-lg bg-surface-primary/60 border border-surface-border space-y-3"
      >
        <div className="text-[11px] font-semibold text-surface-text uppercase tracking-wider">
          Add Replacement Rule
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start">
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-surface-text-muted mb-1">
              Replace (Trigger)
            </label>
            <input
              type="text"
              value={newTrigger}
              onChange={(e) => setNewTrigger(e.target.value)}
              placeholder="e.g. btw or sig"
              className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text font-mono focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div className="sm:col-span-6">
            <label className="block text-[11px] font-medium text-surface-text-muted mb-1">
              With (Expansion / Multi-line supported)
            </label>
            <textarea
              rows={2}
              value={newReplacement}
              onChange={(e) => setNewReplacement(e.target.value)}
              placeholder="e.g. by the way (or multi-line signature)"
              className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none resize-y leading-snug"
            />
          </div>
          <div className="sm:col-span-2 flex sm:flex-col justify-between sm:items-stretch gap-2 sm:pt-5">
            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
            <label
              className="flex items-center gap-1.5 text-[11px] text-surface-text-muted cursor-pointer select-none"
              title="Only replace when capitalization matches exact trigger"
            >
              <input
                type="checkbox"
                checked={newMatchCase}
                onChange={(e) => setNewMatchCase(e.target.checked)}
                className="rounded text-brand-primary"
              />
              <span>Exact case</span>
            </label>
          </div>
        </div>
      </form>

      {/* Search & Import/Export/Reset Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-surface-text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter rules..."
            className="w-full bg-input-bg border border-input-border rounded pl-8 pr-3 py-1 text-xs text-input-text focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsImportOpen((v) => !v)}
            className={`px-2.5 py-1 rounded border text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
              isImportOpen
                ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                : 'border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={handleExportRules}
            className="px-2.5 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetAutoCorrectRules();
              cancelEdit();
              onShowToast('AutoCorrect rules restored to defaults.');
            }}
            className="px-2.5 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text-muted hover:text-surface-text text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Defaults</span>
          </button>
        </div>
      </div>

      {/* Collapsible Import Drawer */}
      {isImportOpen && (
        <div className="p-3.5 rounded-lg border border-brand-primary/40 bg-brand-primary/5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-surface-text">
              Import AutoCorrect Rules
            </span>
            <div className="flex items-center gap-3 text-[11px] text-surface-text">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="ac-import-mode"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                />
                <span>Merge with existing</span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="ac-import-mode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                />
                <span>Replace all</span>
              </label>
            </div>
          </div>

          <textarea
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={`Paste JSON array or lines like:\nomw -> on my way\nsig -> Best regards,\\nAlex Rivera\naddr = 123 Market St, Suite 400`}
            className="w-full bg-input-bg border border-input-border rounded p-2 text-xs text-input-text font-mono focus:border-brand-primary focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.txt,.csv,.tsv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text text-[11px] font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <FileUp className="w-3.5 h-3.5 text-brand-primary" />
                <span>Load from .json / .txt / .csv file...</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsImportOpen(false)}
                className="px-2.5 py-1 rounded text-[11px] text-surface-text-muted hover:text-surface-text hover:bg-surface-hover cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportSubmit}
                className="px-3 py-1 rounded bg-brand-primary hover:bg-brand-primary-hover text-white text-[11px] font-semibold cursor-pointer"
              >
                Apply Import
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rules Table */}
      <div className="border border-surface-border rounded-lg overflow-hidden bg-surface-primary">
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-surface-hover/70 sticky top-0 z-10 border-b border-surface-border text-[11px] text-surface-text-muted">
              <tr>
                <th className="py-2 px-2.5 w-10 text-center font-semibold">On</th>
                <th className="py-2 px-2.5 w-32 font-semibold">Replace</th>
                <th className="py-2 px-2.5 font-semibold">With</th>
                <th className="py-2 px-2.5 w-20 text-center font-semibold">Case</th>
                <th className="py-2 px-2.5 w-24 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filteredRulesWithIndex.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-xs text-surface-text-muted"
                  >
                    {autoCorrectRules.length === 0
                      ? 'No AutoCorrect rules configured yet. Add one above or import a rule set.'
                      : 'No rules match your filter.'}
                  </td>
                </tr>
              ) : (
                filteredRulesWithIndex.map(({ rule, idx }) => {
                  const isEditing = editingIdx === idx;
                  const isRuleOn = rule.enabled !== false;

                  if (isEditing) {
                    return (
                      <tr key={`edit-${idx}`} className="bg-brand-primary/5">
                        <td className="py-2 px-2.5 text-center align-top pt-2.5">
                          <input
                            type="checkbox"
                            checked={isRuleOn}
                            onChange={() => handleToggleRuleEnabled(idx, rule)}
                            className="rounded text-brand-primary cursor-pointer"
                          />
                        </td>
                        <td className="py-2 px-2.5 align-top">
                          <input
                            type="text"
                            value={editTrigger}
                            onChange={(e) => setEditTrigger(e.target.value)}
                            className="w-full bg-input-bg border border-brand-primary rounded px-2 py-1 text-xs font-mono text-input-text focus:outline-none"
                          />
                        </td>
                        <td className="py-2 px-2.5 align-top">
                          <textarea
                            rows={Math.min(4, Math.max(1, editReplacement.split('\n').length))}
                            value={editReplacement}
                            onChange={(e) => setEditReplacement(e.target.value)}
                            className="w-full bg-input-bg border border-brand-primary rounded px-2 py-1 text-xs text-input-text focus:outline-none resize-y"
                          />
                        </td>
                        <td className="py-2 px-2.5 text-center align-top pt-2.5">
                          <label className="inline-flex items-center gap-1 text-[10.5px] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editMatchCase}
                              onChange={(e) => setEditMatchCase(e.target.checked)}
                              className="rounded text-brand-primary"
                            />
                            <span>Exact</span>
                          </label>
                        </td>
                        <td className="py-2 px-2.5 text-right align-top pt-2">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => saveEdit(idx)}
                              title="Save changes"
                              className="p-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              title="Cancel editing"
                              className="p-1 rounded bg-surface-hover hover:bg-surface-border text-surface-text cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={`${rule.trigger}-${idx}`}
                      className={`hover:bg-surface-hover/50 transition-colors ${
                        !isRuleOn ? 'opacity-50' : ''
                      }`}
                    >
                      <td className="py-2 px-2.5 text-center align-top pt-2.5">
                        <input
                          type="checkbox"
                          checked={isRuleOn}
                          onChange={() => handleToggleRuleEnabled(idx, rule)}
                          className="rounded text-brand-primary cursor-pointer"
                          title={isRuleOn ? 'Disable rule' : 'Enable rule'}
                        />
                      </td>
                      <td className="py-2 px-2.5 align-top font-mono font-semibold text-brand-primary break-all">
                        {rule.trigger}
                      </td>
                      <td className="py-2 px-2.5 align-top text-surface-text whitespace-pre-wrap break-words max-w-md">
                        {rule.replacement}
                      </td>
                      <td className="py-2 px-2.5 text-center align-top">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-surface-hover text-surface-text-muted">
                          {rule.matchCase ? 'Exact' : 'Smart'}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-right align-top">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(idx, rule)}
                            title="Edit rule"
                            className="p-1 rounded text-surface-text-muted hover:text-brand-primary hover:bg-surface-hover cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteAutoCorrectRule(idx);
                              if (editingIdx === idx) cancelEdit();
                              onShowToast(`Deleted AutoCorrect rule "${rule.trigger}".`);
                            }}
                            title="Delete rule"
                            className="p-1 rounded text-surface-text-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
