# Lord's Words (DocuWord Pro) - Codebase Index & AI Agent Architecture Map

> **Version**: 2.5.0 (Multi-Document Desktop & Web Edition)  
> **Last Updated**: November 2026  
> **Target Audience**: AI Coding Agents & Core Developers  
> **Purpose**: Single source of truth for repository structure, module responsibilities, state contracts, engine hierarchies, imperative canvas APIs, and safe extension recipes.

---

## 1. Executive System Summary

**Lord's Words (DocuWord Pro)** is a desktop-grade Microsoft Word 365 clone built for modern browsers and native desktop (Tauri v2 + Rust). It provides an authentic Office 365 Ribbon UI, an offline-first HTML5 Canvas 2D pagination and typography engine, multi-document tabbed editing with a right-hand outline navigation sidebar, rich modal dialogs, client-side OpenXML `.docx` import/export, Excel/CSV data wizardry, offline Hunspell spellchecking, and a multi-provider AI Copilot (Gemini, OpenAI, Anthropic, Ollama).

### Key Architectural Pillars:
- **Presentation Layer**: React 19 + TypeScript + Tailwind CSS (dynamic Office themes: Colorful, Dark, Light, System).
- **Global State Store**: Zustand (`useDocumentStore` and `useCopilotStore`), with memoized zero-DOM-reflow statistics, multi-document tab management, and 30+ modal controllers.
- **Canvas Typography Engine**: Multi-page high-DPI HTML5 Canvas 2D engine (`DocumentCanvas.tsx` backed by `NativeDocxEngine`), supporting custom zoom (10% - 500%), mouse-anchored wheel zooming, side-by-side multi-page layout, caret tracking via a floating invisible `<textarea>`, selection ranges, squiggly spellcheck underlines, paragraph borders, watermarks, and hybrid HTML illustration overlays (SmartArt, Charts, Drawings, Images).
- **Native Desktop & CLI Layer**: Tauri v2 with Rust backend (`DocxEngine`), IPC commands, Windows file association ("Open with..." / double-click `.docx`, `.odt`, `.rtf`, `.doc`, `.txt`, `.html`), and cold/warm single-instance lifecycle (`useDocxOpener.ts`).
- **OpenXML / Format Engines**: Client-side JSZip-based ISO/IEC 29500 & ECMA-376 OpenXML `.docx` parser and exporter (`docxOpenXmlImporter.ts`, `exportEngine.ts`), Rich Text Format (.rtf 1.5) exporter (`rtfExport.ts`), GitHub Markdown exporter (`markdownExport.ts`), OpenDocument Text exporter (`odtExport.ts`), high-DPI print & PDF rasterizer (`printService.ts`, `pdfExport.ts`), and Excel/CSV data importer (`spreadsheetImporter.ts`).
- **Intelligence & Multilingual**: Copilot Assistant (`CopilotDrawer.tsx`, `aiService.ts`, `server.ts`) and Word 365 Translator Pane (`TranslatorPane.tsx`) supporting 100+ languages.

---

## 2. High-Level Architecture & Data Flow

```mermaid
flowchart TD
    subgraph UI ["User Interface Layer"]
        Titlebar["WindowsTitlebar.tsx\n(Quick Access, AutoSave, Undo/Redo Stacks)"]
        Ribbon["OfficeRibbon.tsx\n(9 Core Tabs + 5 Contextual Tabs)"]
        TabBar["DocumentTabBar.tsx\n(Embedded Tab Heads)"]
        RightSidebar["DocumentTabsSidebar.tsx\n(Open Documents & Heading Outline)"]
        NavPane["NavigationPane.tsx\n(Headings, Pages, Search Results)"]
        StatusBar["StatusBar.tsx\n(Pages, Words, Proofing, Zoom Slider)"]
        DialogContainer["AppDialogContainer.tsx\n(35+ Word Modals)"]
        Copilot["CopilotDrawer.tsx & TranslatorPane.tsx"]
    end

    subgraph State ["Global State Stores (Zustand)"]
        DocStore["useDocumentStore\n(Tabs, Metadata, Formatting, History, UI Flags)"]
        CoStore["useCopilotStore\n(BYOK Keys, Models, Chat History, Prompts)"]
    end

    subgraph Canvas ["Canvas Typography & Editing Pipeline"]
        DocCanvas["DocumentCanvas.tsx\n(High-DPI 2D Canvas Multi-Page Sheets)"]
        Ruler["HorizontalRuler.tsx\n(Margins, Indents, Interactive Tab Stops)"]
        MiniToolbar["MiniFormatToolbar.tsx\n(Floating Selection Toolbar)"]
        Overlays["Overlays & Illustrators\n(SmartArt, Charts, Shapes, Comments)"]
        CanvasUtils["canvasUtils.ts\n(DocumentCanvasHandle API)"]
    end

    subgraph Engine ["Layout & Document Engine"]
        NativeFacade["NativeDocxEngine.ts\n(Unified Facade & Search Engine)"]
        DocxHierarchy["DocxReferenceEngine -> DocxDesignEngine -> DocxMediaEngine\n-> DocxTableEngine -> DocxFormattingEngine -> DocxEditingEngine\n-> DocxSelectionEngine -> DocxBaseEngine"]
        DocxLayout["docxLayout.ts\n(Word-wrap, Pagination, Table Cells, Borders)"]
        DocxAST["DocxDocument AST\n(Blocks, Paragraphs, Runs, Tables)"]
    end

    subgraph IO ["I/O & Import / Export Engines"]
        OpenXmlImp["docxOpenXmlImporter.ts\n(OpenXML .docx Unpacker)"]
        ExportEng["exportEngine.ts\n(Official ISO/IEC 29500 .docx Exporter)"]
        OtherExp["rtfExport.ts / markdownExport.ts / odtExport.ts / pdfExport.ts"]
        SheetImp["spreadsheetImporter.ts\n(Excel/CSV Parser & Table/Chart Wizard)"]
        PrintServ["printService.ts\n(High-Resolution Print & Vector PDF)"]
    end

    subgraph Desktop ["Tauri Native Desktop (Rust)"]
        TauriMain["src-tauri/src/main.rs\n(IPC Commands & File Associations)"]
        RustEngine["src-tauri/src/engine.rs\n(Native Multithreaded Docx Engine)"]
        DocxOpener["useDocxOpener.ts\n(Cold & Warm Start File Loader)"]
    end

    Titlebar --> DocStore
    Ribbon --> DocStore
    Ribbon --> CanvasUtils
    TabBar --> DocStore
    RightSidebar --> DocStore
    RightSidebar --> NativeFacade
    NavPane --> NativeFacade
    DocStore --> DocCanvas
    CanvasUtils --> DocCanvas
    DocCanvas --> NativeFacade
    NativeFacade --> DocxHierarchy
    DocxHierarchy --> DocxLayout
    DocxLayout --> DocxAST
    DocCanvas --> Overlays
    DocCanvas --> MiniToolbar
    Ruler --> DocStore
    Ruler --> CanvasUtils
    DialogContainer --> DocStore
    DialogContainer --> CanvasUtils
    Copilot --> CoStore
    Copilot --> CanvasUtils

    OpenXmlImp --> NativeFacade
    DocxAST --> ExportEng
    DocxAST --> OtherExp
    SheetImp --> DialogContainer
    DocCanvas --> PrintServ
    Desktop --> DocStore
    Desktop --> NativeFacade
```

