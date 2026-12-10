/**
 * Signet Word Plugin: Curly Templates (v1.0.0)
 * Downloaded dynamically from GitHub and executed by the Signet Word Plugin Runtime.
 */

export const PLUGIN_META = {
  id: 'curly-templates',
  name: 'Curly Templates',
  version: '1.0.0',
};

const TAG_NAME_RE = /^[a-zA-Z_][a-zA-Z0-9_.-]*$/;
const RESERVED_TOKENS = new Set(['#else', '/if']);

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Strips standalone wrapper <p> tags around control tokens like <p>{#if ...}</p>
 * so conditional blocks evaluate cleanly across both inline and block-level layouts.
 */
function normalizeHtmlControlBlocks(html) {
  return String(html || '')
    .replace(/<p[^>]*>\s*(\{#if\b[^}]*\})\s*<\/p>/gi, '$1')
    .replace(/<p[^>]*>\s*(\{#else\})\s*<\/p>/gi, '$1')
    .replace(/<p[^>]*>\s*(\{\/if\})\s*<\/p>/gi, '$1');
}

/**
 * Extracts all unique curly {tag} names and IF-ELSE condition tags from text or HTML.
 */
export function extractCurlyTags(input) {
  if (!input || typeof input !== 'string') return [];
  const found = [];
  const seen = new Set();

  const addTag = (raw) => {
    const clean = String(raw || '').trim();
    if (!clean || !TAG_NAME_RE.test(clean) || RESERVED_TOKENS.has(clean)) return;
    if (!seen.has(clean)) {
      seen.add(clean);
      found.push(clean);
    }
  };

  const scanText = (source) => {
    // Scan IF conditions first so condition-only tags are also surfaced in the Task Pane
    const ifRegex = /\{#if\s+([^}]+)\}/gi;
    let m;
    while ((m = ifRegex.exec(source)) !== null) {
      const parsed = parseConditionExpression(decodeHtmlEntities(m[1]));
      if (parsed?.field) addTag(parsed.field);
    }

    // Scan regular {{TagName}} tokens
    const tagRegex = /\{\{([a-zA-Z_][a-zA-Z0-9_.-]*)\}\}/g;
    while ((m = tagRegex.exec(source)) !== null) {
      addTag(m[1]);
    }
  };

  scanText(input);
  // Also scan with inline HTML tags stripped (e.g. split <span> runs inside {{TagName}}),
  // preserving block boundaries so adjacent paragraphs do not merge.
  const normalizedPlain = decodeHtmlEntities(
    input
      .replace(/<\/(p|div|li|tr|td|th|h[1-6]|blockquote)[^>]*>|<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  );
  if (normalizedPlain !== input) {
    scanText(normalizedPlain);
  }

  return found;
}

export function parseConditionExpression(rawExpr) {
  const expr = decodeHtmlEntities(String(rawExpr || '').trim());
  if (!expr) return null;

  // Unary operators: "Field is_empty" / "Field not_empty" / "Field is_true" / "Field is_false"
  const unaryMatch = expr.match(
    /^([a-zA-Z_][a-zA-Z0-9_.-]*)\s+(is_empty|not_empty|is_blank|not_blank|is_true|is_false)$/i
  );
  if (unaryMatch) {
    return {
      field: unaryMatch[1],
      op: unaryMatch[2].toLowerCase(),
      value: '',
    };
  }

  // Binary operators: ==, !=, >=, <=, >, <, contains, not_contains
  const binMatch = expr.match(
    /^([a-zA-Z_][a-zA-Z0-9_.-]*)\s*(==|!=|>=|<=|>|<|contains|not_contains)\s*(.+)$/i
  );
  if (binMatch) {
    let val = binMatch[3].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    return {
      field: binMatch[1],
      op: binMatch[2].toLowerCase(),
      value: val,
    };
  }

  // Shorthand truthiness: {#if IsVIP}
  if (TAG_NAME_RE.test(expr)) {
    return { field: expr, op: 'is_true', value: '' };
  }

  return null;
}

export function evaluateCurlyCondition(rawExpr, values = {}) {
  const parsed = typeof rawExpr === 'string' ? parseConditionExpression(rawExpr) : rawExpr;
  if (!parsed) return false;

  const lookupKey = Object.keys(values).find(
    (k) => k.toLowerCase() === parsed.field.toLowerCase()
  );
  const rawFieldVal = lookupKey ? values[lookupKey] : '';
  const strVal = String(rawFieldVal ?? '').trim();
  const cmpStr = String(parsed.value ?? '').trim();

  switch (parsed.op) {
    case 'is_empty':
    case 'is_blank':
      return strVal.length === 0;
    case 'not_empty':
    case 'not_blank':
      return strVal.length > 0;
    case 'is_true':
      return (
        strVal.length > 0 &&
        !['false', '0', 'no', 'off', 'null', 'undefined'].includes(strVal.toLowerCase())
      );
    case 'is_false':
      return (
        strVal.length === 0 ||
        ['false', '0', 'no', 'off', 'null', 'undefined'].includes(strVal.toLowerCase())
      );
    case '==':
      return strVal.toLowerCase() === cmpStr.toLowerCase();
    case '!=':
      return strVal.toLowerCase() !== cmpStr.toLowerCase();
    case 'contains':
      return strVal.toLowerCase().includes(cmpStr.toLowerCase());
    case 'not_contains':
      return !strVal.toLowerCase().includes(cmpStr.toLowerCase());
    case '>':
    case '<':
    case '>=':
    case '<=': {
      const a = parseFloat(strVal.replace(/[^0-9.-]/g, ''));
      const b = parseFloat(cmpStr.replace(/[^0-9.-]/g, ''));
      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        if (parsed.op === '>') return a > b;
        if (parsed.op === '<') return a < b;
        if (parsed.op === '>=') return a >= b;
        return a <= b;
      }
      if (parsed.op === '>') return strVal > cmpStr;
      if (parsed.op === '<') return strVal < cmpStr;
      if (parsed.op === '>=') return strVal >= cmpStr;
      return strVal <= cmpStr;
    }
    default:
      return false;
  }
}

/**
 * Resolves innermost {#if ...}...{#else}...{/if} blocks iteratively so nested IF-ELSE works cleanly.
 */
function resolveIfElseBlocks(input, values) {
  let out = String(input || '');
  // Match innermost {#if expr}...{/if} without nested {#if inside
  const blockRegex = /\{#if\s+([^}]+)\}((?:(?!\{#if\b)[\s\S])*?)\{\/if\}/i;
  let guard = 0;
  while (blockRegex.test(out) && guard < 100) {
    guard++;
    out = out.replace(blockRegex, (_full, expr, body) => {
      const elseSplit = body.split(/\{#else\}/i);
      const thenBranch = elseSplit[0] ?? '';
      const elseBranch = elseSplit.length > 1 ? elseSplit.slice(1).join('{#else}') : '';
      return evaluateCurlyCondition(expr, values) ? thenBranch : elseBranch;
    });
  }
  return out;
}

function applyTagTextTransform(val, fmt) {
  if (!val || !fmt?.textTransform) return val;
  switch (fmt.textTransform) {
    case 'uppercase':
      return val.toUpperCase();
    case 'lowercase':
      return val.toLowerCase();
    case 'capitalize':
      return val.replace(/\b\w/g, (c) => c.toUpperCase());
    default:
      return val;
  }
}

function wrapFormattedHtmlValue(escapedHtml, fmt) {
  if (!fmt) return escapedHtml;
  let out = escapedHtml;
  const styles = [];
  if (fmt.color) styles.push(`color: ${fmt.color}`);
  if (fmt.highlightColor) styles.push(`background-color: ${fmt.highlightColor}`);
  if (fmt.fontSize) styles.push(`font-size: ${fmt.fontSize}pt`);
  if (styles.length > 0) {
    out = `<span style="${styles.join('; ')};">${out}</span>`;
  }
  if (fmt.underline) out = `<u>${out}</u>`;
  if (fmt.italic) out = `<em>${out}</em>`;
  if (fmt.bold) out = `<strong>${out}</strong>`;
  return out;
}

/**
 * Evaluates IF-ELSE blocks and fills all {{tags}} in plain text or HTML document content.
 */
export function renderCurlyTemplate(input, values = {}, options = {}) {
  const isHtml = options.isHtml !== undefined ? Boolean(options.isHtml) : /<[a-z][\s\S]*>/i.test(input || '');
  let processed = isHtml ? normalizeHtmlControlBlocks(input) : String(input || '');

  // Merge lookup map case-insensitively
  const lowerLookup = new Map();
  for (const [k, v] of Object.entries(values || {})) {
    lowerLookup.set(String(k).toLowerCase(), v == null ? '' : String(v));
  }

  const formatLookup = new Map();
  for (const [k, v] of Object.entries(options.tagFormats || {})) {
    if (v && typeof v === 'object') {
      formatLookup.set(String(k).toLowerCase(), v);
    }
  }

  processed = resolveIfElseBlocks(processed, values);

  processed = processed.replace(/\{\{([a-zA-Z_][a-zA-Z0-9_.-]*)\}\}/g, (match, tagName) => {
    const keyLower = tagName.toLowerCase();
    if (!lowerLookup.has(keyLower)) {
      return options.keepMissing ? match : '';
    }
    const fmt = formatLookup.get(keyLower);
    const rawVal = applyTagTextTransform(lowerLookup.get(keyLower) ?? '', fmt);
    if (!isHtml) return rawVal;
    const htmlVal = escapeHtml(rawVal).replace(/\r?\n/g, '<br/>');
    return wrapFormattedHtmlValue(htmlVal, fmt);
  });

  return processed;
}

export function formatIfElseToken(field, op, compareValue, thenText, elseText) {
  const cleanField = String(field || 'Field').trim().replace(/[^a-zA-Z0-9_.-]/g, '') || 'Field';
  const cleanVal = String(compareValue ?? '').replace(/"/g, "'");
  const isUnary = ['is_empty', 'not_empty', 'is_blank', 'not_blank', 'is_true', 'is_false'].includes(op);
  const expr = isUnary ? `${cleanField} ${op}` : `${cleanField} ${op || '=='} "${cleanVal}"`;
  const hasElse = String(elseText ?? '').length > 0;
  return hasElse
    ? `{#if ${expr}}${thenText || ''}{#else}${elseText}{/if}`
    : `{#if ${expr}}${thenText || ''}{/if}`;
}

export function resolveFilenamePattern(pattern, values = {}, options = {}) {
  const spaceMode = options.spaceMode || 'underscore';
  const fallbackName = options.fallbackName || 'Filled_Document';
  const now = new Date();
  const isoDate = now.toISOString().slice(0, 10);

  const merged = {
    Title: options.documentTitle || 'Document',
    DocumentTitle: options.documentTitle || 'Document',
    Date: isoDate,
    Index: options.recordIndex !== undefined ? String(options.recordIndex + 1) : '1',
    ...values,
  };

  let resolved = renderCurlyTemplate(pattern || '{{Title}}_{{Date}}', merged, {
    isHtml: false,
    keepMissing: false,
  }).trim();

  if (!resolved) resolved = fallbackName;

  // Strip extension if user typed one so caller controls extension cleanly
  resolved = resolved.replace(/\.(docx|pdf|odt|html|txt)$/i, '');

  // Sanitize invalid Windows/POSIX filename chars
  resolved = resolved.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_');

  if (spaceMode === 'underscore') {
    resolved = resolved.replace(/\s+/g, '_');
  } else if (spaceMode === 'dash') {
    resolved = resolved.replace(/\s+/g, '-');
  } else {
    resolved = resolved.replace(/\s+/g, ' ');
  }

  resolved = resolved.replace(/^[._-]+|[._-]+$/g, '');
  return resolved || fallbackName;
}

export function validateTemplateSyntax(input) {
  const text = String(input || '');
  const opens = (text.match(/\{#if\b[^}]*\}/gi) || []).length;
  const closes = (text.match(/\{\/if\}/gi) || []).length;
  const tags = extractCurlyTags(text);
  const warnings = [];
  if (opens !== closes) {
    warnings.push(`Unmatched conditional blocks: ${opens} {#if} vs ${closes} {/if}.`);
  }
  return {
    valid: warnings.length === 0,
    warnings,
    tags,
    ifBlockCount: opens,
  };
}

export function buildSampleDataset(tagDefs = [], count = 3) {
  const sampleFirstNames = ['Aarav', 'Maya', 'Liam', 'Elena'];
  const sampleCompanies = ['Northstar Labs', 'Vanguard Studio', 'Kestrel Systems', 'Bluepine Co'];
  const rows = [];
  for (let i = 0; i < count; i++) {
    const row = {};
    for (const def of tagDefs) {
      const name = typeof def === 'string' ? def : def.name;
      const type = typeof def === 'string' ? 'text' : def.type || 'text';
      const lower = name.toLowerCase();
      if (type === 'boolean' || lower.startsWith('is') || lower.startsWith('has')) {
        row[name] = i % 2 === 0 ? 'true' : 'false';
      } else if (type === 'date' || lower.includes('date')) {
        row[name] = new Date(Date.now() + i * 86400000).toISOString().slice(0, 10);
      } else if (type === 'currency' || lower.includes('amount') || lower.includes('price') || lower.includes('total')) {
        row[name] = `$${(1250 + i * 450).toFixed(2)}`;
      } else if (type === 'number' || lower.includes('num') || lower.includes('id') || lower.includes('qty')) {
        row[name] = String(1001 + i);
      } else if (lower.includes('company') || lower.includes('org')) {
        row[name] = sampleCompanies[i % sampleCompanies.length];
      } else if (lower.includes('name') || lower.includes('client')) {
        row[name] = sampleFirstNames[i % sampleFirstNames.length];
      } else {
        row[name] = `${name} ${i + 1}`;
      }
    }
    rows.push(row);
  }
  return rows;
}

export function activate(host) {
  return {
    ...PLUGIN_META,
    extractCurlyTags,
    parseConditionExpression,
    evaluateCurlyCondition,
    renderCurlyTemplate,
    formatIfElseToken,
    resolveFilenamePattern,
    validateTemplateSyntax,
    buildSampleDataset,
    onCanvasTextTransform(text, context) {
      if (!context?.isPreviewFilled) return text;
      return renderCurlyTemplate(text, context.values || {}, {
        isHtml: false,
        keepMissing: true,
        tagFormats: context.tagFormats || {},
      });
    },
    onCanvasHighlightMatch(text, context) {
      if (!text) return null;
      const isDark = Boolean(context?.isDarkCanvas);
      if (/\{#if\b|\{#else\}|\{\/if\}/i.test(text)) {
        return isDark
          ? {
              kind: 'logic',
              color: 'rgba(139, 92, 246, 0.25)',
              borderColor: 'rgba(167, 139, 250, 0.45)',
              textColor: '#DDD6FE',
            }
          : {
              kind: 'logic',
              color: 'rgba(233, 213, 255, 0.72)',
              borderColor: 'rgba(167, 139, 250, 0.45)',
              textColor: '#5B21B6',
            };
      }
      if (/\{\{[a-zA-Z_][a-zA-Z0-9_.-]*\}\}/.test(text)) {
        return isDark
          ? {
              kind: 'tag',
              color: 'rgba(217, 119, 6, 0.24)',
              borderColor: 'rgba(251, 191, 36, 0.42)',
              textColor: '#FDE68A',
            }
          : {
              kind: 'tag',
              color: 'rgba(254, 243, 199, 0.85)',
              borderColor: 'rgba(245, 158, 11, 0.35)',
              textColor: '#78350F',
            };
      }
      return null;
    },
    dispose() {
      if (host?.onDispose) host.onDispose();
    },
  };
}
