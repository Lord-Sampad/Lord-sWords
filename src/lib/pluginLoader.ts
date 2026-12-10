export interface PluginSettingField {
  key: string;
  label: string;
  type: 'text' | 'boolean' | 'select';
  description?: string;
  options?: { value: string; label: string }[];
}

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  category: string;
  entry: string;
  ribbonTab?: {
    id: string;
    label: string;
  };
  defaultSettings?: Record<string, any>;
  settingsSchema?: PluginSettingField[];
}

export interface PluginCatalogEntry {
  id: string;
  name: string;
  version: string;
  author: string;
  category: string;
  description: string;
  tags?: string[];
  manifestPath: string;
  entryPath: string;
  sizeLabel?: string;
  ribbonTab?: {
    id: string;
    label: string;
  };
  highlights?: string[];
}

export interface PluginRegistryResponse {
  schemaVersion: number;
  repository: string;
  branch: string;
  updatedAt?: string;
  plugins: PluginCatalogEntry[];
}

export interface InstalledPluginRecord {
  id: string;
  manifest: PluginManifest;
  enabled: boolean;
  installedAt: string;
  sourceUrl: string;
  storageLocation: string;
  settings: Record<string, any>;
}

export interface CurlyPluginRuntime {
  id: string;
  name: string;
  version: string;
  extractCurlyTags: (input: string) => string[];
  parseConditionExpression: (expr: string) => { field: string; op: string; value: string } | null;
  evaluateCurlyCondition: (expr: string, values: Record<string, any>) => boolean;
  renderCurlyTemplate: (
    input: string,
    values: Record<string, any>,
    options?: { isHtml?: boolean; keepMissing?: boolean; tagFormats?: Record<string, any> }
  ) => string;
  formatIfElseToken: (
    field: string,
    op: string,
    compareValue: string,
    thenText: string,
    elseText: string
  ) => string;
  resolveFilenamePattern: (
    pattern: string,
    values: Record<string, any>,
    options?: {
      spaceMode?: 'underscore' | 'dash' | 'preserve';
      fallbackName?: string;
      documentTitle?: string;
      recordIndex?: number;
    }
  ) => string;
  validateTemplateSyntax: (input: string) => {
    valid: boolean;
    warnings: string[];
    tags: string[];
    ifBlockCount: number;
  };
  buildSampleDataset: (tagDefs: any[], count?: number) => Record<string, string>[];
  onCanvasTextTransform?: (
    text: string,
    context: { isPreviewFilled?: boolean; values?: Record<string, any>; tagFormats?: Record<string, any> }
  ) => string;
  onCanvasHighlightMatch?: (
    text: string,
    context?: { isDarkCanvas?: boolean }
  ) => { kind: string; color: string; textColor?: string; borderColor?: string } | null;
  downloadDictionary?: (
    onProgress?: (progress: number, statusText: string) => void,
    overrides?: Record<string, string>
  ) => Promise<{
    langId: string;
    pluginId: string;
    format: 'hunspell' | 'wordlist';
    affText?: string;
    dicText?: string;
    words?: string[];
    byteSize: number;
  }>;
  dispose?: () => void;
}

export interface MinimalistSvgShape {
  tag: 'path' | 'rect' | 'circle' | 'line' | 'ellipse' | 'polygon';
  [attr: string]: any;
}

export interface MinimalistSvgSpec {
  viewBox: string;
  size: number;
  shapes: MinimalistSvgShape[];
}

export interface BanglaFontEntry {
  name: string;
  style: string;
  sample: string;
  recommendedLineHeight: number;
  description: string;
}

export interface BanglaKeycap {
  key: string;
  label: string;
  normal: string;
  shift: string;
}

