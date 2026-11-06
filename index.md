# Lord's Words (DocuWord Pro) - Codebase Index & Feature Map

> **Purpose**: This file provides a comprehensive, structured map of the entire codebase for AI assistants and developers. Use this index to locate features instantly, understand module relationships, and make rapid, safe edits without regressions.

---

## 1. High-Level Architecture Overview

**Lord's Words (DocuWord Pro)** is a desktop-grade web and native (Tauri) Microsoft Word 365 clone. It features a high-fidelity Microsoft 365 Ribbon UI, an offline-first high-DPI HTML5 Canvas typography and page layout engine, extensive dialogs/modals, comprehensive OpenXML `.docx` import/export, offline spellchecking via web workers, and Gemini AI Copilot integration.

### Core Architecture Layers:
1. **Application Shell (`src/App.tsx`)**:
   - Manages top-level layout, hotkeys (e.g. `Ctrl+K`), ribbon command execution, and acts as the orchestrator between the ribbon, canvas ref, and dialogs.
2. **Global State Store (`src/store/documentStore.ts`)**:
   - Central Zustand store managing document content, typography metadata, pagination, undo/redo history, ribbon tabs, active formatting, modal visibility states, theme, and mail merge state.
3. **Canvas Engine (`src/components/canvas/DocumentCanvas.tsx` & `src/services/nativeDocxEngine.ts`)**:
   - Canvas-based multi-page renderer handling high-DPI font rasterization, caret positioning, text selections, floating Microsoft Word Mini Toolbar (`MiniFormatToolbar.tsx`), page breaks, watermarks, headers/footers, table cells, squiggly spellcheck underlines, and hybrid DOM overlays for interactive graphics (SmartArt, Charts, Images, Drawings).
4. **Office Ribbon System (`src/components/ribbon/`)**:
   - Tab header, collapse/expand toggle, Quick Access tools, standard navigation tabs, and dynamic contextual tabs that light up when elements (tables, images, SmartArt, charts, drawings) are selected.
   - *Note*: As per design rules, each tab in `src/components/ribbon/tabs/` is maintained as a cohesive unit.
5. **Backstage System (`src/components/backstage/`)**:
   - Full-screen Microsoft Word Backstage ("File" button) split into modular sections for Info, New Templates, Open, Save, Save As, Print, Share, Export, Account, and Word Options.
6. **Dialogs & Modals (`src/components/dialogs/`)**:
   - 30+ dedicated Word-authentic modals for formatting, page setup, borders, mail merge, equations, symbols, charts, bookmarks, links, etc.
7. **Document Import / Export (`src/lib/`)**:
   - Client-side OpenXML/DOCX parser, HTML exporter, PDF exporter, ODT exporter, and text converters.

---

## 2. Directory Structure

