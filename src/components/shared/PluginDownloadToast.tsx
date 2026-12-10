import React from 'react';
import { AlertTriangle, CheckCircle2, Download, Loader2, Puzzle, X } from 'lucide-react';
import { usePluginStore } from '../../store/pluginStore';

/**
 * Global floating push-notification bar displaying live plugin download and update progress.
 */
export const PluginDownloadToast: React.FC = () => {
  const downloadNotifications = usePluginStore((s) => s.downloadNotifications);
  const dismissDownloadNotification = usePluginStore((s) => s.dismissDownloadNotification);
  const setPluginManagerOpen = usePluginStore((s) => s.setPluginManagerOpen);

  const items = Object.values(downloadNotifications);
  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      data-testid="plugin-download-push-bar"
      className="fixed bottom-9 right-4 z-[130] w-80 max-w-[calc(100vw-2rem)] space-y-2 no-print"
    >
      {items.map((item) => {
        const isDone = item.state === 'done';
        const isError = item.state === 'error';
        return (
          <div
            key={item.id}
            data-testid={`plugin-push-item-${item.id}`}
            className={`rounded-xl border shadow-2xl p-3 text-xs backdrop-blur-md transition-all animate-in slide-in-from-bottom-3 fade-in duration-200 ${
              isError
                ? 'bg-rose-50/95 dark:bg-rose-950/95 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
                : isDone
                ? 'bg-emerald-50/95 dark:bg-emerald-950/95 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                : 'bg-dialog-bg/95 border-dialog-border text-dialog-text'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`p-1.5 rounded-lg shrink-0 ${
                    isError
                      ? 'bg-rose-500/15 text-rose-600'
                      : isDone
                      ? 'bg-emerald-500/15 text-emerald-600'
                      : 'bg-brand-primary/15 text-brand-primary'
                  }`}
                >
                  {isError ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold truncate flex items-center gap-1.5">
                    <span>{item.name}</span>
                    {item.version && (
                      <span className="font-mono text-[10px] opacity-75">v{item.version}</span>
                    )}
                  </div>
                  <div className="text-[11px] opacity-80 truncate">
                    {isError ? item.error || 'Download failed' : item.statusText}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!isError && !isDone && (
                  <span className="font-mono text-[10.5px] font-semibold text-brand-primary">
                    {item.progress}%
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => dismissDownloadNotification(item.id)}
                  className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                  title="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Animated Progress Bar */}
            {!isError && (
              <div className="mt-2 h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  data-testid={`plugin-push-progress-${item.id}`}
                  className={`h-full transition-all duration-300 ${
                    isDone ? 'bg-emerald-500' : 'bg-brand-primary'
                  }`}
                  style={{ width: `${Math.max(4, Math.min(100, item.progress))}%` }}
                />
              </div>
            )}

            {isDone && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    dismissDownloadNotification(item.id);
                    setPluginManagerOpen(true);
                  }}
                  className="text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Puzzle className="w-3 h-3" />
                  <span>Open Plugin Store</span>
                </button>
              </div>
            )}

            {item.state === 'downloading' && (
              <div className="mt-1.5 flex items-center justify-between text-[10px] opacity-65">
                <span className="inline-flex items-center gap-1">
                  <Download className="w-2.5 h-2.5" />
                  <span>{item.isUpdate ? 'Updating plugin bundle...' : 'Installing plugin bundle...'}</span>
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
