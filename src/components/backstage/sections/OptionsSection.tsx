import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Key,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Eye,
  EyeOff,
  ExternalLink,
  Cpu,
  Server,
  Zap,
  Lock,
  RotateCcw,
  Check,
  Palette,
  SlidersHorizontal,
  SpellCheck2,
  Save,
  User,
  Globe,
  GripVertical,
  ArrowUp,
  ArrowDown,
  LayoutList,
  Keyboard,
  Puzzle,
  Braces,
  Download,
  Trash2,
} from 'lucide-react';
import {
  PROOFING_LANGUAGES,
  getProofingLanguageDef,
  isDictionaryPluginDownloaded,
  isProofingLanguageUnlocked,
} from '../../../lib/proofingDictionaries';
import {
  OfficeAppTheme,
  AppAccentPreset,
  RibbonDensity,
  AutoSaveIntervalSeconds,
  MainRibbonTabId,
  ACCENT_PRESETS,
  DEFAULT_RIBBON_TABS,
  DEFAULT_MINI_TOOLBAR_GROUPS,
  AUTOSAVE_INTERVAL_OPTIONS,
  formatAutoSaveInterval,
  resolveAccentHex,
  useDocumentStore,
} from '../../../store/documentStore';
import { useCopilotStore, CopilotProvider, CopilotSettings } from '../../../store/copilotStore';
import { testAiConnection } from '../../../services/aiService';
import { AutoCorrectSettingsPanel } from './AutoCorrectSettingsPanel';
import { KeyboardShortcutsPanel } from './KeyboardShortcutsPanel';
import { PluginSettingsPanel } from './PluginSettingsPanel';
import { usePluginStore } from '../../../store/pluginStore';
import { CustomColorsSection } from '../../shared/CustomColorsSection';
import { getSuiteSettingsPath } from '../../../lib/suiteSettings';
import { hydrateAndTallySuiteSettings } from '../../../lib/suiteSyncBridge';

const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Recommended - Fast & Capable)' },
  { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite (Lightweight & Economical)' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro (Advanced Reasoning & Long Context)' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
];

const OPENAI_MODELS = [
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini (Fast & Cost Efficient)' },
  { id: 'gpt-4o', name: 'GPT-4o (Omni Flagship)' },
  { id: 'o3-mini', name: 'o3-mini (Reasoning & Analysis)' },
];

interface OptionsSectionProps {
  onApplyTheme: (theme: OfficeAppTheme) => void;
  onCloseBackstage: () => void;
  onShowToast: (msg: string) => void;
}