```
Lord-sWords/
├── public/                     # Static assets, KaTeX fonts, icons, dictionary files
├── src/
│   ├── App.tsx                 # Root application component & command orchestration
│   ├── index.css               # Global Tailwind CSS styles & typography fonts
│   ├── main.tsx                # React root mount entry point
│   ├── components/
│   │   ├── backstage/          # Word "File" backstage view & navigation
│   │   │   ├── BackstageView.tsx       # Main backstage container
│   │   │   ├── BackstageSidebar.tsx    # Left navigation rail
│   │   │   └── sections/               # Modular backstage views
│   │   │       ├── HomeSection.tsx     # Word 365 Home / Landing Page with templates & recents
│   │   │       ├── AccountSection.tsx  # User info & Office theme switcher
│   │   │       ├── CloseModal.tsx      # Unsaved changes save prompt
│   │   │       ├── CloseSection.tsx    # Close document panel
│   │   │       ├── ExportSection.tsx   # Export to DOCX, PDF, ODT, TXT, HTML
│   │   │       ├── InfoSection.tsx     # Document properties, stats, dates
│   │   │       ├── NewSection.tsx      # Templates gallery
│   │   │       ├── OpenSection.tsx     # Recent files & disk file picker
│   │   │       ├── OptionsSection.tsx  # Word Options dialog (6 tabs)
│   │   │       ├── PrintSection.tsx    # Print preview & printer configuration
│   │   │       ├── SaveAsSection.tsx   # Save as filename & format selector
│   │   │       └── ShareSection.tsx    # Web link, email attachment, copy HTML
│   │   ├── canvas/             # Document rendering, rulers & canvas overlays
│   │   │   ├── canvasUtils.ts          # Geometric helpers, page breaks, borders
│   │   │   ├── CanvasCommentItem.tsx   # Yellow comment sticky note & anchor
│   │   │   ├── CanvasIllustrationItem.tsx # DOM wrapper for Charts, SmartArt, Drawings
│   │   │   ├── DocumentCanvas.tsx      # Main hardware-accelerated 2D canvas
│   │   │   ├── HorizontalRuler.tsx     # Ruler scale, margins & tab stop selector
│   │   │   ├── MiniFormatToolbar.tsx   # Word 365 floating selection Mini Toolbar
│   │   │   ├── NativeDocxCanvas.tsx    # Native docx layout fallback canvas
│   │   │   ├── PageFooter.tsx          # Page footer renderer
│   │   │   ├── PageHeader.tsx          # Page header renderer
│   │   │   ├── ReadModeView.tsx        # Distraction-free Read Mode view
│   │   │   ├── SpellingPopover.tsx     # Spellcheck suggestion popover
│   │   │   ├── WebLayoutToolbar.tsx    # Web responsive viewport switcher
│   │   │   └── overlays/
│   │   │       ├── ImageOverlay.tsx    # Image selection, handles & rotation
│   │   │       └── SmartArtOverlay.tsx # SmartArt selection bounding box
│   │   ├── copilot/            # AI Copilot assistant
│   │   │   └── CopilotDrawer.tsx       # Slide-out AI writing assistant drawer
│   │   ├── desktop/            # Desktop titlebar & window chrome
│   │   │   └── WindowsTitlebar.tsx     # Quick Access, Title rename, Window controls
│   │   ├── dialogs/            # Modal dialogs & property panes
│   │   │   ├── AppDialogContainer.tsx  # Registry hosting 25+ application dialogs
│   │   │   ├── PageBorderDialog.tsx    # Borders and Shading dialog controller
│   │   │   ├── PageSetupDialog.tsx     # Page Setup dialog controller
│   │   │   ├── pageborder/             # Modular subcomponents for PageBorderDialog
│   │   │   │   ├── BorderOptionsModal.tsx
│   │   │   │   ├── PageBorderIcons.tsx
│   │   │   │   ├── PageBorderTab.tsx
│   │   │   │   ├── ParagraphBordersTab.tsx
│   │   │   │   └── ShadingTab.tsx
│   │   │   ├── pagesetup/              # Modular subcomponents for PageSetupDialog
│   │   │   │   ├── PageSetupColumnsTab.tsx
│   │   │   │   ├── PageSetupLayoutTab.tsx
│   │   │   │   ├── PageSetupMarginsTab.tsx
│   │   │   │   ├── PageSetupPaperTab.tsx
│   │   │   │   └── PageSetupPreview.tsx
│   │   │   └── [Individual Dialog Modals - see Section 4]
│   │   ├── icons/              # Word 365 bespoke SVG icons
│   │   │   └── OfficeIcons.tsx         # Comprehensive Office 365 SVG icon library
│   │   ├── navigation/         # Word left-hand navigation pane
│   │   │   └── NavigationPane.tsx      # Headings, Pages thumbnails, and Search Results
│   │   ├── ribbon/             # Microsoft Word Ribbon
│   │   │   ├── OfficeRibbon.tsx        # Ribbon container, tab bar, portaled modals
│   │   │   └── tabs/                   # Tab components (kept intact)
│   │   │       ├── HomeTab.tsx
│   │   │       ├── InsertTab.tsx
│   │   │       ├── DesignTab.tsx
│   │   │       ├── LayoutTab.tsx
│   │   │       ├── ReferencesTab.tsx
│   │   │       ├── MailingsTab.tsx
│   │   │       ├── ReviewTab.tsx
│   │   │       ├── ViewTab.tsx
│   │   │       ├── CopilotTab.tsx
│   │   │       ├── TableDesignTab.tsx      (Contextual)
│   │   │       ├── SmartArtDesignTab.tsx   (Contextual)
│   │   │       ├── ChartDesignTab.tsx      (Contextual)
│   │   │       ├── PictureFormatTab.tsx    (Contextual)
│   │   │       └── DrawingToolsTab.tsx     (Contextual)
│   │   └── statusbar/          # Office 365 Status Bar
│   │       └── StatusBar.tsx           # Page count, word count, spell status, zoom
│   ├── hooks/
│   │   ├── useAutoSave.ts              # LocalStorage auto-save ticker (30s interval)
│   │   └── useSpellCheck.ts            # Hook bridging document text to spell worker
│   ├── lib/
│   │   ├── designThemes.ts             # Office color palettes, theme fonts & styling
│   │   ├── docxOpenXmlImporter.ts      # Native client-side DOCX OpenXML unpacker
│   │   ├── exportEngine.ts             # DOCX, PDF, ODT, TXT, HTML generation
│   │   ├── graphicsGenerators.ts       # SmartArt & Chart SVG generators
│   │   ├── hunspellEngine.ts           # Offline dictionary lookup engine
│   │   ├── illustrationRasterizer.ts   # Vector to bitmap rasterization
│   │   ├── importEngine.ts             # File upload processor
│   │   ├── spellChecker.ts             # Trie-based dictionary spellcheck with soundex
│   │   └── templates.ts                # Word templates (Resume, Newsletter, etc.)
│   ├── services/
│   │   ├── docx/                       # Modularized DOCX layout and editing engine
│   │   │   ├── docxTypes.ts            # AST definitions, block types, selection & history types
│   │   │   ├── docxUnits.ts            # Twips, px, pt conversion & canvas font measurement
│   │   │   ├── docxFactory.ts          # Default run, paragraph, and clean document factories
│   │   │   ├── docxLayout.ts           # Word-wrap, line layout, paragraph borders, pagination
│   │   │   ├── docxHitTest.ts          # Geometric hit-testing, caret rects, coordinates
│   │   │   ├── docxHtmlConverter.ts    # Rich HTML <-> Docx AST bidirectional converter
│   │   │   └── engine/                 # Layered, single-inheritance engine classes
│   │   │       ├── docxBaseEngine.ts       # State, history, undo/redo, layout refresh
│   │   │       ├── docxSelectionEngine.ts  # Selections, bounding boxes, active formatting
│   │   │       ├── docxEditingEngine.ts    # Text typing, backspace, delete, split, breaks
│   │   │       ├── docxFormattingEngine.ts # Fonts, paragraph borders, shading, WordArt
│   │   │       ├── docxTableEngine.ts      # Table manipulation, rows/cols, cell borders
│   │   │       ├── docxMediaEngine.ts      # Pictures, crop, effects, SmartArt, Charts
│   │   │       ├── docxDesignEngine.ts     # Themes, style sets, color palettes, watermark
│   │   │       └── docxReferenceEngine.ts  # Bookmarks, comments, TOC, footnotes, index
│   │   ├── microservices.ts            # Copilot Gemini AI API calls
│   │   ├── nativeDocxEngine.ts         # Unified engine facade & search engine (subclasses docxReferenceEngine)
│   │   └── tauriDocxService.ts         # Bridge between Canvas UI and layout engine
│   ├── store/
│   │   └── documentStore.ts            # Central Zustand store (state & actions)
│   ├── types/
│   │   └── document.ts                 # TypeScript types and interfaces
│   └── workers/
│       ├── spellcheck.worker.ts        # Web Worker running background spell checks
│       └── spellCheckWorkerClient.ts   # Web Worker RPC client wrapper
```

