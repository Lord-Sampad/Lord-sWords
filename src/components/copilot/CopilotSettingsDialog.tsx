import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Key,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Eye,
  EyeOff,
  ExternalLink,
  Cpu,
  Server,
  Zap,
} from 'lucide-react';
import { useCopilotStore, CopilotProvider, CopilotSettings } from '../../store/copilotStore';
import { testAiConnection } from '../../services/aiService';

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

export const CopilotSettingsDialog: React.FC = () => {
  const {
    settings,
    isSettingsOpen,
    setSettingsOpen,
    setSettings,
    resetSettings,
  } = useCopilotStore();

  const [localSettings, setLocalSettings] = useState<CopilotSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Sync state when dialog opens
  useEffect(() => {
    if (isSettingsOpen) {
      setLocalSettings(settings);
      setTestResult(null);
    }
  }, [isSettingsOpen, settings]);

  if (!isSettingsOpen) return null;

  const handleProviderSelect = (provider: CopilotProvider) => {
    let defaultModel = 'gemini-2.5-flash';
    if (provider === 'openai') defaultModel = 'gpt-4o-mini';
    if (provider === 'custom') defaultModel = 'llama3.2';

    setLocalSettings((prev) => ({
      ...prev,
      provider,
      model: defaultModel,
    }));
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    if (localSettings.provider !== 'custom' && !localSettings.apiKey?.trim()) {
      setTestResult({
        success: false,
        message: `Please enter your ${localSettings.provider === 'gemini' ? 'Google Gemini' : 'OpenAI'} API key above first.`,
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    // Guaranteed failsafe timer so the UI never gets stuck in testing state
    const safetyTimer = setTimeout(() => {
      setIsTesting(false);
    }, 8000);

    try {
      const res = await testAiConnection(localSettings);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err?.message || 'Connection test failed',
      });
    } finally {
      clearTimeout(safetyTimer);
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    setSettings(localSettings);
    setSettingsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-dialog-bg text-dialog-text rounded-xl shadow-2xl border border-dialog-border overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-dialog-header-bg border-b border-dialog-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-brand-primary/10 text-brand-primary">
              <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-dialog-text tracking-wide flex items-center gap-2">
                Copilot AI Configuration
                <span className="text-[10px] font-medium bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full">
                  BYOK
                </span>
              </h2>
              <p className="text-xs text-dialog-text-muted mt-0.5">
                Bring Your Own Key for private, unrestricted AI document assistance
              </p>
            </div>
          </div>
          <button
            onClick={() => setSettingsOpen(false)}
            className="p-1.5 rounded-md hover:bg-dialog-hover text-dialog-text-muted hover:text-dialog-text transition"
            title="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* Provider Selection */}
          <div>
            <label className="block font-semibold text-dialog-text mb-2 text-xs">
              AI Provider
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleProviderSelect('gemini')}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition cursor-pointer ${
                  localSettings.provider === 'gemini'
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary'
                    : 'border-dialog-border bg-input-bg hover:bg-dialog-hover text-dialog-text'
                }`}
              >
                <Zap className="w-5 h-5 mb-1 text-amber-500" />
                <span className="text-xs font-medium">Google Gemini</span>
                <span className="text-[10px] text-dialog-text-muted font-normal mt-0.5">Cloud API • Free tier</span>
              </button>

              <button
                type="button"
                onClick={() => handleProviderSelect('openai')}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition cursor-pointer ${
                  localSettings.provider === 'openai'
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary'
                    : 'border-dialog-border bg-input-bg hover:bg-dialog-hover text-dialog-text'
                }`}
              >
                <Cpu className="w-5 h-5 mb-1 text-emerald-500" />
                <span className="text-xs font-medium">OpenAI</span>
                <span className="text-[10px] text-dialog-text-muted font-normal mt-0.5">Cloud API • GPT-4o</span>
              </button>

              <button
                type="button"
                onClick={() => handleProviderSelect('custom')}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition cursor-pointer ${
                  localSettings.provider === 'custom'
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary'
                    : 'border-dialog-border bg-input-bg hover:bg-dialog-hover text-dialog-text'
                }`}
              >
                <Server className="w-5 h-5 mb-1 text-indigo-500" />
                <span className="text-xs font-medium">Local Ollama</span>
                <span className="text-[10px] text-dialog-text-muted font-normal mt-0.5">Localhost / Custom API</span>
              </button>
            </div>
          </div>

          {/* API Key Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-dialog-text flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-brand-primary" />
                <span>
                  {localSettings.provider === 'gemini'
                    ? 'Google Gemini API Key'
                    : localSettings.provider === 'openai'
                    ? 'OpenAI API Key'
                    : 'API Key (Optional for Local Ollama)'}
                </span>
              </label>

              {localSettings.provider === 'gemini' && (
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-brand-primary hover:underline flex items-center gap-1"
                >
                  <span>Get free key</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={localSettings.apiKey}
                onChange={(e) => {
                  setLocalSettings({ ...localSettings, apiKey: e.target.value });
                  setTestResult(null);
                }}
                placeholder={
                  localSettings.provider === 'gemini'
                    ? 'AIzaSy...'
                    : localSettings.provider === 'openai'
                    ? 'sk-...'
                    : 'Not required for default Ollama'
                }
                className="w-full text-xs px-3 py-2 pr-10 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition text-dialog-text font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-dialog-text-muted hover:text-dialog-text transition p-1"
                title={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <p className="text-[11px] text-dialog-text-muted mt-1 leading-normal">
              {localSettings.provider === 'custom'
                ? 'Stored locally on your device. Local Ollama servers running on localhost usually do not require an API key.'
                : 'Stored securely in your local browser/device storage. Never shared or uploaded to third parties.'}
            </p>
          </div>

          {/* Model Selection */}
          <div>
            <label className="block font-semibold text-dialog-text mb-1.5">
              Model
            </label>
            {localSettings.provider === 'gemini' ? (
              <select
                value={localSettings.model}
                onChange={(e) => {
                  setLocalSettings({ ...localSettings, model: e.target.value });
                  setTestResult(null);
                }}
                className="w-full text-xs px-3 py-2 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary text-dialog-text cursor-pointer"
              >
                {GEMINI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            ) : localSettings.provider === 'openai' ? (
              <select
                value={localSettings.model}
                onChange={(e) => {
                  setLocalSettings({ ...localSettings, model: e.target.value });
                  setTestResult(null);
                }}
                className="w-full text-xs px-3 py-2 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary text-dialog-text cursor-pointer"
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
                  value={localSettings.model}
                  onChange={(e) => {
                    setLocalSettings({ ...localSettings, model: e.target.value });
                    setTestResult(null);
                  }}
                  placeholder="llama3.2, mistral, qwen2.5, deepseek-r1, etc."
                  className="w-full text-xs px-3 py-2 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary text-dialog-text font-mono"
                />
                <p className="text-[10.5px] text-dialog-text-muted mt-1">
                  Specify any model pulled in your Ollama library (e.g. <code className="text-brand-primary">llama3.2</code>, <code className="text-brand-primary">mistral</code>, <code className="text-brand-primary">phi3</code>).
                </p>
              </div>
            )}
          </div>

          {/* Custom Endpoint (visible for custom provider) */}
          {localSettings.provider === 'custom' && (
            <div>
              <label className="block font-semibold text-dialog-text mb-1.5">
                Local Ollama / API Endpoint
              </label>
              <input
                type="text"
                value={localSettings.customEndpoint}
                onChange={(e) => {
                  setLocalSettings({ ...localSettings, customEndpoint: e.target.value });
                  setTestResult(null);
                }}
                placeholder="http://localhost:11434/v1"
                className="w-full text-xs px-3 py-2 bg-input-bg border border-input-border rounded-lg outline-none focus:border-brand-primary text-dialog-text font-mono"
              />
              <p className="text-[11px] text-dialog-text-muted mt-1">
                Default for local Ollama is <code className="text-brand-primary font-mono">http://localhost:11434/v1</code>. Ensure Ollama is running (<code className="font-mono">ollama serve</code>). Also supports LM Studio or OpenAI-compatible gateways.
              </p>
            </div>
          )}

          {/* Temperature Slider */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-dialog-text">
                Creativity / Temperature
              </label>
              <span className="text-[11px] font-mono text-dialog-text-muted">
                {localSettings.temperature.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.05"
              value={localSettings.temperature}
              onChange={(e) =>
                setLocalSettings({ ...localSettings, temperature: parseFloat(e.target.value) })
              }
              className="w-full accent-brand-primary cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-dialog-text-muted mt-0.5">
              <span>Precise & Factual (0.0)</span>
              <span>Balanced (0.7)</span>
              <span>Creative (1.0)</span>
            </div>
          </div>

          {/* Connection Test Banner & Button */}
          <div className="pt-2 border-t border-dialog-border space-y-2.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isTesting}
                className="px-3.5 py-1.5 rounded-lg border border-dialog-border hover:bg-dialog-hover text-dialog-text font-medium text-xs flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
              >
                {isTesting ? (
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
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 animate-in fade-in duration-150 ${
                  testResult.success
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 leading-relaxed">
                  <p className="font-semibold">
                    {testResult.success ? 'Connection Verified' : 'Connection Failed'}
                  </p>
                  <p className="text-[11px] opacity-90">{testResult.message}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-dialog-header-bg border-t border-dialog-border flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              resetSettings();
              setLocalSettings({
                provider: 'gemini',
                apiKey: '',
                model: 'gemini-2.5-flash',
                customEndpoint: 'http://localhost:11434/v1',
                temperature: 0.7,
              });
              setTestResult(null);
            }}
            className="text-xs text-dialog-text-muted hover:text-dialog-text hover:underline transition"
          >
            Reset Defaults
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="px-4 py-1.5 rounded-lg border border-dialog-border text-dialog-text hover:bg-dialog-hover text-xs font-medium transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              Save Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
