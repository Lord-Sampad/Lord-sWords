import '@fontsource/noto-sans-bengali/400.css';
import '@fontsource/noto-sans-bengali/700.css';
import '@fontsource/noto-serif-bengali/400.css';
import '@fontsource/noto-serif-bengali/700.css';
import '@fontsource/hind-siliguri/400.css';
import '@fontsource/hind-siliguri/700.css';
import '@fontsource/tiro-bangla/400.css';
import '@fontsource/anek-bangla/400.css';
import '@fontsource/anek-bangla/700.css';
import '@fontsource/baloo-da-2/400.css';
import '@fontsource/baloo-da-2/700.css';
import '@fontsource/galada/400.css';
import '@fontsource/mina/400.css';
import '@fontsource/mina/700.css';

import { clearMeasureTextCache } from '../../services/docx/docxUnits';
import { TauriDocxService } from '../../services/tauriDocxService';

export const OFFLINE_BANGLA_FONT_FAMILIES = [
  'Noto Sans Bengali',
  'Noto Serif Bengali',
  'Hind Siliguri',
  'Tiro Bangla',
  'Anek Bangla',
  'Baloo Da 2',
  'Galada',
  'Mina',
] as const;

let fontsWarmed = false;

/**
 * Ensures all @fontsource Bangla WOFF2 faces are loaded into the browser font cache,
 * then invalidates Canvas text width measurements and triggers a layout refresh.
 */
export async function ensureBanglaFontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.allSettled(
      OFFLINE_BANGLA_FONT_FAMILIES.flatMap((fam) => [
        document.fonts.load(`16px "${fam}"`),
        document.fonts.load(`bold 16px "${fam}"`),
      ])
    );
    await document.fonts.ready;
    if (!fontsWarmed) {
      fontsWarmed = true;
      clearMeasureTextCache();
      try {
        TauriDocxService.getEngine().refreshLayout();
      } catch {}
    }
  } catch {}
}
