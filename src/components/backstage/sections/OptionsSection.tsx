import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { OfficeAppTheme, useDocumentStore } from '../../../store/documentStore';
import { useCopilotStore, CopilotProvider, CopilotSettings } from '../../../store/copilotStore';
import { testAiConnection } from '../../../services/aiService';

const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Recommended - Fast & Capable)', speed: 'Ultra-Fast' },
  { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite (Lightweight & Economical)', speed: 'Ultra-Fast' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro (Advanced Reasoning & Long Context)', speed: 'Standard' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', speed: 'Fast' },
];

const OPENAI_MODELS = [
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini (Fast & Cost Efficient)', speed: 'Fast' },
  { id: 'gpt-4o', name: 'GPT-4o (Omni Flagship)', speed: 'Standard' },
  { id: 'o3-mini', name: 'o3-mini (Reasoning & Analysis)', speed: 'Standard' },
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
    metadata,
    appTheme,
    showFormattingMarks,
    toggleFormattingMarks,
    isSpellCheckEnabled,
    toggleSpellCheck,
    isAutoSaveEnabled,
    toggleAutoSave,
    optionsActiveTab,
    setOptionsActiveTab,
  } = useDocumentStore();

  const { settings, setSettings, resetSettings } = useCopilotStore();

  const [optUserName, setOptUserName] = useState(metadata.author || 'Executive User');
  const [optTheme, setOptTheme] = useState<OfficeAppTheme>(appTheme);
  const [optAutoSaveInterval, setOptAutoSaveInterval] = useState('30');
  const [optDefaultFormat, setOptDefaultFormat] = useState('docx');

  // AI BYOK Settings State
  const [localAiSettings, setLocalAiSettings] = useState<CopilotSettings>(settings);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingAi, setIsTestingAi] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Sync state whenever copilot store settings change
  useEffect(() => {
    setLocalAiSettings(settings);
  }, [settings]);

  const handleThemeChange = (newTheme: OfficeAppTheme) => {
    setOptTheme(newTheme);
    onApplyTheme(newTheme);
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

  const isAiConfigured = localAiSettings.provider === 'custom'
    ? Boolean(localAiSettings.customEndpoint?.trim())
    : Boolean(localAiSettings.apiKey?.trim());

  const OPTIONS_TABS = [
    { id: 'general', label: 'General' },
    { id: 'copilot', label: 'Copilot & AI (BYOK)' },
    { id: 'display', label: 'Display' },
    { id: 'proofing', label: 'Proofing' },
    { id: 'save', label: 'Save' },
    { id: 'language', label: 'Language' },
    { id: 'advanced', label: 'Advanced' },
  ];

  return (
    <div className="max-w-5xl space-y-5">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3">Word Options</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Options Category Tabs (Left) */}
        <div className="md:col-span-3 space-y-1 bg-backstage-card-bg p-2 rounded-lg border border-backstage-border">
          {OPTIONS_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setOptionsActiveTab(tab.id)}
              className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                optionsActiveTab === tab.id
                  ? 'bg-brand-primary text-white font-semibold shadow-2xs'
                  : 'text-surface-text hover:bg-surface-hover'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'copilot' && (
                <span
                  className={`w-2 h-2 rounded-full ${
                    isAiConfigured ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                  title={isAiConfigured ? 'AI Configured & Ready' : 'AI Setup Required'}
                />
              )}
            </button>
          ))}
        </div>

        {/* Options Setting Body (Right) */}
        <div className="md:col-span-9 bg-backstage-card-bg border border-backstage-border rounded-lg p-6 space-y-6">
          {/* 1. General Tab */}
          {optionsActiveTab === 'general' && (
            <div className="space-y-5">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">User Interface & Personalization</h3>
              <div>
                <label className="block text-xs font-medium text-surface-text mb-1">User Name</label>
                <input
                  type="text"
                  value={optUserName}
                  onChange={(e) => setOptUserName(e.target.value)}
                  className="w-72 bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-surface-text mb-1">Office Theme</label>
                <select
                  value={optTheme}
                  onChange={(e) => handleThemeChange(e.target.value as OfficeAppTheme)}
                  className="w-72 bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                >
                  <option value="colorful">Colorful (Word 365 Blue)</option>
                  <option value="dark">Dark (Office Black / Dark Gray)</option>
                  <option value="light">White / Light</option>
                  <option value="system">Use System Setting</option>
                </select>
                <span className="text-[10px] text-surface-text-muted block mt-1">
                  Switch between Word Dark Mode, Light Mode, Colorful, or sync with Windows system setting.
                </span>
              </div>
            </div>
          )}

          {/* 2. Copilot & AI (BYOK) Tab */}
          {optionsActiveTab === 'copilot' && (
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
                      <span className="text-[10px] font-semibold bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full">
                        BYOK
                      </span>
                    </h3>
                    <p className="text-[11px] text-surface-text-muted mt-0.5">
                      Bring Your Own Key for private, unrestricted AI document assistance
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
                <label className="block text-xs font-semibold text-surface-text mb-2">
                  AI Provider
                </label>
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
                <label className="block text-xs font-semibold text-surface-text mb-1.5">
                  Model
                </label>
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
                  <label className="text-xs font-semibold text-surface-text">
                    Creativity / Temperature
                  </label>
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

          {/* 3. Display Tab */}
          {optionsActiveTab === 'display' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">Always show these formatting marks on the screen</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showFormattingMarks}
                    onChange={toggleFormattingMarks}
                    className="rounded text-brand-primary"
                  />
                  <span>Paragraph marks (¶)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Spaces between words (·)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Hidden text</span>
                </label>
              </div>
            </div>
          )}

          {/* 4. Proofing Tab */}
          {optionsActiveTab === 'proofing' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">When correcting spelling and grammar in Word</h3>
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSpellCheckEnabled}
                    onChange={toggleSpellCheck}
                    className="rounded text-brand-primary"
                  />
                  <span className="font-medium">Check spelling as you type</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Ignore words in UPPERCASE</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Ignore words that contain numbers</span>
                </label>
              </div>
            </div>
          )}

          {/* 5. Save Tab */}
          {optionsActiveTab === 'save' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">Save documents</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-surface-text mb-1">Save files in this format:</label>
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

                <div className="pt-2">
                  <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      checked={isAutoSaveEnabled}
                      onChange={toggleAutoSave}
                      className="rounded text-brand-primary"
                    />
                    <span className="font-medium">Save AutoRecover information every 30 seconds</span>
                  </label>
                  <span className="text-[11px] text-surface-text-muted block">
                    AutoRecover file location: Local Storage (`docuword_current_doc_v1`)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 6. Language Tab */}
          {optionsActiveTab === 'language' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">Office authoring languages and proofing</h3>
              <div className="p-3 bg-surface-primary border border-surface-border rounded text-xs space-y-1">
                <span className="font-semibold text-surface-text">English (United States) &lt;preferred&gt;</span>
                <span className="text-emerald-600 dark:text-emerald-400 block text-[11px]">Proofing installed · Standard dictionary active</span>
              </div>
            </div>
          )}

          {/* 7. Advanced Tab */}
          {optionsActiveTab === 'advanced' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">Advanced Editing Options</h3>
              <div className="space-y-2 text-xs text-surface-text">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Typing replaces selected text</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>When selecting, automatically select entire word</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Allow text to be dragged and dropped</span>
                </label>
              </div>
            </div>
          )}

          {/* OK / Cancel Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
            <button
              onClick={() => {
                onApplyTheme(optTheme);
                setSettings(localAiSettings);
                onShowToast('Options & AI configuration applied successfully!');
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
