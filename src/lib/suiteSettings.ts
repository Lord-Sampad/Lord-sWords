/**
 * suiteSettings.ts
 * Canonical cross-app configuration store for the Signet Suite
 * (Signet Word + companion suite desktop & web apps).
 *
 * Canonical OS disk path (via Tauri `config_dir` / `%APPDATA%` / `~/Library/Application Support` / `~/.config`):
 *   `<OS_ROAMING_CONFIG_DIR>/SignetSuite/suite-settings.json`
 * Web / Browser fallback & live mirror:
 *   `localStorage['signet_suite_settings_v1']`
 */

export const SIGNET_SUITE_APP_ID = 'signet-word';
export const SIGNET_SUITE_STORAGE_KEY = 'signet_suite_settings_v1';
export const SIGNET_SUITE_UPDATED_EVENT = 'signet-suite-settings-updated';

export type SuiteAppTheme = 'colorful' | 'colorful-dark' | 'dark' | 'light' | 'system';
export type SuiteColorScheme = 'light' | 'dark' | 'system';
export type SuiteIconThemeMode = 'minimalism' | 'legacy';
export type SuiteAiProvider = 'gemini' | 'openai' | 'custom';
export type SuiteRibbonDensity = 'compact' | 'normal' | 'comfortable';

export interface SignetSuiteUserProfile {
  userName: string;
  initials: string;
  email: string;
  organization: string;
}

export interface SignetSuiteAppearance {
  appTheme: SuiteAppTheme;
  colorScheme: SuiteColorScheme;
  darkCanvas: boolean;
  accentPreset: string;
  customAccentHex: string;
  accentBrightness: number;
  iconThemeMode: SuiteIconThemeMode;
  minimalismReduceTextLabels: boolean;
  minimalismColorfulIcons: boolean;
  ribbonDensity: SuiteRibbonDensity;
}

export interface SignetSuiteAiConfig {
  provider: SuiteAiProvider;
  apiKey: string;
  model: string;
  customEndpoint: string;
  temperature: number;
  persona: string;
  creativity: string;
}

export interface SignetSuitePreferences {
  proofingLanguage: string;
  spellCheckEnabled: boolean;
  autoSaveEnabled: boolean;
  autoSaveIntervalSeconds: number;
  reducedMotion: boolean;
}

export interface SignetSuiteSettings {
  schemaVersion: 1;
  updatedAt: string;
  updatedAtEpochMs?: number;
  lastUpdatedBy: string;
  user: SignetSuiteUserProfile;
  appearance: SignetSuiteAppearance;
  ai: SignetSuiteAiConfig;
  preferences: SignetSuitePreferences;
}

export interface DeepPartialSuiteSettings {
  schemaVersion?: 1;
  updatedAt?: string;
  lastUpdatedBy?: string;
  user?: Partial<SignetSuiteUserProfile>;
  appearance?: Partial<SignetSuiteAppearance>;
  ai?: Partial<SignetSuiteAiConfig>;
  preferences?: Partial<SignetSuitePreferences>;
}

export const DEFAULT_SUITE_SETTINGS: SignetSuiteSettings = {
  schemaVersion: 1,
  updatedAt: new Date(0).toISOString(),
  lastUpdatedBy: SIGNET_SUITE_APP_ID,
  user: {
    userName: 'User',
    initials: 'U',
    email: '',
    organization: '',
  },
  appearance: {
    appTheme: 'colorful',
    colorScheme: 'light',
    darkCanvas: false,
    accentPreset: 'office_blue',
    customAccentHex: '#185ABD',
    accentBrightness: 100,
    iconThemeMode: 'minimalism',
    minimalismReduceTextLabels: true,
    minimalismColorfulIcons: true,
    ribbonDensity: 'normal',
  },
  ai: {
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-2.5-flash',
    customEndpoint: 'http://localhost:11434/v1',
    temperature: 0.7,
    persona: 'general',
    creativity: 'balanced',
  },
  preferences: {
    proofingLanguage: 'en-US',
    spellCheckEnabled: true,
    autoSaveEnabled: true,
    autoSaveIntervalSeconds: 60,
    reducedMotion: false,
  },
};

export function deriveInitials(name: string): string {
  const clean = (name || '').trim();
  if (!clean) return 'U';
  return (
    clean
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'U'
  );
}