export interface BanglaPluginRuntime {
  id: string;
  name: string;
  version: string;
  BANGLA_FONTS: BanglaFontEntry[];
  BANGLA_CONJUNCTS: Array<{ glyph: string; formula: string; avro: string; label: string }>;
  BANGLA_VOWELS_AND_SIGNS: Array<{ glyph: string; name: string; kar: string; keyHint: string }>;
  convertAvroPhonetic: (input: string, options?: { useBanglaNumerals?: boolean }) => string;
  getPhoneticSuggestions: (latinToken: string, options?: { useBanglaNumerals?: boolean; limit?: number }) => string[];
  tokenizeEnglishToBangla?: (
    input: string,
    options?: { useBanglaNumerals?: boolean; limit?: number }
  ) => Array<{ source: string; selected: string; candidates: string[]; isWord: boolean }>;
  convertEnglishToBanglaSentence?: (input: string, options?: { useBanglaNumerals?: boolean }) => string;
  translateFixedKey: (
    layoutId: string,
    key: string,
    options?: { shiftKey?: boolean; useBanglaNumerals?: boolean; prevChar?: string }
  ) => string | { text: string; replacePrevCount: number };
  getKeyboardLayoutMatrix: (layoutId: string) => BanglaKeycap[][];
  bijoyAnsiToUnicode: (ansiText: string) => string;
  unicodeToBijoyAnsi: (uniText: string) => string;
  toBanglaDigits: (text: string | number) => string;
  toEnglishDigits: (text: string) => string;
  formatBanglaDate: (date?: Date) => string;
  isBanglaChar: (ch: string) => boolean;
  isBanglaConsonant: (ch: string) => boolean;
  dispose?: () => void;
}

export interface MinimalistThemePluginRuntime {
  id: string;
  name: string;
  version: string;
  buildMinimalistStylesheet?: (settings?: Record<string, any>) => string;
  getMinimalistIconSpec?: (
    iconId: string,
    opts?: { isDark?: boolean; colorful?: boolean; active?: boolean }
  ) => MinimalistSvgSpec | null;
  applyTheme?: (settings?: Record<string, any>) => void;
  dispose?: () => void;
}

export interface MermaidRenderResult {
  ok: boolean;
  svg: string;
  width: number;
  height: number;
  diagramType: string;
  nodeCount: number;
  edgeCount: number;
  errors: string[];
  warnings: string[];
}

export interface MermaidPluginRuntime {
  pluginId: string;
  renderMermaidToSvg: (
    source: string,
    options?: { theme?: string; direction?: string }
  ) => MermaidRenderResult;
  getTemplates: () => Array<{ id: string; label: string; type: string; code: string }>;
  getThemes: () => Array<{ id: string; name: string }>;
  dispose?: () => void;
}

export interface FocusTypewriterPluginRuntime {
  pluginId: string;
  computeWordGoalMetrics: (
    totalWords: number,
    baselineWords: number,
    goalWords: number
  ) => {
    sessionWords: number;
    goalWords: number;
    remainingWords: number;
    percent: number;
    reached: boolean;
    milestoneText: string;
  };
  normalizeDimOpacity: (value: any) => number;
  dispose?: () => void;
}

export const DEFAULT_GITHUB_PLUGINS_BASE_URL =
  'https://raw.githubusercontent.com/Lord-Sampad/Lord-sWords/main/plugins';

const STORAGE_PLUGIN_FILES_PREFIX = 'signet_word_plugin_files_v1_';

function isTauriRuntime(): boolean {
  return (
    typeof window !== 'undefined' &&
    ('__TAURI_INTERNALS__' in window || '__TAURI__' in window)
  );
}

export function normalizePluginsBaseUrl(url: string): string {
  const trimmed = (url || '').trim().replace(/\/+$/, '');
  return trimmed || DEFAULT_GITHUB_PLUGINS_BASE_URL;
}

export async function fetchGitHubPluginRegistry(
  baseUrl: string
): Promise<PluginRegistryResponse> {
  const base = normalizePluginsBaseUrl(baseUrl);
  const registryUrl = `${base}/registry.json`;
  const res = await fetch(registryUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(
      `Could not download plugin registry from ${registryUrl} (HTTP ${res.status})`
    );
  }
  const data = (await res.json()) as PluginRegistryResponse;
  if (!data || !Array.isArray(data.plugins)) {
    throw new Error('Invalid plugin registry format returned from GitHub.');
  }
  return data;
}

