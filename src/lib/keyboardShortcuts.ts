export type ShortcutCategory =
  | 'File'
  | 'Edit & Clipboard'
  | 'Font'
  | 'Paragraph & Lists'
  | 'Styles'
  | 'Insert'
  | 'Search & Reference'
  | 'Review'
  | 'View & Tools';

export interface ShortcutCommandDef {
  id: string;
  label: string;
  category: ShortcutCategory;
  description: string;
  defaultShortcut: string;
}

export const SHORTCUT_CATEGORIES: ShortcutCategory[] = [
  'File',
  'Edit & Clipboard',
  'Font',
  'Paragraph & Lists',
  'Styles',
  'Insert',
  'Search & Reference',
  'Review',
  'View & Tools',
];

export const COMMAND_SHORTCUT_CATALOG: ShortcutCommandDef[] = [
  // File
  {
    id: 'newDocument',
    label: 'New Document / Tab',
    category: 'File',
    description: 'Create a new blank document tab',
    defaultShortcut: 'Ctrl+T',
  },
  {
    id: 'openDocument',
    label: 'Open Document',
    category: 'File',
    description: 'Open an existing document from Backstage',
    defaultShortcut: 'Ctrl+O',
  },
  {
    id: 'saveDocument',
    label: 'Save Document',
    category: 'File',
    description: 'Save changes to the current document',
    defaultShortcut: 'Ctrl+S',
  },
  {
    id: 'saveAs',
    label: 'Save As',
    category: 'File',
    description: 'Open Save As & Export options in Backstage',
    defaultShortcut: 'F12',
  },
  {
    id: 'printDocument',
    label: 'Print / Print Preview',
    category: 'File',
    description: 'Open Print settings and preview',
    defaultShortcut: 'Ctrl+P',
  },
  {
    id: 'closeTab',
    label: 'Close Active Tab',
    category: 'File',
    description: 'Close the active document tab',
    defaultShortcut: 'Ctrl+W',
  },
  {
    id: 'nextTab',
    label: 'Next Document Tab',
    category: 'File',
    description: 'Switch focus to the next open tab',
    defaultShortcut: 'Ctrl+Tab',
  },
  {
    id: 'prevTab',
    label: 'Previous Document Tab',
    category: 'File',
    description: 'Switch focus to the previous open tab',
    defaultShortcut: 'Ctrl+Shift+Tab',
  },
  {
    id: 'wordOptions',
    label: 'Signet Word Options',
    category: 'File',
    description: 'Open Signet Word preferences & customization',
    defaultShortcut: 'Ctrl+,',
  },
  {
    id: 'encryptDocument',
    label: 'Encrypt Document',
    category: 'File',
    description: 'Protect the active document with password encryption',
    defaultShortcut: '',
  },

  // Edit & Clipboard
  {
    id: 'undo',
    label: 'Undo',
    category: 'Edit & Clipboard',
    description: 'Undo the last editing action',
    defaultShortcut: 'Ctrl+Z',
  },
  {
    id: 'redo',
    label: 'Redo',
    category: 'Edit & Clipboard',
    description: 'Redo the last undone action',
    defaultShortcut: 'Ctrl+Y',
  },
  {
    id: 'cut',
    label: 'Cut',
    category: 'Edit & Clipboard',
    description: 'Cut selected content to clipboard',
    defaultShortcut: 'Ctrl+X',
  },
  {
    id: 'copy',
    label: 'Copy',
    category: 'Edit & Clipboard',
    description: 'Copy selected content to clipboard',
    defaultShortcut: 'Ctrl+C',
  },
  {
    id: 'paste',
    label: 'Paste',
    category: 'Edit & Clipboard',
    description: 'Paste clipboard content at cursor',
    defaultShortcut: 'Ctrl+V',
  },
  {
    id: 'pastePlainText',
    label: 'Paste Plain Text',
    category: 'Edit & Clipboard',
    description: 'Paste unformatted plain text',
    defaultShortcut: 'Ctrl+Shift+V',
  },
  {
    id: 'selectAll',
    label: 'Select All',
    category: 'Edit & Clipboard',
    description: 'Select all content in the active document',
    defaultShortcut: 'Ctrl+A',
  },
  {
    id: 'copyFormatting',
    label: 'Copy Formatting (Format Painter)',
    category: 'Edit & Clipboard',
    description: 'Copy formatting at cursor for Format Painter',
    defaultShortcut: 'Ctrl+Shift+C',
  },
  {
    id: 'clearFormatting',
    label: 'Clear All Formatting',
    category: 'Edit & Clipboard',
    description: 'Reset font and formatting on selection to defaults',
    defaultShortcut: 'Ctrl+Space',
  },
  {
    id: 'clipboardManager',
    label: 'Clipboard Manager',
    category: 'Edit & Clipboard',
    description: 'Open clipboard history dialog',
    defaultShortcut: '',
  },

  // Font
  {
    id: 'bold',
    label: 'Bold',
    category: 'Font',
    description: 'Toggle bold formatting',
    defaultShortcut: 'Ctrl+B',
  },
  {
    id: 'italic',
    label: 'Italic',
    category: 'Font',
    description: 'Toggle italic formatting',
    defaultShortcut: 'Ctrl+I',
  },
  {
    id: 'underline',
    label: 'Underline',
    category: 'Font',
    description: 'Toggle single underline',
    defaultShortcut: 'Ctrl+U',
  },
  {
    id: 'doubleUnderline',
    label: 'Double Underline',
    category: 'Font',
    description: 'Apply double underline style',
    defaultShortcut: 'Ctrl+Shift+D',
  },
  {
    id: 'strikethrough',
    label: 'Strikethrough',
    category: 'Font',
    description: 'Toggle strikethrough text formatting',
    defaultShortcut: 'Alt+Shift+5',
  },
  {
    id: 'subscript',
    label: 'Subscript',
    category: 'Font',
    description: 'Toggle subscript text',
    defaultShortcut: 'Ctrl+=',
  },
  {
    id: 'superscript',
    label: 'Superscript',
    category: 'Font',
    description: 'Toggle superscript text',
    defaultShortcut: 'Ctrl+Shift+=',
  },
  {
    id: 'increaseFontSize',
    label: 'Increase Font Size',
    category: 'Font',
    description: 'Grow selected text font size by 2pt',
    defaultShortcut: 'Ctrl+]',
  },
  {
    id: 'decreaseFontSize',
    label: 'Decrease Font Size',
    category: 'Font',
    description: 'Shrink selected text font size by 2pt',
    defaultShortcut: 'Ctrl+[',
  },
  {
    id: 'changeCase',
    label: 'Change Case',
    category: 'Font',
    description: 'Toggle text capitalization case',
    defaultShortcut: 'Shift+F3',
  },
  {
    id: 'uppercase',
    label: 'All Caps (Uppercase)',
    category: 'Font',
    description: 'Convert selection to uppercase',
    defaultShortcut: 'Ctrl+Shift+A',
  },
  {
    id: 'fontDialog',
    label: 'Font Dialog',
    category: 'Font',
    description: 'Open advanced Font formatting dialog',
    defaultShortcut: 'Ctrl+D',
  },
  {
    id: 'highlightText',
    label: 'Highlight Text',
    category: 'Font',
    description: 'Apply yellow text highlight',
    defaultShortcut: 'Ctrl+Alt+H',
  },

  // Paragraph & Lists
  {
    id: 'alignLeft',
    label: 'Align Left',
    category: 'Paragraph & Lists',
    description: 'Align paragraph content to the left margin',
    defaultShortcut: 'Ctrl+L',
  },
  {
    id: 'alignCenter',
    label: 'Center Align',
    category: 'Paragraph & Lists',
    description: 'Center paragraph content',
    defaultShortcut: 'Ctrl+E',
  },
  {
    id: 'alignRight',
    label: 'Align Right',
    category: 'Paragraph & Lists',
    description: 'Align paragraph content to the right margin',
    defaultShortcut: 'Ctrl+R',
  },
  {
    id: 'alignJustify',
    label: 'Justify',
    category: 'Paragraph & Lists',
    description: 'Distribute text evenly between left and right margins',
    defaultShortcut: 'Ctrl+J',
  },
  {
    id: 'bulletList',
    label: 'Bulleted List',
    category: 'Paragraph & Lists',
    description: 'Toggle bulleted list on active paragraphs',
    defaultShortcut: 'Ctrl+Shift+L',
  },
  {
    id: 'numberedList',
    label: 'Numbered List',
    category: 'Paragraph & Lists',
    description: 'Toggle numbered list on active paragraphs',
    defaultShortcut: 'Ctrl+Shift+O',
  },
  {
    id: 'increaseIndent',
    label: 'Increase Indent',
    category: 'Paragraph & Lists',
    description: 'Indent active paragraph or list level',
    defaultShortcut: 'Ctrl+M',
  },
  {
    id: 'decreaseIndent',
    label: 'Decrease Indent',
    category: 'Paragraph & Lists',
    description: 'Outdent active paragraph or list level',
    defaultShortcut: 'Ctrl+Shift+M',
  },
  {
    id: 'lineSpacing1',
    label: 'Single Line Spacing (1.0)',
    category: 'Paragraph & Lists',
    description: 'Set paragraph line spacing to 1.0',
    defaultShortcut: 'Ctrl+1',
  },
  {
    id: 'lineSpacing15',
    label: '1.5 Line Spacing',
    category: 'Paragraph & Lists',
    description: 'Set paragraph line spacing to 1.5',
    defaultShortcut: 'Ctrl+5',
  },
  {
    id: 'lineSpacing2',
    label: 'Double Line Spacing (2.0)',
    category: 'Paragraph & Lists',
    description: 'Set paragraph line spacing to 2.0',
    defaultShortcut: 'Ctrl+2',
  },
  {
    id: 'paragraphDialog',
    label: 'Paragraph Dialog',
    category: 'Paragraph & Lists',
    description: 'Open Paragraph spacing and indents dialog',
    defaultShortcut: 'Alt+Shift+P',
  },
  {
    id: 'showFormattingMarks',
    label: 'Show/Hide Formatting Marks (¶)',
    category: 'Paragraph & Lists',
    description: 'Toggle visible paragraph and whitespace markers',
    defaultShortcut: 'Ctrl+Shift+8',
  },

  // Styles
  {
    id: 'styleNormal',
    label: 'Apply Normal Style',
    category: 'Styles',
    description: 'Apply the Normal paragraph style',
    defaultShortcut: 'Ctrl+Shift+N',
  },
  {
    id: 'styleHeading1',
    label: 'Apply Heading 1',
    category: 'Styles',
    description: 'Apply Heading 1 style to current paragraph',
    defaultShortcut: 'Ctrl+Alt+1',
  },
  {
    id: 'styleHeading2',
    label: 'Apply Heading 2',
    category: 'Styles',
    description: 'Apply Heading 2 style to current paragraph',
    defaultShortcut: 'Ctrl+Alt+2',
  },
  {
    id: 'styleHeading3',
    label: 'Apply Heading 3',
    category: 'Styles',
    description: 'Apply Heading 3 style to current paragraph',
    defaultShortcut: 'Ctrl+Alt+3',
  },
  {
    id: 'stylesPane',
    label: 'Styles Pane',
    category: 'Styles',
    description: 'Open the Styles & Formatting side pane',
    defaultShortcut: 'Ctrl+Alt+Shift+S',
  },

  // Insert
  {
    id: 'insertPageBreak',
    label: 'Insert Page Break',
    category: 'Insert',
    description: 'Insert a manual page break at the cursor',
    defaultShortcut: 'Ctrl+Enter',
  },
  {
    id: 'insertBlankPage',
    label: 'Insert Blank Page',
    category: 'Insert',
    description: 'Insert a blank page after the current position',
    defaultShortcut: '',
  },
  {
    id: 'insertLink',
    label: 'Insert Hyperlink',
    category: 'Insert',
    description: 'Open Insert Hyperlink dialog',
    defaultShortcut: 'Ctrl+K',
  },
  {
    id: 'insertComment',
    label: 'Insert Comment',
    category: 'Insert',
    description: 'Open Insert Comment dialog at cursor',
    defaultShortcut: 'Ctrl+Alt+M',
  },
  {
    id: 'insertTable',
    label: 'Insert Table',
    category: 'Insert',
    description: 'Open Insert Table dialog',
    defaultShortcut: '',
  },
  {
    id: 'insertDate',
    label: 'Insert Current Date',
    category: 'Insert',
    description: 'Insert today’s formatted date at the cursor',
    defaultShortcut: 'Alt+Shift+D',
  },
  {
    id: 'insertTime',
    label: 'Insert Current Time',
    category: 'Insert',
    description: 'Insert the current local time at the cursor',
    defaultShortcut: 'Alt+Shift+T',
  },
  {
    id: 'insertBookmark',
    label: 'Bookmarks Dialog',
    category: 'Insert',
    description: 'Add or jump to document bookmarks',
    defaultShortcut: 'Ctrl+Shift+F5',
  },
  {
    id: 'insertWatermark',
    label: 'Watermark Dialog',
    category: 'Insert',
    description: 'Configure page watermark presets or custom text',
    defaultShortcut: '',
  },
  {
    id: 'insertPageBorders',
    label: 'Page Borders & Shading',
    category: 'Insert',
    description: 'Configure page borders and background shading',
    defaultShortcut: '',
  },
  {
    id: 'insertCodeBlock',
    label: 'Toggle Code Block',
    category: 'Insert',
    description: 'Format selection or paragraph as a code block',
    defaultShortcut: 'Ctrl+Alt+K',
  },

  // Search & Reference
  {
    id: 'find',
    label: 'Find',
    category: 'Search & Reference',
    description: 'Open Find dialog to search the document',
    defaultShortcut: 'Ctrl+F',
  },
  {
    id: 'replace',
    label: 'Replace',
    category: 'Search & Reference',
    description: 'Open Find and Replace dialog',
    defaultShortcut: 'Ctrl+H',
  },
  {
    id: 'smartLookup',
    label: 'Smart Lookup',
    category: 'Search & Reference',
    description: 'Open Smart Lookup insights dialog',
    defaultShortcut: '',
  },
  {
    id: 'navigationPane',
    label: 'Navigation Pane',
    category: 'Search & Reference',
    description: 'Toggle document Navigation / Headings pane',
    defaultShortcut: 'Ctrl+Alt+F',
  },

  // Review
  {
    id: 'spellingCheck',
    label: 'Spelling & Grammar',
    category: 'Review',
    description: 'Open Editor Spelling & Grammar dialog',
    defaultShortcut: 'F7',
  },
  {
    id: 'thesaurus',
    label: 'Thesaurus',
    category: 'Review',
    description: 'Open Thesaurus for the active or selected word',
    defaultShortcut: 'Shift+F7',
  },
  {
    id: 'wordCount',
    label: 'Word Count',
    category: 'Review',
    description: 'Show Word Count and document statistics',
    defaultShortcut: 'Ctrl+Shift+G',
  },
  {
    id: 'trackChanges',
    label: 'Track Changes',
    category: 'Review',
    description: 'Toggle Track Changes recording mode',
    defaultShortcut: 'Ctrl+Shift+E',
  },
  {
    id: 'reviewingPane',
    label: 'Reviewing Pane',
    category: 'Review',
    description: 'Toggle Revisions & Reviewing side pane',
    defaultShortcut: '',
  },
  {
    id: 'translatorPane',
    label: 'Translate Pane',
    category: 'Review',
    description: 'Toggle document/selection Translator pane',
    defaultShortcut: '',
  },
  {
    id: 'compareDocuments',
    label: 'Compare Documents',
    category: 'Review',
    description: 'Open Compare Documents dialog',
    defaultShortcut: '',
  },
  {
    id: 'accessibilityChecker',
    label: 'Check Accessibility',
    category: 'Review',
    description: 'Open Accessibility Checker dialog',
    defaultShortcut: '',
  },
  {
    id: 'restrictEditing',
    label: 'Restrict Editing',
    category: 'Review',
    description: 'Open Restrict Editing protection panel',
    defaultShortcut: '',
  },

  // View & Tools
  {
    id: 'printLayout',
    label: 'Print Layout View',
    category: 'View & Tools',
    description: 'Switch to standard multi-page Print Layout view',
    defaultShortcut: 'Ctrl+Alt+P',
  },
  {
    id: 'outlineView',
    label: 'Outline View',
    category: 'View & Tools',
    description: 'Switch to hierarchical Outline View',
    defaultShortcut: 'Ctrl+Alt+O',
  },
  {
    id: 'draftView',
    label: 'Draft View',
    category: 'View & Tools',
    description: 'Switch to streamlined Draft View',
    defaultShortcut: 'Ctrl+Alt+N',
  },
  {
    id: 'webLayout',
    label: 'Web Layout View',
    category: 'View & Tools',
    description: 'Switch to continuous Web Layout view',
    defaultShortcut: '',
  },
  {
    id: 'readMode',
    label: 'Read Mode',
    category: 'View & Tools',
    description: 'Toggle full-screen distraction-free Read Mode',
    defaultShortcut: '',
  },
  {
    id: 'splitWindow',
    label: 'Split Window',
    category: 'View & Tools',
    description: 'Toggle side-by-side / split document view',
    defaultShortcut: 'Ctrl+Alt+S',
  },
  {
    id: 'selectionPane',
    label: 'Selection Pane',
    category: 'View & Tools',
    description: 'Toggle Selection Pane for images and objects',
    defaultShortcut: 'Alt+F10',
  },
  {
    id: 'toggleRuler',
    label: 'Toggle Ruler',
    category: 'View & Tools',
    description: 'Show or hide the horizontal ruler',
    defaultShortcut: '',
  },
  {
    id: 'toggleGridlines',
    label: 'Toggle Gridlines',
    category: 'View & Tools',
    description: 'Show or hide alignment gridlines on the canvas',
    defaultShortcut: '',
  },
  {
    id: 'toggleDarkCanvas',
    label: 'Toggle Dark Page Mode',
    category: 'View & Tools',
    description: 'Switch page paper between Light and Dark mode',
    defaultShortcut: '',
  },
  {
    id: 'zoomIn',
    label: 'Zoom In (+10%)',
    category: 'View & Tools',
    description: 'Increase canvas zoom by 10%',
    defaultShortcut: 'Ctrl+Alt+=',
  },
  {
    id: 'zoomOut',
    label: 'Zoom Out (-10%)',
    category: 'View & Tools',
    description: 'Decrease canvas zoom by 10%',
    defaultShortcut: 'Ctrl+Alt+-',
  },
  {
    id: 'zoom100',
    label: 'Reset Zoom (100%)',
    category: 'View & Tools',
    description: 'Reset canvas zoom to 100%',
    defaultShortcut: 'Ctrl+0',
  },
  {
    id: 'zoomDialog',
    label: 'Zoom Dialog',
    category: 'View & Tools',
    description: 'Open Zoom preset & custom percentage dialog',
    defaultShortcut: '',
  },
  {
    id: 'macrosDialog',
    label: 'Macros Dialog',
    category: 'View & Tools',
    description: 'Open View / Run Macros dialog',
    defaultShortcut: 'Alt+F8',
  },
  {
    id: 'pageSetupDialog',
    label: 'Page Setup Dialog',
    category: 'View & Tools',
    description: 'Open Margins, Paper Size, and Layout settings',
    defaultShortcut: '',
  },
  {
    id: 'copilot',
    label: 'Copilot AI Drawer',
    category: 'View & Tools',
    description: 'Open or close the Copilot AI writing assistant',
    defaultShortcut: 'Ctrl+Alt+C',
  },
];

