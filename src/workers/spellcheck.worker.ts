/**
 * Background Spellcheck and Text Analytics Web Worker
 * Runs heavy dictionary lookups, Damerau-Levenshtein suggestions,
 * and document analytics off the main UI thread in a native Windows OS thread.
 */

import {
  scanTextForMisspellings,
  getSpellingSuggestions,
  addWordToDictionary,
  ignoreWord,
  clearIgnoredWords,
  setSpellCheckerLanguagePayload,
  MisspelledWord,
} from '../lib/spellChecker';
import { ProofingLanguageId, StoredDictionaryPayload } from '../lib/proofingDictionaries';

export interface DocumentMetrics {
  words: number;
  charactersWithSpaces: number;
  charactersWithoutSpaces: number;
  paragraphs: number;
  sentences: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
  readabilityScore: number;
}

export interface WorkerScanMessage {
  type: 'SCAN_TEXT';
  id: number;
  text: string;
  customWords?: string[];
  ignoredWords?: string[];
}

export interface WorkerSuggestionsMessage {
  type: 'GET_SUGGESTIONS';
  id: number;
  word: string;
  maxSuggestions?: number;
}

export interface WorkerAnalyzeMessage {
  type: 'ANALYZE_METRICS';
  id: number;
  text: string;
}

export interface WorkerAddCustomMessage {
  type: 'ADD_CUSTOM_WORD';
  word: string;
}

export interface WorkerIgnoreMessage {
  type: 'IGNORE_WORD';
  word: string;
}

export interface WorkerClearIgnoredMessage {
  type: 'CLEAR_IGNORED';
}

export interface WorkerSetLanguageMessage {
  type: 'SET_LANGUAGE';
  langId: ProofingLanguageId;
  payload: StoredDictionaryPayload | null;
}

export type WorkerIncomingMessage =
  | WorkerScanMessage
  | WorkerSuggestionsMessage
  | WorkerAnalyzeMessage
  | WorkerAddCustomMessage
  | WorkerIgnoreMessage
  | WorkerClearIgnoredMessage
  | WorkerSetLanguageMessage;

export interface WorkerScanResult {
  type: 'SCAN_RESULT';
  id: number;
  misspelledWords: MisspelledWord[];
  metrics: DocumentMetrics;
}

export interface WorkerSuggestionsResult {
  type: 'SUGGESTIONS_RESULT';
  id: number;
  word: string;
  suggestions: string[];
}

export interface WorkerAnalyzeResult {
  type: 'ANALYZE_RESULT';
  id: number;
  metrics: DocumentMetrics;
}

export type WorkerOutgoingMessage =
  | WorkerScanResult
  | WorkerSuggestionsResult
  | WorkerAnalyzeResult;

function computeDocumentMetrics(plainText: string): DocumentMetrics {
  if (!plainText || !plainText.trim()) {
    return {
      words: 0,
      charactersWithSpaces: 0,
      charactersWithoutSpaces: 0,
      paragraphs: 0,
      sentences: 0,
      readingTimeMinutes: 0,
      speakingTimeMinutes: 0,
      readabilityScore: 100,
    };
  }

  const charsWithSpaces = plainText.length;
  const charsWithoutSpaces = plainText.replace(/\s+/g, '').length;

  // Words
  const wordMatches = plainText.match(/[\w'-]+/g) || [];
  const words = wordMatches.length;

  // Paragraphs
  const paragraphs = plainText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0).length || 1;

  // Sentences
  const sentenceMatches = plainText.match(/[^.!?]+[.!?]+(\s|$)/g) || [];
  const sentences = Math.max(sentenceMatches.length, 1);

  // Reading time (~220 words per minute average)
  const readingTimeMinutes = Math.max(0.1, parseFloat((words / 220).toFixed(1)));

  // Speaking time (~130 words per minute average)
  const speakingTimeMinutes = Math.max(0.1, parseFloat((words / 130).toFixed(1)));

  // Flesch Reading Ease score
  let syllables = 0;
  for (const w of wordMatches) {
    const clean = w.toLowerCase().replace(/[^a-z]/g, '');
    if (clean.length <= 3) {
      syllables += 1;
    } else {
      const syl = clean.replace(/(?:[^laeiouy]|ed|es|e)$/, '')
        .replace(/^y/, '')
        .match(/[aeiouy]{1,2}/g);
      syllables += syl ? syl.length : 1;
    }
  }

  const wordsPerSentence = words / sentences;
  const syllablesPerWord = words > 0 ? syllables / words : 1;
  let readability = Math.round(206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord);
  if (readability < 0) readability = 0;
  if (readability > 100) readability = 100;

  return {
    words,
    charactersWithSpaces: charsWithSpaces,
    charactersWithoutSpaces: charsWithoutSpaces,
    paragraphs,
    sentences,
    readingTimeMinutes,
    speakingTimeMinutes,
    readabilityScore: readability,
  };
}

// Background worker message listener
self.onmessage = (e: MessageEvent<WorkerIncomingMessage>) => {
  const data = e.data;
  if (!data || !data.type) return;

  switch (data.type) {
    case 'SCAN_TEXT': {
      if (data.customWords && Array.isArray(data.customWords)) {
        data.customWords.forEach((w) => addWordToDictionary(w));
      }
      if (data.ignoredWords && Array.isArray(data.ignoredWords)) {
        data.ignoredWords.forEach((w) => ignoreWord(w));
      }
      const misspelledWords = scanTextForMisspellings(
        data.text,
        data.customWords,
        data.ignoredWords
      );
      const metrics = computeDocumentMetrics(data.text);
      const res: WorkerScanResult = {
        type: 'SCAN_RESULT',
        id: data.id,
        misspelledWords,
        metrics,
      };
      self.postMessage(res);
      break;
    }

    case 'ADD_CUSTOM_WORD': {
      addWordToDictionary(data.word);
      break;
    }

    case 'IGNORE_WORD': {
      ignoreWord(data.word);
      break;
    }

    case 'CLEAR_IGNORED': {
      clearIgnoredWords();
      break;
    }

    case 'SET_LANGUAGE': {
      setSpellCheckerLanguagePayload(data.langId, data.payload);
      break;
    }

    case 'GET_SUGGESTIONS': {
      const suggestions = getSpellingSuggestions(data.word, data.maxSuggestions || 5);
      const res: WorkerSuggestionsResult = {
        type: 'SUGGESTIONS_RESULT',
        id: data.id,
        word: data.word,
        suggestions,
      };
      self.postMessage(res);
      break;
    }

    case 'ANALYZE_METRICS': {
      const metrics = computeDocumentMetrics(data.text);
      const res: WorkerAnalyzeResult = {
        type: 'ANALYZE_RESULT',
        id: data.id,
        metrics,
      };
      self.postMessage(res);
      break;
    }
  }
};
