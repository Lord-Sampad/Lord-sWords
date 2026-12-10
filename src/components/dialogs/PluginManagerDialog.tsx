import React from 'react';
import { Store, X } from 'lucide-react';
import { usePluginStore } from '../../store/pluginStore';
import { useDocumentStore } from '../../store/documentStore';
import { PluginsSection } from '../backstage/sections/PluginsSection';

/**
 * Floating Store Dialog for viewing, downloading, enabling, and updating plugins.
 * Settings for installed plugins open cleanly inside the Options page sections.
 */
export const PluginManagerDialog: React.FC = () => {
  const isPluginManagerOpen = usePluginStore((s) => s.isPluginManagerOpen);
  const setPluginManagerOpen = usePluginStore((s) => s.setPluginManagerOpen);

  if (!isPluginManagerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="plugin-manager-dialog"
      className="fixed inset-0 z-[105] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setPluginManagerOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[84vh] animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-brand-primary" />
            <h2 className="font-semibold text-xs tracking-wide">Plugin Manager</h2>
          </div>

          <button
            type="button"
            data-testid="plugin-manager-close-btn"
            onClick={() => setPluginManagerOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            title="Close Plugin Manager"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          <PluginsSection
            inDialog
            onActivatePluginTab={(tabId) => {
              useDocumentStore.getState().setActiveTab(tabId as any);
              setPluginManagerOpen(false);
            }}
            onOpenPluginOptions={(pluginId) => {
              setPluginManagerOpen(false);
              useDocumentStore.getState().openOptionsToTab(`plugin_${pluginId}`);
            }}
            onShowToast={(msg) => {
              useDocumentStore.getState().showMessageBox({
                title: 'Plugin Store',
                message: msg,
                type: 'info',
              });
            }}
          />
        </div>
      </div>
    </div>
  );
};
