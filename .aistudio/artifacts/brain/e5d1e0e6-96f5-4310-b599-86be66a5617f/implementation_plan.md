# Microsoft Word 365 Native Desktop & Web Suite (DocuWord Pro)

A faithful, full-featured Microsoft Word 365 desktop alternative built with **TypeScript, React, Vite, and Rust (Tauri v2)** for native Windows `.exe` / `.msi` distribution and completely offline operation, featuring deep document formatting, multi-format import/export (.docx, .pdf, .odt, .txt), tables, rulers, pagination, and integrated Copilot AI assistance.

## User Review & Critical Decisions

> [!IMPORTANT]
> The following updated architectural decisions incorporate your request for a native Windows `.exe` app using Rust & Tauri:

- **Native Windows (.exe) & Tauri v2 Architecture**: Complete Tauri configuration (`src-tauri/`) with Rust backend (`main.rs`, `Cargo.toml`, `tauri.conf.json`), native Windows window controls (minimize, maximize, close), native Windows file dialogs (`dialog:open`, `dialog:save`), and build scripts (`npm run tauri:build`) to compile into a lightweight native Windows executable (`.exe` installer / standalone binary).
- **Dual Runtime Support**: Runs natively as a desktop `.exe` app via Tauri while simultaneously serving as a full-fidelity offline PWA in the browser preview. The application includes a Backstage **"Desktop App & .exe Builder"** panel with downloadable source bundle and 1-click desktop packaging instructions.
- **100% Offline Core Processing**: All text editing, pagination, ruler measurements, table manipulations, and multi-format document conversions (.docx, .pdf, .odt, .txt) execute client-side / locally in Rust/TypeScript with zero internet connection required.
- **Online-Only Copilot AI**: Native Gemini 3.8 Flash integration via server proxy when an internet connection is available; automatically and cleanly disables AI assistance in offline mode while maintaining 100% editor functionality.
- **Modern Microsoft 365 Ribbon Interface**: Signature Word Royal Blue (`#185ABD`) header, Fluent Design aesthetics, Backstage File menu, Home, Insert, Layout, References, Review, View tabs, interactive margins & ruler, and status bar with word count and zoom controls.

---

## 1. Overview & Core Concept

DocuWord Pro replicates the authentic Microsoft Word 365 desktop experience:
- **Native Windows Desktop Window**: Fluent window chrome with custom titlebar, Quick Access Toolbar, document title, and Windows-native min/max/close controls.
- **Multi-Format Document Engine**:
  - **.docx**: Bidirectional import (parsing OpenXML styles, tables, headings via `mammoth`) and export (producing valid `.docx` files via `docx` library).
  - **.pdf**: Multi-page vector PDF generation preserving document margins, headers, footers, and page numbers.
  - **.odt & .txt**: OpenDocument Text format and clean plain-text handling.
- **Authentic Word Layout & Page Canvas**: Exact A4 / US Letter visual sheets with configurable margins (Normal 1", Narrow 0.5", Moderate, Wide), page break dividers, interactive horizontal indent ruler, and zoom scaling (50% to 200%).
- **Rich Formatting Suite**: Aptos, Calibri, Arial, Times New Roman, Georgia, JetBrains Mono font switcher; font size; bold, italic, underline, strikethrough, subscript, superscript; color pickers; paragraph alignment; line spacing; lists (bullet, numeric, checklist); blockquotes; tables (custom rows/cols, borders, cell shading); images (insert, resize, alignment); find & replace; and word/reading statistics.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Desktop Launch & Backstage**: Open the app to the Microsoft Word Backstage screen featuring recent documents, blank document canvas, and professional templates (Executive Report, Academic Paper, Resume, Business Proposal).
2. **Document Authoring**: Edit with standard keyboard shortcuts (`Ctrl+B`, `Ctrl+I`, `Ctrl+U`, `Ctrl+Z`, `Ctrl+Y`, `Ctrl+S`, `Ctrl+P`, `Ctrl+F`). Drag margin guides on the horizontal ruler to adjust page indents.
3. **Table & Media Tools**: Insert interactive data tables, add or delete rows and columns, adjust borders, and insert images with auto-resizing.
4. **Export & Native Windows Saving**: Save directly to the Windows filesystem via native file dialogs or download as `.docx`, `.pdf`, `.odt`, or `.txt`.
5. **Copilot AI (When Online)**: Open the Copilot sidebar to draft sections, summarize text, polish tone (Executive, Academic, Casual), or format lists.
6. **Desktop .exe Packaging**: Visit Backstage -> "Desktop Setup (.exe)" to access the pre-configured Tauri Rust project files, configuration, and build commands for compiling Windows installers.

