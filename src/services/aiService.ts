import { CopilotSettings, CopilotMessage } from '../store/copilotStore';

/**
 * Clean HTML or plain text tags
 */
export function stripHtml(html: string): string {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
}

export interface GenerateContentParams {
  settings: CopilotSettings;
  action: string;
  prompt: string;
  selectedText?: string;
  fullDocumentText?: string;
  tone?: string;
  persona?: string;
  history?: CopilotMessage[];
}

export interface GenerateResult {
  html: string;
  rawText: string;
  modelUsed: string;
}

/**
 * Detects whether an AI response indicates "no data" (empty document/selection or lack of proper data).
 */
export function isNoDataResponse(text?: string | null): boolean {
  if (!text) return false;
  const stripped = text
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/[`*#_]/g, '')
    .trim()
    .toLowerCase();
  if (
    stripped === 'no data' ||
    stripped === 'no data.' ||
    stripped === 'no_data' ||
    stripped === 'nodata'
  ) {
    return true;
  }
  const compact = stripped.replace(/[\s.,!?:;"'()\-—]/g, '');
  return compact === 'nodata' || compact === 'nodataprovided';
}

/**
 * Extracts only the clean corrected document text from a proofread response HTML,
 * discarding the metadata analysis cards (corrections list and tone suggestions).
 */
export function extractProofreadCleanText(html: string): string {
  if (!html) return '';

  // 1. Match the dedicated proofread-corrected-text container
  const match = html.match(/class=["'][^"']*proofread-corrected-text[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
  if (match && match[1] && match[1].trim()) {
    const cleanContent = match[1].trim();
    if (cleanContent.length > 5 && !cleanContent.includes('proofread-corrections')) {
      return cleanContent;
    }
  }

  // 2. Match after "Corrected & Polished Text" heading up to the end of container
  const headingMatch = html.match(/(?:Corrected &amp; Polished Text|Corrected & Polished Text|Polished Text)<\/h[1-6]>[\s\S]*?<div[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i);
  if (headingMatch && headingMatch[1] && headingMatch[1].trim()) {
    return headingMatch[1].trim();
  }

  // 3. Fallback: if no wrapper matched, return the HTML as-is
  return html;
}

/**
 * Converts markdown-style tables into standard OpenXML-compatible HTML tables.
 */
export function convertMarkdownTablesToHtml(text: string): string {
  if (!text || !text.includes('|')) return text;

  const lines = text.split('\n');
  const result: string[] = [];
  let tableLines: string[] = [];

  const flushTable = () => {
    if (tableLines.length >= 2) {
      const sepIdx = tableLines.findIndex((l) => /^\|?(\s*:?-+:?\s*\|?)+$/.test(l.trim()));
      if (sepIdx > 0) {
        const headerLines = tableLines.slice(0, sepIdx);
        const bodyLines = tableLines.slice(sepIdx + 1);

        const parseRow = (line: string): string[] => {
          let cleaned = line.trim();
          if (cleaned.startsWith('|')) cleaned = cleaned.slice(1);
          if (cleaned.endsWith('|')) cleaned = cleaned.slice(0, -1);
          return cleaned.split('|').map((c) => c.trim());
        };

        const headers = headerLines.map(parseRow);
        const rows = bodyLines.map(parseRow);

        let tableHtml = '<table border="1" style="border-collapse: collapse; width: 100%; margin: 12px 0;">\n';
        if (headers.length > 0) {
          tableHtml += '  <thead>\n';
          for (const hRow of headers) {
            tableHtml += '    <tr>\n';
            for (const cell of hRow) {
              tableHtml += `      <th style="border: 1px solid #CBD5E1; padding: 8px 12px; background-color: #F1F5F9; font-weight: bold; text-align: left;">${formatInline(cell)}</th>\n`;
            }
            tableHtml += '    </tr>\n';
          }
          tableHtml += '  </thead>\n';
        }
        if (rows.length > 0) {
          tableHtml += '  <tbody>\n';
          for (const rRow of rows) {
            tableHtml += '    <tr>\n';
            for (const cell of rRow) {
              tableHtml += `      <td style="border: 1px solid #CBD5E1; padding: 8px 12px;">${formatInline(cell)}</td>\n`;
            }
            tableHtml += '    </tr>\n';
          }
          tableHtml += '  </tbody>\n';
        }
        tableHtml += '</table>';
        result.push(tableHtml);
        tableLines = [];
        return;
      }
    }

    for (const l of tableLines) {
      result.push(l);
    }
    tableLines = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('|') || (trimmed.includes('|') && trimmed.endsWith('|'))) {
      tableLines.push(line);
    } else {
      if (tableLines.length > 0) {
        flushTable();
      }
      result.push(line);
    }
  }
  if (tableLines.length > 0) {
    flushTable();
  }

  return result.join('\n');
}

/**
 * Clean and normalize AI output to standard HTML suitable for insertion into the document canvas.
 */
export function cleanAiHtml(raw: string): string {
  if (!raw) return '';
  let text = raw.trim();

  // Strip markdown code fences if wrapped in ```html or ```
  if (text.startsWith('```html')) {
    text = text.replace(/^```html\s*/i, '').replace(/\s*```$/, '');
  } else if (text.startsWith('```')) {
    text = text.replace(/^```[a-z]*\s*/i, '').replace(/\s*```$/, '');
  }

  text = text.trim();

  // Convert markdown tables to standard HTML tables first
  text = convertMarkdownTablesToHtml(text);

  // If the model output already looks like HTML, return trimmed
  if (/<(p|h[1-6]|ul|ol|table|blockquote|div)[\s>]/i.test(text)) {
    return text;
  }

  // Otherwise convert standard markdown patterns (headings, bold, lists, quotes) to HTML
  const lines = text.split('\n');
  const htmlParts: string[] = [];
  let inList = false;
  let listType: 'ul' | 'ol' = 'ul';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      if (inList) {
        htmlParts.push(`</${listType}>`);
        inList = false;
      }
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      if (inList) { htmlParts.push(`</${listType}>`); inList = false; }
      htmlParts.push(`<h3>${formatInline(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      if (inList) { htmlParts.push(`</${listType}>`); inList = false; }
      htmlParts.push(`<h2>${formatInline(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      if (inList) { htmlParts.push(`</${listType}>`); inList = false; }
      htmlParts.push(`<h1>${formatInline(line.slice(2))}</h1>`);
    }
    // Blockquote
    else if (line.startsWith('> ')) {
      if (inList) { htmlParts.push(`</${listType}>`); inList = false; }
      htmlParts.push(`<blockquote><p>${formatInline(line.slice(2).trim())}</p></blockquote>`);
    }
    // Unordered List item
    else if (/^[-*]\s+/.test(line)) {
      if (!inList || listType !== 'ul') {
        if (inList) htmlParts.push(`</${listType}>`);
        htmlParts.push('<ul>');
        inList = true;
        listType = 'ul';
      }
      const itemContent = line.replace(/^[-*]\s+/, '');
      htmlParts.push(`<li>${formatInline(itemContent)}</li>`);
    }
    // Ordered List item
    else if (/^\d+\.\s+/.test(line)) {
      if (!inList || listType !== 'ol') {
        if (inList) htmlParts.push(`</${listType}>`);
        htmlParts.push('<ol>');
        inList = true;
        listType = 'ol';
      }
      const itemContent = line.replace(/^\d+\.\s+/, '');
      htmlParts.push(`<li>${formatInline(itemContent)}</li>`);
    }
    // Paragraph
    else {
      if (inList) {
        htmlParts.push(`</${listType}>`);
        inList = false;
      }
      htmlParts.push(`<p>${formatInline(line)}</p>`);
    }
  }

  if (inList) {
    htmlParts.push(`</${listType}>`);
  }

  return htmlParts.join('\n');
}

function formatInline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code style="background-color:rgba(0,0,0,0.06);padding:2px 4px;border-radius:3px;">$1</code>');
}

