import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  ArrowUpRight,
  Plus,
  Trash2,
  Check,
  BookOpen,
  Bookmark,
  Quote,
  Scale,
  List,
  ExternalLink,
} from 'lucide-react';
import { TauriDocxService } from '../../../services/tauriDocxService';
import {
  TableOfContentsRibbonIcon,
  AddTextRibbonIcon,
  UpdateTableRibbonIcon,
  InsertFootnoteRibbonIcon,
  InsertEndnoteRibbonIcon,
  NextFootnoteRibbonIcon,
  ShowNotesRibbonIcon,
  SmartLookupRibbonIcon,
  ResearcherRibbonIcon,
  InsertCitationRibbonIcon,
  ManageSourcesRibbonIcon,
  BibliographyRibbonIcon,
  InsertCaptionRibbonIcon,
  InsertTableOfFiguresRibbonIcon,
  CrossReferenceRibbonIcon,
  MarkEntryRibbonIcon,
  InsertIndexRibbonIcon,
  MarkCitationRibbonIcon,
  InsertTableOfAuthoritiesRibbonIcon,
} from '../../icons';
import { MinimalistThemeIcon } from '../../icons/MinimalistThemeIcon';

export interface ReferencesTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onOpenTocDialog: () => void;
  onOpenSmartLookup: (tab?: 'smart_lookup' | 'researcher') => void;
  onOpenManageSources: () => void;
  onOpenNewSource: () => void;
  onOpenCaptionDialog: () => void;
  onOpenCrossReferenceDialog: () => void;
  onOpenMarkIndexDialog: () => void;
  onOpenMarkAuthorityDialog: () => void;
  onOpenFootnoteOptionsDialog: () => void;
}