export const DEFAULT_KEY_BINDINGS: Record<string, string> = Object.fromEntries(
  COMMAND_SHORTCUT_CATALOG.map((cmd) => [cmd.id, cmd.defaultShortcut])
);

const COMMAND_BY_ID = new Map<string, ShortcutCommandDef>(
  COMMAND_SHORTCUT_CATALOG.map((cmd) => [cmd.id, cmd])
);

export function getShortcutCommandDef(commandId: string): ShortcutCommandDef | undefined {
  return COMMAND_BY_ID.get(commandId);
}

const MODIFIER_ORDER = ['Ctrl', 'Alt', 'Shift'] as const;

function normalizeKeyToken(rawKey: string): string {
  const k = rawKey.trim();
  if (!k) return '';
  const lower = k.toLowerCase();
  if (lower === 'space' || lower === 'spacebar' || k === ' ') return 'Space';
  if (lower === 'enter' || lower === 'return') return 'Enter';
  if (lower === 'tab') return 'Tab';
  if (lower === 'esc' || lower === 'escape') return 'Escape';
  if (lower === 'backspace') return 'Backspace';
  if (lower === 'del' || lower === 'delete') return 'Delete';
  if (/^f([1-9]|1[0-2])$/i.test(k)) return k.toUpperCase();
  if (k.length === 1) return k.toUpperCase();
  if (k.startsWith('Arrow')) return k;
  return k.charAt(0).toUpperCase() + k.slice(1);
}

