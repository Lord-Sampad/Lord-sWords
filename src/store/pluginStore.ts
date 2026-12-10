import { create } from 'zustand';
import {
  BanglaPluginRuntime,
  CurlyPluginRuntime,
  DEFAULT_GITHUB_PLUGINS_BASE_URL,
  FocusTypewriterPluginRuntime,
  InstalledPluginRecord,
  MermaidPluginRuntime,
  PluginCatalogEntry,
  deletePersistedPluginFiles,
  downloadPluginFilesFromGitHub,
  executePluginModuleCode,
  fetchGitHubPluginRegistry,
  loadCachedPluginFiles,
  normalizePluginsBaseUrl,
  persistDownloadedPluginFiles,
} from '../lib/pluginLoader';
import {
  isApplyingExternalSuiteSync,
  patchSuiteSettings,
} from '../lib/suiteSettings';
import { useFocusModeStore } from './focusModeStore';
import { MermaidDpiScale, MermaidThemeId, useMermaidDiagramsStore } from './mermaidDiagramsStore';
import { useCurlyTemplatesStore } from './curlyTemplatesStore';
import { useBanglaTypingStore } from './banglaTypingStore';
import { useDocumentStore } from './documentStore';
import {
  PLUGIN_TO_LANGUAGE_MAP,
  StoredDictionaryPayload,
  deleteStoredDictionary,
  saveStoredDictionary,
} from '../lib/proofingDictionaries';
import { hunspellEngine } from '../lib/hunspellEngine';

const STORAGE_KEY_PLUGIN_REGISTRY_URL = 'signet_word_plugin_registry_url_v1';
const STORAGE_KEY_INSTALLED_PLUGINS = 'signet_word_installed_plugins_v1';

function getStoredRegistryUrl(): string {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PLUGIN_REGISTRY_URL);
      if (saved && saved.trim()) return normalizePluginsBaseUrl(saved);
    } catch {}
  }
  return DEFAULT_GITHUB_PLUGINS_BASE_URL;
}

function getStoredInstalledPlugins(): Record<string, InstalledPluginRecord> {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_INSTALLED_PLUGINS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {}
  }
  return {};
}

function persistInstalledPlugins(records: Record<string, InstalledPluginRecord>): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_INSTALLED_PLUGINS, JSON.stringify(records));
    } catch {}
  }
}

function clearMinimalistDomState(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.removeAttribute('data-app-style');
  root.removeAttribute('data-icon-theme');
  root.removeAttribute('data-minimalism-less-text');
  root.removeAttribute('data-minimalism-colorful-icons');
  const styleEl = document.getElementById('signet-minimalist-theme-css');
  if (styleEl) styleEl.remove();
}

function syncMinimalistThemeRuntime(
  records: Record<string, InstalledPluginRecord>,
  runtimes: Record<string, any>
): void {
  const rec = records['minimalist-theme'];
  const rt = runtimes['minimalist-theme'];
  if (rec?.enabled && rt && rec.settings?.appearanceMode !== 'legacy') {
    rt.applyTheme?.(rec.settings);
  } else {
    try {
      rt?.dispose?.();
    } catch {}
    clearMinimalistDomState();
  }

  // Sync Mermaid Diagrams plugin settings / disable state
  const mermaidRec = records['mermaid-diagrams'];
  const mermaidRt = runtimes['mermaid-diagrams'];
  if (mermaidRec?.enabled && mermaidRt) {
    const mStore = useMermaidDiagramsStore.getState();
    const t = mermaidRec.settings?.defaultTheme;
    if (t === 'ocean' || t === 'emerald' || t === 'slate' || t === 'amber') {
      mStore.setTheme(t as MermaidThemeId);
    }
    const sc = Number(mermaidRec.settings?.exportDpiScale);
    if (sc === 2 || sc === 3 || sc === 4) {
      mStore.setExportDpiScale(sc as MermaidDpiScale);
    }
  } else {
    useMermaidDiagramsStore.getState().setDialogOpen(false);
  }

  // Sync Focus & Typewriter plugin settings / disable state
  const focusRec = records['focus-typewriter'];
  const focusRt = runtimes['focus-typewriter'];
  const fStore = useFocusModeStore.getState();
  if (focusRec?.enabled && focusRt) {
    const currentWords = useDocumentStore.getState().metadata?.wordCount || 0;
    fStore.syncFromPluginSettings(focusRec.settings, currentWords);
  } else {
    fStore.setFocusActive(false);
  }

  // Clean up Curly Templates runtime UI & preview transform when disabled/uninstalled
  const curlyRec = records['curly-templates'];
  const curlyRt = runtimes['curly-templates'];
  if (!curlyRec?.enabled || !curlyRt) {
    const cStore = useCurlyTemplatesStore.getState();
    if (cStore.isPreviewFilled) cStore.setPreviewFilled(false);
    cStore.closeAllCurlyUI();
    const docStore = useDocumentStore.getState();
    if (docStore.activeTab === 'plugin_curly_templates') {
      docStore.setActiveTab('home');
    }
  }

  // Clean up Bangla Typing runtime mode, phonetic buffer, & dialogs when disabled/uninstalled
  const banglaRec = records['bangla-typing'];
  const banglaRt = runtimes['bangla-typing'];
  if (!banglaRec?.enabled || !banglaRt) {
    const bStore = useBanglaTypingStore.getState();
    if (bStore.isTypingActive || bStore.phoneticBuffer) {
      bStore.setTypingActive(false);
    }
    bStore.closeAllBanglaDialogs();
    const docStore = useDocumentStore.getState();
    if (docStore.activeTab === 'plugin_bangla_typing') {
      docStore.setActiveTab('home');
    }
  }
}