export const ReferencesTab: React.FC<ReferencesTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onOpenTocDialog,
  onOpenSmartLookup,
  onOpenManageSources,
  onOpenNewSource,
  onOpenCaptionDialog,
  onOpenCrossReferenceDialog,
  onOpenMarkIndexDialog,
  onOpenMarkAuthorityDialog,
  onOpenFootnoteOptionsDialog,
}) => {
  const [citationStyle, setCitationStyle] = useState<string>(() => TauriDocxService.getCitationStyle());

  useEffect(() => {
    const syncStyle = () => {
      setCitationStyle(TauriDocxService.getCitationStyle());
    };
    syncStyle();
    window.addEventListener('signetword:canvas-updated', syncStyle);
    window.addEventListener('docx-pages-updated', syncStyle);
    return () => {
      window.removeEventListener('signetword:canvas-updated', syncStyle);
      window.removeEventListener('docx-pages-updated', syncStyle);
    };
  }, []);

  // Helpers to trigger canvas redraw
  const notifyCanvasUpdate = (scrollToCaret: boolean = false) => {
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret },
      })
    );
  };

  // Group 1: Table of Contents
  const handleInsertAutomaticToc1 = () => {
    closeAllMenus();
    TauriDocxService.insertTableOfContents({
      source: 'headings',
      title: 'Contents',
      stylePreset: 'classic',
      tabLeader: 'dots',
      maxLevels: 3,
    });
    notifyCanvasUpdate(true);
  };

  const handleInsertAutomaticToc2 = () => {
    closeAllMenus();
    TauriDocxService.insertTableOfContents({
      source: 'headings',
      title: 'Table of Contents',
      stylePreset: 'modern',
      tabLeader: 'dots',
      maxLevels: 3,
    });
    notifyCanvasUpdate(true);
  };

  const handleInsertBookmarkToc = () => {
    closeAllMenus();
    TauriDocxService.insertTableOfContents({
      source: 'bookmarks',
      title: 'Table of Contents',
      stylePreset: 'classic',
      tabLeader: 'dots',
      maxLevels: 3,
    });
    notifyCanvasUpdate(true);
  };

  const handleInsertManualToc = () => {
    closeAllMenus();
    TauriDocxService.insertManualTableOfContents();
    notifyCanvasUpdate(true);
  };

  const handleRemoveToc = () => {
    closeAllMenus();
    TauriDocxService.removeTableOfContents();
    notifyCanvasUpdate(false);
  };

  const handleUpdateToc = () => {
    closeAllMenus();
    TauriDocxService.updateTableOfContents();
    notifyCanvasUpdate(false);
  };

  const handleSetHeadingLevel = (lvl: number | null) => {
    closeAllMenus();
    TauriDocxService.setParagraphHeadingLevel(lvl);
    notifyCanvasUpdate(false);
  };

  // Group 2: Footnotes
  const handleInsertFootnote = () => {
    closeAllMenus();
    TauriDocxService.insertFootnote();
    notifyCanvasUpdate(true);
  };

  const handleInsertEndnote = () => {
    closeAllMenus();
    TauriDocxService.insertEndnote();
    notifyCanvasUpdate(true);
  };

  const handleNavigateFootnote = (dir: 'next' | 'prev' | 'next_endnote' | 'prev_endnote') => {
    closeAllMenus();
    const caret = TauriDocxService.navigateFootnote(dir);
    window.dispatchEvent(new CustomEvent('native-docx-caret-jump', { detail: { caret } }));
    notifyCanvasUpdate(true);
  };

  const handleShowNotes = () => {
    closeAllMenus();
    const caret = TauriDocxService.showNotes();
    window.dispatchEvent(new CustomEvent('native-docx-caret-jump', { detail: { caret } }));
    notifyCanvasUpdate(true);
  };

  // Group 4: Citations & Bibliography
  const handleInsertCitation = (sourceId: string) => {
    closeAllMenus();
    TauriDocxService.insertCitation(sourceId, citationStyle);
    notifyCanvasUpdate(true);
  };

  const handleAddPlaceholder = () => {
    closeAllMenus();
    TauriDocxService.insertPlaceholderCitation();
    notifyCanvasUpdate(true);
  };

  const handleStyleChange = (st: string) => {
    setCitationStyle(st);
    TauriDocxService.setCitationStyle(st);
    notifyCanvasUpdate(false);
  };

  const handleInsertBibliography = (type: 'bibliography' | 'references' | 'works_cited') => {
    closeAllMenus();
    TauriDocxService.insertBibliography(type, citationStyle);
    notifyCanvasUpdate(true);
  };

  // Group 5: Captions
  const handleInsertTableOfFigures = () => {
    closeAllMenus();
    TauriDocxService.insertTableOfFigures('Figure', 'dots');
    notifyCanvasUpdate(true);
  };

  const handleUpdateTableOfFigures = () => {
    closeAllMenus();
    TauriDocxService.updateTableOfFigures();
    notifyCanvasUpdate(false);
  };

  // Group 6: Index
  const handleInsertIndex = () => {
    closeAllMenus();
    TauriDocxService.insertIndex();
    notifyCanvasUpdate(true);
  };

  const handleUpdateIndex = () => {
    closeAllMenus();
    TauriDocxService.updateIndex();
    notifyCanvasUpdate(false);
  };

  // Group 7: Authorities
  const handleInsertToA = () => {
    closeAllMenus();
    TauriDocxService.insertTableOfAuthorities();
    notifyCanvasUpdate(true);
  };

  const handleUpdateToA = () => {
    closeAllMenus();
    TauriDocxService.updateTableOfAuthorities();
    notifyCanvasUpdate(false);
  };

  const showTocMenu = activeMenu === 'referencesToc';
  const showAddTextMenu = activeMenu === 'referencesAddText';
  const showNextFootnoteMenu = activeMenu === 'referencesNextFootnote';
  const showCitationMenu = activeMenu === 'referencesCitation';
  const showBibliographyMenu = activeMenu === 'referencesBibliography';

  // Get active document sources for Citation dropdown
  const citationSources = Object.values(TauriDocxService.getEngine()?.document?.citations || {});

  return (
    <div className="flex items-center gap-1.5 h-full select-none">
      {/* =========================================
          GROUP 1: TABLE OF CONTENTS
          ========================================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Table of Contents Gallery Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('referencesToc');
              }}
              className={`flex flex-col items-center justify-center min-w-[54px] h-[64px] px-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border transition cursor-pointer group text-slate-700 dark:text-slate-200 ${
                showTocMenu ? 'bg-slate-100 dark:bg-[#333] border-slate-300 dark:border-slate-600 ring-1 ring-blue-300' : 'border-transparent'
              }`}
              title="Add a Table of Contents to the document"
            >
              <MinimalistThemeIcon iconId="ref_toc" fallback={<TableOfContentsRibbonIcon />} />
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10.5px] leading-tight text-center font-normal">Table of<br />Contents</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0" />
              </div>
            </button>

            {showTocMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-[68px] z-50 bg-white dark:bg-[#252526] text-slate-800 dark:text-slate-100 rounded-md shadow-2xl border border-slate-300 dark:border-slate-700 py-1.5 w-72 text-xs animate-in fade-in duration-100"
              >
                <div className="px-3 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Automatic Tables (Built-in)
                </div>

                {/* Automatic Table 1 */}
                <button
                  onClick={handleInsertAutomaticToc1}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-start gap-2.5 transition"
                >
                  <div className="w-10 h-10 border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#1E1E1E] rounded flex flex-col justify-center px-1 shrink-0">
                    <div className="w-5 h-1 bg-blue-600 rounded-xs mb-1" />
                    <div className="w-7 h-0.5 bg-slate-400 rounded-xs mb-0.5" />
                    <div className="w-6 h-0.5 bg-slate-300 rounded-xs" />
                  </div>
                  <div>
                    <div className="font-semibold text-[11.5px] text-slate-900 dark:text-slate-100">Automatic Table 1</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Heading 1–3 outline with "Contents" header</div>
                  </div>
                </button>

                {/* Automatic Table 2 */}
                <button
                  onClick={handleInsertAutomaticToc2}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-start gap-2.5 transition"
                >
                  <div className="w-10 h-10 border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#1E1E1E] rounded flex flex-col justify-center px-1 shrink-0">
                    <div className="w-6 h-1 bg-blue-600 rounded-xs mb-1" />
                    <div className="w-8 h-0.5 bg-slate-400 rounded-xs mb-0.5" />
                    <div className="w-7 h-0.5 bg-slate-300 rounded-xs" />
                  </div>
                  <div>
                    <div className="font-semibold text-[11.5px] text-slate-900 dark:text-slate-100">Automatic Table 2</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Heading 1–3 outline with "Table of Contents" header</div>
                  </div>
                </button>

                <div className="border-t border-slate-200 dark:border-slate-700 my-1" />

                {/* User-requested Bookmark TOC */}
                <button
                  onClick={handleInsertBookmarkToc}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-start gap-2.5 transition"
                >
                  <div className="w-10 h-10 border border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-950/30 rounded flex items-center justify-center shrink-0">
                    <Bookmark className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <div className="font-semibold text-[11.5px] text-blue-900 dark:text-blue-300 flex items-center gap-1">
                      <span>Bookmark Table of Contents</span>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Generates entries from document bookmarks & page numbers</div>
                  </div>
                </button>

                {/* Manual Table */}
                <button
                  onClick={handleInsertManualToc}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition text-slate-700 dark:text-slate-200"
                >
                  <List className="w-4 h-4 text-slate-400" />
                  <span>Manual Table Template</span>
                </button>

                <div className="border-t border-slate-200 dark:border-slate-700 my-1" />

                {/* Custom TOC Dialog Launcher */}
                <button
                  onClick={() => {
                    closeAllMenus();
                    onOpenTocDialog();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between transition text-slate-700 dark:text-slate-200 font-medium"
                >
                  <span>Custom Table of Contents...</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Remove TOC */}
                <button
                  onClick={handleRemoveToc}
                  className="w-full text-left px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center gap-2 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Table of Contents</span>
                </button>
              </div>
            )}
          </div>

          {/* Stacked Right: Add Text & Update Table */}
          <div className="flex flex-col justify-center gap-1">
            {/* Add Text Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('referencesAddText');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 h-[28px] rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
                title="Include current paragraph in the table of contents"
              >
                <MinimalistThemeIcon iconId="ref_add_text" fallback={<AddTextRibbonIcon />} />
                <span>Add Text</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {showAddTextMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-0 top-[30px] z-50 bg-white dark:bg-[#252526] text-slate-800 dark:text-slate-100 rounded-md shadow-xl border border-slate-300 dark:border-slate-700 py-1 w-52 text-xs"
                >
                  <button
                    onClick={() => handleSetHeadingLevel(null)}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    Do Not Show in Table of Contents
                  </button>
                  <div className="border-t border-slate-200 dark:border-slate-700 my-0.5" />
                  <button
                    onClick={() => handleSetHeadingLevel(1)}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                  >
                    Level 1
                  </button>
                  <button
                    onClick={() => handleSetHeadingLevel(2)}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 pl-5"
                  >
                    Level 2
                  </button>
                  <button
                    onClick={() => handleSetHeadingLevel(3)}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 pl-8"
                  >
                    Level 3
                  </button>
                </div>
              )}
            </div>

            {/* Update Table Button */}
            <button
              onClick={handleUpdateToc}
              className="flex items-center gap-1.5 px-2 py-0.5 h-[28px] rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Refresh the table of contents and update page numbers"
            >
              <MinimalistThemeIcon iconId="ref_update_table" fallback={<UpdateTableRibbonIcon />} />
              <span>Update Table</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-tight">
          Table of Contents
        </span>
      </div>

      {/* =========================================
          GROUP 2: FOOTNOTES
          ========================================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Insert Footnote Button */}
          <button
            onClick={handleInsertFootnote}
            className="flex flex-col items-center justify-center min-w-[50px] h-[64px] px-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent transition cursor-pointer text-slate-700 dark:text-slate-200"
            title="Insert Footnote (Ctrl+Alt+F)"
          >
            <MinimalistThemeIcon iconId="ref_insert_footnote" fallback={<InsertFootnoteRibbonIcon />} />
            <span className="text-[10.5px] leading-tight text-center font-normal mt-0.5">Insert<br />Footnote</span>
          </button>

          {/* Stacked Right: Insert Endnote, Next Footnote, Show Notes */}
          <div className="flex flex-col justify-center gap-0.5">
            {/* Insert Endnote */}
            <button
              onClick={handleInsertEndnote}
              className="flex items-center gap-1.5 px-2 h-[20px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Insert Endnote (Ctrl+Alt+D)"
            >
              <MinimalistThemeIcon iconId="ref_insert_endnote" fallback={<InsertEndnoteRibbonIcon />} />
              <span>Insert Endnote</span>
            </button>

            {/* Next Footnote Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('referencesNextFootnote');
                }}
                className="flex items-center gap-1.5 px-2 h-[20px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
                title="Navigate between footnotes and endnotes"
              >
                <MinimalistThemeIcon iconId="ref_next_footnote" fallback={<NextFootnoteRibbonIcon />} />
                <span>Next Footnote</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {showNextFootnoteMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-0 top-[22px] z-50 bg-white dark:bg-[#252526] text-slate-800 dark:text-slate-100 rounded-md shadow-xl border border-slate-300 dark:border-slate-700 py-1 w-44 text-xs"
                >
                  <button
                    onClick={() => handleNavigateFootnote('next')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Next Footnote
                  </button>
                  <button
                    onClick={() => handleNavigateFootnote('prev')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Previous Footnote
                  </button>
                  <div className="border-t border-slate-200 dark:border-slate-700 my-0.5" />
                  <button
                    onClick={() => handleNavigateFootnote('next_endnote')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Next Endnote
                  </button>
                  <button
                    onClick={() => handleNavigateFootnote('prev_endnote')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Previous Endnote
                  </button>
                </div>
              )}
            </div>

            {/* Show Notes */}
            <button
              onClick={handleShowNotes}
              className="flex items-center gap-1.5 px-2 h-[20px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Jump to footnotes or endnotes area in document"
            >
              <MinimalistThemeIcon iconId="ref_show_notes" fallback={<ShowNotesRibbonIcon />} />
              <span>Show Notes</span>
            </button>
          </div>
        </div>

        {/* Group footer with dialog launcher */}
        <div className="w-full flex items-center justify-between px-1">
          <div className="w-3" />
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-tight">
            Footnotes
          </span>
          <button
            onClick={onOpenFootnoteOptionsDialog}
            className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 transition"
            title="Footnote & Endnote Options"
          >
            <ArrowUpRight className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {/* =========================================
          GROUP 3: RESEARCH
          ========================================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Smart Lookup */}
          <button
            onClick={() => onOpenSmartLookup('smart_lookup')}
            className="flex flex-col items-center justify-center min-w-[50px] h-[64px] px-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent transition cursor-pointer text-slate-700 dark:text-slate-200"
            title="Smart Lookup: Look up definitions, Wikipedia articles, and related knowledge"
          >
            <MinimalistThemeIcon iconId="ref_smart_lookup" fallback={<SmartLookupRibbonIcon />} />
            <span className="text-[10.5px] leading-tight text-center font-normal mt-0.5">Smart<br />Lookup</span>
          </button>

          {/* Researcher */}
          <button
            onClick={() => onOpenSmartLookup('researcher')}
            className="flex flex-col items-center justify-center min-w-[50px] h-[64px] px-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent transition cursor-pointer text-slate-700 dark:text-slate-200"
            title="Researcher: Explore academic topics, scholarly papers, and cite research directly"
          >
            <MinimalistThemeIcon iconId="ref_researcher" fallback={<ResearcherRibbonIcon />} />
            <span className="text-[10.5px] leading-tight text-center font-normal mt-0.5">Researcher</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-tight">
          Research
        </span>
      </div>

      {/* =========================================
          GROUP 4: CITATIONS & BIBLIOGRAPHY
          ========================================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Insert Citation Dropdown Button */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('referencesCitation');
              }}
              className={`flex flex-col items-center justify-center min-w-[52px] h-[64px] px-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border transition cursor-pointer text-slate-700 dark:text-slate-200 ${
                showCitationMenu ? 'bg-slate-100 dark:bg-[#333] border-slate-300 dark:border-slate-600 ring-1 ring-blue-300' : 'border-transparent'
              }`}
              title="Insert inline academic citation (APA, MLA, Chicago, IEEE)"
            >
              <MinimalistThemeIcon iconId="ref_insert_citation" fallback={<InsertCitationRibbonIcon />} />
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10.5px] leading-tight text-center font-normal">Insert<br />Citation</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0" />
              </div>
            </button>

            {showCitationMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-[68px] z-50 bg-white dark:bg-[#252526] text-slate-800 dark:text-slate-100 rounded-md shadow-2xl border border-slate-300 dark:border-slate-700 py-1.5 w-64 text-xs animate-in fade-in duration-100"
              >
                {/* List of registered sources */}
                {citationSources.length > 0 && (
                  <>
                    <div className="px-3 py-1 text-[10.5px] font-semibold text-slate-400 uppercase tracking-wider">
                      Available Sources
                    </div>
                    {citationSources.map((src) => (
                      <button
                        key={src.id}
                        onClick={() => handleInsertCitation(src.id)}
                        className="w-full text-left px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-center justify-between group transition"
                      >
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {src.author.split(',')[0]} ({src.year})
                        </span>
                        <span className="text-[10px] text-slate-400 truncate max-w-[100px]">
                          {src.title}
                        </span>
                      </button>
                    ))}
                    <div className="border-t border-slate-200 dark:border-slate-700 my-1" />
                  </>
                )}

                <button
                  onClick={() => {
                    closeAllMenus();
                    onOpenNewSource();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition"
                >
                  <Plus className="w-3.5 h-3.5 text-blue-600" />
                  <span>Add New Source...</span>
                </button>

                <button
                  onClick={handleAddPlaceholder}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition"
                >
                  <Quote className="w-3.5 h-3.5 text-slate-400" />
                  <span>Add New Placeholder...</span>
                </button>
              </div>
            )}
          </div>

          {/* Stacked Right: Manage Sources, Style Dropdown, Bibliography */}
          <div className="flex flex-col justify-center gap-0.5">
            {/* Manage Sources */}
            <button
              onClick={onOpenManageSources}
              className="flex items-center gap-1.5 px-2 h-[20px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Manage citation database and master list"
            >
              <MinimalistThemeIcon iconId="ref_manage_sources" fallback={<ManageSourcesRibbonIcon />} />
              <span>Manage Sources</span>
            </button>

            {/* Citation Style Dropdown */}
            <div className="flex items-center gap-1 px-2 h-[20px] text-[11px]">
              <span className="text-slate-500 dark:text-slate-400">Style:</span>
              <select
                value={citationStyle}
                onChange={(e) => handleStyleChange(e.target.value)}
                className="bg-transparent border border-slate-300 dark:border-slate-600 rounded px-1 text-[11px] h-[19px] text-slate-700 dark:text-slate-200 focus:outline-hidden"
              >
                <option value="APA">APA</option>
                <option value="MLA">MLA</option>
                <option value="Chicago">Chicago</option>
                <option value="IEEE">IEEE</option>
              </select>
            </div>

            {/* Bibliography Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('referencesBibliography');
                }}
                className="flex items-center gap-1.5 px-2 h-[20px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
                title="Insert Bibliography or Works Cited"
              >
                <MinimalistThemeIcon iconId="ref_bibliography" fallback={<BibliographyRibbonIcon />} />
                <span>Bibliography</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {showBibliographyMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-0 top-[22px] z-50 bg-white dark:bg-[#252526] text-slate-800 dark:text-slate-100 rounded-md shadow-xl border border-slate-300 dark:border-slate-700 py-1 w-48 text-xs"
                >
                  <button
                    onClick={() => handleInsertBibliography('bibliography')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
                  >
                    Bibliography
                  </button>
                  <button
                    onClick={() => handleInsertBibliography('references')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
                  >
                    References
                  </button>
                  <button
                    onClick={() => handleInsertBibliography('works_cited')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
                  >
                    Works Cited
                  </button>
                  <div className="border-t border-slate-200 dark:border-slate-700 my-0.5" />
                  <button
                    onClick={() => handleInsertBibliography('bibliography')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    Insert Bibliography
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-tight">
          Citations & Bibliography
        </span>
      </div>

      {/* =========================================
          GROUP 5: CAPTIONS
          ========================================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Insert Caption Button */}
          <button
            onClick={onOpenCaptionDialog}
            className="flex flex-col items-center justify-center min-w-[50px] h-[64px] px-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent transition cursor-pointer text-slate-700 dark:text-slate-200"
            title="Label a picture, diagram, table, or equation with a caption"
          >
            <MinimalistThemeIcon iconId="ref_insert_caption" fallback={<InsertCaptionRibbonIcon />} />
            <span className="text-[10.5px] leading-tight text-center font-normal mt-0.5">Insert<br />Caption</span>
          </button>

          {/* Stacked Right: Insert Table of Figures, Update Table, Cross-reference */}
          <div className="flex flex-col justify-center gap-0.5">
            <button
              onClick={handleInsertTableOfFigures}
              className="flex items-center gap-1.5 px-2 h-[20px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Add a list of captioned figures, charts, and equations"
            >
              <MinimalistThemeIcon iconId="ref_table_of_figures" fallback={<InsertTableOfFiguresRibbonIcon />} />
              <span>Insert Table of Figures</span>
            </button>

            <button
              onClick={handleUpdateTableOfFigures}
              className="flex items-center gap-1.5 px-2 h-[20px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Refresh the Table of Figures"
            >
              <MinimalistThemeIcon iconId="ref_update_table" fallback={<UpdateTableRibbonIcon />} />
              <span>Update Table</span>
            </button>

            <button
              onClick={onOpenCrossReferenceDialog}
              className="flex items-center gap-1.5 px-2 h-[20px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Refer to specific items such as headings, figures, and tables"
            >
              <MinimalistThemeIcon iconId="ref_cross_reference" fallback={<CrossReferenceRibbonIcon />} />
              <span>Cross-reference</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-tight">
          Captions
        </span>
      </div>

      {/* =========================================
          GROUP 6: INDEX
          ========================================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-[#383838] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Mark Entry Button */}
          <button
            onClick={onOpenMarkIndexDialog}
            className="flex flex-col items-center justify-center min-w-[50px] h-[64px] px-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent transition cursor-pointer text-slate-700 dark:text-slate-200"
            title="Mark Entry: Add selected text to the index of the document"
          >
            <MinimalistThemeIcon iconId="ref_mark_entry" fallback={<MarkEntryRibbonIcon />} />
            <span className="text-[10.5px] leading-tight text-center font-normal mt-0.5">Mark<br />Entry</span>
          </button>

          {/* Stacked Right: Insert Index, Update Index */}
          <div className="flex flex-col justify-center gap-1">
            <button
              onClick={handleInsertIndex}
              className="flex items-center gap-1.5 px-2 h-[26px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Add an index listing keywords and their page numbers"
            >
              <MinimalistThemeIcon iconId="ref_insert_index" fallback={<InsertIndexRibbonIcon />} />
              <span>Insert Index</span>
            </button>

            <button
              onClick={handleUpdateIndex}
              className="flex items-center gap-1.5 px-2 h-[26px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Update the index to reflect document changes"
            >
              <MinimalistThemeIcon iconId="ref_update_table" fallback={<UpdateTableRibbonIcon />} />
              <span>Update Index</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-tight">
          Index
        </span>
      </div>

      {/* =========================================
          GROUP 7: TABLE OF AUTHORITIES
          ========================================= */}
      <div className="flex flex-col items-center justify-between h-full pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Mark Citation Button */}
          <button
            onClick={onOpenMarkAuthorityDialog}
            className="flex flex-col items-center justify-center min-w-[52px] h-[64px] px-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-[#333] hover:border-slate-300 dark:hover:border-slate-600 border border-transparent transition cursor-pointer text-slate-700 dark:text-slate-200"
            title="Mark Citation: Add selected legal case, statute, or rule to the Table of Authorities"
          >
            <MinimalistThemeIcon iconId="ref_mark_citation" fallback={<MarkCitationRibbonIcon />} />
            <span className="text-[10.5px] leading-tight text-center font-normal mt-0.5">Mark<br />Citation</span>
          </button>

          {/* Stacked Right: Insert Table of Authorities, Update Table */}
          <div className="flex flex-col justify-center gap-1">
            <button
              onClick={handleInsertToA}
              className="flex items-center gap-1.5 px-2 h-[26px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Add a Table of Authorities listing cases, statutes, and rules cited in the document"
            >
              <MinimalistThemeIcon iconId="ref_table_of_authorities" fallback={<InsertTableOfAuthoritiesRibbonIcon />} />
              <span>Insert Table of Authorities</span>
            </button>

            <button
              onClick={handleUpdateToA}
              className="flex items-center gap-1.5 px-2 h-[26px] rounded hover:bg-slate-100 dark:hover:bg-[#333] border border-transparent text-slate-700 dark:text-slate-200 text-[11px] transition"
              title="Update the Table of Authorities"
            >
              <MinimalistThemeIcon iconId="ref_update_table" fallback={<UpdateTableRibbonIcon />} />
              <span>Update Table</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-tight">
          Table of Authorities
        </span>
      </div>
    </div>
  );
});

ReferencesTab.displayName = 'ReferencesTab';
