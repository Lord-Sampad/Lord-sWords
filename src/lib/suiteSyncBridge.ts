import {
  DEFAULT_SUITE_SETTINGS,
  SignetSuiteSettings,
  deriveColorScheme,
  deriveInitials,
  patchSuiteSettings,
  readSuiteSettings,
  runInsideExternalSuiteSync,
  SIGNET_SUITE_STORAGE_KEY,
} from './suiteSettings';
import { AppAccentPreset, OfficeAppTheme, RibbonDensity, useDocumentStore } from '../store/documentStore';
import { CopilotCreativity, CopilotPersona, useCopilotStore } from '../store/copilotStore';
import { usePluginStore } from '../store/pluginStore';
import { ProofingLanguageId, isProofingLanguageUnlocked } from './proofingDictionaries';

let autoTallyInitialized = false;
let lastAppliedUpdatedAt = '';

export function collectCurrentSuiteSettings(): SignetSuiteSettings {
  const doc = useDocumentStore.getState();
  const copilot = useCopilotStore.getState();
  const plugins = usePluginStore.getState();
  const minRec = plugins.installedPlugins['minimalist-theme'];
  const iconThemeMode: 'minimalism' | 'legacy' =
    minRec?.enabled && minRec?.settings?.appearanceMode !== 'legacy' ? 'minimalism' : 'legacy';

  const cleanUser = (doc.userName || doc.metadata?.author || 'User').trim() || 'User';

  return {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    lastUpdatedBy: 'signet-word',
    user: {
      userName: cleanUser,
      initials: deriveInitials(cleanUser),
      email: '',
      organization: '',
    },
    appearance: {
      appTheme: doc.appTheme,
      colorScheme: deriveColorScheme(doc.appTheme),
      darkCanvas: doc.isDarkCanvas,
      accentPreset: doc.accentColor,
      customAccentHex: doc.customAccentColor,
      accentBrightness: doc.accentBrightness,
      iconThemeMode,
      minimalismReduceTextLabels: minRec?.settings?.reduceTextLabels !== false,
      minimalismColorfulIcons: minRec?.settings?.colorfulIcons !== false,
      ribbonDensity: doc.ribbonDensity,
    },
    ai: {
      provider: copilot.settings.provider,
      apiKey: copilot.settings.apiKey || '',
      model: copilot.settings.model || 'gemini-2.5-flash',
      customEndpoint: copilot.settings.customEndpoint || 'http://localhost:11434/v1',
      temperature: copilot.settings.temperature ?? 0.7,
      persona: copilot.persona || 'general',
      creativity: copilot.creativity || 'balanced',
    },
    preferences: {
      proofingLanguage: doc.proofingLanguage || 'en-US',
      spellCheckEnabled: doc.isSpellCheckEnabled,
      autoSaveEnabled: doc.isAutoSaveEnabled,
      autoSaveIntervalSeconds: doc.autoSaveIntervalSeconds,
      reducedMotion: false,
    },
  };
}

function resolveIncomingAppTheme(incoming: SignetSuiteSettings['appearance'], currentTheme: OfficeAppTheme): OfficeAppTheme {
  const rawTheme = incoming.appTheme;
  if (
    rawTheme === 'colorful' ||
    rawTheme === 'colorful-dark' ||
    rawTheme === 'dark' ||
    rawTheme === 'light' ||
    rawTheme === 'system'
  ) {
    // Keep light/dark consistency if another companion app flipped only `colorScheme`
    if (incoming.colorScheme === 'dark' && rawTheme !== 'dark' && rawTheme !== 'colorful-dark') {
      return currentTheme === 'colorful' || currentTheme === 'colorful-dark' ? 'colorful-dark' : 'dark';
    }
    if (incoming.colorScheme === 'light' && (rawTheme === 'dark' || rawTheme === 'colorful-dark')) {
      return currentTheme === 'colorful' || currentTheme === 'colorful-dark' ? 'colorful' : 'light';
    }
    return rawTheme;
  }
  if (incoming.colorScheme === 'dark') return 'dark';
  if (incoming.colorScheme === 'system') return 'system';
  return 'light';
}