export interface PluginDownloadNotification {
  id: string;
  name: string;
  version?: string;
  isUpdate?: boolean;
  progress: number;
  statusText: string;
  state: 'downloading' | 'done' | 'error';
  error?: string;
}

export interface PluginState {
  registryUrl: string;
  catalog: PluginCatalogEntry[];
  catalogStatus: 'idle' | 'loading' | 'loaded' | 'error';
  catalogError: string | null;
  installedPlugins: Record<string, InstalledPluginRecord>;
  downloadingPlugins: Record<string, { progress: number; statusText: string }>;
  downloadNotifications: Record<string, PluginDownloadNotification>;
  loadedRuntimes: Record<string, CurlyPluginRuntime | any>;
  installError: string | null;
  isPluginManagerOpen: boolean;

  setPluginManagerOpen: (open: boolean) => void;
  dismissDownloadNotification: (pluginId: string) => void;
  setRegistryUrl: (url: string) => void;
  resetRegistryUrl: () => void;
  fetchRegistry: (overrideUrl?: string) => Promise<void>;
  installPlugin: (pluginId: string) => Promise<boolean>;
  uninstallPlugin: (pluginId: string) => Promise<void>;
  togglePluginEnabled: (pluginId: string) => Promise<void>;
  updatePluginSetting: (pluginId: string, key: string, value: any) => void;
  resetPluginSettings: (pluginId: string) => void;
  setIconAndAppThemeMode: (mode: 'minimalism' | 'legacy', options?: { reload?: boolean }) => Promise<boolean>;
  hydrateInstalledPlugins: () => Promise<void>;
  isPluginActive: (pluginId: string) => boolean;
  isPluginUpdateAvailable: (pluginId: string) => boolean;
  getCurlyRuntime: () => CurlyPluginRuntime | null;
  getBanglaRuntime: () => BanglaPluginRuntime | null;
  getMermaidRuntime: () => MermaidPluginRuntime | null;
  getFocusRuntime: () => FocusTypewriterPluginRuntime | null;
}

