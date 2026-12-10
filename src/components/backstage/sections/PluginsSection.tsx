import React, { useEffect, useMemo, useState } from 'react';
import {
  Puzzle,
  Download,
  RefreshCw,
  Trash2,
  AlertTriangle,
  ExternalLink,
  RotateCcw,
  Loader2,
  Search,
  Store,
  BookOpen,
  PanelTop,
  Sparkles,
  Braces,
  Workflow,
  Crosshair,
} from 'lucide-react';
import { usePluginStore } from '../../../store/pluginStore';
import { PluginCatalogEntry, InstalledPluginRecord } from '../../../lib/pluginLoader';

type PluginSectionKey = 'ribbons' | 'dictionaries' | 'other';

interface MergedPluginEntry {
  id: string;
  catalog?: PluginCatalogEntry;
  installed?: InstalledPluginRecord;
  hasUpdate: boolean;
}

const SECTION_DEFS: {
  key: PluginSectionKey;
  title: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'ribbons',
    title: 'Ribbons',
    icon: <PanelTop className="w-3.5 h-3.5 text-indigo-500" />,
  },
  {
    key: 'dictionaries',
    title: 'Dictionaries',
    icon: <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
  },
  {
    key: 'other',
    title: 'Other Functions',
    icon: <Sparkles className="w-3.5 h-3.5 text-amber-500" />,
  },
];

