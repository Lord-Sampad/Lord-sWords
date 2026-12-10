import React, { useMemo, useState } from 'react';
import {
  Crosshair,
  Target,
  AlignCenterVertical,
  RotateCcw,
  X,
  SlidersHorizontal,
  CheckCircle2,
} from 'lucide-react';
import { usePluginStore } from '../../store/pluginStore';
import { useFocusModeStore } from '../../store/focusModeStore';
import { useDocumentStore } from '../../store/documentStore';

export const FocusModeCanvasPill: React.FC = () => {
  const isFocusPluginActive = usePluginStore((s) => s.isPluginActive('focus-typewriter'));
  const focusRuntime = usePluginStore((s) => s.getFocusRuntime());
  const {
    isFocusActive,
    typewriterCentering,
    dimOpacity,
    sessionBaselineWords,
    sessionGoalWords,
    setFocusActive,
    toggleTypewriterCentering,
    setDimOpacity,
    setSessionGoalWords,
    resetSessionBaseline,
  } = useFocusModeStore();

  const wordCount = useDocumentStore((s) => s.metadata.wordCount || 0);
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [goalInput, setGoalInput] = useState(String(sessionGoalWords));

  const metrics = useMemo(() => {
    const base = sessionBaselineWords ?? wordCount;
    if (focusRuntime?.computeWordGoalMetrics) {
      return focusRuntime.computeWordGoalMetrics(wordCount, base, sessionGoalWords);
    }
    const sessionWords = Math.max(0, wordCount - Math.min(wordCount, base));
    const goal = Math.max(10, sessionGoalWords);
    const percent = Math.max(0, Math.min(100, Math.round((sessionWords / goal) * 100)));
    return {
      sessionWords,
      goalWords: goal,
      remainingWords: Math.max(0, goal - sessionWords),
      percent,
      reached: sessionWords >= goal,
      milestoneText: sessionWords >= goal ? 'Goal reached!' : 'In progress',
    };
  }, [focusRuntime, wordCount, sessionBaselineWords, sessionGoalWords]);

  if (!isFocusPluginActive || !isFocusActive) return null;

  const commitGoalInput = () => {
    const num = Math.max(10, Math.round(Number(goalInput) || sessionGoalWords));
    setSessionGoalWords(num);
    setGoalInput(String(num));
    setShowGoalEditor(false);
  };

  return (
    <div
      data-testid="focus-mode-canvas-pill"
      className="sticky top-2.5 z-30 mx-auto mb-2 px-3 py-1.5 rounded-full border border-indigo-500/30 bg-surface-primary/92 backdrop-blur-md shadow-lg flex items-center gap-2.5 text-[11px] text-surface-text no-print max-w-[96%] flex-wrap justify-center"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400">
        <Crosshair className="w-3.5 h-3.5" />
        <span>Focus</span>
      </span>

      <span className="text-surface-border">|</span>

      <button
        type="button"
        data-testid="focus-typewriter-toggle-btn"
        onClick={toggleTypewriterCentering}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium cursor-pointer transition ${
          typewriterCentering
            ? 'bg-indigo-600 text-white shadow-2xs'
            : 'bg-surface-secondary text-surface-text-muted hover:text-surface-text'
        }`}
        title="Keep the active line vertically centered like a typewriter"
      >
        <AlignCenterVertical className="w-3 h-3" />
        <span>Typewriter {typewriterCentering ? 'ON' : 'OFF'}</span>
      </button>

      <span className="text-surface-border">|</span>

      {/* Live Session Word Goal Tracker */}
      <div
        data-testid="focus-word-goal-tracker"
        className="flex items-center gap-2"
        title={`Baseline: ${sessionBaselineWords ?? wordCount}w • Total: ${wordCount}w • ${metrics.milestoneText}`}
      >
        {metrics.reached ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        ) : (
          <Target className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
        )}
        <span className="font-mono font-semibold tabular-nums">
          +{metrics.sessionWords} / {metrics.goalWords}w
        </span>
        <div className="w-16 h-1.5 rounded-full bg-surface-secondary overflow-hidden border border-surface-border/60">
          <div
            className={`h-full transition-all duration-200 ${
              metrics.reached ? 'bg-emerald-500' : 'bg-indigo-500'
            }`}
            style={{ width: `${metrics.percent}%` }}
          />
        </div>
        <span className="text-[10px] text-surface-text-muted font-medium">
          {metrics.percent}%
        </span>
      </div>

      {/* Configure Goal & Dim Popover Toggle */}
      <div className="relative flex items-center gap-1">
        <button
          type="button"
          data-testid="focus-goal-config-btn"
          onClick={() => {
            setGoalInput(String(sessionGoalWords));
            setShowGoalEditor((v) => !v);
          }}
          className="p-1 rounded-full hover:bg-surface-hover text-surface-text-muted hover:text-surface-text cursor-pointer"
          title="Adjust Word Goal & Paragraph Dimming"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          data-testid="focus-exit-btn"
          onClick={() => setFocusActive(false)}
          className="p-1 rounded-full hover:bg-rose-500/15 text-surface-text-muted hover:text-rose-600 cursor-pointer"
          title="Exit Focus Mode"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        {showGoalEditor && (
          <div
            data-testid="focus-goal-popover"
            className="absolute top-full right-0 mt-2 w-60 rounded-xl border border-surface-border bg-surface-primary shadow-2xl p-3 space-y-2.5 z-50 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-surface-text">Session Word Goal</span>
              <button
                type="button"
                data-testid="focus-reset-session-btn"
                onClick={() => resetSessionBaseline(wordCount)}
                className="inline-flex items-center gap-1 text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                title="Reset session written words counter to +0"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reset +0</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={10}
                max={50000}
                step={50}
                data-testid="focus-goal-input"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitGoalInput();
                }}
                className="w-full px-2 py-1 rounded border border-surface-border bg-surface-secondary text-surface-text text-xs font-mono"
              />
              <button
                type="button"
                data-testid="focus-goal-save-btn"
                onClick={commitGoalInput}
                className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold cursor-pointer"
              >
                Set
              </button>
            </div>

            <div className="flex items-center gap-1">
              {[100, 250, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setSessionGoalWords(preset);
                    setGoalInput(String(preset));
                  }}
                  className={`flex-1 py-0.5 rounded border text-[10px] font-mono cursor-pointer ${
                    sessionGoalWords === preset
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-bold'
                      : 'border-surface-border bg-surface-secondary text-surface-text-muted hover:text-surface-text'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="pt-1 border-t border-surface-border space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-surface-text-muted">Inactive Paragraph Contrast</span>
                <span className="font-mono font-semibold">{Math.round(dimOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.15}
                max={0.6}
                step={0.05}
                value={dimOpacity}
                onChange={(e) => setDimOpacity(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const FocusModeStatusWidget: React.FC = () => {
  const isFocusPluginActive = usePluginStore((s) => s.isPluginActive('focus-typewriter'));
  const isFocusActive = useFocusModeStore((s) => s.isFocusActive);
  const toggleFocusActive = useFocusModeStore((s) => s.toggleFocusActive);
  const sessionBaselineWords = useFocusModeStore((s) => s.sessionBaselineWords);
  const sessionGoalWords = useFocusModeStore((s) => s.sessionGoalWords);
  const wordCount = useDocumentStore((s) => s.metadata.wordCount || 0);

  if (!isFocusPluginActive) return null;

  const base = sessionBaselineWords ?? wordCount;
  const sessionWords = Math.max(0, wordCount - Math.min(wordCount, base));

  return (
    <button
      type="button"
      data-testid="statusbar-focus-toggle"
      onClick={() => toggleFocusActive(wordCount)}
      className={`flex items-center gap-1 px-2 py-0.5 rounded transition cursor-pointer select-none font-medium ${
        isFocusActive
          ? 'bg-indigo-500/85 text-white shadow-2xs'
          : 'text-white/90 hover:bg-white/15 bg-white/10'
      }`}
      title={
        isFocusActive
          ? `Focus & Typewriter Mode Active (+${sessionWords}/${sessionGoalWords}w goal). Click to pause.`
          : 'Click to enable Focus & Typewriter Mode'
      }
    >
      <Crosshair className="w-3 h-3" />
      <span>{isFocusActive ? `Focus +${sessionWords}/${sessionGoalWords}w` : 'Focus Off'}</span>
    </button>
  );
};