---

## 3. Directory & File Reference Map

```
Lord-sWords/
├── index.html                           # Single-page application root HTML
├── index.md                             # AI Agent codebase index & architectural documentation
├── server.ts                            # Express backend: Gemini Copilot API proxy & static host
├── package.json                         # Node dependencies, scripts, Vite config
├── tsconfig.json                        # TypeScript strict compiler configuration
├── vite.config.ts                       # Vite build configuration, plugins, base paths
├── public/                              # Static fonts, KaTeX assets, dictionary files, icons
│   ├── dictionaries/                    # Hunspell .dic and .aff files for offline spellchecker
│   └── fonts/                           # KaTeX math fonts and web fonts
├── src/
│   ├── App.tsx                          # App Shell: orchestrates layout, split views, hotkeys, modals
│   ├── index.css                        # Tailwind CSS imports, Office color variables, fonts
│   ├── main.tsx                         # React 19 mount entry point
│   ├── components/
│   │   ├── backstage/                   # Word "File" Backstage View
│   │   │   ├── BackstageSidebar.tsx     # Left rail: Home, New, Open, Info, Save, Print, etc.
│   │   │   ├── BackstageView.tsx        # Backstage container & ESC dismiss controller
│   │   │   └── sections/
│   │   │       ├── HomeSection.tsx      # Landing page: greeting, blank doc, featured templates, recents
│   │   │       ├── NewSection.tsx       # Template gallery with search and categories
│   │   │       ├── OpenSection.tsx      # Disk file picker (.docx, .odt, .txt, .html) & recent docs
│   │   │       ├── InfoSection.tsx      # Document metadata, word counts, dates, inspect doc
│   │   │       ├── SaveAsSection.tsx    # Format selection (.docx, .pdf, .odt, .txt, .html) & save
│   │   │       ├── PrintSection.tsx     # Sheet preview, printer selector, copies, page range
│   │   │       ├── ShareSection.tsx     # Copy web link, copy rich HTML for email, compose mail
│   │   │       ├── ExportSection.tsx    # Dedicated export cards with descriptions
│   │   │       ├── AccountSection.tsx   # User profile, subscription info, Office theme switcher
│   │   │       ├── OptionsSection.tsx   # Word Options tabbed dialog (General, Display, Proofing, Save)
│   │   │       ├── CloseSection.tsx     # Close document with save check
│   │   │       └── CloseModal.tsx       # Save changes confirmation modal
│   │   ├── canvas/                      # Canvas 2D multi-page rendering engine
│   │   │   ├── DocumentCanvas.tsx       # Core high-DPI 2D canvas, caret, selection, virtual renderer
│   │   │   ├── canvasUtils.ts           # DocumentCanvasHandle interface, borders, WordArt, geometry
│   │   │   ├── HorizontalRuler.tsx      # Top margin & indent ruler with interactive tab stops
│   │   │   ├── MiniFormatToolbar.tsx    # Floating selection Mini Toolbar (opacity ramp, fonts, colors)
│   │   │   ├── CanvasCommentItem.tsx    # Yellow comment sticky note & anchor pins
│   │   │   ├── CanvasIllustrationItem.tsx # DOM wrapper for SmartArt, Charts, Drawings (resize, rotate)
│   │   │   ├── PageHeader.tsx           # Page header renderer
│   │   │   ├── PageFooter.tsx           # Page footer renderer
│   │   │   ├── ReadModeView.tsx         # Distraction-free Read Mode view
│   │   │   ├── SpellingPopover.tsx      # Contextual spellcheck suggestion popup
│   │   │   ├── WebLayoutToolbar.tsx     # Responsive viewport switcher (Desktop, Tablet, Mobile, Fluid)
│   │   │   └── overlays/
│   │   │       ├── ImageOverlay.tsx     # Image selection bounding box, handles & crop triggers
│   │   │       └── SmartArtOverlay.tsx  # SmartArt selection box & quick actions
│   │   ├── copilot/                     # AI Copilot assistant
│   │   │   ├── CopilotDrawer.tsx        # Slide-out Copilot assistant drawer with prompt actions
│   │   │   └── CopilotSettingsDialog.tsx # BYOK setup dialog (Gemini, OpenAI, Anthropic, Ollama)
│   │   ├── desktop/                     # Desktop window chrome
│   │   │   └── WindowsTitlebar.tsx      # Quick Access toolbar, Undo/Redo history popovers, title rename
│   │   ├── dialogs/                     # 35+ Word modal dialogs
│   │   │   ├── AppDialogContainer.tsx   # Registry injecting global application modals
│   │   │   ├── CloseTabConfirmDialog.tsx # "Want to save your changes to <Doc>?" tab close prompt
│   │   │   ├── UnsavedChangesDialog.tsx # Window exit interception with Save / Don't Save / Cancel
│   │   │   ├── OfficeMessageDialog.tsx  # Word native message box (alert, confirm, error, warning)
│   │   │   ├── DataImportModal.tsx      # Wizard: import Excel (.xlsx/.xls) or CSV to tables/charts
│   │   │   ├── TranslatorPane.tsx       # Right-hand translation pane (Selection vs Document, 100+ langs)
│   │   │   ├── EmojiPopover.tsx         # Categorized emoji picker (Smileys, Nature, Food, Travel, etc.)
│   │   │   ├── InsertTableDialog.tsx    # Interactive table grid & row/column size input
│   │   │   ├── InsertPictureUrlDialog.tsx # Web image URL insertion with live image preview
│   │   │   ├── FindReplaceDialog.tsx    # Ctrl+H Find & Replace with glowing active matches
│   │   │   ├── WordCountDialog.tsx      # Word, character, line, and paragraph statistics
│   │   │   ├── FontDialog.tsx           # Advanced typography, font sizing, strikethrough, small caps
│   │   │   ├── ParagraphDialog.tsx      # Alignment, indentation, line spacing, spacing before/after
│   │   │   ├── StylesDialog.tsx         # Styles manager pane with live previews
│   │   │   ├── ClipboardDialog.tsx      # Office Clipboard history pane
│   │   │   ├── SpellingDialog.tsx       # Spelling & Grammar proofing wizard
│   │   │   ├── LinkModal.tsx            # Ctrl+K Hyperlink modal
│   │   │   ├── BookmarksModal.tsx       # Named bookmarks manager & jump-to
│   │   │   ├── PageSetupDialog.tsx      # Modular Page Setup controller
│   │   │   ├── pagesetup/               # Subcomponents for Page Setup dialog
│   │   │   │   ├── PageSetupMarginsTab.tsx
│   │   │   │   ├── PageSetupPaperTab.tsx
│   │   │   │   ├── PageSetupLayoutTab.tsx
│   │   │   │   ├── PageSetupColumnsTab.tsx
│   │   │   │   └── PageSetupPreview.tsx
│   │   │   ├── PageBorderDialog.tsx     # Borders & Shading controller
│   │   │   ├── pageborder/              # Subcomponents for Page Border dialog
│   │   │   │   ├── PageBorderTab.tsx
│   │   │   │   ├── ShadingTab.tsx
│   │   │   │   ├── BorderOptionsModal.tsx
│   │   │   │   └── PageBorderIcons.tsx
│   │   │   ├── WatermarkDialog.tsx      # Text & custom watermark dialog
│   │   │   ├── ColumnsDialog.tsx        # Multi-column presets and custom spacing
│   │   │   ├── SelectionPane.tsx        # Layer ordering & visibility toggle for graphics
│   │   │   ├── DrawingModal.tsx         # Freehand canvas drawing & geometric shapes
│   │   │   ├── EquationModal.tsx        # KaTeX LaTeX equation editor with math keyboard
│   │   │   ├── SymbolModal.tsx          # Unicode symbol library
│   │   │   ├── IconLibraryModal.tsx     # Searchable SVG icon library
│   │   │   ├── StockImagesModal.tsx     # Curated royalty-free photo library
│   │   │   ├── OnlineVideoModal.tsx     # Responsive video embedder (YouTube, Vimeo)
│   │   │   ├── SmartArtGalleryModal.tsx # SmartArt diagram category gallery
│   │   │   ├── SmartArtTextPane.tsx     # Real-time bullet-list editor for SmartArt shapes
│   │   │   ├── ChartDataModal.tsx       # Spreadsheet grid to edit chart series and categories
│   │   │   ├── PictureCropDialog.tsx    # Image crop with aspect ratios (1:1, 4:3, 16:9)
│   │   │   ├── HeaderFooterModal.tsx    # Header & footer text and edge distances
│   │   │   ├── PageNumberDialog.tsx     # Page number position and format dialog
│   │   │   ├── CommentModal.tsx         # Comment text editor with author and timestamp
│   │   │   ├── TableOfContentsDialog.tsx # TOC generator, heading levels, leader dots
│   │   │   ├── SmartLookupModal.tsx     # Web search & dictionary lookup pane
│   │   │   ├── CitationSourceModal.tsx  # Manage Sources: APA, MLA, Chicago citations
│   │   │   ├── CaptionDialog.tsx        # Figure, Table, Equation captions
│   │   │   ├── CrossReferenceDialog.tsx # Cross-references to headings, bookmarks, figures
│   │   │   ├── MarkIndexDialog.tsx      # Mark Index entries for document index
│   │   │   ├── MarkAuthorityDialog.tsx  # Mark Citations for Table of Authorities
│   │   │   ├── FootnoteOptionsDialog.tsx # Footnote / Endnote numbering formats
│   │   │   ├── ZoomDialog.tsx           # Word 365 Zoom dialog with scaling preview
│   │   │   ├── MacrosDialog.tsx         # Macros manager with VBA code preview and engine
│   │   │   ├── NativeDesktopModal.tsx   # Tauri desktop features status modal
│   │   │   └── [Mailings Dialogs]       # EnvelopesLabels, Recipients, AddressBlock, GreetingLine,
│   │   │                                # InsertMergeField, MatchFields, FindRecipient, CheckErrors, FinishMerge
│   │   ├── icons/                       # Office 365 bespoke SVG icons
│   │   │   ├── OfficeIcons.tsx          # 200+ bespoke Office 365 SVG icon components
│   │   │   └── index.ts                 # Clean barrel exports
│   │   ├── navigation/                  # Word navigation panes
│   │   │   └── NavigationPane.tsx       # Dockable left pane: Headings outline, Pages thumbnails, Results
│   │   ├── ribbon/                      # Microsoft Word Ribbon
│   │   │   ├── OfficeRibbon.tsx         # Ribbon header, tabs bar, embedded tabs, contextual logic
│   │   │   └── tabs/                    # Kept intact as single cohesive tab files
│   │   │       ├── HomeTab.tsx          # Font, Paragraph, Styles, Editing, Clipboard
│   │   │       ├── InsertTab.tsx        # Pages, Tables, Illustrations, Links, Comments, Header, Text, Symbols
│   │   │       ├── DesignTab.tsx        # Themes, Style Sets, Palettes, Watermark, Page Borders
│   │   │       ├── LayoutTab.tsx        # Margins, Orientation, Size, Columns, Breaks, Spacing, Arrange
│   │   │       ├── ReferencesTab.tsx    # TOC, Footnotes, Citations, Captions, Index, Authorities
│   │   │       ├── MailingsTab.tsx      # Envelopes, Labels, Mail Merge, Recipients, Preview, Finish
│   │   │       ├── ReviewTab.tsx        # Proofing, Speech, Accessibility, Language, Comments, Tracking
│   │   │       ├── ViewTab.tsx          # Views, Immersive Reader, Page Movement, Show/Hide, Zoom, Window Split
│   │   │       ├── CopilotTab.tsx       # AI Copilot trigger and quick prompt actions
│   │   │       ├── TableDesignTab.tsx   # Contextual: Table styles, shading, borders, alignment
│   │   │       ├── SmartArtDesignTab.tsx # Contextual: Layouts, color themes, shape promote/demote
│   │   │       ├── ChartDesignTab.tsx   # Contextual: Types, elements, data editing, dimensions
│   │   │       ├── PictureFormatTab.tsx # Contextual: Adjust, styles, border, crop, wrap text
│   │   │       ├── DrawingToolsTab.tsx  # Contextual: Fill, stroke, width, edit in canvas
│   │   │       └── index.ts             # Clean barrel exports
│   │   ├── statusbar/                   # Office 365 Status Bar
│   │   │   └── StatusBar.tsx            # Pages, Word Count, Proofing status, View Switcher, Zoom slider
│   │   └── tabs/                        # Multi-document tabs system
│   │       ├── DocumentTabBar.tsx       # Embedded (in ribbon/titlebar) or standalone tab bar
│   │       └── DocumentTabsSidebar.tsx  # Right collapsible sidebar: Open Documents & Heading Outline
│   ├── hooks/
│   │   ├── useAutoSave.ts               # Periodic 30s auto-save to localStorage without CPU thrashing
│   │   ├── useDocxOpener.ts             # Cold/warm start file opener via Tauri IPC & single-instance
│   │   └── useSpellCheck.ts             # High-speed spellchecking bridge to Web Worker
│   ├── lib/
│   │   ├── designThemes.ts              # Office themes, style sets, color palettes, font pairings
│   │   ├── docxOpenXmlImporter.ts       # OpenXML .docx ZIP decoder (XML, styles, numbering, tables, media)
│   │   ├── exportEngine.ts              # Official ISO/IEC 29500 OpenXML .docx, HTML, TXT exporter
│   │   ├── graphicsGenerators.ts        # SVG diagram generators for SmartArt and Charts
│   │   ├── hunspellEngine.ts            # Offline dictionary lookup engine
│   │   ├── illustrationRasterizer.ts    # Vector to bitmap rasterization for docx export
│   │   ├── importEngine.ts              # Generic file upload dispatcher
│   │   ├── markdownExport.ts            # GitHub Flavored Markdown (.md) exporter
│   │   ├── odtExport.ts                 # OpenDocument Text (.odt) XML ZIP exporter
│   │   ├── pdfExport.ts                 # Vector PDF export via print or raster fallback
│   │   ├── rtfExport.ts                 # Rich Text Format (.rtf 1.5) exporter
│   │   ├── spellChecker.ts              # Trie-based spellchecker with Soundex phonetics
│   │   ├── spreadsheetImporter.ts       # SheetJS Excel/CSV parser, table presets, mail merge mapping
│   │   └── templates.ts                 # Word templates (Resume, Executive Report, Paper, Minutes)
│   ├── services/
│   │   ├── aiService.ts                 # Multi-provider Copilot & Google Translate API service
│   │   ├── microservices.ts             # Lightweight Gemini API connector
│   │   ├── printService.ts              # 1,320-line print & canvas rasterizer with phonetic syllables
│   │   ├── tauriDocxService.ts          # Unified bridge between Canvas UI and layout engine
│   │   ├── nativeDocxEngine.ts          # Top-level unified engine facade & document-wide search
│   │   └── docx/                        # Modular single-inheritance DOCX layout & editing engine
│   │       ├── docxTypes.ts             # AST interfaces: blocks, paragraphs, runs, tables, history
│   │       ├── docxUnits.ts             # Twips, pt, px conversion & text measurement with cache
│   │       ├── docxFactory.ts           # Factory generators for clean runs, paragraphs, documents
│   │       ├── docxLayout.ts            # Word-wrap, line layout, pagination, borders, watermarks
│   │       ├── docxHitTest.ts           # 2D coordinate-to-caret hit testing & bounding boxes
│   │       ├── docxHtmlConverter.ts     # Rich HTML <-> Docx AST bidirectional converter
│   │       └── engine/                  # Single-inheritance layered engine classes
│   │           ├── docxBaseEngine.ts        # Base state, layout caching, undo/redo snapshots
│   │           ├── docxSelectionEngine.ts   # Caret positions, selection ranges, active formatting
│   │           ├── docxEditingEngine.ts     # Typing, backspace, delete, split, breaks, HTML insert
│   │           ├── docxFormattingEngine.ts  # Fonts, paragraph borders, shading, WordArt
│   │           ├── docxTableEngine.ts       # Tables, rows/cols, cell borders & shading
│   │           ├── docxMediaEngine.ts       # Images, SmartArt, Charts, Shapes, alignment
│   │           ├── docxDesignEngine.ts      # Themes, style sets, palettes, watermark, margins
│   │           └── docxReferenceEngine.ts   # Bookmarks, comments, TOC, footnotes, citations
│   ├── store/
│   │   ├── documentStore.ts             # Central Zustand store (2,200+ lines): tabs, content, modals
│   │   └── copilotStore.ts              # Copilot store: BYOK settings, messages, pending actions
│   ├── types/
│   │   └── document.ts                  # Shared TypeScript interfaces & types
│   └── workers/
│       ├── spellcheck.worker.ts         # Dedicated Web Worker running Trie spellchecks at 60fps
│       └── spellCheckWorkerClient.ts    # RPC client wrapper communicating with worker
└── src-tauri/                           # Tauri v2 native desktop application (Rust)
    ├── Cargo.toml                       # Rust crate dependencies (tauri, tauri-plugin-single-instance)
    ├── tauri.conf.json                  # Window geometry, file associations, app identifier
    └── src/
        ├── main.rs                      # Native IPC commands, CLI arguments parser, file opener
        ├── engine.rs                    # Native Rust DocxEngine implementation
        ├── docx_io/                     # Rust DOCX reader and writer
        ├── layout/                      # Rust paginator & font metrics
        ├── model/                       # Rust document AST data structures
        └── render_tree/                 # Rust display list & spatial index hit-testing
```