### Visual Palette & Design System
- **Office Word Blue**: `#185ABD` (Primary), `#0F6CBD` (Accent), `#0B55A0` (Hover), `#004578` (Dark).
- **Desktop Background**: `#F3F2F1` (Neutral desktop canvas), `#E1DFDD` (Ruler border).
- **Document Page**: `#FFFFFF` with authentic paper drop shadow (`0 4px 18px rgba(0,0,0,0.08)`).
- **Typography**: Microsoft Fluent UI typography (`Plus Jakarta Sans`, `Segoe UI`), document typefaces (`Aptos`, `Calibri`, `Times New Roman`, `Arial`, `Georgia`, `JetBrains Mono`).

---

## 3. Technical Architecture & File Structure

```
┌────────────────────────────────────────────────────────────────────────┐
│             DocuWord Pro - Native Windows Shell (Tauri / Web)          │
├────────────────────────────────────────────────────────────────────────┤
│ Titlebar: [Word Icon] [Quick Save/Undo/Redo] [Document Name] [_ ▢ ✕]  │
├────────────────────────────────────────────────────────────────────────┤
│ Ribbon Tab Headers: [File] [Home] [Insert] [Layout] [Review] [View] [Copilot]│
├────────────────────────────────────────────────────────────────────────┤
│ Ribbon Command Ribbon (Clipboard | Font | Paragraph | Styles | Tools) │
├────────────────────────────────────────────────────────────────────────┤
│ Interactive Horizontal Margin Ruler (Metric / Inch tick marks)        │
├───────────────────────────────────┬────────────────────────────────────┤
│ Main Document Canvas              │ Copilot AI Drawer (Online Only)    │
│                                   │                                    │
│   ┌─────────────────────────────┐ │   ┌──────────────────────────────┐ │
│   │ Page 1 (A4 / Letter)        │ │   │ Prompt / Action Selector     │ │
│   │ Margins: 1.0 inch           │ │   │ Draft, Rewrite, Summarize    │ │
│   │ [Header Zone]               │ │   │ Status: Connected / Offline  │ │
│   │ Formatted Content, Tables   │ │   │ [Insert at cursor]           │ │
│   │ [Footer Zone & Page #]      │ │   └──────────────────────────────┘ │
│   └─────────────────────────────┘ │                                    │
├───────────────────────────────────┴────────────────────────────────────┤
│ Office Status Bar: Page 1 of 1 · 312 words · English (US) · Zoom 100% │
└────────────────────────────────────────────────────────────────────────┘
```

### Tauri Rust Architecture (`src-tauri/`)
- `Cargo.toml`: Tauri v2 dependencies (`tauri`, `tauri-build`, `serde`, `serde_json`).
- `tauri.conf.json`: Native window config, titlebar styling, Windows installer bundle settings (`wix`, `nsis` for `.exe`).
- `src-tauri/src/main.rs`: Rust native entry point with native file system commands and window lifecycle management.
- `package.json`: Scripts for `tauri:dev` and `tauri:build`.

### Web & Full-Stack Core
- `server.ts`: Express backend proxying Gemini 3.8 Flash (`@google/genai`) for secure server-side AI execution.
- `src/store/documentStore.ts`: Central state for document content, active styles, history stack, layout settings, and zoom.
- `src/lib/exportEngine.ts`: Offline `.docx`, `.pdf`, `.odt`, and `.txt` generation.
- `src/lib/importEngine.ts`: Offline `.docx` HTML translation and text parser.
- `src/components/ribbon/`: Modular ribbon tabs (Home, Insert, Layout, References, Review, View).
- `src/components/canvas/`: Paged document viewer, horizontal ruler, page breaks.
- `src/components/backstage/`: Word Backstage menu (New, Open, Save, Export, Desktop Exe Guide).
- `src/components/copilot/`: AI drawer with prompt suggestions and status awareness.

---

## 4. Implementation Steps

1. **Rust Tauri Setup**:
   - Create `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, and `src-tauri/src/main.rs`.
   - Add Tauri script targets and local desktop package export utilities.
2. **Office 365 Design System & Fluent Layout**:
   - Implement authentic Word 365 top bar, Quick Access Toolbar, and Windows caption buttons.
   - Build the Ribbon system with collapsible groups, tooltips, and font dropdowns.
3. **WYSIWYG Document Engine & Canvas**:
   - Paged document container with A4/Letter dimensions, realistic margins, and ruler indent sync.
   - Comprehensive formatting commands (headings, fonts, tables, media, indents, alignments).
4. **Offline Multi-Format Converter Engine**:
   - Integrate `docx` and `mammoth` for genuine `.docx` import/export.
   - Vector print & PDF generator.
   - `.odt` and `.txt` import/export.
5. **Backstage & Local File Management**:
   - Document library in browser IndexedDB with auto-save.
   - Native Windows File System Access API integration.
   - Backstage view with templates and "Build Windows .exe" instructions.
6. **Online Copilot AI Assistant**:
   - Gemini 3.8 Flash endpoint in `server.ts`.
   - Sidebar UI with drafting, rewriting, and offline fallback notice.
7. **Verification**:
   - Compile and verify build with `compile_applet`.
