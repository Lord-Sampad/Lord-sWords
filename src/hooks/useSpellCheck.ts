import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  scanTextForMisspellings,
  getSpellingSuggestions,
  addWordToDictionary,
  ignoreWord as ignoreWordLib,
  isWordValid,
  clearIgnoredWords,
  getCustomDictionaryWords,
  MisspelledWord,
  subscribeHunspellLoaded,
  getHunspellStatus,
} from '../lib/spellChecker';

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

      const scheduleTask = typeof window !== 'undefined' && 'requestIdleCallback' in window
        ? (window as any).requestIdleCallback
        : (cb: any) => setTimeout(cb, 1);

      scheduleTask(() => {
        setIsScanning(true);
        const plainText = extractPlainTextFromHtml(textToScan);
        const errors = scanTextForMisspellings(plainText);

        setMisspelledWords(errors);
        setIsScanning(false);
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
      addWordToDictionary(word);
      setDictVersion((v) => v + 1);
      setMisspelledWords((prev) =>
        prev.filter((item) => item.word.toLowerCase() !== word.toLowerCase())
      );
    },
    []
  );

  // Ignore word for current session
  const handleIgnoreWord = useCallback(
    (word: string) => {
      ignoreWordLib(word);
      setDictVersion((v) => v + 1);
      setMisspelledWords((prev) =>
        prev.filter((item) => item.word.toLowerCase() !== word.toLowerCase())
      );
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

  // Check single word
  const checkWord = useCallback((word: string) => {
    return isWordValid(word);
  }, []);

  // Get suggestions for any given word
  const getSuggestions = useCallback((word: string) => {
    return getSpellingSuggestions(word);
  }, []);

  // Force recheck
  const recheck = useCallback(() => {
    runScan(content);
  }, [content, runScan]);

  const customDictionary = useMemo(() => {
    return getCustomDictionaryWords();
  }, [dictVersion]);

  return {
    misspelledWords,
    errorCount: misspelledWords.length,
    isScanning,
    isHunspellReady,
    checkWord,
    getSuggestions,
    addToDictionary: handleAddToDictionary,
    ignoreWord: handleIgnoreWord,
    ignoreAll: handleIgnoreAll,
    clearIgnored: handleClearIgnored,
    replaceWord: handleReplaceWord,
    customDictionary,
    recheck,
  };
}
