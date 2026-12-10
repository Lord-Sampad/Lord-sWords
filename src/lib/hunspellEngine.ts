/**
 * Multi-Language Hunspell & Wordlist Engine for Signet Word
 * Supports built-in English (US) plus downloadable open-source dictionaries:
 * - Hunspell (.aff / .dic via `nspell`): en-US (SCOWL), en-GB, bn-BD, es-ES, fr-FR, de-DE
 * - Segmented Wordlist: ja-JP (IPADIC), zh-CN (Jieba / CC-CEDICT)
 */
import nspell from 'nspell';
import {
  PROOFING_LANGUAGE_MAP,
  ProofingLanguageId,
  StoredDictionaryPayload,
  getProofingLanguageDef,
  isProofingLanguageUnlocked,
  loadStoredDictionary,
  normalizeProofingLanguageId,
} from './proofingDictionaries';

export const STORAGE_KEY_PROOFING_LANGUAGE = 'signet_word_proofing_language_v1';
const STORAGE_KEY_INSTALLED_PLUGINS = 'signet_word_installed_plugins_v1';

export interface HunspellStatus {
  langId: ProofingLanguageId;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  wordCountEstimate: number;
}

function readStoredInstalledPlugins(): Record<string, { enabled: boolean }> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_INSTALLED_PLUGINS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {}
  return {};
}

function readInitialProofingLanguage(): ProofingLanguageId {
  if (typeof window === 'undefined') return 'en-US';
  try {
    const saved = localStorage.getItem(STORAGE_KEY_PROOFING_LANGUAGE);
    if (!saved) return 'en-US';
    const normalized = normalizeProofingLanguageId(saved);
    const installed = readStoredInstalledPlugins();
    return isProofingLanguageUnlocked(normalized, installed) ? normalized : 'en-US';
  } catch {
    return 'en-US';
  }
}

class HunspellEngine {
  private activeLangId: ProofingLanguageId = readInitialProofingLanguage();
  private instance: any = null;
  private wordlistSet: Set<string> | null = null;
  private wordlistLowerSet: Set<string> | null = null;
  private wordlistSample: string[] = [];
  private activePayload: StoredDictionaryPayload | null = null;
  private activeWordCountEstimate = 49500;
  private isReady = false;
  private isLoading = false;
  private loadError: string | null = null;
  private loadSequence = 0;
  private subscribers: Set<(ready: boolean, langId: ProofingLanguageId) => void> = new Set();
  private pendingWordsToAdd: Set<string> = new Set();