---

## 4. Global State Architecture (`src/store/`)

### A. Document Store (`documentStore.ts`)
The main Zustand store (`useDocumentStore`) manages all operational state across the application:

| Store Slice | Key State Variables | Core Action Methods | Purpose / Invariants |
|---|---|---|---|
| **Multi-Document Tabs** | `documentTabs`, `activeTabId`, `tabToCloseConfirm` | `openNewDocumentTab()`, `switchDocumentTab()`, `closeDocumentTab()`, `requestCloseTab()`, `renameDocumentTab()` | Manages browser-style tabs. `requestCloseTab` checks `hasUnsavedChanges` and displays `CloseTabConfirmDialog` before discarding. |
| **Right Sidebar** | `isRightSidebarOpen`, `rightSidebarActiveTab` | `toggleRightSidebar()`, `setRightSidebarOpen()`, `setRightSidebarActiveTab('documents' \| 'outline')` | Controls right-hand sidebar for managing tabs and clicking document outline headings to scroll directly to canvas pages. |
| **Document Content & Stats** | `content` (HTML string), `metadata` (`title`, `margins`, `pageSize`, `zoom`, `watermark`, `pageBorder`, `columns`, `differentFirstPage`, etc.) | `setContent()`, `setTitle()`, `setMargins()`, `setOrientation()`, `setPageSize()`, `setZoom()`, `setWatermark()`, `setPageBorder()` | Document body and metadata. `computeStats` memoizes text word counts to prevent DOM reflows during fast typing. |
| **Undo / Redo History** | `undoHistory`, `redoHistory`, `canUndo`, `canRedo`, `historyIndex`, `maxHistorySteps` | `undo()`, `redo()`, `undoMultiple(n)`, `redoMultiple(n)`, `refreshHistory()` | Synchronizes with `NativeDocxEngine.pushUndoSnapshot()`. Event listener on `native-docx-undo-redo` triggers canvas repaint. |
| **Active Formatting** | `activeFormatting` (`fontName`, `fontSize`, `bold`, `italic`, `underline`, `color`, `highlight`, `align`, `heading`, `textEffect`) | `setActiveFormatting()` | Updated in real time as the caret moves to light up active buttons in the Ribbon and Mini Toolbar. |
| **UI Modes & View** | `activeTab`, `isBackstageOpen`, `viewMode` (`print` \| `web` \| `outline` \| `draft`), `isReadMode`, `isRulerVisible`, `isDarkCanvas`, `appTheme`, `pageMovement` (`vertical` \| `side-to-side`), `fitMode` | `setActiveTab()`, `setBackstageOpen()`, `setViewMode()`, `toggleReadMode()`, `toggleRuler()`, `setAppTheme()`, `setPageMovement()`, `setFitMode()` | View configurations. `fitMode` controls One Page, Page Width, Multiple Pages, or Custom zoom. |
| **Split Window** | `isSplitWindowActive`, `splitOrientation`, `splitRatio`, `isSynchronousScrolling` | `toggleSplitWindow()`, `setSplitOrientation()`, `setSplitRatio()`, `toggleSynchronousScrolling()` | Word 365 split view. Secondary split canvas is isolated with `isSecondarySplit` prop to avoid event conflicts. |
| **Mail Merge** | `mailMergeType`, `recipients`, `currentRecipientIndex`, `isPreviewResultsActive`, `isMergeFieldHighlighted`, `fieldMappings` | `setMailMergeType()`, `setRecipients()`, `addRecipient()`, `nextRecipient()`, `prevRecipient()`, `togglePreviewResults()`, `toggleMergeFieldHighlight()` | Supports Letters, Email, Envelopes, Labels. Field placeholders like `«FirstName»` are rendered with live data when preview is on. |
| **Auto-Save** | `isAutoSaveEnabled`, `isAutoSaving`, `lastAutoSavedAt` | `setAutoSaveEnabled()`, `toggleAutoSave()`, `saveDocumentLocally()` | Clean 30-second interval auto-saves to `localStorage` with zero-loss backup snapshots on tab blur/unload. |
| **Contextual Tools** | `isTableActive`, `tableStyleOptions`, `isSmartArtActive`, `smartArtLayout`, `smartArtItems`, `isChartActive`, `chartType`, `chartData`, `isPictureActive`, `pictureDimensions`, `activeIllustrationId` | Corresponding setters and toggles for each contextual graphic type | Drives contextual ribbon tabs (`TableDesignTab`, `SmartArtDesignTab`, `ChartDesignTab`, `PictureFormatTab`, `DrawingToolsTab`). |
| **Dialog Modals** | 35+ boolean flags (`isFontDialogOpen`, `isParagraphDialogOpen`, `isPageSetupDialogOpen`, `isDataImportModalOpen`, etc.) | Setters for each modal dialog | Coordinates dialog visibility without passing deep prop callbacks. |