export function normalizeKeyCombo(combo: string): string {
  if (!combo || typeof combo !== 'string') return '';
  const parts = combo
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return '';

  const mods = new Set<string>();
  let mainKey = '';

  for (const part of parts) {
    const lower = part.toLowerCase();
    if (lower === 'ctrl' || lower === 'control' || lower === 'cmd' || lower === 'meta') {
      mods.add('Ctrl');
    } else if (lower === 'alt' || lower === 'option') {
      mods.add('Alt');
    } else if (lower === 'shift') {
      mods.add('Shift');
    } else {
      mainKey = normalizeKeyToken(part);
    }
  }

  if (!mainKey) return '';
  const orderedMods = MODIFIER_ORDER.filter((m) => mods.has(m));
  return orderedMods.length > 0 ? `${orderedMods.join('+')}+${mainKey}` : mainKey;
}

const PURE_MODIFIER_KEYS = new Set([
  'Control',
  'Shift',
  'Alt',
  'Meta',
  'OS',
  'AltGraph',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Dead',
  'Unidentified',
]);

export interface KeyEventLike {
  key: string;
  code?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}

export function formatKeyComboFromEvent(e: KeyEventLike): string | null {
  if (!e || !e.key || PURE_MODIFIER_KEYS.has(e.key)) {
    return null;
  }

  const mods: string[] = [];
  if (e.ctrlKey || e.metaKey) mods.push('Ctrl');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');

  let mainKey = '';
  const code = e.code || '';

  if (code.startsWith('Key') && code.length === 4) {
    mainKey = code.slice(3).toUpperCase();
  } else if (code.startsWith('Digit') && code.length === 6) {
    mainKey = code.slice(5);
  } else if (code === 'Equal') {
    mainKey = '=';
  } else if (code === 'Minus') {
    mainKey = '-';
  } else if (code === 'BracketLeft') {
    mainKey = '[';
  } else if (code === 'BracketRight') {
    mainKey = ']';
  } else if (code === 'Comma') {
    mainKey = ',';
  } else if (code === 'Period') {
    mainKey = '.';
  } else if (code === 'Slash') {
    mainKey = '/';
  } else if (code === 'Backslash') {
    mainKey = '\\';
  } else if (code === 'Semicolon') {
    mainKey = ';';
  } else if (code === 'Quote') {
    mainKey = "'";
  } else if (code === 'Backquote') {
    mainKey = '`';
  } else if (code === 'Space' || e.key === ' ') {
    mainKey = 'Space';
  } else {
    mainKey = normalizeKeyToken(e.key);
  }

  if (!mainKey) return null;
  return mods.length > 0 ? `${mods.join('+')}+${mainKey}` : mainKey;
}