export function deriveColorScheme(appTheme: SuiteAppTheme): SuiteColorScheme {
  if (appTheme === 'dark' || appTheme === 'colorful-dark') return 'dark';
  if (appTheme === 'system') return 'system';
  return 'light';
}

export function mergeSuiteSettings(
  base: SignetSuiteSettings,
  patch?: DeepPartialSuiteSettings | null
): SignetSuiteSettings {
  if (!patch) return base;
  return {
    schemaVersion: 1,
    updatedAt: patch.updatedAt || base.updatedAt || new Date().toISOString(),
    updatedAtEpochMs: (patch as any).updatedAtEpochMs ?? base.updatedAtEpochMs,
    lastUpdatedBy: patch.lastUpdatedBy || base.lastUpdatedBy || SIGNET_SUITE_APP_ID,
    user: { ...base.user, ...(patch.user || {}) },
    appearance: { ...base.appearance, ...(patch.appearance || {}) },
    ai: { ...base.ai, ...(patch.ai || {}) },
    preferences: { ...base.preferences, ...(patch.preferences || {}) },
  };
}

function isTauriRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).__TAURI_INTERNALS__ || (window as any).__TAURI__);
}

async function tauriInvoke<T>(cmd: string, args?: Record<string, any>): Promise<T | null> {
  if (!isTauriRuntime()) return null;
  try {
    const core = await import('@tauri-apps/api/core');
    return await core.invoke<T>(cmd, args);
  } catch (err) {
    console.warn(`[SuiteSettings] Tauri invoke "${cmd}" failed:`, err);
    return null;
  }
}

let externalSyncDepth = 0;

export function isApplyingExternalSuiteSync(): boolean {
  return externalSyncDepth > 0;
}

export function runInsideExternalSuiteSync(fn: () => void): void {
  externalSyncDepth += 1;
  try {
    fn();
  } finally {
    externalSyncDepth = Math.max(0, externalSyncDepth - 1);
  }
}

export function readSuiteSettingsFromLocalStorage(): SignetSuiteSettings | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SIGNET_SUITE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return mergeSuiteSettings(DEFAULT_SUITE_SETTINGS, parsed);
  } catch {
    return null;
  }
}

export function writeSuiteSettingsToLocalStorage(next: SignetSuiteSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SIGNET_SUITE_STORAGE_KEY, JSON.stringify(next));
  } catch {}
}

export async function getSuiteSettingsPath(): Promise<string> {
  const nativePath = await tauriInvoke<string>('suite_settings_get_path');
  if (nativePath) return nativePath;
  return `localStorage://${SIGNET_SUITE_STORAGE_KEY}`;
}

export async function readSuiteSettings(): Promise<SignetSuiteSettings | null> {
  const native = await tauriInvoke<Record<string, any> | null>('suite_settings_read');
  if (native && typeof native === 'object') {
    const merged = mergeSuiteSettings(DEFAULT_SUITE_SETTINGS, native as DeepPartialSuiteSettings);
    writeSuiteSettingsToLocalStorage(merged);
    return merged;
  }
  return readSuiteSettingsFromLocalStorage();
}

export async function patchSuiteSettings(
  patch: DeepPartialSuiteSettings,
  sourceApp: string = SIGNET_SUITE_APP_ID
): Promise<SignetSuiteSettings> {
  const stampedPatch: DeepPartialSuiteSettings = {
    ...patch,
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    lastUpdatedBy: sourceApp,
  };

  // Always update browser mirror synchronously so cross-tab & offline listeners stay up to date immediately
  const existingLocal = readSuiteSettingsFromLocalStorage() || DEFAULT_SUITE_SETTINGS;
  const mergedLocal = mergeSuiteSettings(existingLocal, stampedPatch);
  writeSuiteSettingsToLocalStorage(mergedLocal);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(SIGNET_SUITE_UPDATED_EVENT, { detail: mergedLocal })
    );
  }

  // Persist atomically to shared OS file `<config_dir>/SignetSuite/suite-settings.json` when running in Tauri
  const nativeMerged = await tauriInvoke<Record<string, any>>('suite_settings_patch', {
    patch: stampedPatch,
  });
  if (nativeMerged && typeof nativeMerged === 'object') {
    const canonical = mergeSuiteSettings(
      DEFAULT_SUITE_SETTINGS,
      nativeMerged as DeepPartialSuiteSettings
    );
    writeSuiteSettingsToLocalStorage(canonical);
    return canonical;
  }

  return mergedLocal;
}