### B. Copilot Store (`copilotStore.ts`)
Specialized store (`useCopilotStore`) powering the AI Copilot Assistant:
- **Settings**: Provider (`gemini`, `openai`, `custom`), `apiKey`, `model`, `customEndpoint`, `temperature`, `systemInstruction`.
- **Chat State**: `messages` array, `isLoading`, `paneWidth` (resizable drawer), `activeTone` (`Professional`, `Executive`, `Casual`, `Formal`, `Creative`).
- **Pending Actions**: `triggerAction({ action: 'draft' | 'rewrite' | 'summarize' | 'action_items' | 'proofread' | 'table' | 'translate', prompt })`.

---

## 5. Native DOCX Engine & Layout Architecture

The native DOCX engine is written in TypeScript (`src/services/docx/`) and mirrored in native Rust (`src-tauri/src/`). It implements a clean, single-inheritance class hierarchy.

### A. Engine Inheritance Chain
```
DocxBaseEngine           # Document state, layout caching, undo/redo snapshots
       ▲
DocxSelectionEngine      # Caret positioning, selection ranges, word/line bounding boxes
       ▲
DocxEditingEngine        # Typing, backspace, delete, enter/split, breaks, HTML insertion
       ▲
DocxFormattingEngine     # Bold/italic/underline, fonts, alignment, paragraph borders/shading
       ▲
DocxTableEngine          # Table insertions, rows/cols, cell borders, shading, cell merging
       ▲
DocxMediaEngine          # Images, SmartArt, Charts, Drawings, rotation, wrap text, arrange
       ▲
DocxDesignEngine         # Themes, style sets, color palettes, margins, watermarks, paper sizes
       ▲
DocxReferenceEngine      # Bookmarks, comments, TOC generation, footnotes, citations, index
       ▲
NativeDocxEngine         # Top facade: live document search & replace, search highlights
```