export async function downloadPluginFilesFromGitHub(
  baseUrl: string,
  entry: PluginCatalogEntry,
  onProgress?: (progress: number, statusText: string) => void
): Promise<{ manifest: PluginManifest; manifestRaw: string; entryCode: string }> {
  const base = normalizePluginsBaseUrl(baseUrl);
  const manifestUrl = `${base}/${entry.manifestPath.replace(/^\/+/, '')}`;
  const codeUrl = `${base}/${entry.entryPath.replace(/^\/+/, '')}`;

  onProgress?.(20, `Fetching ${entry.name} manifest from GitHub...`);
  const manifestRes = await fetch(manifestUrl, { cache: 'no-store' });
  if (!manifestRes.ok) {
    throw new Error(
      `Failed to fetch manifest from ${manifestUrl} (HTTP ${manifestRes.status})`
    );
  }
  const manifestRaw = await manifestRes.text();
  const manifest = JSON.parse(manifestRaw) as PluginManifest;
  if (!manifest?.id || manifest.id !== entry.id) {
    throw new Error(`Manifest mismatch for plugin "${entry.id}".`);
  }

  onProgress?.(60, `Downloading ${entry.name} runtime bundle from GitHub...`);
  const codeRes = await fetch(codeUrl, { cache: 'no-store' });
  if (!codeRes.ok) {
    throw new Error(
      `Failed to download plugin bundle from ${codeUrl} (HTTP ${codeRes.status})`
    );
  }
  const entryCode = await codeRes.text();
  if (!entryCode || !entryCode.trim()) {
    throw new Error('Downloaded plugin bundle is empty.');
  }

  onProgress?.(85, 'Verifying and saving plugin files...');
  return { manifest, manifestRaw, entryCode };
}

export async function persistDownloadedPluginFiles(
  pluginId: string,
  manifestRaw: string,
  entryCode: string
): Promise<string> {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(
        `${STORAGE_PLUGIN_FILES_PREFIX}${pluginId}`,
        JSON.stringify({ manifestRaw, entryCode })
      );
    } catch {}
  }

  if (isTauriRuntime()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const savedDir = await invoke<string>('plugin_write_files', {
        pluginId,
        files: [
          { path: 'manifest.json', content: manifestRaw },
          { path: 'plugin.js', content: entryCode },
        ],
      });
      return savedDir;
    } catch (err) {
      console.warn('Tauri plugin disk write fallback to browser cache:', err);
    }
  }

  return `local-cache://plugins/${pluginId}`;
}

export async function loadCachedPluginFiles(
  pluginId: string
): Promise<{ manifestRaw: string; entryCode: string } | null> {
  if (isTauriRuntime()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const files = await invoke<{ path: string; content: string }[]>('plugin_read_files', {
        pluginId,
      });
      const manifestFile = files.find((f) => f.path === 'manifest.json');
      const codeFile = files.find((f) => f.path === 'plugin.js');
      if (manifestFile && codeFile) {
        return { manifestRaw: manifestFile.content, entryCode: codeFile.content };
      }
    } catch (err) {
      console.warn('Failed reading plugin files from Tauri AppLocalData:', err);
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(`${STORAGE_PLUGIN_FILES_PREFIX}${pluginId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.manifestRaw && parsed?.entryCode) {
          return parsed;
        }
      }
    } catch {}
  }

  return null;
}

export async function deletePersistedPluginFiles(pluginId: string): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(`${STORAGE_PLUGIN_FILES_PREFIX}${pluginId}`);
    } catch {}
  }
  if (isTauriRuntime()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('plugin_delete_dir', { pluginId });
    } catch (err) {
      console.warn('Failed deleting plugin directory from Tauri AppLocalData:', err);
    }
  }
}

export async function executePluginModuleCode(entryCode: string): Promise<any> {
  const blob = new Blob([entryCode], { type: 'application/javascript' });
  const blobUrl = URL.createObjectURL(blob);
  try {
    const mod = await import(/* @vite-ignore */ blobUrl);
    if (typeof mod?.activate === 'function') {
      return mod.activate({});
    }
    return mod;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}
