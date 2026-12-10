import React, { useState, useRef } from 'react';
import {
  ChevronDown,
  Check,
  Image as ImageIcon,
  Sparkles,
  Globe,
  Hash,
  FileSpreadsheet,
  Code,
  Trash2,
  Layout,
  BarChart2,
  FileText,
  FilePlus2,
  SlidersHorizontal,
  PenTool,
  FileSignature,
  Workflow,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { usePluginStore } from '../../../store/pluginStore';
import { useMermaidDiagramsStore } from '../../../store/mermaidDiagramsStore';
import { MinimalistThemeIcon } from '../../icons/MinimalistThemeIcon';
import { TauriDocxService } from '../../../services/tauriDocxService';
import { importDocumentFile } from '../../../lib/importEngine';
import {
  CoverPageIcon,
  BlankPageIcon,
  PageBreakIcon,
  ColumnBreakRibbonIcon,
  TableGridIcon,
  PictureIcon,
  StockIconsIllustrationIcon,
  SmartArtIllustrationIcon,
  ChartIllustrationIcon,
  LinkChainIcon,
  BookmarksIcon,
  OnlineVideoIcon,
  NewCommentIcon,
  HeaderFooterIcon,
  PageNumbersIcon,
  TextBoxIcon,
  WordArtIcon,
  DropCapIcon,
  DateTimeIcon,
  TextFromFileIcon,
  SignatureIcon,
  EquationIcon,
  SymbolOmegaIcon,
  EmojiFaceIcon,
  INSERT_QUICK_SYMBOLS,
} from '../../icons';
import { EmojiPopover } from '../../dialogs/EmojiPopover';
import {
  DESIGNED_PAGES,
  insertCoverPageAtBeginning,
  removeCoverPage,
  hasCoverPage,
} from '../../../lib/designedPages';

export interface InsertTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onExecuteCommand: (cmd: string, val?: string) => void;
  onInsertTable: (rows: number, cols: number, style?: string) => void;
  onInsertBlankPage?: () => void;
  onInsertTextBox?: (style?: string) => void;
  onInsertWordArt?: (preset?: string) => void;
  onInsertCodeBlock?: (codeText?: string, language?: string) => void;
  onInsertSignatureLine?: (config: any) => void;
  onInsertImage: () => void;
  onInsertLink: () => void;
  onPageBreak?: (style?: 'dotted' | 'solid') => void;
  onInsertHtml?: (html: string) => void;
  onInsertChart?: (type?: string) => void;
  onInsertColumnBreak?: (options?: any) => void;
  onPreviewWordArt?: (preset: string) => void;
  onRevertPreview?: () => void;
  onOpenDrawingModal?: () => void;
  onOpenOnlineVideoModal: () => void;
  onOpenStockImagesModal: () => void;
  onOpenBookmarksModal: () => void;
  onOpenCommentModal: () => void;
  onOpenHeaderFooterModal: () => void;
  onOpenEquationModal: () => void;
  onOpenSymbolModal: () => void;
}