### B. Abstract Syntax Tree (AST) Model (`docxTypes.ts`)
```typescript
export interface DocxDocument {
  metadata: DocxMetadata;
  settings: DocxSettings;
  body: Block[];
  headers?: { default?: Block[]; first?: Block[] };
  footers?: { default?: Block[]; first?: Block[] };
}

export type Block =
  | { type: 'paragraph'; data: Paragraph }
  | { type: 'table'; data: InlineTable }
  | { type: 'page_break'; data: PageBreakBlock }
  | { type: 'illustration'; data: IllustrationBlock };

export interface Paragraph {
  runs: Run[];
  align?: 'left' | 'center' | 'right' | 'justify';
  heading_level?: number; // 1-6
  bullet_preset?: string;
  bullet_level?: number;
  spacing_before_pt?: number;
  spacing_after_pt?: number;
  line_spacing_mult?: number;
  shading_color?: string;
  border_edges?: { top?: boolean; bottom?: boolean; left?: boolean; right?: boolean; color?: string; width_pt?: number };
}

export interface Run {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean | string;
  strikethrough?: boolean;
  subscript?: boolean;
  superscript?: boolean;
  font_family?: string;
  font_size_pt?: number;
  color?: string;
  highlight?: string;
  text_effect?: string;
}
```

### C. Layout & Pagination Engine (`docxLayout.ts`)
- **Unit Conversions**: 1 inch = 1440 twips = 96 px = 72 pt. All OpenXML dimensions are computed with precision (`docxUnits.ts`).
- **Word Wrap**: Calculates line metrics by measuring runs on an offscreen canvas with text measurement caching (`measureText`). Breaks text at word boundaries or hyphens.
- **Page Splitting**: Automatically flows paragraphs, table rows, and illustrations across pages based on page height minus margins.
- **Display List Output**: Produces a `PageDisplayList` per page containing flat drawable items:
  - `TextItem`: `{ x, y, text, font_family, font_size_px, bold, italic, color, highlight, block_idx, run_idx }`
  - `ImageItem`: `{ x, y, width_px, height_px, src, style, crop }`
  - `IllustrationItem`: `{ id, x, y, width_px, height_px, type: 'smartart' | 'chart' | 'drawing', data }`
  - `TableBorderItem`: `{ x1, y1, x2, y2, color, width_px, style }`
  - `TableCellShadingItem`: `{ x, y, width_px, height_px, color }`

---

## 6. Document Canvas & Imperative Handle Reference

`DocumentCanvas.tsx` exposes an extensive imperative API via `DocumentCanvasHandle` (`canvasUtils.ts`). When implementing ribbon buttons or hotkeys in `App.tsx`, invoke these methods via `canvasRef.current`:

### Complete Method Index:

