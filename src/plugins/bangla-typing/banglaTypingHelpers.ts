import { useBanglaTypingStore } from '../../store/banglaTypingStore';
import { useDocumentStore } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import { CaretRect, PageDisplayList, TauriDocxService } from '../../services/tauriDocxService';

const DEFAULT_LATIN_FONTS = new Set([
  'calibri',
  'aptos',
  'aptos (body)',
  'times new roman',
  'arial',
  'segoe ui',
  'georgia',
]);

async function applyAutoBanglaFontIfEnabled(splitTabId?: string): Promise<void> {
  const { autoApplyBanglaFont, activeBanglaFont } = useBanglaTypingStore.getState();
  if (!autoApplyBanglaFont || !activeBanglaFont) return;

  const engine = TauriDocxService.getEngine(splitTabId);
  const currentFont = (engine.getActiveFormatting()?.font_name || 'Calibri')
    .replace(/\s*\([^)]*\)/g, '')
    .trim()
    .toLowerCase();

  if (DEFAULT_LATIN_FONTS.has(currentFont)) {
    await TauriDocxService.applyFormat('fontName', activeBanglaFont, splitTabId);
  }
}

export async function replacePhoneticCharsAtCaret(
  prevCharCount: number,
  nextText: string,
  splitTabId?: string
): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
  let latest: { caret: CaretRect; pages: PageDisplayList[] } | null = null;
  for (let i = 0; i < prevCharCount; i++) {
    latest = await TauriDocxService.backspace(splitTabId);
  }
  await applyAutoBanglaFontIfEnabled(splitTabId);
  if (nextText) {
    latest = await TauriDocxService.insertText(nextText, splitTabId);
  }
  if (!latest) {
    const engine = TauriDocxService.getEngine(splitTabId);
    latest = { caret: engine.getCaretRect(), pages: engine.pages };
  }
  return latest;
}