---

## 3. Ribbon Tabs Feature Matrix

The ribbon tabs are located in `src/components/ribbon/tabs/`. Each tab component encapsulates its ribbon toolbar groups, dropdown galleries, and command dispatchers:

| Ribbon Tab | File | Key Features & Commands Implemented |
|---|---|---|
| **Home** | [`HomeTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/HomeTab.tsx) | Clipboard (Cut, Copy, Paste, Format Painter), Font styling (Family picker, Size, Bold, Italic, Underline styles, Strikethrough, Subscript, Superscript, Text Effects, Highlight, Font Color, Change Case, Clear Formatting), Paragraph (Bullets, Numbering, Multilevel list, Indents, Sort, Alignment, Line Spacing, Shading, Individual Paragraph Borders: Top, Bottom, Left, Right toggleable independently or combined, Outside Borders, No Border), Styles Gallery (Normal, Heading 1-4, Title, Subtitle, Quote), Editing (Find, Replace with live document-wide highlight and navigation, Select All / Block). |
| **Insert** | [`InsertTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/InsertTab.tsx) | Pages (Cover Page, Blank Page, Page Break), Tables (Interactive grid insert, Table Presets), Illustrations (Pictures from disk, Stock Images, Shapes / Drawing Modal, Icons library, 3D/SmartArt Gallery, Charts), Media (Online Video), Links (Hyperlink Ctrl+K, Bookmark, Cross-reference), Comments (New comment), Header & Footer (Header, Footer, Page Numbers), Text (Text Box, WordArt, Drop Cap), Symbols (Equation editor with KaTeX, Symbol library). |
| **Design** | [`DesignTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/DesignTab.tsx) | Document Themes (Office, Celestial, Circuit, Damask, etc.), Style Sets (Basic, Elegant, Modern, Centered), Color Palettes, Font Pairings, Paragraph Spacing presets, Page Background (Watermark dialog, Page Color picker, Page Borders dialog). |
| **Layout** | [`LayoutTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/LayoutTab.tsx) | Page Setup (Margins dropdown & custom dialog, Orientation Portrait/Landscape, Size Letter/A4/Legal, Columns 1/2/3/Left/Right, Breaks Page/Column/Section, Line Numbers, Hyphenation), Paragraph Indents (Left & Right in inches), Paragraph Spacing (Before & After in pt), Arrange (Position, Wrap Text, Bring Forward, Send Backward, Selection Pane, Align, Group, Rotate). |
| **References** | [`ReferencesTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/ReferencesTab.tsx) | Table of Contents (Automatic tables, Custom TOC dialog), Footnotes (Insert Footnote, Insert Endnote, Next Footnote, Footnote Options), Research (Smart Lookup, Researcher), Citations & Bibliography (Insert Citation, Manage Sources, Citation Style APA/MLA/Chicago, Bibliography), Captions (Insert Caption, Table of Figures), Index (Mark Entry, Insert Index), Table of Authorities. |
| **Mailings** | [`MailingsTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/MailingsTab.tsx) | Create (Envelopes, Labels dialogs), Start Mail Merge (Letters, Email, Envelopes, Labels, Directory), Select Recipients (Type New List, Use Existing, Outlook Contacts), Write & Insert Fields (Highlight Merge Fields, Address Block, Greeting Line, Insert Merge Field), Preview Results (First, Previous, Record Index, Next, Last, Find Recipient, Auto Check for Errors), Finish & Merge (Edit Individual Documents, Print, Send Email). |
| **Review** | [`ReviewTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/ReviewTab.tsx) | Proofing (Spelling & Grammar dialog, Thesaurus, Word Count dialog), Speech (Read Aloud), Accessibility (Check Accessibility), Language (Translate, Language preferences), Comments (New Comment, Delete, Previous, Next, Show Comments), Tracking (Track Changes, Display for Review), Compare Documents. |
| **View** | [`ViewTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/ViewTab.tsx) | Views (Read Mode, Print Layout, Web Layout, Outline View, Draft View), Immersive (Learning Tools / Immersive Reader with Column Width, Page Color, Text Spacing, Syllables, Read Aloud), Page Movement (Vertical vs. Side-to-Side with horizontal scrolling & page turners), Show (Ruler, Gridlines, Navigation Pane), Zoom (Zoom dialog with scaling preview, 100%, One Page, Multiple Pages, Page Width), Window (New Window, Arrange All, Split / Remove Split with draggable resize bar, View Side by Side, Synchronous Scrolling, Reset Window Position, Switch Windows menu), Macros (View Macros dialog & dropdown). |
| **Copilot** | [`CopilotTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/CopilotTab.tsx) | Quick action to launch the AI Copilot Assistant drawer for drafting, rewriting, summarizing, and document brainstorming. |
| **Table Design** *(Contextual)* | [`TableDesignTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/TableDesignTab.tsx) | Appears when table is selected. Table Style Options (Header Row, Total Row, Banded Rows, First Column, Last Column, Banded Columns), Table Styles Gallery (Light, Medium, Dark colored styles), Shading, Borders (Borders dropdown, Border Styles, Border Color), Rows & Columns (Insert Above/Below, Insert Left/Right, Delete Row/Col/Table), Cell Alignment. |
| **SmartArt Design** *(Contextual)* | [`SmartArtDesignTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/SmartArtDesignTab.tsx) | Appears when SmartArt is selected. Create Graphic (Add Shape, Promote, Demote, Text Pane toggle), Layouts (List, Process, Cycle, Hierarchy, Relationship, Matrix, Pyramid), Change Colors theme, Reset Graphic, Arrange & Wrap Text. |
| **Chart Design** *(Contextual)* | [`ChartDesignTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/ChartDesignTab.tsx) | Appears when Chart is selected. Chart Elements (Title, Legend pos, Data labels), Chart Types (Bar, Column, Line, Pie, Area, Doughnut), Data (Edit Data in Grid), Dimensions (Width & Height in px), Arrange & Text Wrap. |
| **Picture Format** *(Contextual)* | [`PictureFormatTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/PictureFormatTab.tsx) | Appears when an Image is selected. Adjust (Remove Background, Corrections Brightness/Contrast, Color saturation/tone, Artistic Effects, Reset Picture), Picture Styles (Frames, Soft edges, Shadows), Picture Border & Effects, Alt Text, Size & Crop (Free crop, Aspect Ratio, Crop to Shape), Arrange & Text Wrap. |
| **Drawing Tools** *(Contextual)* | [`DrawingToolsTab.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/tabs/DrawingToolsTab.tsx) | Appears when an illustration/shape canvas is selected. Shape Styles, Fill Color, Stroke Color, Stroke Width, Edit in Drawing Modal, Delete Illustration. |

