import { TauriDocxService, HistoryEntry } from '../services/tauriDocxService';
import { reviewService } from '../services/reviewService';
import { create } from 'zustand';
import {
  DocumentMetadata,
  ActiveFormatting,
  RibbonTab,
  PageMargins,
  PageOrientation,
  PageSize,
  RecentDocumentItem,
  PageNumberFormat,
  PageNumberPosition,
  BackstageSection,
  PageBorderConfig,
  WatermarkConfig,
  TabStopItem,
  SmartArtLayoutType,
  SmartArtItem,
  ViewMode,
  RecipientItem,
  MailMergeType,
  AddressBlockConfig,
  GreetingLineConfig,
  TrackedRevision,
  DrawToolType,
  DrawPenItem,
  DrawnStroke,
  CommentReply,
  DocumentComment,
} from '../types/document';
import { DOCUMENT_TEMPLATES } from '../lib/templates';
import { DEFAULT_KEY_BINDINGS, normalizeKeyCombo } from '../lib/keyboardShortcuts';
import { usePluginStore } from './pluginStore';
import { useCurlyTemplatesStore } from './curlyTemplatesStore';
import {
  deriveColorScheme,
  deriveInitials,
  isApplyingExternalSuiteSync,
  patchSuiteSettings,
  readSuiteSettingsFromLocalStorage,
} from '../lib/suiteSettings';
import { DESIGNED_PAGES } from '../lib/designedPages';
import {
  ProofingLanguageId,
  isProofingLanguageUnlocked,
  normalizeProofingLanguageId,
} from '../lib/proofingDictionaries';
import { STORAGE_KEY_PROOFING_LANGUAGE, hunspellEngine } from '../lib/hunspellEngine';

export type OfficeAppTheme = 'colorful' | 'colorful-dark' | 'dark' | 'light' | 'system';
export type AppAccentPreset = 'blue' | 'teal' | 'violet' | 'rose' | 'amber' | 'green' | 'slate' | 'custom';
export type RibbonDensity = 'compact' | 'normal' | 'comfortable';
export type AutoSaveIntervalSeconds = 15 | 30 | 60 | 120 | 300 | 0;

export const AUTOSAVE_INTERVAL_OPTIONS: {
  seconds: AutoSaveIntervalSeconds;
  label: string;
  shortLabel: string;
}[] = [
  { seconds: 15, label: '15 seconds', shortLabel: '15s' },
  { seconds: 30, label: '30 seconds', shortLabel: '30s' },
  { seconds: 60, label: '1 minute', shortLabel: '1min' },
  { seconds: 120, label: '2 minutes', shortLabel: '2min' },
  { seconds: 300, label: '5 minutes', shortLabel: '5min' },
  { seconds: 0, label: 'Disabled', shortLabel: 'Disabled' },
];

export function formatAutoSaveInterval(seconds: number): string {
  const found = AUTOSAVE_INTERVAL_OPTIONS.find((o) => o.seconds === seconds);
  return found ? found.shortLabel : seconds > 0 ? `${seconds}s` : 'Disabled';
}

export const ACCENT_PRESETS: { id: AppAccentPreset; label: string; hex: string }[] = [
  { id: 'blue', label: 'Blue', hex: '#185ABD' },
  { id: 'teal', label: 'Teal', hex: '#0D9488' },
  { id: 'violet', label: 'Violet', hex: '#7C3AED' },
  { id: 'rose', label: 'Rose', hex: '#E11D48' },
  { id: 'amber', label: 'Amber', hex: '#D97706' },
  { id: 'green', label: 'Green', hex: '#15803D' },
  { id: 'slate', label: 'Slate', hex: '#475569' },
  { id: 'custom', label: 'Custom', hex: '#185ABD' },
];

const STORAGE_KEY_ACCENT_PRESET = 'word_office_accent_preset';
const STORAGE_KEY_ACCENT_CUSTOM = 'word_office_accent_custom';
const STORAGE_KEY_ACCENT_BRIGHTNESS = 'word_office_accent_brightness';
const STORAGE_KEY_RIBBON_DENSITY = 'word_office_ribbon_density';
const STORAGE_KEY_CUSTOM_COLORS = 'word_office_custom_colors';
const STORAGE_KEY_RIBBON_TAB_ORDER = 'word_office_ribbon_tab_order';
const STORAGE_KEY_HIDDEN_RIBBON_TABS = 'word_office_hidden_ribbon_tabs';
const STORAGE_KEY_MINI_TOOLBAR_GROUPS = 'word_office_mini_toolbar_groups';
const STORAGE_KEY_STATUS_BAR_ITEMS = 'word_office_status_bar_items';
const STORAGE_KEY_CUSTOM_WATERMARKS = 'word_office_custom_watermarks';
const STORAGE_KEY_KEY_BINDINGS = 'word_office_key_bindings';
const STORAGE_KEY_USER_NAME = 'signet_suite_user_name';

export const getStoredUserName = (): string => {
  if (typeof window !== 'undefined') {
    const suiteUser = readSuiteSettingsFromLocalStorage()?.user?.userName;
    if (suiteUser && suiteUser.trim()) return suiteUser.trim();
    const saved = localStorage.getItem(STORAGE_KEY_USER_NAME);
    if (saved && saved.trim()) return saved.trim();
  }
  return 'User';
};

const getStoredKeyBindings = (): Record<string, string> => {
  const base: Record<string, string> = { ...DEFAULT_KEY_BINDINGS };
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_KEY_BINDINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          for (const [cmd, rawCombo] of Object.entries(parsed)) {
            if (cmd in base && typeof rawCombo === 'string') {
              base[cmd] = rawCombo.trim() === '' ? '' : normalizeKeyCombo(rawCombo);
            }
          }
        }
      }
    } catch {}
  }
  return base;
};

export type StatusBarItemId =
  | 'pageNumber'
  | 'wordCount'
  | 'spellCheck'
  | 'autoSave'
  | 'language'
  | 'zoomSlider'
  | 'viewModes'
  | 'hunspellStatus'
  | 'workersStatus';

export const DEFAULT_STATUS_BAR_ITEMS: {
  id: StatusBarItemId;
  label: string;
  section: 'core' | 'extra';
}[] = [
  { id: 'pageNumber', label: 'Page Number', section: 'core' },
  { id: 'wordCount', label: 'Word Count', section: 'core' },
  { id: 'spellCheck', label: 'Spell Check Count', section: 'core' },
  { id: 'autoSave', label: 'Autosave Status', section: 'core' },
  { id: 'language', label: 'Language', section: 'core' },
  { id: 'zoomSlider', label: 'Zoom Slider', section: 'core' },
  { id: 'viewModes', label: 'View Shortcuts', section: 'extra' },
  { id: 'hunspellStatus', label: 'Dictionary Status', section: 'extra' },
  { id: 'workersStatus', label: 'Background Status', section: 'extra' },
];

const DEFAULT_VISIBLE_STATUS_BAR_ITEMS: StatusBarItemId[] = [
  'pageNumber',
  'wordCount',
  'spellCheck',
  'autoSave',
  'language',
  'zoomSlider',
  'viewModes',
];

const VALID_STATUS_BAR_ITEM_IDS = new Set<string>(
  DEFAULT_STATUS_BAR_ITEMS.map((item) => item.id)
);

export const getStoredStatusBarItems = (): StatusBarItemId[] => {
  const defaultOrder = DEFAULT_STATUS_BAR_ITEMS.map((i) => i.id);
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STATUS_BAR_ITEMS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return defaultOrder.filter(
            (id) => parsed.includes(id) && VALID_STATUS_BAR_ITEM_IDS.has(id)
          );
        }
      }
    } catch {}
  }
  return [...DEFAULT_VISIBLE_STATUS_BAR_ITEMS];
};

export interface CustomWatermarkPreset {
  id: string;
  name: string;
  text: string;
  font: string;
  fontSize: number;
  color: string;
  layout: 'diagonal' | 'horizontal';
  opacity: number;
}

export const getStoredCustomWatermarks = (): CustomWatermarkPreset[] => {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_WATERMARKS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed
            .filter(
              (w): w is CustomWatermarkPreset =>
                w &&
                typeof w.id === 'string' &&
                typeof w.name === 'string' &&
                typeof w.text === 'string'
            )
            .slice(0, 20);
        }
      }
    } catch {}
  }
  return [];
};

export type MiniToolbarGroupId =
  | 'font_controls'
  | 'text_formatting'
  | 'alignment'
  | 'colors'
  | 'lists'
  | 'styles'
  | 'comments';

export const DEFAULT_MINI_TOOLBAR_GROUPS: {
  id: MiniToolbarGroupId;
  label: string;
  description: string;
}[] = [
  { id: 'font_controls', label: 'Font & Size', description: 'Font picker, size, grow/shrink & Format Painter' },
  { id: 'text_formatting', label: 'Text Formatting', description: 'Bold, Italic, Underline & Strikethrough' },
  { id: 'alignment', label: 'Alignment', description: 'Align Left, Center & Right' },
  { id: 'colors', label: 'Colors', description: 'Highlight & Font Color palettes' },
  { id: 'lists', label: 'Lists', description: 'Bulleted & Numbered lists' },
  { id: 'styles', label: 'Styles', description: 'Quick Styles gallery button' },
  { id: 'comments', label: 'Comments', description: 'New Comment button' },
];

const VALID_MINI_TOOLBAR_GROUP_IDS = new Set<string>(
  DEFAULT_MINI_TOOLBAR_GROUPS.map((g) => g.id)
);

export const getStoredMiniToolbarGroups = (): MiniToolbarGroupId[] => {
  const defaultGroups = DEFAULT_MINI_TOOLBAR_GROUPS.map((g) => g.id);
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MINI_TOOLBAR_GROUPS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const filtered = defaultGroups.filter(
            (id) => parsed.includes(id) && VALID_MINI_TOOLBAR_GROUP_IDS.has(id)
          );
          if (filtered.length > 0) return filtered;
        }
      }
    } catch {}
  }
  return defaultGroups;
};

export type MainRibbonTabId =
  | 'home'
  | 'insert'
  | 'draw'
  | 'design'
  | 'layout'
  | 'references'
  | 'mailings'
  | 'review'
  | 'view'
  | 'copilot';

export const DEFAULT_RIBBON_TABS: { id: MainRibbonTabId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'insert', label: 'Insert' },
  { id: 'draw', label: 'Draw' },
  { id: 'design', label: 'Design' },
  { id: 'layout', label: 'Layout' },
  { id: 'references', label: 'References' },
  { id: 'mailings', label: 'Mailings' },
  { id: 'review', label: 'Review' },
  { id: 'view', label: 'View' },
  { id: 'copilot', label: 'Copilot' },
];

const VALID_MAIN_TAB_IDS = new Set<string>(DEFAULT_RIBBON_TABS.map((t) => t.id));

export const normalizeRibbonTabOrder = (order: unknown): MainRibbonTabId[] => {
  const defaultOrder = DEFAULT_RIBBON_TABS.map((t) => t.id);
  if (!Array.isArray(order)) return defaultOrder;
  const seen = new Set<MainRibbonTabId>();
  const result: MainRibbonTabId[] = [];
  for (const item of order) {
    if (typeof item === 'string' && VALID_MAIN_TAB_IDS.has(item)) {
      const id = item as MainRibbonTabId;
      if (!seen.has(id)) {
        seen.add(id);
        result.push(id);
      }
    }
  }
  for (const id of defaultOrder) {
    if (!seen.has(id)) result.push(id);
  }
  return result;
};

export const getStoredRibbonTabOrder = (): MainRibbonTabId[] => {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_RIBBON_TAB_ORDER);
      if (raw) return normalizeRibbonTabOrder(JSON.parse(raw));
    } catch {}
  }
  return DEFAULT_RIBBON_TABS.map((t) => t.id);
};

export const getStoredHiddenRibbonTabs = (order: MainRibbonTabId[]): MainRibbonTabId[] => {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HIDDEN_RIBBON_TABS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = Array.from(
            new Set(parsed.filter((x): x is MainRibbonTabId => typeof x === 'string' && VALID_MAIN_TAB_IDS.has(x)))
          );
          if (valid.length < order.length) return valid;
        }
      }
    } catch {}
  }
  return [];
};

export const clampAccentBrightness = (val: number): number => {
  if (!Number.isFinite(val)) return 100;
  return Math.max(50, Math.min(150, Math.round(val)));
};

