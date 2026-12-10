/**
 * Signet Word Plugin: Focus & Typewriter Mode
 * Provides pure-ESM helpers for paragraph dimming normalization and session
 * word-count goal progress metrics.
 */

export function normalizeDimOpacity(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0.26;
  return Math.max(0.12, Math.min(0.75, num));
}

export function computeWordGoalMetrics(totalWords = 0, baselineWords = 0, goalWords = 500) {
  const safeTotal = Math.max(0, Math.round(Number(totalWords) || 0));
  const safeBase = Math.max(0, Math.min(safeTotal, Math.round(Number(baselineWords) || 0)));
  const safeGoal = Math.max(10, Math.round(Number(goalWords) || 500));

  const sessionWords = Math.max(0, safeTotal - safeBase);
  const remainingWords = Math.max(0, safeGoal - sessionWords);
  const percent = Math.max(0, Math.min(100, Math.round((sessionWords / safeGoal) * 100)));
  const reached = sessionWords >= safeGoal;

  let milestoneText = 'In progress';
  if (reached) milestoneText = 'Goal reached!';
  else if (percent >= 75) milestoneText = 'Almost there';
  else if (percent >= 50) milestoneText = 'Halfway there';
  else if (sessionWords > 0) milestoneText = 'Good momentum';
  else milestoneText = 'Ready to write';

  return {
    sessionWords,
    goalWords: safeGoal,
    remainingWords,
    percent,
    reached,
    milestoneText,
  };
}

export function activate() {
  return {
    pluginId: 'focus-typewriter',
    normalizeDimOpacity,
    computeWordGoalMetrics,
    dispose() {},
  };
}

export default {
  activate,
  normalizeDimOpacity,
  computeWordGoalMetrics,
};
