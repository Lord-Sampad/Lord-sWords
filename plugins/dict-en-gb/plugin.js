export const PLUGIN_META = {
  id: 'dict-en-gb',
  name: 'English (UK) Dictionary',
  version: '1.0.0',
  languageCode: 'en-GB',
  format: 'hunspell',
  sourceName: 'wooorm / Marco Pinto & SCOWL',
  license: 'MIT / BSD / LGPL',
  sources: {
    affUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/en-GB/index.aff',
    dicUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/en-GB/index.dic',
  },
};

export async function downloadDictionary(onProgress, overrides) {
  const src = { ...PLUGIN_META.sources, ...(overrides || {}) };
  onProgress?.(35, 'Downloading English (UK) affix rules...');
  const affRes = await fetch(src.affUrl);
  if (!affRes.ok) throw new Error(`Failed fetching .aff (${affRes.status})`);
  const affText = await affRes.text();

  onProgress?.(68, 'Downloading English (UK) Hunspell wordlist...');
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
