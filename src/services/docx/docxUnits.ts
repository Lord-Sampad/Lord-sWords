export const TWIPS_PER_INCH = 1440;
export const PX_PER_INCH = 96;

export function twipsToPx(twips: number): number {
  return (twips * PX_PER_INCH) / TWIPS_PER_INCH;
}

export function pxToTwips(px: number): number {
  return (px * TWIPS_PER_INCH) / PX_PER_INCH;
}

export function ptToPx(pt: number): number {
  return (pt * 96) / 72;
}

export function pxToPt(px: number): number {
  return (px * 72) / 96;
}

export function getPageDimensionsPx(
  size: string,
  orientation: 'portrait' | 'landscape'
): { width: number; height: number } {
  let w_twips = 11906; // A4 default
  let h_twips = 16838;

  switch (size.toLowerCase()) {
    case 'letter':
      w_twips = 12240;
      h_twips = 15840;
      break;
    case 'legal':
      w_twips = 12240;
      h_twips = 20160;
      break;
    case 'executive':
      w_twips = 10440;
      h_twips = 15120;
      break;
    case 'a5':
      w_twips = 8390;
      h_twips = 11906;
      break;
    case 'a3':
      w_twips = 16838;
      h_twips = 23812;
      break;
    case 'b5':
      w_twips = 10006;
      h_twips = 14173;
      break;
    case 'a4':
    default:
      w_twips = 11906;
      h_twips = 16838;
      break;
  }

  if (orientation === 'landscape') {
    const temp = w_twips;
    w_twips = h_twips;
    h_twips = temp;
  }

  return {
    width: Math.round(twipsToPx(w_twips) * 10) / 10,
    height: Math.round(twipsToPx(h_twips) * 10) / 10,
  };
}

let measureCanvas: HTMLCanvasElement | null = null;
let measureCtx: CanvasRenderingContext2D | null = null;
let currentFontString = '';

// High-performance text measurement cache (LRU-like cap)
const textMeasureCache = new Map<string, number>();
const MAX_MEASURE_CACHE_SIZE = 15000;

export function clearMeasureTextCache(): void {
  textMeasureCache.clear();
  currentFontString = '';
}

export function cleanFontFamily(font: string): string {
  if (!font) return 'Calibri';
  return font.replace(/\s*\([^)]*\)/g, '').trim() || 'Calibri';
}

export function measureText(
  text: string,
  fontFamily: string,
  fontSizePt: number,
  bold: boolean = false,
  italic: boolean = false
): number {
  if (!text) return 0;
  if (typeof window === 'undefined') return text.length * 8;

  const boldStr = bold ? 'bold ' : '';
  const italicStr = italic ? 'italic ' : '';
  const cleanFamily = cleanFontFamily(fontFamily);
  const fontSizePx = ptToPx(fontSizePt);
  const fontKey = `${boldStr}${italicStr}${fontSizePx}px "${cleanFamily}"`;

  const cacheKey = `${text}\0${fontKey}`;
  const cached = textMeasureCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  if (!measureCanvas) {
    measureCanvas = document.createElement('canvas');
    measureCtx = measureCanvas.getContext('2d');
  }
  if (!measureCtx) return text.length * 8;

  const fullFont = `${boldStr}${italicStr}${fontSizePx}px "${cleanFamily}", Calibri, "Noto Sans Bengali", "Nirmala UI", "Vrinda", "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", "Cambria Math", "Segoe UI", sans-serif`;
  if (currentFontString !== fullFont) {
    measureCtx.font = fullFont;
    currentFontString = fullFont;
  }

  const width = measureCtx.measureText(text).width;

  if (textMeasureCache.size >= MAX_MEASURE_CACHE_SIZE) {
    // Incremental eviction preserves warm cache hit rate instead of stalling layout on full clear
    let removed = 0;
    for (const k of textMeasureCache.keys()) {
      textMeasureCache.delete(k);
      if (++removed >= 3000) break;
    }
  }
  textMeasureCache.set(cacheKey, width);

  return width;
}
