import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  scanTextForMisspellings,
  getSpellingSuggestions,
  addWordToDictionary,
  ignoreWord as ignoreWordLib,
  isWordValid,
  clearIgnoredWords,
  getCustomDictionaryWords,
  getIgnoredWords,
  MisspelledWord,
  subscribeHunspellLoaded,
  getHunspellStatus,
} from '../lib/spellChecker';
import { spellCheckWorkerClient } from '../workers/spellCheckWorkerClient';

export interface UseSpellCheckOptions {
  enabled?: boolean;
  debounceMs?: number;
  onReplaceWord?: (oldWord: string, newWord: string) => void;
}

export interface UseSpellCheckResult {
  misspelledWords: MisspelledWord[];
  errorCount: number;
  isScanning: boolean;
  isHunspellReady: boolean;
  checkWord: (word: string) => boolean;
  getSuggestions: (word: string) => string[];
  addToDictionary: (word: string) => void;
  ignoreWord: (word: string) => void;
  ignoreOnce: (idOrWord: string, word?: string) => void;
  ignoreAll: (word: string) => void;
  clearIgnored: () => void;
  replaceWord: (oldWord: string, newWord: string) => void;
  customDictionary: string[];
  recheck: () => void;
}

/**
 * Extracts clean textual content from HTML while preserving word spacing
 */
function extractPlainTextFromHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&[a-z]+;/gi, ' ');
}

/**
 * Custom React Hook that scans the document content state in real-time,
 * detects misspelled words, maintains proofing counts, and offers correction operations.
 */