export function isValidCustomShortcutCombo(e: KeyEventLike, formattedCombo: string): boolean {
  if (!formattedCombo) return false;
  const hasCtrlOrAlt = Boolean(e.ctrlKey || e.metaKey || e.altKey);
  const parts = formattedCombo.split('+');
  const mainKey = parts[parts.length - 1];
  const isFunctionKey = /^F([1-9]|1[0-2])$/i.test(mainKey);
  return hasCtrlOrAlt || isFunctionKey;
}

export function findConflictingCommand(
  keyBindings: Record<string, string>,
  candidateCombo: string,
  excludeCommandId: string
): ShortcutCommandDef | null {
  const normalizedCandidate = normalizeKeyCombo(candidateCombo);
  if (!normalizedCandidate) return null;

  for (const def of COMMAND_SHORTCUT_CATALOG) {
    if (def.id === excludeCommandId) continue;
    const assigned = normalizeKeyCombo(keyBindings[def.id] ?? '');
    if (assigned && assigned === normalizedCandidate) {
      return def;
    }
  }
  return null;
}

export function findCommandForKeyEvent(
  keyBindings: Record<string, string>,
  e: KeyEventLike,
  allowedCommandIds?: ReadonlySet<string>
): string | null {
  const pressed = formatKeyComboFromEvent(e);
  if (!pressed) return null;

  for (const def of COMMAND_SHORTCUT_CATALOG) {
    if (allowedCommandIds && !allowedCommandIds.has(def.id)) continue;
    const bound = normalizeKeyCombo(keyBindings[def.id] ?? '');
    if (bound && bound === pressed) {
      return def.id;
    }
  }
  return null;
}
