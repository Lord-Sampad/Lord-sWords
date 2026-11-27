# Signet Word - Search Bar (Tell Me) & Print Suite Documentation

## Overview
This document details the architecture, feature set, keyboard shortcuts, and implementation mechanics of the **Microsoft 365 Tell Me / Search Bar** and the **Enhanced High-Fidelity Print Studio** in Signet Word.

---

## 1. Top App Bar Search Bar ("Tell Me" / Command Palette)

### 1.1 Concept & Purpose
Modeled after Microsoft Word 365's top-center "Tell Me what you want to do" search bar, this control allows users to instantly find and execute commands, format pages, open dialogs, and search document text directly from their keyboard without hunting through ribbon tabs.

### 1.2 Access & Shortcuts
- **Click**: Click the search input in the center of the Windows title bar.
- **`Alt + Q`**: Standard Microsoft 365 shortcut to focus the Search bar from anywhere in the application.
- **`Ctrl + E`**: Universal desktop search accelerator to focus the bar.
- **`Escape`**: Dismisses the command palette and returns focus to the editor canvas.
- **`Arrow Up / Arrow Down`**: Navigates through suggestions and search results.
- **`Enter`**: Executes the currently highlighted command or search action.

### 1.3 Command Directory & Capabilities
The search engine indexes actions across 7 core application categories with fuzzy keyword matching:

