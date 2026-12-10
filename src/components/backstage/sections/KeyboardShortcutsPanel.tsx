import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Keyboard,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  COMMAND_SHORTCUT_CATALOG,
  DEFAULT_KEY_BINDINGS,
  SHORTCUT_CATEGORIES,
  ShortcutCategory,
  ShortcutCommandDef,
  findConflictingCommand,
  formatKeyComboFromEvent,
  getShortcutCommandDef,
  isValidCustomShortcutCombo,
  normalizeKeyCombo,
} from '../../../lib/keyboardShortcuts';
import { useDocumentStore } from '../../../store/documentStore';

interface KeyboardShortcutsPanelProps {
  onShowToast: (msg: string) => void;
}

interface PendingConflict {
  targetCommandId: string;
  combo: string;
  conflictingCommand: ShortcutCommandDef;
}

export const KeyboardShortcutsPanel: React.FC<KeyboardShortcutsPanelProps> = ({
  onShowToast,
}) => {
  const {
    keyBindings,
    setKeyBinding,
    resetKeyBinding,
    resetAllKeyBindings,
  } = useDocumentStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ShortcutCategory>('All');
  const [capturingCommandId, setCapturingCommandId] = useState<string | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [pendingConflict, setPendingConflict] = useState<PendingConflict | null>(null);

  useEffect(() => {
    if (!capturingCommandId) return;

    const handleCaptureKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        setCapturingCommandId(null);
        setPendingConflict(null);
        setValidationMessage(null);
        return;
      }

      if (
        (e.key === 'Backspace' || e.key === 'Delete') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.shiftKey
      ) {
        setKeyBinding(capturingCommandId, '');
        const def = getShortcutCommandDef(capturingCommandId);
        onShowToast(`Cleared shortcut for "${def?.label || capturingCommandId}".`);
        setCapturingCommandId(null);
        setPendingConflict(null);
        setValidationMessage(null);
        return;
      }

      const combo = formatKeyComboFromEvent(e);
      if (!combo) return;

      if (!isValidCustomShortcutCombo(e, combo)) {
        setValidationMessage(
          'Shortcuts must include Ctrl, Alt, or a Function key (F1–F12) so regular typing stays unaffected.'
        );
        setPendingConflict(null);
        return;
      }

      setValidationMessage(null);
      const conflict = findConflictingCommand(keyBindings, combo, capturingCommandId);
      if (conflict) {
        setPendingConflict({
          targetCommandId: capturingCommandId,
          combo,
          conflictingCommand: conflict,
        });
        return;
      }

      setKeyBinding(capturingCommandId, combo);
      const def = getShortcutCommandDef(capturingCommandId);
      onShowToast(`Shortcut for "${def?.label || capturingCommandId}" set to ${combo}.`);
      setCapturingCommandId(null);
      setPendingConflict(null);
    };

    window.addEventListener('keydown', handleCaptureKeyDown, true);
    return () => window.removeEventListener('keydown', handleCaptureKeyDown, true);
  }, [capturingCommandId, keyBindings, onShowToast, setKeyBinding]);

  const filteredCommands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COMMAND_SHORTCUT_CATALOG.filter((cmd) => {
      if (selectedCategory !== 'All' && cmd.category !== selectedCategory) return false;
      if (!q) return true;
      const bound = (keyBindings[cmd.id] || '').toLowerCase();
      return (
        cmd.label.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.category.toLowerCase().includes(q) ||
        bound.includes(q)
      );
    });
  }, [keyBindings, searchQuery, selectedCategory]);

  const customizedCount = useMemo(
    () =>
      COMMAND_SHORTCUT_CATALOG.filter(
        (cmd) =>
          normalizeKeyCombo(keyBindings[cmd.id] ?? '') !==
          normalizeKeyCombo(DEFAULT_KEY_BINDINGS[cmd.id] ?? '')
      ).length,
    [keyBindings]
  );

  const capturingCommand = capturingCommandId ? getShortcutCommandDef(capturingCommandId) : null;
  const conflictTargetDef = pendingConflict
    ? getShortcutCommandDef(pendingConflict.targetCommandId)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-2">
        <div className="flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-brand-primary" />
          <h3 className="font-bold text-sm text-surface-text">Customize Keyboard Shortcuts</h3>
          {customizedCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand-primary/10 text-brand-primary border border-brand-primary/20">
              {customizedCount} customized
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            resetAllKeyBindings();
            setCapturingCommandId(null);
            setPendingConflict(null);
            setValidationMessage(null);
            onShowToast('All keyboard shortcuts restored to Signet Word defaults.');
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-xs text-surface-text transition cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset All Shortcuts</span>
        </button>
      </div>

      <p className="text-xs text-surface-text-muted">
        Click any command row and press a new key combination (e.g. <kbd className="px-1 py-0.5 rounded bg-surface-secondary border border-surface-border font-mono text-[10px]">Ctrl+Alt+B</kbd>) to rebind it immediately. Press <kbd className="px-1 py-0.5 rounded bg-surface-secondary border border-surface-border font-mono text-[10px]">Delete</kbd> to clear a shortcut or <kbd className="px-1 py-0.5 rounded bg-surface-secondary border border-surface-border font-mono text-[10px]">Esc</kbd> to cancel.
      </p>

      {/* Search & Category Filter */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-surface-text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search commands or shortcuts (e.g. Bold, Ctrl+B)..."
            className="w-full pl-8 pr-7 py-1.5 rounded border border-input-border bg-input-bg text-input-text text-xs focus:border-brand-primary focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear shortcut search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-surface-text-muted hover:text-surface-text cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value as 'All' | ShortcutCategory)}
          aria-label="Filter shortcut category"
          className="bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
        >
          <option value="All">All Categories ({COMMAND_SHORTCUT_CATALOG.length})</option>
          {SHORTCUT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Active Capture Prompt */}
      {capturingCommand && !pendingConflict && (
        <div
          data-testid="shortcut-capture-banner"
          className="p-3 rounded-lg border border-brand-primary/40 bg-brand-primary/10 text-xs flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Keyboard className="w-4 h-4 text-brand-primary shrink-0 animate-pulse" />
            <span className="text-surface-text">
              Press a new key combination for <strong>{capturingCommand.label}</strong> (Esc to cancel, Delete to unbind).
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setCapturingCommandId(null);
              setValidationMessage(null);
            }}
            className="px-2 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-[11px] font-medium text-surface-text cursor-pointer shrink-0"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Invalid Key Combo Hint */}
      {validationMessage && (
        <div
          role="status"
          className="p-2.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{validationMessage}</span>
        </div>
      )}

      {/* Conflict Warning Banner */}
      {pendingConflict && conflictTargetDef && (
        <div
          role="alert"
          data-testid="shortcut-conflict-warning"
          className="p-3 rounded-lg border border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 text-xs flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-semibold">
                Shortcut conflict: <span className="font-mono">{pendingConflict.combo}</span> is already assigned to{' '}
                &ldquo;{pendingConflict.conflictingCommand.label}&rdquo; ({pendingConflict.conflictingCommand.category}).
              </p>
              <p className="text-[11px] opacity-85">
                Press a different key combination, or reassign {pendingConflict.combo} to &ldquo;{conflictTargetDef.label}&rdquo;.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="shortcut-conflict-reassign"
              onClick={() => {
                setKeyBinding(pendingConflict.targetCommandId, pendingConflict.combo, {
                  replaceConflicts: true,
                });
                onShowToast(
                  `Reassigned ${pendingConflict.combo} from "${pendingConflict.conflictingCommand.label}" to "${conflictTargetDef.label}".`
                );
                setPendingConflict(null);
                setCapturingCommandId(null);
              }}
              className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold transition cursor-pointer"
            >
              Reassign to {conflictTargetDef.label}
            </button>
            <button
              type="button"
              data-testid="shortcut-conflict-cancel"
              onClick={() => {
                setPendingConflict(null);
                setCapturingCommandId(null);
              }}
              className="px-2.5 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-[11px] font-medium text-surface-text cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Commands Table */}
      <div className="border border-surface-border rounded-lg overflow-hidden bg-surface-primary">
        <div className="max-h-[420px] overflow-y-auto">
          <table data-testid="shortcuts-table" className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 z-10 bg-surface-secondary border-b border-surface-border text-[11px] text-surface-text-muted uppercase tracking-wider">
              <tr>
                <th className="py-2 px-3 font-semibold">Command</th>
                <th className="py-2 px-3 font-semibold w-36">Category</th>
                <th className="py-2 px-3 font-semibold w-44">Current Shortcut</th>
                <th className="py-2 px-3 font-semibold w-28 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filteredCommands.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-surface-text-muted">
                    No matching commands found.
                  </td>
                </tr>
              ) : (
                filteredCommands.map((cmd) => {
                  const currentCombo = keyBindings[cmd.id] ?? '';
                  const defaultCombo = DEFAULT_KEY_BINDINGS[cmd.id] ?? '';
                  const isCapturing = capturingCommandId === cmd.id;
                  const isModified =
                    normalizeKeyCombo(currentCombo) !== normalizeKeyCombo(defaultCombo);

                  return (
                    <tr
                      key={cmd.id}
                      data-shortcut-command-id={cmd.id}
                      onClick={() => {
                        setCapturingCommandId(cmd.id);
                        setPendingConflict(null);
                        setValidationMessage(null);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isCapturing
                          ? 'bg-brand-primary/10 ring-1 ring-inset ring-brand-primary'
                          : 'hover:bg-surface-hover'
                      }`}
                    >
                      <td className="py-2 px-3 align-middle">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-surface-text">{cmd.label}</span>
                          {isModified && (
                            <span
                              className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-brand-primary/15 text-brand-primary"
                              title={`Default: ${defaultCombo || 'Unassigned'}`}
                            >
                              Custom
                            </span>
                          )}
                        </div>
                        <div className="text-[10.5px] text-surface-text-muted truncate max-w-md">
                          {cmd.description}
                        </div>
                      </td>
                      <td className="py-2 px-3 align-middle">
                        <span className="inline-block px-2 py-0.5 rounded bg-surface-secondary text-surface-text-muted text-[10px] font-medium">
                          {cmd.category}
                        </span>
                      </td>
                      <td className="py-2 px-3 align-middle" data-shortcut-value={currentCombo}>
                        {isCapturing ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-brand-primary text-brand-primary-text font-medium text-[11px] animate-pulse">
                            Press new key...
                          </span>
                        ) : currentCombo ? (
                          <kbd className="inline-block px-2 py-0.5 rounded border border-surface-border bg-surface-secondary text-surface-text font-mono text-[11px] shadow-2xs">
                            {currentCombo}
                          </kbd>
                        ) : (
                          <span className="text-[11px] italic text-surface-text-muted">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 align-middle text-right">
                        <div className="inline-flex items-center gap-1">
                          {currentCombo && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setKeyBinding(cmd.id, '');
                                setCapturingCommandId(null);
                                setPendingConflict(null);
                                onShowToast(`Cleared shortcut for "${cmd.label}".`);
                              }}
                              title="Unbind shortcut"
                              className="px-1.5 py-0.5 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-[10px] text-surface-text-muted hover:text-surface-text cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                          {isModified && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                resetKeyBinding(cmd.id);
                                setCapturingCommandId(null);
                                setPendingConflict(null);
                                onShowToast(`Reset "${cmd.label}" to default.`);
                              }}
                              title={`Reset to default (${defaultCombo || 'Unassigned'})`}
                              className="px-1.5 py-0.5 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-[10px] text-brand-primary font-medium cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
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

      <div className="text-[11px] text-surface-text-muted flex items-center justify-between">
        <span>
          Showing {filteredCommands.length} of {COMMAND_SHORTCUT_CATALOG.length} commands
        </span>
        <span>All bindings are automatically saved to this browser/device</span>
      </div>
    </div>
  );
};