| Category | Method Signature | Description |
|---|---|---|
| **Text Commands** | `executeCommand(cmd, val?)` | Standard document command execution (bold, italic, underline, font, etc.). |
| | `getSelectedText(): string` | Returns currently highlighted plain text. |
| | `changeCase(type)` | Transforms selection: `'sentence'`, `'lowercase'`, `'uppercase'`, `'capitalize'`, `'toggle'`. |
| | `clearFormatting()` | Resets all inline formatting to Normal style. |
| | `sortParagraphs(ascending?)` | Alphabetically sorts selected paragraphs. |
| | `applyStyle(styleName)` | Applies paragraph style: `'Normal'`, `'Heading 1'`, `'Title'`, `'Quote'`, etc. |
| | `setUnderlineStyle(style, color?)` | Sets underline pattern: `'single'`, `'double'`, `'dotted'`, `'dashed'`, `'wave'`. |
| | `setParagraphShading(color)` | Sets background highlight fill for the current paragraph. |
| | `setParagraphBorder(borderType)` | Toggles paragraph border: `'top'`, `'bottom'`, `'left'`, `'right'`, `'box'`, `'none'`. |
| | `setTextEffect(effectType)` | Applies WordArt / 3D text effect styling. |
| | `selectCurrentBlock()` | Expands selection to encompass the entire active paragraph or table cell. |
| **Clipboard** | `cut()` / `copy()` | Cuts or copies selected text to system clipboard. |
| | `paste(mode?)` | Pastes with format mode: `'source'`, `'merge'`, or `'text'`. |
| **Live Previews** | `previewFont(fontFamily)` | Temporarily previews font family on hover without committing to history. |
| | `previewFontSize(fontSize)` | Temporarily previews font size. |
| | `previewStyle(styleName)` | Temporarily previews style preset. |
| | `revertPreview()` | Cancels hover preview and restores original formatting. |
| **Insert Elements** | `insertHtml(html)` | Injects rich HTML at caret coordinates and triggers layout update. |
| | `replaceSelection(html)` | Drops replacement HTML in place of active selection range. |
| | `insertBlankPage()` | Inserts a hard page break with clean initial paragraph. |
| | `insertPageBreak(style?)` | Inserts page break divider (`'dotted'` or `'solid'`). |
| | `insertColumnBreak(opts?)` | Inserts column break with custom label and spacing. |
| | `insertTextBox(style?)` | Injects a floating or inline Word text box. |
| | `insertWordArt(preset?)` | Injects stylized WordArt text with 3D gradient/reflection. |
| | `insertBookmark(name)` | Registers a named bookmark at current cursor position. |
| | `insertLink(url, text?)` | Inserts or updates hyperlink on selection. |
| | `insertComment(text, author?)` | Attaches a yellow sticky comment to selection. |
| | `deleteComment(id)` | Deletes comment pin and sticky note. |
| **Tables** | `insertTable(rows, cols, preset?)` | Creates an interactive grid table with customizable preset styling. |
| | `formatTable(style, color?)` | Applies table style theme and accent colors. |
| | `updateTableStyleOptions(opts)` | Toggles header row, total row, banded rows/columns. |
| | `insertTableRow('above' \| 'below')` | Inserts a new row relative to active cell. |
| | `insertTableColumn('left' \| 'right')` | Inserts a new column relative to active cell. |
| | `deleteTableRow()` / `deleteTableColumn()` / `deleteTable()` | Deletes row, column, or entire table. |
| | `setTableCellShading(color)` | Sets fill color of active cell. |
| | `setTableCellAlignment(align)` | Sets vertical & horizontal cell text alignment. |
| | `setTableBorders(borderType)` | Updates cell border lines: `'all'`, `'outside'`, `'inside'`, `'none'`. |
| | `mergeSelectedCells()` | Merges multi-cell selection into a single cell. |
| | `splitTableCell()` | Splits active merged cell back into individual cells. |
| | `distributeColumnsEvenly()` | Equalizes all column widths across the table. |
| | `resizeTableColumn(colIdx, deltaPx)` | Interactive drag-resizing of column boundaries. |
| **Graphics & Illustrations** | `insertImage(src, w?, h?)` | Inserts image from data URL or blob. |
| | `applyPictureStyle(styleId)` | Applies picture frame, soft edge, or shadow preset. |
| | `applyPictureBorder(color, w?, style?)`| Sets picture border stroke. |
| | `applyPictureEffect(effectId)` | Applies shadow, reflection, or glow effect. |
| | `applyPictureCorrection(br, ct)` | Adjusts brightness (-100% to +100%) and contrast. |
| | `applyPictureColor(preset)` | Color saturation and temperature adjustment. |
| | `applyPictureCrop(type, val?)` | Crops picture by aspect ratio or freeform bounds. |
| | `resetPicture()` | Resets image adjustments and crop to original state. |
| | `insertSmartArt(layout?, theme?)` | Creates interactive SmartArt diagram. |
| | `updateSmartArtItems(items)` | Updates diagram node hierarchy and text labels. |
| | `addSmartArtShape()` | Adds node to active SmartArt diagram. |
| | `promoteSmartArtItem()` / `demoteSmartArtItem()` | Adjusts bullet hierarchy level. |
| | `insertChart(type?)` | Injects bar, column, line, pie, area, or doughnut chart. |
| | `updateActiveChart(type, title, ...)` | Updates chart properties and Excel-like series data. |
| | `insertDrawing(dataUrl, w?, h?, data?)` | Injects freehand drawing or shape from Drawing Modal. |
| | `rotateElement(deg, flip?, isAbs?)` | Rotates graphic element with 90° snapping. |
| | `wrapTextElement(mode)` | Sets text wrapping: `'inline'`, `'square'`, `'tight'`, `'behind'`, `'front'`. |
| | `bringForwardElement()` / `sendBackwardElement()` | Reorders graphic z-index layers. |
| **Find & Replace** | `findText(query, matchCase?, forward?)` | Searches document and advances active glowing match. |
| | `findNext(forward?)` | Jumps to next or previous match. |
| | `replaceText(find, replace, all?, case?)`| Replaces active match or all matches throughout document. |
| | `replaceWord(old, new, all?)` | Word-boundary search and replace for spellcheck wizard. |
| | `clearSearch()` | Clears glowing match overlays. |

---

## 7. Ribbon Navigation & Contextual Matrix

The Ribbon is structured in `src/components/ribbon/` with tab modules in `src/components/ribbon/tabs/`.

> [!IMPORTANT]
> **Cohesion Rule**: Each file in `src/components/ribbon/tabs/` is maintained as a single cohesive unit. Do NOT fragment tab files into smaller sub-files unless explicitly instructed.

### A. Standard Ribbon Tabs