/**
 * Build the system and user prompt for Copilot generation based on requested action
 */
function buildPromptPayload(params: GenerateContentParams) {
  const { action, prompt, selectedText, fullDocumentText, tone = 'Professional', persona = 'general' } = params;

  let system =
    params.settings.systemInstruction ||
    'You are an expert native Microsoft Word Copilot assistant. Provide direct, beautifully structured, professionally formatted HTML snippets (using <p>, <h1>, <h2>, <h3>, <h4>, <ul>, <ol>, <li>, <strong>, <em>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <blockquote>) designed to be inserted directly into a rich text document. Return only clean HTML without wrapping in markdown code blocks like ```html.';

  // Strict data requirement: instruct model to respond strictly "no data" if no proper data or context is present
  system +=
    '\nCRITICAL DATA REQUIREMENT: If the user request or action requires source content, document context, or text to analyze, rewrite, summarize, proofread, explain, transform, or translate, but NO proper data or text is provided (for example, the document is empty, no text is selected, or only meaningless whitespace is present), you MUST respond ONLY with the exact text: no data. Do not output any apologies, polite greetings, questions, explanations, HTML markup, or markdown when there is no proper data.';

  const personaInstructions: Record<string, string> = {
    general: 'Maintain a balanced, highly capable, professional Microsoft Copilot tone.',
    executive: 'Adopt an executive leadership persona: concise, strategic, high-level, focused on ROI, milestones, and strategic value.',
    academic: 'Adopt an academic scholar persona: rigorous, analytical, formal, referencing methodologies and substantiated claims.',
    creative: 'Adopt a creative copywriter persona: engaging, dynamic rhythm, vivid phrasing, compelling storytelling.',
    legal: 'Adopt a legal and compliance specialist persona: precise, unambiguous, cautious, structured clauses and terms.',
    technical: 'Adopt a technical solutions architect persona: detailed, system-oriented, emphasizing architectural clarity, specs, and mechanics.',
  };

  const personaPrompt = persona && personaInstructions[persona]
    ? `\nPersona Directive: ${personaInstructions[persona]}`
    : '';

  system = system + personaPrompt;

  const targetText = selectedText || fullDocumentText || '';
  const contextBlock = selectedText
    ? `\n\nSelected Text Context:\n"${selectedText}"`
    : fullDocumentText
    ? `\n\nDocument Context:\n"${fullDocumentText.slice(0, 3500)}"`
    : '';

  let userPrompt = '';

  switch (action) {
    case 'draft':
      userPrompt = `Draft a comprehensive, well-structured document section on: "${prompt}".\nTone: ${tone}.${contextBlock}\nEnsure clean headings, paragraphs, and structured elements where helpful.\nIf the prompt is empty and no document context is provided, output strictly: no data`;
      break;

    case 'rewrite':
      userPrompt = `Rewrite the following text to enhance its clarity, professional flow, and impact while strictly preserving all facts, data, and conclusions.\nTone: ${tone}.\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'concise':
      userPrompt = `Make the following text significantly more concise, punchy, and direct, eliminating filler words and redundancy while strictly preserving all facts and metrics.\nTone: ${tone}.\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'elaborate':
      userPrompt = `Elaborate on the following text or outline. Expand the ideas with thoughtful context, concrete details, structured pillars, and professional depth.\nTone: ${tone}.\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'explain':
      userPrompt = `Explain the following text simply and clearly in plain English, breaking down complex concepts and avoiding unnecessary jargon.\nTone: ${tone}.\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'tone_shift':
      userPrompt = `Rewrite the following text strictly shifting its delivery style and cadence to a ${tone} tone while preserving all facts and meaning.\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'bulletize':
      userPrompt = `Convert the following text into an organized, beautifully structured bulleted list (<ul><li>...) highlighting key points with bold keywords at the start of each bullet.\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'numbered_steps':
      userPrompt = `Convert the following text into clear, sequential numbered step-by-step instructions (<ol><li>...) with clear action verbs.\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'callout':
      userPrompt = `Extract the single most critical insight from the following text and format it into a prominent callout blockquote (<blockquote><p><strong>Key Takeaway:</strong> ...</p></blockquote>).\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'faq':
      userPrompt = `Convert the core points of the following text into an engaging Q&A FAQ section with 3-4 questions (using <h4> for questions and <p> for comprehensive answers).\n\nTarget Text:\n"${targetText || prompt}"\n\nIf the target text is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'summarize':
      userPrompt = `Provide a crisp executive summary of the following document content according to the requested instruction: "${prompt || 'Executive Summary'}". Include a concise summary paragraph followed by 3-5 bulleted key takeaways.\nTone: ${tone}.\n\nContent:\n"${targetText || prompt}"\n\nIf the content is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'action_items':
      userPrompt = `Analyze the following content and extract all clear action items, deliverables, commitments, and deadlines into an organized HTML table (columns: Action Item, Assignee / Role, Priority, Target Date).\n\nContent:\n"${targetText || prompt}"\n\nIf the content is empty or no proper data is provided, output strictly: no data`;
      break;

    case 'proofread':
      userPrompt = `You are an expert native Microsoft Word Editor and master proofreader. Proofread the following text with comprehensive analysis for:
1. GRAMMATICAL ERRORS: Thoroughly identify and correct all grammatical flaws (subject-verb disagreement, tense shifts, dangling modifiers, sentence fragments, run-on sentences, pronoun agreement, preposition errors, comma splices, punctuation slips).
2. PHONETIC & HOMOPHONE ERRORS: Thoroughly identify and correct words that sound phonetically similar or identical but are semantically incorrect in context (e.g. their/there/they're, to/too/two, accept/except, affect/effect, complement/compliment, principal/principle, weather/whether, loose/lose, bare/bear, sight/site/cite, peace/piece, lead/led, stationary/stationery, past/passed, advise/advice, definitely/defiantly, then/than, ensure/insure/assure, council/counsel, etc.).
3. TONE & LINE IMPROVEMENTS: Suggest specific line-by-line enhancements to make the lines better, more compelling, structurally sound, and strictly suitable for a "${tone}" tone (persona: ${persona || 'general'}).
4. COMPLETE POLISHED TEXT: Provide the full corrected text with all grammatical and phonetic fixes and tone refinements smoothly applied.

CRITICAL OUTPUT FORMAT:
Format your entire response in beautifully structured HTML using the exact container structure below:

<div class="proofread-report">
  <!-- Section 1: Detected Corrections (Grammar & Phonetic) -->
  <div class="proofread-corrections" style="margin-bottom: 14px;">
    <h4 style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: #1e293b;">
      🔍 Detected Corrections (Grammatical &amp; Phonetic)
    </h4>
    <!-- If errors found, list each one in a card; if none, output: <p style="font-size: 11.5px; color: #16a34a; margin: 4px 0;">✓ No grammatical or phonetic errors detected.</p> -->
    <div style="display: flex; flex-direction: column; gap: 6px;">
      <!-- For each error: -->
      <div class="proofread-error-card" style="background-color: rgba(239, 68, 68, 0.05); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px; padding: 7px 10px; font-size: 11.5px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 3px;">
          <span>
            <span style="text-decoration: line-through; color: #dc2626; font-weight: 600;">[Original Text]</span>
            <span style="color: #64748b; margin: 0 4px;">➔</span>
            <strong style="color: #16a34a;">[Corrected Text]</strong>
          </span>
          <span style="font-size: 9.5px; font-weight: 700; text-transform: uppercase; background-color: #fee2e2; color: #991b1b; padding: 1px 6px; border-radius: 4px;">
            [Phonetic / Homophone | Grammar | Punctuation]
          </span>
        </div>
        <div style="color: #475569; font-size: 11px;">[Concise explanation of the error and why the correction is needed]</div>
      </div>
    </div>
  </div>

  <!-- Section 2: Tone & Line Improvement Suggestions -->
  <div class="proofread-suggestions" style="margin-bottom: 14px;">
    <h4 style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: #1e293b;">
      💡 Suggestions to Make Lines Better (${tone} Tone)
    </h4>
    <div style="display: flex; flex-direction: column; gap: 6px;">
      <!-- For each line enhancement: -->
      <div class="proofread-suggestion-card" style="background-color: rgba(14, 165, 233, 0.05); border: 1px solid rgba(14, 165, 233, 0.2); border-radius: 8px; padding: 7px 10px; font-size: 11.5px;">
        <div style="margin-bottom: 2px;">
          <span style="color: #64748b;">Original:</span> "[Original sentence / line]"
        </div>
        <div style="margin-bottom: 2px;">
          <strong style="color: #0284c7;">Suggested:</strong> "[Enhanced line suitable for ${tone} tone]"
        </div>
        <div style="color: #475569; font-size: 11px;">[Why this makes the line better and more suitable in ${tone} tone]</div>
      </div>
    </div>
  </div>

  <!-- Section 3: Full Corrected & Polished Version -->
  <div class="proofread-corrected-wrapper" style="border-top: 1px solid #e2e8f0; padding-top: 12px; margin-top: 8px;">
    <h4 style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: #1e293b;">
      ✨ Corrected &amp; Polished Text
    </h4>
    <div class="proofread-corrected-text" style="background-color: rgba(248, 250, 252, 0.85); border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; font-size: 12px; line-height: 1.6;">
      <!-- Complete corrected text verbatim with all corrections applied, in standard <p> tags -->
      <p>...</p>
    </div>
  </div>
</div>

If the text to proofread is empty or no proper data is provided, output strictly: no data.

Text to Proofread:
"${targetText || prompt}"`;
      break;

    case 'table':
      userPrompt = `Generate a comprehensive, beautifully styled HTML table for: "${prompt}". Include clear <thead> with <th> headers and structured <tbody> with <td> cells.${contextBlock}\nIf the table topic is empty and no proper data is provided, output strictly: no data`;
      break;

    case 'translate':
      userPrompt = `Translate the following text into ${prompt || 'Spanish'}, ensuring natural phrasing and professional fidelity.\n\nText:\n"${targetText || prompt}"\n\nIf the text to translate is empty or no proper data is provided, output strictly: no data`;
      break;

    default:
      userPrompt = `${prompt}\nTone: ${tone}.${contextBlock}\nIf no proper data or prompt was provided, output strictly: no data`;
      break;
  }

  return { system, userPrompt };
}