export function normalizeHex(hex: string, fallback = '#185ABD'): string {
  const clean = (hex || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`.toUpperCase();
  }
  return fallback;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const n = normalizeHex(hex);
  return [
    parseInt(n.slice(1, 3), 16),
    parseInt(n.slice(3, 5), 16),
    parseInt(n.slice(5, 7), 16),
  ];
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = hexToRgbTuple(hexA);
  const [r2, g2, b2] = hexToRgbTuple(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  const r = Math.round(r1 + (r2 - r1) * w);
  const g = Math.round(g1 + (g2 - g1) * w);
  const b = Math.round(b1 + (b2 - b1) * w);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
}

function getContrastText(hex: string): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.65 ? '#0F172A' : '#FFFFFF';
}

export const getStoredAccentPreset = (): AppAccentPreset => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY_ACCENT_PRESET) as AppAccentPreset | null;
    if (saved && ACCENT_PRESETS.some((p) => p.id === saved)) {
      return saved;
    }
  }
  return 'blue';
};

export const getStoredCustomAccentColor = (): string => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY_ACCENT_CUSTOM);
    if (saved) return normalizeHex(saved);
  }
  return '#185ABD';
};

export const getStoredAccentBrightness = (): number => {
  if (typeof window !== 'undefined') {
    const raw = Number(localStorage.getItem(STORAGE_KEY_ACCENT_BRIGHTNESS));
    if (Number.isFinite(raw) && raw >= 50 && raw <= 150) {
      return Math.round(raw);
    }
  }
  return 100;
};

export const getStoredCustomColors = (): string[] => {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_COLORS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const seen = new Set<string>();
          const result: string[] = [];
          for (const item of parsed) {
            if (typeof item === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(item.trim())) {
              const norm = normalizeHex(item);
              if (!seen.has(norm)) {
                seen.add(norm);
                result.push(norm);
              }
            }
          }
          return result.slice(0, 24);
        }
      }
    } catch {}
  }
  return [];
};

export const adjustHexBrightness = (hex: string, brightnessPercent: number): string => {
  const normalized = normalizeHex(hex);
  const clamped = clampAccentBrightness(brightnessPercent);
  if (clamped === 100) return normalized;
  if (clamped < 100) {
    const darkenWeight = ((100 - clamped) / 50) * 0.55;
    return mixHex(normalized, '#000000', darkenWeight);
  }
  const lightenWeight = ((clamped - 100) / 50) * 0.62;
  return mixHex(normalized, '#FFFFFF', lightenWeight);
};

export const getStoredRibbonDensity = (): RibbonDensity => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY_RIBBON_DENSITY);
    if (saved === 'compact' || saved === 'normal' || saved === 'comfortable') {
      return saved;
    }
  }
  return 'normal';
};

export const resolveAccentHex = (
  preset: AppAccentPreset,
  customHex: string,
  brightnessPercent: number = 100
): string => {
  const base =
    preset === 'custom'
      ? normalizeHex(customHex)
      : ACCENT_PRESETS.find((p) => p.id === preset)?.hex || '#185ABD';
  return adjustHexBrightness(base, brightnessPercent);
};

export const applyAccentColorToDom = (
  preset: AppAccentPreset,
  customHex: string,
  theme: OfficeAppTheme = getStoredAppTheme(),
  brightnessPercent: number = getStoredAccentBrightness()
) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const baseHex = resolveAccentHex(preset, customHex, brightnessPercent);
  const [r, g, b] = hexToRgbTuple(baseHex);
  const sysPrefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark =
    theme === 'dark' ||
    theme === 'colorful-dark' ||
    (theme === 'system' && sysPrefersDark);
  const isColorfulDark = theme === 'colorful-dark';

  const hoverHex = isDark ? mixHex(baseHex, '#FFFFFF', 0.16) : mixHex(baseHex, '#000000', 0.18);
  const darkHex = mixHex(baseHex, '#000000', 0.3);
  const lightTintHex = mixHex(baseHex, '#FFFFFF', 0.35);
  const textOnAccent = getContrastText(baseHex);

  root.style.setProperty('--accent', baseHex);
  root.style.setProperty('--brand-primary', baseHex);
  root.style.setProperty('--brand-primary-hover', hoverHex);
  root.style.setProperty('--brand-primary-dark', darkHex);
  root.style.setProperty('--brand-primary-text', textOnAccent);
  root.style.setProperty('--brand-accent', isDark ? lightTintHex : mixHex(baseHex, '#000000', 0.08));
  root.style.setProperty('--office-blue', baseHex);
  root.style.setProperty('--office-blue-dark', hoverHex);
  root.style.setProperty('--office-blue-light', lightTintHex);
  root.style.setProperty('--office-accent', baseHex);
  root.style.setProperty('--input-border-focus', isDark ? lightTintHex : baseHex);
  root.style.setProperty('--option-active-border', isDark ? lightTintHex : baseHex);
  root.style.setProperty(
    '--option-active-text',
    isDark ? mixHex(baseHex, '#FFFFFF', 0.5) : mixHex(baseHex, '#000000', 0.2)
  );
  root.style.setProperty(
    '--option-active-bg',
    `rgba(${r}, ${g}, ${b}, ${isDark ? 0.24 : 0.12})`
  );
  root.style.setProperty(
    '--surface-active',
    `rgba(${r}, ${g}, ${b}, ${isDark ? 0.22 : 0.11})`
  );
  root.style.setProperty(
    '--pane-card-active',
    `rgba(${r}, ${g}, ${b}, ${isDark ? 0.24 : 0.12})`
  );
  root.style.setProperty(
    '--ribbon-btn-active',
    `rgba(${r}, ${g}, ${b}, ${isDark ? 0.28 : 0.16})`
  );
  root.style.setProperty(
    '--ribbon-tab-active-text',
    isDark ? mixHex(baseHex, '#FFFFFF', 0.48) : baseHex
  );

  // In Colorful Light and Colorful Dark themes, chrome surfaces reflect the accent color
  // unless the Minimalism appearance plugin is active (which provides neutral minimalist chrome).
  const isMinimalistMode = root.getAttribute('data-app-style') === 'minimalism';
  if (!isMinimalistMode && isColorfulDark) {
    const chromeBg = mixHex(baseHex, '#0B0F17', 0.24);
    const chromeBorder = mixHex(baseHex, '#05070B', 0.38);
    const chromeText = getContrastText(chromeBg);
    root.style.setProperty('--titlebar-bg', chromeBg);
    root.style.setProperty('--titlebar-border', chromeBorder);
    root.style.setProperty('--titlebar-text', chromeText);
    root.style.setProperty('--statusbar-bg', chromeBg);
    root.style.setProperty('--statusbar-border', chromeBorder);
    root.style.setProperty('--statusbar-text', chromeText);
    root.style.setProperty('--backstage-sidebar-bg', mixHex(baseHex, '#0B0F17', 0.26));
    root.style.setProperty('--backstage-sidebar-hover', mixHex(baseHex, '#FFFFFF', 0.12));
    root.style.setProperty('--backstage-sidebar-active', mixHex(baseHex, '#000000', 0.36));
    root.style.setProperty('--ribbon-bg', mixHex('#1E1E1E', baseHex, 0.18));
    root.style.setProperty('--ribbon-toolbar-bg', mixHex('#252526', baseHex, 0.08));
    root.style.setProperty('--ribbon-border', mixHex('#2D2D2D', baseHex, 0.26));
    root.style.setProperty('--app-bg', mixHex('#181818', baseHex, 0.1));
    root.style.setProperty('--canvas-bg', mixHex('#1E1E1E', baseHex, 0.1));
    root.style.setProperty('--backstage-content-bg', mixHex('#222224', baseHex, 0.07));
  } else if (!isMinimalistMode && !isDark && theme !== 'light') {
    root.style.setProperty('--titlebar-bg', baseHex);
    root.style.setProperty('--titlebar-border', hoverHex);
    root.style.setProperty('--titlebar-text', textOnAccent);
    root.style.setProperty('--statusbar-bg', baseHex);
    root.style.setProperty('--statusbar-border', hoverHex);
    root.style.setProperty('--statusbar-text', textOnAccent);
    root.style.setProperty('--backstage-sidebar-bg', baseHex);
    root.style.setProperty('--backstage-sidebar-hover', hoverHex);
    root.style.setProperty('--backstage-sidebar-active', darkHex);
    [
      '--ribbon-bg',
      '--ribbon-toolbar-bg',
      '--ribbon-border',
      '--app-bg',
      '--canvas-bg',
      '--backstage-content-bg',
    ].forEach((prop) => root.style.removeProperty(prop));
  } else {
    [
      '--titlebar-bg',
      '--titlebar-border',
      '--titlebar-text',
      '--statusbar-bg',
      '--statusbar-border',
      '--statusbar-text',
      '--backstage-sidebar-bg',
      '--backstage-sidebar-hover',
      '--backstage-sidebar-active',
      '--ribbon-bg',
      '--ribbon-toolbar-bg',
      '--ribbon-border',
      '--app-bg',
      '--canvas-bg',
      '--backstage-content-bg',
    ].forEach((prop) => root.style.removeProperty(prop));
  }
};

export const applyRibbonDensityToDom = (density: RibbonDensity) => {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-ribbon-density', density);
};

export interface AutoCorrectRule {
  trigger: string;
  replacement: string;
  enabled?: boolean;
  matchCase?: boolean;
}

export const getStoredAppTheme = (): OfficeAppTheme => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('word_office_theme');
    if (
      saved === 'dark' ||
      saved === 'colorful-dark' ||
      saved === 'light' ||
      saved === 'colorful' ||
      saved === 'system'
    ) {
      return saved as OfficeAppTheme;
    }
  }
  return 'colorful';
};

export const applyThemeToDom = (theme: OfficeAppTheme) => {
  if (typeof document === 'undefined') return;
  const isDark =
    theme === 'dark' ||
    theme === 'colorful-dark' ||
    (theme === 'system' && typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  if (isDark) {
    document.documentElement.classList.add('dark');
    document.documentElement.setAttribute('data-theme', theme === 'colorful-dark' ? 'colorful-dark' : 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    document.documentElement.setAttribute('data-theme', theme);
  }
  applyAccentColorToDom(
    getStoredAccentPreset(),
    getStoredCustomAccentColor(),
    theme,
    getStoredAccentBrightness()
  );
};

export const applyCanvasThemeToDom = (isDark: boolean) => {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-canvas-theme', isDark ? 'dark' : 'light');
};

if (typeof window !== 'undefined') {
  // Synchronously restore minimalist DOM attribute markers before applying theme accents
  // so reloading in Minimalism mode never flashes Signet Blue chrome prior to plugin hydration.
  try {
    const rawPlugins = localStorage.getItem('signet_word_installed_plugins_v1');
    if (rawPlugins) {
      const parsedPlugins = JSON.parse(rawPlugins);
      const minRec = parsedPlugins?.['minimalist-theme'];
      if (minRec?.enabled && minRec?.settings?.appearanceMode !== 'legacy') {
        document.documentElement.setAttribute('data-app-style', 'minimalism');
        document.documentElement.setAttribute('data-icon-theme', 'minimalism');
        document.documentElement.setAttribute(
          'data-minimalism-less-text',
          minRec.settings?.reduceTextLabels === false ? 'false' : 'true'
        );
        document.documentElement.setAttribute(
          'data-minimalism-colorful-icons',
          minRec.settings?.colorfulIcons === false ? 'false' : 'true'
        );
      }
    }
  } catch {}
  const initTheme = getStoredAppTheme();
  applyThemeToDom(initTheme);
  applyCanvasThemeToDom(initTheme === 'dark' || initTheme === 'colorful-dark');
  applyRibbonDensityToDom(getStoredRibbonDensity());
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      const cur = getStoredAppTheme();
      if (cur === 'system') {
        applyThemeToDom('system');
        const sysIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyCanvasThemeToDom(sysIsDark);
      }
    });
  } catch {}
}

export interface OfficeMessageDialogOptions {
  title?: string;
  message: string;
  type?: 'info' | 'warning' | 'error' | 'confirm';
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface Match {
  id?: string | number;
  index: number;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  isActive: boolean;
  blockIdx?: number;
  runIdx?: number;
  charStart?: number;
  length?: number;
}

export interface DocumentTab {
  id: string;
  title: string;
  content: string;
  metadata: DocumentMetadata;
  hasUnsavedChanges: boolean;
  history?: string[];
  historyIndex?: number;
  undoStack?: any[];
  redoStack?: any[];
  lastSavedContent?: string;
  lastSavedAt?: string;
}

interface DocumentState {
  // Document data
  metadata: DocumentMetadata;
  content: string;
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: (hasChanges: boolean) => void;

  // Document Tabs (Browser-style tabbed documents)
  documentTabs: DocumentTab[];
  activeTabId: string;
  secondaryTabId: string | null;
  setSecondaryTabId: (tabId: string | null) => void;
  openNewDocumentTab: (options?: { title?: string; content?: string; copyCurrent?: boolean; selectAsSecondary?: boolean }) => string;
  switchDocumentTab: (tabId: string) => void;
  closeDocumentTab: (tabId: string) => void;
  requestCloseTab: (tabId: string) => void;
  tabToCloseConfirm: DocumentTab | null;
  setTabToCloseConfirm: (tab: DocumentTab | null) => void;
  renameDocumentTab: (tabId: string, newTitle: string) => void;

  // Right Collapsible Sidebar (Open Documents & Outline)
  isRightSidebarOpen: boolean;
  setRightSidebarOpen: (open: boolean) => void;
  toggleRightSidebar: () => void;
  rightSidebarActiveTab: 'documents' | 'outline';
  setRightSidebarActiveTab: (tab: 'documents' | 'outline') => void;

  // History for Undo / Redo
  undoHistory: HistoryEntry[];
  redoHistory: HistoryEntry[];
  canUndo: boolean;
  canRedo: boolean;
  history: string[];
  historyIndex: number;
  maxHistorySteps: number;
  setMaxHistorySteps: (steps: number) => void;

  // UI state
  activeTab: RibbonTab;
  isBackstageOpen: boolean;
  isOpeningStartupFile: boolean;
  setIsOpeningStartupFile: (isOpening: boolean) => void;
  isImportingDocument: boolean;
  importingDocumentName: string | null;
  setImportingDocumentState: (isImporting: boolean, fileName?: string | null) => void;
  backstageActiveSection: BackstageSection;
  optionsActiveTab: string;
  setOptionsActiveTab: (tab: string) => void;
  openOptionsToTab: (tab: string) => void;
  isCopilotOpen: boolean;
  isFindReplaceOpen: boolean;
  findReplaceInitialTab?: 'find' | 'replace';
  findReplaceInitialSearch?: string;
  isStatsOpen: boolean;
  isDesktopModalOpen: boolean;
  isRulerVisible: boolean;
  userName: string;
  setUserName: (name: string) => void;
  isDarkCanvas: boolean;
  setDarkCanvas: (isDark: boolean) => void;
  appTheme: OfficeAppTheme;
  accentColor: AppAccentPreset;
  customAccentColor: string;
  accentBrightness: number;
  setAccentColor: (preset: AppAccentPreset, customHex?: string) => void;
  setAccentBrightness: (brightness: number) => void;
  customColors: string[];
  addCustomColor: (hex: string) => void;
  removeCustomColor: (hex: string) => void;
  customColorModal: {
    isOpen: boolean;
    initialColor: string;
    title?: string;
    onApply?: (hex: string) => void;
  };
  openCustomColorEditor: (opts: {
    initialColor?: string;
    title?: string;
    onApply?: (hex: string) => void;
  }) => void;
  closeCustomColorEditor: () => void;
  ribbonDensity: RibbonDensity;
  setRibbonDensity: (density: RibbonDensity) => void;
  ribbonTabOrder: MainRibbonTabId[];
  hiddenRibbonTabs: MainRibbonTabId[];
  setRibbonTabOrder: (order: MainRibbonTabId[]) => void;
  toggleRibbonTabVisibility: (tabId: MainRibbonTabId) => boolean;
  resetRibbonCustomization: () => void;
  miniToolbarEnabledGroups: MiniToolbarGroupId[];
  toggleMiniToolbarGroup: (groupId: MiniToolbarGroupId) => boolean;
  resetMiniToolbarGroups: () => void;
  visibleStatusBarItems: StatusBarItemId[];
  toggleStatusBarItem: (itemId: StatusBarItemId) => void;
  resetStatusBarItems: () => void;
  keyBindings: Record<string, string>;
  setKeyBinding: (commandId: string, combo: string, options?: { replaceConflicts?: boolean }) => void;
  resetKeyBinding: (commandId: string) => void;
  resetAllKeyBindings: () => void;
  customWatermarks: CustomWatermarkPreset[];
  addCustomWatermark: (preset: Omit<CustomWatermarkPreset, 'id'>) => CustomWatermarkPreset;
  removeCustomWatermark: (id: string) => void;
  pageMovement: 'vertical' | 'side-to-side';
  setPageMovement: (mode: 'vertical' | 'side-to-side') => void;
  isGridlinesVisible: boolean;
  toggleGridlines: () => void;
  setGridlinesVisible: (visible: boolean) => void;
  isNavigationPaneVisible: boolean;
  toggleNavigationPane: () => void;
  setNavigationPaneVisible: (visible: boolean) => void;
  isImmersiveLearningActive: boolean;
  toggleImmersiveLearning: () => void;
  setImmersiveLearningActive: (active: boolean) => void;
  isSplitWindowActive: boolean;
  toggleSplitWindow: () => void;
  setSplitWindowActive: (active: boolean) => void;
  splitOrientation: 'horizontal' | 'vertical';
  setSplitOrientation: (orientation: 'horizontal' | 'vertical') => void;
  isSynchronousScrolling: boolean;
  toggleSynchronousScrolling: () => void;
  splitRatio: number;
  setSplitRatio: (ratio: number) => void;
  immersiveColumnWidth: 'very-narrow' | 'narrow' | 'moderate' | 'wide';
  setImmersiveColumnWidth: (w: 'very-narrow' | 'narrow' | 'moderate' | 'wide') => void;
  immersivePageColor: 'none' | 'sepia' | 'dark' | 'mint';
  setImmersivePageColor: (c: 'none' | 'sepia' | 'dark' | 'mint') => void;
  immersiveTextSpacing: boolean;
  toggleImmersiveTextSpacing: () => void;
  immersiveSyllables: boolean;
  toggleImmersiveSyllables: () => void;
  isZoomDialogOpen: boolean;
  setZoomDialogOpen: (open: boolean) => void;
  isMacrosDialogOpen: boolean;
  macrosDialogMode: 'view' | 'record';
  setMacrosDialogOpen: (open: boolean, mode?: 'view' | 'record') => void;
  fitMode: 'custom' | 'one-page' | 'multiple-pages' | 'page-width';
  setFitMode: (mode: 'custom' | 'one-page' | 'multiple-pages' | 'page-width') => void;
  setAppTheme: (theme: OfficeAppTheme) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  webViewport: 'desktop' | 'tablet' | 'mobile' | 'fluid';
  setWebViewport: (viewport: 'desktop' | 'tablet' | 'mobile' | 'fluid') => void;
  isReadMode: boolean;
  setReadMode: (enabled: boolean) => void;
  toggleReadMode: () => void;
  findQuery: string;
  replaceQuery: string;
  searchMatchIndex: number;
  searchMatchTotal: number;
  findMatches: Match[];
  setFindMatches: (matches: Match[]) => void;

  // Formatting state of current cursor selection
  activeFormatting: ActiveFormatting;

  // Recent files library stored locally
  recentDocuments: RecentDocumentItem[];
  isPageNumberModalOpen: boolean;

  // Real Multi-Page Pagination State
  currentPage: number;
  totalPages: number;
  setCurrentPage: (page: number) => void;
  setTotalPages: (total: number) => void;

  // Ribbon Collapse State
  isRibbonCollapsed: boolean;
  toggleRibbonCollapsed: () => void;
  setRibbonCollapsed: (collapsed: boolean) => void;

  // Formatting Marks ¶
  showFormattingMarks: boolean;
  toggleFormattingMarks: () => void;

  // Format Painter
  isFormatPainterActive: boolean;
  copiedStyle: Record<string, string> | null;
  setFormatPainter: (active: boolean, style?: Record<string, string> | null) => void;

  // Dialog states for corner launchers (Clipboard, Font, Paragraph, Styles, PageSetup)
  isClipboardDialogOpen: boolean;
  setClipboardDialogOpen: (open: boolean) => void;
  isFontDialogOpen: boolean;
  setFontDialogOpen: (open: boolean) => void;
  isParagraphDialogOpen: boolean;
  setParagraphDialogOpen: (open: boolean) => void;
  isStylesPaneOpen: boolean;
  setStylesPaneOpen: (open: boolean) => void;
  isPageSetupDialogOpen: boolean;
  pageSetupInitialTab: 'margins' | 'paper' | 'layout' | 'columns';
  setPageSetupDialogOpen: (open: boolean, initialTab?: 'margins' | 'paper' | 'layout' | 'columns') => void;
  isSelectionPaneOpen: boolean;
  setSelectionPaneOpen: (open: boolean) => void;
  toggleSelectionPane: () => void;
  isTranslatorPaneOpen: boolean;
  translatorInitialMode: 'selection' | 'document';
  setTranslatorPaneOpen: (open: boolean, mode?: 'selection' | 'document') => void;
  toggleTranslatorPane: (mode?: 'selection' | 'document') => void;

  // Bookmarks & Hyperlinks dialog state
  isBookmarksModalOpen: boolean;
  selectedBookmarkForEdit?: string;
  setBookmarksModalOpen: (open: boolean, initialBookmark?: string) => void;
  isLinkModalOpen: boolean;
  linkModalInitialUrl?: string;
  linkModalInitialText?: string;
  setLinkModalOpen: (open: boolean, initialUrl?: string, initialText?: string) => void;

  // Native Dialog States
  isCommentModalOpen: boolean;
  setCommentModalOpen: (open: boolean) => void;
  isCaptionDialogOpen: boolean;
  setCaptionDialogOpen: (open: boolean) => void;
  isSmartLookupOpen: boolean;
  smartLookupQuery: string;
  setSmartLookupOpen: (open: boolean, query?: string) => void;
  isInsertTableDialogOpen: boolean;
  setInsertTableDialogOpen: (open: boolean) => void;
  isDropCapDialogOpen: boolean;
  setDropCapDialogOpen: (open: boolean) => void;
  isDateTimeDialogOpen: boolean;
  setDateTimeDialogOpen: (open: boolean) => void;
  isSignatureLineDialogOpen: boolean;
  signatureLineMode: 'setup' | 'sign';
  signatureLineTargetId: string | null;
  setSignatureLineDialogOpen: (
    open: boolean,
    mode?: 'setup' | 'sign',
    targetId?: string | null
  ) => void;
  isEncryptDialogOpen: boolean;
  setEncryptDialogOpen: (open: boolean) => void;
  isInsertPictureUrlDialogOpen: boolean;
  setInsertPictureUrlDialogOpen: (open: boolean) => void;
  isDataImportModalOpen: boolean;
  dataImportInitialMode: 'table' | 'chart' | 'mailmerge';
  setDataImportModalOpen: (open: boolean, mode?: 'table' | 'chart' | 'mailmerge') => void;
  isExitConfirmOpen: boolean;
  setExitConfirmOpen: (open: boolean) => void;
  messageDialog: OfficeMessageDialogOptions | null;
  showMessageBox: (options: OfficeMessageDialogOptions) => void;
  closeMessageBox: () => void;

  // Design Tab actions
  isWatermarkDialogOpen: boolean;
  setWatermarkDialogOpen: (open: boolean) => void;
  isPageBorderDialogOpen: boolean;
  setPageBorderDialogOpen: (open: boolean) => void;
  setDocumentTheme: (themeId: string) => void;
  setStyleSet: (styleSetId: string) => void;
  setColorPalette: (paletteId: string) => void;
  setFontPairing: (fontPairingId: string) => void;
  setDocParagraphSpacing: (spacing: 'none' | 'compact' | 'tight' | 'open' | 'relaxed' | 'double') => void;
  setEffectsTheme: (effectsId: string) => void;
  setPageColor: (color: string) => void;
  setWatermark: (watermark: Partial<WatermarkConfig> | null) => void;
  insertSampleDesignDocument: () => void;
  isSampleDocActive: boolean;
  toggleSampleDoc: () => Promise<boolean>;
  resetDesignToDefault: () => Promise<void>;

  // Layout Tab actions
  setColumns: (
    columns: number,
    gap?: string,
    lineBetween?: boolean,
    preset?: 'one' | 'two' | 'three' | 'left' | 'right'
  ) => void;
  setLineNumbers: (mode: 'none' | 'continuous' | 'restart_page') => void;
  setHyphenation: (mode: 'none' | 'automatic' | 'manual') => void;
  setParagraphIndent: (indent: { left?: number; right?: number }) => void;
  setParagraphSpacing: (spacing: { before?: number; after?: number }) => void;

  // Real-time Spellcheck & Proofing
  isSpellCheckEnabled: boolean;
  proofingLanguage: ProofingLanguageId;
  spellErrorCount: number;
  isSpellingDialogOpen: boolean;
  isCropDialogOpen: boolean;
  setSpellCheckEnabled: (enabled: boolean) => void;
  setProofingLanguage: (langId: ProofingLanguageId | string) => boolean;
  setCropDialogOpen: (open: boolean) => void;
  toggleSpellCheck: () => void;
  setSpellErrorCount: (count: number) => void;
  setSpellingDialogOpen: (open: boolean) => void;
  replaceDocumentWord: (oldWord: string, newWord: string, replaceAll?: boolean) => void;

  // Custom AutoCorrect & Text Expansion
  autoCorrectRules: AutoCorrectRule[];
  isAutoCorrectEnabled: boolean;
  setAutoCorrectEnabled: (enabled: boolean) => void;
  toggleAutoCorrect: () => void;
  setAutoCorrectRules: (rules: AutoCorrectRule[]) => void;
  addAutoCorrectRule: (rule: AutoCorrectRule) => void;
  updateAutoCorrectRule: (index: number, rule: AutoCorrectRule) => void;
  deleteAutoCorrectRule: (index: number) => void;
  importAutoCorrectRules: (rules: AutoCorrectRule[], mode?: 'merge' | 'replace') => { added: number; updated: number };
  resetAutoCorrectRules: () => void;

  // Review Tab: Track Changes, Reviewing Pane, Protection, Compare, Accessibility, Comments
  isTrackChangesActive: boolean;
  setTrackChangesActive: (active: boolean) => void;
  toggleTrackChanges: () => void;
  isTrackChangesPaused: boolean;
  setIsTrackChangesPaused: (paused: boolean) => void;
  togglePauseTrackChanges: () => void;
  trackedRevisions: TrackedRevision[];
  activeRevisionId: string | null;
  setActiveRevisionId: (id: string | null) => void;
  trackTypingInsertion: (text: string, caretInfo?: { x: number; y: number; height: number; pageIndex: number; blockIdx?: number; runIdx?: number; charOffset?: number }) => void;
  trackDeletion: (text: string, caretInfo?: { x: number; y: number; height: number; pageIndex: number }) => void;
  trackFormatChange: (
    command: string,
    value: any,
    targetWord: string,
    beforeFormatting?: any,
    afterFormatting?: any,
    caretInfo?: any
  ) => void;
  trackBackspaceChar: () => void;
  clearActiveRevision: () => void;
  addTrackedRevision: (rev: Omit<TrackedRevision, 'id' | 'date' | 'status'>) => void;
  acceptRevision: (id: string) => void;
  rejectRevision: (id: string) => void;
  acceptAllRevisions: () => void;
  rejectAllRevisions: () => void;
  lastSavedContent: string;
  getLastSavedContent: (tabId?: string) => string;
  isReviewingPaneOpen: boolean;
  setReviewingPaneOpen: (open: boolean) => void;
  toggleReviewingPane: () => void;
  isDocumentProtected: boolean;
  documentProtectionPassword?: string;
  setDocumentProtected: (isProtected: boolean, password?: string) => void;
  isDocumentEncrypted: boolean;
  documentEncryptionHash: string;
  setDocumentEncryption: (isEncrypted: boolean, hash?: string) => void;
  isRestrictEditingDialogOpen: boolean;
  setRestrictEditingDialogOpen: (open: boolean) => void;
  isCompareDialogOpen: boolean;
  setCompareDialogOpen: (open: boolean) => void;
  isAccessibilityDialogOpen: boolean;
  setAccessibilityDialogOpen: (open: boolean) => void;
  isThesaurusDialogOpen: boolean;
  thesaurusInitialWord: string;
  setThesaurusDialogOpen: (open: boolean, word?: string) => void;
  isCommentsVisible: boolean;
  toggleCommentsVisible: () => void;
  isCommentsPanelOpen: boolean;
  setCommentsPanelOpen: (open: boolean) => void;
  toggleCommentsPanel: () => void;
  comments: DocumentComment[];
  commentAuthorFilter: string;
  setCommentAuthorFilter: (author: string) => void;
  setComments: (comments: DocumentComment[]) => void;
  syncCommentsFromEngine: (tabId?: string) => void;
  replyToComment: (commentId: string, text: string, author?: string) => void;
  toggleResolveComment: (commentId: string, resolved?: boolean) => void;
  deleteComment: (commentId: string) => void;
  deleteAllComments: () => void;
  activeCommentId: string | null;
  setActiveCommentId: (id: string | null) => void;

  // Mailings & Mail Merge State
  mailMergeType: MailMergeType;
  setMailMergeType: (type: MailMergeType) => void;
  recipients: RecipientItem[];
  setRecipients: (recipients: RecipientItem[]) => void;
  recipientColumns: string[] | null;
  setRecipientColumns: (columns: string[] | null) => void;
  addRecipient: (recipient: RecipientItem) => void;
  updateRecipient: (id: string, updates: Partial<RecipientItem>) => void;
  deleteRecipient: (id: string) => void;
  currentRecipientIndex: number;
  setCurrentRecipientIndex: (index: number) => void;
  nextRecipient: () => void;
  prevRecipient: () => void;
  firstRecipient: () => void;
  lastRecipient: () => void;
  isPreviewResultsActive: boolean;
  togglePreviewResults: () => void;
  isMergeFieldHighlighted: boolean;
  toggleMergeFieldHighlight: () => void;
  fieldMappings: Record<string, string>;
  setFieldMappings: (mappings: Record<string, string>) => void;

  // Mailings Dialogs
  isEnvelopesLabelsOpen: boolean;
  envelopesLabelsInitialTab: 'envelopes' | 'labels';
  setEnvelopesLabelsOpen: (open: boolean, tab?: 'envelopes' | 'labels') => void;
  isRecipientListOpen: boolean;
  setRecipientListOpen: (open: boolean) => void;
  isInsertMergeFieldDialogOpen: boolean;
  setInsertMergeFieldDialogOpen: (open: boolean) => void;
  isAddressBlockDialogOpen: boolean;
  setAddressBlockDialogOpen: (open: boolean) => void;
  isGreetingLineDialogOpen: boolean;
  setGreetingLineDialogOpen: (open: boolean) => void;
  isMatchFieldsDialogOpen: boolean;
  setMatchFieldsDialogOpen: (open: boolean) => void;
  isFindRecipientDialogOpen: boolean;
  setFindRecipientDialogOpen: (open: boolean) => void;
  isCheckErrorsDialogOpen: boolean;
  setCheckErrorsDialogOpen: (open: boolean) => void;
  isFinishMergeDialogOpen: boolean;
  finishMergeAction: 'edit' | 'print' | 'email' | 'batch';
  setFinishMergeDialogOpen: (open: boolean, action?: 'edit' | 'print' | 'email' | 'batch') => void;
  isMailMergeWizardOpen: boolean;
  setMailMergeWizardOpen: (open: boolean) => void;
  savedMailMergeWizardState: {
    step: number;
    startingDocType: 'current' | 'template' | 'existing';
    recipientSource: 'existing' | 'outlook' | 'type';
  } | null;
  isRecipientEditorFromWizard: boolean;
  isDialogFromWizard: boolean;
  openDialogFromWizard: (
    dialog:
      | 'recipients'
      | 'dataImport'
      | 'addressBlock'
      | 'greetingLine'
      | 'insertMergeField'
      | 'envelopesLabels'
      | 'finishMerge'
      | 'matchFields'
      | 'findRecipient'
      | 'checkErrors'
      | 'insertRule',
    wizardState: {
      step: number;
      startingDocType: 'current' | 'template' | 'existing';
      recipientSource: 'existing' | 'outlook' | 'type';
    },
    extraParam?: any
  ) => void;
  closeWizardChildDialogAndReopenWizard: () => void;
  openRecipientEditorFromWizard: (state: {
    step: number;
    startingDocType: 'current' | 'template' | 'existing';
    recipientSource: 'existing' | 'outlook' | 'type';
  }) => void;
  reopenWizardFromRecipientEditor: () => void;
  clearSavedWizardState: () => void;
  isInsertRuleDialogOpen: boolean;
  insertRuleType: 'if' | 'ask' | 'fillin';
  setInsertRuleDialogOpen: (open: boolean, type?: 'if' | 'ask' | 'fillin') => void;
  loadSampleContacts: () => void;

  // Actions
  setContent: (content: string, addToHistory?: boolean) => void;
  undo: () => Promise<any>;
  redo: () => Promise<any>;
  undoMultiple: (count: number) => Promise<any>;
  redoMultiple: (count: number) => Promise<any>;
  refreshHistory: () => Promise<void>;

  setTitle: (title: string) => void;
  setZoom: (zoom: number, preserveFitMode?: boolean) => void;
  setMargins: (margins: PageMargins) => void;
  setOrientation: (orientation: PageOrientation) => void;
  setPageSize: (size: PageSize) => void;
  setPageNumberFormat: (format: PageNumberFormat) => void;
  setPageNumberPosition: (pos: PageNumberPosition) => void;
  setHeaderFooter: (
    headerText?: string,
    footerText?: string,
    showHeader?: boolean,
    showFooter?: boolean,
    options?: {
      headerStyle?: string;
      footerStyle?: string;
      differentFirstPage?: boolean;
      headerDistanceFromTop?: number;
      footerDistanceFromBottom?: number;
    }
  ) => void;

  setActiveTab: (tab: RibbonTab) => void;
  setBackstageOpen: (open: boolean, section?: BackstageSection) => void;
  setCopilotOpen: (open: boolean) => void;
  setFindReplaceOpen: (open: boolean, tab?: 'find' | 'replace', initialSearch?: string) => void;
  setStatsOpen: (open: boolean) => void;
  setDesktopModalOpen: (open: boolean) => void;
  setPageNumberModalOpen: (open: boolean) => void;
  toggleRuler: () => void;
  toggleDarkCanvas: () => void;

  // Scale Tab Stops (functional on ruler scale and text cursor)
  tabStops: TabStopItem[];
  setTabStops: (tabs: TabStopItem[]) => void;
  setPageBorder: (border: Partial<PageBorderConfig>) => void;

  setFindQuery: (q: string) => void;
  setReplaceQuery: (q: string) => void;
  setSearchMatchInfo: (index: number, total: number) => void;

  setActiveFormatting: (formatting: Partial<ActiveFormatting>) => void;
  recentFonts: string[];
  pinnedFonts: string[];
  addRecentFont: (font: string) => void;
  togglePinFont: (font: string) => void;

  // Contextual Table Tools
  isTableActive: boolean;
  setIsTableActive: (active: boolean) => void;
  tableStyleOptions: {
    headerRow: boolean;
    totalRow: boolean;
    bandedRows: boolean;
    firstColumn: boolean;
    lastColumn: boolean;
    bandedColumns: boolean;
  };
  setTableStyleOptions: (
    options: Partial<{
      headerRow: boolean;
      totalRow: boolean;
      bandedRows: boolean;
      firstColumn: boolean;
      lastColumn: boolean;
      bandedColumns: boolean;
    }>
  ) => void;
  tableThemeColor: string;
  setTableThemeColor: (color: string) => void;
  tableStylePreset: string;
  setTableStylePreset: (preset: string) => void;
  tableBorderType: string;
  setTableBorderType: (borderType: string) => void;
  canMergeTableCells: boolean;
  setCanMergeTableCells: (canMerge: boolean) => void;
  canSplitTableCell: boolean;
  setCanSplitTableCell: (canSplit: boolean) => void;

  // Custom Columns Dialog
  isColumnsDialogOpen: boolean;
  setColumnsDialogOpen: (open: boolean) => void;

  // Icon Library Dialog
  isIconLibraryOpen: boolean;
  setIconLibraryOpen: (open: boolean) => void;

  // SmartArt Design & State
  isSmartArtActive: boolean;
  setIsSmartArtActive: (active: boolean) => void;
  smartArtLayout: SmartArtLayoutType;
  setSmartArtLayout: (layout: SmartArtLayoutType) => void;
  smartArtColorTheme: string;
  setSmartArtColorTheme: (theme: string) => void;
  isSmartArtTextPaneOpen: boolean;
  setSmartArtTextPaneOpen: (open: boolean) => void;
  toggleSmartArtTextPane: () => void;
  isSmartArtGalleryOpen: boolean;
  setSmartArtGalleryOpen: (open: boolean) => void;
  smartArtItems: SmartArtItem[];
  setSmartArtItems: (items: SmartArtItem[]) => void;
  selectedSmartArtItemId: string | null;
  setSelectedSmartArtItemId: (id: string | null) => void;

  // Picture Format & State
  isPictureActive: boolean;
  setIsPictureActive: (active: boolean) => void;
  activePictureSrc: string | null;
  setActivePictureSrc: (src: string | null) => void;
  isPictureAspectRatioLocked: boolean;
  setIsPictureAspectRatioLocked: (locked: boolean) => void;
  togglePictureAspectRatioLocked: () => void;
  pictureDimensions: { width: number; height: number };
  setPictureDimensions: (dims: { width: number; height: number }) => void;

  // Chart Design & State
  isChartActive: boolean;
  setIsChartActive: (active: boolean) => void;
  chartType: string;
  setChartType: (type: string) => void;
  chartTitle: string;
  setChartTitle: (title: string) => void;
  chartShowLegend: boolean;
  setChartShowLegend: (show: boolean) => void;
  chartLegendPosition: 'right' | 'top' | 'left' | 'bottom';
  setChartLegendPosition: (pos: 'right' | 'top' | 'left' | 'bottom') => void;
  chartShowDataLabels: boolean;
  setChartShowDataLabels: (show: boolean) => void;
  chartWidthPt: number;
  chartHeightPt: number;
  setChartDimensions: (w: number, h: number) => void;
  isChartDataEditorOpen: boolean;
  setChartDataEditorOpen: (open: boolean) => void;
  isInsertChartModalOpen: boolean;
  insertChartModalMode: 'insert' | 'change';
  setInsertChartModalOpen: (open: boolean, mode?: 'insert' | 'change') => void;
  chartData: { categories: string[]; series: any[] };
  setChartData: (data: { categories: string[]; series: any[] }) => void;

  // Illustration & Drawing State
  activeIllustrationId: string | null;
  setActiveIllustrationId: (id: string | null) => void;
  selectedIllustrationIds: string[];
  setSelectedIllustrationIds: (ids: string[]) => void;
  toggleSelectIllustrationId: (id: string, multi?: boolean) => void;
  groupSelectedShapes: () => Promise<void>;
  ungroupSelectedShape: (id?: string) => Promise<void>;
  mergeSelectedShapes: (mode?: 'union' | 'combine' | 'intersect') => Promise<void>;
  setShapeFillColor: (color: string) => Promise<void>;
  setShapeStrokeColor: (color: string, width?: number) => Promise<void>;
  isDrawingActive: boolean;
  setIsDrawingActive: (active: boolean) => void;
  drawingFillColor: string;
  setDrawingFillColor: (color: string) => void;
  drawingStrokeColor: string;
  setDrawingStrokeColor: (color: string) => void;
  drawingStrokeWidth: number;
  setDrawingStrokeWidth: (width: number) => void;
  drawingEffect: string;
  setDrawingEffect: (effect: string) => void;
  pendingShapeToDraw: string | null;
  setPendingShapeToDraw: (shapeId: string | null) => void;

  // Draw Tab & Inking State (MS Word Parity)
  isDrawModeActive: boolean;
  setIsDrawModeActive: (active: boolean) => void;
  activeDrawTool: DrawToolType;
  setActiveDrawTool: (tool: DrawToolType) => void;
  activeDrawPenId: string;
  selectDrawPen: (pen: DrawPenItem) => void;
  updateDrawPen: (id: string, updates: Partial<DrawPenItem>) => void;
  eraserMode: 'partial' | 'stroke';
  setEraserMode: (mode: 'partial' | 'stroke') => void;
  eraserSize: number;
  setEraserSize: (size: number) => void;
  selectedStrokeIds: string[];
  setSelectedStrokeIds: (ids: string[]) => void;
  isShapeEditPointsActive: boolean;
  setShapeEditPointsActive: (active: boolean) => void;
  toggleShapeEditPoints: () => void;
  penColor: string;
  setPenColor: (color: string) => void;
  penWidth: number;
  setPenWidth: (width: number) => void;
  penEffect: 'none' | 'galaxy' | 'rainbow' | 'gold';
  setPenEffect: (effect: 'none' | 'galaxy' | 'rainbow' | 'gold') => void;
  penOpacity: number;
  setPenOpacity: (opacity: number) => void;
  isRulerActive: boolean;
  setIsRulerActive: (active: boolean) => void;
  toggleStencilRuler: () => void;
  rulerAngle: number;
  setRulerAngle: (angle: number) => void;
  rulerPosition: { x: number; y: number };
  setRulerPosition: (pos: { x: number; y: number }) => void;
  inkToShapeEnabled: boolean;
  setInkToShapeEnabled: (enabled: boolean) => void;
  drawnStrokes: DrawnStroke[];
  addDrawnStroke: (stroke: DrawnStroke) => void;
  addDrawnStrokesBatch: (strokes: DrawnStroke[]) => void;
  clearDrawnStrokes: (pageIndex?: number) => void;
  deleteDrawnStroke: (id: string) => void;
  deleteDrawnStrokes: (ids: string[]) => void;
  replacePageStrokes: (pageIndex: number, strokes: DrawnStroke[]) => void;
  updateStrokesById: (ids: string[], updater: (s: DrawnStroke) => DrawnStroke) => void;
  drawPens: DrawPenItem[];
  addDrawPen: (pen: DrawPenItem) => void;
  removeDrawPen: (id: string) => void;
  insertShape: (shapeId: string, options?: any) => Promise<void>;

  // Auto-Save Configuration & State
  isAutoSaveEnabled: boolean;
  autoSaveIntervalSeconds: AutoSaveIntervalSeconds;
  lastAutoSavedAt: string | null;
  isAutoSaving: boolean;
  isSaving: boolean;
  autoSaveCountdownSeconds: number;
  setAutoSaveEnabled: (enabled: boolean) => void;
  setAutoSaveIntervalSeconds: (seconds: AutoSaveIntervalSeconds) => void;
  toggleAutoSave: () => void;
  setIsAutoSaving: (isSaving: boolean) => void;
  setIsSaving: (isSaving: boolean) => void;
  setAutoSaveCountdown: (seconds: number) => void;

  loadTemplate: (templateId: string) => void;
  loadDocument: (title: string, htmlContent: string, metadataUpdates?: Partial<DocumentMetadata>) => void;
  saveDocument: (options?: { saveAs?: boolean }) => Promise<boolean>;
  saveDocumentLocally: (isAutoSave?: boolean, markClean?: boolean, metadataOverrides?: Partial<DocumentMetadata>) => void;
  saveCrashRecoveryBackup: () => void;
  deleteRecentDocument: (id: string) => void;
}

const STORAGE_KEY_RECENT = 'signet_word_recent_docs_v1';
const STORAGE_KEY_CURRENT = 'signet_word_current_doc_v1';
const STORAGE_KEY_AUTOSAVE_BACKUP = 'signet_word_autosave_backup_v1';
const STORAGE_KEY_RECENT_FONTS = 'signet_word_recent_fonts_v1';
const STORAGE_KEY_PINNED_FONTS = 'signet_word_pinned_fonts_v1';
const STORAGE_KEY_DEFAULT_DESIGN = 'signet_word_default_design';
const STORAGE_KEY_AUTOCORRECT_RULES = 'signet_word_autocorrect_rules_v1';
const STORAGE_KEY_AUTOCORRECT_ENABLED = 'signet_word_autocorrect_enabled_v1';
const STORAGE_KEY_AUTOSAVE_INTERVAL = 'signet_word_autosave_interval_v1';
const STORAGE_KEY_AUTOSAVE_ENABLED = 'signet_word_autosave_enabled_v1';

function loadInitialAutoSaveInterval(): AutoSaveIntervalSeconds {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_AUTOSAVE_INTERVAL);
      if (raw !== null) {
        const num = Number(raw);
        if (num === 15 || num === 30 || num === 60 || num === 120 || num === 300 || num === 0) {
          return num;
        }
      }
    }
  } catch {}
  return 30;
}

function loadInitialAutoSaveEnabled(interval: AutoSaveIntervalSeconds): boolean {
  if (interval === 0) return false;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_AUTOSAVE_ENABLED);
      if (raw !== null) return raw === 'true';
    }
  } catch {}
  return false;
}

const INITIAL_AUTOSAVE_INTERVAL = loadInitialAutoSaveInterval();
const INITIAL_AUTOSAVE_ENABLED = loadInitialAutoSaveEnabled(INITIAL_AUTOSAVE_INTERVAL);

export const DEFAULT_AUTOCORRECT_RULES: AutoCorrectRule[] = [
  { trigger: 'btw', replacement: 'by the way', enabled: true },
  { trigger: 'sig', replacement: 'Best regards,\nAuthor', enabled: true },
  { trigger: '(c)', replacement: '©', enabled: true },
  { trigger: '(r)', replacement: '®', enabled: true },
  { trigger: '(tm)', replacement: '™', enabled: true },
  { trigger: '-->', replacement: '→', enabled: true },
  { trigger: '<--', replacement: '←', enabled: true },
  { trigger: '<->', replacement: '↔', enabled: true },
  { trigger: 'teh', replacement: 'the', enabled: true },
  { trigger: 'adn', replacement: 'and', enabled: true },
  { trigger: 'taht', replacement: 'that', enabled: true },
  { trigger: 'thier', replacement: 'their', enabled: true },
  { trigger: 'wich', replacement: 'which', enabled: true },
  { trigger: 'recieve', replacement: 'receive', enabled: true },
  { trigger: 'seperate', replacement: 'separate', enabled: true },
  { trigger: 'occured', replacement: 'occurred', enabled: true },
  { trigger: 'definately', replacement: 'definitely', enabled: true },
  { trigger: 'untill', replacement: 'until', enabled: true },
  { trigger: 'wierd', replacement: 'weird', enabled: true },
  { trigger: 'acheive', replacement: 'achieve', enabled: true },
];

function sanitizeAutoCorrectRules(raw: unknown): AutoCorrectRule[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: AutoCorrectRule[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const trigger = typeof (item as any).trigger === 'string' ? (item as any).trigger.trim() : '';
    const replacement = typeof (item as any).replacement === 'string' ? (item as any).replacement : '';
    if (!trigger || !replacement) continue;
    const matchCase = Boolean((item as any).matchCase);
    const dedupeKey = matchCase ? `exact:${trigger}` : `ci:${trigger.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    out.push({
      trigger,
      replacement,
      enabled: (item as any).enabled !== false,
      matchCase,
    });
  }
  return out;
}

function loadInitialAutoCorrectRules(): AutoCorrectRule[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_AUTOCORRECT_RULES);
      if (raw !== null) {
        return sanitizeAutoCorrectRules(JSON.parse(raw));
      }
    }
  } catch (e) {
    console.error('Failed to load AutoCorrect rules:', e);
  }
  return DEFAULT_AUTOCORRECT_RULES.map((r) => ({ ...r }));
}