  constructor() {
    // Defer initial dictionary load in UI/window context until idle so startup stays fast.
    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(() => this.initParallel(), { timeout: 2500 });
      } else {
        setTimeout(() => this.initParallel(), 1200);
      }
    }
  }

  public getActiveLanguage(): ProofingLanguageId {
    return this.activeLangId;
  }

  public getActivePayload(): StoredDictionaryPayload | null {
    return this.activePayload;
  }

  public async initParallel(): Promise<void> {
    if (this.isReady || this.isLoading) return;
    await this.loadLanguageInternal(this.activeLangId, false);
  }

  public async setLanguage(langId: ProofingLanguageId, forceReload = false): Promise<void> {
    const normalized = normalizeProofingLanguageId(langId);
    if (!forceReload && normalized === this.activeLangId && (this.isReady || this.isLoading)) {
      return;
    }
    await this.loadLanguageInternal(normalized, forceReload);
  }

  /**
   * Synchronously apply a serialized payload transferred from the main thread (used inside Web Workers).
   */
  public applySerializedPayload(
    langId: ProofingLanguageId,
    payload: StoredDictionaryPayload | null
  ): boolean {
    const seq = ++this.loadSequence;
    const normalized = normalizeProofingLanguageId(langId);
    this.activeLangId = normalized;
    this.loadError = null;

    if (!payload) {
      if (normalized === 'en-US') {
        this.instance = null;
        this.wordlistSet = null;
        this.wordlistLowerSet = null;
        this.wordlistSample = [];
        this.activePayload = null;
        this.isReady = false;
        this.notifySubscribers();
        void this.loadBuiltInEnglish(seq);
        return true;
      }
      this.instance = null;
      this.wordlistSet = null;
      this.wordlistLowerSet = null;
      this.activePayload = null;
      this.isReady = false;
      this.notifySubscribers();
      return false;
    }

    return this.compilePayload(normalized, payload, seq);
  }

  private compilePayload(
    langId: ProofingLanguageId,
    payload: StoredDictionaryPayload,
    seq: number
  ): boolean {
    if (seq !== this.loadSequence) return false;
    const def = getProofingLanguageDef(langId);

    if (payload.format === 'hunspell' && payload.affText && payload.dicText) {
      const engine = nspell(payload.affText, payload.dicText);
      this.pendingWordsToAdd.forEach((w) => engine.add(w));
      this.instance = engine;
      this.wordlistSet = null;
      this.wordlistLowerSet = null;
      this.wordlistSample = [];
      this.activePayload = payload;
      this.activeWordCountEstimate = def.wordCountEstimate;
      this.isReady = true;
      this.isLoading = false;
      this.loadError = null;
      this.notifySubscribers();
      return true;
    }

    if (payload.format === 'wordlist' && Array.isArray(payload.words) && payload.words.length > 0) {
      const exactSet = new Set<string>();
      const lowerSet = new Set<string>();
      for (let i = 0; i < payload.words.length; i++) {
        const w = payload.words[i]?.trim();
        if (!w) continue;
        exactSet.add(w);
        lowerSet.add(w.toLowerCase());
      }
      this.pendingWordsToAdd.forEach((w) => {
        const clean = w.trim();
        if (clean) {
          exactSet.add(clean);
          lowerSet.add(clean.toLowerCase());
        }
      });
      this.instance = null;
      this.wordlistSet = exactSet;
      this.wordlistLowerSet = lowerSet;
      this.wordlistSample = payload.words.slice(0, 60000);
      this.activePayload = payload;
      this.activeWordCountEstimate = exactSet.size;
      this.isReady = true;
      this.isLoading = false;
      this.loadError = null;
      this.notifySubscribers();
      return true;
    }

    return false;
  }

  private async loadLanguageInternal(
    langId: ProofingLanguageId,
    _forceReload: boolean
  ): Promise<void> {
    const seq = ++this.loadSequence;
    const def = PROOFING_LANGUAGE_MAP.get(langId) || getProofingLanguageDef('en-US');
    this.activeLangId = def.id;
    this.isLoading = true;
    this.isReady = false;
    this.loadError = null;
    this.instance = null;
    this.wordlistSet = null;
    this.wordlistLowerSet = null;
    this.wordlistSample = [];
    this.activePayload = null;
    this.activeWordCountEstimate = def.wordCountEstimate;
    this.notifySubscribers();

    try {
      const installed = readStoredInstalledPlugins();
      const canUseStoredPluginDict =
        def.id === 'en-US'
          ? Boolean(installed['dict-en-us']?.enabled)
          : isProofingLanguageUnlocked(def.id, installed);

      if (canUseStoredPluginDict) {
        const stored = await loadStoredDictionary(def.id);
        if (seq !== this.loadSequence) return;
        if (stored) {
          await new Promise((resolve) => setTimeout(resolve, 0));
          if (seq !== this.loadSequence) return;
          if (this.compilePayload(def.id, stored, seq)) {
            return;
          }
        }
      }

      if (def.id === 'en-US') {
        await this.loadBuiltInEnglish(seq);
        return;
      }

      // If non-built-in dictionary had no payload on disk, stay unloaded and fallback safely to en-US
      console.warn(`Proofing dictionary for "${def.id}" not found in IndexedDB; falling back to en-US.`);
      this.activeLangId = 'en-US';
      await this.loadBuiltInEnglish(seq);
    } catch (err: any) {
      if (seq !== this.loadSequence) return;
      console.warn('Hunspell parallel load warning, using base fallback:', err);
      this.loadError = err?.message || 'Failed to initialize Hunspell';
      this.isLoading = false;
      this.notifySubscribers();
    }
  }

  private async loadBuiltInEnglish(seq: number): Promise<void> {
    try {
      const [affResponse, dicResponse] = await Promise.all([
        fetch('/dicts/en_US.aff'),
        fetch('/dicts/en_US.dic'),
      ]);

      if (!affResponse.ok || !dicResponse.ok) {
        throw new Error(
          `Dictionary fetch failed: aff (${affResponse.status}), dic (${dicResponse.status})`
        );
      }

      const [affText, dicText] = await Promise.all([
        affResponse.text(),
        dicResponse.text(),
      ]);

      if (seq !== this.loadSequence) return;
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (seq !== this.loadSequence) return;

      const engine = nspell(affText, dicText);
      this.pendingWordsToAdd.forEach((w) => engine.add(w));

      this.instance = engine;
      this.wordlistSet = null;
      this.wordlistLowerSet = null;
      this.wordlistSample = [];
      this.activePayload = {
        langId: 'en-US',
        pluginId: 'built-in',
        format: 'hunspell',
        affText,
        dicText,
        downloadedAt: '',
        byteSize: affText.length + dicText.length,
      };
      this.activeWordCountEstimate = 49500;
      this.isReady = true;
      this.isLoading = false;
      this.loadError = null;
      this.notifySubscribers();
    } catch (err: any) {
      if (seq !== this.loadSequence) return;
      this.loadError = err?.message || 'Failed to load built-in en_US dictionary';
      this.isLoading = false;
      this.notifySubscribers();
    }
  }

  /**
   * Check if a word is spelled correctly under the active dictionary engine.
   * Returns null while dictionary is loading.
   */
  public check(word: string): boolean | null {
    if (!this.isReady) return null;

    const trimmed = word.trim();
    if (!trimmed) return true;

    if (this.instance) {
      if (this.instance.correct(trimmed)) return true;

      const lower = trimmed.toLowerCase();
      if (lower !== trimmed && this.instance.correct(lower)) return true;

      if (trimmed.length > 1) {
        const title = trimmed[0].toUpperCase() + trimmed.slice(1).toLowerCase();
        if (title !== trimmed && this.instance.correct(title)) return true;
      }

      return false;
    }

    if (this.wordlistSet) {
      if (this.wordlistSet.has(trimmed)) return true;
      const lower = trimmed.toLowerCase();
      if (this.wordlistLowerSet?.has(lower)) return true;
      // Single hiragana/katakana/CJK character or purely numeric tokens pass cleanly in CJK segmented streams
      if (
        (this.activeLangId === 'ja-JP' || this.activeLangId === 'zh-CN') &&
        trimmed.length === 1
      ) {
        return true;
      }
      return false;
    }

    return null;
  }

  public suggest(word: string): string[] | null {
    if (!this.isReady) return null;

    if (this.instance) {
      try {
        const suggestions: string[] = this.instance.suggest(word);
        return suggestions || [];
      } catch {
        return [];
      }
    }

    if (this.wordlistSet && this.wordlistSample.length > 0) {
      const clean = word.trim();
      if (!clean) return [];
      const firstChar = clean[0];
      const targetLen = clean.length;
      const matches: string[] = [];
      for (let i = 0; i < this.wordlistSample.length && matches.length < 6; i++) {
        const candidate = this.wordlistSample[i];
        if (!candidate || candidate === clean) continue;
        if (
          candidate[0] === firstChar &&
          Math.abs(candidate.length - targetLen) <= 2
        ) {
          matches.push(candidate);
        }
      }
      return matches;
    }

    return [];
  }

  public add(word: string) {
    const clean = word.trim();
    if (!clean) return;
    this.pendingWordsToAdd.add(clean);
    if (this.instance) {
      this.instance.add(clean);
    }
    if (this.wordlistSet) {
      this.wordlistSet.add(clean);
      this.wordlistLowerSet?.add(clean.toLowerCase());
    }
  }

  public remove(word: string) {
    const clean = word.trim();
    if (!clean) return;
    this.pendingWordsToAdd.delete(clean);
    if (this.instance) {
      this.instance.remove(clean);
    }
    if (this.wordlistSet) {
      this.wordlistSet.delete(clean);
      this.wordlistLowerSet?.delete(clean.toLowerCase());
    }
  }

  public getStatus(): HunspellStatus {
    return {
      langId: this.activeLangId,
      isReady: this.isReady,
      isLoading: this.isLoading,
      error: this.loadError,
      wordCountEstimate: this.activeWordCountEstimate,
    };
  }

  public subscribe(
    cb: (ready: boolean, langId: ProofingLanguageId) => void
  ): () => void {
    this.subscribers.add(cb);
    cb(this.isReady, this.activeLangId);
    return () => {
      this.subscribers.delete(cb);
    };
  }

  private notifySubscribers() {
    this.subscribers.forEach((cb) => {
      try {
        cb(this.isReady, this.activeLangId);
      } catch (e) {
        console.error('Hunspell subscriber error:', e);
      }
    });
  }
}

export const hunspellEngine = new HunspellEngine();
