export const PLUGIN_META = {
  id: 'dict-zh-cn',
  name: 'Simplified Chinese Proofing Lexicon',
  version: '1.0.0',
  languageCode: 'zh-CN',
  format: 'wordlist',
  sourceName: 'fxsjy / Jieba & CC-CEDICT IPA',
  license: 'MIT',
  sources: {
    wordlistUrl: 'https://raw.githubusercontent.com/fxsjy/jieba/master/jieba/dict.txt',
    fallbackWordlistUrl:
      'https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/zh_hans.txt',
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
  onProgress?.(45, 'Downloading Simplified Chinese Jieba open-source lexicon...');
  let res = await fetch(src.wordlistUrl);
  if (!res.ok && src.fallbackWordlistUrl) {
    res = await fetch(src.fallbackWordlistUrl);
  }
  if (!res.ok) throw new Error(`Failed fetching Chinese lexicon (${res.status})`);
  const text = await res.text();
  onProgress?.(82, 'Indexing Simplified Chinese vocabulary...');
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
