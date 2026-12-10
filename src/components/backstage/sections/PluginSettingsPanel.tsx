import React from 'react';
import { Puzzle, RotateCcw, Settings2, Power, Store } from 'lucide-react';
import { usePluginStore } from '../../../store/pluginStore';
import { InstalledPluginRecord } from '../../../lib/pluginLoader';

interface PluginSettingsPanelProps {
  pluginId?: string;
  excludePluginIds?: string[];
  onShowToast?: (msg: string) => void;
  onOpenStoreDialog?: () => void;
}

export const PluginSettingsPanel: React.FC<PluginSettingsPanelProps> = ({
  pluginId,
  excludePluginIds,
  onShowToast,
  onOpenStoreDialog,
}) => {
  const {
    installedPlugins,
    togglePluginEnabled,
    updatePluginSetting,
    resetPluginSettings,
    setPluginManagerOpen,
  } = usePluginStore();

  const installedList: InstalledPluginRecord[] = pluginId
    ? installedPlugins[pluginId]
      ? [installedPlugins[pluginId]]
      : []
    : Object.values(installedPlugins).filter(
        (rec) => !excludePluginIds || !excludePluginIds.includes(rec.id)
      );

  const openStore = () => {
    if (onOpenStoreDialog) onOpenStoreDialog();
    else setPluginManagerOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border pb-2.5">
        <div>
          <h3 className="font-bold text-sm text-surface-text flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-brand-primary" />
            <span>
              {pluginId && installedList[0]
                ? `${installedList[0].manifest.name} Settings`
                : 'Installed Plugin Settings'}
            </span>
          </h3>
          <p className="text-[11px] text-surface-text-muted mt-0.5">
            Configure preferences for installed Signet Word plugins. Download or update plugins anytime from the Plugin Store.
          </p>
        </div>

        <button
          type="button"
          data-testid="options-open-plugin-store-btn"
          onClick={openStore}
          className="px-3 py-1.5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-2xs"
        >
          <Store className="w-3.5 h-3.5" />
          <span>Open Plugin Store</span>
        </button>
      </div>

      {installedList.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-surface-border bg-backstage-card-bg text-center space-y-2.5 text-xs">
          <Puzzle className="w-7 h-7 text-surface-text-muted mx-auto" />
          <p className="font-semibold text-surface-text">No Plugins Installed Yet</p>
          <p className="text-[11px] text-surface-text-muted max-w-md mx-auto">
            Browse and download optional plugins from the Plugin Store to unlock extra Ribbon tabs and configurable settings here.
          </p>
          <button
            type="button"
            onClick={openStore}
            className="px-3.5 py-1.5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Browse Plugin Store</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {installedList.map((installed) => {
            const id = installed.id;
            const name = installed.manifest.name;
            const schema = installed.manifest.settingsSchema || [];

            return (
              <section
                key={id}
                data-testid={`plugin-settings-panel-${id}`}
                className="rounded-xl border border-surface-border bg-backstage-card-bg p-5 space-y-4 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <Puzzle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-xs text-surface-text">{name}</h4>
                        <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-surface-secondary border border-surface-border text-surface-text-muted">
                          v{installed.manifest.version}
                        </span>
                      </div>
                      <p className="text-[11px] text-surface-text-muted">
                        {installed.manifest.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid={`options-plugin-toggle-${id}`}
                      onClick={() => void togglePluginEnabled(id)}
                      className={`px-2.5 py-1 rounded border text-[11px] font-medium flex items-center gap-1 cursor-pointer transition ${
                        installed.enabled
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-surface-border bg-surface-primary text-surface-text'
                      }`}
                    >
                      <Power className="w-3 h-3" />
                      <span>{installed.enabled ? 'Enabled' : 'Disabled'}</span>
                    </button>

                    {schema.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          resetPluginSettings(id);
                          onShowToast?.(`${name} settings restored to defaults.`);
                        }}
                        className="px-2.5 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-[11px] text-surface-text-muted hover:text-surface-text flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                {schema.length === 0 ? (
                  <p className="text-[11px] text-surface-text-muted">
                    This plugin does not expose configurable settings.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {id === 'minimalist-theme' &&
                      (!installed.enabled || installed.settings?.appearanceMode === 'legacy') && (
                        <div className="px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/10 text-[11px] text-amber-800 dark:text-amber-300">
                          Minimalistic App &amp; Icons is currently in Legacy (disabled) mode. Switch <strong>Icon &amp; App Theme</strong> to Minimalism or click <strong>Enable</strong> above to apply these options.
                        </div>
                      )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {schema.map((field) => {
                      const val =
                        installed.settings?.[field.key] ??
                        installed.manifest.defaultSettings?.[field.key];
                      const isSubOptionDisabled =
                        id === 'minimalist-theme' &&
                        field.key !== 'appearanceMode' &&
                        (!installed.enabled || installed.settings?.appearanceMode === 'legacy');

                      if (field.type === 'boolean') {
                        return (
                          <label
                            key={field.key}
                            className={`md:col-span-2 flex items-start gap-2.5 p-2.5 rounded-lg border border-surface-border bg-surface-primary ${
                              isSubOptionDisabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
                            }`}
                          >
                            <input
                              type="checkbox"
                              data-testid={`plugin-setting-${id}-${field.key}`}
                              disabled={isSubOptionDisabled}
                              checked={Boolean(val)}
                              onChange={(e) =>
                                updatePluginSetting(id, field.key, e.target.checked)
                              }
                              className="mt-0.5 rounded text-brand-primary cursor-pointer disabled:cursor-not-allowed"
                            />
                            <div className="min-w-0">
                              <span className="text-xs font-medium text-surface-text block">
                                {field.label}
                              </span>
                              {field.description && (
                                <span className="text-[11px] text-surface-text-muted block">
                                  {field.description}
                                </span>
                              )}
                            </div>
                          </label>
                        );
                      }

                      if (field.type === 'select') {
                        return (
                          <div key={field.key} className="space-y-1">
                            <label className="text-xs font-medium text-surface-text block">
                              {field.label}
                            </label>
                            <select
                              data-testid={`plugin-setting-${id}-${field.key}`}
                              value={String(val ?? '')}
                              onChange={(e) =>
                                updatePluginSetting(id, field.key, e.target.value)
                              }
                              className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                            >
                              {(field.options || []).map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            {field.description && (
                              <span className="text-[10.5px] text-surface-text-muted block">
                                {field.description}
                              </span>
                            )}
                          </div>
                        );
                      }

                      return (
                        <div key={field.key} className="space-y-1">
                          <label className="text-xs font-medium text-surface-text block">
                            {field.label}
                          </label>
                          <input
                            type="text"
                            value={String(val ?? '')}
                            onChange={(e) =>
                              updatePluginSetting(id, field.key, e.target.value)
                            }
                            className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text font-mono focus:border-brand-primary focus:outline-none"
                          />
                          {field.description && (
                            <span className="text-[10.5px] text-surface-text-muted block">
                              {field.description}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