| Tab | Component | Core Groups & Capabilities |
|---|---|---|
| **File** | `BackstageView.tsx` | Full-screen backstage: Home, New, Open, Info, Save, Save As, Print, Share, Export, Account, Options. |
| **Home** | `HomeTab.tsx` | **Clipboard** (Cut, Copy, Paste, Format Painter), **Font** (Family, Size, Grow/Shrink, Case, Bold, Italic, Underline styles, Strikethrough, Sub/Super, Highlight, Color, Clear), **Paragraph** (Bullets, Numbers, Multilevel, Indents, Align, Line Spacing, Shading, Borders), **Styles** (Quick styles gallery), **Editing** (Find, Replace, Select). |
| **Insert** | `InsertTab.tsx` | **Pages** (Cover Page, Blank Page, Page Break), **Tables** (Grid picker, Excel spreadsheet import), **Illustrations** (Pictures from disk/URL, Stock Photos, Shapes/Drawing, Icons library, SmartArt, Charts), **Media** (Online Video), **Links** (Hyperlink, Bookmark, Cross-reference), **Comments** (New Comment), **Header & Footer** (Header, Footer, Page Number), **Text** (Text Box, WordArt, Drop Cap), **Symbols** (KaTeX Equation, Symbols, Emoji). |
| **Design** | `DesignTab.tsx` | **Document Formatting** (Themes: Office, Celestial, Circuit, etc.; Style Sets: Basic, Elegant, Modern; Color Palettes; Font Pairings; Paragraph Spacing presets), **Page Background** (Watermark dialog, Page Color picker, Page Borders dialog). |
| **Layout** | `LayoutTab.tsx` | **Page Setup** (Margins dropdown & Page Setup dialog, Orientation, Size, Columns, Breaks, Line Numbers, Hyphenation), **Paragraph** (Left/Right Indent in inches, Before/After Spacing in pt), **Arrange** (Position, Wrap Text, Bring Forward, Send Backward, Selection Pane, Align, Rotate). |
| **References** | `ReferencesTab.tsx` | **Table of Contents** (Custom TOC dialog, Add Text, Update Table), **Footnotes** (Insert Footnote, Endnote, Options), **Research** (Smart Lookup), **Citations & Bibliography** (Insert Citation, Manage Sources, APA/MLA style), **Captions** (Insert Caption, Figures), **Index** (Mark Entry, Insert Index), **Table of Authorities**. |
| **Mailings** | `MailingsTab.tsx` | **Create** (Envelopes, Labels), **Start Mail Merge** (Letters, Email, Envelopes, Labels, Directory), **Select Recipients** (New List, Existing File / Excel import), **Write & Insert Fields** (Highlight Fields, Address Block, Greeting Line, Insert Field), **Preview Results** (First, Prev, Record #, Next, Last, Find, Check Errors), **Finish & Merge** (Edit Individual Docs, Print, Email). |
| **Review** | `ReviewTab.tsx` | **Proofing** (Spelling & Grammar wizard, Thesaurus, Word Count dialog), **Speech** (Read Aloud), **Accessibility** (Check Accessibility), **Language** (Translate Selection / Document via Translator Pane, Language prefs), **Comments** (New, Delete, Previous, Next), **Tracking** (Track Changes toggle), **Compare**. |
| **View** | `ViewTab.tsx` | **Views** (Read Mode, Print Layout, Web Layout, Outline, Draft), **Immersive** (Learning Tools: Column Width, Page Color, Text Spacing, Syllables, Read Aloud), **Page Movement** (Vertical vs Side-to-Side), **Show** (Ruler, Gridlines, Navigation Pane), **Zoom** (Zoom Dialog, 100%, One Page, Multiple Pages, Page Width), **Window** (Split / Remove Split with draggable divider, View Side by Side, Synchronous Scrolling, Switch Windows), **Macros** (View / Run Macros). |
| **Copilot** | `CopilotTab.tsx` | Quick prompts bar: Draft Section, Rewrite & Polish, Summarize Document, Action Items Table, Proofread, Generate Table, and AI Settings trigger. |

### B. Dynamic Contextual Tabs
Contextual tabs appear automatically when specific document graphics or structures are focused:

| Contextual Tab | Trigger Condition | Component | Key Operations |
|---|---|---|---|
| **Table Design** | Cursor inside a table cell | `TableDesignTab.tsx` | Header/Total/Banded rows toggles, Table Styles gallery, Shading picker, Borders dropdown, Row/Column insertions and deletions, Cell alignment, Cell merging. |
| **SmartArt Design** | SmartArt diagram selected | `SmartArtDesignTab.tsx` | Add Shape, Promote, Demote, Text Pane toggle, Layout selector (List, Process, Cycle, Hierarchy, Matrix, Pyramid), Color Themes, Reset Graphic. |
| **Chart Design** | Chart element selected | `ChartDesignTab.tsx` | Chart Types (Bar, Column, Line, Pie, Area, Doughnut), Chart Elements (Title, Legend, Data Labels), Edit Data in Spreadsheet Grid, Dimensions. |
| **Picture Format** | Image selected | `PictureFormatTab.tsx` | Remove Background, Brightness & Contrast corrections, Color saturation, Artistic effects, Picture Styles & borders, Alt Text, Crop (presets & freeform), Text wrap. |
| **Drawing Tools** | Shape / canvas drawing selected | `DrawingToolsTab.tsx` | Fill color, Stroke color, Stroke width, Shadow effects, Re-open in Drawing Modal, Delete illustration. |

---

## 8. Multi-Document Tabs & Right Sidebar System

### A. Document Tab Bar (`DocumentTabBar.tsx`)
- **Embedded vs Standalone**: The tab bar is rendered directly inside `OfficeRibbon.tsx` aligned to the right of the tab headers (`embedded={true}`).
- **Wheel Scrolling**: Horizontal mouse wheel scrolling over tabs without layout jumps.
- **Dirty State**: Amber indicator dot on tabs with unsaved changes.
- **Inline Rename**: Double-clicking a tab title transforms it into an inline `<input>`.
- **Close Safety**: Clicking the `X` button calls `requestCloseTab(tabId)`. If unsaved, `CloseTabConfirmDialog` prompts the user.
- **Shortcuts**: `Ctrl+T` opens a new blank document tab; `Ctrl+W` requests closing the active tab.

### B. Right Sidebar (`DocumentTabsSidebar.tsx`)
A dockable, collapsible right-hand panel with two operational tabs:
1. **Open Documents**: Displays all active tabs with unsaved indicators, rename buttons, close buttons, and a "New Document" button.
2. **Outline**: Parses `TauriDocxService.getEngine().document.body` for headings (`heading_level 1-6`), rendering an interactive outline tree. Clicking a heading calculates its target page sheet and smoothly scrolls the canvas directly to that section.

---

## 9. Import, Export & Data Processing Pipeline

| Format | Source / Library | Implementation File | Key Features & Output |
|---|---|---|---|
| **DOCX (Import)** | JSZip + DOMParser | `src/lib/docxOpenXmlImporter.ts` | Decodes `.docx` packages directly in browser/desktop. Extracts `document.xml`, `numbering.xml` (bullets/numbers), `styles.xml`, images (`media/`), SmartArt vector models, charts, equations, tables (widths, borders, shading, colspan), and margins. Dispatches `native-docx-undo-redo` for instant canvas repaint. |
| **DOCX (Export)** | docx npm package | `src/lib/exportEngine.ts` | Generates official ISO/IEC 29500 & ECMA-376 compliant OpenXML `.docx` files natively editable in Microsoft Word, LibreOffice, and Google Docs without corruption prompts. Supports recursive inline formatting trees (`walkNodes`), precise margin-to-twip conversions, high-DPI rasterized illustrations with roundtrip metadata, tables, headings, and lists. |
| **RTF (Export)** | Native string builder | `src/lib/rtfExport.ts` | Produces RTF 1.5 specification compliant `.rtf` files supported by Windows WordPad, macOS TextEdit, Word, and LibreOffice. Handles signed 16-bit unicode escapes (`\uN?`), fonts, and tables. |
| **Markdown (Export)**| Native DOM walker | `src/lib/markdownExport.ts` | Cleanly converts document AST/HTML into GitHub Flavored Markdown (`.md`) with tables, headers, code, blockquotes, and lists. |
| **ODT (Export)** | JSZip + XML builder | `src/lib/odtExport.ts` | Generates OpenDocument Text XML packages compliant with OASIS ODT standard. |
| **PDF (Export)** | Canvas 2D / Print API | `src/services/printService.ts` & `src/lib/pdfExport.ts` | High-resolution multi-page PDF generation via direct canvas vector rendering or `window.print` styling with page break preservation. |
| **Spreadsheet Data Wizard** | SheetJS (XLSX) | `src/lib/spreadsheetImporter.ts` & `DataImportModal.tsx` | Parses Excel (`.xlsx`, `.xls`) and CSV files. Wizard allows converting sheets into: 1) Styled HTML Tables (with presets: Office Blue, Light Grid, Modern Minimal, Dark Header, Zebra), 2) Interactive Charts with auto-detected categories/series, or 3) Mail Merge Recipients with automatic field mapping. |