---

## 4. Dialogs & Modals Matrix

All 30+ application dialogs reside in `src/components/dialogs/`. Root-level dialogs are registered and rendered via [`AppDialogContainer.tsx`](file:///g:/Apps/Lord-sWords/src/components/dialogs/AppDialogContainer.tsx), while tab-specific contextual dialogs are portaled via [`OfficeRibbon.tsx`](file:///g:/Apps/Lord-sWords/src/components/ribbon/OfficeRibbon.tsx):

| Modal Name | File Path | Trigger / Purpose |
|---|---|---|
| **App Dialog Container** | `src/components/dialogs/AppDialogContainer.tsx` | Hosts and provides clean dependency injection for all global application dialogs. |
| **Find & Replace** | `src/components/dialogs/FindReplaceDialog.tsx` | `Ctrl+H` / Home Tab Find & Replace button. Supports live highlighting of all occurrences throughout the document, glowing active match with outline, prev/next match navigation, match counter badge (`Match X of Y`), single Replace with auto-advance, and Replace All. |
| **Word Count** | `src/components/dialogs/WordCountDialog.tsx` | Status Bar word count button or Review Tab. Shows pages, words, characters (with/without spaces), paragraphs, lines. |
| **Font Dialog** | `src/components/dialogs/FontDialog.tsx` | Home Tab Font corner launcher. Advanced font typography, sizing, effects, strikethrough, small caps. |
| **Paragraph Dialog** | `src/components/dialogs/ParagraphDialog.tsx` | Home Tab Paragraph corner launcher. Alignment, indents, line spacing, spacing before/after. |
| **Styles Pane** | `src/components/dialogs/StylesDialog.tsx` | Home Tab Styles corner launcher. List of document styles with live preview and apply button. |
| **Clipboard Pane** | `src/components/dialogs/ClipboardDialog.tsx` | Home Tab Clipboard corner launcher. History of copied items with paste-all and clear. |
| **Spelling & Grammar** | `src/components/dialogs/SpellingDialog.tsx` | Review Tab or Status Bar proofing button. Full document proofing wizard with suggestions, Ignore, and Add to Dictionary. |
| **Hyperlink Modal** | `src/components/dialogs/LinkModal.tsx` | `Ctrl+K` or Insert Tab Link button. URL, display text, open in new tab. |
| **Page Setup** | `src/components/dialogs/PageSetupDialog.tsx` | Layout Tab Page Setup corner launcher or ruler double-click. Modularized with `pagesetup/` subcomponents: Margins, Paper size, Layout (different first page), Columns. |
| **Page Borders & Shading** | `src/components/dialogs/PageBorderDialog.tsx` | Design Tab Page Borders button. Dedicated to page borders and shading: Presets (Box, Shadow, 3D, Custom, Art), Line styles, Colors, Edge toggles, and Page Shading. |
| **Watermark Dialog** | `src/components/dialogs/WatermarkDialog.tsx` | Design Tab Watermark button. Text watermark (Confidential, Draft, Urgent, Custom), font, size, angle, opacity, color. |
| **Columns Dialog** | `src/components/dialogs/ColumnsDialog.tsx` | Layout Tab Columns -> More Columns. Presets (1, 2, 3, Left, Right), custom column count, spacing gap, line between. |
| **Selection Pane** | `src/components/dialogs/SelectionPane.tsx` | Layout Tab Selection Pane. Displays all shapes, pictures, SmartArt, and illustrations on the page with visibility toggle and layer ordering. |
| **Drawing Modal** | `src/components/dialogs/DrawingModal.tsx` | Insert Tab Shapes / Drawing Tools. Full canvas freehand drawing, geometric shapes, colors, stroke width. |
| **Equation Editor** | `src/components/dialogs/EquationModal.tsx` | Insert Tab Equation button. Live KaTeX LaTeX equation editor with mathematical symbol keyboard. |
| **Symbol Modal** | `src/components/dialogs/SymbolModal.tsx` | Insert Tab Symbol button. Unicode symbol library (currency, math, arrows, latin). |
| **Icon Library** | `src/components/dialogs/IconLibraryModal.tsx` | Insert Tab Icons button. Searchable SVG icon library with category filtering. |
| **Stock Images** | `src/components/dialogs/StockImagesModal.tsx` | Insert Tab Stock Images. Curated high-resolution royalty-free photos. |
| **Online Video** | `src/components/dialogs/OnlineVideoModal.tsx` | Insert Tab Online Video. Embeds responsive YouTube, Vimeo, or web video players. |
| **SmartArt Gallery** | `src/components/dialogs/SmartArtGalleryModal.tsx` | Insert Tab SmartArt. Category gallery (List, Process, Cycle, Hierarchy, Relationship, Matrix, Pyramid). |
| **SmartArt Text Pane** | `src/components/dialogs/SmartArtTextPane.tsx` | SmartArt quick action or SmartArt Design tab. Bullet-list text editor synchronizing in real time with diagram shapes. |
| **Chart Data Modal** | `src/components/dialogs/ChartDataModal.tsx` | Chart quick action "Edit Data". Excel-like spreadsheet grid to edit chart categories and series numbers. |
| **Picture Crop Dialog** | `src/components/dialogs/PictureCropDialog.tsx` | Image overlay crop button or Picture Format tab. Aspect ratio presets (1:1, 4:3, 16:9), free crop. |
| **Header & Footer** | `src/components/dialogs/HeaderFooterModal.tsx` | Insert Tab Header/Footer. Custom header/footer text, distance from edge, presets. |
| **Page Number Dialog** | `src/components/dialogs/PageNumberDialog.tsx` | Insert Tab Page Number button or Backstage Info. Position (top/bottom, left/center/right), format (1, 2, 3 vs. Page X of Y). |
| **Bookmarks Modal** | `src/components/dialogs/BookmarksModal.tsx` | Insert Tab Bookmark button. Add named bookmarks, delete bookmarks, navigate to bookmark. |
| **Comment Modal** | `src/components/dialogs/CommentModal.tsx` | Review Tab or Insert Tab Comment button. Add comment text with author and timestamp. |
| **Table of Contents** | `src/components/dialogs/TableOfContentsDialog.tsx` | References Tab TOC. Formats, heading levels, tab leader dots. |
| **Smart Lookup Modal** | `src/components/dialogs/SmartLookupModal.tsx` | References Tab Smart Lookup. Web definition, search context, and researcher tool. |
| **Citation & Sources** | `src/components/dialogs/CitationSourceModal.tsx` | References Tab Manage Sources. Add/edit book, journal, website citations. |
| **Caption Dialog** | `src/components/dialogs/CaptionDialog.tsx` | References Tab Insert Caption. Figure, Table, Equation captions. |
| **Cross Reference** | `src/components/dialogs/CrossReferenceDialog.tsx` | References Tab Cross-reference. Link to headings, bookmarks, footnotes, figures. |
| **Mark Index** | `src/components/dialogs/MarkIndexDialog.tsx` | References Tab Mark Index. Main entry, subentry, cross-reference index marker. |
| **Mark Authority** | `src/components/dialogs/MarkAuthorityDialog.tsx` | References Tab Mark Citation for Table of Authorities. |
| **Footnote Options** | `src/components/dialogs/FootnoteOptionsDialog.tsx` | References Tab Footnotes corner launcher. Numbering format, starting number, continuous vs restart. |
| **Mail Merge Dialogs** | `EnvelopesLabelsDialog.tsx`, `MailMergeRecipientsDialog.tsx`, `AddressBlockDialog.tsx`, `GreetingLineDialog.tsx`, `InsertMergeFieldDialog.tsx`, `MatchFieldsDialog.tsx`, `FindRecipientDialog.tsx`, `CheckErrorsDialog.tsx`, `FinishMergeDialog.tsx` | Full Mailings suite: envelopes printing, CSV/JSON recipient management, field matching, preview, and output generation. |
| **Zoom Dialog** | `src/components/dialogs/ZoomDialog.tsx` | View Tab Zoom button. Authentic Word 365 Zoom dialog with presets (200%, 100%, 75%, Page width, Text width, Whole page, Many pages), custom percent spinner (10% - 500%), and interactive document preview thumbnail. |
| **Macros Dialog** | `src/components/dialogs/MacrosDialog.tsx` | View Tab Macros button. Word 365 Macros manager with macro definitions list, VBA code preview, built-in macros (`WordCountReport`, `CleanAllFormatting`, `FormatHeadingsModern`, `InsertTimestampSignature`, `ConvertHeadersUppercase`), run engine, and custom macro creation/deletion. |
| **Navigation Pane** | `src/components/navigation/NavigationPane.tsx` | View Tab Navigation Pane checkbox or Ctrl+F. Dockable left pane with three tabs: Headings (document outline with jump-to-section), Pages (thumbnail cards with click-to-navigate), and Results (live document search with match excerpts and highlights). |
| **Native Desktop Modal**| `src/components/dialogs/NativeDesktopModal.tsx` | Tauri native desktop integration status, features, and offline file system details. |

---

## 5. Backstage System ("File" Tab)

The Backstage system is located in `src/components/backstage/`. When the app launches or when clicking the blue **File** button on the ribbon, the full-screen view opens:

- [`BackstageView.tsx`](file:///g:/Apps/Lord-sWords/src/components/backstage/BackstageView.tsx): Controller component managing file I/O inputs, toast notifications, active section dispatch, keyboard `Escape` handler, and save execution.
- [`BackstageSidebar.tsx`](file:///g:/Apps/Lord-sWords/src/components/backstage/BackstageSidebar.tsx): Authentic Word navigation sidebar with back arrow, navigation items (Home, New, Open, Info, Save, Save As, Print, Share, Export, Close), and bottom items (Account, Options).
- **Sections (`src/components/backstage/sections/`)**:
  - `HomeSection.tsx`: Word 365 Start & Landing page displaying dynamic time-aware greeting ("Good morning / afternoon / evening"), "Blank document" card, featured templates row with "More templates" link, and recent documents list with single-click open and delete actions.
  - `NewSection.tsx`: Template selector (Blank, Resume, Proposal, Newsletter, Meeting Minutes, Academic Paper) with category filters and search bar.
  - `OpenSection.tsx`: Local file picker (.docx, .odt, .txt, .html) and recent documents list with delete action.
  - `SaveAsSection.tsx`: Custom filename input, format card selector (.docx, .pdf, .odt, .txt, .html), direct download execution.
  - `PrintSection.tsx`: Live sheet print preview, printer selector, copies counter, page range, orientation, and paper size.
  - `ShareSection.tsx`: Copy web link, copy rich HTML for email clients, compose mail with attachment preview, system share sheet.
  - `ExportSection.tsx`: Dedicated format export cards with descriptions for DOCX, PDF, ODT, TXT, HTML.
  - `CloseSection.tsx`: Close document handler with save prompt.
  - `AccountSection.tsx`: Executive user info, subscription status, Office Theme selector (Colorful, Dark, Light, System).
  - `OptionsSection.tsx`: Word Options tabbed dialog (General, Display, Proofing, Save, Language, Advanced).
  - `CloseModal.tsx`: Unsaved changes confirmation modal.

---

## 6. Document Canvas & Page Layout Engine

The canvas rendering pipeline is located in `src/components/canvas/` and backed by `src/services/nativeDocxEngine.ts`:

- [`DocumentCanvas.tsx`](file:///g:/Apps/Lord-sWords/src/components/canvas/DocumentCanvas.tsx):
  - Hardware-accelerated 2D canvas per page sheet (`HTMLCanvasElement`).
  - Virtualized rendering based on zoom factor (`metadata.zoom`).
  - Invisible `<textarea>` tethered directly to the caret coordinates (`CaretRect`) to capture IME, keystrokes, navigation, and clipboard events.
  - Blinking vertical blue caret.
  - Imperative handle (`DocumentCanvasHandle`) exposing 40+ editing and formatting commands to `App.tsx`.
- [`ReadModeView.tsx`](file:///g:/Apps/Lord-sWords/src/components/canvas/ReadModeView.tsx):
  - Distraction-free, centered reading mode disabling editing tools and maximizing readability.
- [`CanvasCommentItem.tsx`](file:///g:/Apps/Lord-sWords/src/components/canvas/CanvasCommentItem.tsx):
  - Floating yellow speech icon and expandible sticky note with folded kink, author, timestamp, selected snippet, and delete button.
- [`CanvasIllustrationItem.tsx`](file:///g:/Apps/Lord-sWords/src/components/canvas/CanvasIllustrationItem.tsx):
  - Interactive HTML graphic wrapper for SmartArt, Charts, Equations, and Drawings.
  - Freeform dragging, 8 resize handles with live dimension badge pill, circular rotation handle with 90° snap detection, and floating quick action bar.
- [`HorizontalRuler.tsx`](file:///g:/Apps/Lord-sWords/src/components/canvas/HorizontalRuler.tsx):
  - Top margin ruler synchronized with canvas scroll and zoom.
  - Interactive markers for Left Margin, Right Margin, First-Line Indent, and Hanging Indent.
  - Tab Stop Selector button cycling through Left (`⌐`), Center (`┴`), Right (`¬`), Decimal (`┴·`), and Bar (`│`) tab stops.
- [`SpellingPopover.tsx`](file:///g:/Apps/Lord-sWords/src/components/canvas/SpellingPopover.tsx):
  - Contextual proofing menu on misspelled word click with spellcheck suggestions, Ignore Once, Ignore All, and Add to Dictionary.

---

## 7. Global State Management (`src/store/documentStore.ts`)

The store uses Zustand (`useDocumentStore`) and contains the following slices:

| State Slice | Description & Key Properties |
|---|---|
| **Document Content & Metadata** | `content` (HTML string), `metadata` (title, author, margins, orientation, pageSize, zoom, pageBorder, watermark, columns, columnGap, columnLineBetween, differentFirstPage, pageNumberFormat, pageNumberPosition). |
| **History & Undo/Redo** | `undoHistory`, `redoHistory`, `canUndo`, `canRedo`, `undo()`, `redo()`, `maxHistorySteps`. |
| **UI & View Mode** | `activeTab`, `isBackstageOpen`, `backstageActiveSection`, `isCopilotOpen`, `viewMode` (`print` \| `web`), `webViewport` (`desktop` \| `tablet` \| `mobile` \| `fluid`), `isReadMode`, `isRulerVisible`, `isDarkCanvas`, `appTheme` (`colorful` \| `dark` \| `light` \| `system`). |
| **Pagination** | `currentPage`, `totalPages`, `setCurrentPage()`, `setTotalPages()`. |
| **Active Selection Formatting** | `activeFormatting` (bold, italic, underline, strikethrough, fontFamily, fontSize, color, highlight, align, listType). |
| **Mail Merge** | `mailMergeType`, `recipients`, `currentRecipientIndex`, `isPreviewResultsActive`, `isMergeFieldHighlighted`, `fieldMappings`. |
| **Modal Visibility Flags** | Individual boolean flags for each dialog (e.g. `isFontDialogOpen`, `isParagraphDialogOpen`, `isPageSetupDialogOpen`, `isPageBorderDialogOpen`, `isWatermarkDialogOpen`, etc.). |

---

## 8. Services & Import / Export Engines

- [`nativeDocxEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/nativeDocxEngine.ts):
  - Top-level unified engine facade inheriting through the full hierarchy (`DocxReferenceEngine` -> `DocxDesignEngine` -> `DocxMediaEngine` -> `DocxTableEngine` -> `DocxFormattingEngine` -> `DocxEditingEngine` -> `DocxSelectionEngine` -> `DocxBaseEngine`).
  - Contains search & replace logic (`searchDocument`, `findNextMatch`, `selectSearchMatch`, `findText`, `replaceText`, `replaceWord`).
  - Re-exports all AST types, units, factory helpers, layout, hit-testing, and engine classes for complete backwards compatibility.
- **DOCX Engine Submodules (`src/services/docx/`)**:
  - [`docxTypes.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/docxTypes.ts): TypeScript AST interfaces for document blocks, paragraphs, runs, inline tables, media, bookmarks, comments, undo history, and selection models.
  - [`docxUnits.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/docxUnits.ts): Pure unit conversion utilities (`twipsToPt`, `ptToTwips`, `twipsToPx`, `pxToTwips`, `ptToPx`, `pxToPt`, `getPageDimensionsPx`) and Canvas-based text measurement with cache.
  - [`docxFactory.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/docxFactory.ts): Factories to generate default clean runs, paragraphs, and blank documents.
  - [`docxLayout.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/docxLayout.ts): Complete typography and layout engine (`layoutDocxDocument`). Performs multi-page word wrap, table cell layout, line fragments, paragraph borders (`border_edges`), watermarks, headers/footers, and produces `PageDisplayList` objects.
  - [`docxHitTest.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/docxHitTest.ts): Precise 2D coordinate-to-caret hit testing (`hitTestLayout`, `getCaretRectFromPos`).
  - [`docxHtmlConverter.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/docxHtmlConverter.ts): Bidirectional conversion between standard HTML and native Docx AST (`htmlToDocx`, `docxToHtml`).
  - **Class Hierarchy (`src/services/docx/engine/`)**:
    - [`docxBaseEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/engine/docxBaseEngine.ts): Document state, layout caching, undo/redo snapshots, hit-testing, and coordinate translation.
    - [`docxSelectionEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/engine/docxSelectionEngine.ts): Selection ranges, caret movements, word/line/paragraph bounding boxes, and active formatting queries.
    - [`docxEditingEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/engine/docxEditingEngine.ts): Typing text, customizable page break labels via direct keyboard editing, backspace, forward delete, selection deletion, paragraph splitting, line breaks, page breaks, HTML insertion.
    - [`docxFormattingEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/engine/docxFormattingEngine.ts): Font styling, run toggles (bold/italic/underline/strikethrough/sub/super), paragraph alignment, line spacing, margins, individual paragraph borders & shading, WordArt styles.
    - [`docxTableEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/engine/docxTableEngine.ts): Table insertions, row/column addition & deletion, cell merging, table borders, and cell shading.
    - [`docxMediaEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/engine/docxMediaEngine.ts): Picture insertions, live resizing, cropping, artistic effects, corrections, shadows/reflections/glow, SmartArt creation & styling, Chart insertions & types, Shape drawings, alignment & rotation.
    - [`docxDesignEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/engine/docxDesignEngine.ts): Office themes, style sets, color palettes, page margins, orientation, paper sizes, page borders, and watermarks.
    - [`docxReferenceEngine.ts`](file:///g:/Apps/Lord-sWords/src/services/docx/engine/docxReferenceEngine.ts): Bookmarks, comments, Table of Contents generation, footnotes, endnotes, citations, bibliography, captions, and index entries.
- [`tauriDocxService.ts`](file:///g:/Apps/Lord-sWords/src/services/tauriDocxService.ts):
  - Bridge connecting UI components to either native Tauri backend IPC commands or the embedded high-performance engine (`localEngine`).
- [`docxOpenXmlImporter.ts`](file:///g:/Apps/Lord-sWords/src/lib/docxOpenXmlImporter.ts):
  - Decodes `.docx` OpenXML ZIP packages directly in browser/desktop: extracts `document.xml`, `numbering.xml` (bullet points & sequential numbering formats), `styles.xml`, images (`media/`), SmartArt vector models, charts, equations, tables (with column widths, cell borders, shading, colspan), and margins in inches.
  - Automatically loads parsed documents into `TauriDocxService` and dispatches `native-docx-undo-redo` for instant canvas rendering.
- [`exportEngine.ts`](file:///g:/Apps/Lord-sWords/src/lib/exportEngine.ts):
  - `exportToDocx`: Generates official ISO/IEC 29500 & ECMA-376 compliant OpenXML `.docx` files natively importable and editable in Microsoft Word, Wordcraft, LibreOffice, and Google Docs without corruption prompts or unreadable content warnings.
  - Implements recursive inline formatting trees (`walkNodes`), precise margin-to-twip conversions (1440 twips/inch), high-DPI rasterized illustration runs with roundtrip metadata, tables, headings, and lists.
  - Global `Ctrl+S` / `Cmd+S` and Quick Access Toolbar Save icon trigger immediate local backup and `.docx` package generation.
  - `exportToPdf`: High-resolution vector PDF export via `window.print` or canvas rasterization.
  - `exportToOdt`: OpenDocument Text XML ZIP generation.
  - `exportToTxt` & `exportToHtml`: Clean text and standalone styled HTML exports.
- [`spellChecker.ts`](file:///g:/Apps/Lord-sWords/src/lib/spellChecker.ts) & [`spellcheck.worker.ts`](file:///g:/Apps/Lord-sWords/src/workers/spellcheck.worker.ts):
  - High-speed dictionary Trie covering 50,000+ words.
  - Offloaded to a Web Worker to ensure 60fps typing without UI thread stutter.
  - Supports user-added custom dictionary words stored in localStorage.
- [`microservices.ts`](file:///g:/Apps/Lord-sWords/src/services/microservices.ts):
  - Integration with `@google/genai` (Gemini models) providing Copilot chat, document rewriting, translation, and text expansion.

---

## 9. Cheatsheet: How to Safely Edit Features

### A. Adding a New Button to a Ribbon Tab
1. Open the respective tab in `src/components/ribbon/tabs/` (e.g., `HomeTab.tsx` or `InsertTab.tsx`).
2. **Do not break or split the tab file**. Locate the appropriate ribbon group `<div>`.
3. Add your button using icons from `src/components/icons/OfficeIcons.tsx` or `lucide-react`.
4. Connect the action to `onExecuteCommand` or trigger a method on `canvasRef.current` / `useDocumentStore`.

### B. Adding or Modifying a Modal Dialog
1. If modifying **Page Setup**: Edit `src/components/dialogs/pagesetup/` subcomponents.
2. If modifying **Page Borders & Shading**: Edit `src/components/dialogs/pageborder/` subcomponents.
3. If creating a new global dialog: Create the modal in `src/components/dialogs/`, add its toggle state in `src/store/documentStore.ts`, and register it in `src/components/dialogs/AppDialogContainer.tsx`.

### C. Modifying Backstage Views
1. To change an existing section (e.g., Info, Print, Export): Edit the corresponding file in `src/components/backstage/sections/`.
2. To add a new navigation item: Add its definition to `src/components/backstage/BackstageSidebar.tsx` and render the section in `src/components/backstage/BackstageView.tsx`.

### D. Modifying Canvas Drawing or Overlays
1. For HTML-based overlay graphics (SmartArt, Charts, Drawings): Edit `src/components/canvas/CanvasIllustrationItem.tsx`.
2. For Comment pins and notes: Edit `src/components/canvas/CanvasCommentItem.tsx`.
3. For low-level 2D canvas drawing (text runs, borders, squiggles): Edit `renderPageCanvas` in `src/components/canvas/DocumentCanvas.tsx` or helpers in `canvasUtils.ts`.

---

*Index maintained automatically for AI-assisted development and rapid refactoring.*