function saveAutoCorrectRules(rules: AutoCorrectRule[]) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_AUTOCORRECT_RULES, JSON.stringify(rules));
    }
  } catch (e) {
    console.warn('Failed to persist AutoCorrect rules:', e);
  }
}

function loadInitialAutoCorrectEnabled(): boolean {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_AUTOCORRECT_ENABLED);
      if (raw !== null) {
        return raw === 'true';
      }
    }
  } catch (e) {
    console.error('Failed to load AutoCorrect enabled flag:', e);
  }
  return true;
}

function saveAutoCorrectEnabled(enabled: boolean) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_AUTOCORRECT_ENABLED, String(enabled));
    }
  } catch (e) {
    console.warn('Failed to persist AutoCorrect enabled flag:', e);
  }
}

function loadInitialRecentFonts(): string[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_RECENT_FONTS) || localStorage.getItem('lords_words_recent_fonts_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, 5);
        }
      }
    }
  } catch (e) {
    console.error('Failed to load recent fonts:', e);
  }
  return ['Aptos', 'Calibri', 'Arial'];
}

function loadInitialPinnedFonts(): string[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_PINNED_FONTS) || localStorage.getItem('lords_words_pinned_fonts_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    }
  } catch (e) {
    console.error('Failed to load pinned fonts:', e);
  }
  return ['Calibri'];
}

// Memoized fast stats computation to optimize typing and formatting on big documents
let lastStatsHtml = '';
let lastStatsResult = { wordCount: 0, charCount: 0, readingTimeMinutes: 1 };

function computeStats(html: string) {
  if (!html) return { wordCount: 0, charCount: 0, readingTimeMinutes: 1 };
  if (html === lastStatsHtml) return lastStatsResult;

  const text = html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .trim();
  const words = text ? text.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const charCount = text.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  lastStatsHtml = html;
  lastStatsResult = { wordCount, charCount, readingTimeMinutes };
  return lastStatsResult;
}

// Load recents from localStorage
function loadInitialRecents(): RecentDocumentItem[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_RECENT);
      if (raw) return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load recent documents:', e);
  }
  const execTmpl = DOCUMENT_TEMPLATES.find((t) => t.id === 'executive_proposal') || DOCUMENT_TEMPLATES[1];
  const academicTmpl = DOCUMENT_TEMPLATES.find((t) => t.id === 'academic_paper') || DOCUMENT_TEMPLATES[2];

  return [
    {
      id: 'template-exec',
      title: 'Quarterly Strategic Performance Report',
      updatedAt: new Date(Date.now() - 3600000 * 2).toLocaleDateString(),
      wordCount: 284,
      previewSnippet: 'Prepared for project review and sharing in Signet Word...',
      content: execTmpl?.htmlContent || '<p>Quarterly Strategic Performance Report</p>',
    },
    {
      id: 'template-academic',
      title: 'Deterministic Local Document Computation',
      updatedAt: new Date(Date.now() - 86400000).toLocaleDateString(),
      wordCount: 195,
      previewSnippet: 'Modern cloud-dependent word processors introduce latency, privacy concerns...',
      content: academicTmpl?.htmlContent || '<p>Deterministic Local Document Computation</p>',
    },
  ];
}

// Load previously saved document from localStorage if available
function loadInitialCurrentDoc(): { metadata: DocumentMetadata; content: string; savedAt?: string } | null {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_CURRENT);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.content === 'string' && parsed.metadata) {
          return parsed;
        }
      }
    }
  } catch (e) {
    console.error('Failed to load initial current document:', e);
  }
  return null;
}

const savedDoc = loadInitialCurrentDoc();
const initialTemplate = DOCUMENT_TEMPLATES.find((t) => t.id === 'blank') || DOCUMENT_TEMPLATES[0];
const initialContent = savedDoc ? savedDoc.content : initialTemplate.htmlContent;
const initialStats = computeStats(initialContent);

function getSectionMetaFromMetadata(meta?: Partial<DocumentMetadata>) {
  if (!meta) return undefined;
  return {
    pageSize: meta.pageSize,
    orientation: meta.orientation,
    margins: meta.margins,
    columns: meta.columns,
  };
}