export const OptionsSection: React.FC<OptionsSectionProps> = ({
  onApplyTheme,
  onCloseBackstage,
  onShowToast,
}) => {
  const {
    userName,
    setUserName,
    appTheme,
    accentColor,
    customAccentColor,
    accentBrightness,
    setAccentColor,
    setAccentBrightness,
    ribbonDensity,
    setRibbonDensity,
    ribbonTabOrder,
    hiddenRibbonTabs,
    setRibbonTabOrder,
    toggleRibbonTabVisibility,
    resetRibbonCustomization,
    miniToolbarEnabledGroups,
    toggleMiniToolbarGroup,
    resetMiniToolbarGroups,
    showFormattingMarks,
    toggleFormattingMarks,
    isSpellCheckEnabled,
    toggleSpellCheck,
    proofingLanguage,
    setProofingLanguage,
    isAutoSaveEnabled,
    autoSaveIntervalSeconds,
    setAutoSaveEnabled,
    setAutoSaveIntervalSeconds,
    toggleAutoSave,
    optionsActiveTab,
    setOptionsActiveTab,
  } = useDocumentStore();

  const { settings, setSettings, resetSettings } = useCopilotStore();
  const setPluginManagerOpen = usePluginStore((s) => s.setPluginManagerOpen);
  const isCurlyInstalled = usePluginStore((s) => Boolean(s.installedPlugins['curly-templates']));
  const isMinimalistThemeActive = usePluginStore((s) => s.isPluginActive('minimalist-theme'));
  const minimalistAppearanceSetting = usePluginStore(
    (s) => s.installedPlugins['minimalist-theme']?.settings?.appearanceMode
  );
  const setIconAndAppThemeMode = usePluginStore((s) => s.setIconAndAppThemeMode);
  const installedPlugins = usePluginStore((s) => s.installedPlugins);
  const downloadingPlugins = usePluginStore((s) => s.downloadingPlugins);
  const installPlugin = usePluginStore((s) => s.installPlugin);
  const uninstallPlugin = usePluginStore((s) => s.uninstallPlugin);
  const togglePluginEnabled = usePluginStore((s) => s.togglePluginEnabled);
  const activeLangDef = getProofingLanguageDef(proofingLanguage);
  const iconAndAppThemeMode: 'minimalism' | 'legacy' =
    isMinimalistThemeActive && minimalistAppearanceSetting !== 'legacy' ? 'minimalism' : 'legacy';

  const [optUserName, setOptUserName] = useState(userName || 'User');
  const [suiteConfigPath, setSuiteConfigPath] = useState('');
  const [optTheme, setOptTheme] = useState<OfficeAppTheme>(appTheme);
  const [optDefaultFormat, setOptDefaultFormat] = useState('docx');
  const [draggedTabId, setDraggedTabId] = useState<MainRibbonTabId | null>(null);
  const [dragOverTabId, setDragOverTabId] = useState<MainRibbonTabId | null>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const pointerDragRef = useRef<{
    tabId: MainRibbonTabId;
    startX: number;
    startY: number;
    active: boolean;
    overTabId: MainRibbonTabId | null;
  } | null>(null);

  useEffect(() => {
    const resolveTargetTab = (clientY: number): MainRibbonTabId | null => {
      const container = tabListRef.current;
      if (!container) return null;
      const rows = Array.from(container.querySelectorAll<HTMLElement>('[data-ribbon-tab-id]'));
      if (rows.length === 0) return null;
      for (const row of rows) {
        const rect = row.getBoundingClientRect();
        if (clientY >= rect.top && clientY <= rect.bottom) {
          return (row.getAttribute('data-ribbon-tab-id') as MainRibbonTabId) || null;
        }
      }
      const firstRect = rows[0].getBoundingClientRect();
      if (clientY < firstRect.top) {
        return (rows[0].getAttribute('data-ribbon-tab-id') as MainRibbonTabId) || null;
      }
      const lastRow = rows[rows.length - 1];
      return (lastRow.getAttribute('data-ribbon-tab-id') as MainRibbonTabId) || null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const drag = pointerDragRef.current;
      if (!drag) return;
      if (!drag.active) {
        if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 4) return;
        drag.active = true;
        setDraggedTabId(drag.tabId);
        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
      }
      const targetId = resolveTargetTab(e.clientY);
      if (targetId && targetId !== drag.overTabId) {
        drag.overTabId = targetId;
        setDragOverTabId(targetId);
      }
    };

    const finishDrag = (commit: boolean) => {
      const drag = pointerDragRef.current;
      if (!drag) return;
      const wasActive = drag.active;
      const sourceId = drag.tabId;
      const targetId = drag.overTabId;
      pointerDragRef.current = null;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      setDraggedTabId(null);
      setDragOverTabId(null);

      if (commit && wasActive && targetId && sourceId !== targetId) {
        const currentOrder = useDocumentStore.getState().ribbonTabOrder;
        const fromIndex = currentOrder.indexOf(sourceId);
        const toIndex = currentOrder.indexOf(targetId);
        if (fromIndex !== -1 && toIndex !== -1) {
          const next = [...currentOrder];
          const [moved] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, moved);
          setRibbonTabOrder(next);
        }
      }
    };

    const handlePointerUp = () => finishDrag(true);
    const handlePointerCancel = () => finishDrag(false);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [setRibbonTabOrder]);

  // AI BYOK Settings State
  const [localAiSettings, setLocalAiSettings] = useState<CopilotSettings>(settings);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingAi, setIsTestingAi] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setOptUserName(userName || 'User');
  }, [userName]);

  useEffect(() => {
    void getSuiteSettingsPath().then(setSuiteConfigPath);
  }, []);

  useEffect(() => {
    setOptTheme(appTheme);
  }, [appTheme]);

  useEffect(() => {
    setLocalAiSettings(settings);
  }, [settings]);

  // Normalize tab identifiers into consolidated sections
  const activeSection =
    optionsActiveTab === 'proofing' || optionsActiveTab === 'language' || optionsActiveTab === 'autocorrect'
      ? 'autocorrect'
      : optionsActiveTab === 'save'
      ? 'save'
      : optionsActiveTab === 'copilot'
      ? 'copilot'
      : optionsActiveTab === 'ribbon' || optionsActiveTab === 'customize_ribbon'
      ? 'customize_ribbon'
      : optionsActiveTab === 'shortcuts' || optionsActiveTab === 'customize_shortcuts'
      ? 'customize_shortcuts'
      : optionsActiveTab === 'curly_templates' || optionsActiveTab === 'plugin_curly-templates'
      ? 'curly_templates'
      : optionsActiveTab === 'plugins' || optionsActiveTab.startsWith('plugin_')
      ? 'plugins'
      : 'general';

  const handleThemeChange = (newTheme: OfficeAppTheme) => {
    setOptTheme(newTheme);
    onApplyTheme(newTheme);
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        window.location.reload();
      }, 80);
    }
  };

  const handleProviderSelect = (provider: CopilotProvider) => {
    let defaultModel = 'gemini-2.5-flash';
    if (provider === 'openai') defaultModel = 'gpt-4o-mini';
    if (provider === 'custom') defaultModel = 'llama3.2';

    setLocalAiSettings((prev) => ({
      ...prev,
      provider,
      model: defaultModel,
    }));
    setAiTestResult(null);
  };

  const handleTestConnection = async () => {
    if (localAiSettings.provider !== 'custom' && !localAiSettings.apiKey?.trim()) {
      setAiTestResult({
        success: false,
        message: `Please enter your ${localAiSettings.provider === 'gemini' ? 'Google Gemini' : 'OpenAI'} API key above first.`,
      });
      return;
    }

    setIsTestingAi(true);
    setAiTestResult(null);

    const safetyTimer = setTimeout(() => {
      setIsTestingAi(false);
    }, 8000);

    try {
      const res = await testAiConnection(localAiSettings);
      setAiTestResult(res);
    } catch (err: any) {
      setAiTestResult({
        success: false,
        message: err?.message || 'Connection test failed',
      });
    } finally {
      clearTimeout(safetyTimer);
      setIsTestingAi(false);
    }
  };

  const handleSaveAi = () => {
    setSettings(localAiSettings);
    onShowToast('Copilot AI configuration saved successfully! Copilot is now unlocked.');
  };

  const handleResetAi = () => {
    resetSettings();
    setLocalAiSettings({
      provider: 'gemini',
      apiKey: '',
      model: 'gemini-2.5-flash',
      customEndpoint: 'http://localhost:11434/v1',
      temperature: 0.7,
    });
    setAiTestResult(null);
    onShowToast('AI settings reset to defaults.');
  };

  const isAiConfigured =
    localAiSettings.provider === 'custom'
      ? Boolean(localAiSettings.customEndpoint?.trim())
      : Boolean(localAiSettings.apiKey?.trim());

  const OPTIONS_SECTIONS = [
    {
      id: 'general',
      label: 'General & Appearance',
      subtitle: 'Profile, theme, accent & layout',
      icon: Palette,
    },
    {
      id: 'customize_ribbon',
      label: 'Customize Ribbon',
      subtitle: 'Ribbon tabs & floating bar',
      icon: LayoutList,
    },
    {
      id: 'customize_shortcuts',
      label: 'Customize Keyboard Shortcuts',
      subtitle: 'Rebind commands & view conflicts',
      icon: Keyboard,
    },
    {
      id: 'autocorrect',
      label: 'Proofing & AutoCorrect',
      subtitle: 'Spellcheck, language & expansions',
      icon: SpellCheck2,
    },
    {
      id: 'save',
      label: 'Save & AutoRecover',
      subtitle: 'Formats & live backup interval',
      icon: Save,
    },
    {
      id: 'copilot',
      label: 'Copilot & AI',
      subtitle: 'API keys, models & tuning',
      icon: Sparkles,
    },
    {
      id: 'plugins',
      label: 'Plugin Settings',
      subtitle: 'Theme & installed plugin options',
      icon: Puzzle,
    },
    ...(isCurlyInstalled
      ? [
          {
            id: 'curly_templates',
            label: 'Curly Templates',
            subtitle: 'Tags, filename & batch export',
            icon: Braces,
          },
        ]
      : []),
  ];

  return (
    <div className="max-w-5xl space-y-5">
      <div className="border-b border-surface-border pb-3">
        <h1 className="text-2xl font-bold text-surface-text">Signet Word Options</h1>
        <p className="text-xs text-surface-text-muted mt-0.5">
          Appearance, ribbon, keyboard shortcuts, proofing, AutoSave, and AI preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Options Navigation Rail (Left) */}
        <div className="md:col-span-3 space-y-1 bg-backstage-card-bg p-2 rounded-lg border border-backstage-border">
          {OPTIONS_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const isSelected = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => setOptionsActiveTab(sec.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md transition cursor-pointer flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-brand-primary text-white shadow-2xs'
                    : 'text-surface-text hover:bg-surface-hover'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? 'text-white' : 'text-brand-primary'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className={`text-xs truncate ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                      {sec.label}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        isSelected ? 'text-white/80' : 'text-surface-text-muted'
                      }`}
                    >
                      {sec.subtitle}
                    </div>
                  </div>
                </div>
                {sec.id === 'copilot' && (
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isAiConfigured ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                    title={isAiConfigured ? 'AI Configured & Ready' : 'AI Setup Required'}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Options Setting Body (Right) */}
        <div className="md:col-span-9 bg-backstage-card-bg border border-backstage-border rounded-lg p-6 space-y-6">
          {/* 1. GENERAL & APPEARANCE */}
          {activeSection === 'general' && (
            <div className="space-y-6">
              {/* Identity & Theme */}
              <section className="space-y-4">
                <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2 flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-primary" />
                  <span>Personalization & Theme</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-surface-text mb-1">User Name</label>
                    <input
                      type="text"
                      data-testid="options-username-input"
                      value={optUserName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOptUserName(val);
                        if (val.trim()) {
                          setUserName(val);
                        }
                      }}
                      onBlur={() => setUserName(optUserName)}
                      className="w-full bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                    />
                    <span className="text-[10px] text-surface-text-muted block mt-1">
                      Synced across Signet Suite apps &amp; used for comments and tracked revisions.
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-surface-text mb-1">Theme</label>
                    <select
                      data-testid="options-app-theme-select"
                      value={optTheme}
                      onChange={(e) => handleThemeChange(e.target.value as OfficeAppTheme)}
                      className="w-full bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                    >
                      <option value="colorful">Colorful Light (Signet Blue)</option>
                      <option value="colorful-dark">Colorful Dark (Deep Blue)</option>
                      <option value="dark">Dark (Charcoal)</option>
                      <option value="light">White / Light</option>
                      <option value="system">Use System Setting</option>
                    </select>
                    <span className="text-[10px] text-surface-text-muted block mt-1">
                      Controls workspace chrome and default document canvas contrast.
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-surface-text mb-1">
                      Icon &amp; App Theme
                    </label>
                    <select
                      data-testid="options-icon-app-theme-select"
                      value={iconAndAppThemeMode}
                      onChange={async (e) => {
                        const nextMode = e.target.value === 'minimalism' ? 'minimalism' : 'legacy';
                        if (nextMode === 'legacy') {
                          onShowToast('Reverting to Legacy original app theme and reloading...');
                          await setIconAndAppThemeMode('legacy');
                          return;
                        }
                        const ok = await setIconAndAppThemeMode('minimalism');
                        if (ok) {
                          onShowToast('Minimalism app design & colorful icon pack enabled.');
                        } else {
                          onShowToast('Install "Minimalistic App & Icons" from the Plugin Store to enable Minimalism.');
                          onCloseBackstage();
                          setPluginManagerOpen(true);
                        }
                      }}
                      className="w-full bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                    >
                      <option value="minimalism">Minimalism (Minimalist UI &amp; Colorful Icons)</option>
                      <option value="legacy">Legacy (Disable Pack, Revert Original &amp; Reload)</option>
                    </select>
                    <span className="text-[10px] text-surface-text-muted block mt-1">
                      Choose &ldquo;Minimalism&rdquo; for the uncluttered less-text look and colorful minimal icons, or &ldquo;Legacy&rdquo; to disable the pack, revert to original Signet Word, and reload.
                    </span>
                  </div>
                </div>

                {/* Shared Signet Suite Sync Status */}
                <div
                  data-testid="suite-sync-status-card"
                  className="p-3 rounded-lg border border-emerald-500/25 bg-emerald-500/5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="font-semibold text-surface-text flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Signet Suite Cross-App Settings Tally Active</span>
                    </div>
                    <p className="text-[10.5px] text-surface-text-muted font-mono truncate" title={suiteConfigPath}>
                      {suiteConfigPath || 'SignetSuite/suite-settings.json'}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="suite-sync-now-btn"
                    onClick={async () => {
                      await hydrateAndTallySuiteSettings();
                      onShowToast('Tallied username, theme, appearance & AI config with Signet Suite.');
                    }}
                    className="px-2.5 py-1 rounded border border-emerald-500/35 bg-surface-primary hover:bg-surface-hover text-[11px] font-medium text-emerald-700 dark:text-emerald-300 cursor-pointer transition"
                  >
                    Tally Now
                  </button>
                </div>
              </section>

              {/* App Accent Color */}
              <section className="pt-4 border-t border-surface-border space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-surface-text flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-brand-primary" />
                    <span>App Accent Color</span>
                  </label>
                  <span className="text-[10.5px] font-mono text-surface-text-muted uppercase">
                    {resolveAccentHex(accentColor, customAccentColor, accentBrightness)}
                    {accentBrightness !== 100 ? ` · ${accentBrightness}%` : ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_PRESETS.map((preset) => {
                    const isSelected = accentColor === preset.id;
                    const swatchHex = resolveAccentHex(preset.id, customAccentColor, accentBrightness);

                    if (preset.id === 'custom') {
                      return (
                        <label
                          key={preset.id}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition ${
                            isSelected
                              ? 'border-brand-primary bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary'
                              : 'border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text'
                          }`}
                          title="Pick custom accent color"
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/15 dark:border-white/25 shrink-0 flex items-center justify-center shadow-2xs"
                            style={{
                              background: isSelected
                                ? swatchHex
                                : 'conic-gradient(#EF4444, #F59E0B, #10B981, #3B82F6, #8B5CF6, #EC4899, #EF4444)',
                            }}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                          </span>
                          <span>Custom</span>
                          <input
                            type="color"
                            value={customAccentColor}
                            onChange={(e) => setAccentColor('custom', e.target.value)}
                            className="sr-only"
                          />
                        </label>
                      );
                    }

                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setAccentColor(preset.id as AppAccentPreset);
                          onShowToast(`Accent color changed to ${preset.label}.`);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition ${
                          isSelected
                            ? 'border-brand-primary bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary'
                            : 'border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text'
                        }`}
                        title={`${preset.label} (${swatchHex})`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 dark:border-white/20 shrink-0 flex items-center justify-center shadow-2xs"
                          style={{ backgroundColor: swatchHex }}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                        </span>
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Color Brightness Control */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 bg-surface-secondary/70 border border-surface-border rounded-lg px-3 py-2.5">
                  <div className="flex items-center justify-between sm:min-w-[140px]">
                    <span className="text-xs font-medium text-surface-text">Color Brightness</span>
                    <span className="text-[11px] font-mono text-brand-primary font-semibold sm:hidden">
                      {accentBrightness}%
                    </span>
                  </div>
                  <div className="flex-1 flex items-center gap-3">
                    <span className="text-[10px] text-surface-text-muted shrink-0">50%</span>
                    <input
                      type="range"
                      min={50}
                      max={150}
                      step={5}
                      value={accentBrightness}
                      onChange={(e) => setAccentBrightness(Number(e.target.value))}
                      className="flex-1 accent-brand-primary cursor-pointer"
                      aria-label="Color Brightness"
                    />
                    <span className="text-[10px] text-surface-text-muted shrink-0">150%</span>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono text-brand-primary font-semibold w-10 text-right">
                      {accentBrightness}%
                    </span>
                    {accentBrightness !== 100 && (
                      <button
                        type="button"
                        onClick={() => setAccentBrightness(100)}
                        className="text-[10.5px] px-2 py-0.5 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text-muted hover:text-surface-text cursor-pointer transition"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
                <span className="text-[10.5px] text-surface-text-muted block">
                  Updates the <code className="font-mono text-brand-primary">--accent</code> color across toolbars, buttons, active tabs, and highlights.
                </span>

                <CustomColorsSection
                  currentColor={customAccentColor}
                  onSelectColor={(hex) => {
                    setAccentColor('custom', hex);
                    onShowToast(`Accent color changed to ${hex}.`);
                  }}
                  editorTitle="Custom Accent Color"
                  swatchClassName="w-5 h-5"
                  roundSwatches
                />
              </section>

              {/* Interface Density / Ribbon Size */}
              <section className="pt-4 border-t border-surface-border space-y-2.5">
                <label className="text-xs font-semibold text-surface-text flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-brand-primary" />
                  <span>Ribbon Size (Interface Density)</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'compact', label: 'Compact', desc: '24px rows · Max document space' },
                      { id: 'normal', label: 'Normal', desc: 'Default Office balance' },
                      { id: 'comfortable', label: 'Comfortable', desc: '40px rows · Larger icons' },
                    ] as { id: RibbonDensity; label: string; desc: string }[]
                  ).map((opt) => {
                    const active = ribbonDensity === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setRibbonDensity(opt.id);
                          onShowToast(`Ribbon size set to ${opt.label}.`);
                        }}
                        className={`p-2.5 rounded-lg border text-left transition cursor-pointer ${
                          active
                            ? 'border-brand-primary bg-brand-primary/10 ring-1 ring-brand-primary'
                            : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-semibold ${active ? 'text-brand-primary' : 'text-surface-text'}`}>
                            {opt.label}
                          </span>
                          {active && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                        </div>
                        <span className="text-[10.5px] text-surface-text-muted block mt-0.5">{opt.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Display Marks & Editing Behavior */}
              <section className="pt-4 border-t border-surface-border space-y-3">
                <h4 className="font-semibold text-xs text-surface-text">Display Marks & Editing Behavior</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-surface-text">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showFormattingMarks}
                      onChange={toggleFormattingMarks}
                      className="rounded text-brand-primary cursor-pointer"
                    />
                    <span>Show paragraph marks (¶)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-brand-primary cursor-pointer" />
                    <span>Typing replaces selected text</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-brand-primary cursor-pointer" />
                    <span>Show spaces between words (·)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-brand-primary cursor-pointer" />
                    <span>Auto-select entire word when dragging</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-brand-primary cursor-pointer" />
                    <span>Show hidden text formatting</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-brand-primary cursor-pointer" />
                    <span>Allow text drag-and-drop</span>
                  </label>
                </div>
              </section>
            </div>
          )}

          {/* 2. CUSTOMIZE RIBBON */}
          {activeSection === 'customize_ribbon' && (
            <div className="space-y-5">
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-2">
                  <div className="flex items-center gap-2">
                    <LayoutList className="w-4 h-4 text-brand-primary" />
                    <h3 className="font-bold text-sm text-surface-text">Customize Ribbon Tabs</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetRibbonCustomization();
                      onShowToast('Ribbon tab order and visibility reset to defaults.');
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-xs text-surface-text transition cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset to Default</span>
                  </button>
                </div>

                <p className="text-xs text-surface-text-muted">
                  Drag ribbon tabs to change their order across the top bar, or uncheck tabs to hide them. The File button and active contextual tabs stay automatic.
                </p>

                {/* Live Tab Strip Preview */}
                <div className="p-2.5 rounded-lg border border-surface-border bg-surface-secondary/70 space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted block">
                    Live Ribbon Bar Preview
                  </span>
                  <div className="flex flex-wrap items-center gap-1 text-[11px]">
                    <span className="px-2.5 py-1 rounded-t bg-brand-primary text-brand-primary-text font-semibold">
                      File
                    </span>
                    {ribbonTabOrder
                      .filter((id) => !hiddenRibbonTabs.includes(id))
                      .map((id) => {
                        const label = DEFAULT_RIBBON_TABS.find((t) => t.id === id)?.label || id;
                        return (
                          <span
                            key={id}
                            className="px-2.5 py-1 rounded bg-surface-primary border border-surface-border text-surface-text font-medium"
                          >
                            {label}
                          </span>
                        );
                      })}
                  </div>
                </div>

                {/* Reorderable Tab List */}
                <div ref={tabListRef} className="space-y-1.5" role="list" aria-label="Ribbon tabs order">
                  {ribbonTabOrder.map((tabId, index) => {
                    const label = DEFAULT_RIBBON_TABS.find((t) => t.id === tabId)?.label || tabId;
                    const isHidden = hiddenRibbonTabs.includes(tabId);
                    const isDragged = draggedTabId === tabId;
                    const isDragOver = dragOverTabId === tabId && draggedTabId !== tabId;
                    const visibleCount = ribbonTabOrder.length - hiddenRibbonTabs.length;
                    const isLastVisible = !isHidden && visibleCount <= 1;

                    const moveBy = (offset: number) => {
                      const targetIndex = index + offset;
                      if (targetIndex < 0 || targetIndex >= ribbonTabOrder.length) return;
                      const next = [...ribbonTabOrder];
                      const [removed] = next.splice(index, 1);
                      next.splice(targetIndex, 0, removed);
                      setRibbonTabOrder(next);
                    };

                    return (
                      <div
                        key={tabId}
                        role="listitem"
                        data-ribbon-tab-id={tabId}
                        onPointerDown={(e) => {
                          if (e.button !== 0) return;
                          const targetEl = e.target as HTMLElement | null;
                          if (targetEl?.closest('input, button, label, a, select')) return;
                          e.preventDefault();
                          pointerDragRef.current = {
                            tabId,
                            startX: e.clientX,
                            startY: e.clientY,
                            active: false,
                            overTabId: tabId,
                          };
                        }}
                        className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border transition select-none touch-none ${
                          isDragged
                            ? 'opacity-50 border-brand-primary bg-brand-primary/5 cursor-grabbing'
                            : isDragOver
                            ? 'border-brand-primary ring-2 ring-brand-primary/30 bg-brand-primary/5'
                            : isHidden
                            ? 'border-surface-border bg-surface-secondary/50 opacity-70 cursor-grab'
                            : 'border-surface-border bg-surface-primary hover:bg-surface-hover cursor-grab'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            data-drag-handle="true"
                            className="cursor-grab active:cursor-grabbing text-surface-text-muted hover:text-surface-text p-0.5"
                            title="Drag to reorder"
                          >
                            <GripVertical className="w-4 h-4" />
                          </span>
                          <span className="text-[10px] font-mono text-surface-text-muted w-4 text-right shrink-0">
                            {index + 1}
                          </span>
                          <label className="flex items-center gap-2 cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              checked={!isHidden}
                              disabled={isLastVisible}
                              onChange={() => {
                                const ok = toggleRibbonTabVisibility(tabId);
                                if (!ok) {
                                  onShowToast('At least one ribbon tab must remain visible.');
                                }
                              }}
                              className="rounded accent-brand-primary cursor-pointer disabled:cursor-not-allowed"
                              aria-label={`Show ${label} tab`}
                            />
                            <span
                              className={`text-xs font-medium truncate ${
                                isHidden ? 'line-through text-surface-text-muted' : 'text-surface-text'
                              }`}
                            >
                              {label}
                            </span>
                          </label>
                          {isHidden && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-tertiary text-surface-text-muted">
                              Hidden
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveBy(-1)}
                            disabled={index === 0}
                            className="p-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer text-surface-text-muted hover:text-surface-text transition"
                            title={`Move ${label} left`}
                            aria-label={`Move ${label} up`}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBy(1)}
                            disabled={index === ribbonTabOrder.length - 1}
                            className="p-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer text-surface-text-muted hover:text-surface-text transition"
                            title={`Move ${label} right`}
                            aria-label={`Move ${label} down`}
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Floating Quick Access Bar Customization */}
              <section className="pt-4 border-t border-surface-border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-2">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-brand-primary" />
                    <h3 className="font-bold text-sm text-surface-text">Floating Quick Access Bar</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetMiniToolbarGroups();
                      onShowToast('Floating bar groups restored to defaults.');
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-xs text-surface-text transition cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Bar</span>
                  </button>
                </div>

                <p className="text-xs text-surface-text-muted">
                  Choose which button groups appear on the floating mini toolbar when text is selected. You can also toggle them directly using the slider icon on the floating bar.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DEFAULT_MINI_TOOLBAR_GROUPS.map((grp) => {
                    const enabled = miniToolbarEnabledGroups.includes(grp.id);
                    const isLast = enabled && miniToolbarEnabledGroups.length <= 1;
                    return (
                      <label
                        key={grp.id}
                        className={`flex items-start justify-between gap-2.5 p-2.5 rounded-lg border transition select-none ${
                          isLast
                            ? 'opacity-65 cursor-not-allowed border-surface-border bg-surface-primary'
                            : enabled
                            ? 'border-brand-primary/50 bg-brand-primary/5 hover:bg-brand-primary/10 cursor-pointer'
                            : 'border-surface-border bg-surface-secondary/50 hover:bg-surface-hover cursor-pointer'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-surface-text">{grp.label}</div>
                          <div className="text-[10.5px] text-surface-text-muted mt-0.5">{grp.description}</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={enabled}
                          disabled={isLast}
                          onChange={() => {
                            const ok = toggleMiniToolbarGroup(grp.id);
                            if (!ok) {
                              onShowToast('At least one button group must remain enabled.');
                            }
                          }}
                          className="mt-0.5 rounded accent-brand-primary cursor-pointer disabled:cursor-not-allowed shrink-0"
                          aria-label={`Toggle ${grp.label} group`}
                        />
                      </label>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* 2B. CUSTOMIZE KEYBOARD SHORTCUTS */}
          {activeSection === 'customize_shortcuts' && (
            <KeyboardShortcutsPanel onShowToast={onShowToast} />
          )}

          {/* 2C. SEPARATE CURLY TEMPLATES SECTION */}
          {activeSection === 'curly_templates' && (
            <PluginSettingsPanel
              pluginId="curly-templates"
              onShowToast={onShowToast}
              onOpenStoreDialog={() => {
                onCloseBackstage();
                setPluginManagerOpen(true);
              }}
            />
          )}

          {/* 2D. PLUGIN SETTINGS SECTION (excludes Curly Templates) */}
          {activeSection === 'plugins' && (
            <PluginSettingsPanel
              pluginId={
                optionsActiveTab.startsWith('plugin_')
                  ? optionsActiveTab.slice('plugin_'.length)
                  : undefined
              }
              excludePluginIds={['curly-templates']}
              onShowToast={onShowToast}
              onOpenStoreDialog={() => {
                onCloseBackstage();
                setPluginManagerOpen(true);
              }}
            />
          )}

          {/* 3. PROOFING & AUTOCORRECT */}
          {activeSection === 'autocorrect' && (
            <div className="space-y-6">
              {/* Spelling & Authoring Language */}
              <section className="space-y-3">
                <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2 flex items-center gap-2">
                  <SpellCheck2 className="w-4 h-4 text-brand-primary" />
                  <span>Spelling & Authoring Language</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div className="space-y-2.5">
                    <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSpellCheckEnabled}
                        onChange={toggleSpellCheck}
                        className="rounded text-brand-primary cursor-pointer"
                      />
                      <span className="font-medium">Check spelling as you type</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                      <input type="checkbox" defaultChecked className="rounded text-brand-primary cursor-pointer" />
                      <span>Ignore words in UPPERCASE</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                      <input type="checkbox" defaultChecked className="rounded text-brand-primary cursor-pointer" />
                      <span>Ignore words that contain numbers</span>
                    </label>
                  </div>

                    <div className="p-3 bg-surface-primary border border-surface-border rounded-lg text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-semibold text-surface-text">
                          <Globe className="w-3.5 h-3.5 text-brand-primary" />
                          <span>{activeLangDef.name}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-medium">
                          Active
                        </span>
                      </div>
                      <span className="text-surface-text-muted block text-[11px]">
                        Source: {activeLangDef.sourceName} ({activeLangDef.license}) · Undownloaded dictionary plugins remain locked until installed.
                      </span>
                    </div>
                  </div>

                  <div
                    data-testid="options-proofing-languages-list"
                    className="border border-surface-border rounded-lg overflow-hidden divide-y divide-surface-border bg-surface-primary text-xs"
                  >
                      {PROOFING_LANGUAGES.map((lang) => {
                        const unlocked = isProofingLanguageUnlocked(lang.id, installedPlugins);
                        const downloaded = isDictionaryPluginDownloaded(lang.id, installedPlugins);
                        const isPluginDisabled =
                          downloaded && !installedPlugins[lang.pluginId]?.enabled;
                        const isSelected = proofingLanguage === lang.id;
                        const dl = downloadingPlugins[lang.pluginId];

                        return (
                          <div
                            key={lang.id}
                            data-testid={`options-lang-row-${lang.id}`}
                            data-locked={unlocked ? 'false' : 'true'}
                            className={`p-2.5 flex flex-wrap items-center justify-between gap-2 transition ${
                              isSelected
                                ? 'bg-brand-primary/8'
                                : !unlocked
                                ? 'bg-surface-secondary/45'
                                : 'hover:bg-surface-hover/50'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                {unlocked ? (
                                  <CheckCircle2
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isSelected ? 'text-brand-primary' : 'text-emerald-600 dark:text-emerald-400'
                                    }`}
                                  />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                                )}
                                <span className="font-semibold text-surface-text truncate">
                                  {lang.name}
                                </span>
                                <span className="text-[11px] text-surface-text-muted">
                                  ({lang.nativeName})
                                </span>
                                {!unlocked && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-medium">
                                    Locked
                                  </span>
                                )}
                                {lang.builtIn && !downloaded && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-medium">
                                    Built-in
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-surface-text-muted pl-5 mt-0.5">
                                {lang.sourceName} · {lang.license} · {lang.sizeLabel} · Plugin: <code>{lang.pluginId}</code>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {dl ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-brand-primary/15 text-brand-primary text-[11px] font-medium">
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  <span>{Math.round(dl.progress)}%</span>
                                </span>
                              ) : (
                                <>
                                  {!downloaded && (
                                    <button
                                      type="button"
                                      data-testid={`options-lang-download-${lang.id}`}
                                      onClick={() => void installPlugin(lang.pluginId)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-brand-primary/40 bg-brand-primary/10 hover:bg-brand-primary hover:text-white text-brand-primary text-[11px] font-medium transition cursor-pointer"
                                      title={`Download open-source ${lang.name} dictionary plugin (${lang.sizeLabel})`}
                                    >
                                      <Download className="w-3 h-3" />
                                      <span>{lang.builtIn ? 'Download SCOWL Pack' : 'Download'}</span>
                                    </button>
                                  )}

                                  {isPluginDisabled && (
                                    <button
                                      type="button"
                                      onClick={() => void togglePluginEnabled(lang.pluginId)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-medium cursor-pointer"
                                    >
                                      Enable Plugin
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    data-testid={`options-lang-select-${lang.id}`}
                                    disabled={!unlocked || isSelected}
                                    onClick={() => {
                                      if (unlocked) setProofingLanguage(lang.id);
                                    }}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition ${
                                      isSelected
                                        ? 'bg-brand-primary text-white cursor-default'
                                        : unlocked
                                        ? 'border border-surface-border bg-surface-secondary hover:bg-surface-hover text-surface-text cursor-pointer'
                                        : 'border border-surface-border bg-surface-secondary/50 text-surface-text-muted opacity-55 cursor-not-allowed'
                                    }`}
                                  >
                                    {!unlocked ? (
                                      <>
                                        <Lock className="w-3 h-3" />
                                        <span>Locked</span>
                                      </>
                                    ) : isSelected ? (
                                      <>
                                        <Check className="w-3 h-3" />
                                        <span>Active</span>
                                      </>
                                    ) : (
                                      <span>Use Language</span>
                                    )}
                                  </button>

                                  {downloaded && (
                                    <button
                                      type="button"
                                      data-testid={`options-lang-remove-${lang.id}`}
                                      onClick={() => void uninstallPlugin(lang.pluginId)}
                                      className="p-1.5 rounded border border-surface-border hover:border-red-400/60 hover:bg-red-500/10 text-surface-text-muted hover:text-red-500 transition cursor-pointer"
                                      title={`Remove ${lang.name} dictionary plugin`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
              </section>

              {/* Custom AutoCorrect & Text Expansion */}
              <section className="pt-4 border-t border-surface-border space-y-3">
                <div>
                  <h3 className="font-bold text-sm text-surface-text">Custom AutoCorrect & Text Expansion</h3>
                  <p className="text-[11px] text-surface-text-muted mt-0.5">
                    Define abbreviations, common typo fixes, symbols, or multi-line signature blocks that automatically expand while typing.
                  </p>
                </div>
                <AutoCorrectSettingsPanel onShowToast={onShowToast} />
              </section>
            </div>
          )}

          {/* 3. SAVE & AUTORECOVER */}
          {activeSection === 'save' && (
            <div className="space-y-5">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2 flex items-center gap-2">
                <Save className="w-4 h-4 text-brand-primary" />
                <span>Save & AutoRecover</span>
              </h3>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-surface-text mb-1">
                    Default file format when saving:
                  </label>
                  <select
                    value={optDefaultFormat}
                    onChange={(e) => setOptDefaultFormat(e.target.value)}
                    className="w-72 bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                  >
                    <option value="docx">Word Document (*.docx)</option>
                    <option value="pdf">PDF Document (*.pdf)</option>
                    <option value="odt">OpenDocument Text (*.odt)</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-surface-border space-y-4">
                  <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAutoSaveEnabled && autoSaveIntervalSeconds > 0}
                      onChange={toggleAutoSave}
                      className="rounded text-brand-primary cursor-pointer"
                    />
                    <span className="font-medium">
                      {isAutoSaveEnabled && autoSaveIntervalSeconds > 0
                        ? `Save AutoRecover information every ${formatAutoSaveInterval(autoSaveIntervalSeconds)}`
                        : 'Save AutoRecover information automatically (Disabled)'}
                    </span>
                  </label>

                  {/* Live AutoSave Interval Slider */}
                  <div className="p-4 rounded-lg bg-surface-primary border border-surface-border space-y-3 max-w-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-surface-text">AutoSave Interval</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                          isAutoSaveEnabled && autoSaveIntervalSeconds > 0
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                            : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                        }`}
                      >
                        {isAutoSaveEnabled && autoSaveIntervalSeconds > 0
                          ? `Every ${formatAutoSaveInterval(autoSaveIntervalSeconds)}`
                          : 'Disabled'}
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={AUTOSAVE_INTERVAL_OPTIONS.length - 1}
                      step={1}
                      value={(() => {
                        if (!isAutoSaveEnabled || autoSaveIntervalSeconds === 0) {
                          return AUTOSAVE_INTERVAL_OPTIONS.length - 1;
                        }
                        const idx = AUTOSAVE_INTERVAL_OPTIONS.findIndex(
                          (o) => o.seconds === autoSaveIntervalSeconds
                        );
                        return idx >= 0 ? idx : 1;
                      })()}
                      onChange={(e) => {
                        const idx = Number(e.target.value);
                        const chosen = AUTOSAVE_INTERVAL_OPTIONS[idx];
                        if (!chosen) return;
                        if (chosen.seconds === 0) {
                          setAutoSaveEnabled(false);
                          onShowToast('AutoSave disabled.');
                        } else {
                          setAutoSaveIntervalSeconds(chosen.seconds as AutoSaveIntervalSeconds);
                          onShowToast(`AutoSave interval set to ${chosen.label}.`);
                        }
                      }}
                      className="w-full accent-brand-primary cursor-pointer"
                    />

                    <div className="grid grid-cols-6 gap-1 text-[10.5px]">
                      {AUTOSAVE_INTERVAL_OPTIONS.map((opt) => {
                        const isActive =
                          opt.seconds === 0
                            ? !isAutoSaveEnabled || autoSaveIntervalSeconds === 0
                            : isAutoSaveEnabled && autoSaveIntervalSeconds === opt.seconds;
                        return (
                          <button
                            key={opt.shortLabel}
                            type="button"
                            onClick={() => {
                              if (opt.seconds === 0) {
                                setAutoSaveEnabled(false);
                                onShowToast('AutoSave disabled.');
                              } else {
                                setAutoSaveIntervalSeconds(opt.seconds);
                                onShowToast(`AutoSave interval set to ${opt.label}.`);
                              }
                            }}
                            className={`text-center py-1 rounded transition cursor-pointer ${
                              isActive
                                ? 'bg-brand-primary/15 text-brand-primary font-semibold'
                                : 'text-surface-text-muted hover:text-surface-text hover:bg-surface-hover'
                            }`}
                          >
                            {opt.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <span className="text-[11px] text-surface-text-muted block">
                    AutoRecover file location: Local Storage (<code className="font-mono">signet_word_current_doc_v1</code>)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 4. COPILOT & AI (BYOK) */}
          {activeSection === 'copilot' && (
            <div className="space-y-5">
              {/* Header with Status Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-border pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-brand-primary/10 text-brand-primary">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-surface-text flex items-center gap-2">
                      Copilot AI Configuration
                    </h3>
                    <p className="text-[11px] text-surface-text-muted mt-0.5">
                      Connect an API key or local endpoint for writing assistance
                    </p>
                  </div>
                </div>

                <div>
                  {isAiConfigured ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Configured & Unlocked</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                      <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Setup Required (Copilot Locked)</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Provider Selection */}
              <div>
                <label className="block text-xs font-semibold text-surface-text mb-2">AI Provider</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => handleProviderSelect('gemini')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition cursor-pointer ${
                      localAiSettings.provider === 'gemini'
                        ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary'
                        : 'border-surface-border bg-input-bg hover:bg-surface-hover text-surface-text'
                    }`}
                  >
                    <Zap className="w-5 h-5 mb-1.5 text-amber-500" />
                    <span className="text-xs font-medium">Google Gemini</span>
                    <span className="text-[10px] text-surface-text-muted font-normal mt-0.5">Cloud API • Free Tier</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleProviderSelect('openai')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition cursor-pointer ${
                      localAiSettings.provider === 'openai'
                        ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary'
                        : 'border-surface-border bg-input-bg hover:bg-surface-hover text-surface-text'
                    }`}
                  >
                    <Cpu className="w-5 h-5 mb-1.5 text-emerald-500" />
                    <span className="text-xs font-medium">OpenAI</span>
                    <span className="text-[10px] text-surface-text-muted font-normal mt-0.5">Cloud API • GPT-4o</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleProviderSelect('custom')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition cursor-pointer ${
                      localAiSettings.provider === 'custom'
                        ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary'
                        : 'border-surface-border bg-input-bg hover:bg-surface-hover text-surface-text'
                    }`}
                  >
                    <Server className="w-5 h-5 mb-1.5 text-indigo-500" />
                    <span className="text-xs font-medium">Local Ollama</span>
                    <span className="text-[10px] text-surface-text-muted font-normal mt-0.5">Localhost / Custom API</span>
                  </button>
                </div>
              </div>

              {/* API Key Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-surface-text flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-brand-primary" />
                    <span>
                      {localAiSettings.provider === 'gemini'
                        ? 'Google Gemini API Key'
                        : localAiSettings.provider === 'openai'
                        ? 'OpenAI API Key'
                        : 'API Key (Optional for Local Ollama)'}
                    </span>
                  </label>

                  {localAiSettings.provider === 'gemini' && (
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-brand-primary hover:underline flex items-center gap-1 font-medium"
                    >
                      <span>Get free key</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={localAiSettings.apiKey}
                    onChange={(e) => {
                      setLocalAiSettings({ ...localAiSettings, apiKey: e.target.value });
                      setAiTestResult(null);
                    }}
                    placeholder={
                      localAiSettings.provider === 'gemini'
                        ? 'AIzaSy...'
                        : localAiSettings.provider === 'openai'
                        ? 'sk-...'
                        : 'Not required for default local Ollama'
                    }
                    className="w-full text-xs px-3 py-2 pr-10 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition text-input-text font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-surface-text-muted hover:text-surface-text transition p-1"
                    title={showApiKey ? 'Hide key' : 'Show key'}
                  >
                    {showApiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[11px] text-surface-text-muted mt-1 leading-normal">
                  {localAiSettings.provider === 'custom'
                    ? 'Stored locally on your device. Local Ollama servers running on localhost typically do not require an API key.'
                    : 'Stored securely in your local device storage. Never shared with third parties.'}
                </p>
              </div>

              {/* Model Selection */}
              <div>
                <label className="block text-xs font-semibold text-surface-text mb-1.5">Model</label>
                {localAiSettings.provider === 'gemini' ? (
                  <select
                    value={localAiSettings.model}
                    onChange={(e) => {
                      setLocalAiSettings({ ...localAiSettings, model: e.target.value });
                      setAiTestResult(null);
                    }}
                    className="w-full text-xs px-3 py-2 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary text-input-text cursor-pointer"
                  >
                    {GEMINI_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                ) : localAiSettings.provider === 'openai' ? (
                  <select
                    value={localAiSettings.model}
                    onChange={(e) => {
                      setLocalAiSettings({ ...localAiSettings, model: e.target.value });
                      setAiTestResult(null);
                    }}
                    className="w-full text-xs px-3 py-2 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary text-input-text cursor-pointer"
                  >
                    {OPENAI_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div>
                    <input
                      type="text"
                      value={localAiSettings.model}
                      onChange={(e) => {
                        setLocalAiSettings({ ...localAiSettings, model: e.target.value });
                        setAiTestResult(null);
                      }}
                      placeholder="llama3.2, mistral, deepseek-r1, etc."
                      className="w-full text-xs px-3 py-2 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary text-input-text font-mono"
                    />
                    <p className="text-[10.5px] text-surface-text-muted mt-1">
                      Specify any model pulled in your Ollama library (e.g. <code className="text-brand-primary">llama3.2</code>, <code className="text-brand-primary">mistral</code>, <code className="text-brand-primary">deepseek-r1</code>).
                    </p>
                  </div>
                )}
              </div>

              {/* Custom Endpoint (visible for custom provider) */}
              {localAiSettings.provider === 'custom' && (
                <div>
                  <label className="block text-xs font-semibold text-surface-text mb-1.5">
                    Local Ollama / API Endpoint
                  </label>
                  <input
                    type="text"
                    value={localAiSettings.customEndpoint}
                    onChange={(e) => {
                      setLocalAiSettings({ ...localAiSettings, customEndpoint: e.target.value });
                      setAiTestResult(null);
                    }}
                    placeholder="http://localhost:11434/v1"
                    className="w-full text-xs px-3 py-2 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary text-input-text font-mono"
                  />
                  <p className="text-[11px] text-surface-text-muted mt-1">
                    Default for local Ollama is <code className="text-brand-primary font-mono">http://localhost:11434/v1</code>. Ensure Ollama is running (<code className="font-mono">ollama serve</code>). Also supports LM Studio or OpenAI-compatible gateways.
                  </p>
                </div>
              )}

              {/* Temperature Slider */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-surface-text">Creativity / Temperature</label>
                  <span className="text-[11px] font-mono text-surface-text-muted">
                    {localAiSettings.temperature.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={localAiSettings.temperature}
                  onChange={(e) =>
                    setLocalAiSettings({ ...localAiSettings, temperature: parseFloat(e.target.value) })
                  }
                  className="w-full accent-brand-primary cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-surface-text-muted mt-0.5">
                  <span>Precise & Factual (0.0)</span>
                  <span>Balanced (0.7)</span>
                  <span>Creative (1.0)</span>
                </div>
              </div>

              {/* Connection Test & Save Controls */}
              <div className="pt-2 border-t border-surface-border space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={isTestingAi}
                    className="px-3.5 py-1.5 rounded-lg border border-surface-border hover:bg-surface-hover text-surface-text font-medium text-xs flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
                  >
                    {isTestingAi ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-primary" />
                        <span>Verifying connection...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        <span>Test API Connection</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAi}
                    className="px-4 py-1.5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold shadow-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Save AI Configuration</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetAi}
                    className="px-3 py-1.5 rounded-lg text-xs text-surface-text-muted hover:text-surface-text hover:bg-surface-hover transition cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Defaults</span>
                  </button>
                </div>

                {aiTestResult && (
                  <div
                    className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 animate-in fade-in duration-150 ${
                      aiTestResult.success
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                        : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    {aiTestResult.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 leading-relaxed">
                      <p className="font-semibold">
                        {aiTestResult.success ? 'Connection Verified' : 'Connection Failed'}
                      </p>
                      <p className="text-[11px] opacity-90">{aiTestResult.message}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* OK / Cancel Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
            <button
              onClick={() => {
                setUserName(optUserName);
                onApplyTheme(optTheme);
                setSettings(localAiSettings);
                onShowToast('Options & AI configuration applied and synced to Signet Suite!');
                onCloseBackstage();
              }}
              className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-2 rounded text-xs font-semibold transition cursor-pointer"
            >
              OK
            </button>
            <button
              onClick={onCloseBackstage}
              className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