export async function applyExternalSuiteSettings(suite: SignetSuiteSettings): Promise<void> {
  const doc = useDocumentStore.getState();
  const copilot = useCopilotStore.getState();
  const plugins = usePluginStore.getState();

  runInsideExternalSuiteSync(() => {
    // 1. User Identity
    const incomingName = suite.user?.userName?.trim();
    if (incomingName && incomingName !== doc.userName) {
      doc.setUserName(incomingName);
    }

    // 2. Theme & Color Scheme (light/dark/colorful/system) + Accent + Density
    if (suite.appearance) {
      const targetTheme = resolveIncomingAppTheme(suite.appearance, doc.appTheme);
      if (targetTheme !== doc.appTheme) {
        doc.setAppTheme(targetTheme);
      } else if (
        typeof suite.appearance.darkCanvas === 'boolean' &&
        suite.appearance.darkCanvas !== doc.isDarkCanvas
      ) {
        doc.setDarkCanvas(suite.appearance.darkCanvas);
      }

      if (
        suite.appearance.accentPreset &&
        (suite.appearance.accentPreset !== doc.accentColor ||
          (suite.appearance.customAccentHex && suite.appearance.customAccentHex !== doc.customAccentColor))
      ) {
        doc.setAccentColor(
          suite.appearance.accentPreset as AppAccentPreset,
          suite.appearance.customAccentHex
        );
      }

      if (
        typeof suite.appearance.accentBrightness === 'number' &&
        suite.appearance.accentBrightness !== doc.accentBrightness
      ) {
        doc.setAccentBrightness(suite.appearance.accentBrightness);
      }

      if (
        suite.appearance.ribbonDensity &&
        suite.appearance.ribbonDensity !== doc.ribbonDensity
      ) {
        doc.setRibbonDensity(suite.appearance.ribbonDensity as RibbonDensity);
      }

      // Apply Icon & App Theme preference softly without unexpected mid-session forced reloads
      const minRec = plugins.installedPlugins['minimalist-theme'];
      if (minRec) {
        const wantMinimalism = suite.appearance.iconThemeMode !== 'legacy';
        const isCurrentlyMinimalism =
          minRec.enabled && minRec.settings?.appearanceMode !== 'legacy';
        if (wantMinimalism !== isCurrentlyMinimalism) {
          void plugins.setIconAndAppThemeMode(wantMinimalism ? 'minimalism' : 'legacy', {
            reload: false,
          });
        }
      }
    }

    // 3. AI Provider & API Key
    if (suite.ai) {
      const incomingKey = suite.ai.apiKey ?? '';
      const incomingProvider = suite.ai.provider || copilot.settings.provider;
      const incomingModel = suite.ai.model || copilot.settings.model;
      const incomingEndpoint = suite.ai.customEndpoint || copilot.settings.customEndpoint;
      const changedAi =
        incomingKey !== copilot.settings.apiKey ||
        incomingProvider !== copilot.settings.provider ||
        incomingModel !== copilot.settings.model ||
        incomingEndpoint !== copilot.settings.customEndpoint;
      if (changedAi) {
        copilot.setSettings({
          provider: incomingProvider,
          apiKey: incomingKey,
          model: incomingModel,
          customEndpoint: incomingEndpoint,
          temperature: suite.ai.temperature ?? copilot.settings.temperature,
        });
      }
      if (suite.ai.persona && suite.ai.persona !== copilot.persona) {
        copilot.setPersona(suite.ai.persona as CopilotPersona);
      }
      if (suite.ai.creativity && suite.ai.creativity !== copilot.creativity) {
        copilot.setCreativity(suite.ai.creativity as CopilotCreativity);
      }
    }

    // 4. General Preferences
    if (suite.preferences) {
      const langId = suite.preferences.proofingLanguage as ProofingLanguageId;
      if (
        langId &&
        langId !== doc.proofingLanguage &&
        isProofingLanguageUnlocked(langId, plugins.installedPlugins)
      ) {
        doc.setProofingLanguage(langId);
      }
      if (
        typeof suite.preferences.spellCheckEnabled === 'boolean' &&
        suite.preferences.spellCheckEnabled !== doc.isSpellCheckEnabled
      ) {
        doc.setSpellCheckEnabled(suite.preferences.spellCheckEnabled);
      }
      if (
        typeof suite.preferences.autoSaveIntervalSeconds === 'number' &&
        suite.preferences.autoSaveIntervalSeconds !== doc.autoSaveIntervalSeconds
      ) {
        doc.setAutoSaveIntervalSeconds(suite.preferences.autoSaveIntervalSeconds as any);
      }
    }
  });
}

export async function hydrateAndTallySuiteSettings(): Promise<SignetSuiteSettings> {
  const existing = await readSuiteSettings();
  const localSnap = collectCurrentSuiteSettings();

  if (!existing) {
    // First-time suite bootstrap: write Signet Word's state cleanly so sibling apps inherit it immediately
    const created = await patchSuiteSettings(localSnap);
    lastAppliedUpdatedAt = created.updatedAt;
    return created;
  }

  // Apply external suite values (if any) without echoing redundant disk writes
  await applyExternalSuiteSettings(existing);

  // Backfill any newly added fields or locally populated credentials if missing on disk
  const backfillPatch: Partial<SignetSuiteSettings> = {};
  if ((!existing.user?.userName || existing.user.userName === 'User') && localSnap.user.userName !== 'User') {
    backfillPatch.user = localSnap.user;
  }
  if (!existing.ai?.apiKey && localSnap.ai.apiKey) {
    backfillPatch.ai = localSnap.ai;
  }
  if (!existing.appearance?.appTheme) {
    backfillPatch.appearance = { ...DEFAULT_SUITE_SETTINGS.appearance, ...localSnap.appearance };
  }

  if (Object.keys(backfillPatch).length > 0) {
    const merged = await patchSuiteSettings(backfillPatch);
    lastAppliedUpdatedAt = merged.updatedAt;
    return merged;
  }

  lastAppliedUpdatedAt = existing.updatedAt;
  return existing;
}

export function initSuiteSettingsAutoTally(): () => void {
  if (typeof window === 'undefined') return () => {};

  void hydrateAndTallySuiteSettings();

  if (autoTallyInitialized) return () => {};
  autoTallyInitialized = true;

  const handleTallyCheck = async () => {
    const latest = await readSuiteSettings();
    if (!latest) return;
    if (latest.updatedAt && latest.updatedAt !== lastAppliedUpdatedAt) {
      lastAppliedUpdatedAt = latest.updatedAt;
      await applyExternalSuiteSettings(latest);
    }
  };

  const handleStorage = (e: StorageEvent) => {
    if (e.key === SIGNET_SUITE_STORAGE_KEY) {
      void handleTallyCheck();
    }
  };

  const handleVisibility = () => {
    if (document.visibilityState === 'visible') {
      void handleTallyCheck();
    }
  };

  window.addEventListener('focus', handleTallyCheck);
  window.addEventListener('storage', handleStorage);
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    window.removeEventListener('focus', handleTallyCheck);
    window.removeEventListener('storage', handleStorage);
    document.removeEventListener('visibilitychange', handleVisibility);
    autoTallyInitialized = false;
  };
}