---

## 10. AI Copilot, Multilingual & Desktop Intelligence

### A. Copilot Engine (`src/services/aiService.ts` & `server.ts`)
- **Multi-Provider BYOK (Bring Your Own Key)**:
  - **Google Gemini**: Direct API calls to `generativelanguage.googleapis.com` or fallback to `/api/gemini/generate` Express proxy. Supports `gemini-2.5-flash`, `gemini-2.5-pro`, etc.
  - **OpenAI**: `api.openai.com/v1/chat/completions` (`gpt-4o`, `gpt-4o-mini`).
  - **Anthropic Claude**: `api.anthropic.com/v1/messages`.
  - **Custom / Local LLMs**: Ollama, LM Studio, vLLM, DeepSeek via OpenAI-compatible endpoints.
- **Action Dispatcher**: `draft`, `rewrite`, `concise`, `elaborate`, `summarize`, `action_items`, `proofread`, `table`, `translate`.
- **Output Sanitizer (`cleanAiHtml`)**: Strips markdown code fences (` ```html `) and normalizes output to pure HTML blocks (`<p>`, `<h1>`, `<table>`, `<ul>`) ready for instant insertion into the document canvas.

### B. Translator Pane (`src/components/dialogs/TranslatorPane.tsx`)
- Resizable right-hand sidebar modeled after Microsoft Word 365 Translator.
- Translates **Selection** or **Entire Document** into 100+ languages via `translateWithGoogleTranslate` with automatic source language detection.
- Provides side-by-side preview with "Insert at Cursor", "Replace Selection", or "Open as New Translated Document".

### C. Tauri Desktop & File Associations (`src-tauri/` & `useDocxOpener.ts`)
- **Cold Start**: Double-clicking a `.docx`, `.odt`, `.rtf`, `.txt`, or `.html` file launches DocuWord Pro, loads the file content via Rust `read_file_bytes`, replaces the initial blank tab, and auto-dismisses the Backstage view.
- **Warm Start**: Double-clicking another file while the app is already open sends a single-instance event with the file path, opening it in a new tab without reloading the window.

---

## 11. AI Agent Developer Playbook: How-To Recipes

### Recipe 1: Adding a New Ribbon Button
1. Open the target tab file in `src/components/ribbon/tabs/` (e.g. `HomeTab.tsx`).
2. **Do not split or refactor the tab file**. Locate the appropriate ribbon group `<div>`.
3. Pick an SVG icon from `src/components/icons/OfficeIcons.tsx` or `lucide-react`.
4. Connect the button's `onClick` handler:
   - If calling an imperative canvas command: pass through `onExecuteCommand('myCommand', value)` or call `canvasRef.current?.myCommand()`.
   - If toggling global state or a dialog: call `useDocumentStore.getState().setMyDialogOpen(true)`.

### Recipe 2: Adding a New Modal Dialog
1. Create your modal component in `src/components/dialogs/MyNewDialog.tsx` (using Office styling tokens: `bg-dialog-bg`, `text-dialog-text`, `border-dialog-border`).
2. Add its visibility flag and setter in `src/store/documentStore.ts`:
   ```typescript
   isMyNewDialogOpen: boolean;
   setMyNewDialogOpen: (open: boolean) => void;
   ```
3. Register the dialog in `src/components/dialogs/AppDialogContainer.tsx`.
4. Trigger it from any ribbon tab or hotkey by calling `useDocumentStore.getState().setMyNewDialogOpen(true)`.

### Recipe 3: Adding a New Canvas Editing / Formatting Command
1. Define the method in `DocumentCanvasHandle` in `src/components/canvas/canvasUtils.ts`.
2. Implement the method in `useImperativeHandle` inside `src/components/canvas/DocumentCanvas.tsx`.
3. If mutating the document AST:
   - Always call `engine.pushUndoSnapshot()` first.
   - Mutate `engine.document`.
   - Call `engine.refreshLayout()`.
   - Call `setPages([...engine.pages])`.
   - Trigger `notifySelectionChange()` and `markUnsaved()`.

### Recipe 4: Adding a New Document Exporter
1. Create your exporter function in `src/lib/myFormatExport.ts` taking `(title: string, htmlContent: string, options?: any) => Blob`.
2. Register the format in `src/components/backstage/sections/ExportSection.tsx` and `SaveAsSection.tsx`.
3. Call `file-saver`'s `saveAs(blob, `${title}.ext`)`.

### Recipe 5: Handling Multi-Document Tabs in Code
- To open a file in a new tab:
  ```typescript
  const tabId = useDocumentStore.getState().openNewDocumentTab({
    title: 'My File.docx',
    content: htmlContent,
  });
  ```
- To switch tabs safely: `useDocumentStore.getState().switchDocumentTab(tabId)`.
- To close with unsaved check: `useDocumentStore.getState().requestCloseTab(tabId)`.

---

## 12. Golden Rules, Invariants & Anti-Patterns

> [!CAUTION]
> **Violating these invariants will cause regressions in document layout, history, or desktop builds:**

1. **Tab File Cohesion**: Keep all ribbon tab components in `src/components/ribbon/tabs/` as self-contained, unified files. Never split `HomeTab.tsx`, `InsertTab.tsx`, etc., into dozens of sub-files.
2. **Undo History Integrity**: Never mutate `engine.document` without first calling `this.pushUndoSnapshot()`. Bypassing snapshots breaks `Ctrl+Z` / `Ctrl+Y` and the visual history popovers in the Titlebar.
3. **Typography Unit Exactness**: Never mix twips, points, and pixels without conversion functions (`twipsToPt`, `ptToTwips`, `twipsToPx`, `pxToTwips`). Standard conversion: `1 inch = 1440 twips = 72 pt = 96 px`.
4. **Canvas Split Pane Isolation**: When rendering a secondary split canvas, always pass `isSecondarySplit={true}` to prevent secondary instances from stealing keyboard events, window wheel listeners, or dispatching conflicting undo events.
5. **No 1-Second Interval Thrashing**: Never implement 1-second polling intervals in global React hooks. Timers like `useAutoSave` must run on clean `30 * 1000ms` intervals to prevent CPU spikes and typing stutter.
6. **Zero-DOM-Reflow Stats**: Fast text statistics calculations must use the memoized `computeStats(html)` function in `documentStore.ts`. Avoid creating temporary DOM nodes (`document.createElement('div')`) on every keystroke.
7. **System Execution Guardrail**: Never run system shutdown, reboot, logoff, or sleep commands autonomously.

---

*Index maintained automatically for AI-assisted development and rapid refactoring.*