| Category | Commands Available | Shortcuts |
| :--- | :--- | :--- |
| **File** | Print Document, Save Document, Save As, Open Document, New Blank Document, Export to PDF, Encrypt Document (AES-256), Document Properties, Word Options | `Ctrl+P`, `Ctrl+S`, `F12`, `Ctrl+O`, `Ctrl+N` |
| **Edit** | Find in Document, Replace Text, Undo, Redo, Clipboard Manager & History | `Ctrl+F`, `Ctrl+H`, `Ctrl+Z`, `Ctrl+Y` |
| **Format** | Font Settings Dialog, Paragraph Formatting, Styles & Formatting Pane | `Ctrl+D` |
| **Insert** | Insert Table, Insert Picture from URL, Insert Hyperlink, Insert Bookmark, Add Review Comment, Insert Caption, Insert Drop Cap, Insert Date & Time, Signature Line, Import Data Table (CSV/Excel) | `Ctrl+K` |
| **Layout** | Page Setup Dialog, Normal Margins (1"), Narrow Margins (0.5"), Wide Margins (1.5"), Portrait Orientation, Landscape Orientation, Paper Sizes (Letter, A4, Legal), Selection Pane | — |
| **Review** | Check Spelling & Proofing, Word Count & Document Statistics, Translate Pane (60+ languages), Smart Lookup (Bing / Definitions) | — |
| **View** | Zoom Settings Dialog, Toggle Canvas Dark Mode, Toggle Ruler, Toggle Gridlines, Macros & Automation | — |

### 1.4 Dynamic Document Search Integration
When the user types a query `q`:
1. **Tool Commands**: The engine fuzzy-matches command names, descriptions, categories, and alias keywords.
2. **Document Search Fallback**: Automatically presents **"Search document for \"{q}\""**. Clicking or pressing Enter opens the Find & Replace dialog pre-filled with `{q}` and highlights matches across canvas pages.
3. **Smart Lookup Fallback**: Offers **"Smart Lookup for \"{q}\""** to research definitions and web knowledge in the side panel.

---

## 2. Top App Bar Quick Print Icon

### 2.1 Behavior
- Located in the Quick Access Toolbar on the top title bar.
- Clicking the printer icon (`<Printer className="w-3 h-3" />`) or pressing `Ctrl + P` directly opens the Backstage **Print Studio** (`setBackstageOpen(true, 'print')`).
- Replaces legacy instant-PDF downloads with a rich, interactive print preview workspace matching Microsoft Word.

---

## 3. Enhanced Print Suite & Backstage Print Studio

### 3.1 Overview
The Print Section (`src/components/backstage/sections/PrintSection.tsx` & `src/services/printService.ts`) provides high-fidelity, Word-grade printing capabilities. It completely strips all application chrome (ribbon, title bar, side panes) and renders authentic, crisp document pages at 300 DPI vector scale.

### 3.2 Print Settings & Features

#### 1. Copies & Stepper
- Stepper controls (`-` / `+`) and direct numeric entry for 1 to 99 copies.

#### 2. Printer Selector
- Supports Microsoft Print to PDF, Save as PDF, System Default Printer, OneNote Desktop, and High-DPI Virtual Output.

#### 3. Collation
- **Collated** (`1, 2, 3   1, 2, 3`): Prints complete multi-page document sets sequentially.
- **Uncollated** (`1, 1, 1   2, 2, 2`): Prints all copies of page 1, followed by all copies of page 2, etc.

#### 4. Page Range & Live Syntax Validator
- **Print All Pages**: Prints the entire document (shows live total count).
- **Print Current Page**: Prints only the page currently viewed in the preview stage.
- **Custom Range**:
  - Accepts syntax such as `1-3, 5` or `2, 4, 6-8`.
  - **Live Syntax Validator**: Evaluates typed inputs against total pages, displays confirmation of which pages will be printed, and alerts if any page exceeds document bounds.

#### 5. Duplex / Print Sides
- **One-Sided**: Standard single-sided printing.
- **Both Sides (Duplex)**: Configures sheets for manual two-sided flipping.

#### 6. Orientation
- **Portrait (Vertical)**: Standard document orientation.
- **Landscape (Horizontal)**: 90-degree rotated wide presentation.
- Modifying orientation immediately updates both document metadata and the live canvas preview aspect ratio.

#### 7. Paper Sizes
Supports standard international and North American paper sizes with physical millimeter and inch specifications:
- **Letter**: 8.5" × 11" (215.9 × 279.4 mm)
- **A4**: 8.27" × 11.69" (210 × 297 mm)
- **Legal**: 8.5" × 14" (215.9 × 355.6 mm)
- **Executive**: 7.25" × 10.5" (184.1 × 266.7 mm)
- **A3**: 11.69" × 16.54" (297 × 420 mm)
- **B5**: 7.17" × 10.12" (182 × 257 mm)
- **A5**: 5.83" × 8.27" (148 × 210 mm)

#### 8. Margins Presets & Custom Margins
- **Normal**: 1.0" (Top, Bottom, Left, Right)
- **Narrow**: 0.5" all around (ideal for compact documents)
- **Moderate**: Top/Bottom 1.0", Left/Right 0.75"
- **Wide**: Top/Bottom 1.0", Left/Right 1.5"
- **Custom Margins...**: Shortcut directly into the Page Setup Dialog (`margins` tab).

#### 9. Pages Per Sheet (N-Up Printing)
- **1 Page Per Sheet**: Standard full-page output.
- **2 Pages Per Sheet (2-Up)**: Arranges 2 document pages onto a single printed sheet.
- **4 Pages Per Sheet (4-Up)**: 2×2 grid layout.
- **6 Pages Per Sheet**: 6-up composite layout.

#### 10. Color Mode
- **Full Color (RGB)**: Full-fidelity color reproduction for diagrams, images, and text.
- **Grayscale / Black & White**: Ink-saver mode applying desaturation and contrast enhancement. Immediately previews on the live preview canvas via CSS filter.

#### 11. Review Markup & Annotations
- Toggle between printing document body only or including margin comment balloons and annotations.

---

### 3.3 Interactive Live Print Preview Stage

The right pane of the Print Studio hosts an interactive preview canvas:
- **High-DPI Retina Rendering**: Renders the document page using `renderDocumentPage` at `window.devicePixelRatio`, capturing all text, WordArt, tables, SmartArt, equations, borders, and watermarks.
- **Real-Time Visual Response**:
  - Switching between Portrait and Landscape recalculates preview canvas aspect ratio dynamically.
  - Toggling Grayscale immediately updates the preview canvas styling.
  - Selecting N-Up layouts surfaces the layout mode badge.
- **Multi-Page Stepper & Jump-To**:
  - First Page (`|<<`), Previous Page (`<`), Next Page (`>`), Last Page (`>>|`).
  - Interactive page input (`Page [ X ] of Y`) with instant jump on `Enter`.
- **Zoom & Fit Controls**:
  - Zoom slider and buttons (50% to 160%).
  - **Fit Page**: Automatically scales preview height to fit container.
  - **Fit Width**: Scales preview width to fill available stage width.
  - **100% Reset**: Restores 1:1 view scale.

---

### 3.4 Isolated Print Pipeline (`printService.ts`)

When the user clicks the "Print" button:
1. **Image Preloading**: Preloads all embedded illustrations and bitmap assets on requested pages.
2. **Offscreen High-DPI Rasterization**: Renders targeted pages onto high-resolution offscreen canvases at 2× DPR.
3. **HTML / CSS Sheet Assembly**: Wraps pages into `@media print` sheets formatted with exact `@page size: <pageSizeRule> <orientation>` and zero margins.
4. **Collation & N-Up Composition**:
   - If copies > 1, orders pages according to `collation` ('collated' vs 'uncollated').
   - If `pagesPerSheet > 1`, wraps sub-pages into flex/grid composite containers.
   - If `colorMode === 'grayscale'`, injects print-safe grayscale filters.
5. **Hidden Iframe Execution**: Mounts an isolated, invisible `iframe` (`#docx-print-frame`), injects KaTeX styles, fonts, and sheets, waits for image load completion, and triggers `window.print()`.
6. **Graceful Cleanup**: Destroys the hidden iframe after print dispatch.