export const InsertTab: React.FC<InsertTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onExecuteCommand,
  onInsertTable,
  onInsertBlankPage,
  onInsertTextBox,
  onInsertWordArt,
  onInsertCodeBlock,
  onInsertSignatureLine,
  onInsertImage,
  onInsertLink,
  onPageBreak,
  onInsertHtml,
  onInsertChart,
  onInsertColumnBreak,
  onPreviewWordArt,
  onRevertPreview,
  onOpenOnlineVideoModal,
  onOpenStockImagesModal,
  onOpenBookmarksModal,
  onOpenCommentModal,
  onOpenHeaderFooterModal,
  onOpenEquationModal,
  onOpenSymbolModal,
}) => {
  const {
    metadata,
    content,
    setContent,
    setIconLibraryOpen,
    setSmartArtGalleryOpen,
    setPageNumberFormat,
    setPageNumberPosition,
    setPageNumberModalOpen,
  } = useDocumentStore();
  const isMermaidPluginActive = usePluginStore((s) => s.isPluginActive('mermaid-diagrams'));

  const handleInsertCoverPage = (coverHtml: string) => {
    const newContent = insertCoverPageAtBeginning(content, coverHtml);
    const newDocId = `doc-${Date.now()}`;
    setContent(newContent);
    useDocumentStore.setState((s) => ({
      metadata: { ...s.metadata, id: newDocId },
      documentTabs: (s.documentTabs || []).map((t) => (t.id === s.activeTabId ? { ...t, id: newDocId, content: newContent } : t)),
      activeTabId: newDocId,
    }));
    try {
      const updated = TauriDocxService.loadHtml(newContent, metadata.title || 'Document');
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    } catch {}
    closeAllMenus();
  };

  const handleRemoveCoverPage = () => {
    const newContent = removeCoverPage(content);
    const newDocId = `doc-${Date.now()}`;
    setContent(newContent);
    useDocumentStore.setState((s) => ({
      metadata: { ...s.metadata, id: newDocId },
      documentTabs: (s.documentTabs || []).map((t) => (t.id === s.activeTabId ? { ...t, id: newDocId, content: newContent } : t)),
      activeTabId: newDocId,
    }));
    try {
      const updated = TauriDocxService.loadHtml(newContent, metadata.title || 'Document');
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    } catch {}
    closeAllMenus();
  };

  const handleInsertSideDesign = (snippetHtml: string) => {
    if (onInsertHtml) {
      onInsertHtml(snippetHtml);
    } else {
      const newContent = content + snippetHtml;
      const newDocId = `doc-${Date.now()}`;
      setContent(newContent);
      useDocumentStore.setState((s) => ({
        metadata: { ...s.metadata, id: newDocId },
        documentTabs: (s.documentTabs || []).map((t) => (t.id === s.activeTabId ? { ...t, id: newDocId, content: newContent } : t)),
        activeTabId: newDocId,
      }));
      try {
        TauriDocxService.loadHtml(newContent, metadata.title || 'Document');
      } catch {}
    }
    closeAllMenus();
  };

  const hasCover = hasCoverPage(content);

  const [tableGridHover, setTableGridHover] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const [selectedTableStyle, setSelectedTableStyle] = useState<string>('plain_grid');
  const [columnBreakStyle, setColumnBreakStyle] = useState<'dotted' | 'solid' | 'dashed' | 'clean'>('dotted');
  const [columnBreakSpacing, setColumnBreakSpacing] = useState<'compact' | 'normal' | 'generous'>('normal');
  const [columnBreakLabel, setColumnBreakLabel] = useState<string>('');

  const showCoverPageMenu = activeMenu === 'coverPage';
  const showTablePicker = activeMenu === 'table';
  const showColumnBreakMenu = activeMenu === 'columnBreak';
  const showPageBreakMenu = activeMenu === 'pageBreak';
  const showPictureMenu = activeMenu === 'picture';
  const showLinkMenu = activeMenu === 'link';
  const showBookmarksMenu = activeMenu === 'bookmarks';
  const showHeaderFooterMenu = activeMenu === 'headerFooter';
  const showPageNumberPicker = activeMenu === 'pageNumber';
  const showTextBoxMenu = activeMenu === 'textBox';
  const showWordArtMenu = activeMenu === 'wordArt';
  const showDropCapMenu = activeMenu === 'dropCap';
  const showTextFromFileMenu = activeMenu === 'textFromFile';
  const showSignatureMenu = activeMenu === 'signature';
  const showSymbolMenu = activeMenu === 'symbol';
  const showEmojiPicker = activeMenu === 'emoji';

  const textFileInputRef = useRef<HTMLInputElement>(null);
  const [objectFileMode, setObjectFileMode] = useState<'text' | 'object'>('text');

  const handleInsertTextFromFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const result = await importDocumentFile(file);
      let htmlToInsert = result.htmlContent?.trim() || '';
      if (!htmlToInsert && result.rawText) {
        htmlToInsert = `<p>${result.rawText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`;
      }
      if (htmlToInsert) {
        if (objectFileMode === 'object') {
          const safeTitle = file.name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const wrappedHtml = `<div class="doc-textbox" style="border: 1px solid #CBD5E1; background-color: #F8FAFC; padding: 10px 14px; margin: 8px 0;"><p><strong>Embedded File: ${safeTitle}</strong></p>${htmlToInsert}</div>`;
          onInsertHtml ? onInsertHtml(wrappedHtml) : onExecuteCommand('insertHTML', wrappedHtml);
        } else {
          onInsertHtml ? onInsertHtml(htmlToInsert) : onExecuteCommand('insertHTML', htmlToInsert);
        }
      }
    } catch (err) {
      useDocumentStore.getState().showMessageBox({
        title: 'Insert File Error',
        message: `Could not read "${file.name}": ${err instanceof Error ? err.message : 'Unsupported file format'}`,
        type: 'warning',
      });
    }
    closeAllMenus();
  };

  const applyDropCap = (mode: 'none' | 'drop' | 'margin') => {
    onExecuteCommand('dropCap', JSON.stringify({ mode, lines: 3, distancePt: 0 }));
    closeAllMenus();
  };

  return (
            <div className="flex items-center h-full px-1 overflow-visible select-none">
              <input
                ref={textFileInputRef}
                type="file"
                accept=".docx,.txt,.md,.html,.htm"
                onChange={handleInsertTextFromFile}
                className="hidden"
              />
              {/* GROUP 1: PAGES */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-1 shrink-0">
                <div className="flex items-center gap-0.5 h-[68px]">
                  {/* Cover Page Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('coverPage');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[44px] h-[58px] p-1 rounded transition cursor-pointer group ${
                        showCoverPageMenu
                          ? 'bg-blue-50 border-brand-primary text-brand-primary'
                          : 'hover:bg-slate-100 hover:border-slate-300 border border-transparent text-slate-700'
                      }`}
                      title="Cover Page: Insert a fully formatted cover page or designed side element"
                    >
                      <CoverPageIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD] flex items-center gap-0.5">
                        Cover<br />Page
                        <ChevronDown className="w-2.5 h-2.5 mt-2" />
                      </span>
                    </button>

                    {showCoverPageMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded shadow-2xl p-3 z-50 w-[420px] max-h-[500px] overflow-y-auto text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2.5">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-800 text-xs">
                            <Layout className="w-3.5 h-3.5 text-brand-primary" />
                            <span>Built-In Cover Pages</span>
                          </div>
                          <span className="text-[10px] text-slate-400">Click to insert at start of document</span>
                        </div>

                        {/* Grid of Cover Pages */}
                        <div className="grid grid-cols-2 gap-2 mb-3">
                          {DESIGNED_PAGES.filter((p) => p.category === 'cover').map((page) => (
                            <div
                              key={page.id}
                              onClick={() => handleInsertCoverPage(page.htmlContent)}
                              className="group/item border border-slate-200 hover:border-brand-primary hover:bg-blue-50/40 rounded-md p-2 cursor-pointer transition flex flex-col justify-between shadow-2xs"
                            >
                              {/* Miniature Page Illustration */}
                              <div className="w-full h-20 bg-slate-50 border border-slate-200 rounded mb-1.5 flex items-stretch overflow-hidden relative">
                                {page.id === 'sideline' && (
                                  <>
                                    <div className="w-3.5 bg-[#185ABD] shrink-0" />
                                    <div className="flex-1 p-2 space-y-1">
                                      <div className="w-8 h-1 bg-[#185ABD] rounded" />
                                      <div className="w-14 h-1.5 bg-slate-800 rounded mt-1" />
                                      <div className="w-10 h-1 bg-slate-400 rounded" />
                                      <div className="w-full h-4 bg-slate-100 border-l-2 border-[#185ABD] rounded mt-2" />
                                    </div>
                                  </>
                                )}
                                {page.id === 'banded' && (
                                  <div className="w-full flex flex-col justify-between">
                                    <div className="w-full h-5 bg-[#0F766E] border-b-2 border-amber-400 px-2 py-0.5">
                                      <div className="w-12 h-1.5 bg-white rounded" />
                                    </div>
                                    <div className="p-2 space-y-1">
                                      <div className="w-10 h-1 bg-slate-600 rounded" />
                                      <div className="w-full h-3 bg-teal-50 border-l-2 border-[#0F766E] rounded" />
                                    </div>
                                    <div className="w-full h-3 bg-slate-800" />
                                  </div>
                                )}
                                {page.id === 'grid' && (
                                  <div className="w-full flex">
                                    <div className="w-1/3 bg-indigo-50 border-r-2 border-indigo-600 p-1 space-y-1">
                                      <div className="w-6 h-1 bg-indigo-500 rounded" />
                                      <div className="w-8 h-1 bg-slate-400 rounded" />
                                    </div>
                                    <div className="w-2/3 p-2 space-y-1">
                                      <div className="w-14 h-2 bg-slate-800 rounded" />
                                      <div className="w-10 h-1 bg-indigo-600 rounded" />
                                      <div className="w-full h-4 bg-slate-100 rounded mt-1" />
                                    </div>
                                  </div>
                                )}
                                {page.id === 'facet' && (
                                  <div className="w-full flex flex-col">
                                    <div className="w-full h-6 bg-slate-900 border-b-2 border-blue-500 p-1">
                                      <div className="w-5 h-1 bg-blue-500 rounded" />
                                      <div className="w-14 h-1.5 bg-white rounded mt-0.5" />
                                    </div>
                                    <div className="p-2 space-y-1">
                                      <div className="w-full h-3 bg-slate-100 border-l-2 border-blue-500 rounded" />
                                    </div>
                                  </div>
                                )}
                                {page.id === 'integral' && (
                                  <div className="w-full p-2 flex items-start gap-2">
                                    <div className="w-1.5 h-12 bg-[#185ABD] rounded shrink-0" />
                                    <div className="flex-1 space-y-1">
                                      <div className="w-6 h-1 bg-[#185ABD] rounded" />
                                      <div className="w-16 h-2 bg-slate-800 rounded" />
                                      <div className="w-10 h-1 bg-slate-400 rounded" />
                                    </div>
                                  </div>
                                )}
                                {page.id === 'ion' && (
                                  <div className="w-full flex flex-col">
                                    <div className="w-full h-7 bg-slate-800 p-1.5">
                                      <div className="w-4 h-0.5 bg-sky-400 rounded" />
                                      <div className="w-14 h-1.5 bg-white rounded mt-1" />
                                    </div>
                                    <div className="p-2">
                                      <div className="w-full h-3 bg-slate-100 border border-slate-200 rounded" />
                                    </div>
                                  </div>
                                )}
                                {page.id === 'executive_frame' && (
                                  <div className="w-full p-2 flex items-center justify-center">
                                    <div className="w-full h-full border-2 border-double border-[#185ABD] p-1 flex flex-col items-center justify-center space-y-1">
                                      <div className="w-12 h-1.5 bg-slate-800 rounded" />
                                      <div className="w-8 h-1 bg-[#185ABD] rounded" />
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-slate-800 text-[11px] group-hover/item:text-brand-primary">
                                  {page.name}
                                </span>
                                <span className="text-[9px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                                  {page.badge}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{page.description}</p>
                            </div>
                          ))}
                        </div>

                        {/* Designed Side Elements */}
                        <div className="pt-2 border-t border-slate-200">
                          <div className="font-semibold text-slate-700 text-[11px] mb-1.5 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>Insert Designed Side Elements (At Cursor)</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {DESIGNED_PAGES.filter((p) => p.category !== 'cover').map((snippet) => (
                              <button
                                key={snippet.id}
                                onClick={() => handleInsertSideDesign(snippet.htmlContent)}
                                className="p-2 border border-slate-200 hover:border-brand-primary hover:bg-blue-50/40 rounded text-left transition cursor-pointer"
                              >
                                <span className="font-semibold text-slate-800 text-[10.5px] block">{snippet.name}</span>
                                <span className="text-[9.5px] text-slate-500 leading-tight block mt-0.5">{snippet.description}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Remove Cover Page Action */}
                        {hasCover && (
                          <div className="pt-2 border-t border-slate-200 mt-2.5">
                            <button
                              onClick={handleRemoveCoverPage}
                              className="w-full py-1.5 px-3 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded flex items-center justify-center gap-1.5 border border-rose-200 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>Remove Current Cover Page</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 3-row compact stack: Blank Page, Page Break & Column Break */}
                  <div className="flex flex-col justify-between h-[60px] py-0.5">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        if (onInsertBlankPage) onInsertBlankPage();
                      }}
                      className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200/80 rounded text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Insert Blank Page: Add a new blank page to your document"
                    >
                      <span className="w-4 h-4 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                        <BlankPageIcon />
                      </span>
                      <span className="font-medium whitespace-nowrap">Blank Page</span>
                    </button>

                    {/* Page Break Split Button (Dotted / Solid Divider) */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => {
                          closeAllMenus();
                          onPageBreak?.('dotted');
                        }}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded-l hover:bg-slate-200/80 text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                        title="Insert Page Break (Dotted Divider)"
                      >
                        <span className="w-4 h-4 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                          <PageBreakIcon />
                        </span>
                        <span className="font-medium whitespace-nowrap">Page Break</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('pageBreak');
                        }}
                        className="p-0.5 hover:bg-slate-200/80 rounded-r text-slate-500 hover:text-slate-800 transition cursor-pointer"
                        title="Choose Page Break Divider Style"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showPageBreakMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <button
                            onClick={() => {
                              onPageBreak?.('dotted');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex flex-col"
                          >
                            <span className="font-semibold text-xs text-slate-800">Dotted Page Break</span>
                            <span className="text-[10px] text-slate-400 font-mono">···· Page Break ····</span>
                          </button>
                          <button
                            onClick={() => {
                              onPageBreak?.('solid');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex flex-col border-t border-slate-100 mt-1 pt-1"
                          >
                            <span className="font-semibold text-xs text-slate-800">Solid Page Break</span>
                            <span className="text-[10px] text-slate-400 font-mono">———— Page Break ————</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Column Break Split Button */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => {
                          closeAllMenus();
                          onInsertColumnBreak?.({
                            style: columnBreakStyle,
                            spacing: columnBreakSpacing,
                            label: columnBreakLabel.trim() || undefined,
                          });
                        }}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded-l hover:bg-slate-200/80 text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                        title="Insert Column Break (Text following break begins in next column)"
                      >
                        <span className="w-4 h-4 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                          <ColumnBreakRibbonIcon />
                        </span>
                        <span className="font-medium whitespace-nowrap">Column Break</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('columnBreak');
                        }}
                        className="p-0.5 hover:bg-slate-200/80 rounded-r text-slate-500 hover:text-slate-800 transition cursor-pointer"
                        title="Choose & Customize Column Break Style and Spacing"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showColumnBreakMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-72 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 mb-2">
                            <span className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                              <ColumnBreakRibbonIcon />
                              <span>Column Break Options</span>
                            </span>
                            <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-medium">Page Breaks</span>
                          </div>

                          {/* Break Style Options */}
                          <div className="space-y-1 mb-2.5">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                              Break Visual Style
                            </span>
                            {[
                              { id: 'dotted', label: 'Dotted Line Divider', sample: '···· Column Break ····' },
                              { id: 'solid', label: 'Solid Line Divider', sample: '———— Column Break ————' },
                              { id: 'dashed', label: 'Dashed Line Divider', sample: '- - - Column Break - - -' },
                              { id: 'clean', label: 'Clean (Invisible Break)', sample: 'Seamless column flow' },
                            ].map((st) => (
                              <button
                                key={st.id}
                                onClick={() => setColumnBreakStyle(st.id as any)}
                                className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center justify-between transition cursor-pointer ${
                                  columnBreakStyle === st.id ? 'bg-blue-50 text-[#185ABD] font-semibold ring-1 ring-blue-200' : 'hover:bg-slate-100'
                                }`}
                              >
                                <div>
                                  <span className="block font-medium">{st.label}</span>
                                  <span className="text-[10px] text-slate-400 font-mono">{st.sample}</span>
                                </div>
                                {columnBreakStyle === st.id && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                              </button>
                            ))}
                          </div>

                          {/* Spacing Selector */}
                          <div className="mb-2.5">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                              Break Spacing
                            </span>
                            <div className="grid grid-cols-3 gap-1">
                              {[
                                { id: 'compact', label: 'Compact', pt: '6 pt' },
                                { id: 'normal', label: 'Normal', pt: '14 pt' },
                                { id: 'generous', label: 'Generous', pt: '24 pt' },
                              ].map((sp) => (
                                <button
                                  key={sp.id}
                                  onClick={() => setColumnBreakSpacing(sp.id as any)}
                                  className={`px-1.5 py-1 text-center rounded border text-[11px] transition cursor-pointer ${
                                    columnBreakSpacing === sp.id
                                      ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                  }`}
                                >
                                  <div>{sp.label}</div>
                                  <div className="text-[9px] text-slate-400">{sp.pt}</div>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Optional Custom Label */}
                          <div className="mb-2.5">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                              Break Label Note (Optional)
                            </span>
                            <input
                              type="text"
                              value={columnBreakLabel}
                              onChange={(e) => setColumnBreakLabel(e.target.value)}
                              placeholder="e.g. Column Break"
                              className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-blue-200"
                            />
                          </div>

                          {/* Single Column Helper Notice */}
                          {(metadata.columns || 1) < 2 && (
                            <div className="p-2 mb-2.5 bg-blue-50/80 border border-blue-200/90 rounded text-[11px] text-blue-900 leading-tight">
                              <span className="font-semibold block mb-0.5">Single-column layout detected</span>
                              Inserting this break will automatically set your document to 2 columns so text flows immediately across columns.
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-200">
                            <button
                              onClick={() => {
                                onInsertColumnBreak?.({
                                  style: columnBreakStyle,
                                  spacing: columnBreakSpacing,
                                  label: columnBreakLabel.trim() || undefined,
                                });
                                closeAllMenus();
                              }}
                              className="w-full bg-[#185ABD] hover:bg-[#104A9B] text-white py-1.5 rounded font-medium text-xs shadow-xs transition cursor-pointer"
                            >
                              Insert Column Break
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Pages
                </span>
              </div>

              {/* GROUP 2: TABLES (Clean Empty Table Grid) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-1.5 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('table');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[44px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showTablePicker ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Empty Table Grid"
                  >
                    <TableGridIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Table</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Clean Empty Table Grid Picker */}
                  {showTablePicker && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-64 animate-in fade-in duration-100 text-slate-800 text-xs"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-slate-800">
                          Insert Table ({tableGridHover.c} Ã— {tableGridHover.r})
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {tableGridHover.c} Cols Ã— {tableGridHover.r} Rows
                        </span>
                      </div>

                      {/* 8 x 6 Grid cells */}
                      <div className="grid grid-cols-8 gap-1 mb-3 bg-slate-50 p-1.5 rounded border border-slate-200">
                        {Array.from({ length: 48 }).map((_, idx) => {
                          const r = Math.floor(idx / 8) + 1;
                          const c = (idx % 8) + 1;
                          const isHovered = r <= tableGridHover.r && c <= tableGridHover.c;
                          return (
                            <div
                              key={idx}
                              onMouseEnter={() => setTableGridHover({ r, c })}
                              onClick={() => {
                                onInsertTable(tableGridHover.r, tableGridHover.c, 'plain_grid');
                                closeAllMenus();
                              }}
                              className={`w-5 h-5 border rounded-xs cursor-pointer transition-colors ${
                                isHovered ? 'bg-[#185ABD] border-[#104A9B]' : 'bg-white border-slate-300 hover:border-slate-400'
                              }`}
                            />
                          );
                        })}
                      </div>

                      {/* Custom Empty Table Dialog Action */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex flex-col gap-1">
                        <button
                          onClick={() => {
                            closeAllMenus();
                            useDocumentStore.getState().setInsertTableDialogOpen(true);
                          }}
                          className="w-full text-center py-1.5 text-slate-700 dark:text-slate-200 hover:text-[#185ABD] dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/60 rounded font-medium text-[11px] border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                        >
                          Insert Custom Empty Table...
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            useDocumentStore.getState().setDataImportModalOpen(true, 'table');
                          }}
                          className="w-full text-center py-1.5 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded font-medium text-[11px] border border-emerald-200 dark:border-emerald-800 transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-[#107C41]" />
                          <span>Import Table from Spreadsheet...</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Tables
                </span>
              </div>

              {/* GROUP 3: ILLUSTRATIONS & MEDIA */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-1 shrink-0">
                <div className="flex items-center gap-0.5 h-[68px]">
                  {/* Picture Split Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('picture');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[44px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showPictureMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Picture"
                    >
                      <PictureIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Pictures</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Picture Dropdown Menu */}
                    {showPictureMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 animate-in fade-in duration-100 text-slate-800 text-xs"
                      >
                        <button
                          onClick={() => {
                            closeAllMenus();
                            onInsertImage();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <ImageIcon className="w-4 h-4 text-blue-600" />
                          <div>
                            <span className="block font-medium">This Device...</span>
                            <span className="text-[10px] text-slate-400">Choose from local storage</span>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            closeAllMenus();
                            onOpenStockImagesModal();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          <div>
                            <span className="block font-medium">Stock Images...</span>
                            <span className="text-[10px] text-slate-400">Curated high-res photography</span>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            closeAllMenus();
                            onOpenStockImagesModal();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <Globe className="w-4 h-4 text-emerald-600" />
                          <div>
                            <span className="block font-medium">Online Pictures (URL)...</span>
                            <span className="text-[10px] text-slate-400">Paste any web image link</span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Vertical 3-button stack: Icons, SmartArt, Chart */}
                  <div className="flex flex-col justify-between h-[58px] py-0.5">
                    {/* Icons Button */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setIconLibraryOpen(true);
                      }}
                      className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200/80 rounded text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Insert Icons from Stock Icon Library"
                    >
                      <StockIconsIllustrationIcon />
                      <span className="font-medium">Icons</span>
                    </button>

                    {/* SmartArt Button */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setSmartArtGalleryOpen(true);
                      }}
                      className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200/80 rounded text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Choose and Insert SmartArt Graphic"
                    >
                      <SmartArtIllustrationIcon />
                      <span className="font-medium">SmartArt</span>
                    </button>

                    {/* Chart Dropdown / Split Action */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => {
                          closeAllMenus();
                          useDocumentStore.getState().setInsertChartModalOpen(true, 'insert');
                        }}
                        className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200/80 rounded text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                        title="Insert Chart: Column, Line, Pie, Bar, Area, Stock, Scatter, Radar, or Combo"
                      >
                        <ChartIllustrationIcon />
                        <span className="font-medium">Chart</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('chartMenu');
                        }}
                        className="px-0.5 py-0.5 hover:bg-slate-200/80 rounded text-slate-500 hover:text-slate-800 transition cursor-pointer"
                        title="Chart Gallery Options"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {activeMenu === 'chartMenu' && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded shadow-xl z-50 py-1 w-56 text-slate-700 text-xs animate-in fade-in zoom-in-95 duration-100"
                        >
                          <button
                            onClick={() => {
                              closeAllMenus();
                              useDocumentStore.getState().setInsertChartModalOpen(true, 'insert');
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer font-medium text-brand-primary"
                          >
                            <BarChart2 className="w-3.5 h-3.5" />
                            <span>Insert Chart Gallery...</span>
                          </button>
                          <button
                            onClick={() => {
                              closeAllMenus();
                              if (onInsertChart) onInsertChart('column');
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                          >
                            <span>Quick Clustered Column</span>
                          </button>
                          <button
                            onClick={() => {
                              closeAllMenus();
                              useDocumentStore.getState().setDataImportModalOpen(true, 'chart');
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 text-emerald-700 font-medium cursor-pointer border-t border-slate-100"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5 text-[#107C41]" />
                            <span>Chart from Spreadsheet...</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Online Video Button */}
                  <button
                    onClick={() => onOpenOnlineVideoModal()}
                    className="flex flex-col items-center justify-center min-w-[42px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Insert Online Video (YouTube, Vimeo, MP4)"
                  >
                    <OnlineVideoIcon />
                    <span className="text-[10px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Online<br />Video
                    </span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Illustrations
                </span>
              </div>

              {/* GROUP 4: LINKS */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-1 shrink-0 relative">
                <div className="flex flex-col justify-center gap-1 h-[58px] py-0.5">
                  {/* Hyperlink Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('link');
                      }}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/80 text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer ${
                        showLinkMenu ? 'bg-slate-100 ring-1 ring-blue-300' : ''
                      }`}
                      title="Insert Hyperlink (Ctrl+K)"
                    >
                      <span className="w-4 h-4 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                        <LinkChainIcon />
                      </span>
                      <span className="font-medium whitespace-nowrap">Link</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </button>

                    {showLinkMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-full left-0 mt-1 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-2xl p-1.5 z-50 w-56 animate-in fade-in duration-100 text-slate-800 dark:text-slate-200 text-xs"
                      >
                        <button
                          onClick={() => {
                            closeAllMenus();
                            onInsertLink();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded flex items-center justify-between"
                        >
                          <span className="font-medium">Insert Hyperlink...</span>
                          <span className="text-[10px] text-slate-400 font-mono">Ctrl+K</span>
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            onOpenBookmarksModal();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded flex items-center justify-between"
                        >
                          <span>Link to Bookmark...</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Bookmark Button */}
                  <button
                    onClick={() => onOpenBookmarksModal()}
                    className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200/80 rounded text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                    title="Bookmark Specific Locations"
                  >
                    <span className="w-4 h-4 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                      <BookmarksIcon />
                    </span>
                    <span className="font-medium whitespace-nowrap">Bookmark</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Links
                </span>
              </div>

              {/* GROUP 4B: COMMENTS (Big Button) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-1 shrink-0 relative">
                <div className="flex items-center justify-center h-[68px]">
                  <button
                    onClick={() => onOpenCommentModal()}
                    className="flex flex-col items-center justify-center min-w-[44px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Add a New Comment"
                  >
                    <NewCommentIcon />
                    <span className="text-[10px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Comment
                    </span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Comments
                </span>
              </div>

              {/* GROUP 5: HEADER & FOOTER */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-1 shrink-0 relative">
                <div className="flex flex-col justify-between h-[58px] py-0.5">
                  {/* Header & Footer Button */}
                  <button
                    onClick={() => {
                      closeAllMenus();
                      onOpenHeaderFooterModal();
                    }}
                    className="flex items-center gap-1 px-1.5 py-1 rounded hover:bg-slate-200/80 text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                    title="Configure Document Header and Footer"
                  >
                    <span className="w-4 h-4 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                      <HeaderFooterIcon />
                    </span>
                    <span className="font-medium whitespace-nowrap">Header & Footer</span>
                  </button>

                  {/* Page Number Split Button & Absolute Dropdown */}
                  <div className="relative flex items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setPageNumberModalOpen(true);
                      }}
                      className="flex items-center gap-1 px-1.5 py-1 rounded-l hover:bg-slate-200/80 text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Open Page Number Settings Dialog"
                    >
                      <span className="w-4 h-4 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
                        <PageNumbersIcon />
                      </span>
                      <span className="font-medium whitespace-nowrap">Page Number</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('pageNumber');
                      }}
                      className={`p-0.5 hover:bg-slate-200 rounded-r text-slate-500 hover:text-slate-800 transition cursor-pointer ${
                        showPageNumberPicker ? 'bg-slate-200' : ''
                      }`}
                      title="Page Number Placement Options"
                    >
                      <ChevronDown className="w-2.5 h-2.5" />
                    </button>

                    {/* Absolute Page Number Presets Dropdown */}
                    {showPageNumberPicker && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-2xl p-1.5 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            closeAllMenus();
                            setPageNumberModalOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-2 hover:bg-blue-50 text-[#185ABD] font-semibold rounded flex items-center gap-2 border-b border-slate-100 mb-1 cursor-pointer transition"
                        >
                          <Hash className="w-4 h-4 text-[#185ABD]" />
                          <span>Page Number Settings...</span>
                        </button>

                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-0.5 block uppercase tracking-wider">
                          Quick Placements:
                        </span>
                        <button
                          onClick={() => {
                            setPageNumberFormat('page_x_of_y');
                            setPageNumberPosition('right');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'right'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Right (Page X of Y)</span>
                          {metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'right' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setPageNumberFormat('page_x');
                            setPageNumberPosition('center');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'page_x' && metadata.pageNumberPosition === 'center'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Center (Page X)</span>
                          {metadata.pageNumberFormat === 'page_x' && metadata.pageNumberPosition === 'center' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setPageNumberFormat('number_only');
                            setPageNumberPosition('right');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'number_only' && metadata.pageNumberPosition === 'right'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Right (Number Only)</span>
                          {metadata.pageNumberFormat === 'number_only' && metadata.pageNumberPosition === 'right' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>

                        <div className="border-t border-slate-100 mt-1 pt-1">
                          <button
                            onClick={() => {
                              setPageNumberFormat('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded text-xs transition cursor-pointer"
                          >
                            Remove Page Numbers
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Header & Footer
                </span>
              </div>

              {/* GROUP 6: TEXT */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-1 shrink-0 relative">
                <div className="flex items-center gap-0.5 h-[68px]">
                  {/* Text Box Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('textBox');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[40px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTextBoxMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Text Box"
                    >
                      <TextBoxIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Text<br />Box</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 mt-2" />
                      </span>
                    </button>

                    {showTextBoxMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1 uppercase tracking-wider">
                          Built-in Text Boxes:
                        </span>
                        <div className="space-y-1">
                          <button
                            onClick={() => {
                              onInsertTextBox?.('simple');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Simple Text Box</span>
                            <span className="text-[10px] text-slate-500">Standard clean container</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('sidebar');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Sidebar Accent Callout</span>
                            <span className="text-[10px] text-slate-500">Blue vertical border line</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('quote');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Quotation Box</span>
                            <span className="text-[10px] text-slate-500">Executive quote container</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('warning');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-amber-50 hover:text-amber-800 rounded border border-amber-200 transition"
                          >
                            <span className="font-semibold block text-xs">Notice & Caution Box</span>
                            <span className="text-[10px] text-amber-700">Amber highlighted callout</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2-row stack: WordArt & Code Block */}
                  <div className="flex flex-col justify-between h-[58px] py-0.5">
                    {/* WordArt Button & Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('wordArt');
                        }}
                        className={`flex items-center gap-1 px-1.5 py-1 rounded hover:bg-slate-200/80 text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer ${
                          showWordArtMenu ? 'bg-slate-100 ring-1 ring-blue-300' : ''
                        }`}
                        title="Insert WordArt (Stylized Typography)"
                      >
                        <WordArtIcon />
                        <span className="font-medium whitespace-nowrap">WordArt</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showWordArtMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-2xl p-2.5 z-50 w-72 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                            WordArt Gallery (Select Style):
                          </span>
                          <div className="grid grid-cols-4 gap-2">
                            {[
                              { id: 'blue_gradient', label: 'Blue Horizon', sample: 'A', bg: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold' },
                              { id: 'gold_3d', label: '3D Gold', sample: 'A', bg: 'bg-gradient-to-br from-amber-500 to-yellow-600 text-white font-black' },
                              { id: 'neon_cyan', label: 'Neon Cyan', sample: 'A', bg: 'bg-slate-950 text-cyan-400 font-bold' },
                              { id: 'crimson', label: 'Crimson', sample: 'A', bg: 'bg-gradient-to-br from-rose-600 to-red-500 text-white font-bold' },
                              { id: 'emerald', label: 'Emerald', sample: 'A', bg: 'bg-gradient-to-br from-emerald-600 to-teal-500 text-white font-bold' },
                              { id: 'stencil', label: 'Stencil Outline', sample: 'A', bg: 'bg-white border-2 border-[#185ABD] text-[#185ABD] font-black' },
                              { id: 'classic_serif', label: 'Classic Serif', sample: 'A', bg: 'bg-slate-100 text-slate-800 font-serif font-bold italic' },
                              { id: 'purple_glow', label: 'Purple Pop', sample: 'A', bg: 'bg-gradient-to-br from-purple-600 to-pink-500 text-white font-bold' },
                            ].map((st) => (
                              <button
                                key={st.id}
                                onMouseEnter={() => onPreviewWordArt?.(st.id)}
                                onMouseLeave={() => onRevertPreview?.()}
                                onClick={() => {
                                  onInsertWordArt?.(st.id);
                                  closeAllMenus();
                                }}
                                className={`h-11 rounded-md border border-slate-200 hover:scale-110 hover:shadow-lg transition flex items-center justify-center text-lg cursor-pointer ${st.bg}`}
                                title={st.label}
                              >
                                {st.sample}
                              </button>
                            ))}
                          </div>
                          <div className="mt-2 pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 text-center">
                            Hover to live preview • Click to apply to selected text or insert
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Code Block Button */}
                    <button
                      onClick={() => {
                        if (onInsertCodeBlock) {
                          onInsertCodeBlock();
                        } else {
                          onExecuteCommand('insertCodeBlock');
                        }
                        closeAllMenus();
                      }}
                      className="flex items-center gap-1 px-1.5 py-1 hover:bg-slate-200/80 rounded text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Insert Monospace Code Block"
                    >
                      <Code className="w-3.5 h-3.5 text-indigo-600" />
                      <span className="font-medium whitespace-nowrap">Code Block</span>
                    </button>
                  </div>

                  {/* Drop Cap Button & Dropdown (MS Word Parity + OpenXML w:framePr) */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('dropCap');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[42px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showDropCapMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Drop Cap: Create a large capital letter at the beginning of a paragraph"
                    >
                      <DropCapIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Drop<br />Cap</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 mt-2" />
                      </span>
                    </button>

                    {showDropCapMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 right-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider px-1">
                          Drop Cap Style
                        </span>
                        <div className="space-y-1">
                          <button
                            onClick={() => applyDropCap('none')}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2.5 cursor-pointer"
                          >
                            <div className="w-8 h-7 border border-slate-300 rounded bg-slate-50 flex flex-col justify-center gap-0.5 px-1">
                              <div className="h-0.5 bg-slate-500 w-full" />
                              <div className="h-0.5 bg-slate-500 w-full" />
                              <div className="h-0.5 bg-slate-500 w-3/4" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">None</span>
                              <span className="text-[10px] text-slate-400">Remove drop cap</span>
                            </div>
                          </button>
                          <button
                            onClick={() => applyDropCap('drop')}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded flex items-center gap-2.5 cursor-pointer"
                          >
                            <div className="w-8 h-7 border border-slate-300 rounded bg-white flex items-center px-1 gap-0.5">
                              <span className="text-sm font-bold text-[#185ABD] leading-none">A</span>
                              <div className="flex-1 flex flex-col gap-0.5">
                                <div className="h-0.5 bg-slate-500 w-full" />
                                <div className="h-0.5 bg-slate-500 w-full" />
                              </div>
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Dropped</span>
                              <span className="text-[10px] text-slate-400">Wrapped inside paragraph</span>
                            </div>
                          </button>
                          <button
                            onClick={() => applyDropCap('margin')}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded flex items-center gap-2.5 cursor-pointer"
                          >
                            <div className="w-8 h-7 border border-slate-300 rounded bg-white flex items-center px-0.5 gap-1">
                              <span className="text-xs font-bold text-[#185ABD] leading-none">A</span>
                              <div className="flex-1 flex flex-col gap-0.5 border-l border-dashed border-slate-300 pl-0.5">
                                <div className="h-0.5 bg-slate-500 w-full" />
                                <div className="h-0.5 bg-slate-500 w-full" />
                                <div className="h-0.5 bg-slate-500 w-full" />
                              </div>
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">In Margin</span>
                              <span className="text-[10px] text-slate-400">Positioned in left margin</span>
                            </div>
                          </button>
                        </div>
                        <div className="mt-1.5 pt-1.5 border-t border-slate-200">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              useDocumentStore.getState().setDropCapDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 text-[#185ABD] font-semibold rounded flex items-center gap-2 cursor-pointer"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>Drop Cap Options...</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Date & Time Button */}
                  <button
                    onClick={() => {
                      closeAllMenus();
                      useDocumentStore.getState().setDateTimeDialogOpen(true);
                    }}
                    className="flex flex-col items-center justify-center min-w-[44px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Insert Date & Time (Static text or OpenXML DATE field)"
                  >
                    <DateTimeIcon />
                    <span className="text-[10px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Date &amp;<br />Time
                    </span>
                  </button>

                  {/* Text from File / Object Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('textFromFile');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[48px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTextFromFileMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Text from File / Object: Insert contents from another document or text file"
                    >
                      <TextFromFileIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Text from<br />File</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 mt-2" />
                      </span>
                    </button>

                    {showTextFromFileMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 right-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-1.5 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            setObjectFileMode('text');
                            closeAllMenus();
                            textFileInputRef.current?.click();
                          }}
                          className="w-full text-left px-2.5 py-2 hover:bg-blue-50 hover:text-[#185ABD] rounded flex items-center gap-2 cursor-pointer"
                        >
                          <FileText className="w-4 h-4 text-[#185ABD]" />
                          <div>
                            <span className="block font-semibold">Text from File...</span>
                            <span className="text-[10px] text-slate-400">Insert .docx, .txt, .md, or .html</span>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            setObjectFileMode('object');
                            closeAllMenus();
                            textFileInputRef.current?.click();
                          }}
                          className="w-full text-left px-2.5 py-2 hover:bg-slate-100 rounded flex items-center gap-2 border-t border-slate-100 mt-1 cursor-pointer"
                        >
                          <FilePlus2 className="w-4 h-4 text-slate-600" />
                          <div>
                            <span className="block font-medium">Embedded Object...</span>
                            <span className="text-[10px] text-slate-400">Insert inside framed callout</span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Signature Line Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('signature');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[44px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showSignatureMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Signature Line or Sign Document"
                    >
                      <SignatureIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Signature</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showSignatureMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 right-0 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-2xl p-1.5 z-50 w-60 text-slate-800 dark:text-slate-200 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            closeAllMenus();
                            useDocumentStore.getState().setSignatureLineDialogOpen(true, 'setup', null);
                          }}
                          className="w-full text-left px-2.5 py-2 hover:bg-blue-50 dark:hover:bg-slate-700/60 hover:text-[#185ABD] dark:hover:text-blue-400 rounded flex items-center gap-2 cursor-pointer"
                        >
                          <FileSignature className="w-4 h-4 text-[#185ABD] shrink-0" />
                          <div>
                            <span className="block font-semibold">Add Signature Line...</span>
                            <span className="text-[10px] text-slate-400">Configure signer, title &amp; OpenXML field</span>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            const activeId = useDocumentStore.getState().activeIllustrationId;
                            const activeIll = activeId
                              ? TauriDocxService.getEngine().getIllustration(activeId)
                              : undefined;
                            const targetSigId =
                              activeIll?.data?.kind === 'signature_line' ? activeIll.id : null;
                            useDocumentStore.getState().setSignatureLineDialogOpen(true, 'sign', targetSigId);
                          }}
                          className="w-full text-left px-2.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded flex items-center gap-2 cursor-pointer"
                        >
                          <PenTool className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div>
                            <span className="block font-medium">Sign Document...</span>
                            <span className="text-[10px] text-slate-400">Draw handwritten ink or type signature</span>
                          </div>
                        </button>
                        <div className="border-t border-slate-100 dark:border-slate-700 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              onInsertSignatureLine?.({
                                kind: 'signature_line',
                                suggestedSigner: 'Authorized Signatory',
                                suggestedSignerTitle: 'Signature & Date',
                                showSignDate: true,
                                allowComments: true,
                                isSigned: false,
                              });
                            }}
                            className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded text-xs font-medium cursor-pointer"
                          >
                            Insert Quick Signature Block
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Text
                </span>
              </div>

              {/* GROUP 7: SYMBOLS (Equation + Symbol & Emoji) */}
              <div className="flex flex-col items-center justify-between h-full px-1 shrink-0 relative">
                <div className="flex items-center gap-0.5 h-[68px]">
                  {/* Equation Button */}
                  <button
                    onClick={() => onOpenEquationModal()}
                    className="flex flex-col items-center justify-center min-w-[44px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Insert Mathematical Equation"
                  >
                    <EquationIcon />
                    <span className="text-[10px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Equation
                    </span>
                  </button>

                  {/* 2-row stack: Symbol & Emoji */}
                  <div className="flex flex-col justify-between h-[58px] py-0.5">
                    {/* Symbol Button & Quick Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('symbol');
                        }}
                        className={`flex items-center gap-1 px-1.5 py-1 rounded hover:bg-slate-200/80 text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer ${
                          showSymbolMenu ? 'bg-slate-100 ring-1 ring-blue-300' : ''
                        }`}
                        title="Insert Special Characters and Symbols"
                      >
                        <SymbolOmegaIcon />
                        <span className="font-medium whitespace-nowrap">Symbol</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showSymbolMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-full right-0 mt-1 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-60 animate-in fade-in duration-100 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1.5 uppercase">
                            Quick Symbols:
                          </span>
                          <div className="grid grid-cols-6 gap-1 mb-2">
                            {INSERT_QUICK_SYMBOLS.map((sym) => (
                              <button
                                key={sym}
                                onClick={() => {
                                  onExecuteCommand('insertText', sym);
                                  closeAllMenus();
                                }}
                                className="w-8 h-8 rounded border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50 font-serif text-base flex items-center justify-center transition cursor-pointer"
                                title={`Insert ${sym}`}
                              >
                                {sym}
                              </button>
                            ))}
                          </div>
                          <div className="pt-1.5 border-t border-slate-100">
                            <button
                              onClick={() => {
                                closeAllMenus();
                                onOpenSymbolModal();
                              }}
                              className="w-full text-center py-1 font-semibold text-[#185ABD] hover:bg-blue-50 rounded transition cursor-pointer"
                            >
                              More Symbols Character Map...
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Emoji Button & Popover */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('emoji');
                        }}
                        className={`flex items-center gap-1 px-1.5 py-1 rounded hover:bg-slate-200/80 text-[10.5px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer ${
                          showEmojiPicker ? 'bg-slate-100 ring-1 ring-blue-300' : ''
                        }`}
                        title="Insert Emojis"
                      >
                        <EmojiFaceIcon />
                        <span className="font-medium whitespace-nowrap">Emoji</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {/* Rich Categorized Emoji Popover */}
                      <EmojiPopover
                        isOpen={showEmojiPicker}
                        onClose={() => closeAllMenus()}
                        onInsertEmoji={(emojiChar) => {
                          onExecuteCommand('insertText', emojiChar);
                        }}
                      />
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Symbols
                </span>
              </div>

              {/* GROUP LAST (Plugin): MERMAID DIAGRAMS */}
              {isMermaidPluginActive && (
                <div
                  data-testid="insert-mermaid-group"
                  className="flex flex-col items-center justify-between h-full border-l border-[#E1DFDD] pl-1.5 ml-0.5 pr-1 shrink-0"
                >
                  <div className="flex items-center h-[58px]">
                    <button
                      type="button"
                      data-testid="insert-mermaid-btn"
                      onClick={() => useMermaidDiagramsStore.getState().openNewDiagram()}
                      className="flex flex-col items-center justify-center min-w-[48px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                      title="Open Mermaid Diagrams Studio Dialog"
                    >
                      <MinimalistThemeIcon
                        iconId="insert_mermaid"
                        fallback={<Workflow className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />}
                      />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                        Mermaid
                      </span>
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                    Diagrams
                  </span>
                </div>
              )}
            </div>
  );
});
InsertTab.displayName = 'InsertTab';