export async function processBanglaKeyDown(
  e: React.KeyboardEvent<HTMLTextAreaElement>,
  splitTabId?: string
): Promise<{ handled: boolean; res?: { caret: CaretRect; pages: PageDisplayList[] } }> {
  const pluginState = usePluginStore.getState();
  if (!pluginState.isPluginActive('bangla-typing')) {
    return { handled: false };
  }

  // Shortcut: Ctrl+M toggles Bangla Typing mode
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'm') {
    e.preventDefault();
    e.stopPropagation();
    useBanglaTypingStore.getState().toggleTypingActive();
    return { handled: true };
  }

  const banglaStore = useBanglaTypingStore.getState();
  if (!banglaStore.isTypingActive) {
    return { handled: false };
  }

  const runtime = pluginState.getBanglaRuntime();
  if (!runtime) {
    return { handled: false };
  }

  // Alt+1 / Alt+2 / Alt+3 selects between the 3 similar-pronunciation candidates
  if (
    e.altKey &&
    !e.ctrlKey &&
    !e.metaKey &&
    banglaStore.activeLayout === 'avro' &&
    banglaStore.phoneticBuffer &&
    ['1', '2', '3'].includes(e.key)
  ) {
    const idx = Number(e.key) - 1;
    const chosen = banglaStore.phoneticCandidates[idx];
    if (chosen) {
      e.preventDefault();
      e.stopPropagation();
      const res = await applyPhoneticCandidateChoice(chosen, splitTabId);
      return { handled: true, res: res || undefined };
    }
  }

  // Commit buffer on navigation, space, Enter, Tab, Escape, or modifier shortcuts
  if (e.ctrlKey || e.metaKey || e.altKey) {
    banglaStore.clearPhoneticSession();
    return { handled: false };
  }

  if (
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Escape', 'Enter', 'Tab', 'Delete'].includes(
      e.key
    )
  ) {
    banglaStore.clearPhoneticSession();
    return { handled: false };
  }

  // Backspace inside active Avro phonetic word pops last Latin character cleanly
  if (e.key === 'Backspace') {
    if (banglaStore.activeLayout === 'avro' && banglaStore.phoneticBuffer.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      const nextBuffer = banglaStore.phoneticBuffer.slice(0, -1);
      const prevLen = banglaStore.lastConvertedBangla.length;
      if (!nextBuffer) {
        const res = await replacePhoneticCharsAtCaret(prevLen, '', splitTabId);
        banglaStore.clearPhoneticSession();
        return { handled: true, res };
      }
      const nextBangla = runtime.convertAvroPhonetic(nextBuffer, {
        useBanglaNumerals: banglaStore.useBanglaNumerals,
      });
      const candidates = runtime.getPhoneticSuggestions(nextBuffer, {
        useBanglaNumerals: banglaStore.useBanglaNumerals,
        limit: 3,
      });
      const res = await replacePhoneticCharsAtCaret(prevLen, nextBangla, splitTabId);
      banglaStore.setPhoneticSession(nextBuffer, nextBangla, candidates);
      return { handled: true, res };
    }
    return { handled: false };
  }

  if (e.key === ' ') {
    banglaStore.clearPhoneticSession();
    return { handled: false };
  }

  // Pipe '|' in Avro / English->Bangla mode converts cleanly to Bengali Dari '।' (or Double Dari '॥')
  if (e.key === '|' && banglaStore.activeLayout === 'avro') {
    e.preventDefault();
    e.stopPropagation();
    banglaStore.clearPhoneticSession();
    const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
    const prevChar = peek?.char || '';
    const res =
      prevChar === '।'
        ? await replacePhoneticCharsAtCaret(1, '॥', splitTabId)
        : await replacePhoneticCharsAtCaret(0, '।', splitTabId);
    return { handled: true, res };
  }

  // Printable ASCII single character -> translate according to active Bangla layout
  if (e.key.length === 1 && e.key.charCodeAt(0) >= 0x20 && e.key.charCodeAt(0) <= 0x7e) {
    if (banglaStore.activeLayout === 'avro') {
      if (/^[a-zA-Z0-9`.,$:^~]$/.test(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        const nextBuffer = banglaStore.phoneticBuffer + e.key;
        const prevLen = banglaStore.lastConvertedBangla.length;
        const nextBangla = runtime.convertAvroPhonetic(nextBuffer, {
          useBanglaNumerals: banglaStore.useBanglaNumerals,
        });
        const candidates = runtime.getPhoneticSuggestions(nextBuffer, {
          useBanglaNumerals: banglaStore.useBanglaNumerals,
          limit: 3,
        });
        const res = await replacePhoneticCharsAtCaret(prevLen, nextBangla, splitTabId);
        banglaStore.setPhoneticSession(nextBuffer, nextBangla, candidates);

        // Commit punctuation terminators immediately so next word starts clean
        if (e.key === '.' || e.key === '$') {
          if (e.key !== '.') {
            banglaStore.clearPhoneticSession();
          }
        }
        return { handled: true, res };
      }
      banglaStore.clearPhoneticSession();
      return { handled: false };
    }

    // Fixed layouts: Probhat, National (Jatiya), Bijoy Unicode
    banglaStore.clearPhoneticSession();
    const peek = TauriDocxService.peekCharAndWordBeforeCaret(splitTabId);
    const prevChar = peek?.char || '';
    const translated = runtime.translateFixedKey(banglaStore.activeLayout, e.key, {
      shiftKey: e.shiftKey,
      useBanglaNumerals: banglaStore.useBanglaNumerals,
      prevChar,
    });

    const replacePrev =
      typeof translated === 'object' && translated !== null ? translated.replacePrevCount || 0 : 0;
    const outText =
      typeof translated === 'object' && translated !== null ? translated.text : translated;

    if (outText && (outText !== e.key || replacePrev > 0)) {
      e.preventDefault();
      e.stopPropagation();
      const res = await replacePhoneticCharsAtCaret(replacePrev, outText, splitTabId);
      return { handled: true, res };
    }
  }

  return { handled: false };
}

export async function applyPhoneticCandidateChoice(
  candidate: string,
  splitTabId?: string
): Promise<{ caret: CaretRect; pages: PageDisplayList[] } | null> {
  const banglaStore = useBanglaTypingStore.getState();
  const prevLen = banglaStore.lastConvertedBangla.length;
  if (!candidate) return null;
  const res = await replacePhoneticCharsAtCaret(prevLen, candidate, splitTabId);
  banglaStore.setPhoneticSession(
    banglaStore.phoneticBuffer,
    candidate,
    banglaStore.phoneticCandidates
  );
  useDocumentStore.getState().setHasUnsavedChanges(true);
  return res;
}
