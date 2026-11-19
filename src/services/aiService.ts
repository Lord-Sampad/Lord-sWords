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

  // If the model output already looks like HTML, return trimmed
  if (/<(p|h[1-6]|ul|ol|table|blockquote|div)[\s>]/i.test(text)) {
    return text;
  }

  // Otherwise convert standard markdown patterns (headings, bold, lists) to HTML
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
    'You are an expert native Microsoft Word Copilot assistant. Provide direct, beautifully structured, professionally formatted HTML snippets (using <p>, <h1>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <table>, <tr>, <th>, <td>, <blockquote>) designed to be inserted directly into a rich text document. Return only clean HTML without wrapping in markdown code blocks like ```html.';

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

  let userPrompt = '';

  switch (action) {
    case 'draft':
      userPrompt = `Draft a comprehensive, well-structured document section on: "${prompt}".\nTone: ${tone}.\nEnsure clean headings, paragraphs, and bullet points where helpful.`;
      break;

    case 'rewrite':
      userPrompt = `Rewrite the following text to enhance its clarity, professional flow, and impact. Maintain all key information while elevating the delivery.\nTone: ${tone}.\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    case 'concise':
      userPrompt = `Make the following text significantly more concise, punchy, and direct while preserving all vital facts and conclusions.\nTone: ${tone}.\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    case 'elaborate':
      userPrompt = `Elaborate on the following text or outline. Expand the core ideas with thoughtful context, concrete details, and professional depth.\nTone: ${tone}.\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    case 'summarize':
      userPrompt = `Provide a crisp executive summary of the following document content. Include 1 key summary paragraph followed by 3-5 bulleted key takeaways.\nTone: ${tone}.\n\nContent:\n"${selectedText || fullDocumentText || prompt}"`;
      break;

    case 'action_items':
      userPrompt = `Analyze the following content and extract all clear action items, commitments, assignments, and deadlines into an organized HTML table (columns: Action Item, Assignee / Role, Priority, Target Date).\n\nContent:\n"${selectedText || fullDocumentText || prompt}"`;
      break;

    case 'proofread':
      userPrompt = `Proofread the following text for spelling, grammar, stylistic consistency, and readability. Return the polished, corrected text in clean HTML, followed by a brief bulleted list of 2-3 key improvements made.\n\nText:\n"${selectedText || prompt}"`;
      break;

    case 'table':
      userPrompt = `Generate a comprehensive, beautifully styled HTML table for: "${prompt || selectedText}". Include clear header row (<th>) and structured data cells (<td>).`;
      break;

    case 'translate':
      userPrompt = `Translate the following text into ${prompt || 'Spanish'}, ensuring natural phrasing and professional fidelity.\n\nText:\n"${selectedText || fullDocumentText || prompt}"`;
      break;

    case 'explain':
      userPrompt = `Explain the following text simply and clearly in plain English, avoiding jargon and breaking down key concepts.\nTone: ${tone}.\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    case 'bulletize':
      userPrompt = `Convert the following text into an organized, beautifully structured bulleted list (<ul><li>...) highlighting key points.\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    case 'numbered_steps':
      userPrompt = `Convert the following text into clear, sequential numbered step-by-step instructions (<ol><li>...).\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    case 'callout':
      userPrompt = `Extract the single most important takeaway from the following text and format it into a prominent callout blockquote with a bold takeaway header.\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    case 'faq':
      userPrompt = `Convert the core points of the following text into an engaging 3-question FAQ section (with <h4> for questions and <p> for answers).\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    case 'tone_shift':
      userPrompt = `Rewrite the following text strictly shifting its style and delivery to a ${tone} tone while preserving all facts.\n\nTarget Text:\n"${selectedText || prompt}"`;
      break;

    default:
      userPrompt = `${prompt}\nTone: ${tone}.${selectedText ? `\n\nContext Selection:\n"${selectedText}"` : ''}${fullDocumentText && !selectedText ? `\n\nDocument Context:\n"${fullDocumentText.slice(0, 3000)}"` : ''}`;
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

  // Google Translate routing for language translation
  if (params.action === 'translate') {
    const textToTranslate = params.selectedText || params.fullDocumentText || params.prompt;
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
