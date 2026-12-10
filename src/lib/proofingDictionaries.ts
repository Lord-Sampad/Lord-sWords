export type ProofingLanguageId =
  | 'en-US'
  | 'en-GB'
  | 'bn-BD'
  | 'es-ES'
  | 'fr-FR'
  | 'de-DE'
  | 'ja-JP'
  | 'zh-CN';

export type DictionaryFormat = 'hunspell' | 'wordlist';

export interface ProofingLanguageDef {
  id: ProofingLanguageId;
  pluginId: string;
  name: string;
  nativeName: string;
  shortCode: string;
  builtIn: boolean;
  format: DictionaryFormat;
  sourceName: string;
  license: string;
  repoUrl: string;
  sizeLabel: string;
  wordCountEstimate: number;
  sources: {
    affUrl?: string;
    dicUrl?: string;
    wordlistUrl?: string;
    fallbackWordlistUrl?: string;
  };
}

export interface StoredDictionaryPayload {
  langId: ProofingLanguageId;
  pluginId: string;
  format: DictionaryFormat;
  affText?: string;
  dicText?: string;
  words?: string[];
  downloadedAt: string;
  byteSize: number;
}

export const PROOFING_LANGUAGES: ProofingLanguageDef[] = [
  {
    id: 'en-US',
    pluginId: 'dict-en-us',
    name: 'English (United States)',
    nativeName: 'English (US)',
    shortCode: 'US',
    builtIn: true,
    format: 'hunspell',
    sourceName: 'wooorm / SCOWL en_US',
    license: 'MIT & BSD',
    repoUrl: 'https://github.com/wooorm/dictionaries/tree/main/dictionaries/en',
    sizeLabel: '~555 KB',
    wordCountEstimate: 49500,
    sources: {
      affUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/en/index.aff',
      dicUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/en/index.dic',
    },
  },
  {
    id: 'en-GB',
    pluginId: 'dict-en-gb',
    name: 'English (United Kingdom)',
    nativeName: 'English (UK)',
    shortCode: 'UK',
    builtIn: false,
    format: 'hunspell',
    sourceName: 'wooorm / Marco Pinto & SCOWL',
    license: 'MIT / BSD / LGPL',
    repoUrl: 'https://github.com/wooorm/dictionaries/tree/main/dictionaries/en-GB',
    sizeLabel: '~555 KB',
    wordCountEstimate: 50000,
    sources: {
      affUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/en-GB/index.aff',
      dicUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/en-GB/index.dic',
    },
  },
  {
    id: 'bn-BD',
    pluginId: 'dict-bn',
    name: 'Bangla (Bengali)',
    nativeName: 'বাংলা (Bangladesh / India)',
    shortCode: 'BN',
    builtIn: false,
    format: 'hunspell',
    sourceName: 'LibreOffice / Ankur bn_BD',
    license: 'GPL-2.0+',
    repoUrl: 'https://github.com/LibreOffice/dictionaries/tree/master/bn_BD',
    sizeLabel: '~2.3 MB',
    wordCountEstimate: 110000,
    sources: {
      affUrl: 'https://raw.githubusercontent.com/LibreOffice/dictionaries/master/bn_BD/bn_BD.aff',
      dicUrl: 'https://raw.githubusercontent.com/LibreOffice/dictionaries/master/bn_BD/bn_BD.dic',
    },
  },
  {
    id: 'es-ES',
    pluginId: 'dict-es-es',
    name: 'Spanish (Spain)',
    nativeName: 'Español (España)',
    shortCode: 'ES',
    builtIn: false,
    format: 'hunspell',
    sourceName: 'wooorm / RLA-ES',
    license: 'GPL-3.0 / LGPL-3.0 / MPL-1.1',
    repoUrl: 'https://github.com/wooorm/dictionaries/tree/main/dictionaries/es',
    sizeLabel: '~873 KB',
    wordCountEstimate: 78000,
    sources: {
      affUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/es/index.aff',
      dicUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/es/index.dic',
    },
  },
  {
    id: 'fr-FR',
    pluginId: 'dict-fr-fr',
    name: 'French (France)',
    nativeName: 'Français (France)',
    shortCode: 'FR',
    builtIn: false,
    format: 'hunspell',
    sourceName: 'wooorm / Dicollecte',
    license: 'MPL-2.0',
    repoUrl: 'https://github.com/wooorm/dictionaries/tree/main/dictionaries/fr',
    sizeLabel: '~1.4 MB',
    wordCountEstimate: 95000,
    sources: {
      affUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/fr/index.aff',
      dicUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/fr/index.dic',
    },
  },
  {
    id: 'de-DE',
    pluginId: 'dict-de-de',
    name: 'German (Germany)',
    nativeName: 'Deutsch (Deutschland)',
    shortCode: 'DE',
    builtIn: false,
    format: 'hunspell',
    sourceName: 'wooorm / igerman98',
    license: 'GPL-2.0 / GPL-3.0',
    repoUrl: 'https://github.com/wooorm/dictionaries/tree/main/dictionaries/de',
    sizeLabel: '~1.1 MB',
    wordCountEstimate: 89000,
    sources: {
      affUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/de/index.aff',
      dicUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/de/index.dic',
    },
  },
  {
    id: 'ja-JP',
    pluginId: 'dict-ja-jp',
    name: 'Japanese',
    nativeName: '日本語 (Japanese)',
    shortCode: 'JP',
    builtIn: false,
    format: 'wordlist',
    sourceName: 'open-dict-data / IPADIC',
    license: 'NAIST-IPADIC / Open Data',
    repoUrl: 'https://github.com/open-dict-data/ipa-dict',
    sizeLabel: '~6.8 MB',
    wordCountEstimate: 120000,
    sources: {
      wordlistUrl: 'https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/ja.txt',
    },
  },
  {
    id: 'zh-CN',
    pluginId: 'dict-zh-cn',
    name: 'Simplified Chinese',
    nativeName: '简体中文 (Simplified Chinese)',
    shortCode: 'CN',
    builtIn: false,
    format: 'wordlist',
    sourceName: 'fxsjy / Jieba & CC-CEDICT IPA',
    license: 'MIT',
    repoUrl: 'https://github.com/fxsjy/jieba',
    sizeLabel: '~5.0 MB',
    wordCountEstimate: 349000,
    sources: {
      wordlistUrl: 'https://raw.githubusercontent.com/fxsjy/jieba/master/jieba/dict.txt',
      fallbackWordlistUrl:
        'https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/zh_hans.txt',
    },
  },
];