export const usePluginStore = create<PluginState>((set, get) => ({
  registryUrl: getStoredRegistryUrl(),
  catalog: [],
  catalogStatus: 'idle',
  catalogError: null,
  installedPlugins: getStoredInstalledPlugins(),
  downloadingPlugins: {},
  downloadNotifications: {},
  loadedRuntimes: {},
  installError: null,
  isPluginManagerOpen: false,

  setPluginManagerOpen: (isPluginManagerOpen) => set({ isPluginManagerOpen }),

  dismissDownloadNotification: (pluginId) =>
    set((s) => {
      const next = { ...s.downloadNotifications };
      delete next[pluginId];
      return { downloadNotifications: next };
    }),

  setRegistryUrl: (url: string) => {
    const normalized = normalizePluginsBaseUrl(url);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_PLUGIN_REGISTRY_URL, normalized);
      } catch {}
    }
    set({ registryUrl: normalized });
  },

  resetRegistryUrl: () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY_PLUGIN_REGISTRY_URL);
      } catch {}
    }
    set({ registryUrl: DEFAULT_GITHUB_PLUGINS_BASE_URL });
  },

  fetchRegistry: async (overrideUrl?: string) => {
    const targetUrl = overrideUrl ? normalizePluginsBaseUrl(overrideUrl) : get().registryUrl;
    set({ catalogStatus: 'loading', catalogError: null });
    try {
      const reg = await fetchGitHubPluginRegistry(targetUrl);
      set({
        catalog: reg.plugins,
        catalogStatus: 'loaded',
        catalogError: null,
      });
    } catch (err: any) {
      set({
        catalogStatus: 'error',
        catalogError: err?.message || 'Could not reach GitHub plugin repository.',
      });
    }
  },

  installPlugin: async (pluginId: string) => {
    set({ installError: null });
    let entry = get().catalog.find((p) => p.id === pluginId);
    if (!entry) {
      await get().fetchRegistry();
      entry = get().catalog.find((p) => p.id === pluginId);
    }
    if (!entry) {
      set({ installError: `Plugin "${pluginId}" was not found in the repository catalog.` });
      return false;
    }

    const isUpdate = Boolean(get().installedPlugins[pluginId]);
    const setProgress = (progress: number, statusText: string) => {
      set((s) => ({
        downloadingPlugins: {
          ...s.downloadingPlugins,
          [pluginId]: { progress, statusText },
        },
        downloadNotifications: {
          ...s.downloadNotifications,
          [pluginId]: {
            id: pluginId,
            name: entry!.name,
            version: entry!.version,
            isUpdate,
            progress,
            statusText,
            state: 'downloading',
          },
        },
      }));
    };

    setProgress(8, isUpdate ? `Preparing update for ${entry.name}...` : `Starting download for ${entry.name}...`);

    try {
      const { manifest, manifestRaw, entryCode } = await downloadPluginFilesFromGitHub(
        get().registryUrl,
        entry,
        setProgress
      );

      const storageLocation = await persistDownloadedPluginFiles(
        pluginId,
        manifestRaw,
        entryCode
      );

      setProgress(90, 'Loading plugin runtime...');
      const runtime = await executePluginModuleCode(entryCode);

      const dictLangDef = PLUGIN_TO_LANGUAGE_MAP.get(pluginId);
      if (dictLangDef && typeof runtime.downloadDictionary === 'function') {
        const overrides =
          typeof window !== 'undefined'
            ? (window as any).__SIGNET_DICT_URL_OVERRIDES__?.[pluginId]
            : undefined;
        const dictResult = await runtime.downloadDictionary(
          (pct: number, statusText: string) => setProgress(pct, statusText),
          overrides
        );
        const payload: StoredDictionaryPayload = {
          langId: dictLangDef.id,
          pluginId,
          format: dictLangDef.format,
          affText: dictResult.affText,
          dicText: dictResult.dicText,
          words: dictResult.words,
          downloadedAt: new Date().toISOString(),
          byteSize: Number(dictResult.byteSize) || 0,
        };
        setProgress(97, `Storing ${dictLangDef.name} dictionary offline...`);
        await saveStoredDictionary(payload);
      }

      const prevRecord = get().installedPlugins[pluginId];
      const mergedSettings = {
        ...(manifest.defaultSettings || {}),
        ...(prevRecord?.settings || {}),
        ...(pluginId === 'minimalist-theme' ? { appearanceMode: 'minimalism' } : {}),
      };

      const nextRecord: InstalledPluginRecord = {
        id: pluginId,
        manifest,
        enabled: true,
        installedAt: new Date().toISOString(),
        sourceUrl: `${normalizePluginsBaseUrl(get().registryUrl)}/${entry.entryPath}`,
        storageLocation,
        settings: mergedSettings,
      };

      const nextInstalled = {
        ...get().installedPlugins,
        [pluginId]: nextRecord,
      };
      persistInstalledPlugins(nextInstalled);

      const nextRuntimes = {
        ...get().loadedRuntimes,
        [pluginId]: runtime,
      };
      syncMinimalistThemeRuntime(nextInstalled, nextRuntimes);
      if (pluginId === 'minimalist-theme' && !isApplyingExternalSuiteSync()) {
        const minSettings = (mergedSettings || {}) as Record<string, any>;
        await patchSuiteSettings({
          appearance: {
            iconThemeMode: minSettings.appearanceMode !== 'legacy' ? 'minimalism' : 'legacy',
            minimalismReduceTextLabels: minSettings.reduceTextLabels !== false,
            minimalismColorfulIcons: minSettings.colorfulIcons !== false,
          },
        });
      }
      if (dictLangDef && hunspellEngine.getActiveLanguage() === dictLangDef.id) {
        void hunspellEngine.setLanguage(dictLangDef.id, true);
      }

      set((s) => {
        const nextDownloads = { ...s.downloadingPlugins };
        delete nextDownloads[pluginId];
        return {
          installedPlugins: nextInstalled,
          loadedRuntimes: nextRuntimes,
          downloadingPlugins: nextDownloads,
          downloadNotifications: {
            ...s.downloadNotifications,
            [pluginId]: {
              id: pluginId,
              name: manifest.name,
              version: manifest.version,
              isUpdate,
              progress: 100,
              statusText: isUpdate
                ? `Updated to v${manifest.version} cleanly.`
                : `Installed v${manifest.version} & enabled.`,
              state: 'done',
            },
          },
        };
      });
      if (typeof window !== 'undefined') {
        setTimeout(() => {
          const cur = get().downloadNotifications[pluginId];
          if (cur?.state === 'done') {
            get().dismissDownloadNotification(pluginId);
          }
        }, 4200);
      }
      return true;
    } catch (err: any) {
      const errMsg = err?.message || `Failed to install plugin "${pluginId}".`;
      set((s) => {
        const nextDownloads = { ...s.downloadingPlugins };
        delete nextDownloads[pluginId];
        return {
          downloadingPlugins: nextDownloads,
          installError: errMsg,
          downloadNotifications: {
            ...s.downloadNotifications,
            [pluginId]: {
              id: pluginId,
              name: entry?.name || pluginId,
              version: entry?.version,
              isUpdate,
              progress: 0,
              statusText: 'Download failed',
              state: 'error',
              error: errMsg,
            },
          },
        };
      });
      return false;
    }
  },

  uninstallPlugin: async (pluginId: string) => {
    const existingRuntime = get().loadedRuntimes[pluginId];
    if (existingRuntime?.dispose) {
      try {
        existingRuntime.dispose();
      } catch {}
    }
    if (pluginId === 'minimalist-theme') {
      clearMinimalistDomState();
    }
    await deletePersistedPluginFiles(pluginId);

    const dictLangDef = PLUGIN_TO_LANGUAGE_MAP.get(pluginId);
    if (dictLangDef) {
      await deleteStoredDictionary(dictLangDef.id);
    }

    const nextInstalled = { ...get().installedPlugins };
    delete nextInstalled[pluginId];
    persistInstalledPlugins(nextInstalled);

    set((s) => {
      const nextRuntimes = { ...s.loadedRuntimes };
      delete nextRuntimes[pluginId];
      syncMinimalistThemeRuntime(nextInstalled, nextRuntimes);
      return {
        installedPlugins: nextInstalled,
        loadedRuntimes: nextRuntimes,
      };
    });

    if (dictLangDef && hunspellEngine.getActiveLanguage() === dictLangDef.id) {
      void hunspellEngine.setLanguage(dictLangDef.builtIn ? dictLangDef.id : 'en-US', true);
    }

    if (pluginId === 'minimalist-theme' && !isApplyingExternalSuiteSync()) {
      await patchSuiteSettings({
        appearance: {
          iconThemeMode: 'legacy',
        },
      });
    }

    if (pluginId === 'minimalist-theme' && typeof window !== 'undefined') {
      window.location.reload();
    }
  },

  togglePluginEnabled: async (pluginId: string) => {
    const current = get().installedPlugins[pluginId];
    if (!current) return;
    const nextEnabled = !current.enabled;

    if (pluginId === 'minimalist-theme') {
      await get().setIconAndAppThemeMode(nextEnabled ? 'minimalism' : 'legacy', { reload: true });
      return;
    }

    if (!nextEnabled) {
      const rt = get().loadedRuntimes[pluginId];
      if (rt?.dispose) {
        try {
          rt.dispose();
        } catch {}
      }
      const nextInstalled = {
        ...get().installedPlugins,
        [pluginId]: {
          ...current,
          enabled: false,
        },
      };
      persistInstalledPlugins(nextInstalled);
      set((s) => {
        const nextRuntimes = { ...s.loadedRuntimes };
        delete nextRuntimes[pluginId];
        syncMinimalistThemeRuntime(nextInstalled, nextRuntimes);
        return { installedPlugins: nextInstalled, loadedRuntimes: nextRuntimes };
      });
      const dictLangDef = PLUGIN_TO_LANGUAGE_MAP.get(pluginId);
      if (dictLangDef && hunspellEngine.getActiveLanguage() === dictLangDef.id) {
        void hunspellEngine.setLanguage(dictLangDef.builtIn ? dictLangDef.id : 'en-US', true);
      }
      return;
    }

    // Re-enable: load runtime from local cached/disk files
    let runtime = get().loadedRuntimes[pluginId];
    if (!runtime) {
      const cached = await loadCachedPluginFiles(pluginId);
      if (cached) {
        runtime = await executePluginModuleCode(cached.entryCode);
      } else {
        // Fallback re-download if local cache cleared
        await get().installPlugin(pluginId);
        return;
      }
    }

    const nextInstalled = {
      ...get().installedPlugins,
      [pluginId]: {
        ...current,
        enabled: true,
      },
    };
    persistInstalledPlugins(nextInstalled);
    const nextRuntimes = {
      ...get().loadedRuntimes,
      [pluginId]: runtime,
    };
    syncMinimalistThemeRuntime(nextInstalled, nextRuntimes);
    set({
      installedPlugins: nextInstalled,
      loadedRuntimes: nextRuntimes,
    });
    const dictLangDef = PLUGIN_TO_LANGUAGE_MAP.get(pluginId);
    if (dictLangDef && hunspellEngine.getActiveLanguage() === dictLangDef.id) {
      void hunspellEngine.setLanguage(dictLangDef.id, true);
    }
  },

  updatePluginSetting: (pluginId: string, key: string, value: any) => {
    if (pluginId === 'minimalist-theme' && key === 'appearanceMode') {
      void get().setIconAndAppThemeMode(value === 'legacy' ? 'legacy' : 'minimalism', { reload: true });
      return;
    }
    const current = get().installedPlugins[pluginId];
    if (!current) return;
    const nextRecord: InstalledPluginRecord = {
      ...current,
      settings: {
        ...current.settings,
        [key]: value,
      },
    };
    const nextInstalled = {
      ...get().installedPlugins,
      [pluginId]: nextRecord,
    };
    persistInstalledPlugins(nextInstalled);
    syncMinimalistThemeRuntime(nextInstalled, get().loadedRuntimes);
    set({ installedPlugins: nextInstalled });

    if (
      pluginId === 'minimalist-theme' &&
      !isApplyingExternalSuiteSync()
    ) {
      void (async () => {
        await patchSuiteSettings({
          appearance: {
            iconThemeMode:
              nextRecord.enabled && nextRecord.settings?.appearanceMode !== 'legacy'
                ? 'minimalism'
                : 'legacy',
            minimalismReduceTextLabels: nextRecord.settings?.reduceTextLabels !== false,
            minimalismColorfulIcons: nextRecord.settings?.colorfulIcons !== false,
          },
        });
        if (
          nextRecord.enabled &&
          nextRecord.settings?.appearanceMode !== 'legacy' &&
          typeof window !== 'undefined'
        ) {
          window.location.reload();
        }
      })();
      return;
    }

    if (
      pluginId === 'minimalist-theme' &&
      nextRecord.enabled &&
      nextRecord.settings?.appearanceMode !== 'legacy' &&
      typeof window !== 'undefined'
    ) {
      window.location.reload();
    }
  },

  resetPluginSettings: (pluginId: string) => {
    const current = get().installedPlugins[pluginId];
    if (!current) return;
    const nextRecord: InstalledPluginRecord = {
      ...current,
      ...(pluginId === 'minimalist-theme' ? { enabled: true } : {}),
      settings: { ...(current.manifest.defaultSettings || {}) },
    };
    const nextInstalled = {
      ...get().installedPlugins,
      [pluginId]: nextRecord,
    };
    persistInstalledPlugins(nextInstalled);
    syncMinimalistThemeRuntime(nextInstalled, get().loadedRuntimes);
    set({ installedPlugins: nextInstalled });

    if (pluginId === 'minimalist-theme') {
      void get().setIconAndAppThemeMode('minimalism', { reload: true });
    }
  },

  setIconAndAppThemeMode: async (
    mode: 'minimalism' | 'legacy',
    options: { reload?: boolean } = {}
  ) => {
    const shouldReload = options.reload !== false;
    const current = get().installedPlugins['minimalist-theme'];

    if (mode === 'legacy') {
      const rt = get().loadedRuntimes['minimalist-theme'];
      try {
        rt?.dispose?.();
      } catch {}
      clearMinimalistDomState();

      if (current) {
        const nextInstalled = {
          ...get().installedPlugins,
          'minimalist-theme': {
            ...current,
            enabled: false,
            settings: {
              ...current.settings,
              appearanceMode: 'legacy',
            },
          },
        };
        persistInstalledPlugins(nextInstalled);
        const nextRuntimes = { ...get().loadedRuntimes };
        delete nextRuntimes['minimalist-theme'];
        set({
          installedPlugins: nextInstalled,
          loadedRuntimes: nextRuntimes,
        });
      }

      if (!isApplyingExternalSuiteSync()) {
        await patchSuiteSettings({
          appearance: {
            iconThemeMode: 'legacy',
          },
        });
      }

      if (shouldReload && typeof window !== 'undefined') {
        window.location.reload();
      }
      return true;
    }

    // Mode === 'minimalism'
    if (current) {
      let runtime = get().loadedRuntimes['minimalist-theme'];
      if (!runtime) {
        const cached = await loadCachedPluginFiles('minimalist-theme');
        if (cached) {
          runtime = await executePluginModuleCode(cached.entryCode);
        } else {
          const ok = await get().installPlugin('minimalist-theme');
          if (ok && !isApplyingExternalSuiteSync()) {
            await patchSuiteSettings({
              appearance: {
                iconThemeMode: 'minimalism',
              },
            });
          }
          if (ok && shouldReload && typeof window !== 'undefined') {
            window.location.reload();
          }
          return ok;
        }
      }
      const nextInstalled = {
        ...get().installedPlugins,
        'minimalist-theme': {
          ...current,
          enabled: true,
          settings: {
            ...(current.manifest.defaultSettings || {}),
            ...current.settings,
            appearanceMode: 'minimalism',
          },
        },
      };
      persistInstalledPlugins(nextInstalled);
      const nextRuntimes = {
        ...get().loadedRuntimes,
        'minimalist-theme': runtime,
      };
      syncMinimalistThemeRuntime(nextInstalled, nextRuntimes);
      set({
        installedPlugins: nextInstalled,
        loadedRuntimes: nextRuntimes,
      });
      if (!isApplyingExternalSuiteSync()) {
        const updatedSettings = (nextInstalled['minimalist-theme']?.settings || {}) as Record<string, any>;
        await patchSuiteSettings({
          appearance: {
            iconThemeMode: 'minimalism',
            minimalismReduceTextLabels: updatedSettings?.reduceTextLabels !== false,
            minimalismColorfulIcons: updatedSettings?.colorfulIcons !== false,
          },
        });
      }
      if (shouldReload && typeof window !== 'undefined') {
        window.location.reload();
      }
      return true;
    }

    const ok = await get().installPlugin('minimalist-theme');
    if (ok && !isApplyingExternalSuiteSync()) {
      await patchSuiteSettings({
        appearance: {
          iconThemeMode: 'minimalism',
        },
      });
    }
    if (ok && shouldReload && typeof window !== 'undefined') {
      window.location.reload();
    }
    return ok;
  },

  hydrateInstalledPlugins: async () => {
    const records = get().installedPlugins;
    for (const [id, rec] of Object.entries(records)) {
      if (!rec.enabled) continue;
      if (get().loadedRuntimes[id]) continue;
      try {
        const cached = await loadCachedPluginFiles(id);
        if (cached) {
          const runtime = await executePluginModuleCode(cached.entryCode);
          const nextRuntimes = {
            ...get().loadedRuntimes,
            [id]: runtime,
          };
          syncMinimalistThemeRuntime(get().installedPlugins, nextRuntimes);
          set({ loadedRuntimes: nextRuntimes });
        } else if (id === 'minimalist-theme') {
          clearMinimalistDomState();
        }
      } catch (err) {
        if (id === 'minimalist-theme') {
          clearMinimalistDomState();
        }
        console.warn(`Failed hydrating plugin "${id}" from cache:`, err);
      }
    }

    // Dev-only auto-loader when launched via run.bat (stripped from production builds by Vite)
    if (import.meta.env.DEV && import.meta.env.VITE_DEV_LOAD_ALL_PLUGINS === 'true') {
      try {
        const devBaseUrl = 'http://127.0.0.1:4180';
        set({ registryUrl: devBaseUrl });
        await get().fetchRegistry(devBaseUrl);
        for (const entry of get().catalog) {
          const existing = get().installedPlugins[entry.id];
          if (!existing) {
            if (entry.id.startsWith('dict-')) continue;
            await get().installPlugin(entry.id);
            continue;
          }
          // Sync edited local plugins/ files cleanly into local cache while preserving user's enabled/settings choices
          try {
            const [{ manifest, manifestRaw, entryCode }, cached] = await Promise.all([
              downloadPluginFilesFromGitHub(devBaseUrl, entry),
              loadCachedPluginFiles(entry.id),
            ]);
            if (cached?.entryCode !== entryCode || cached?.manifestRaw !== manifestRaw) {
              const storageLocation = await persistDownloadedPluginFiles(
                entry.id,
                manifestRaw,
                entryCode
              );
              const updatedRecord: InstalledPluginRecord = {
                ...existing,
                manifest,
                storageLocation,
                settings: {
                  ...(manifest.defaultSettings || {}),
                  ...(existing.settings || {}),
                },
              };
              const nextInstalled = {
                ...get().installedPlugins,
                [entry.id]: updatedRecord,
              };
              persistInstalledPlugins(nextInstalled);
              let nextRuntimes = get().loadedRuntimes;
              if (updatedRecord.enabled) {
                const prevRt = nextRuntimes[entry.id];
                try {
                  prevRt?.dispose?.();
                } catch {}
                const freshRt = await executePluginModuleCode(entryCode);
                nextRuntimes = { ...nextRuntimes, [entry.id]: freshRt };
              }
              syncMinimalistThemeRuntime(nextInstalled, nextRuntimes);
              set({ installedPlugins: nextInstalled, loadedRuntimes: nextRuntimes });
            }
          } catch {}
        }
      } catch (err) {
        console.warn('Dev auto-load of local plugins failed:', err);
      }
    }
  },

  isPluginActive: (pluginId: string) => {
    const rec = get().installedPlugins[pluginId];
    return Boolean(rec && rec.enabled && get().loadedRuntimes[pluginId]);
  },

  isPluginUpdateAvailable: (pluginId: string) => {
    const rec = get().installedPlugins[pluginId];
    const cat = get().catalog.find((c) => c.id === pluginId);
    if (!rec || !cat) return false;
    return rec.manifest.version !== cat.version;
  },

  getCurlyRuntime: () => {
    const state = get();
    const rec = state.installedPlugins['curly-templates'];
    if (!rec?.enabled) return null;
    return (state.loadedRuntimes['curly-templates'] as CurlyPluginRuntime) || null;
  },

  getBanglaRuntime: () => {
    const state = get();
    const rec = state.installedPlugins['bangla-typing'];
    if (!rec?.enabled) return null;
    return (state.loadedRuntimes['bangla-typing'] as BanglaPluginRuntime) || null;
  },

  getMermaidRuntime: () => {
    const state = get();
    const rec = state.installedPlugins['mermaid-diagrams'];
    if (!rec?.enabled) return null;
    return (state.loadedRuntimes['mermaid-diagrams'] as MermaidPluginRuntime) || null;
  },

  getFocusRuntime: () => {
    const state = get();
    const rec = state.installedPlugins['focus-typewriter'];
    if (!rec?.enabled) return null;
    return (state.loadedRuntimes['focus-typewriter'] as FocusTypewriterPluginRuntime) || null;
  },
}));
