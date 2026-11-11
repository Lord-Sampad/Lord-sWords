/**
 * Hunspell JS Port Engine for DocuWord Native Windows App
 * Uses `nspell` (the official pure-JS Hunspell port) to parse real Hunspell `.aff` and `.dic` files.
 * Loads the dictionary asynchronously in parallel with the document so startup is instantaneous.
 */
import nspell from 'nspell';

export interface HunspellStatus {
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  wordCountEstimate: number;
}

class HunspellEngine {
  private instance: any = null;
  private isReady = false;
  private isLoading = false;
  private loadError: string | null = null;
  private subscribers: Set<(ready: boolean) => void> = new Set();
  private pendingWordsToAdd: Set<string> = new Set();

  constructor() {
    // Defer dictionary loading to idle time so startup and initial paint are instantaneous
    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(() => this.initParallel(), { timeout: 2500 });
      } else {
        setTimeout(() => this.initParallel(), 1200);
      }
    }
  }

  /**
   * Asynchronously load and compile Hunspell en_US affix and dictionary files
   * Runs in parallel with React hydration and document canvas rendering
   */
  public async initParallel(): Promise<void> {
    if (this.isReady || this.isLoading) return;
    this.isLoading = true;
    this.loadError = null;

    try {
      // Parallel fetch of .aff and .dic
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

      // Yield to microtask queue before heavy trie compilation
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Compile Hunspell instance
      const engine = nspell(affText, dicText);

      // Hydrate custom words that were added before load completed
      this.pendingWordsToAdd.forEach((w) => engine.add(w));
      this.pendingWordsToAdd.clear();

      this.instance = engine;
      this.isReady = true;
      this.isLoading = false;

      // Notify all subscribers (hooks, status bar)
      this.notifySubscribers();
    } catch (err: any) {
      console.warn('Hunspell parallel load warning, using base fallback:', err);
      this.loadError = err?.message || 'Failed to initialize Hunspell';
      this.isLoading = false;
    }
  }

  /**
   * Check if a word is spelled correctly according to Hunspell rules & affixes
   * Returns null if Hunspell is still loading, allowing fast fallback
   */
  public check(word: string): boolean | null {
    if (!this.isReady || !this.instance) return null;

    const trimmed = word.trim();
    if (!trimmed) return true;

    // Direct check
    if (this.instance.correct(trimmed)) return true;

    // Lowercase check
    const lower = trimmed.toLowerCase();
    if (lower !== trimmed && this.instance.correct(lower)) return true;

    // Titlecase check (for proper nouns)
    if (trimmed.length > 1) {
      const title = trimmed[0].toUpperCase() + trimmed.slice(1).toLowerCase();
      if (title !== trimmed && this.instance.correct(title)) return true;
    }

    return false;
  }

  /**
   * Get morphological and phonetic spelling suggestions from Hunspell
   */
  public suggest(word: string): string[] | null {
    if (!this.isReady || !this.instance) return null;
    try {
      const suggestions: string[] = this.instance.suggest(word);
      return suggestions || [];
    } catch (_) {
      return [];
    }
  }

  /**
   * Add a personal or technical word to the active Hunspell dictionary
   */
  public add(word: string) {
    if (this.isReady && this.instance) {
      this.instance.add(word);
    } else {
      this.pendingWordsToAdd.add(word);
    }
  }

  /**
   * Remove a word from the active Hunspell dictionary
   */
  public remove(word: string) {
    if (this.isReady && this.instance) {
      this.instance.remove(word);
    }
    this.pendingWordsToAdd.delete(word);
  }

  public getStatus(): HunspellStatus {
    return {
      isReady: this.isReady,
      isLoading: this.isLoading,
      error: this.loadError,
      wordCountEstimate: 49500,
    };
  }

  public subscribe(cb: (ready: boolean) => void): () => void {
    this.subscribers.add(cb);
    cb(this.isReady);
    return () => {
      this.subscribers.delete(cb);
    };
  }

  private notifySubscribers() {
    this.subscribers.forEach((cb) => {
      try {
        cb(this.isReady);
      } catch (e) {
        console.error('Hunspell subscriber error:', e);
      }
    });
  }
}

export const hunspellEngine = new HunspellEngine();
