import React from 'react';
import { usePluginStore } from '../../store/pluginStore';
import { MinimalistThemePluginRuntime } from '../../lib/pluginLoader';
import { useDocumentStore } from '../../store/documentStore';

interface MinimalistThemeIconProps {
  iconId: string;
  fallback: React.ReactNode;
  active?: boolean;
  className?: string;
}

/**
 * Renders the bespoke minimalist vector icon from `minimalist-theme` when active,
 * or falls back cleanly to the original Signet Word icon in Legacy mode.
 */
export const MinimalistThemeIcon: React.FC<MinimalistThemeIconProps> = ({
  iconId,
  fallback,
  active = false,
  className = 'shrink-0',
}) => {
  const appTheme = useDocumentStore((s) => s.appTheme);
  const pluginRecord = usePluginStore((s) => s.installedPlugins['minimalist-theme']);
  const runtime = usePluginStore(
    (s) => s.loadedRuntimes['minimalist-theme'] as MinimalistThemePluginRuntime | undefined
  );

  const isMinimalistActive = Boolean(
    pluginRecord?.enabled &&
      runtime?.getMinimalistIconSpec &&
      pluginRecord.settings?.appearanceMode !== 'legacy'
  );

  if (!isMinimalistActive) {
    return <>{fallback}</>;
  }

  const sysPrefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark =
    (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) ||
    appTheme === 'dark' ||
    appTheme === 'colorful-dark' ||
    (appTheme === 'system' && sysPrefersDark);

  const colorful = pluginRecord?.settings?.colorfulIcons !== false;
  const spec = runtime?.getMinimalistIconSpec?.(iconId, { isDark, colorful, active });
  if (!spec || !Array.isArray(spec.shapes)) {
    return <>{fallback}</>;
  }

  return (
    <svg
      width={spec.size}
      height={spec.size}
      viewBox={spec.viewBox}
      fill="none"
      data-minimalist-icon={iconId}
      className={className}
    >
      {spec.shapes.map((shape, idx) => {
        const { tag, ...attrs } = shape;
        return React.createElement(tag, { key: `${iconId}-${idx}`, ...attrs });
      })}
    </svg>
  );
};
