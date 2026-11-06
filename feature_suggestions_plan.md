# Lord's Words — Feature & Personalization Roadmap

> **This is a plan document, not implemented code.** Review and click **Proceed** to begin implementation, or tell me which features to prioritize/skip.

---

## Current State Snapshot

Lord's Words is already a highly capable desktop word processor built on Tauri + React. Here's what's confirmed working:

| Area | Already Built |
|------|--------------|
| **Editor** | Native canvas multi-page renderer, high-DPI, undo/redo stack with history dropdown |
| **Ribbon** | Home, Insert, Design, Layout, Review, View, Mailings, Copilot + 4 contextual tabs |
| **Dialogs** | 38 dialogs: Font, Paragraph, Styles, Page Setup, Table, Chart, SmartArt, Symbol, Equation, Emoji, Icon Library, Watermark, Page Border, Header/Footer, Comments, Spell Check, Word Count, Find & Replace, Bookmarks, Link, Drawing, Clipboard, and more |
| **Backstage** | New, Open, Save, Save As (docx/pdf/odt/txt/html), Print, Share, Export, Info, Options (General/Display/Proofing/Save/Language/Advanced), Recent Documents |
| **Review Tab** | Spell check, Thesaurus (client-side), Word Count, Read Aloud (TTS), Track Changes toggle, Language selector, Accessibility check notice |
| **View Tab** | Read Mode, Print Layout, Web Layout, Ruler toggle, Dark Canvas toggle, Zoom presets |
| **Themes** | Dark/Light app theme switcher in Options, Dark canvas toggle, Style sets, color palettes, font pairings in Design tab |
| **AI** | Copilot drawer integration |
| **File I/O** | Import .docx/.odt/.txt/.html; Export .docx/.pdf/.odt/.txt/.html |
| **Hooks** | `useAutoSave`, `useSpellCheck` |

---

## Suggested Features

### 🟢 Phase 1 — High Impact, Low Effort
*These add immediate user value with relatively contained implementation.*

---

#### 1. Navigation Pane (Document Map)
**What:** A slide-out left panel listing all headings (H1/H2/H3) as a clickable tree. Clicking a heading scrolls the canvas to that section.

**Why:** Users writing long documents (reports, manuscripts, contracts) need quick navigation — this is one of the most-used features in Word.

**How:**
- Parse `documentStore.content` (HTML) for `<h1>`, `<h2>`, `<h3>` tags on each content change
- Render as collapsible tree in a `<NavigationPane />` panel (fixed left sidebar, toggleable from View tab)
- Scroll canvas to matching heading element via `document.getElementById()` or canvas scroll offset

**Effort:** 🟡 Medium (2–3 components, one parser utility)

---

#### 2. Table of Contents (TOC) Generator
**What:** Insert tab → Table of Contents button → generates a styled TOC block from heading styles, auto-numbered with page numbers.

**Why:** Essential for formal documents. Pairs directly with the Navigation Pane.

**How:**
- Scan document headings → build TOC HTML block (`<div class="toc">…</div>`)
- Insert at cursor position via `insertHtml()`
- Add an "Update TOC" button in the TOC's contextual menu
- Page numbers computed from canvas page-break positions

**Effort:** 🟡 Medium

---

#### 3. Footnotes & Endnotes
**What:** Insert → Footnote / Endnote → inserts a superscript reference number inline and adds a footnote area at the bottom of the current page (or a single endnotes section at the end).

**Why:** Academic papers, legal documents, and reports require footnotes constantly.

**How:**
- Store footnotes in `documentStore` as a map `{ id, pageIndex, text }`
- Render superscript markers inline in canvas HTML
- Render footnote region below the content area in the page canvas
- Auto-number footnotes; renumber on insert/delete

**Effort:** 🟠 Medium-High (canvas rendering coordination needed)

---

#### 4. Focus / Distraction-Free Mode
**What:** A toggle (View tab or keyboard shortcut `F11`) that hides the ribbon, titlebar, and status bar, leaving only the white document canvas centered on screen with a minimal floating toolbar appearing on selection.

**Why:** Writers frequently request a clean writing environment. Zero development risk.

**How:**
- `documentStore.isFocusMode: boolean` state toggle
- CSS class on `<App>` root: `focus-mode` hides ribbon, titlebar, status bar with transitions
- Floating mini-toolbar component shows on text selection in focus mode
- Press `Esc` or `F11` to exit

