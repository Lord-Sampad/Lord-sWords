export const PLUGIN_META = {
  id: 'dict-bn',
  name: 'Bangla (Bengali) Dictionary',
  version: '1.0.0',
  languageCode: 'bn-BD',
  format: 'hunspell',
  sourceName: 'LibreOffice / Ankur bn_BD',
  license: 'GPL-2.0+',
  sources: {
    affUrl: 'https://raw.githubusercontent.com/LibreOffice/dictionaries/master/bn_BD/bn_BD.aff',
    dicUrl: 'https://raw.githubusercontent.com/LibreOffice/dictionaries/master/bn_BD/bn_BD.dic',
  },
};

export async function downloadDictionary(onProgress, overrides) {
  const src = { ...PLUGIN_META.sources, ...(overrides || {}) };
  onProgress?.(35, 'Downloading Bangla (বাংলা) affix rules...');
  const affRes = await fetch(src.affUrl);
  if (!affRes.ok) throw new Error(`Failed fetching .aff (${affRes.status})`);
  const affText = await affRes.text();

  onProgress?.(68, 'Downloading Bangla (বাংলা) Hunspell wordlist...');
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
