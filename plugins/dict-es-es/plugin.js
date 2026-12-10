export const PLUGIN_META = {
  id: 'dict-es-es',
  name: 'Spanish (Spain) Dictionary',
  version: '1.0.0',
  languageCode: 'es-ES',
  format: 'hunspell',
  sourceName: 'wooorm / RLA-ES',
  license: 'GPL-3.0 / LGPL-3.0 / MPL-1.1',
  sources: {
    affUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/es/index.aff',
    dicUrl: 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/es/index.dic',
  },
};

export async function downloadDictionary(onProgress, overrides) {
  const src = { ...PLUGIN_META.sources, ...(overrides || {}) };
  onProgress?.(35, 'Downloading Spanish (Spain) affix rules...');
  const affRes = await fetch(src.affUrl);
  if (!affRes.ok) throw new Error(`Failed fetching .aff (${affRes.status})`);
  const affText = await affRes.text();

  onProgress?.(68, 'Downloading Spanish (Spain) Hunspell wordlist...');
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
