export const PLUGIN_META = {
  id: 'dict-ja-jp',
  name: 'Japanese Proofing Lexicon',
  version: '1.0.0',
  languageCode: 'ja-JP',
  format: 'wordlist',
  sourceName: 'open-dict-data / IPADIC',
  license: 'NAIST-IPADIC / Open Data',
  sources: {
    wordlistUrl: 'https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/ja.txt',
  },
};

function parseTokens(raw) {
  const words = [];
  for (const rawLine of String(raw || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.search(/[\t ]/);
    const tok = idx === -1 ? line : line.slice(0, idx);
    if (tok && tok.length <= 40) words.push(tok);
  }
  return words;
}

export async function downloadDictionary(onProgress, overrides) {
  const src = { ...PLUGIN_META.sources, ...(overrides || {}) };
  onProgress?.(45, 'Downloading Japanese open-source IPADIC lexicon...');
  const res = await fetch(src.wordlistUrl);
  if (!res.ok) throw new Error(`Failed fetching Japanese lexicon (${res.status})`);
  const text = await res.text();
  onProgress?.(82, 'Indexing Japanese entries...');
  const words = parseTokens(text);

  return {
    langId: PLUGIN_META.languageCode,
    pluginId: PLUGIN_META.id,
    format: PLUGIN_META.format,
    words,
    byteSize: text.length,
  };
}

export function activate() {
  return { ...PLUGIN_META, downloadDictionary, dispose() {} };
}
