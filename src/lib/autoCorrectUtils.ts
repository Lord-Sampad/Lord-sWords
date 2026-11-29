export interface AutoCorrectRuleLike {
  trigger: string;
  replacement: string;
  enabled?: boolean;
  matchCase?: boolean;
}

export interface AutoCorrectMatchResult {
  trigger: string;
  replacement: string;
  startOffset: number;
  endOffset: number;
}

/** Matches space, tab, newline, or standard punctuation at the end of an input chunk */
export const AUTOCORRECT_DELIMITER_REGEX = /[\s.,!?;:)\]}"'\u201D\u2019]$/;

interface RuleLookupCache {
  exactMap: Map<string, AutoCorrectRuleLike>;
  ciMap: Map<string, AutoCorrectRuleLike>;
}

const ruleCache = new WeakMap<AutoCorrectRuleLike[], RuleLookupCache>();

function getRuleLookup(rules: AutoCorrectRuleLike[]): RuleLookupCache {
  const cached = ruleCache.get(rules);
  if (cached) return cached;

  const exactMap = new Map<string, AutoCorrectRuleLike>();
  const ciMap = new Map<string, AutoCorrectRuleLike>();
  for (const r of rules) {
    if (!r || r.enabled === false) continue;
    const trig = r.trigger?.trim();
    if (!trig || !r.replacement) continue;
    if (!exactMap.has(trig)) {
      exactMap.set(trig, r);
    }
    if (!r.matchCase) {
      const lower = trig.toLowerCase();
      if (!ciMap.has(lower)) {
        ciMap.set(lower, r);
      }
    }
  }
  const entry = { exactMap, ciMap };
  ruleCache.set(rules, entry);
  return entry;
}

function applySmartCase(typedToken: string, rule: AutoCorrectRuleLike): string {
  const rep = rule.replacement;
  if (rule.matchCase || !rep || rep.includes('\n')) return rep;
  const firstTyped = typedToken[0];
  const firstRep = rep[0];
  if (
    firstTyped &&
    firstRep &&
    firstTyped !== firstTyped.toLowerCase() &&
    firstTyped === firstTyped.toUpperCase() &&
    firstRep !== firstRep.toUpperCase() &&
    firstRep === firstRep.toLowerCase()
  ) {
    return firstRep.toUpperCase() + rep.slice(1);
  }
  return rep;
}

/**
 * Given the text immediately before a delimiter (space/punctuation/Enter),
 * extracts the last non-whitespace token (and optionally strips leading opening
 * brackets/quotes like `"btw` or `(btw`) and matches it against AutoCorrect rules.
 */
export function findAutoCorrectMatch(
  textBeforeDelimiter: string,
  rules: AutoCorrectRuleLike[]
): AutoCorrectMatchResult | null {
  if (!textBeforeDelimiter || !rules || rules.length === 0) return null;

  const { exactMap, ciMap } = getRuleLookup(rules);
  if (exactMap.size === 0 && ciMap.size === 0) return null;

  // Walk backwards until whitespace to capture symbols like "(c)" or "-->" as well as words
  let tokenStart = textBeforeDelimiter.length;
  while (tokenStart > 0 && !/\s/.test(textBeforeDelimiter[tokenStart - 1])) {
    tokenStart--;
  }

  const rawToken = textBeforeDelimiter.slice(tokenStart);
  if (!rawToken) return null;

  // 1. Exact/CI match on full token (handles "(c)", "-->", "btw", etc.)
  let matchedRule = exactMap.get(rawToken) || ciMap.get(rawToken.toLowerCase());
  if (matchedRule) {
    return {
      trigger: rawToken,
      replacement: applySmartCase(rawToken, matchedRule),
      startOffset: tokenStart,
      endOffset: textBeforeDelimiter.length,
    };
  }

  // 2. If preceded by opening quote/bracket (e.g. `"btw` or `(teh`), match the inner word
  let innerOffset = 0;
  while (innerOffset < rawToken.length && /[(\[{"'\u201C\u2018]/.test(rawToken[innerOffset])) {
    innerOffset++;
  }
  if (innerOffset > 0 && innerOffset < rawToken.length) {
    const innerToken = rawToken.slice(innerOffset);
    matchedRule = exactMap.get(innerToken) || ciMap.get(innerToken.toLowerCase());
    if (matchedRule) {
      return {
        trigger: innerToken,
        replacement: applySmartCase(innerToken, matchedRule),
        startOffset: tokenStart + innerOffset,
        endOffset: textBeforeDelimiter.length,
      };
    }
  }

  return null;
}

/**
 * Parses imported rules from JSON (array or key/value map) or line-delimited text
 * (`trigger -> replacement`, `trigger => replacement`, `trigger = replacement`, TSV, or CSV).
 */
export function parseImportedAutoCorrectRules(rawText: string): AutoCorrectRuleLike[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((r) => r && typeof r.trigger === 'string' && typeof r.replacement === 'string')
          .map((r) => ({
            trigger: r.trigger.trim(),
            replacement: r.replacement,
            enabled: r.enabled !== false,
            matchCase: Boolean(r.matchCase),
          }))
          .filter((r) => r.trigger.length > 0 && r.replacement.length > 0);
      }
      if (parsed && typeof parsed === 'object') {
        return Object.entries(parsed)
          .filter(([k, v]) => typeof k === 'string' && typeof v === 'string' && k.trim().length > 0 && v.length > 0)
          .map(([k, v]) => ({ trigger: k.trim(), replacement: v as string, enabled: true }));
      }
    } catch {
      // Fall through to line-based parser
    }
  }

  const out: AutoCorrectRuleLike[] = [];
  const lines = trimmed.split(/\r?\n/);
  for (const line of lines) {
    const clean = line.trim();
    if (!clean || clean.startsWith('#') || clean.startsWith('//')) continue;

    let sepMatch = clean.match(/^(.+?)\s*(?:->|=>|→|\t|=)\s*(.+)$/);
    if (!sepMatch) {
      // Simple CSV `trigger,replacement` fallback when there's a comma
      const commaIdx = clean.indexOf(',');
      if (commaIdx > 0 && commaIdx < clean.length - 1) {
        const left = clean.slice(0, commaIdx).trim().replace(/^"(.*)"$/, '$1');
        const right = clean.slice(commaIdx + 1).trim().replace(/^"(.*)"$/, '$1');
        if (left && right && left.toLowerCase() !== 'trigger') {
          out.push({ trigger: left, replacement: right.replace(/\\n/g, '\n'), enabled: true });
        }
      }
      continue;
    }

    const trigger = sepMatch[1].trim();
    const replacement = sepMatch[2].replace(/\\n/g, '\n');
    if (trigger && replacement) {
      out.push({ trigger, replacement, enabled: true });
    }
  }
  return out;
}