export const PROOFING_LANGUAGE_MAP = new Map<ProofingLanguageId, ProofingLanguageDef>(
  PROOFING_LANGUAGES.map((l) => [l.id, l])
);

export const PLUGIN_TO_LANGUAGE_MAP = new Map<string, ProofingLanguageDef>(
  PROOFING_LANGUAGES.map((l) => [l.pluginId, l])
);

export function getProofingLanguageDef(langId: string): ProofingLanguageDef {
  return (
    PROOFING_LANGUAGE_MAP.get(langId as ProofingLanguageId) ||
    PROOFING_LANGUAGES[0]
  );
}

export function normalizeProofingLanguageId(input: string): ProofingLanguageId {
  if (PROOFING_LANGUAGE_MAP.has(input as ProofingLanguageId)) {
    return input as ProofingLanguageId;
  }
  const lower = (input || '').toLowerCase();
  const byName = PROOFING_LANGUAGES.find(
    (l) => l.name.toLowerCase() === lower || l.nativeName.toLowerCase() === lower
  );
  return byName ? byName.id : 'en-US';
}

export function isProofingLanguageUnlocked(
  langId: ProofingLanguageId,
  installedPlugins: Record<string, { enabled: boolean }>
): boolean {
  const def = PROOFING_LANGUAGE_MAP.get(langId);
  if (!def) return false;
  if (def.builtIn) return true;
  return Boolean(installedPlugins[def.pluginId]?.enabled);
}

export function isDictionaryPluginDownloaded(
  langId: ProofingLanguageId,
  installedPlugins: Record<string, { enabled: boolean }>
): boolean {
  const def = PROOFING_LANGUAGE_MAP.get(langId);
  if (!def) return false;
  return Boolean(installedPlugins[def.pluginId]);
}

export function parseWordlistEntries(rawText: string): string[] {
  if (!rawText) return [];
  const words: string[] = [];
  const lines = rawText.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#')) continue;
    const sepIdx = line.search(/[\t ]/);
    const token = sepIdx === -1 ? line : line.slice(0, sepIdx);
    if (token && token.length <= 40) {
      words.push(token);
    }
  }
  return words;
}

const DB_NAME = 'signet_word_dictionaries_v1';
const STORE_NAME = 'dicts';
const memoryFallbackCache = new Map<ProofingLanguageId, StoredDictionaryPayload>();

function openDictDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'langId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveStoredDictionary(payload: StoredDictionaryPayload): Promise<void> {
  memoryFallbackCache.set(payload.langId, payload);
  const db = await openDictDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(payload);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function loadStoredDictionary(
  langId: ProofingLanguageId
): Promise<StoredDictionaryPayload | null> {
  const mem = memoryFallbackCache.get(langId);
  if (mem) return mem;
  const db = await openDictDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(langId);
      req.onsuccess = () => {
        const res = (req.result as StoredDictionaryPayload | undefined) || null;
        if (res) memoryFallbackCache.set(langId, res);
        db.close();
        resolve(res);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function deleteStoredDictionary(langId: ProofingLanguageId): Promise<void> {
  memoryFallbackCache.delete(langId);
  const db = await openDictDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(langId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

const segmenterCache = new Map<string, any>();

export function tokenizeWordsForLanguage(
  text: string,
  langId: ProofingLanguageId
): { word: string; index: number }[] {
  if (!text) return [];
  const results: { word: string; index: number }[] = [];

  if (langId === 'ja-JP' || langId === 'zh-CN') {
    const locale = langId === 'ja-JP' ? 'ja' : 'zh-Hans';
    if (typeof Intl !== 'undefined' && typeof (Intl as any).Segmenter === 'function') {
      let segmenter = segmenterCache.get(locale);
      if (!segmenter) {
        segmenter = new (Intl as any).Segmenter(locale, { granularity: 'word' });
        segmenterCache.set(locale, segmenter);
      }
      for (const seg of segmenter.segment(text)) {
        if (!seg.isWordLike) continue;
        const word = seg.segment.trim();
        if (!word || /^\d+$/.test(word)) continue;
        results.push({ word, index: seg.index });
      }
      return results;
    }
  }

  const unicodeWordRegex = /[\p{L}\p{M}]+(?:['’\u200D-][\p{L}\p{M}]+)*/gu;
  let match: RegExpExecArray | null;
  while ((match = unicodeWordRegex.exec(text)) !== null) {
    const word = match[0];
    if (word.length < 2) continue;
    results.push({ word, index: match.index });
  }
  return results;
}