const DICT_LOGO_META: Record<string, { code: string; accent: string }> = {
  'dict-en-us': { code: 'US', accent: 'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/25' },
  'dict-en-gb': { code: 'UK', accent: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25' },
  'dict-bn': { code: 'BN', accent: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25' },
  'dict-es-es': { code: 'ES', accent: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25' },
  'dict-fr-fr': { code: 'FR', accent: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25' },
  'dict-de-de': { code: 'DE', accent: 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300 border-yellow-500/30' },
  'dict-ja-jp': { code: 'JP', accent: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25' },
  'dict-zh-cn': { code: 'CN', accent: 'bg-red-500/12 text-red-700 dark:text-red-300 border-red-500/25' },
};

function classifyPluginSection(entry: MergedPluginEntry): PluginSectionKey {
  const id = entry.id.toLowerCase();
  const category = (entry.installed?.manifest.category || entry.catalog?.category || '').toLowerCase();
  const hasRibbonTab = Boolean(entry.installed?.manifest.ribbonTab || entry.catalog?.ribbonTab);

  if (id.startsWith('dict-') || category.includes('dict') || category.includes('proofing')) {
    return 'dictionaries';
  }
  if (hasRibbonTab || category.includes('ribbon')) {
    return 'ribbons';
  }
  return 'other';
}

function renderPluginLogo(id: string): React.ReactNode {
  if (id === 'curly-templates') {
    return (
      <div
        data-testid={`plugin-logo-${id}`}
        className="w-9 h-9 rounded-lg border border-indigo-500/25 bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0"
      >
        <Braces className="w-4 h-4" />
      </div>
    );
  }
  if (id === 'bangla-typing') {
    return (
      <div
        data-testid={`plugin-logo-${id}`}
        className="w-9 h-9 rounded-lg border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 font-bold text-base"
      >
        অ
      </div>
    );
  }
  if (id === 'minimalist-theme') {
    return (
      <div
        data-testid={`plugin-logo-${id}`}
        className="w-9 h-9 rounded-lg border border-amber-500/25 bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0"
      >
        <Sparkles className="w-4 h-4" />
      </div>
    );
  }
  if (id === 'mermaid-diagrams') {
    return (
      <div
        data-testid={`plugin-logo-${id}`}
        className="w-9 h-9 rounded-lg border border-cyan-500/25 bg-cyan-500/12 text-cyan-600 dark:text-cyan-300 flex items-center justify-center shrink-0"
      >
        <Workflow className="w-4 h-4" />
      </div>
    );
  }
  if (id === 'focus-typewriter') {
    return (
      <div
        data-testid={`plugin-logo-${id}`}
        className="w-9 h-9 rounded-lg border border-indigo-500/25 bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0"
      >
        <Crosshair className="w-4 h-4" />
      </div>
    );
  }
  const dictLogo = DICT_LOGO_META[id];
  if (dictLogo) {
    return (
      <div
        data-testid={`plugin-logo-${id}`}
        className={`w-9 h-9 rounded-lg border text-[11px] font-bold tracking-tight flex items-center justify-center shrink-0 ${dictLogo.accent}`}
      >
        {dictLogo.code}
      </div>
    );
  }
  return (
    <div
      data-testid={`plugin-logo-${id}`}
      className="w-9 h-9 rounded-lg border border-surface-border bg-surface-secondary text-surface-text-muted flex items-center justify-center shrink-0"
    >
      <Puzzle className="w-4 h-4" />
    </div>
  );
}

interface PluginsSectionProps {
  onShowToast?: (msg: string) => void;
  onActivatePluginTab?: (tabId: string) => void;
  onOpenPluginOptions?: (pluginId: string) => void;
  compact?: boolean;
  inDialog?: boolean;
}

export const PluginsSection: React.FC<PluginsSectionProps> = ({
  onShowToast,
  compact = false,
  inDialog = false,
}) => {
  const {
    registryUrl,
    catalog,
    catalogStatus,
    catalogError,
    installedPlugins,
    downloadingPlugins,
    installError,
    setRegistryUrl,
    resetRegistryUrl,
    fetchRegistry,
    installPlugin,
    uninstallPlugin,
    setPluginManagerOpen,
    isPluginUpdateAvailable,
  } = usePluginStore();

  const [urlDraft, setUrlDraft] = useState(registryUrl);
  const [showSourceEditor, setShowSourceEditor] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'installed' | 'updates'>('all');

  useEffect(() => {
    setUrlDraft(registryUrl);
  }, [registryUrl]);

  useEffect(() => {
    if (catalogStatus === 'idle') {
      void fetchRegistry();
    }
  }, [catalogStatus, fetchRegistry]);

  const handleApplyRegistryUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistryUrl(urlDraft);
    await fetchRegistry(urlDraft);
    onShowToast?.('Plugin repository URL updated.');
  };

  const handleInstall = async (entry: PluginCatalogEntry, isUpdate = false) => {
    const ok = await installPlugin(entry.id);
    if (ok) {
      onShowToast?.(
        isUpdate
          ? `Updated "${entry.name}" to v${entry.version}.`
          : `Downloaded & enabled "${entry.name}".`
      );
    }
  };

  const handleUninstall = async (id: string, name: string) => {
    await uninstallPlugin(id);
    onShowToast?.(`Removed "${name}".`);
  };

  const mergedEntries = useMemo(() => {
    const list: {
      id: string;
      catalog?: PluginCatalogEntry;
      installed?: InstalledPluginRecord;
      hasUpdate: boolean;
    }[] = [];
    const seenIds = new Set<string>();

    for (const cat of catalog) {
      seenIds.add(cat.id);
      list.push({
        id: cat.id,
        catalog: cat,
        installed: installedPlugins[cat.id],
        hasUpdate: isPluginUpdateAvailable(cat.id),
      });
    }
    for (const [id, inst] of Object.entries(installedPlugins)) {
      if (!seenIds.has(id)) {
        list.push({
          id,
          installed: inst,
          hasUpdate: false,
        });
      }
    }

    const q = searchQuery.trim().toLowerCase();
    return list.filter((item) => {
      if (filterTab === 'installed' && !item.installed) return false;
      if (filterTab === 'updates' && !item.hasUpdate) return false;
      if (!q) return true;
      const name = (item.installed?.manifest.name || item.catalog?.name || item.id).toLowerCase();
      const desc = (item.installed?.manifest.description || item.catalog?.description || '').toLowerCase();
      const cat = (item.installed?.manifest.category || item.catalog?.category || '').toLowerCase();
      return name.includes(q) || desc.includes(q) || cat.includes(q);
    });
  }, [catalog, installedPlugins, isPluginUpdateAvailable, filterTab, searchQuery]);

  const sectionedEntries = useMemo(() => {
    const groups: Record<PluginSectionKey, MergedPluginEntry[]> = {
      ribbons: [],
      dictionaries: [],
      other: [],
    };
    for (const entry of mergedEntries) {
      groups[classifyPluginSection(entry)].push(entry);
    }
    return SECTION_DEFS.map((sec) => ({
      ...sec,
      items: groups[sec.key],
    })).filter((sec) => sec.items.length > 0);
  }, [mergedEntries]);

  const installedCount = Object.keys(installedPlugins).length;
  const updateCount = Object.keys(installedPlugins).filter((id) =>
    isPluginUpdateAvailable(id)
  ).length;

  return (
    <div className={compact || inDialog ? 'space-y-4' : 'max-w-5xl space-y-5 animate-in fade-in duration-150'}>
      {/* Header (shown inside Backstage, Dialog renders its own titlebar) */}
      {!inDialog && (
        <div className="flex items-center justify-between gap-3 border-b border-surface-border pb-2.5">
          <div>
            <h1 className={`${compact ? 'text-sm' : 'text-lg'} font-bold text-surface-text flex items-center gap-2`}>
              <Puzzle className="w-4 h-4 text-brand-primary" />
              <span>Plugin Manager</span>
            </h1>
            <p className="text-[11px] text-surface-text-muted">
              Download, update, or remove plugins. Manage settings in Options.
            </p>
          </div>

          <button
            type="button"
            data-testid="plugins-open-dialog-btn"
            onClick={() => setPluginManagerOpen(true)}
            className="px-2.5 py-1 rounded-md border border-surface-border bg-surface-primary hover:bg-surface-hover text-[11px] text-surface-text transition cursor-pointer flex items-center gap-1.5"
          >
            <Store className="w-3.5 h-3.5 text-brand-primary" />
            <span>Pop-out</span>
          </button>
        </div>
      )}

      {/* Store Filter Tabs, Search & Repo Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 bg-surface-secondary/70 p-1 rounded-lg border border-surface-border text-xs">
          <button
            type="button"
            data-testid="plugins-filter-all"
            onClick={() => setFilterTab('all')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition ${
              filterTab === 'all'
                ? 'bg-brand-primary text-white shadow-2xs'
                : 'text-surface-text-muted hover:text-surface-text'
            }`}
          >
            All ({Math.max(catalog.length, installedCount)})
          </button>
          <button
            type="button"
            data-testid="plugins-filter-installed"
            onClick={() => setFilterTab('installed')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition ${
              filterTab === 'installed'
                ? 'bg-brand-primary text-white shadow-2xs'
                : 'text-surface-text-muted hover:text-surface-text'
            }`}
          >
            Installed ({installedCount})
          </button>
          <button
            type="button"
            data-testid="plugins-filter-updates"
            onClick={() => setFilterTab('updates')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition flex items-center gap-1 ${
              filterTab === 'updates'
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'text-surface-text-muted hover:text-surface-text'
            }`}
          >
            <span>Updates</span>
            {updateCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] font-bold">
                {updateCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
          <div className="relative min-w-[180px] max-w-xs flex-1">
            <Search className="w-3.5 h-3.5 text-surface-text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              data-testid="plugins-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plugins..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-input-border bg-input-bg text-xs text-input-text focus:border-brand-primary focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowSourceEditor((prev) => !prev)}
            className="px-2.5 py-1.5 rounded-lg border border-surface-border bg-surface-primary hover:bg-surface-hover text-xs text-surface-text transition cursor-pointer flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-surface-text-muted" />
            <span>GitHub Source</span>
          </button>

          <button
            type="button"
            data-testid="plugins-refresh-btn"
            onClick={() => void fetchRegistry()}
            disabled={catalogStatus === 'loading'}
            className="px-3 py-1.5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${catalogStatus === 'loading' ? 'animate-spin' : ''}`} />
            <span>{catalogStatus === 'loading' ? 'Checking...' : 'Check Updates'}</span>
          </button>
        </div>
      </div>

      {/* GitHub Repository Source Configuration */}
      {showSourceEditor && (
        <form
          onSubmit={handleApplyRegistryUrl}
          className="p-3.5 rounded-lg border border-surface-border bg-backstage-card-bg space-y-2.5 text-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <label className="font-semibold text-surface-text">
              Plugin Registry Base URL (GitHub Raw)
            </label>
            <div className="flex items-center gap-3">
              {import.meta.env.DEV && (
                <button
                  type="button"
                  data-testid="plugins-use-dev-server-btn"
                  onClick={() => {
                    const localUrl = 'http://127.0.0.1:4180';
                    setUrlDraft(localUrl);
                    setRegistryUrl(localUrl);
                    void fetchRegistry(localUrl);
                    onShowToast?.('Pointed plugin source to local dev server (npm run plugins:serve).');
                  }}
                  className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Use Local Dev Server
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  resetRegistryUrl();
                  void fetchRegistry();
                }}
                className="text-[11px] text-brand-primary hover:underline cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Default</span>
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              data-testid="plugins-registry-url-input"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://raw.githubusercontent.com/Lord-Sampad/Lord-sWords/main/plugins"
              className="flex-1 bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text font-mono focus:border-brand-primary focus:outline-none"
            />
            <button
              type="submit"
              data-testid="plugins-registry-save-btn"
              className="px-3 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold cursor-pointer"
            >
              Load URL
            </button>
          </div>
          <p className="text-[11px] text-surface-text-muted">
            Fetches <code className="font-mono">registry.json</code> and plugin files directly from the configured repository folder.
          </p>
        </form>
      )}

      {/* Error Alerts */}
      {(catalogError || installError) && (
        <div
          role="alert"
          data-testid="plugins-error-alert"
          className="p-3 rounded-lg border border-amber-400/70 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1 flex-1">
            <p className="font-semibold">{installError ? 'Plugin Installation Issue' : 'Could Not Reach GitHub Registry'}</p>
            <p className="text-[11px] opacity-90">{installError || catalogError}</p>
          </div>
        </div>
      )}

      {/* Empty / Loading State */}
      {catalogStatus === 'loading' && mergedEntries.length === 0 && (
        <div className="p-10 rounded-xl border border-surface-border bg-backstage-card-bg flex flex-col items-center justify-center gap-2 text-xs text-surface-text-muted">
          <Loader2 className="w-6 h-6 text-brand-primary animate-spin" />
          <span>Fetching available plugins from repository...</span>
        </div>
      )}

      {catalogStatus !== 'loading' && mergedEntries.length === 0 && (
        <div className="p-8 rounded-xl border border-dashed border-surface-border bg-backstage-card-bg text-center text-xs text-surface-text-muted">
          No plugins match the current filter.
        </div>
      )}

      {/* Categorized Sections: Ribbons, Dictionaries, Other Functions */}
      {(catalogStatus !== 'loading' || mergedEntries.length > 0) && sectionedEntries.length > 0 && (
        <div className="space-y-4">
          {sectionedEntries.map((section) => (
            <section
              key={section.key}
              data-testid={`plugin-section-${section.key}`}
              className="space-y-2"
            >
              <div className="flex items-center justify-between border-b border-surface-border pb-1.5">
                <div className="flex items-center gap-1.5">
                  {section.icon}
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-text-muted">
                    {section.title}
                  </h3>
                </div>
                <span className="text-[10px] font-medium text-surface-text-muted">
                  {section.items.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {section.items.map(({ id, catalog: cat, installed, hasUpdate }) => {
                  const name = installed?.manifest.name || cat?.name || id;
                  const version = installed?.manifest.version || cat?.version || '1.0.0';
                  const description = installed?.manifest.description || cat?.description || '';
                  const downloading = downloadingPlugins[id];
                  const isInstalled = Boolean(installed);
                  const isEnabled = Boolean(installed?.enabled);

                  return (
                    <div
                      key={id}
                      data-testid={`plugin-card-${id}`}
                      className="p-3 rounded-lg border border-backstage-border bg-backstage-card-bg hover:border-brand-primary/35 transition-colors flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        {renderPluginLogo(id)}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-semibold text-xs text-surface-text truncate">
                              {name}
                            </span>
                            <span className="text-[10px] font-mono text-surface-text-muted shrink-0">
                              v{version}
                            </span>
                            {isInstalled && (
                              <span
                                className={`text-[9.5px] font-medium px-1.5 py-0.2 rounded shrink-0 ${
                                  isEnabled
                                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-surface-secondary text-surface-text-muted'
                                }`}
                              >
                                {isEnabled ? 'Active' : 'Disabled'}
                              </span>
                            )}
                            {hasUpdate && cat && (
                              <span className="text-[9.5px] font-semibold px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                                v{cat.version}
                              </span>
                            )}
                          </div>
                          {description && (
                            <p
                              className="text-[11px] text-surface-text-muted line-clamp-2 mt-0.5 leading-snug"
                              title={description}
                            >
                              {description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Card Buttons: Download OR ONLY Update + Delete */}
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-surface-border/60">
                        <span className="text-[10px] text-surface-text-muted truncate">
                          {!isInstalled && cat?.sizeLabel ? cat.sizeLabel : ''}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!isInstalled ? (
                            <button
                              type="button"
                              data-testid={`plugin-install-${id}`}
                              disabled={Boolean(downloading) || !cat}
                              onClick={() => cat && void handleInstall(cat, false)}
                              className="px-2.5 py-1 rounded-md bg-brand-primary hover:bg-brand-primary-hover text-white text-[11px] font-medium transition cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                            >
                              {downloading ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  <span>Installing...</span>
                                </>
                              ) : (
                                <>
                                  <Download className="w-3 h-3" />
                                  <span>Download</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <>
                              {cat && (
                                <button
                                  type="button"
                                  data-testid={`plugin-update-${id}`}
                                  onClick={() => void handleInstall(cat, true)}
                                  disabled={Boolean(downloading)}
                                  className={`px-2 py-1 rounded-md border text-[11px] font-medium cursor-pointer flex items-center gap-1 transition ${
                                    hasUpdate
                                      ? 'border-amber-500 bg-amber-500 text-white hover:bg-amber-600'
                                      : 'border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text'
                                  }`}
                                  title={hasUpdate ? `Update to v${cat.version}` : 'Update plugin'}
                                >
                                  <RefreshCw className={`w-3 h-3 ${downloading ? 'animate-spin' : ''}`} />
                                  <span>{hasUpdate ? `Update v${cat.version}` : 'Update'}</span>
                                </button>
                              )}
                              <button
                                type="button"
                                data-testid={`plugin-uninstall-${id}`}
                                onClick={() => void handleUninstall(id, name)}
                                className="px-2 py-1 rounded-md border border-rose-300 dark:border-rose-800/70 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-[11px] font-medium cursor-pointer flex items-center gap-1 transition"
                                title="Delete plugin"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