**Effort:** 🟢 Low (mostly CSS + one state flag)

---

#### 5. Font Preview in Font Picker
**What:** Each font name in the font dropdown renders in its own typeface (like Word's font picker).

**Why:** Users currently select fonts blindly. This is a major usability win.

**How:**
- Apply `font-family: <fontName>` inline style to each `<option>` or custom list item
- Group into: Recently Used, System Fonts, Web-Safe Fonts
- Add a search/filter input at the top of the dropdown

**Effort:** 🟢 Low–Medium

---

#### 6. Recently Used & Pinned Fonts
**What:** Top section of the font picker shows "Recently Used" (last 5 fonts) and "Pinned" fonts with a pin icon.

**Why:** Users repeatedly use the same 2–3 fonts. Saves time.

**How:**
- `documentStore.recentFonts: string[]` (max 5, FIFO)
- `documentStore.pinnedFonts: string[]` (user-managed, persisted to localStorage)
- Update `recentFonts` whenever font changes

**Effort:** 🟢 Low

---

#### 7. Custom AutoCorrect / Text Expansion
**What:** Options → AutoCorrect tab → user defines abbreviations + expansions (e.g., `btw` → `by the way`, `sig` → personal signature block).

**Why:** Power users rely on this heavily. Also catches common typos automatically.

**How:**
- `documentStore.autoCorrectRules: { trigger: string; replacement: string }[]` persisted to `localStorage`
- In `DocumentCanvas.tsx` `handleInput`, after each space/punctuation, scan last word against rules and replace via `execCommand('insertText')`
- UI: table in Options dialog (General tab) to add/edit/delete/import rules

**Effort:** 🟡 Medium

---

#### 8. Named Version Snapshots
**What:** File menu → "Save Version" → prompt for a name → stores a timestamped copy of the document content. "Version History" panel shows all snapshots with restore/compare buttons.

**Why:** "Oh no, I deleted that section 20 minutes ago" is a universal pain point. Named snapshots give users a safety net beyond undo history.

**How:**
- `documentStore.versions: { name: string; timestamp: number; content: string; wordCount: number }[]`
- Persisted to `localStorage` (or Tauri `app_data_dir()` file)
- Version History panel in Backstage showing list with diff preview on hover

**Effort:** 🟡 Medium

---

#### 9. Export to PDF with Options Dialog
**What:** File → Export → PDF → opens a dialog with options: page range, image quality (72/150/300 dpi), include metadata, password protection toggle, open after export.

**Why:** PDF export exists but currently has no options — power users expect control.

**How:**
- Create `ExportPdfDialog.tsx` with the above options
- Pass options to the existing `exportToPdf()` function in `exportEngine.ts`
- Tauri backend can use `printToPDF` with quality settings

**Effort:** 🟡 Medium

---

#### 10. Document Templates Gallery (New Dialog)
**What:** File → New → opens a full-screen template gallery with categories (Blank, Resume, Cover Letter, Report, Invoice, Letter, Newsletter, Brochure). Clicking a template loads it with pre-filled placeholder text.

**Why:** `DOCUMENT_TEMPLATES` already exists in `lib/templates.ts` — the gallery just needs a richer UI with thumbnail previews.

**How:**
- Redesign the "New" section in `BackstageView.tsx` as a full gallery grid
- Add thumbnail `<canvas>` previews or static PNG screenshots per template
- Add category filter tabs
- Allow user to add custom templates (save current document as template)

**Effort:** 🟡 Medium

---

### 🟡 Phase 2 — Medium Impact, Medium Effort
*Meaningful additions that require more design/integration work.*

---

#### 11. Track Changes (Full Implementation)
**What:** Review tab → Track Changes toggle → all insertions shown in green underline, deletions in red strikethrough, with author name and timestamp on hover. Accept/Reject All or per-change buttons.

**Current state:** Track Changes toggle exists in the UI but is not functional (local state only).

**How:**
- `documentStore.trackChanges: boolean`
- `documentStore.revisions: Revision[]` where `Revision = { id, type: 'insert'|'delete', content, author, timestamp, startOffset, endOffset }`
- Intercept `handleInput`/`handleBackspace`/`handleDelete` when track changes is on — instead of directly modifying content, push a revision
- Render revisions as decorated spans in the canvas
- Accept/Reject UI: contextual menu on revision span + bulk buttons in Review tab

**Effort:** 🔴 High

---

#### 12. Comments Panel (Threaded)
**What:** Comments dialog already exists. Enhance to: show all comments in a right-side panel; support threaded replies; mark as resolved; filter by author.

**How:**
- `documentStore.comments: Comment[]` where `Comment = { id, anchor, text, author, timestamp, replies: Reply[], resolved: boolean }`
- Render comment anchors as yellow highlight spans in canvas
- Comments Panel component (right sidebar, toggleable from Review tab)
- Reply/Resolve/Delete actions per comment

**Effort:** 🟠 Medium-High

---

#### 13. Outline View
**What:** View tab → Outline View → shows document as a collapsible heading tree with body text collapsed under each heading. Drag headings to reorder document sections.

**How:**
- New view mode `'outline'` in `documentStore.viewMode`
- `OutlineView.tsx` component: parse HTML headings → render tree with indented levels
- Drag-and-drop to reorder (swap heading + all content until next same-level heading)
- Promote/demote heading level buttons

**Effort:** 🔴 High

---

#### 14. Form Fields (Fillable Documents)
**What:** Insert tab (or Developer tab) → Form controls: Text Field, Checkbox, Dropdown, Date Picker. Inserted as interactive HTML form elements in the canvas. "Protect Form" mode locks all non-form content.

**How:**
- Form field types as specialized HTML `<input>`, `<select>`, `<input type="date">` elements
- Store field definitions in `documentStore.formFields[]`
- "Protect Form" mode: `contenteditable="false"` on all non-form regions; only `<input>` elements active
- Export to PDF includes form fields as PDF form fields

**Effort:** 🔴 High

---

#### 15. Section Breaks (Continuous, Next Page, Even/Odd Page)
**What:** Insert → Breaks → Section Break submenu with 4 types. Each section can have independent margins, columns, headers/footers, and orientation.

**Current state:** Page breaks and column breaks exist. Section breaks are more complex (per-section settings).

**How:**
- `documentStore.sections: Section[]` where `Section = { startPageIndex, margins, columns, orientation, headerFooter }`
- Insert section break marker as a special HTML element (`<div data-break="section-next-page">`)
- Canvas renderer respects section boundaries for margin/column changes

**Effort:** 🔴 High

---

#### 16. Find & Replace Enhancements
**What:** Current Find & Replace dialog — enhance with: Match case, Whole word, Use wildcards/regex, Replace All with count confirmation, highlight all matches in canvas simultaneously.

**How:**
- Extend `FindReplaceDialog.tsx` with option checkboxes
- `documentStore.findMatches: Match[]` — all positions of current search term, highlighted as spans
- Replace All returns `{ count: number }` and shows confirmation toast

**Effort:** 🟡 Medium

---

#### 17. AI Translation (Copilot Integration)
**What:** Review tab → Translate → select source/target language → selected text or whole document is sent to Copilot/Gemini API for translation, result shown in a side panel with "Accept" button.

**How:**
- `TranslateDialog.tsx` with language dropdowns (top 20 world languages)
- Call Gemini API via Tauri backend with `translate the following from {src} to {dest}: {text}`
- Show result in dialog; "Insert" replaces selection or appends after selection

**Effort:** 🟡 Medium (mostly API call wiring)

---

### 🔵 Phase 3 — High Value, High Effort
*These are transformative features that significantly increase the app's market value.*

---

#### 18. Custom Style Creator
**What:** Home tab → Styles panel → right-click style → "Modify" or "New Style" → opens a style editor dialog with font, size, color, spacing, borders, numbering options.

**How:**
- `documentStore.customStyles: CustomStyle[]` persisted to `localStorage`
- `StyleEditorDialog.tsx` — same controls as Font + Paragraph dialogs, combined
- Apply custom styles via `execCommand('formatBlock')` + `class` attribute

**Effort:** 🟠 Medium-High

---

#### 19. Customizable Quick Access Toolbar (QAT)
**What:** A small always-visible toolbar below/above the ribbon title showing user-pinned commands. Right-click any ribbon button → "Add to Quick Access Toolbar". Drag to reorder. Visible in all ribbon tab states.

**How:**
- `documentStore.qatCommands: QATCommand[]` persisted to `localStorage`
- `QuickAccessToolbar.tsx` rendered in `WindowsTitlebar.tsx`
- Ribbon buttons emit `data-qat-command` attribute; right-click context menu adds them to QAT

**Effort:** 🟠 Medium-High

---

#### 20. Custom Keyboard Shortcuts
**What:** Options → Customize Keyboard Shortcuts tab → table of all commands with their current shortcut; user clicks a row and presses a new key combo to rebind.

**How:**
- `documentStore.keyBindings: Record<string, string>` (command → key combo), persisted
- `DocumentCanvas.tsx` keydown handler reads from `keyBindings` store instead of hardcoded strings
- Conflict detection: warn if new binding already assigned

**Effort:** 🟠 Medium-High

---

## Personalization Features

### 🎨 Theme & Visual Customization

| # | Feature | Description | Priority |
|---|---------|-------------|----------|
| P1 | **Custom Theme Builder** | User defines their own color palette (accent, background, text, border) + font pairing saved as a named theme in Options → Themes. Appears in the Design tab color gallery. | 🟡 Medium |
| P2 | **Interface Density** | Options → General → Ribbon Size: Compact (24px rows), Normal (current), Comfortable (40px rows). Affects ribbon height and icon sizes. | 🟢 Low |
| P3 | **Page Canvas Texture** | Options → Display → Page Background: Plain White (default), Cream, Linen, Graph Paper, Dark Paper (in dark mode). Applied as canvas background CSS. | 🟢 Low |
| P4 | **Custom Color Palette** | "+" button in any color picker opens a custom color editor; saved colors appear as a "Custom" section in all pickers across the app. | 🟡 Medium |
| P5 | **Cursor/Caret Style** | Options → Advanced → Cursor Style: Thin Line, Medium, Block; Blink Rate: Fast/Normal/Slow/None. Applied via CSS custom property on canvas. | 🟢 Low |
| P6 | **Accent Color for App Chrome** | Options → General → App Accent Color: choose from 8 preset hues (blue, teal, violet, rose, amber, green, slate, custom). Updates `--accent` CSS variable across the whole app. | 🟢 Low |

---

### 📝 Writing & Editing Personalization

| # | Feature | Description | Priority |
|---|---------|-------------|----------|
| P7 | **Default Font & Paragraph Settings** | "Set as Default" button in Font dialog and Paragraph dialog saves those settings as the default for all new documents. Persisted to `localStorage`. | 🟢 Low |
| P8 | **Custom AutoCorrect / Text Expansion** | *(Also in Phase 1 #7 above)* User-defined abbreviation expansion rules. | 🟡 Medium |
| P9 | **Paragraph Style Quick Gallery** | User can pin favorite paragraph styles to a "Favorites" section at the top of the Styles gallery. Drag to reorder pinned styles. | 🟢 Low |
| P10 | **Line Spacing Named Presets** | Options → Paragraph → user creates named spacing presets (e.g. "My Draft Spacing: 1.5, 12pt after") — appear in the line spacing dropdown. | 🟢 Low |
| P11 | **Custom Watermarks Library** | Watermark dialog — save the current watermark configuration as a named preset. Saved presets appear at the top of the watermark gallery. | 🟢 Low |
| P12 | **Language & Custom Dictionary** | Options → Proofing → add words to personal dictionary; import word list from .txt file; manage ignored words. | 🟡 Medium |

---

### 🖥️ App Behavior Personalization

| # | Feature | Description | Priority |
|---|---------|-------------|----------|
| P13 | **Startup Behavior** | Options → General → On Startup: Open last file, Open new blank document, Show template gallery, Show Start Screen. | 🟢 Low |
| P14 | **Recent Documents Thumbnails** | File → Open → Recent Documents shows canvas thumbnail previews (generated on save) alongside file names. | 🟡 Medium |
| P15 | **Status Bar Customization** | Right-click status bar → customize which items show: Word Count, Page Number, Zoom slider, Spell Check count, Language, Autosave status. | 🟢 Low |
| P16 | **Ribbon Tab Order** | Options → Customize Ribbon → drag ribbon tabs to reorder; show/hide individual tabs. | 🟠 Medium-High |
| P17 | **Notification Toast Customization** | Options → Advanced → Toast Notifications: position (top-right/bottom-right/bottom-center), duration (1s/2s/3s/never), style (minimal/full). | 🟢 Low |
| P18 | **Auto-Save Interval** | Options → Save → AutoSave interval slider (15s / 30s / 1min / 2min / 5min / Disabled). Already partially in UI, needs live wiring. | 🟢 Low |

---

## Implementation Roadmap

```mermaid
flowchart LR
    subgraph Phase1["🟢 Phase 1 — Quick Wins"]
        F1["Navigation Pane"]
        F2["TOC Generator"]
        F4["Focus Mode"]
        F5["Font Preview"]
        F6["Font Recents/Pins"]
        F7["AutoCorrect"]
        F8["Version Snapshots"]
        F9["PDF Export Options"]
        F10["Templates Gallery"]
    end
    subgraph Phase2["🟡 Phase 2 — Medium Effort"]
        F11["Track Changes"]
        F12["Comments Panel"]
        F13["Outline View"]
        F14["Form Fields"]
        F15["Section Breaks"]
        F16["Find+Replace Enhanced"]
        F17["AI Translation"]
    end
    subgraph Phase3["🔵 Phase 3 — Major Features"]
        F18["Custom Style Creator"]
        F19["Quick Access Toolbar"]
        F20["Custom Keyboard Shortcuts"]
    end
    subgraph Personalization["🎨 Personalization (any phase)"]
        P1["Custom Theme Builder"]
        P2["Interface Density"]
        P3["Canvas Texture"]
        P4["Custom Color Palette"]
        P6["Accent Color"]
        P7["Default Font/Para Settings"]
        P13["Startup Behavior"]
        P15["Status Bar Customization"]
    end

    Phase1 --> Phase2 --> Phase3
```

---

## Priority Decision Matrix

| Feature | User Impact | Implementation Effort | Priority Score |
|---------|------------|----------------------|---------------|
| Focus / Distraction-Free Mode | ⭐⭐⭐⭐⭐ | 🟢 Low | **10** |
| Font Preview in Picker | ⭐⭐⭐⭐⭐ | 🟢 Low | **10** |
| Navigation Pane | ⭐⭐⭐⭐⭐ | 🟡 Medium | **9** |
| Interface Density (Compact ribbon) | ⭐⭐⭐⭐ | 🟢 Low | **9** |
| Page Canvas Texture | ⭐⭐⭐⭐ | 🟢 Low | **9** |
| Default Font/Paragraph Settings | ⭐⭐⭐⭐ | 🟢 Low | **9** |
| App Accent Color | ⭐⭐⭐⭐ | 🟢 Low | **9** |
| TOC Generator | ⭐⭐⭐⭐⭐ | 🟡 Medium | **8** |
| Named Version Snapshots | ⭐⭐⭐⭐ | 🟡 Medium | **8** |
| Custom AutoCorrect | ⭐⭐⭐⭐ | 🟡 Medium | **8** |
| Footnotes & Endnotes | ⭐⭐⭐⭐⭐ | 🟠 Med-High | **7** |
| AI Translation | ⭐⭐⭐⭐ | 🟡 Medium | **7** |
| Track Changes | ⭐⭐⭐⭐ | 🔴 High | **5** |
| Custom Styles Creator | ⭐⭐⭐⭐⭐ | 🟠 Med-High | **5** |
| Form Fields | ⭐⭐⭐ | 🔴 High | **3** |

---

## Open Questions for You

> [!IMPORTANT]
> **Please answer these before I begin implementing:**

1. **Which phase should I start with?** (Recommend: Phase 1 + all low-effort personalization items simultaneously)
2. **AI Translation** — should it use the already-integrated Copilot/Gemini backend, or a standalone API key the user provides in Options?
3. **Track Changes** — is this a priority? It's the highest effort feature on the list.
4. **Version Snapshots storage** — store in `localStorage` (fast, limited to ~5MB), or write `.versions` file alongside the document using Tauri's filesystem API (unlimited)?
5. **Custom Theme Builder** — should custom themes sync to the existing Design tab color palette gallery, or live separately in Options only?
6. **Any features you want to add or remove from this plan?**