const defaultMetadata: DocumentMetadata = {
  id: 'doc-initial',
  title: 'Untitled document',
  author: getStoredUserName(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  wordCount: initialStats.wordCount,
  charCount: initialStats.charCount,
  readingTimeMinutes: initialStats.readingTimeMinutes,
  pageSize: 'a4',
  orientation: 'portrait',
  margins: { top: 1, bottom: 1, left: 1, right: 1 },
  zoom: 100,
  pageNumberFormat: 'none',
  pageNumberPosition: 'right',
  showHeader: false,
  showFooter: false,
  headerText: '',
  footerText: '',
  columns: 1,
  columnGap: '0.5in',
  columnLineBetween: true,
  columnPreset: 'one',
  theme: 'office',
  styleSet: 'default',
  colorPalette: 'office',
  fontPairing: 'office',
  paragraphSpacing: 'open',
  effectsTheme: 'office',
  pageColor: '#FFFFFF',
  watermark: {
    enabled: false,
    text: '',
    font: 'Calibri',
    fontSize: 72,
    color: '#CBD5E1',
    layout: 'diagonal',
    opacity: 0.15,
  },
  pageBorder: {
    enabled: false,
    style: 'none',
    lineStyle: 'solid',
    color: '#000000',
    widthPt: 1.5,
    edges: { top: true, bottom: true, left: true, right: true },
    artStyle: 'none',
    distancePt: 18,
    applyTo: 'all_pages',
  },
};

const initialMetadata: DocumentMetadata = savedDoc?.metadata
  ? {
      ...defaultMetadata,
      ...savedDoc.metadata,
      wordCount: initialStats.wordCount,
      charCount: initialStats.charCount,
      readingTimeMinutes: initialStats.readingTimeMinutes,
      pageNumberFormat: savedDoc.metadata.pageNumberFormat || 'none',
      pageNumberPosition: savedDoc.metadata.pageNumberPosition || 'right',
      pageSize: savedDoc.metadata.pageSize || 'a4',
      orientation: savedDoc.metadata.orientation || 'portrait',
      margins: {
        top: savedDoc.metadata.margins?.top ?? 1,
        bottom: savedDoc.metadata.margins?.bottom ?? 1,
        left: savedDoc.metadata.margins?.left ?? 1,
        right: savedDoc.metadata.margins?.right ?? 1,
      },
      columns: savedDoc.metadata.columns ?? 1,
      columnGap: savedDoc.metadata.columnGap ?? '0.5in',
      columnLineBetween: savedDoc.metadata.columnLineBetween ?? true,
      columnPreset: savedDoc.metadata.columnPreset ?? 'one',
    }
  : defaultMetadata;

export const DEFAULT_RECIPIENTS: RecipientItem[] = [];

export const SAMPLE_CORPORATE_CONTACTS: RecipientItem[] = [
  { id: 'c1', selected: true, title: 'Mr.', firstName: 'Alexander', lastName: 'Hamilton', company: 'Treasury & Financial Corp', address1: '57 Wall Street', city: 'New York', state: 'NY', zipCode: '10005', country: 'United States', email: 'a.hamilton@treasury.gov', phone: '(212) 555-0101', jobTitle: 'Chief Financial Officer', department: 'Executive' },
  { id: 'c2', selected: true, title: 'Dr.', firstName: 'Eleanor', lastName: 'Vance', company: 'Global Science Institute', address1: '450 Cambridge Park Dr', city: 'Boston', state: 'MA', zipCode: '02140', country: 'United States', email: 'e.vance@gsi-research.org', phone: '(617) 555-0182', jobTitle: 'Director of Research', department: 'R&D' },
  { id: 'c3', selected: true, title: 'Ms.', firstName: 'Sophia', lastName: 'Chen', company: 'Apex Technologies Inc', address1: '100 Silicon Way, Suite 400', city: 'San Jose', state: 'CA', zipCode: '95134', country: 'United States', email: 'sophia.chen@apextech.io', phone: '(408) 555-0199', jobTitle: 'Vice President of Product', department: 'Product' },
  { id: 'c4', selected: true, title: 'Mr.', firstName: 'David', lastName: 'Kim', company: 'Pacific Horizon Logistics', address1: '782 Industrial Parkway', city: 'Seattle', state: 'WA', zipCode: '98101', country: 'United States', email: 'dkim@pacifichorizon.com', phone: '(206) 555-0144', jobTitle: 'Operations Manager', department: 'Operations' },
  { id: 'c5', selected: true, title: 'Mrs.', firstName: 'Margaret', lastName: 'Thatcher', company: 'Consolidated Enterprises', address1: '12 Westminster Terrace', city: 'London', state: 'London', zipCode: 'SW1A 1AA', country: 'United Kingdom', email: 'm.thatcher@enterprise.co.uk', phone: '+44 20 7946 0912', jobTitle: 'Executive Director', department: 'Management' },
  { id: 'c6', selected: true, title: 'Mr.', firstName: 'Marcus', lastName: 'Aurelius', company: 'Imperial Capital Group', address1: '1800 Avenue of the Stars', city: 'Los Angeles', state: 'CA', zipCode: '90067', country: 'United States', email: 'm.aurelius@imperialcap.com', phone: '(310) 555-0133', jobTitle: 'Managing Partner', department: 'Finance' },
  { id: 'c7', selected: true, title: 'Dr.', firstName: 'Olivia', lastName: 'Rodriguez', company: 'Southwest Medical Center', address1: '2400 Healthcare Blvd', city: 'Austin', state: 'TX', zipCode: '78705', country: 'United States', email: 'o.rodriguez@swmed.org', phone: '(512) 555-0167', jobTitle: 'Chief Medical Officer', department: 'Medicine' },
  { id: 'c8', selected: true, title: 'Mr.', firstName: 'Benjamin', lastName: 'Franklin', company: 'Pennsylvania Gazette & Press', address1: '320 Market Street', city: 'Philadelphia', state: 'PA', zipCode: '19106', country: 'United States', email: 'ben.franklin@phillypress.org', phone: '(215) 555-0122', jobTitle: 'Publisher & Ambassador', department: 'Communications' },
];

const initialTabId = initialMetadata.id || 'doc-initial';
const initialTabs: DocumentTab[] = [
  {
    id: initialTabId,
    title: initialMetadata.title || 'Untitled document',
    content: initialContent,
    metadata: { ...initialMetadata, id: initialTabId },
    hasUnsavedChanges: false,
    history: [initialContent],
    historyIndex: 0,
    lastSavedContent: initialContent,
    lastSavedAt: savedDoc?.savedAt || undefined,
  },
];

export const useDocumentStore = create<DocumentState>((set, get) => ({
  metadata: initialMetadata,
  content: initialContent,
  hasUnsavedChanges: false,
  documentTabs: initialTabs,
  activeTabId: initialTabId,
  secondaryTabId: null,
  setSecondaryTabId: (tabId: string | null) => set({ secondaryTabId: tabId }),
  setHasUnsavedChanges: (hasUnsavedChanges: boolean) => {
    const current = get();
    const updatedTabs = (current.documentTabs || []).map((t) =>
      t.id === current.activeTabId ? { ...t, hasUnsavedChanges } : t
    );
    set({
      hasUnsavedChanges,
      documentTabs: updatedTabs,
    });
  },

  openNewDocumentTab: (options?: { title?: string; content?: string; copyCurrent?: boolean; selectAsSecondary?: boolean }) => {
    const state = get();

    // 1. Snapshot current active tab
    let currentHtml = state.content;
    try {
      const engineHtml = TauriDocxService.getEngine().toHtml();
      if (engineHtml && engineHtml.trim()) {
        currentHtml = engineHtml;
      }
    } catch {}

    const updatedTabs = (state.documentTabs || []).map((tab) => {
      if (tab.id === state.activeTabId) {
        return {
          ...tab,
          content: currentHtml,
          metadata: { ...state.metadata },
          hasUnsavedChanges: state.hasUnsavedChanges,
          history: state.history,
          historyIndex: state.historyIndex,
        };
      }
      return tab;
    });

    // 2. Generate next title
    let nextTitle = options?.title;
    if (!nextTitle) {
      const docNumbers = updatedTabs
        .map((t) => {
          const trimmed = t.title.trim();
          if (trimmed.toLowerCase() === 'untitled document') return 1;
          const m = trimmed.match(/^Untitled document\s+(\d+)$/i);
          return m ? parseInt(m[1], 10) : 0;
        })
        .filter((n) => n > 0);
      const maxNum = docNumbers.length > 0 ? Math.max(...docNumbers) : 0;
      nextTitle = maxNum === 0 ? 'Untitled document' : `Untitled document ${maxNum + 1}`;
    }

    const newDocId = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newContent = options?.copyCurrent
      ? currentHtml
      : (options?.content ?? '<p></p>');
    const stats = computeStats(newContent);

    const newMetadata: DocumentMetadata = {
      ...defaultMetadata,
      id: newDocId,
      title: nextTitle,
      author: get().userName || getStoredUserName(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
    };

    const newTab: DocumentTab = {
      id: newDocId,
      title: nextTitle,
      content: newContent,
      metadata: newMetadata,
      hasUnsavedChanges: false,
      history: [newContent],
      historyIndex: 0,
    };

    if (options?.selectAsSecondary) {
      set({
        documentTabs: [...updatedTabs, newTab],
        secondaryTabId: newDocId,
      });
      try {
        TauriDocxService.loadHtml(newContent, nextTitle, newDocId, getSectionMetaFromMetadata(newMetadata));
      } catch {}
      return newDocId;
    }

    set({
      documentTabs: [...updatedTabs, newTab],
      activeTabId: newDocId,
      content: newContent,
      metadata: newMetadata,
      hasUnsavedChanges: false,
      history: [newContent],
      historyIndex: 0,
      canUndo: false,
      canRedo: false,
      currentPage: 1,
      totalPages: 1,
    });

    try {
      TauriDocxService.loadHtml(newContent, nextTitle, undefined, getSectionMetaFromMetadata(newMetadata)).then(async () => {
        TauriDocxService.getEngine().clearHistory();
        const undoHist = await TauriDocxService.getUndoHistory();
        const redoHist = await TauriDocxService.getRedoHistory();
        set({
          undoHistory: undoHist,
          redoHistory: redoHist,
          canUndo: false,
          canRedo: false,
          hasUnsavedChanges: false,
        });
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
      }).catch((err) => {
        console.warn('Native engine loadHtml note on open tab:', err);
      });
    } catch {}

    return newDocId;
  },

  switchDocumentTab: (tabId: string) => {
    const state = get();
    if (tabId === state.activeTabId) return;

    // Snapshot current active tab
    let currentHtml = state.content;
    try {
      const engineHtml = TauriDocxService.getEngine().toHtml();
      if (engineHtml && engineHtml.trim()) {
        currentHtml = engineHtml;
      }
    } catch {}

    const eng = TauriDocxService.getEngine();
    const leavingUndo = eng.getUndoStack ? eng.getUndoStack() : [];
    const leavingRedo = eng.getRedoStack ? eng.getRedoStack() : [];

    const updatedTabs = (state.documentTabs || []).map((tab) => {
      if (tab.id === state.activeTabId) {
        return {
          ...tab,
          content: currentHtml,
          metadata: { ...state.metadata },
          hasUnsavedChanges: state.hasUnsavedChanges,
          history: state.history,
          historyIndex: state.historyIndex,
          undoStack: leavingUndo,
          redoStack: leavingRedo,
        };
      }
      return tab;
    });

    const targetTab = updatedTabs.find((t) => t.id === tabId);
    if (!targetTab) return;

    const prevActiveId = state.activeTabId;
    let nextSecondaryId = state.secondaryTabId;
    if (tabId === state.secondaryTabId) {
      // Swapping tabs between split panes
      nextSecondaryId = prevActiveId;
    }

    set({
      documentTabs: updatedTabs,
      activeTabId: targetTab.id,
      secondaryTabId: nextSecondaryId,
      content: targetTab.content,
      metadata: { ...targetTab.metadata, id: targetTab.id },
      hasUnsavedChanges: targetTab.hasUnsavedChanges,
      history: targetTab.history || [targetTab.content],
      historyIndex: targetTab.historyIndex ?? 0,
      canUndo: (targetTab.undoStack?.length ?? 0) > 0,
      canRedo: (targetTab.redoStack?.length ?? 0) > 0,
      currentPage: 1,
    });

    try {
      TauriDocxService.loadHtml(
        targetTab.content || '<p></p>',
        targetTab.title,
        undefined,
        getSectionMetaFromMetadata(targetTab.metadata)
      ).then(async () => {
        const currentEng = TauriDocxService.getEngine();
        if (targetTab.undoStack && currentEng.setUndoStack) {
          currentEng.setUndoStack(targetTab.undoStack);
        } else if (currentEng.clearHistory) {
          currentEng.clearHistory();
        }
        if (targetTab.redoStack && currentEng.setRedoStack) {
          currentEng.setRedoStack(targetTab.redoStack);
        }
        const undoHist = await TauriDocxService.getUndoHistory();
        const redoHist = await TauriDocxService.getRedoHistory();
        set({
          undoHistory: undoHist,
          redoHistory: redoHist,
          canUndo: undoHist.length > 0,
          canRedo: redoHist.length > 0,
        });
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
      }).catch((err) => {
        console.warn('Native engine loadHtml note on switch tab:', err);
      });
    } catch {}
  },

  closeDocumentTab: (tabId: string) => {
    const state = get();
    const tabIndex = (state.documentTabs || []).findIndex((t) => t.id === tabId);
    if (tabIndex === -1) return;

    TauriDocxService.removeTabEngine(tabId);
    const remainingTabs = (state.documentTabs || []).filter((t) => t.id !== tabId);

    if (remainingTabs.length === 0) {
      const freshId = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const freshContent = '<p></p>';
      const freshMetadata: DocumentMetadata = {
        ...defaultMetadata,
        id: freshId,
        title: 'Untitled document',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const freshTab: DocumentTab = {
        id: freshId,
        title: 'Untitled document',
        content: freshContent,
        metadata: freshMetadata,
        hasUnsavedChanges: false,
        history: [freshContent],
        historyIndex: 0,
      };
      set({
        documentTabs: [freshTab],
        activeTabId: freshId,
        secondaryTabId: null,
        content: freshContent,
        metadata: freshMetadata,
        hasUnsavedChanges: false,
        history: [freshContent],
        historyIndex: 0,
        canUndo: false,
        canRedo: false,
        currentPage: 1,
        totalPages: 1,
      });
      try {
        TauriDocxService.loadHtml(
          freshContent,
          'Untitled document',
          undefined,
          getSectionMetaFromMetadata(freshMetadata)
        );
      } catch {}
      return;
    }

    if (state.activeTabId === tabId) {
      const nextIndex = tabIndex > 0 ? tabIndex - 1 : 0;
      const nextTab = remainingTabs[nextIndex];
      let nextSecondary = state.secondaryTabId;
      if (tabId === state.secondaryTabId) {
        const remainingOthers = remainingTabs.filter((t) => t.id !== nextTab.id);
        nextSecondary = remainingOthers.length > 0 ? remainingOthers[0].id : null;
      }
      set({
        documentTabs: remainingTabs,
        activeTabId: nextTab.id,
        secondaryTabId: nextSecondary,
        content: nextTab.content,
        metadata: { ...nextTab.metadata, id: nextTab.id },
        hasUnsavedChanges: nextTab.hasUnsavedChanges,
        history: nextTab.history || [nextTab.content],
        historyIndex: nextTab.historyIndex ?? 0,
        canUndo: (nextTab.historyIndex ?? 0) > 0,
        canRedo: nextTab.history ? nextTab.history.length - 1 > (nextTab.historyIndex ?? 0) : false,
        currentPage: 1,
      });
      try {
        TauriDocxService.loadHtml(
          nextTab.content || '<p></p>',
          nextTab.title,
          undefined,
          getSectionMetaFromMetadata(nextTab.metadata)
        ).then(() => {
          window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        });
      } catch {}
    } else {
      let nextSecondary = state.secondaryTabId;
      if (tabId === state.secondaryTabId) {
        const remainingOthers = remainingTabs.filter((t) => t.id !== state.activeTabId);
        nextSecondary = remainingOthers.length > 0 ? remainingOthers[0].id : null;
      }
      set({ documentTabs: remainingTabs, secondaryTabId: nextSecondary });
    }
  },

  renameDocumentTab: (tabId: string, newTitle: string) => {
    const trimmed = newTitle.trim() || 'Untitled';
    const state = get();
    const updatedTabs = (state.documentTabs || []).map((t) => {
      if (t.id === tabId) {
        return {
          ...t,
          title: trimmed,
          metadata: { ...t.metadata, title: trimmed, updatedAt: new Date().toISOString() },
          hasUnsavedChanges: true,
        };
      }
      return t;
    });

    if (state.activeTabId === tabId) {
      set({
        documentTabs: updatedTabs,
        metadata: { ...state.metadata, title: trimmed, updatedAt: new Date().toISOString() },
        hasUnsavedChanges: true,
      });
    } else {
      set({ documentTabs: updatedTabs });
    }
  },

  tabToCloseConfirm: null,
  setTabToCloseConfirm: (tab) => set({ tabToCloseConfirm: tab }),

  requestCloseTab: (tabId: string) => {
    const state = get();
    const tab = (state.documentTabs || []).find((t) => t.id === tabId);
    if (!tab) return;
    const isCurrentActive = tab.id === state.activeTabId;
    const isUnsaved = tab.hasUnsavedChanges || (isCurrentActive && state.hasUnsavedChanges);
    if (isUnsaved) {
      set({
        tabToCloseConfirm: {
          ...tab,
          title: tab.title || state.metadata.title || 'Untitled document',
          hasUnsavedChanges: true,
        },
      });
    } else {
      state.closeDocumentTab(tabId);
    }
  },

  isRightSidebarOpen: false,
  setRightSidebarOpen: (open) => set({ isRightSidebarOpen: open }),
  toggleRightSidebar: () => set((s) => ({ isRightSidebarOpen: !s.isRightSidebarOpen })),
  rightSidebarActiveTab: 'documents',
  setRightSidebarActiveTab: (tab) => set({ rightSidebarActiveTab: tab }),

  undoHistory: [],
  redoHistory: [],
  canUndo: false,
  canRedo: false,
  history: [initialContent],
  historyIndex: 0,
  maxHistorySteps: 25,
  setMaxHistorySteps: (steps: number) => set({ maxHistorySteps: Math.max(5, steps) }),

  // Auto-Save Management
  isAutoSaveEnabled: INITIAL_AUTOSAVE_ENABLED,
  autoSaveIntervalSeconds: INITIAL_AUTOSAVE_INTERVAL,
  lastAutoSavedAt: savedDoc?.savedAt || null,
  isAutoSaving: false,
  isSaving: false,
  autoSaveCountdownSeconds: INITIAL_AUTOSAVE_INTERVAL || 30,
  setAutoSaveEnabled: (enabled: boolean) => {
    set((state) => {
      const nextInterval: AutoSaveIntervalSeconds =
        enabled && state.autoSaveIntervalSeconds === 0 ? 30 : state.autoSaveIntervalSeconds;
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY_AUTOSAVE_ENABLED, String(enabled));
          if (nextInterval !== state.autoSaveIntervalSeconds) {
            localStorage.setItem(STORAGE_KEY_AUTOSAVE_INTERVAL, String(nextInterval));
          }
        }
      } catch {}
      return {
        isAutoSaveEnabled: enabled,
        autoSaveIntervalSeconds: nextInterval,
        autoSaveCountdownSeconds: nextInterval || 30,
      };
    });
    if (!isApplyingExternalSuiteSync()) {
      const st = get();
      void patchSuiteSettings({
        preferences: {
          autoSaveEnabled: st.isAutoSaveEnabled,
          autoSaveIntervalSeconds: st.autoSaveIntervalSeconds,
        },
      });
    }
  },
  setAutoSaveIntervalSeconds: (seconds: AutoSaveIntervalSeconds) => {
    const enabled = seconds > 0;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY_AUTOSAVE_INTERVAL, String(seconds));
        localStorage.setItem(STORAGE_KEY_AUTOSAVE_ENABLED, String(enabled));
      }
    } catch {}
    set({
      autoSaveIntervalSeconds: seconds,
      isAutoSaveEnabled: enabled,
      autoSaveCountdownSeconds: seconds,
    });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({
        preferences: {
          autoSaveEnabled: enabled,
          autoSaveIntervalSeconds: seconds,
        },
      });
    }
  },
  toggleAutoSave: () => {
    set((state) => {
      const nextEnabled = !state.isAutoSaveEnabled;
      const nextInterval: AutoSaveIntervalSeconds =
        nextEnabled && state.autoSaveIntervalSeconds === 0 ? 30 : state.autoSaveIntervalSeconds;
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY_AUTOSAVE_ENABLED, String(nextEnabled));
          if (nextInterval !== state.autoSaveIntervalSeconds) {
            localStorage.setItem(STORAGE_KEY_AUTOSAVE_INTERVAL, String(nextInterval));
          }
        }
      } catch {}
      return {
        isAutoSaveEnabled: nextEnabled,
        autoSaveIntervalSeconds: nextInterval,
        autoSaveCountdownSeconds: nextInterval || 30,
      };
    });
    if (!isApplyingExternalSuiteSync()) {
      const st = get();
      void patchSuiteSettings({
        preferences: {
          autoSaveEnabled: st.isAutoSaveEnabled,
          autoSaveIntervalSeconds: st.autoSaveIntervalSeconds,
        },
      });
    }
  },
  setIsAutoSaving: (isSaving: boolean) => set({ isAutoSaving: isSaving }),
  setIsSaving: (isSaving: boolean) => set({ isSaving }),
  setAutoSaveCountdown: (seconds: number) => set({ autoSaveCountdownSeconds: seconds }),

  activeTab: (() => {
    const order = getStoredRibbonTabOrder();
    const hidden = getStoredHiddenRibbonTabs(order);
    return order.find((id) => !hidden.includes(id)) || 'home';
  })(),
  isRibbonCollapsed: false,
  showFormattingMarks: false,
  isFormatPainterActive: false,
  copiedStyle: null,
  isClipboardDialogOpen: false,
  isFontDialogOpen: false,
  isParagraphDialogOpen: false,
  isStylesPaneOpen: false,
  isBackstageOpen: true,
  isOpeningStartupFile: false,
  setIsOpeningStartupFile: (isOpeningStartupFile: boolean) => set({ isOpeningStartupFile }),
  isImportingDocument: false,
  importingDocumentName: null,
  setImportingDocumentState: (isImportingDocument: boolean, fileName?: string | null) =>
    set({
      isImportingDocument,
      importingDocumentName: isImportingDocument ? fileName ?? null : null,
    }),
  backstageActiveSection: 'home',
  optionsActiveTab: 'general',
  setOptionsActiveTab: (optionsActiveTab: string) => set({ optionsActiveTab }),
  openOptionsToTab: (tab: string) =>
    set({ isBackstageOpen: true, backstageActiveSection: 'options', optionsActiveTab: tab }),
  isCopilotOpen: false,
  isFindReplaceOpen: false,
  findReplaceInitialTab: 'find',
  isStatsOpen: false,
  isDesktopModalOpen: false,
  isPageNumberModalOpen: false,
  currentPage: 1,
  totalPages: 1,
  setCurrentPage: (page: number) => set({ currentPage: Math.max(1, page) }),
  setTotalPages: (total: number) =>
    set((s) => ({
      totalPages: Math.max(1, total),
      metadata: { ...s.metadata, pageCount: Math.max(1, total) },
    })),
  isRulerVisible: true,
  userName: getStoredUserName(),
  setUserName: (name: string) => {
    const clean = (name || '').trim() || 'User';
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_USER_NAME, clean);
      } catch {}
    }
    set((s) => ({
      userName: clean,
      metadata: { ...s.metadata, author: clean },
      documentTabs: (s.documentTabs || []).map((t) =>
        t.id === s.activeTabId ? { ...t, metadata: { ...t.metadata, author: clean } } : t
      ),
    }));
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({
        user: {
          userName: clean,
          initials: deriveInitials(clean),
        },
      });
    }
  },
  isDarkCanvas: getStoredAppTheme() === 'dark' || getStoredAppTheme() === 'colorful-dark',
  pageMovement: 'vertical',
  setPageMovement: (pageMovement) => set({ pageMovement }),
  isGridlinesVisible: false,
  toggleGridlines: () => set((s) => ({ isGridlinesVisible: !s.isGridlinesVisible })),
  setGridlinesVisible: (isGridlinesVisible) => set({ isGridlinesVisible }),
  isNavigationPaneVisible: false,
  toggleNavigationPane: () => set((s) => ({ isNavigationPaneVisible: !s.isNavigationPaneVisible })),
  setNavigationPaneVisible: (isNavigationPaneVisible) => set({ isNavigationPaneVisible }),
  isImmersiveLearningActive: false,
  toggleImmersiveLearning: () => set((s) => ({ isImmersiveLearningActive: !s.isImmersiveLearningActive })),
  setImmersiveLearningActive: (isImmersiveLearningActive) => set({ isImmersiveLearningActive }),
  isSplitWindowActive: false,
  toggleSplitWindow: () => set((s) => ({ isSplitWindowActive: !s.isSplitWindowActive })),
  setSplitWindowActive: (isSplitWindowActive) => set({ isSplitWindowActive }),
  splitOrientation: 'horizontal',
  setSplitOrientation: (splitOrientation) => set({ splitOrientation }),
  isSynchronousScrolling: true,
  toggleSynchronousScrolling: () => set((s) => ({ isSynchronousScrolling: !s.isSynchronousScrolling })),
  splitRatio: 50,
  setSplitRatio: (splitRatio) => set({ splitRatio }),
  immersiveColumnWidth: 'moderate',
  setImmersiveColumnWidth: (immersiveColumnWidth) => set({ immersiveColumnWidth }),
  immersivePageColor: 'none',
  setImmersivePageColor: (immersivePageColor) => set({ immersivePageColor }),
  immersiveTextSpacing: false,
  toggleImmersiveTextSpacing: () => set((s) => ({ immersiveTextSpacing: !s.immersiveTextSpacing })),
  immersiveSyllables: false,
  toggleImmersiveSyllables: () => set((s) => ({ immersiveSyllables: !s.immersiveSyllables })),
  isZoomDialogOpen: false,
  setZoomDialogOpen: (isZoomDialogOpen) => set({ isZoomDialogOpen }),
  isMacrosDialogOpen: false,
  macrosDialogMode: 'view',
  setMacrosDialogOpen: (isMacrosDialogOpen, mode = 'view') =>
    set({ isMacrosDialogOpen, macrosDialogMode: mode }),
  fitMode: 'custom',
  setFitMode: (fitMode) => set({ fitMode }),
  appTheme: getStoredAppTheme(),
  accentColor: getStoredAccentPreset(),
  customAccentColor: getStoredCustomAccentColor(),
  accentBrightness: getStoredAccentBrightness(),
  customColors: getStoredCustomColors(),
  customColorModal: { isOpen: false, initialColor: '#185ABD' },
  ribbonDensity: getStoredRibbonDensity(),
  ribbonTabOrder: getStoredRibbonTabOrder(),
  hiddenRibbonTabs: getStoredHiddenRibbonTabs(getStoredRibbonTabOrder()),
  miniToolbarEnabledGroups: getStoredMiniToolbarGroups(),
  visibleStatusBarItems: getStoredStatusBarItems(),
  keyBindings: getStoredKeyBindings(),
  customWatermarks: getStoredCustomWatermarks(),
  isReadMode: false,
  isSpellCheckEnabled: true,
  proofingLanguage: (() => {
    if (typeof window === 'undefined') return 'en-US' as ProofingLanguageId;
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROOFING_LANGUAGE);
      if (!saved) return 'en-US' as ProofingLanguageId;
      const normalized = normalizeProofingLanguageId(saved);
      const installed = usePluginStore.getState().installedPlugins;
      return isProofingLanguageUnlocked(normalized, installed) ? normalized : 'en-US';
    } catch {
      return 'en-US' as ProofingLanguageId;
    }
  })(),
  spellErrorCount: 0,
  isSpellingDialogOpen: false,
  isCropDialogOpen: false,
  autoCorrectRules: loadInitialAutoCorrectRules(),
  isAutoCorrectEnabled: loadInitialAutoCorrectEnabled(),

  // Review Tab Initial State
  isTrackChangesActive: false,
  isTrackChangesPaused: false,
  trackedRevisions: [],
  activeRevisionId: null,
  lastSavedContent: initialContent,
  isReviewingPaneOpen: false,
  isDocumentProtected: false,
  documentProtectionPassword: '',
  isDocumentEncrypted: false,
  documentEncryptionHash: '',
  isRestrictEditingDialogOpen: false,
  isCompareDialogOpen: false,
  isAccessibilityDialogOpen: false,
  isThesaurusDialogOpen: false,
  thesaurusInitialWord: '',
  isCommentsVisible: true,
  isCommentsPanelOpen: false,
  comments: [],
  commentAuthorFilter: 'all',
  activeCommentId: null,
  findQuery: '',
  replaceQuery: '',
  searchMatchIndex: -1,
  searchMatchTotal: 0,
  findMatches: [],

  tabStops: [
    { id: 'tab-default-1', positionInches: 0.5, type: 'left' },
    { id: 'tab-default-2', positionInches: 3.0, type: 'center' },
  ],
  setTabStops: (tabs: TabStopItem[]) => set({ tabStops: tabs }),
  setPageBorder: (border: Partial<PageBorderConfig>) => {
    const cur = get().metadata.pageBorder || {
      enabled: false,
      style: 'none',
      lineStyle: 'solid',
      color: '#000000',
      widthPt: 1.5,
      edges: { top: true, bottom: true, left: true, right: true },
      artStyle: 'none',
      distancePt: 18,
      applyTo: 'all_pages',
    };
    set({
      metadata: {
        ...get().metadata,
        pageBorder: { ...cur, ...border },
        updatedAt: new Date().toISOString(),
      },
      hasUnsavedChanges: true,
    });
  },

  recentFonts: loadInitialRecentFonts(),
  pinnedFonts: loadInitialPinnedFonts(),

  activeFormatting: {
    fontName: 'Calibri',
    fontSize: '11pt',
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    subscript: false,
    superscript: false,
    color: '#000000',
    highlight: 'transparent',
    align: 'left',
    isBulletList: false,
    isOrderedList: false,
    lineSpacing: '1.15',
    heading: 'Normal',
  },

  isTableActive: false,
  setIsTableActive: (active) => set({ isTableActive: active }),
  tableStyleOptions: {
    headerRow: true,
    totalRow: false,
    bandedRows: true,
    firstColumn: false,
    lastColumn: false,
    bandedColumns: false,
  },
  setTableStyleOptions: (opts) =>
    set((s) => ({
      tableStyleOptions: { ...s.tableStyleOptions, ...opts },
    })),
  tableThemeColor: '#185ABD',
  setTableThemeColor: (color) => set({ tableThemeColor: color }),
  tableStylePreset: 'plain_grid',
  setTableStylePreset: (preset) => set({ tableStylePreset: preset }),
  tableBorderType: 'all',
  setTableBorderType: (borderType) => set({ tableBorderType: borderType }),
  canMergeTableCells: false,
  setCanMergeTableCells: (canMerge) => set({ canMergeTableCells: canMerge }),
  canSplitTableCell: false,
  setCanSplitTableCell: (canSplit) => set({ canSplitTableCell: canSplit }),

  recentDocuments: loadInitialRecents(),

  setContent: (newContent: string, addToHistory = true) => {
    const state = get();
    if (newContent === state.content) return;

    const stats = computeStats(newContent);

    let newHistory = state.history;
    let newIndex = state.historyIndex;

    if (addToHistory) {
      // Truncate future if branched and enforce configurable max steps (default 25)
      const historySlice = state.history.slice(0, state.historyIndex + 1);
      newHistory = [...historySlice, newContent].slice(-state.maxHistorySteps);
      newIndex = newHistory.length - 1;
    }

    const updatedMetadata = {
      ...state.metadata,
      ...(addToHistory ? { updatedAt: new Date().toISOString() } : {}),
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
    };

    set({
      content: newContent,
      history: newHistory,
      historyIndex: newIndex,
      documentTabs: (state.documentTabs || []).map((t) =>
        t.id === state.activeTabId
          ? {
              ...t,
              content: newContent,
              hasUnsavedChanges: addToHistory ? true : t.hasUnsavedChanges,
              history: newHistory,
              historyIndex: newIndex,
              metadata: updatedMetadata,
            }
          : t
      ),
      ...(addToHistory ? { hasUnsavedChanges: true } : {}),
      metadata: updatedMetadata,
    });
  },

  undo: async () => {
    const res = await TauriDocxService.undo();
    const current = get();
    const engineHtml = TauriDocxService.getEngine().toHtml() || current.content;
    const stats = computeStats(engineHtml);
    const updatedMetadata = {
      ...current.metadata,
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
    };
    const undoHist = await TauriDocxService.getUndoHistory();
    const redoHist = await TauriDocxService.getRedoHistory();
    const updatedTabs = (current.documentTabs || []).map((t) =>
      t.id === current.activeTabId
        ? { ...t, content: engineHtml, metadata: updatedMetadata, hasUnsavedChanges: true }
        : t
    );
    set({
      content: engineHtml,
      metadata: updatedMetadata,
      documentTabs: updatedTabs,
      hasUnsavedChanges: true,
      undoHistory: undoHist,
      redoHistory: redoHist,
      canUndo: TauriDocxService.canUndo(),
      canRedo: TauriDocxService.canRedo(),
    });
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    return res;
  },

  redo: async () => {
    const res = await TauriDocxService.redo();
    const current = get();
    const engineHtml = TauriDocxService.getEngine().toHtml() || current.content;
    const stats = computeStats(engineHtml);
    const updatedMetadata = {
      ...current.metadata,
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
    };
    const undoHist = await TauriDocxService.getUndoHistory();
    const redoHist = await TauriDocxService.getRedoHistory();
    const updatedTabs = (current.documentTabs || []).map((t) =>
      t.id === current.activeTabId
        ? { ...t, content: engineHtml, metadata: updatedMetadata, hasUnsavedChanges: true }
        : t
    );
    set({
      content: engineHtml,
      metadata: updatedMetadata,
      documentTabs: updatedTabs,
      hasUnsavedChanges: true,
      undoHistory: undoHist,
      redoHistory: redoHist,
      canUndo: TauriDocxService.canUndo(),
      canRedo: TauriDocxService.canRedo(),
    });
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    return res;
  },

  undoMultiple: async (count: number) => {
    const res = await TauriDocxService.undoMultiple(count);
    const current = get();
    const engineHtml = TauriDocxService.getEngine().toHtml() || current.content;
    const stats = computeStats(engineHtml);
    const updatedMetadata = {
      ...current.metadata,
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
    };
    const undoHist = await TauriDocxService.getUndoHistory();
    const redoHist = await TauriDocxService.getRedoHistory();
    const updatedTabs = (current.documentTabs || []).map((t) =>
      t.id === current.activeTabId
        ? { ...t, content: engineHtml, metadata: updatedMetadata, hasUnsavedChanges: true }
        : t
    );
    set({
      content: engineHtml,
      metadata: updatedMetadata,
      documentTabs: updatedTabs,
      hasUnsavedChanges: true,
      undoHistory: undoHist,
      redoHistory: redoHist,
      canUndo: TauriDocxService.canUndo(),
      canRedo: TauriDocxService.canRedo(),
    });
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    return res;
  },

  redoMultiple: async (count: number) => {
    const res = await TauriDocxService.redoMultiple(count);
    const current = get();
    const engineHtml = TauriDocxService.getEngine().toHtml() || current.content;
    const stats = computeStats(engineHtml);
    const updatedMetadata = {
      ...current.metadata,
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
    };
    const undoHist = await TauriDocxService.getUndoHistory();
    const redoHist = await TauriDocxService.getRedoHistory();
    const updatedTabs = (current.documentTabs || []).map((t) =>
      t.id === current.activeTabId
        ? { ...t, content: engineHtml, metadata: updatedMetadata, hasUnsavedChanges: true }
        : t
    );
    set({
      content: engineHtml,
      metadata: updatedMetadata,
      documentTabs: updatedTabs,
      hasUnsavedChanges: true,
      undoHistory: undoHist,
      redoHistory: redoHist,
      canUndo: TauriDocxService.canUndo(),
      canRedo: TauriDocxService.canRedo(),
    });
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    return res;
  },

  refreshHistory: async () => {
    const undoHist = await TauriDocxService.getUndoHistory();
    const redoHist = await TauriDocxService.getRedoHistory();
    set({
      undoHistory: undoHist,
      redoHistory: redoHist,
      canUndo: TauriDocxService.canUndo(),
      canRedo: TauriDocxService.canRedo(),
    });
  },

  setTitle: (title: string) => {
    const current = get();
    const updatedMetadata = { ...current.metadata, title, updatedAt: new Date().toISOString() };
    set({
      metadata: updatedMetadata,
      documentTabs: (current.documentTabs || []).map((t) =>
        t.id === current.activeTabId
          ? { ...t, title, metadata: updatedMetadata, hasUnsavedChanges: true }
          : t
      ),
      hasUnsavedChanges: true,
    });
  },

  setZoom: (zoom: number, preserveFitMode = false) => {
    const clamped = Math.min(500, Math.max(10, zoom));
    set({
      metadata: { ...get().metadata, zoom: clamped },
      ...(preserveFitMode ? {} : { fitMode: 'custom' }),
    });
  },

  // Bookmarks & Hyperlinks dialog state
  isBookmarksModalOpen: false,
  selectedBookmarkForEdit: undefined,
  setBookmarksModalOpen: (open, initialBookmark) =>
    set({ isBookmarksModalOpen: open, selectedBookmarkForEdit: initialBookmark }),

  isLinkModalOpen: false,
  linkModalInitialUrl: undefined,
  linkModalInitialText: undefined,
  setLinkModalOpen: (open, initialUrl, initialText) =>
    set({ isLinkModalOpen: open, linkModalInitialUrl: initialUrl, linkModalInitialText: initialText }),

  // Native Dialog States
  isCommentModalOpen: false,
  setCommentModalOpen: (open) => set({ isCommentModalOpen: open }),
  isCaptionDialogOpen: false,
  setCaptionDialogOpen: (open) => set({ isCaptionDialogOpen: open }),
  isSmartLookupOpen: false,
  smartLookupQuery: '',
  setSmartLookupOpen: (open, query = '') => set({ isSmartLookupOpen: open, smartLookupQuery: query }),
  isInsertTableDialogOpen: false,
  setInsertTableDialogOpen: (open) => set({ isInsertTableDialogOpen: open }),
  isDropCapDialogOpen: false,
  setDropCapDialogOpen: (open) => set({ isDropCapDialogOpen: open }),
  isDateTimeDialogOpen: false,
  setDateTimeDialogOpen: (open) => set({ isDateTimeDialogOpen: open }),
  isSignatureLineDialogOpen: false,
  signatureLineMode: 'setup',
  signatureLineTargetId: null,
  setSignatureLineDialogOpen: (open, mode = 'setup', targetId = null) =>
    set({
      isSignatureLineDialogOpen: open,
      signatureLineMode: mode,
      signatureLineTargetId: targetId,
    }),
  isEncryptDialogOpen: false,
  setEncryptDialogOpen: (open) => set({ isEncryptDialogOpen: open }),
  isInsertPictureUrlDialogOpen: false,
  setInsertPictureUrlDialogOpen: (open) => set({ isInsertPictureUrlDialogOpen: open }),
  isDataImportModalOpen: false,
  dataImportInitialMode: 'table',
  setDataImportModalOpen: (open, mode = 'table') =>
    set({ isDataImportModalOpen: open, dataImportInitialMode: mode }),
  isExitConfirmOpen: false,
  setExitConfirmOpen: (open) => set({ isExitConfirmOpen: open }),
  messageDialog: null,
  showMessageBox: (options) => set({ messageDialog: options }),
  closeMessageBox: () => set({ messageDialog: null }),

  // Design Tab actions
  isWatermarkDialogOpen: false,
  setWatermarkDialogOpen: (open) => set({ isWatermarkDialogOpen: open }),
  isPageBorderDialogOpen: false,
  setPageBorderDialogOpen: (open) => set({ isPageBorderDialogOpen: open }),
  setDocumentTheme: (themeId) => {
    set((s) => ({
      metadata: { ...s.metadata, theme: themeId, colorPalette: themeId, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    }));
  },
  setStyleSet: (styleSetId) => {
    set((s) => ({
      metadata: { ...s.metadata, styleSet: styleSetId, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    }));
  },
  setColorPalette: (paletteId) => {
    set((s) => ({
      metadata: { ...s.metadata, colorPalette: paletteId, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    }));
  },
  setFontPairing: (fontPairingId) => {
    set((s) => ({
      metadata: { ...s.metadata, fontPairing: fontPairingId, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    }));
  },
  setDocParagraphSpacing: (spacing) => {
    set((s) => ({
      metadata: { ...s.metadata, paragraphSpacing: spacing, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    }));
  },
  setEffectsTheme: (effectsId) => {
    set((s) => ({
      metadata: { ...s.metadata, effectsTheme: effectsId, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    }));
  },
  setPageColor: (color) => {
    set((s) => ({
      metadata: { ...s.metadata, pageColor: color, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    }));
  },
  isSampleDocActive: false,
  toggleSampleDoc: async () => {
    const res = await TauriDocxService.toggleSampleDesignDocument();
    set({
      isSampleDocActive: res.isActive,
      hasUnsavedChanges: true,
    });
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    return res.isActive;
  },
  resetDesignToDefault: async () => {
    let defaults = {
      theme: 'office',
      styleSet: 'default',
      colorPalette: 'office',
      fontPairing: 'office',
      paragraphSpacing: 'open',
      effectsTheme: 'office',
      pageColor: '#FFFFFF',
    };
    try {
      const stored = localStorage.getItem(STORAGE_KEY_DEFAULT_DESIGN) || localStorage.getItem('lords_words_default_design');
      if (stored) {
        defaults = { ...defaults, ...JSON.parse(stored) };
      }
    } catch {}

    await TauriDocxService.setTheme(defaults.theme);
    await TauriDocxService.setStyleSet(defaults.styleSet);
    await TauriDocxService.setColorPalette(defaults.colorPalette);
    await TauriDocxService.setFontPairing(defaults.fontPairing);
    await TauriDocxService.setDocParagraphSpacing(defaults.paragraphSpacing as any);
    await TauriDocxService.setEffectsTheme(defaults.effectsTheme);
    await TauriDocxService.setPageColor(defaults.pageColor);

    set((s) => ({
      metadata: {
        ...s.metadata,
        theme: defaults.theme,
        styleSet: defaults.styleSet,
        colorPalette: defaults.colorPalette,
        fontPairing: defaults.fontPairing,
        paragraphSpacing: defaults.paragraphSpacing as any,
        effectsTheme: defaults.effectsTheme,
        pageColor: defaults.pageColor,
        updatedAt: new Date().toISOString(),
      },
      hasUnsavedChanges: true,
    }));
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
  },
  insertSampleDesignDocument: () => {
    get().toggleSampleDoc();
  },
  setWatermark: (watermark) => {
    set((s) => {
      const cur = s.metadata.watermark || {
        enabled: false,
        text: '',
        font: 'Calibri',
        fontSize: 72,
        color: '#CBD5E1',
        layout: 'diagonal',
        opacity: 0.15,
      };
      const updated = watermark === null ? { ...cur, enabled: false, text: '' } : { ...cur, ...watermark };
      return {
        metadata: { ...s.metadata, watermark: updated, updatedAt: new Date().toISOString() },
        hasUnsavedChanges: true,
      };
    });
  },

  setMargins: (margins: PageMargins) => {
    set({
      metadata: { ...get().metadata, margins, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setOrientation: (orientation: PageOrientation) => {
    set({
      metadata: { ...get().metadata, orientation, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setPageSize: (pageSize: PageSize) => {
    set({
      metadata: { ...get().metadata, pageSize, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setPageNumberFormat: (format: PageNumberFormat) => {
    set({
      metadata: { ...get().metadata, pageNumberFormat: format, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setPageNumberPosition: (pos: PageNumberPosition) => {
    set({
      metadata: { ...get().metadata, pageNumberPosition: pos, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setHeaderFooter: (
    headerText?: string,
    footerText?: string,
    showHeader?: boolean,
    showFooter?: boolean,
    options?: {
      headerStyle?: string;
      footerStyle?: string;
      differentFirstPage?: boolean;
      headerDistanceFromTop?: number;
      footerDistanceFromBottom?: number;
    }
  ) => {
    set({
      metadata: {
        ...get().metadata,
        ...(headerText !== undefined && { headerText }),
        ...(footerText !== undefined && { footerText }),
        ...(showHeader !== undefined && { showHeader }),
        ...(showFooter !== undefined && { showFooter }),
        ...(options?.headerStyle !== undefined && { headerStyle: options.headerStyle }),
        ...(options?.footerStyle !== undefined && { footerStyle: options.footerStyle }),
        ...(options?.differentFirstPage !== undefined && { differentFirstPage: options.differentFirstPage }),
        ...(options?.headerDistanceFromTop !== undefined && { headerDistanceFromTop: options.headerDistanceFromTop }),
        ...(options?.footerDistanceFromBottom !== undefined && { footerDistanceFromBottom: options.footerDistanceFromBottom }),
        updatedAt: new Date().toISOString(),
      },
      hasUnsavedChanges: true,
    });
  },

  setActiveTab: (activeTab: RibbonTab) => set({ activeTab }),

  setBackstageOpen: (isBackstageOpen: boolean, section: BackstageSection = 'home') =>
    set({ isBackstageOpen, backstageActiveSection: section }),

  setCopilotOpen: (isCopilotOpen: boolean) => set({ isCopilotOpen }),

  setFindReplaceOpen: (
    isFindReplaceOpen: boolean,
    tab: 'find' | 'replace' = 'find',
    initialSearch?: string
  ) =>
    set({
      isFindReplaceOpen,
      findReplaceInitialTab: tab,
      findReplaceInitialSearch: initialSearch,
    }),

  setStatsOpen: (isStatsOpen: boolean) => set({ isStatsOpen }),

  setDesktopModalOpen: (isDesktopModalOpen: boolean) => set({ isDesktopModalOpen }),

  setPageNumberModalOpen: (isPageNumberModalOpen: boolean) => set({ isPageNumberModalOpen }),

  toggleRuler: () => set((s) => ({ isRulerVisible: !s.isRulerVisible })),

  toggleDarkCanvas: () => {
    let nextDark = false;
    set((s) => {
      nextDark = !s.isDarkCanvas;
      applyCanvasThemeToDom(nextDark);
      return { isDarkCanvas: nextDark };
    });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ appearance: { darkCanvas: nextDark } });
    }
  },
  setDarkCanvas: (isDarkCanvas: boolean) => {
    applyCanvasThemeToDom(isDarkCanvas);
    set({ isDarkCanvas });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ appearance: { darkCanvas: isDarkCanvas } });
    }
  },
  setAppTheme: (theme: OfficeAppTheme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('word_office_theme', theme);
    }
    applyThemeToDom(theme);
    const { accentColor, customAccentColor, accentBrightness } = get();
    applyAccentColorToDom(accentColor, customAccentColor, theme, accentBrightness);
    const nextDarkCanvas = theme === 'dark' || theme === 'colorful-dark';
    applyCanvasThemeToDom(nextDarkCanvas);
    set({
      appTheme: theme,
      isDarkCanvas: nextDarkCanvas,
    });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({
        appearance: {
          appTheme: theme,
          colorScheme: deriveColorScheme(theme),
          darkCanvas: nextDarkCanvas,
        },
      });
    }
  },
  setAccentColor: (preset: AppAccentPreset, customHex?: string) => {
    const nextCustom = customHex ? normalizeHex(customHex) : get().customAccentColor;
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_ACCENT_PRESET, preset);
      if (customHex) {
        localStorage.setItem(STORAGE_KEY_ACCENT_CUSTOM, nextCustom);
      }
    }
    applyAccentColorToDom(preset, nextCustom, get().appTheme, get().accentBrightness);
    set({
      accentColor: preset,
      customAccentColor: nextCustom,
    });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({
        appearance: {
          accentPreset: preset,
          customAccentHex: nextCustom,
        },
      });
    }
  },
  setAccentBrightness: (brightness: number) => {
    const clamped = clampAccentBrightness(brightness);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_ACCENT_BRIGHTNESS, String(clamped));
    }
    const { accentColor, customAccentColor, appTheme } = get();
    applyAccentColorToDom(accentColor, customAccentColor, appTheme, clamped);
    set({ accentBrightness: clamped });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ appearance: { accentBrightness: clamped } });
    }
  },
  addCustomColor: (hex: string) => {
    if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test((hex || '').trim())) return;
    const norm = normalizeHex(hex);
    set((s) => {
      const next = [norm, ...s.customColors.filter((c) => c !== norm)].slice(0, 24);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY_CUSTOM_COLORS, JSON.stringify(next));
        } catch {}
      }
      return { customColors: next };
    });
  },
  removeCustomColor: (hex: string) => {
    const norm = normalizeHex(hex);
    set((s) => {
      const next = s.customColors.filter((c) => c !== norm);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY_CUSTOM_COLORS, JSON.stringify(next));
        } catch {}
      }
      return { customColors: next };
    });
  },
  openCustomColorEditor: ({ initialColor, title, onApply }) => {
    const valid =
      initialColor && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(initialColor.trim())
        ? normalizeHex(initialColor)
        : '#185ABD';
    set({
      customColorModal: {
        isOpen: true,
        initialColor: valid,
        title,
        onApply,
      },
    });
  },
  closeCustomColorEditor: () =>
    set({
      customColorModal: {
        isOpen: false,
        initialColor: '#185ABD',
      },
    }),
  setRibbonDensity: (density: RibbonDensity) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_RIBBON_DENSITY, density);
    }
    applyRibbonDensityToDom(density);
    set({ ribbonDensity: density });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ appearance: { ribbonDensity: density } });
    }
  },
  setRibbonTabOrder: (order: MainRibbonTabId[]) => {
    const normalized = normalizeRibbonTabOrder(order);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_RIBBON_TAB_ORDER, JSON.stringify(normalized));
      } catch {}
    }
    set({ ribbonTabOrder: normalized });
  },
  toggleRibbonTabVisibility: (tabId: MainRibbonTabId) => {
    const { ribbonTabOrder, hiddenRibbonTabs, activeTab } = get();
    const isHidden = hiddenRibbonTabs.includes(tabId);
    if (!isHidden) {
      const visibleAfterHide = ribbonTabOrder.filter((id) => id !== tabId && !hiddenRibbonTabs.includes(id));
      if (visibleAfterHide.length === 0) {
        return false;
      }
      const nextHidden = [...hiddenRibbonTabs, tabId];
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY_HIDDEN_RIBBON_TABS, JSON.stringify(nextHidden));
        } catch {}
      }
      set({
        hiddenRibbonTabs: nextHidden,
        activeTab: activeTab === tabId ? visibleAfterHide[0] : activeTab,
      });
      return true;
    } else {
      const nextHidden = hiddenRibbonTabs.filter((id) => id !== tabId);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY_HIDDEN_RIBBON_TABS, JSON.stringify(nextHidden));
        } catch {}
      }
      set({ hiddenRibbonTabs: nextHidden });
      return true;
    }
  },
  resetRibbonCustomization: () => {
    const defaultOrder = DEFAULT_RIBBON_TABS.map((t) => t.id);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY_RIBBON_TAB_ORDER);
        localStorage.removeItem(STORAGE_KEY_HIDDEN_RIBBON_TABS);
      } catch {}
    }
    set({
      ribbonTabOrder: defaultOrder,
      hiddenRibbonTabs: [],
    });
  },
  toggleMiniToolbarGroup: (groupId: MiniToolbarGroupId) => {
    const { miniToolbarEnabledGroups } = get();
    const isEnabled = miniToolbarEnabledGroups.includes(groupId);
    if (isEnabled && miniToolbarEnabledGroups.length <= 1) {
      return false;
    }
    const defaultOrder = DEFAULT_MINI_TOOLBAR_GROUPS.map((g) => g.id);
    const next = isEnabled
      ? miniToolbarEnabledGroups.filter((id) => id !== groupId)
      : defaultOrder.filter((id) => id === groupId || miniToolbarEnabledGroups.includes(id));
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_MINI_TOOLBAR_GROUPS, JSON.stringify(next));
      } catch {}
    }
    set({ miniToolbarEnabledGroups: next });
    return true;
  },
  resetMiniToolbarGroups: () => {
    const defaultGroups = DEFAULT_MINI_TOOLBAR_GROUPS.map((g) => g.id);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY_MINI_TOOLBAR_GROUPS);
      } catch {}
    }
    set({ miniToolbarEnabledGroups: defaultGroups });
  },
  toggleStatusBarItem: (itemId: StatusBarItemId) => {
    const { visibleStatusBarItems } = get();
    const isVisible = visibleStatusBarItems.includes(itemId);
    const defaultOrder = DEFAULT_STATUS_BAR_ITEMS.map((i) => i.id);
    const next = isVisible
      ? visibleStatusBarItems.filter((id) => id !== itemId)
      : defaultOrder.filter((id) => id === itemId || visibleStatusBarItems.includes(id));
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_STATUS_BAR_ITEMS, JSON.stringify(next));
      } catch {}
    }
    set({ visibleStatusBarItems: next });
  },
  resetStatusBarItems: () => {
    const defaultItems = [...DEFAULT_VISIBLE_STATUS_BAR_ITEMS];
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY_STATUS_BAR_ITEMS);
      } catch {}
    }
    set({ visibleStatusBarItems: defaultItems });
  },
  setKeyBinding: (commandId: string, combo: string, options?: { replaceConflicts?: boolean }) => {
    const { keyBindings } = get();
    const normalized = combo.trim() === '' ? '' : normalizeKeyCombo(combo);
    const next: Record<string, string> = { ...keyBindings };
    if (options?.replaceConflicts && normalized) {
      for (const [id, existing] of Object.entries(next)) {
        if (id !== commandId && normalizeKeyCombo(existing) === normalized) {
          next[id] = '';
        }
      }
    }
    next[commandId] = normalized;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_KEY_BINDINGS, JSON.stringify(next));
      } catch {}
    }
    set({ keyBindings: next });
  },
  resetKeyBinding: (commandId: string) => {
    const defaultCombo = DEFAULT_KEY_BINDINGS[commandId] ?? '';
    get().setKeyBinding(commandId, defaultCombo, { replaceConflicts: true });
  },
  resetAllKeyBindings: () => {
    const defaults: Record<string, string> = { ...DEFAULT_KEY_BINDINGS };
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY_KEY_BINDINGS);
      } catch {}
    }
    set({ keyBindings: defaults });
  },
  addCustomWatermark: (preset) => {
    const cleanName = (preset.name || '').trim() || preset.text.trim() || 'Custom Watermark';
    const nextItem: CustomWatermarkPreset = {
      id: `custom_wm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      text: (preset.text || '').trim() || 'CONFIDENTIAL',
      font: preset.font || 'Calibri',
      fontSize: preset.fontSize || 72,
      color: preset.color || '#CBD5E1',
      layout: preset.layout === 'horizontal' ? 'horizontal' : 'diagonal',
      opacity: typeof preset.opacity === 'number' ? preset.opacity : 0.15,
    };
    set((s) => {
      const next = [
        nextItem,
        ...s.customWatermarks.filter(
          (w) => w.name.toLowerCase() !== cleanName.toLowerCase()
        ),
      ].slice(0, 20);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY_CUSTOM_WATERMARKS, JSON.stringify(next));
        } catch {}
      }
      return { customWatermarks: next };
    });
    return nextItem;
  },
  removeCustomWatermark: (id: string) => {
    set((s) => {
      const next = s.customWatermarks.filter((w) => w.id !== id);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY_CUSTOM_WATERMARKS, JSON.stringify(next));
        } catch {}
      }
      return { customWatermarks: next };
    });
  },

  viewMode: 'print',
  webViewport: 'desktop',
  setWebViewport: (webViewport: 'desktop' | 'tablet' | 'mobile' | 'fluid') => set({ webViewport }),
  setViewMode: (viewMode: ViewMode) =>
    set({
      viewMode,
      isReadMode: viewMode === 'read',
    }),

  setReadMode: (isReadMode: boolean) =>
    set({
      isReadMode,
      viewMode: isReadMode ? 'read' : 'print',
    }),
  toggleReadMode: () =>
    set((s) => {
      const nextRead = !s.isReadMode;
      return {
        isReadMode: nextRead,
        viewMode: nextRead ? 'read' : 'print',
      };
    }),

  toggleRibbonCollapsed: () => set((s) => ({ isRibbonCollapsed: !s.isRibbonCollapsed })),
  setRibbonCollapsed: (isRibbonCollapsed: boolean) => set({ isRibbonCollapsed }),

  toggleFormattingMarks: () => set((s) => ({ showFormattingMarks: !s.showFormattingMarks })),

  setFormatPainter: (isFormatPainterActive: boolean, copiedStyle: Record<string, string> | null = null) =>
    set({ isFormatPainterActive, copiedStyle }),

  setClipboardDialogOpen: (isClipboardDialogOpen: boolean) => set({ isClipboardDialogOpen }),
  setFontDialogOpen: (isFontDialogOpen: boolean) => set({ isFontDialogOpen }),
  setParagraphDialogOpen: (isParagraphDialogOpen: boolean) => set({ isParagraphDialogOpen }),
  setStylesPaneOpen: (isStylesPaneOpen: boolean) => set({ isStylesPaneOpen }),
  isPageSetupDialogOpen: false,
  pageSetupInitialTab: 'margins',
  setPageSetupDialogOpen: (isPageSetupDialogOpen: boolean, initialTab: 'margins' | 'paper' | 'layout' | 'columns' = 'margins') =>
    set({ isPageSetupDialogOpen, pageSetupInitialTab: initialTab }),
  isSelectionPaneOpen: false,
  setSelectionPaneOpen: (isSelectionPaneOpen: boolean) => set({ isSelectionPaneOpen }),
  toggleSelectionPane: () => set((s) => ({ isSelectionPaneOpen: !s.isSelectionPaneOpen })),
  isTranslatorPaneOpen: false,
  translatorInitialMode: 'selection',
  setTranslatorPaneOpen: (isTranslatorPaneOpen: boolean, mode: 'selection' | 'document' = 'selection') =>
    set({ isTranslatorPaneOpen, translatorInitialMode: mode }),
  toggleTranslatorPane: (mode: 'selection' | 'document' = 'selection') =>
    set((s) => ({
      isTranslatorPaneOpen: !s.isTranslatorPaneOpen,
      translatorInitialMode: mode,
    })),

  // Custom Columns Dialog
  isColumnsDialogOpen: false,
  setColumnsDialogOpen: (isColumnsDialogOpen: boolean) => set({ isColumnsDialogOpen }),

  // Icon Library Dialog
  isIconLibraryOpen: false,
  setIconLibraryOpen: (isIconLibraryOpen: boolean) => set({ isIconLibraryOpen }),

  // SmartArt Design & State
  isSmartArtActive: false,
  setIsSmartArtActive: (isSmartArtActive: boolean) =>
    set((s) => ({
      isSmartArtActive,
      activeTab: !isSmartArtActive && s.activeTab === 'smartart_design' ? 'home' : s.activeTab,
      isSmartArtTextPaneOpen: isSmartArtActive ? s.isSmartArtTextPaneOpen : false,
    })),
  smartArtLayout: 'basic_list',
  setSmartArtLayout: (smartArtLayout: SmartArtLayoutType) => set({ smartArtLayout }),
  smartArtColorTheme: 'colorful',
  setSmartArtColorTheme: (smartArtColorTheme: string) => set({ smartArtColorTheme }),
  isSmartArtTextPaneOpen: false,
  setSmartArtTextPaneOpen: (open: boolean) => set({ isSmartArtTextPaneOpen: open }),
  toggleSmartArtTextPane: () => set((s) => ({ isSmartArtTextPaneOpen: !s.isSmartArtTextPaneOpen })),
  isSmartArtGalleryOpen: false,
  setSmartArtGalleryOpen: (open: boolean) => set({ isSmartArtGalleryOpen: open }),
  smartArtItems: [
    { id: 'sa-item-1', text: 'Plan', level: 0 },
    { id: 'sa-item-2', text: 'Build', level: 0 },
    { id: 'sa-item-3', text: 'Test', level: 0 },
    { id: 'sa-item-4', text: 'Ship', level: 1 },
  ],
  setSmartArtItems: (items: SmartArtItem[]) => set({ smartArtItems: items }),
  selectedSmartArtItemId: 'sa-item-4',
  setSelectedSmartArtItemId: (selectedSmartArtItemId: string | null) => set({ selectedSmartArtItemId }),

  // Picture Format & State
  isPictureActive: false,
  setIsPictureActive: (isPictureActive: boolean) =>
    set((s) => ({
      isPictureActive,
      activeTab: !isPictureActive && s.activeTab === 'picture_format' ? 'home' : s.activeTab,
    })),
  activePictureSrc: null,
  setActivePictureSrc: (activePictureSrc) => set({ activePictureSrc }),
  isPictureAspectRatioLocked: true,
  setIsPictureAspectRatioLocked: (isPictureAspectRatioLocked) => set({ isPictureAspectRatioLocked }),
  togglePictureAspectRatioLocked: () => set((s) => ({ isPictureAspectRatioLocked: !s.isPictureAspectRatioLocked })),
  pictureDimensions: { width: 360, height: 240 },
  setPictureDimensions: (pictureDimensions) => set({ pictureDimensions }),

  // Chart Design & State
  isChartActive: false,
  setIsChartActive: (isChartActive: boolean) =>
    set((s) => ({
      isChartActive,
      activeTab: !isChartActive && s.activeTab === 'chart_design' ? 'home' : s.activeTab,
    })),
  chartType: 'column',
  setChartType: (chartType: string) => set({ chartType }),
  chartTitle: 'Sales Performance',
  setChartTitle: (chartTitle: string) => set({ chartTitle }),
  chartShowLegend: true,
  setChartShowLegend: (chartShowLegend: boolean) => set({ chartShowLegend }),
  chartLegendPosition: 'right',
  setChartLegendPosition: (chartLegendPosition) => set({ chartLegendPosition }),
  chartShowDataLabels: false,
  setChartShowDataLabels: (chartShowDataLabels: boolean) => set({ chartShowDataLabels }),
  chartWidthPt: 425.2,
  chartHeightPt: 212.6,
  setChartDimensions: (chartWidthPt: number, chartHeightPt: number) => set({ chartWidthPt, chartHeightPt }),
  isChartDataEditorOpen: false,
  setChartDataEditorOpen: (isChartDataEditorOpen: boolean) => set({ isChartDataEditorOpen }),
  isInsertChartModalOpen: false,
  insertChartModalMode: 'insert',
  setInsertChartModalOpen: (isInsertChartModalOpen: boolean, mode: 'insert' | 'change' = 'insert') =>
    set({ isInsertChartModalOpen, insertChartModalMode: mode }),
  chartData: {
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [
      { name: 'Series 1', values: [4.3, 2.5, 3.5, 4.5], color: '#4472C4' },
      { name: 'Series 2', values: [2.4, 4.4, 1.8, 2.8], color: '#ED7D31' },
      { name: 'Series 3', values: [2.0, 2.0, 3.0, 5.0], color: '#A5A5A5' },
    ],
  },
  setChartData: (chartData: any) => set({ chartData }),

  // Illustration & Drawing State
  activeIllustrationId: null,
  setActiveIllustrationId: (activeIllustrationId: string | null) =>
    set({
      activeIllustrationId,
      selectedIllustrationIds: activeIllustrationId ? [activeIllustrationId] : [],
    }),
  selectedIllustrationIds: [],
  setSelectedIllustrationIds: (selectedIllustrationIds: string[]) =>
    set({
      selectedIllustrationIds,
      activeIllustrationId:
        selectedIllustrationIds.length > 0
          ? selectedIllustrationIds[selectedIllustrationIds.length - 1]
          : null,
    }),
  toggleSelectIllustrationId: (id: string, multi = false) => {
    const current = get().selectedIllustrationIds;
    if (!multi) {
      set({ selectedIllustrationIds: [id], activeIllustrationId: id });
      return;
    }
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    set({
      selectedIllustrationIds: next,
      activeIllustrationId: next.length > 0 ? next[next.length - 1] : null,
    });
  },
  isDrawingActive: false,
  setIsDrawingActive: (isDrawingActive: boolean) => set({ isDrawingActive }),
  drawingFillColor: '#FFFFFF',
  setDrawingFillColor: (drawingFillColor: string) => set({ drawingFillColor }),
  drawingStrokeColor: '#0078D4',
  setDrawingStrokeColor: (drawingStrokeColor: string) => set({ drawingStrokeColor }),
  drawingStrokeWidth: 2,
  setDrawingStrokeWidth: (drawingStrokeWidth: number) => set({ drawingStrokeWidth }),
  drawingEffect: 'none',
  setDrawingEffect: (drawingEffect: string) => set({ drawingEffect }),

  // Draw Tab & Inking State Implementations
  pendingShapeToDraw: null,
  setPendingShapeToDraw: (pendingShapeToDraw: string | null) => set({ pendingShapeToDraw }),
  isDrawModeActive: false,
  setIsDrawModeActive: (isDrawModeActive: boolean) =>
    set((s) => ({
      isDrawModeActive,
      selectedStrokeIds: isDrawModeActive ? s.selectedStrokeIds : [],
    })),
  activeDrawTool: 'select' as DrawToolType,
  activeDrawPenId: 'pen_black',
  eraserMode: 'partial',
  setEraserMode: (eraserMode: 'partial' | 'stroke') => set({ eraserMode }),
  eraserSize: 16,
  setEraserSize: (eraserSize: number) => set({ eraserSize }),
  selectedStrokeIds: [],
  setSelectedStrokeIds: (selectedStrokeIds: string[]) => set({ selectedStrokeIds }),
  isShapeEditPointsActive: false,
  setShapeEditPointsActive: (isShapeEditPointsActive: boolean) => set({ isShapeEditPointsActive }),
  toggleShapeEditPoints: () => set((s) => ({ isShapeEditPointsActive: !s.isShapeEditPointsActive })),
  setActiveDrawTool: (activeDrawTool: DrawToolType) => {
    set((state) => {
      const matchedPen = state.drawPens.find((p) => p.id === state.activeDrawPenId && p.tool === activeDrawTool)
        || state.drawPens.find((p) => p.tool === activeDrawTool);
      return {
        activeDrawTool,
        isDrawModeActive: activeDrawTool !== 'select',
        selectedStrokeIds: activeDrawTool === 'lasso' ? state.selectedStrokeIds : [],
        activeDrawPenId: matchedPen ? matchedPen.id : state.activeDrawPenId,
        penColor:
          matchedPen?.color ||
          (activeDrawTool === 'red_pen'
            ? '#E81123'
            : activeDrawTool === 'pencil'
            ? '#5A626A'
            : activeDrawTool === 'highlighter'
            ? '#FFF100'
            : activeDrawTool === 'action_pen'
            ? '#0078D4'
            : activeDrawTool === 'galaxy_pen'
            ? '#9B51E0'
            : state.penColor),
        penWidth:
          matchedPen?.width ??
          (activeDrawTool === 'highlighter'
            ? 12
            : activeDrawTool === 'galaxy_pen'
            ? 3
            : activeDrawTool === 'eraser'
            ? state.eraserSize
            : state.penWidth),
        penEffect: matchedPen?.effect ?? (activeDrawTool === 'galaxy_pen' ? 'galaxy' : 'none'),
        penOpacity: matchedPen?.opacity ?? (activeDrawTool === 'highlighter' ? 0.45 : 1),
      };
    });
  },
  selectDrawPen: (pen: DrawPenItem) =>
    set({
      activeDrawTool: pen.tool,
      activeDrawPenId: pen.id,
      isDrawModeActive: true,
      selectedStrokeIds: [],
      penColor: pen.color,
      penWidth: pen.width,
      penEffect: pen.effect,
      penOpacity: pen.opacity,
    }),
  updateDrawPen: (id: string, updates: Partial<DrawPenItem>) =>
    set((s) => {
      const nextPens = s.drawPens.map((p) => (p.id === id ? { ...p, ...updates } : p));
      const isActive = s.activeDrawPenId === id;
      return {
        drawPens: nextPens,
        ...(isActive && updates.color !== undefined ? { penColor: updates.color } : {}),
        ...(isActive && updates.width !== undefined ? { penWidth: updates.width } : {}),
        ...(isActive && updates.effect !== undefined ? { penEffect: updates.effect } : {}),
        ...(isActive && updates.opacity !== undefined ? { penOpacity: updates.opacity } : {}),
      };
    }),
  penColor: '#000000',
  setPenColor: (penColor: string) =>
    set((s) => ({
      penColor,
      drawPens: s.drawPens.map((p) => (p.id === s.activeDrawPenId ? { ...p, color: penColor } : p)),
    })),
  penWidth: 2,
  setPenWidth: (penWidth: number) =>
    set((s) => ({
      penWidth,
      drawPens: s.drawPens.map((p) => (p.id === s.activeDrawPenId ? { ...p, width: penWidth } : p)),
    })),
  penEffect: 'none',
  setPenEffect: (penEffect: 'none' | 'galaxy' | 'rainbow' | 'gold') =>
    set((s) => ({
      penEffect,
      drawPens: s.drawPens.map((p) => (p.id === s.activeDrawPenId ? { ...p, effect: penEffect } : p)),
    })),
  penOpacity: 1,
  setPenOpacity: (penOpacity: number) => set({ penOpacity }),
  isRulerActive: false,
  setIsRulerActive: (isRulerActive: boolean) => set({ isRulerActive }),
  toggleStencilRuler: () => set((s) => ({ isRulerActive: !s.isRulerActive })),
  rulerAngle: 0,
  setRulerAngle: (rulerAngle: number) => set({ rulerAngle }),
  rulerPosition: { x: 180, y: 220 },
  setRulerPosition: (rulerPosition: { x: number; y: number }) => set({ rulerPosition }),
  inkToShapeEnabled: false,
  setInkToShapeEnabled: (inkToShapeEnabled: boolean) => set({ inkToShapeEnabled }),
  drawnStrokes: [],
  addDrawnStroke: (stroke: DrawnStroke) =>
    set((s) => ({ drawnStrokes: [...s.drawnStrokes, stroke] })),
  addDrawnStrokesBatch: (strokes: DrawnStroke[]) =>
    set((s) => ({ drawnStrokes: [...s.drawnStrokes, ...strokes] })),
  clearDrawnStrokes: (pageIndex?: number) =>
    set((s) => ({
      drawnStrokes:
        pageIndex !== undefined ? s.drawnStrokes.filter((st) => st.pageIndex !== pageIndex) : [],
      selectedStrokeIds: [],
    })),
  deleteDrawnStroke: (id: string) =>
    set((s) => ({
      drawnStrokes: s.drawnStrokes.filter((st) => st.id !== id),
      selectedStrokeIds: s.selectedStrokeIds.filter((sid) => sid !== id),
    })),
  deleteDrawnStrokes: (ids: string[]) =>
    set((s) => {
      const idSet = new Set(ids);
      return {
        drawnStrokes: s.drawnStrokes.filter((st) => !idSet.has(st.id)),
        selectedStrokeIds: s.selectedStrokeIds.filter((sid) => !idSet.has(sid)),
      };
    }),
  replacePageStrokes: (pageIndex: number, strokes: DrawnStroke[]) =>
    set((s) => ({
      drawnStrokes: [...s.drawnStrokes.filter((st) => st.pageIndex !== pageIndex), ...strokes],
    })),
  updateStrokesById: (ids: string[], updater: (s: DrawnStroke) => DrawnStroke) =>
    set((s) => {
      const idSet = new Set(ids);
      return {
        drawnStrokes: s.drawnStrokes.map((st) => (idSet.has(st.id) ? updater(st) : st)),
      };
    }),
  drawPens: [
    { id: 'pen_black', name: 'Black Pen', tool: 'pen', color: '#000000', width: 2, effect: 'none', opacity: 1 },
    { id: 'pen_red', name: 'Red Pen', tool: 'red_pen', color: '#E81123', width: 2, effect: 'none', opacity: 1 },
    { id: 'pen_galaxy', name: 'Galaxy Pen', tool: 'galaxy_pen', color: '#9B51E0', width: 3, effect: 'galaxy', opacity: 1 },
    { id: 'pen_pencil', name: 'Pencil', tool: 'pencil', color: '#5A626A', width: 1.5, effect: 'none', opacity: 0.85 },
    { id: 'pen_highlighter', name: 'Highlighter', tool: 'highlighter', color: '#FFF100', width: 12, effect: 'none', opacity: 0.45 },
    { id: 'pen_action', name: 'Action Pen', tool: 'action_pen', color: '#0078D4', width: 2, effect: 'none', opacity: 1 },
  ],
  addDrawPen: (pen: DrawPenItem) =>
    set((s) => ({
      drawPens: [...s.drawPens, pen],
      activeDrawPenId: pen.id,
      activeDrawTool: pen.tool,
      isDrawModeActive: true,
      penColor: pen.color,
      penWidth: pen.width,
      penEffect: pen.effect,
      penOpacity: pen.opacity,
    })),
  removeDrawPen: (id: string) =>
    set((s) => {
      const remaining = s.drawPens.filter((p) => p.id !== id);
      const nextActive = s.activeDrawPenId === id ? remaining[0] : undefined;
      return {
        drawPens: remaining,
        ...(nextActive
          ? {
              activeDrawPenId: nextActive.id,
              activeDrawTool: nextActive.tool,
              penColor: nextActive.color,
              penWidth: nextActive.width,
              penEffect: nextActive.effect,
              penOpacity: nextActive.opacity,
            }
          : {}),
      };
    }),
  insertShape: async (shapeId: string, options?: any) => {
    const updated = await TauriDocxService.insertShape(shapeId, options);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    }
  },
  groupSelectedShapes: async () => {
    const ids = get().selectedIllustrationIds;
    if (ids.length < 2) return;
    const updated = await TauriDocxService.groupShapes(ids);
    const newGroupId =
      updated
        .flatMap((p) => p.items)
        .filter((it): it is typeof it & { id: string } => it.type === 'Illustration' && Boolean((it as any).data?.isGroup || (it as any).data?.kind === 'group'))
        .map((it) => it.id)
        .pop() || null;
    set({
      selectedIllustrationIds: newGroupId ? [newGroupId] : [],
      activeIllustrationId: newGroupId,
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    }
  },
  ungroupSelectedShape: async (id?: string) => {
    const targetId = id || get().activeIllustrationId;
    if (!targetId) return;
    const updated = await TauriDocxService.ungroupShape(targetId);
    set({
      selectedIllustrationIds: [],
      activeIllustrationId: null,
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    }
  },
  mergeSelectedShapes: async (mode: 'union' | 'combine' | 'intersect' = 'union') => {
    const ids = get().selectedIllustrationIds;
    if (ids.length < 2) return;
    const updated = await TauriDocxService.mergeShapes(ids, mode);
    const newMergedId =
      updated
        .flatMap((p) => p.items)
        .filter((it): it is typeof it & { id: string } => it.type === 'Illustration' && (it as any).data?.kind === 'merged')
        .map((it) => it.id)
        .pop() || null;
    set({
      selectedIllustrationIds: newMergedId ? [newMergedId] : [],
      activeIllustrationId: newMergedId,
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    }
  },
  setShapeFillColor: async (color: string) => {
    const ids = get().selectedIllustrationIds;
    const activeId = get().activeIllustrationId;
    const targetIds = ids.length > 0 ? ids : (activeId ? [activeId] : []);
    const updated = await TauriDocxService.updateShapesFill(color, targetIds);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    }
  },
  setShapeStrokeColor: async (color: string, width?: number) => {
    const ids = get().selectedIllustrationIds;
    const activeId = get().activeIllustrationId;
    const targetIds = ids.length > 0 ? ids : (activeId ? [activeId] : []);
    const updated = await TauriDocxService.updateShapesStroke(color, width, targetIds);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    }
  },

  setColumns: (
    columns: number,
    gap = '0.5in',
    lineBetween = true,
    preset: 'one' | 'two' | 'three' | 'left' | 'right' = columns === 1 ? 'one' : columns === 2 ? 'two' : 'three'
  ) => {
    set({
      metadata: {
        ...get().metadata,
        columns,
        columnGap: gap,
        columnLineBetween: lineBetween,
        columnPreset: preset,
        updatedAt: new Date().toISOString(),
      },
      hasUnsavedChanges: true,
    });
  },

  setLineNumbers: (lineNumbers: 'none' | 'continuous' | 'restart_page') => {
    set({
      metadata: { ...get().metadata, lineNumbers, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setHyphenation: (hyphenation: 'none' | 'automatic' | 'manual') => {
    set({
      metadata: { ...get().metadata, hyphenation, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setParagraphIndent: (indent: { left?: number; right?: number }) => {
    const cur = get().metadata;
    set({
      metadata: {
        ...cur,
        leftIndent: indent.left !== undefined ? indent.left : cur.leftIndent ?? 0,
        rightIndent: indent.right !== undefined ? indent.right : cur.rightIndent ?? 0,
        updatedAt: new Date().toISOString(),
      },
      hasUnsavedChanges: true,
    });
  },

  setParagraphSpacing: (spacing: { before?: number; after?: number }) => {
    const cur = get().metadata;
    set({
      metadata: {
        ...cur,
        spacingBefore: spacing.before !== undefined ? spacing.before : cur.spacingBefore ?? 0,
        spacingAfter: spacing.after !== undefined ? spacing.after : cur.spacingAfter ?? 8,
        updatedAt: new Date().toISOString(),
      },
      hasUnsavedChanges: true,
    });
  },

  setSpellCheckEnabled: (isSpellCheckEnabled: boolean) => {
    set({ isSpellCheckEnabled });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ preferences: { spellCheckEnabled: isSpellCheckEnabled } });
    }
  },
  setProofingLanguage: (langInput: ProofingLanguageId | string) => {
    const langId = normalizeProofingLanguageId(langInput);
    const installedPlugins = usePluginStore.getState().installedPlugins;
    if (!isProofingLanguageUnlocked(langId, installedPlugins)) {
      return false;
    }
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_PROOFING_LANGUAGE, langId);
      } catch {}
    }
    set({ proofingLanguage: langId });
    void hunspellEngine.setLanguage(langId);
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ preferences: { proofingLanguage: langId } });
    }
    return true;
  },
  toggleSpellCheck: () => {
    let nextEnabled = true;
    set((s) => {
      nextEnabled = !s.isSpellCheckEnabled;
      return { isSpellCheckEnabled: nextEnabled };
    });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ preferences: { spellCheckEnabled: nextEnabled } });
    }
  },
  setSpellErrorCount: (spellErrorCount: number) => set({ spellErrorCount }),
  setSpellingDialogOpen: (isSpellingDialogOpen: boolean) => set({ isSpellingDialogOpen }),
  setCropDialogOpen: (isCropDialogOpen: boolean) => set({ isCropDialogOpen }),

  setAutoCorrectEnabled: (isAutoCorrectEnabled: boolean) => {
    saveAutoCorrectEnabled(isAutoCorrectEnabled);
    set({ isAutoCorrectEnabled });
  },
  toggleAutoCorrect: () =>
    set((s) => {
      const next = !s.isAutoCorrectEnabled;
      saveAutoCorrectEnabled(next);
      return { isAutoCorrectEnabled: next };
    }),
  setAutoCorrectRules: (rules: AutoCorrectRule[]) => {
    const cleaned = sanitizeAutoCorrectRules(rules);
    saveAutoCorrectRules(cleaned);
    set({ autoCorrectRules: cleaned });
  },
  addAutoCorrectRule: (rule: AutoCorrectRule) => {
    const trigger = rule.trigger.trim();
    const replacement = rule.replacement;
    if (!trigger || !replacement) return;
    set((s) => {
      const matchCase = Boolean(rule.matchCase);
      const idx = s.autoCorrectRules.findIndex((r) =>
        matchCase || r.matchCase
          ? r.trigger === trigger
          : r.trigger.toLowerCase() === trigger.toLowerCase()
      );
      const nextRule: AutoCorrectRule = {
        trigger,
        replacement,
        enabled: rule.enabled !== false,
        matchCase,
      };
      const updated =
        idx >= 0
          ? s.autoCorrectRules.map((r, i) => (i === idx ? nextRule : r))
          : [nextRule, ...s.autoCorrectRules];
      saveAutoCorrectRules(updated);
      return { autoCorrectRules: updated };
    });
  },
  updateAutoCorrectRule: (index: number, rule: AutoCorrectRule) => {
    const trigger = rule.trigger.trim();
    const replacement = rule.replacement;
    if (!trigger || !replacement) return;
    set((s) => {
      if (index < 0 || index >= s.autoCorrectRules.length) return {};
      const updated = s.autoCorrectRules.map((r, i) =>
        i === index
          ? {
              trigger,
              replacement,
              enabled: rule.enabled !== false,
              matchCase: Boolean(rule.matchCase),
            }
          : r
      );
      saveAutoCorrectRules(updated);
      return { autoCorrectRules: updated };
    });
  },
  deleteAutoCorrectRule: (index: number) =>
    set((s) => {
      const updated = s.autoCorrectRules.filter((_, i) => i !== index);
      saveAutoCorrectRules(updated);
      return { autoCorrectRules: updated };
    }),
  importAutoCorrectRules: (incoming: AutoCorrectRule[], mode: 'merge' | 'replace' = 'merge') => {
    const cleaned = sanitizeAutoCorrectRules(incoming);
    let added = 0;
    let updatedCount = 0;
    set((s) => {
      if (mode === 'replace') {
        added = cleaned.length;
        saveAutoCorrectRules(cleaned);
        return { autoCorrectRules: cleaned };
      }
      const next = [...s.autoCorrectRules];
      for (const rule of cleaned) {
        const idx = next.findIndex((r) =>
          rule.matchCase || r.matchCase
            ? r.trigger === rule.trigger
            : r.trigger.toLowerCase() === rule.trigger.toLowerCase()
        );
        if (idx >= 0) {
          next[idx] = rule;
          updatedCount++;
        } else {
          next.push(rule);
          added++;
        }
      }
      saveAutoCorrectRules(next);
      return { autoCorrectRules: next };
    });
    return { added, updated: updatedCount };
  },
  resetAutoCorrectRules: () => {
    const defaults = DEFAULT_AUTOCORRECT_RULES.map((r) => ({ ...r }));
    saveAutoCorrectRules(defaults);
    set({ autoCorrectRules: defaults });
  },

  // Review Tab Actions
  setTrackChangesActive: (active: boolean) => {
    const tabId = get().activeTabId;
    TauriDocxService.setTrackingChanges(active, 'Author', tabId);
    set({ isTrackChangesActive: active, isTrackChangesPaused: false });
  },
  toggleTrackChanges: () => {
    const current = get().isTrackChangesActive;
    const tabId = get().activeTabId;
    const next = !current;
    TauriDocxService.setTrackingChanges(next, 'Author', tabId);
    set({
      isTrackChangesActive: next,
      isTrackChangesPaused: false,
    });
  },
  setIsTrackChangesPaused: (paused: boolean) => {
    const active = get().isTrackChangesActive;
    const tabId = get().activeTabId;
    TauriDocxService.setTrackingChanges(active && !paused, 'Author', tabId);
    set({ isTrackChangesPaused: paused });
  },
  togglePauseTrackChanges: () => {
    const active = get().isTrackChangesActive;
    const currentPaused = get().isTrackChangesPaused;
    const nextPaused = !currentPaused;
    const tabId = get().activeTabId;
    TauriDocxService.setTrackingChanges(active && !nextPaused, 'Author', tabId);
    set({ isTrackChangesPaused: nextPaused });
  },
  setActiveRevisionId: (id: string | null) => set({ activeRevisionId: id }),
  getLastSavedContent: (tabId?: string) => {
    const state = get();
    const targetId = tabId || state.activeTabId;
    const tab = (state.documentTabs || []).find((t) => t.id === targetId);
    if (tab?.lastSavedContent && tab.lastSavedContent !== tab.content) return tab.lastSavedContent;
    if (tab?.lastSavedContent) return tab.lastSavedContent;
    if (state.lastSavedContent && state.lastSavedContent !== state.content) return state.lastSavedContent;
    try {
      const savedStr = localStorage.getItem('docuword_current_doc_v1');
      if (savedStr) {
        const parsed = JSON.parse(savedStr);
        if (parsed?.content) return parsed.content;
      }
    } catch {}
    if (state.lastSavedContent) return state.lastSavedContent;
    if (state.history && state.history.length > 0 && state.history[0]) {
      return state.history[0];
    }
    return state.content;
  },
  addTrackedRevision: (rev) => {
    const newRev: TrackedRevision = {
      ...rev,
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      _lastUpdated: Date.now(),
    };
    set((s) => ({
      trackedRevisions: [newRev, ...s.trackedRevisions],
      activeRevisionId: newRev.id,
    }));
    window.dispatchEvent(new CustomEvent('tracked-revisions-updated'));
  },
  trackTypingInsertion: (text: string, caretInfo) => {
    const state = get();
    if (!state.isTrackChangesActive || state.isTrackChangesPaused) return;
    if (!text) return;
    reviewService.trackTypingInsertion(text, caretInfo);
    set({
      trackedRevisions: reviewService.getRevisions(),
      activeRevisionId: reviewService.getActiveRevisionId(),
    });
  },

  trackDeletion: (text: string, caretInfo) => {
    const state = get();
    if (!state.isTrackChangesActive || state.isTrackChangesPaused) return;
    if (!text) return;
    reviewService.trackDeleteSelection(text, undefined, caretInfo);
    set({
      trackedRevisions: reviewService.getRevisions(),
      activeRevisionId: reviewService.getActiveRevisionId(),
    });
  },

  trackBackspaceChar: () => {
    const state = get();
    if (!state.isTrackChangesActive || state.isTrackChangesPaused) return;
    reviewService.trackDeletionChar('⌫');
    set({
      trackedRevisions: reviewService.getRevisions(),
      activeRevisionId: reviewService.getActiveRevisionId(),
    });
  },

  trackFormatChange: (command, value, targetWord, beforeFormatting, afterFormatting, caretInfo) => {
    const state = get();
    if (!state.isTrackChangesActive || state.isTrackChangesPaused) return;
    reviewService.trackFormatChange(command, value, targetWord, beforeFormatting, afterFormatting, caretInfo);
    set({
      trackedRevisions: reviewService.getRevisions(),
      activeRevisionId: reviewService.getActiveRevisionId(),
      hasUnsavedChanges: true,
    });
  },

  clearActiveRevision: () => {
    reviewService.clearActiveHighlight();
    set({ activeRevisionId: null });
  },

  acceptRevision: (id: string) => {
    const state = get();
    const tabId = state.activeTabId;
    reviewService.acceptRevision(id, tabId);
    const engine = TauriDocxService.getEngine(tabId);
    let currentHtml = state.content;
    try {
      const engHtml = engine.toHtml();
      if (engHtml && engHtml.trim()) currentHtml = engHtml;
    } catch {}

    const updatedTabs = (get().documentTabs || []).map((t) =>
      t.id === tabId
        ? {
            ...t,
            content: currentHtml,
            hasUnsavedChanges: true,
          }
        : t
    );

    const remainingRevs = reviewService.getRevisions();
    try {
      const docRevs = TauriDocxService.getTrackedRevisionsFromDoc(tabId);
      if (docRevs && docRevs.length > 0) {
        const rectMap = new Map(docRevs.map((r) => [r.id, r.rect]));
        remainingRevs.forEach((r) => {
          if (rectMap.has(r.id) && rectMap.get(r.id)) {
            r.rect = rectMap.get(r.id);
          }
        });
        reviewService.setRevisions(remainingRevs);
      }
    } catch {}

    set({
      content: currentHtml,
      hasUnsavedChanges: true,
      documentTabs: updatedTabs,
      trackedRevisions: remainingRevs,
      activeRevisionId: reviewService.getActiveRevisionId(),
    });
    state.saveDocumentLocally(false, false);
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo', { detail: { pages: [...engine.pages] } }));
  },

  rejectRevision: (id: string) => {
    const state = get();
    const tabId = state.activeTabId;
    const engine = TauriDocxService.getEngine(tabId);
    reviewService.rejectRevision(id, tabId);

    const updatedPages = [...engine.pages];
    let currentHtml = state.content;
    try {
      const engHtml = engine.toHtml();
      if (engHtml && engHtml.trim()) currentHtml = engHtml;
    } catch {}

    const updatedTabs = (get().documentTabs || []).map((t) =>
      t.id === tabId
        ? {
            ...t,
            content: currentHtml,
            hasUnsavedChanges: true,
          }
        : t
    );

    const remainingRevs = reviewService.getRevisions();
    try {
      const docRevs = TauriDocxService.getTrackedRevisionsFromDoc(tabId);
      if (docRevs && docRevs.length > 0) {
        const rectMap = new Map(docRevs.map((r) => [r.id, r.rect]));
        remainingRevs.forEach((r) => {
          if (rectMap.has(r.id) && rectMap.get(r.id)) {
            r.rect = rectMap.get(r.id);
          }
        });
        reviewService.setRevisions(remainingRevs);
      }
    } catch {}

    set({
      content: currentHtml,
      hasUnsavedChanges: true,
      documentTabs: updatedTabs,
      trackedRevisions: remainingRevs,
      activeRevisionId: reviewService.getActiveRevisionId(),
    });

    // Save state properly locally preserving unsaved dirty flag
    state.saveDocumentLocally(false, false);

    // Notify canvas to redraw with new pages immediately
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo', { detail: { pages: updatedPages } }));
  },

  acceptAllRevisions: () => {
    const state = get();
    const tabId = state.activeTabId;
    reviewService.acceptAll(tabId);
    const engine = TauriDocxService.getEngine(tabId);
    let currentHtml = state.content;
    try {
      const engHtml = engine.toHtml();
      if (engHtml && engHtml.trim()) currentHtml = engHtml;
    } catch {}

    const updatedTabs = (get().documentTabs || []).map((t) =>
      t.id === tabId
        ? {
            ...t,
            content: currentHtml,
            hasUnsavedChanges: true,
          }
        : t
    );

    set({
      content: currentHtml,
      hasUnsavedChanges: true,
      documentTabs: updatedTabs,
      trackedRevisions: [],
      activeRevisionId: null,
    });
    state.saveDocumentLocally(false, false);
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo', { detail: { pages: [...engine.pages] } }));
  },

  rejectAllRevisions: () => {
    const state = get();
    const tabId = state.activeTabId;
    const engine = TauriDocxService.getEngine(tabId);
    reviewService.rejectAll(tabId);

    const updatedPages = [...engine.pages];
    let currentHtml = state.content;
    try {
      const engHtml = engine.toHtml();
      if (engHtml && engHtml.trim()) currentHtml = engHtml;
    } catch {}

    const updatedTabs = (get().documentTabs || []).map((t) =>
      t.id === tabId
        ? {
            ...t,
            content: currentHtml,
            hasUnsavedChanges: true,
          }
        : t
    );

    set({
      content: currentHtml,
      hasUnsavedChanges: true,
      documentTabs: updatedTabs,
      trackedRevisions: [],
      activeRevisionId: null,
    });

    state.saveDocumentLocally(false, false);

    window.dispatchEvent(new CustomEvent('native-docx-undo-redo', { detail: { pages: updatedPages } }));
  },
  setReviewingPaneOpen: (open: boolean) => {
    set({ isReviewingPaneOpen: open, ...(open ? {} : { activeRevisionId: null }) });
    if (!open) {
      window.dispatchEvent(new CustomEvent('clear-revision-highlight'));
      try {
        TauriDocxService.clearSearchHighlights();
      } catch {}
    }
  },
  toggleReviewingPane: () => {
    const next = !get().isReviewingPaneOpen;
    set({ isReviewingPaneOpen: next, ...(next ? {} : { activeRevisionId: null }) });
    if (!next) {
      window.dispatchEvent(new CustomEvent('clear-revision-highlight'));
      try {
        TauriDocxService.clearSearchHighlights();
      } catch {}
    }
  },
  setDocumentProtected: (isProtected: boolean, password?: string) =>
    set({ isDocumentProtected: isProtected, documentProtectionPassword: password || '' }),
  setDocumentEncryption: (isEncrypted: boolean, hash?: string) =>
    set({
      isDocumentEncrypted: isEncrypted,
      documentEncryptionHash: hash || '',
      hasUnsavedChanges: true,
    }),
  setRestrictEditingDialogOpen: (open: boolean) => set({ isRestrictEditingDialogOpen: open }),
  setCompareDialogOpen: (open: boolean) => set({ isCompareDialogOpen: open }),
  setAccessibilityDialogOpen: (open: boolean) => set({ isAccessibilityDialogOpen: open }),
  setThesaurusDialogOpen: (open: boolean, word = '') =>
    set({ isThesaurusDialogOpen: open, thesaurusInitialWord: word }),
  toggleCommentsVisible: () => set((s) => ({ isCommentsVisible: !s.isCommentsVisible })),
  setCommentsPanelOpen: (open: boolean) => set({ isCommentsPanelOpen: open }),
  toggleCommentsPanel: () => set((s) => ({ isCommentsPanelOpen: !s.isCommentsPanelOpen })),
  setCommentAuthorFilter: (commentAuthorFilter: string) => set({ commentAuthorFilter }),
  setComments: (comments: DocumentComment[]) => set({ comments }),
  syncCommentsFromEngine: (tabId?: string) => {
    try {
      const targetTab = tabId || get().activeTabId;
      const engineComments = TauriDocxService.getAllComments(targetTab);
      const mapped: DocumentComment[] = engineComments.map((c) => ({
        id: c.id,
        anchor: c.selectedText || '',
        text: c.text || '',
        author: c.author || 'Reviewer',
        timestamp: c.timestamp || c.date || '',
        date: c.date,
        replies: Array.isArray(c.replies) ? c.replies : [],
        resolved: Boolean(c.resolved),
        pageIndex: c.pageIndex,
        x: c.x,
        y: c.y,
      }));
      set({ comments: mapped });
    } catch {}
  },
  replyToComment: (commentId: string, text: string, author?: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const state = get();
    const replyAuthor = (author || state.metadata.author || 'Reviewer').trim() || 'Reviewer';
    try {
      TauriDocxService.replyToComment(commentId, cleanText, replyAuthor, state.activeTabId);
      const fullHtml = TauriDocxService.getEngine(state.activeTabId).toHtml();
      state.setContent(fullHtml, true);
      state.syncCommentsFromEngine(state.activeTabId);
      state.refreshHistory();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        window.dispatchEvent(new CustomEvent('review-comments-updated'));
      }
    } catch {}
  },
  toggleResolveComment: (commentId: string, resolved?: boolean) => {
    const state = get();
    try {
      TauriDocxService.toggleResolveComment(commentId, resolved, state.activeTabId);
      const fullHtml = TauriDocxService.getEngine(state.activeTabId).toHtml();
      state.setContent(fullHtml, true);
      state.syncCommentsFromEngine(state.activeTabId);
      state.refreshHistory();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        window.dispatchEvent(new CustomEvent('review-comments-updated'));
      }
    } catch {}
  },
  deleteComment: (commentId: string) => {
    const state = get();
    try {
      TauriDocxService.deleteComment(commentId, state.activeTabId);
      const fullHtml = TauriDocxService.getEngine(state.activeTabId).toHtml();
      state.setContent(fullHtml, true);
      state.syncCommentsFromEngine(state.activeTabId);
      if (state.activeCommentId === commentId) {
        set({ activeCommentId: null });
      }
      state.refreshHistory();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        window.dispatchEvent(new CustomEvent('review-comments-updated'));
      }
    } catch {}
  },
  deleteAllComments: () => {
    const state = get();
    try {
      TauriDocxService.deleteAllComments(state.activeTabId);
      const fullHtml = TauriDocxService.getEngine(state.activeTabId).toHtml();
      state.setContent(fullHtml, true);
      set({ comments: [], activeCommentId: null });
      state.refreshHistory();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        window.dispatchEvent(new CustomEvent('review-comments-updated'));
      }
    } catch {}
  },
  setActiveCommentId: (id: string | null) => set({ activeCommentId: id }),

  replaceDocumentWord: (oldWord: string, newWord: string, replaceAll = false) => {
    const state = get();
    if (!oldWord) return;
    const flags = replaceAll ? 'gi' : 'i';
    const escaped = oldWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, flags);
    const newContent = state.content.replace(regex, newWord);
    state.setContent(newContent, true);
    try {
      TauriDocxService.loadHtml(
        newContent,
        state.metadata.title,
        state.activeTabId,
        getSectionMetaFromMetadata(state.metadata)
      );
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    } catch {}
  },

  setFindQuery: (findQuery: string) => set({ findQuery }),

  setReplaceQuery: (replaceQuery: string) => set({ replaceQuery }),

  setSearchMatchInfo: (searchMatchIndex: number, searchMatchTotal: number) =>
    set((state) => {
      if (state.searchMatchIndex === searchMatchIndex && state.searchMatchTotal === searchMatchTotal) {
        return state;
      }
      return { searchMatchIndex, searchMatchTotal };
    }),

  setFindMatches: (findMatches: Match[]) => set({ findMatches }),

  setActiveFormatting: (partial: Partial<ActiveFormatting>) =>
    set((s) => {
      let nextRecent = s.recentFonts;
      if (partial.fontName) {
        const cleanFont = partial.fontName.replace(' (Body)', '').trim();
        if (cleanFont) {
          const filtered = s.recentFonts.filter(
            (f) => f.replace(' (Body)', '').trim().toLowerCase() !== cleanFont.toLowerCase()
          );
          nextRecent = [cleanFont, ...filtered].slice(0, 5);
          try {
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem(STORAGE_KEY_RECENT_FONTS, JSON.stringify(nextRecent));
            }
          } catch (_) {}
        }
      }
      return {
        activeFormatting: { ...s.activeFormatting, ...partial },
        recentFonts: nextRecent,
      };
    }),

  addRecentFont: (font: string) => {
    if (!font) return;
    const cleanFont = font.replace(' (Body)', '').trim();
    if (!cleanFont) return;
    set((state) => {
      const filtered = state.recentFonts.filter(
        (f) => f.replace(' (Body)', '').trim().toLowerCase() !== cleanFont.toLowerCase()
      );
      const updated = [cleanFont, ...filtered].slice(0, 5);
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY_RECENT_FONTS, JSON.stringify(updated));
        }
      } catch (e) {
        console.warn('Failed to save recent fonts to localStorage:', e);
      }
      return { recentFonts: updated };
    });
  },

  togglePinFont: (font: string) => {
    if (!font) return;
    const cleanFont = font.replace(' (Body)', '').trim();
    if (!cleanFont) return;
    set((state) => {
      const isPinned = state.pinnedFonts.some(
        (f) => f.replace(' (Body)', '').trim().toLowerCase() === cleanFont.toLowerCase()
      );
      const updated = isPinned
        ? state.pinnedFonts.filter(
            (f) => f.replace(' (Body)', '').trim().toLowerCase() !== cleanFont.toLowerCase()
          )
        : [...state.pinnedFonts, cleanFont];
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY_PINNED_FONTS, JSON.stringify(updated));
        }
      } catch (e) {
        console.warn('Failed to save pinned fonts to localStorage:', e);
      }
      return { pinnedFonts: updated };
    });
  },

  loadTemplate: (templateId: string) => {
    const template = DOCUMENT_TEMPLATES.find((t) => t.id === templateId);
    const designedPage = !template ? DESIGNED_PAGES.find((p) => p.id === templateId) : null;
    const isBlank = template?.id === 'blank' || (!template && !designedPage);
    const resolvedName = template ? template.name : (designedPage ? designedPage.name : 'Untitled document');
    const cleanContent = isBlank
      ? '<p><br/></p>'
      : (template ? template.htmlContent : (designedPage ? designedPage.htmlContent : '<p><br/></p>'));
    const stats = computeStats(cleanContent);
    const newDocId = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    // Immediately synchronize the native engine with the template's table and paragraph layout
    try {
      TauriDocxService.loadHtml(cleanContent, resolvedName);
    } catch (e) {
      console.warn('TauriDocxService.loadHtml failed in loadTemplate:', e);
    }

    if (isBlank) {
      set({
        content: cleanContent,
        history: [cleanContent],
        historyIndex: 0,
        hasUnsavedChanges: false,
        isBackstageOpen: false,
        currentPage: 1,
        totalPages: 1,
        activeTab: (() => {
    const order = getStoredRibbonTabOrder();
    const hidden = getStoredHiddenRibbonTabs(order);
    return order.find((id) => !hidden.includes(id)) || 'home';
  })(),
        isSmartArtActive: false,
        isChartActive: false,
        isPictureActive: false,
        isTableActive: false,
        isDrawingActive: false,
        activeIllustrationId: null,
        tabStops: [],
        activeFormatting: {
          fontName: 'Calibri',
          fontSize: '11pt',
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#000000',
          highlight: 'transparent',
          align: 'left',
          isBulletList: false,
          isOrderedList: false,
          lineSpacing: '1.15',
          heading: 'Normal',
        },
        metadata: {
          id: newDocId,
          title: 'Untitled document',
          author: 'User',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          wordCount: 0,
          charCount: 0,
          readingTimeMinutes: 1,
          pageSize: 'a4',
          orientation: 'portrait',
          margins: { top: 1, bottom: 1, left: 1, right: 1 },
          zoom: 100,
          pageNumberFormat: 'none',
          pageNumberPosition: 'right',
          showHeader: false,
          showFooter: false,
          headerText: '',
          footerText: '',
          columns: 1,
          columnGap: '0.5in',
          columnLineBetween: true,
          columnPreset: 'one',
          pageBorder: {
            enabled: false,
            style: 'none',
            lineStyle: 'solid',
            color: '#000000',
            widthPt: 1.5,
            edges: { top: true, bottom: true, left: true, right: true },
            artStyle: 'none',
            distancePt: 18,
            applyTo: 'all_pages',
          },
          lineNumbers: 'none',
          hyphenation: 'none',
          leftIndent: 0,
          rightIndent: 0,
          spacingBefore: 0,
          spacingAfter: 8,
          differentFirstPage: false,
          headerStyle: 'classic',
          footerStyle: 'classic',
          headerDistanceFromTop: 0.5,
          footerDistanceFromBottom: 0.5,
        },
        documentTabs: (get().documentTabs || []).map((t) =>
          t.id === get().activeTabId
            ? {
                ...t,
                id: newDocId,
                title: 'Untitled document',
                content: cleanContent,
                metadata: {
                  ...defaultMetadata,
                  id: newDocId,
                  title: 'Untitled document',
                  updatedAt: new Date().toISOString(),
                  wordCount: 0,
                  charCount: 0,
                  readingTimeMinutes: 1,
                },
                hasUnsavedChanges: false,
                history: [cleanContent],
                historyIndex: 0,
              }
            : t
        ),
        activeTabId: newDocId,
      });
      // Clear previous local storage session so page refresh starts clean
      try {
        localStorage.setItem(
          STORAGE_KEY_CURRENT,
          JSON.stringify({
            metadata: get().metadata,
            content: cleanContent,
            savedAt: new Date().toISOString(),
          })
        );
      } catch (e) {}
    } else {
      set({
        content: cleanContent,
        history: [cleanContent],
        historyIndex: 0,
        hasUnsavedChanges: false,
        isBackstageOpen: false,
        currentPage: 1,
        totalPages: 1,
        activeTab: (() => {
    const order = getStoredRibbonTabOrder();
    const hidden = getStoredHiddenRibbonTabs(order);
    return order.find((id) => !hidden.includes(id)) || 'home';
  })(),
        isSmartArtActive: false,
        isChartActive: false,
        isPictureActive: false,
        isTableActive: false,
        isDrawingActive: false,
        activeIllustrationId: null,
        metadata: {
          ...defaultMetadata,
          id: newDocId,
          title: resolvedName,
          updatedAt: new Date().toISOString(),
          wordCount: stats.wordCount,
          charCount: stats.charCount,
          readingTimeMinutes: stats.readingTimeMinutes,
        },
        documentTabs: (get().documentTabs || []).map((t) =>
          t.id === get().activeTabId
            ? {
                ...t,
                id: newDocId,
                title: resolvedName,
                content: cleanContent,
                metadata: {
                  ...defaultMetadata,
                  id: newDocId,
                  title: resolvedName,
                  updatedAt: new Date().toISOString(),
                  wordCount: stats.wordCount,
                  charCount: stats.charCount,
                  readingTimeMinutes: stats.readingTimeMinutes,
                },
                hasUnsavedChanges: false,
                history: [cleanContent],
                historyIndex: 0,
              }
            : t
        ),
        activeTabId: newDocId,
      });
      try {
        localStorage.setItem(
          STORAGE_KEY_CURRENT,
          JSON.stringify({
            metadata: get().metadata,
            content: cleanContent,
            savedAt: new Date().toISOString(),
          })
        );
      } catch (e) {}
    }
  },

  loadDocument: (title: string, htmlContent: string, metadataUpdates?: Partial<DocumentMetadata>) => {
    if (!htmlContent || typeof htmlContent !== 'string' || htmlContent.trim().length === 0) {
      get().showMessageBox({
        title: 'File Not Found or Empty',
        message: `Cannot open "${title}". The document file is not present, cannot be found, or is empty.`,
        type: 'error',
      });
      return;
    }

    const stats = computeStats(htmlContent);
    const newDocId = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const state = get();
    const activeTab = (state.documentTabs || []).find((t) => t.id === state.activeTabId);
    const canReuseActiveTab =
      activeTab &&
      !activeTab.hasUnsavedChanges &&
      (!activeTab.content || activeTab.content === '<p></p>' || activeTab.content === '<p><br/></p>' || activeTab.metadata.wordCount === 0);

    const newTabMeta: DocumentMetadata = {
      ...state.metadata,
      id: newDocId,
      title,
      updatedAt: new Date().toISOString(),
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
      ...(metadataUpdates || {}),
    };

    let updatedTabs: DocumentTab[];
    if (canReuseActiveTab) {
      updatedTabs = (state.documentTabs || []).map((t) =>
        t.id === state.activeTabId
          ? {
              ...t,
              id: newDocId,
              title,
              content: htmlContent,
              metadata: newTabMeta,
              hasUnsavedChanges: false,
              history: [htmlContent],
              historyIndex: 0,
              lastSavedContent: htmlContent,
              lastSavedAt: new Date().toISOString(),
            }
          : t
      );
    } else {
      const newTab: DocumentTab = {
        id: newDocId,
        title,
        content: htmlContent,
        metadata: newTabMeta,
        hasUnsavedChanges: false,
        history: [htmlContent],
        historyIndex: 0,
        lastSavedContent: htmlContent,
        lastSavedAt: new Date().toISOString(),
      };
      updatedTabs = [...(state.documentTabs || []), newTab];
    }

    set({
      content: htmlContent,
      lastSavedContent: htmlContent,
      history: [htmlContent],
      historyIndex: 0,
      hasUnsavedChanges: false,
      isBackstageOpen: false,
      documentTabs: updatedTabs,
      activeTabId: newDocId,
      metadata: newTabMeta,
    });

    // Add to recents with actual content snapshot
    const newItem: RecentDocumentItem = {
      id: newDocId,
      title,
      updatedAt: new Date().toLocaleDateString(),
      wordCount: stats.wordCount,
      previewSnippet: htmlContent.replace(/<[^>]*>?/gm, ' ').slice(0, 100),
      content: htmlContent,
    };
    const recents = [newItem, ...get().recentDocuments.filter((d) => d.title !== title)].slice(0, 10);
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(recents));
    } catch (e) {}
    set({ recentDocuments: recents });

    // Instantly sync Tauri DOCX Native Engine and notify canvas to render
    try {
      TauriDocxService.loadHtml(
        htmlContent,
        title,
        undefined,
        getSectionMetaFromMetadata(newTabMeta)
      ).then(async () => {
        TauriDocxService.getEngine().clearHistory();
        const undoHist = await TauriDocxService.getUndoHistory();
        const redoHist = await TauriDocxService.getRedoHistory();
        set({
          undoHistory: undoHist,
          redoHistory: redoHist,
          canUndo: false,
          canRedo: false,
          hasUnsavedChanges: false,
        });
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
      }).catch((err) => {
        console.warn('Native engine loadHtml note:', err);
      });
    } catch (err) {}
  },

  saveCrashRecoveryBackup: () => {
    const { metadata, content } = get();
    const stats = computeStats(content);
    const nowIso = new Date().toISOString();
    try {
      localStorage.setItem(
        STORAGE_KEY_AUTOSAVE_BACKUP,
        JSON.stringify({
          metadata: { ...metadata, updatedAt: nowIso, wordCount: stats.wordCount },
          content,
          savedAt: nowIso,
        })
      );
    } catch (e) {}
  },

  saveDocument: async (options?: { saveAs?: boolean }) => {
    const state = get();
    set({ isSaving: true });
    try {
      let currentHtml = state.content;
      try {
        const engHtml = TauriDocxService.getEngine().toHtml();
        if (engHtml && engHtml.trim()) currentHtml = engHtml;
      } catch {}

      const stats = computeStats(currentHtml);
      const nowIso = new Date().toISOString();
      const updatedMetadata: DocumentMetadata = {
        ...state.metadata,
        updatedAt: nowIso,
        wordCount: stats.wordCount,
        charCount: stats.charCount,
        readingTimeMinutes: stats.readingTimeMinutes,
      };

      const isTauri =
        typeof window !== 'undefined' &&
        ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);

      let targetPath = updatedMetadata.filePath;
      if (!targetPath || options?.saveAs) {
        if (isTauri) {
          const { invoke } = await import('@tauri-apps/api/core');
          let defaultName = (updatedMetadata.title || 'Untitled document').trim();
          if (!defaultName.toLowerCase().endsWith('.docx')) {
            defaultName += '.docx';
          }
          const chosenPath = await invoke<string | null>('show_save_file_dialog', {
            defaultName,
            extension: 'docx',
            filterName: 'Word Document',
          });

          if (!chosenPath) {
            // User cancelled the file explorer save dialog
            set({ isSaving: false });
            return false;
          }

          targetPath = chosenPath;
          const baseName = targetPath.split(/[/\\]/).pop() || defaultName;
          const docTitle = baseName.replace(/\.docx$/i, '') || 'Untitled document';

          updatedMetadata.filePath = targetPath;
          updatedMetadata.title = docTitle;
        } else {
          // Web fallback
          if (typeof window !== 'undefined' && 'showSaveFilePicker' in window) {
            try {
              let defaultName = (updatedMetadata.title || 'Untitled document').trim();
              if (!defaultName.toLowerCase().endsWith('.docx')) {
                defaultName += '.docx';
              }
              const handle = await (window as any).showSaveFilePicker({
                suggestedName: defaultName,
                types: [
                  {
                    description: 'Word Document (*.docx)',
                    accept: {
                      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
                    },
                  },
                ],
              });
              const { generateDocxPackage } = await import('../lib/exportEngine');
              const blob = await generateDocxPackage(updatedMetadata.title || 'Untitled document', currentHtml, {
                margins: updatedMetadata.margins,
                orientation: updatedMetadata.orientation as any,
              });
              const writable = await handle.createWritable();
              await writable.write(blob);
              await writable.close();

              const baseName = handle.name ? handle.name.replace(/\.docx$/i, '') : updatedMetadata.title;
              updatedMetadata.filePath = handle.name;
              updatedMetadata.title = baseName;
              targetPath = handle.name;
            } catch (err: any) {
              if (err?.name === 'AbortError') {
                set({ isSaving: false });
                return false;
              }
              const { exportToDocx } = await import('../lib/exportEngine');
              await exportToDocx(updatedMetadata.title || 'Untitled document', currentHtml, {
                margins: updatedMetadata.margins,
                orientation: updatedMetadata.orientation as any,
              });
            }
          } else {
            const { exportToDocx } = await import('../lib/exportEngine');
            await exportToDocx(updatedMetadata.title || 'Untitled document', currentHtml, {
              margins: updatedMetadata.margins,
              orientation: updatedMetadata.orientation as any,
            });
          }
        }
      }

      if (isTauri && targetPath) {
        try {
          const { generateDocxPackage } = await import('../lib/exportEngine');
          const blob = await generateDocxPackage(updatedMetadata.title, currentHtml, {
            margins: updatedMetadata.margins,
            orientation: updatedMetadata.orientation as any,
          });
          const buffer = await blob.arrayBuffer();
          const { invoke } = await import('@tauri-apps/api/core');
          await invoke('write_file_bytes', {
            path: targetPath,
            bytes: Array.from(new Uint8Array(buffer)),
          });
        } catch (err) {
          try {
            await TauriDocxService.exportFile(targetPath);
          } catch (e2) {
            try {
              const { invoke } = await import('@tauri-apps/api/core');
              await invoke('save_local_file', { path: targetPath, contents: currentHtml });
            } catch (e3) {
              console.warn('Native disk save fallback error:', e3);
            }
          }
        }
      }

      state.saveDocumentLocally(false, true, updatedMetadata);

      const updatedTabs = (get().documentTabs || []).map((t) =>
        t.id === get().activeTabId
          ? {
              ...t,
              title: updatedMetadata.title,
              metadata: updatedMetadata,
              content: currentHtml,
              hasUnsavedChanges: false,
              lastSavedContent: currentHtml,
              lastSavedAt: nowIso,
            }
          : t
      );

      set({
        metadata: updatedMetadata,
        content: currentHtml,
        lastSavedContent: currentHtml,
        hasUnsavedChanges: false,
        documentTabs: updatedTabs,
        lastAutoSavedAt: nowIso,
        isSaving: false,
      });

      // If Curly Templates plugin is active and the saved document contains {tags}, save/update as reusable template
      try {
        const pluginState = usePluginStore.getState();
        const curlyRt = pluginState.getCurlyRuntime();
        const curlyRecord = pluginState.installedPlugins['curly-templates'];
        const autoSaveTemplate =
          curlyRecord?.settings?.autoSaveTemplateOnNormalSave ??
          curlyRecord?.manifest?.defaultSettings?.autoSaveTemplateOnNormalSave ??
          true;
        if (curlyRt && autoSaveTemplate && curlyRt.extractCurlyTags(currentHtml).length > 0) {
          useCurlyTemplatesStore.getState().saveTemplate({
            name: updatedMetadata.title || 'Untitled Template',
            htmlContent: currentHtml,
          });
        }
      } catch {}

      return true;
    } catch (e) {
      console.error('saveDocument error:', e);
      set({ isSaving: false });
      return false;
    }
  },

  saveDocumentLocally: (isAutoSave = false, markClean = false, metadataOverrides?: Partial<DocumentMetadata>) => {
    if (isAutoSave && !get().isAutoSaveEnabled) {
      return;
    }
    const state = get();
    const metadata = { ...state.metadata, ...metadataOverrides };
    const { recentDocuments } = state;
    const tabId = state.activeTabId;
    let currentHtml = state.content;
    try {
      const engHtml = TauriDocxService.getEngine(tabId).toHtml();
      if (engHtml && engHtml.trim()) currentHtml = engHtml;
    } catch {}

    const stats = computeStats(currentHtml);
    const nowIso = new Date().toISOString();

    const updatedMetadata: DocumentMetadata = {
      ...metadata,
      updatedAt: nowIso,
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
    };

    const updatedItem: RecentDocumentItem = {
      id: metadata.id,
      title: metadata.title,
      updatedAt: new Date().toLocaleDateString(),
      wordCount: stats.wordCount,
      previewSnippet: currentHtml.replace(/<[^>]*>?/gm, ' ').slice(0, 100),
      content: currentHtml,
    };

    const newRecents = [updatedItem, ...recentDocuments.filter((d) => d.id !== metadata.id)].slice(0, 10);
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(newRecents));
      localStorage.setItem(
        STORAGE_KEY_CURRENT,
        JSON.stringify({
          metadata: updatedMetadata,
          content: currentHtml,
          savedAt: nowIso,
          isAutoSave,
        })
      );
      // Create backup recovery snapshot
      localStorage.setItem(
        STORAGE_KEY_AUTOSAVE_BACKUP,
        JSON.stringify({
          metadata: updatedMetadata,
          content: currentHtml,
          savedAt: nowIso,
        })
      );
    } catch (e) {
      console.error('Failed to serialize document to localStorage:', e);
    }

    const shouldMarkClean = markClean || (isAutoSave && state.isAutoSaveEnabled);
    const finalHasUnsavedChanges = shouldMarkClean ? false : state.hasUnsavedChanges;

    const updatedTabs = (get().documentTabs || []).map((t) =>
      t.id === tabId
        ? {
            ...t,
            metadata: updatedMetadata,
            content: currentHtml,
            hasUnsavedChanges: finalHasUnsavedChanges,
            ...(shouldMarkClean ? { lastSavedContent: currentHtml, lastSavedAt: nowIso } : {}),
          }
        : t
    );

    set({
      content: currentHtml,
      ...(shouldMarkClean ? { lastSavedContent: currentHtml } : {}),
      metadata: updatedMetadata,
      hasUnsavedChanges: finalHasUnsavedChanges,
      documentTabs: updatedTabs,
      lastAutoSavedAt: nowIso,
      isAutoSaving: false,
      isSaving: false,
      autoSaveCountdownSeconds: get().autoSaveIntervalSeconds || 30,
      recentDocuments: newRecents,
    });
  },

  // Mailings & Mail Merge State
  mailMergeType: 'letters',
  setMailMergeType: (mailMergeType) => set({ mailMergeType }),
  recipients: [],
  setRecipients: (recipients) => set({ recipients }),
  recipientColumns: null,
  setRecipientColumns: (recipientColumns) => set({ recipientColumns }),
  addRecipient: (recipient) => set((s) => ({ recipients: [...s.recipients, recipient] })),
  updateRecipient: (id, updates) =>
    set((s) => ({
      recipients: s.recipients.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    })),
  deleteRecipient: (id) =>
    set((s) => ({
      recipients: s.recipients.filter((r) => r.id !== id),
      currentRecipientIndex: Math.min(s.currentRecipientIndex, Math.max(0, s.recipients.length - 2)),
    })),
  currentRecipientIndex: 0,
  setCurrentRecipientIndex: (currentRecipientIndex) => set({ currentRecipientIndex }),
  nextRecipient: () =>
    set((s) => ({ currentRecipientIndex: Math.min(s.recipients.length - 1, s.currentRecipientIndex + 1) })),
  prevRecipient: () =>
    set((s) => ({ currentRecipientIndex: Math.max(0, s.currentRecipientIndex - 1) })),
  firstRecipient: () => set({ currentRecipientIndex: 0 }),
  lastRecipient: () => set((s) => ({ currentRecipientIndex: Math.max(0, s.recipients.length - 1) })),
  isPreviewResultsActive: false,
  togglePreviewResults: () => set((s) => ({ isPreviewResultsActive: !s.isPreviewResultsActive })),
  isMergeFieldHighlighted: false,
  toggleMergeFieldHighlight: () => set((s) => ({ isMergeFieldHighlighted: !s.isMergeFieldHighlighted })),
  fieldMappings: {
    FirstName: 'First Name',
    LastName: 'Last Name',
    Company: 'Company',
    Address1: 'Address Line 1',
    City: 'City',
    State: 'State',
    ZipCode: 'ZIP Code',
    Country: 'Country',
    Email: 'Email Address',
    Phone: 'Phone Number',
  },
  setFieldMappings: (fieldMappings) => set({ fieldMappings }),

  // Mailings Dialogs
  isEnvelopesLabelsOpen: false,
  envelopesLabelsInitialTab: 'envelopes',
  setEnvelopesLabelsOpen: (isEnvelopesLabelsOpen, tab = 'envelopes') =>
    set({ isEnvelopesLabelsOpen, envelopesLabelsInitialTab: tab }),
  isRecipientListOpen: false,
  setRecipientListOpen: (isRecipientListOpen) => set({ isRecipientListOpen }),
  isInsertMergeFieldDialogOpen: false,
  setInsertMergeFieldDialogOpen: (isInsertMergeFieldDialogOpen) => set({ isInsertMergeFieldDialogOpen }),
  isAddressBlockDialogOpen: false,
  setAddressBlockDialogOpen: (isAddressBlockDialogOpen) => set({ isAddressBlockDialogOpen }),
  isGreetingLineDialogOpen: false,
  setGreetingLineDialogOpen: (isGreetingLineDialogOpen) => set({ isGreetingLineDialogOpen }),
  isMatchFieldsDialogOpen: false,
  setMatchFieldsDialogOpen: (isMatchFieldsDialogOpen) => set({ isMatchFieldsDialogOpen }),
  isFindRecipientDialogOpen: false,
  setFindRecipientDialogOpen: (isFindRecipientDialogOpen) => set({ isFindRecipientDialogOpen }),
  isCheckErrorsDialogOpen: false,
  setCheckErrorsDialogOpen: (isCheckErrorsDialogOpen) => set({ isCheckErrorsDialogOpen }),
  isFinishMergeDialogOpen: false,
  finishMergeAction: 'edit',
  setFinishMergeDialogOpen: (isFinishMergeDialogOpen, action = 'edit') =>
    set({ isFinishMergeDialogOpen, finishMergeAction: action }),
  isMailMergeWizardOpen: false,
  setMailMergeWizardOpen: (isMailMergeWizardOpen) => set({ isMailMergeWizardOpen }),
  savedMailMergeWizardState: null,
  isRecipientEditorFromWizard: false,
  isDialogFromWizard: false,
  openDialogFromWizard: (dialog, wizardState, extraParam) => {
    const updates: any = {
      savedMailMergeWizardState: wizardState,
      isRecipientEditorFromWizard: dialog === 'recipients',
      isDialogFromWizard: true,
      isMailMergeWizardOpen: false,
    };
    if (dialog === 'recipients') updates.isRecipientListOpen = true;
    if (dialog === 'dataImport') {
      updates.isDataImportModalOpen = true;
      updates.dataImportInitialMode = extraParam || 'mailmerge';
    }
    if (dialog === 'addressBlock') updates.isAddressBlockDialogOpen = true;
    if (dialog === 'greetingLine') updates.isGreetingLineDialogOpen = true;
    if (dialog === 'insertMergeField') updates.isInsertMergeFieldDialogOpen = true;
    if (dialog === 'envelopesLabels') {
      updates.isEnvelopesLabelsOpen = true;
      if (extraParam) updates.envelopesLabelsInitialTab = extraParam;
    }
    if (dialog === 'finishMerge') {
      updates.isFinishMergeDialogOpen = true;
      if (extraParam) updates.finishMergeAction = extraParam;
    }
    if (dialog === 'matchFields') updates.isMatchFieldsDialogOpen = true;
    if (dialog === 'findRecipient') updates.isFindRecipientDialogOpen = true;
    if (dialog === 'checkErrors') updates.isCheckErrorsDialogOpen = true;
    if (dialog === 'insertRule') {
      updates.isInsertRuleDialogOpen = true;
      if (extraParam) updates.insertRuleType = extraParam;
    }
    set(updates);
  },
  closeWizardChildDialogAndReopenWizard: () => {
    set({
      isDialogFromWizard: false,
      isRecipientEditorFromWizard: false,
      isRecipientListOpen: false,
      isDataImportModalOpen: false,
      isAddressBlockDialogOpen: false,
      isGreetingLineDialogOpen: false,
      isInsertMergeFieldDialogOpen: false,
      isEnvelopesLabelsOpen: false,
      isFinishMergeDialogOpen: false,
      isMatchFieldsDialogOpen: false,
      isFindRecipientDialogOpen: false,
      isCheckErrorsDialogOpen: false,
      isInsertRuleDialogOpen: false,
      isMailMergeWizardOpen: true,
    });
  },
  openRecipientEditorFromWizard: (wizardState) =>
    get().openDialogFromWizard('recipients', wizardState),
  reopenWizardFromRecipientEditor: () =>
    get().closeWizardChildDialogAndReopenWizard(),
  clearSavedWizardState: () =>
    set({
      savedMailMergeWizardState: null,
      isRecipientEditorFromWizard: false,
      isDialogFromWizard: false,
    }),
  isInsertRuleDialogOpen: false,
  insertRuleType: 'if',
  setInsertRuleDialogOpen: (isInsertRuleDialogOpen, type = 'if') =>
    set({ isInsertRuleDialogOpen, insertRuleType: type }),
  loadSampleContacts: () =>
    set({
      recipients: SAMPLE_CORPORATE_CONTACTS,
      recipientColumns: ['firstName', 'lastName', 'company', 'address1', 'city', 'state', 'zipCode', 'email', 'phone'],
      currentRecipientIndex: 0,
    }),

  deleteRecentDocument: (id: string) => {
    const updated = get().recentDocuments.filter((d) => d.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(updated));
    } catch (e) {}
    set({ recentDocuments: updated });
  },
}));

// Helper to format page numbers according to selected format
export function formatPageNumber(
  format: PageNumberFormat = 'page_x_of_y',
  currentPage: number = 1,
  totalPages: number = 1
): string {
  switch (format) {
    case 'page_x_of_y':
      return `Page ${currentPage} of ${totalPages}`;
    case 'page_x':
      return `Page ${currentPage}`;
    case 'number_only':
      return `${currentPage}`;
    case 'roman': {
      const toRoman = (num: number) => {
        const romanMap: [number, string][] = [
          [10, 'X'],
          [9, 'IX'],
          [5, 'V'],
          [4, 'IV'],
          [1, 'I'],
        ];
        let n = num;
        let res = '';
        for (const [val, sym] of romanMap) {
          while (n >= val) {
            res += sym;
            n -= val;
          }
        }
        return res || 'I';
      };
      return `Page ${toRoman(currentPage)} of ${toRoman(totalPages)}`;
    }
    case 'dashes':
      return `- ${currentPage} -`;
    case 'none':
    default:
      return '';
  }
}

let activeImportLoadingToken = 0;

function waitForNextPaint(maxWaitMs = 50): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(done, maxWaitMs);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        setTimeout(() => {
          clearTimeout(timer);
          done();
        }, 0);
      });
    }
  });
}

function scheduleAfterPaint(callback: () => void, maxWaitMs = 120): void {
  let settled = false;
  const done = () => {
    if (settled) return;
    settled = true;
    callback();
  };
  const timer = setTimeout(done, maxWaitMs);
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        clearTimeout(timer);
        done();
      });
    });
  }
}

/**
 * Runs an asynchronous document import task while exposing an in-app loading
 * overlay until parsing completes and the newly loaded document has painted.
 */
export async function withDocumentImportLoading<T>(
  fileName: string | null | undefined,
  task: () => Promise<T>
): Promise<T> {
  const token = ++activeImportLoadingToken;
  useDocumentStore.getState().setImportingDocumentState(true, fileName ?? null);
  await waitForNextPaint();

  let succeeded = false;
  try {
    const result = await task();
    succeeded = true;
    return result;
  } finally {
    if (token === activeImportLoadingToken) {
      if (succeeded) {
        scheduleAfterPaint(() => {
          if (token === activeImportLoadingToken) {
            useDocumentStore.getState().setImportingDocumentState(false);
          }
        });
      } else {
        useDocumentStore.getState().setImportingDocumentState(false);
      }
    }
  }
}

if (typeof window !== 'undefined') {
  usePluginStore.subscribe((pluginState) => {
    const curLang = useDocumentStore.getState().proofingLanguage;
    if (!isProofingLanguageUnlocked(curLang, pluginState.installedPlugins)) {
      useDocumentStore.getState().setProofingLanguage('en-US');
    }
  });
}

