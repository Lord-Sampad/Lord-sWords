export const PLUGIN_META = {
  id: 'dict-en-us',
  name: 'English (US) Extended Dictionary',
  version: '1.0.0',
  languageCode: 'en-US',
  format: 'hunspell',
  sourceName: 'wooorm / SCOWL en_US',
  license: 'MIT & BSD',
  sources: {
    affUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/en/index.aff',
    dicUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/en/index.dic',
  },
};

export async function downloadDictionary(onProgress, overrides) {
  const src = { ...PLUGIN_META.sources, ...(overrides || {}) };
  onProgress?.(35, 'Downloading English (US) affix rules...');
  const affRes = await fetch(src.affUrl);
  if (!affRes.ok) throw new Error(`Failed fetching .aff (${affRes.status})`);
  const affText = await affRes.text();

  onProgress?.(68, 'Downloading English (US) Hunspell wordlist...');
  const dicRes = await fetch(src.dicUrl);
  if (!dicRes.ok) throw new Error(`Failed fetching .dic (${dicRes.status})`);
  const dicText = await dicRes.text();

  return {
    langId: PLUGIN_META.languageCode,
    pluginId: PLUGIN_META.id,
    format: PLUGIN_META.format,
    affText,
    dicText,
    byteSize: affText.length + dicText.length,
  };
}

export function activate() {
  return { ...PLUGIN_META, downloadDictionary, dispose() {} };
}