export function useSpellCheck(
  content: string,
  options: UseSpellCheckOptions = {}
): UseSpellCheckResult {
  const { enabled = true, debounceMs = 200, onReplaceWord } = options;

  const [misspelledWords, setMisspelledWords] = useState<MisspelledWord[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isHunspellReady, setIsHunspellReady] = useState(() => getHunspellStatus().isReady);
  const [dictVersion, setDictVersion] = useState(0); // Trigger re-scan when dictionary updates
  const timerRef = useRef<any>(null);
  const ignoredInstanceIdsRef = useRef<Set<string>>(new Set());

  // Subscribe to parallel Hunspell engine loading
  useEffect(() => {
    return subscribeHunspellLoaded((ready) => {
      setIsHunspellReady(ready);
      if (ready) {
        setDictVersion((v) => v + 1);
      }
    });
  }, []);

  // Scan document content state in background parallel task
  const runScan = useCallback(
    (textToScan: string) => {
      if (!enabled) {
        setMisspelledWords([]);
        setIsScanning(false);
        return;
      }

      const scheduleTask =
        typeof window !== 'undefined' && 'requestIdleCallback' in window
          ? (window as any).requestIdleCallback
          : (cb: any) => setTimeout(cb, 1);

      scheduleTask(async () => {
        setIsScanning(true);
        const plainText = extractPlainTextFromHtml(textToScan);
        const curCustom = getCustomDictionaryWords();
        const curIgnored = getIgnoredWords();
        const customLowerSet = new Set(curCustom.map((w) => w.toLowerCase()));
        const ignoredLowerSet = new Set(curIgnored.map((w) => w.toLowerCase()));

        try {
          const result = await spellCheckWorkerClient.scanText(plainText, curCustom, curIgnored);
          // Filter against custom dictionary, ignored words, and ignored instances
          const validMisspellings = result.misspelledWords.filter(
            (item) =>
              !customLowerSet.has(item.word.toLowerCase()) &&
              !ignoredLowerSet.has(item.word.toLowerCase()) &&
              !ignoredInstanceIdsRef.current.has(item.id)
          );
          setMisspelledWords(validMisspellings);
        } catch (e) {
          const errors = scanTextForMisspellings(plainText, curCustom, curIgnored);
          const validMisspellings = errors.filter(
            (item) =>
              !customLowerSet.has(item.word.toLowerCase()) &&
              !ignoredLowerSet.has(item.word.toLowerCase()) &&
              !ignoredInstanceIdsRef.current.has(item.id)
          );
          setMisspelledWords(validMisspellings);
        } finally {
          setIsScanning(false);
        }
      });
    },
    [enabled]
  );

  // Real-time debounced background scanning effect on content state changes
  useEffect(() => {
    if (!enabled) {
      setMisspelledWords([]);
      return;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      runScan(content);
    }, debounceMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [content, enabled, debounceMs, dictVersion, runScan]);

  // Add word to user personal dictionary and remove it from misspelled list
  const handleAddToDictionary = useCallback(
    (word: string) => {
      const clean = word.trim().toLowerCase();
      addWordToDictionary(clean);
      spellCheckWorkerClient.addCustomWord(clean);
      setDictVersion((v) => v + 1);
      setMisspelledWords((prev) =>
        prev.filter((item) => item.word.toLowerCase() !== clean)
      );
    },
    []
  );

  // Ignore word for current session
  const handleIgnoreWord = useCallback(
    (word: string) => {
      const clean = word.trim().toLowerCase();
      ignoreWordLib(clean);
      spellCheckWorkerClient.ignoreWord(clean);
      setDictVersion((v) => v + 1);
      setMisspelledWords((prev) =>
        prev.filter((item) => item.word.toLowerCase() !== clean)
      );
    },
    []
  );

  // Ignore single occurrence of a word by error ID or index
  const handleIgnoreOnce = useCallback(
    (idOrWord: string, word?: string) => {
      ignoredInstanceIdsRef.current.add(idOrWord);
      setMisspelledWords((prev) => {
        const match = prev.find((m) => m.id === idOrWord);
        if (match) {
          return prev.filter((m) => m.id !== idOrWord);
        }
        // Fallback: remove first occurrence of word
        const target = word || idOrWord;
        let removed = false;
        return prev.filter((m) => {
          if (!removed && m.word.toLowerCase() === target.toLowerCase()) {
            removed = true;
            return false;
          }
          return true;
        });
      });
    },
    []
  );

  // Ignore all occurrences of a word
  const handleIgnoreAll = useCallback(
    (word: string) => {
      handleIgnoreWord(word);
    },
    [handleIgnoreWord]
  );

  // Clear ignored words
  const handleClearIgnored = useCallback(() => {
    clearIgnoredWords();
    spellCheckWorkerClient.clearIgnored();
    ignoredInstanceIdsRef.current.clear();
    setDictVersion((v) => v + 1);
  }, []);

  // Replace word callback
  const handleReplaceWord = useCallback(
    (oldWord: string, newWord: string) => {
      if (onReplaceWord) {
        onReplaceWord(oldWord, newWord);
      }
      setMisspelledWords((prev) =>
        prev.filter((item) => item.word.toLowerCase() !== oldWord.toLowerCase())
      );
    },
    [onReplaceWord]
  );

  // Check single word (deps include dictVersion so canvases re-paint immediately when active dictionary changes)
  const checkWord = useCallback((word: string) => isWordValid(word), [dictVersion]);

  // Get suggestions for word
  const getSuggestions = useCallback((word: string) => getSpellingSuggestions(word, 5), [dictVersion]);

  const customDictionary = useMemo(() => getCustomDictionaryWords(), [dictVersion]);

  return {
    misspelledWords,
    errorCount: misspelledWords.length,
    isScanning,
    isHunspellReady,
    checkWord,
    getSuggestions,
    addToDictionary: handleAddToDictionary,
    ignoreWord: handleIgnoreWord,
    ignoreOnce: handleIgnoreOnce,
    ignoreAll: handleIgnoreAll,
    clearIgnored: handleClearIgnored,
    replaceWord: handleReplaceWord,
    customDictionary,
    recheck: () => setDictVersion((v) => v + 1),
  };
}
