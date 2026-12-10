/**
 * Web Worker Client Manager for Spellcheck & Document Analytics
 * Connects the UI thread with the background Web Worker.
 * Ensures the main UI thread never blocks during typing or heavy dictionary analysis.
 */

import {
  WorkerIncomingMessage,
  WorkerOutgoingMessage,
  DocumentMetrics,
} from './spellcheck.worker';
import {
  scanTextForMisspellings,
  getSpellingSuggestions,
  getCustomDictionaryWords,
  getIgnoredWords,
  MisspelledWord,
} from '../lib/spellChecker';
import { hunspellEngine } from '../lib/hunspellEngine';
import { ProofingLanguageId } from '../lib/proofingDictionaries';

class SpellCheckWorkerClient {
  private worker: Worker | null = null;
  private currentRequestId = 0;
  private pendingRequests = new Map<
    number,
    { resolve: (data: any) => void; reject: (err: any) => void }
  >();
  private isSupported = typeof window !== 'undefined' && typeof Worker !== 'undefined';
  private hunspellUnsub: (() => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(() => this.initWorker(), { timeout: 3000 });
      } else {
        setTimeout(() => this.initWorker(), 1500);
      }
    }
  }

  private syncLanguageToWorker(langId: ProofingLanguageId) {
    if (!this.worker) return;
    const msg: WorkerIncomingMessage = {
      type: 'SET_LANGUAGE',
      langId,
      payload: hunspellEngine.getActivePayload(),
    };
    this.worker.postMessage(msg);
  }

  private initWorker() {
    if (!this.isSupported || this.worker) return;
    try {
      this.worker = new Worker(
        new URL('./spellcheck.worker.ts', import.meta.url),
        { type: 'module' }
      );

      this.worker.onmessage = (e: MessageEvent<WorkerOutgoingMessage>) => {
        const data = e.data;
        if (!data || typeof data.id !== 'number') return;
        const cb = this.pendingRequests.get(data.id);
        if (cb) {
          this.pendingRequests.delete(data.id);
          cb.resolve(data);
        }
      };

      this.worker.onerror = (err) => {
        console.warn('SpellCheck Web Worker error, falling back to main thread:', err);
      };

      if (!this.hunspellUnsub) {
        this.hunspellUnsub = hunspellEngine.subscribe((ready, langId) => {
          if (ready && this.worker) {
            this.syncLanguageToWorker(langId);
          }
        });
      }
    } catch (e) {
      console.warn('Failed to start SpellCheck Web Worker, using synchronous fallback:', e);
      this.worker = null;
    }
  }

  /**
   * Scans text for misspelled words and computes document metrics in the background worker thread.
   */
  public async scanText(
    plainText: string,
    customWords?: string[],
    ignoredWords?: string[]
  ): Promise<{ misspelledWords: MisspelledWord[]; metrics: DocumentMetrics }> {
    const activeCustom = customWords || getCustomDictionaryWords();
    const activeIgnored = ignoredWords || getIgnoredWords();

    if (!this.worker) {
      // Synchronous fallback
      const misspelledWords = scanTextForMisspellings(plainText, activeCustom, activeIgnored);
      const words = (plainText.match(/[\w'-]+/g) || []).length;
      const chars = plainText.length;
      return {
        misspelledWords,
        metrics: {
          words,
          charactersWithSpaces: chars,
          charactersWithoutSpaces: plainText.replace(/\s+/g, '').length,
          paragraphs: plainText.split(/\n+/).filter(Boolean).length || 1,
          sentences: (plainText.match(/[^.!?]+[.!?]+/g) || []).length || 1,
          readingTimeMinutes: Math.max(0.1, parseFloat((words / 220).toFixed(1))),
          speakingTimeMinutes: Math.max(0.1, parseFloat((words / 130).toFixed(1))),
          readabilityScore: 85,
        },
      };
    }

    const id = ++this.currentRequestId;
    const msg: WorkerIncomingMessage = {
      type: 'SCAN_TEXT',
      id,
      text: plainText,
      customWords: activeCustom,
      ignoredWords: activeIgnored,
    };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, {
        resolve: (data: any) => {
          if (data.type === 'SCAN_RESULT') {
            resolve({
              misspelledWords: data.misspelledWords,
              metrics: data.metrics,
            });
          }
        },
        reject,
      });
      this.worker?.postMessage(msg);
    });
  }

  /**
   * Notify worker to add a word to its in-memory custom dictionary
   */
  public addCustomWord(word: string) {
    if (this.worker) {
      this.worker.postMessage({ type: 'ADD_CUSTOM_WORD', word });
    }
  }

  /**
   * Notify worker to ignore a word
   */
  public ignoreWord(word: string) {
    if (this.worker) {
      this.worker.postMessage({ type: 'IGNORE_WORD', word });
    }
  }

  /**
   * Notify worker to clear ignored words
   */
  public clearIgnored() {
    if (this.worker) {
      this.worker.postMessage({ type: 'CLEAR_IGNORED' });
    }
  }

  /**
   * Computes spelling suggestions in background worker thread.
   */
  public async getSuggestions(word: string, maxSuggestions = 5): Promise<string[]> {
    if (!this.worker) {
      return getSpellingSuggestions(word, maxSuggestions);
    }

    const id = ++this.currentRequestId;
    const msg: WorkerIncomingMessage = {
      type: 'GET_SUGGESTIONS',
      id,
      word,
      maxSuggestions,
    };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, {
        resolve: (data: any) => {
          if (data.type === 'SUGGESTIONS_RESULT') {
            resolve(data.suggestions);
          }
        },
        reject,
      });
      this.worker?.postMessage(msg);
    });
  }

  public terminate() {
    this.worker?.terminate();
    this.worker = null;
    this.pendingRequests.clear();
  }
}

export const spellCheckWorkerClient = new SpellCheckWorkerClient();