export interface LanguageOption {
  code: string;
  name: string;
  nativeName?: string;
}

export const SUPPORTED_TRANSLATE_LANGUAGES: LanguageOption[] = [
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '简体中文' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '繁體中文' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska' },
  { code: 'en', name: 'English', nativeName: 'English' },
];

export const GOOGLE_TRANSLATE_LANGUAGES: Record<string, string> = {
  spanish: 'es',
  french: 'fr',
  german: 'de',
  italian: 'it',
  portuguese: 'pt',
  japanese: 'ja',
  chinese: 'zh-CN',
  'chinese (simplified)': 'zh-CN',
  'chinese (traditional)': 'zh-TW',
  hindi: 'hi',
  arabic: 'ar',
  russian: 'ru',
  korean: 'ko',
  dutch: 'nl',
  polish: 'pl',
  turkish: 'tr',
  vietnamese: 'vi',
  bengali: 'bn',
  indonesian: 'id',
  greek: 'el',
  swedish: 'sv',
  english: 'en',
};

/**
 * Translates content directly using Google Translate API with auto source detection.
 */
export async function translateWithGoogleTranslate(
  text: string,
  targetLangOrCode: string,
  sourceLangOrCode = 'auto'
): Promise<string> {
  if (!text || !text.trim()) {
    throw new Error('No text provided to translate. Please select text or write in the document.');
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Google Translate requires an active internet connection.');
  }

  const cleanLang = (targetLangOrCode || 'es').trim().toLowerCase();
  const targetCode =
    GOOGLE_TRANSLATE_LANGUAGES[cleanLang] ||
    (cleanLang.length <= 5 ? cleanLang : 'es');

  const cleanSource = (sourceLangOrCode || 'auto').trim().toLowerCase();
  const sourceCode =
    GOOGLE_TRANSLATE_LANGUAGES[cleanSource] ||
    (cleanSource.length <= 5 ? cleanSource : 'auto');

  // Strip HTML tags for translation query while preserving paragraph breaks
  const plainText = text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|h[1-6]|li|tr|div)>/gi, '\n\n')
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();

  // If text is short, use GET. If longer, use POST to prevent query string truncation.
  const baseUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
    sourceCode
  )}&tl=${encodeURIComponent(targetCode)}&dt=t`;

  let res: Response;
  if (plainText.length < 1500) {
    res = await fetch(`${baseUrl}&q=${encodeURIComponent(plainText)}`);
  } else {
    res = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: `q=${encodeURIComponent(plainText)}`,
    });
  }

  if (!res.ok) {
    throw new Error(`Google Translate failed with HTTP status ${res.status}`);
  }

  const data = await res.json();
  if (Array.isArray(data) && Array.isArray(data[0])) {
    const translated = data[0]
      .map((item: any) => item?.[0])
      .filter(Boolean)
      .join('');

    if (translated) {
      return translated;
    }
  }

  throw new Error('Google Translate returned an empty response.');
}

/**
 * Main dispatcher to execute Copilot generation via the configured BYOK API (Gemini, OpenAI) or Local Ollama.
 */
export async function generateCopilotContent(params: GenerateContentParams): Promise<GenerateResult> {
  const { settings } = params;

  // 0. Pre-check: If action requires document/selection content, but document is empty and no prompt was given
  const contextRequiringActions = [
    'rewrite',
    'concise',
    'elaborate',
    'explain',
    'tone_shift',
    'bulletize',
    'numbered_steps',
    'callout',
    'faq',
    'summarize',
    'action_items',
    'proofread',
  ];

  const targetText =
    (params.selectedText && params.selectedText.trim()) ||
    (params.fullDocumentText && params.fullDocumentText.trim()) ||
    '';
  const promptText = (params.prompt && params.prompt.trim()) || '';

  // If action strictly requires context/data, but neither target text nor substantive prompt was provided
  if (contextRequiringActions.includes(params.action) && !targetText && !promptText) {
    return {
      rawText: 'no data',
      html: 'no data',
      modelUsed: 'system',
    };
  }

  // If drafting without any prompt and document is empty
  if (params.action === 'draft' && !promptText && !targetText) {
    return {
      rawText: 'no data',
      html: 'no data',
      modelUsed: 'system',
    };
  }

  // Google Translate routing for language translation
  if (params.action === 'translate') {
    const textToTranslate = targetText;
    if (!textToTranslate.trim()) {
      return {
        rawText: 'no data',
        html: 'no data',
        modelUsed: 'system',
      };
    }
    const targetLang = params.prompt || 'Spanish';
    const translated = await translateWithGoogleTranslate(textToTranslate, targetLang);
    return {
      rawText: translated,
      html: cleanAiHtml(translated),
      modelUsed: 'Google Translate',
    };
  }

  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  if (settings.provider !== 'custom' && !isOnline) {
    throw new Error('Internet connection required for Cloud AI. To run AI offline, connect to Local Ollama in AI Settings.');
  }

  const { system, userPrompt } = buildPromptPayload(params);

  // 1. Google Gemini Provider
  if (settings.provider === 'gemini') {
    const model = settings.model || 'gemini-2.5-flash';

    if (!settings.apiKey || !settings.apiKey.trim()) {
      throw new Error(
        'Google Gemini API Key is required. Please click "AI Settings" in the Copilot tab to add your API key.'
      );
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 40000);

    let res: Response;
    let usedProxy = false;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`;

      try {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            systemInstruction: { parts: [{ text: system }] },
            generationConfig: {
              temperature: settings.temperature ?? 0.7,
              maxOutputTokens: 4096,
            },
          }),
          signal: controller.signal,
        });
      } catch (fetchErr: any) {
        if (fetchErr.name === 'AbortError') {
          throw new Error('Gemini API request timed out after 40 seconds.');
        }
        // Direct browser fetch failed (e.g., firewall or CORS restriction) - fallback to local proxy with client key
        try {
          res = await fetch('/api/gemini/generate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-gemini-api-key': settings.apiKey.trim(),
            },
            body: JSON.stringify({
              prompt: userPrompt,
              systemInstruction: system,
              model,
              apiKey: settings.apiKey.trim(),
            }),
            signal: controller.signal,
          });
          usedProxy = true;
        } catch {
          throw fetchErr;
        }
      }

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        const errMsg = errorData?.error?.message || errorData?.error || `Gemini API returned HTTP ${res.status}`;
        throw new Error(errMsg);
      }

      const data = await res.json();
      const rawText = usedProxy
        ? data?.text || ''
        : data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

      if (!rawText) {
        throw new Error('The Gemini API returned an empty response. Please verify your prompt and model.');
      }

      if (isNoDataResponse(rawText)) {
        return {
          rawText: 'no data',
          html: 'no data',
          modelUsed: model,
        };
      }

      return {
        rawText,
        html: cleanAiHtml(rawText),
        modelUsed: model,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // 2. OpenAI Provider
  if (settings.provider === 'openai') {
    const model = settings.model || 'gpt-4o-mini';
    if (!settings.apiKey || !settings.apiKey.trim()) {
      throw new Error('OpenAI API Key is required. Please click "AI Settings" in the Copilot tab to configure your API key.');
    }

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userPrompt },
        ],
        temperature: settings.temperature ?? 0.7,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData?.error?.message || `OpenAI API returned HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content || '';
    if (!rawText) {
      throw new Error('The OpenAI API returned an empty response.');
    }

    if (isNoDataResponse(rawText)) {
      return {
        rawText: 'no data',
        html: 'no data',
        modelUsed: model,
      };
    }

    return {
      rawText,
      html: cleanAiHtml(rawText),
      modelUsed: model,
    };
  }

  // 3. Local Ollama / Custom OpenAI-compatible Provider
  if (settings.provider === 'custom') {
    const endpoint = (settings.customEndpoint || 'http://localhost:11434/v1').replace(/\/$/, '');
    const model = settings.model || 'llama3.2';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (settings.apiKey?.trim()) {
      headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
    }

    let res: Response;
    try {
      res = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: userPrompt },
          ],
          temperature: settings.temperature ?? 0.7,
        }),
      });
    } catch (err: any) {
      throw new Error(
        `Failed to reach Local Ollama / Custom API at ${endpoint}. Please ensure Ollama is running ('ollama serve' or 'ollama run ${model}').`
      );
    }

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(
        errorData?.error?.message || `Local Ollama / Endpoint (${endpoint}) returned HTTP ${res.status}`
      );
    }

    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content || '';
    if (!rawText) {
      throw new Error(`The Local Ollama / custom endpoint (${endpoint}) returned an empty response.`);
    }

    if (isNoDataResponse(rawText)) {
      return {
        rawText: 'no data',
        html: 'no data',
        modelUsed: `Local Ollama (${model})`,
      };
    }

    return {
      rawText,
      html: cleanAiHtml(rawText),
      modelUsed: `Local Ollama (${model})`,
    };
  }

  throw new Error(`Unsupported AI Provider: ${settings.provider}`);
}

/**
 * Validate an API connection and return confirmation
 */
export async function testAiConnection(settings: CopilotSettings): Promise<{
  success: boolean;
  message: string;
  modelName: string;
}> {
  if (settings.provider !== 'custom' && typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      success: false,
      message: 'Internet connection offline. Please connect to the internet to test API connection.',
      modelName: settings.model || 'unknown',
    };
  }

  const t0 = performance.now();

  try {
    if (settings.provider === 'gemini') {
      const model = settings.model || 'gemini-2.5-flash';
      if (!settings.apiKey?.trim()) {
        return {
          success: false,
          message: 'Please enter your Google Gemini API key first.',
          modelName: model,
        };
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Respond with OK' }] }],
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          const errMsg = errorData?.error?.message || `HTTP ${res.status} (${res.statusText || 'Error'})`;
          return {
            success: false,
            message: errMsg,
            modelName: model,
          };
        }

        const elapsed = Math.round(performance.now() - t0);
        return {
          success: true,
          message: `Connected successfully to Google Gemini (${model}) in ${elapsed}ms!`,
          modelName: model,
        };
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (settings.provider === 'openai') {
      const model = settings.model || 'gpt-4o-mini';
      if (!settings.apiKey?.trim()) {
        return {
          success: false,
          message: 'Please enter your OpenAI API key first.',
          modelName: model,
        };
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${settings.apiKey.trim()}`,
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: 'Say OK' }],
            max_tokens: 5,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          return {
            success: false,
            message: errorData?.error?.message || `HTTP error ${res.status}`,
            modelName: model,
          };
        }

        const elapsed = Math.round(performance.now() - t0);
        return {
          success: true,
          message: `Connected successfully to OpenAI (${model}) in ${elapsed}ms!`,
          modelName: model,
        };
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (settings.provider === 'custom') {
      const endpoint = (settings.customEndpoint || 'http://localhost:11434/v1').replace(/\/$/, '');
      const model = settings.model || 'llama3.2';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (settings.apiKey?.trim()) {
        headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      try {
        let res: Response;
        try {
          res = await fetch(`${endpoint}/chat/completions`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              model,
              messages: [{ role: 'user', content: 'Say OK' }],
              max_tokens: 5,
            }),
            signal: controller.signal,
          });
        } catch (fetchErr: any) {
          return {
            success: false,
            message: `Could not connect to Local Ollama / Custom API at ${endpoint}. Please ensure Ollama is running ('ollama serve' or 'ollama run ${model}').`,
            modelName: model,
          };
        }

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          return {
            success: false,
            message: errorData?.error?.message || `Local Ollama returned HTTP ${res.status}`,
            modelName: model,
          };
        }

        const elapsed = Math.round(performance.now() - t0);
        return {
          success: true,
          message: `Connected successfully to Local Ollama (${model}) at ${endpoint} in ${elapsed}ms!`,
          modelName: model,
        };
      } finally {
        clearTimeout(timeoutId);
      }
    }

    return {
      success: false,
      message: 'Unknown or unsupported provider selected.',
      modelName: settings.model || 'unknown',
    };
  } catch (err: any) {
    const isTimeout = err?.name === 'AbortError' || err?.message?.toLowerCase().includes('aborted');
    return {
      success: false,
      message: isTimeout
        ? 'Connection timed out after 7 seconds. Please verify your internet connection, API key, and model name.'
        : err?.message || 'Connection test failed. Check key, model name, and network.',
      modelName: settings.model || 'unknown',
    };
  }
}
