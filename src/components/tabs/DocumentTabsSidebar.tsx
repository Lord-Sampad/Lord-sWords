import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Plus,
  FolderOpen,
  FileText,
  Columns,
  PanelRightOpen,
  Edit2,
  Check,
  Sparkles,
  Compass,
  Braces,
  Workflow,
  Crosshair,
} from 'lucide-react';
import { useDocumentStore, DocumentTab, withDocumentImportLoading } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import { useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { useMermaidDiagramsStore } from '../../store/mermaidDiagramsStore';
import { useFocusModeStore } from '../../store/focusModeStore';
import { useHoverTooltip } from '../shared/SidebarTooltip';
import {
  DesktopContextMenu,
  useDesktopContextMenu,
} from '../shared/DesktopContextMenu';
import { buildDocumentTabMenuItems } from './DocumentTabBar';
import { DocxFileIcon } from '../icons/DocxFileIcon';

export const DocumentTabsSidebar: React.FC = () => {
  const isRightSidebarOpen = useDocumentStore((state) => state.isRightSidebarOpen);
  const toggleRightSidebar = useDocumentStore((state) => state.toggleRightSidebar);
  const isCopilotOpen = useDocumentStore((state) => state.isCopilotOpen);
  const setCopilotOpen = useDocumentStore((state) => state.setCopilotOpen);
  const isNavigationPaneVisible = useDocumentStore((state) => state.isNavigationPaneVisible);
  const toggleNavigationPane = useDocumentStore((state) => state.toggleNavigationPane);

  const documentTabs = useDocumentStore((state) => state.documentTabs || []);
  const activeTabId = useDocumentStore((state) => state.activeTabId);
  const switchDocumentTab = useDocumentStore((state) => state.switchDocumentTab);
  const requestCloseTab = useDocumentStore((state) => state.requestCloseTab);
  const closeDocumentTab = useDocumentStore((state) => state.closeDocumentTab);
  const tabToCloseConfirm = useDocumentStore((state) => state.tabToCloseConfirm);
  const setTabToCloseConfirm = useDocumentStore((state) => state.setTabToCloseConfirm);
  const openNewDocumentTab = useDocumentStore((state) => state.openNewDocumentTab);
  const renameDocumentTab = useDocumentStore((state) => state.renameDocumentTab);
  const isSplitWindowActive = useDocumentStore((state) => state.isSplitWindowActive);

  const isCurlyPluginActive = usePluginStore((state) => state.isPluginActive('curly-templates'));
  const isCurlyTaskPaneOpen = useCurlyTemplatesStore((state) => state.isTaskPaneOpen);
  const setCurlyTaskPaneOpen = useCurlyTemplatesStore((state) => state.setTaskPaneOpen);
  const curlyTagCount = useCurlyTemplatesStore(
    (state) => new Set([...state.detectedTags, ...state.tagDefs.map((d) => d.name)]).size
  );
  const isMermaidPluginActive = usePluginStore((state) => state.isPluginActive('mermaid-diagrams'));
  const isMermaidPaneOpen = useMermaidDiagramsStore((s) => s.isPaneOpen);
  const setMermaidPaneOpen = useMermaidDiagramsStore((s) => s.setPaneOpen);
  const isFocusPluginActive = usePluginStore((state) => state.isPluginActive('focus-typewriter'));
  const isFocusActive = useFocusModeStore((s) => s.isFocusActive);
  const toggleFocusActive = useFocusModeStore((s) => s.toggleFocusActive);
  const wordCount = useDocumentStore((s) => s.metadata.wordCount);

  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const renameInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { getTooltipProps, clearTooltip, renderTooltip } = useHoverTooltip();
  const { menuState: sidebarTabMenu, openMenu: openSidebarTabMenu, closeMenu: closeSidebarTabMenu } =
    useDesktopContextMenu<DocumentTab>();

  useEffect(() => {
    clearTooltip();
  }, [isRightSidebarOpen, isCopilotOpen, clearTooltip]);

  const handleFileOpen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (file.size === 0) {
        throw new Error('The selected file is empty (0 bytes).');
      }
      await withDocumentImportLoading(file.name, async () => {
        const { importDocumentFile, buildDocumentMetadataFromImport } = await import('../../lib/importEngine');
        const result = await importDocumentFile(file);
        if (!result || !result.htmlContent || !result.htmlContent.trim()) {
          throw new Error('The document content could not be read or is empty.');
        }
        useDocumentStore.getState().loadDocument(
          result.title,
          result.htmlContent,
          buildDocumentMetadataFromImport(result.metadata)
        );
        if (result.metadata?.isProtected) {
          useDocumentStore.getState().setDocumentProtected(true);
        }
      });
    } catch (err: any) {
      console.error('Failed to open document file:', err);
      useDocumentStore.getState().showMessageBox({
        title: 'Cannot Open File',
        message: `The file "${file.name}" could not be opened: ${err?.message || 'Unsupported format'}`,
        type: 'error',
      });
    } finally {
      e.target.value = '';
    }
  };

  useEffect(() => {
    if (editingTabId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [editingTabId]);

  const startRename = (tab: DocumentTab, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTabId(tab.id);
    setEditingTitle(tab.title || '');
  };

  const commitRename = (tabId: string) => {
    if (editingTitle.trim()) {
      renameDocumentTab(tabId, editingTitle.trim());
    }
    setEditingTabId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, tabId: string) => {
    if (e.key === 'Enter') {
      commitRename(tabId);
    } else if (e.key === 'Escape') {
      setEditingTabId(null);
    }
  };

  const renderCloseConfirmModal = () => {
    if (!tabToCloseConfirm) return null;
    return (
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#252526] border border-slate-300 dark:border-[#3E3E42] shadow-2xl rounded-lg max-w-sm w-full p-4 animate-in fade-in zoom-in-95 text-slate-800 dark:text-slate-100">
          <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#185ABD]" />
            <span>Signet Word</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mb-4">
            Want to save your changes to "{tabToCloseConfirm.title || 'Untitled document'}"?
          </p>
          <div className="flex items-center justify-end gap-2 text-xs">
            <button
              onClick={async () => {
                if (tabToCloseConfirm.id === activeTabId) {
                  await useDocumentStore.getState().saveDocument();
                } else {
                  useDocumentStore.getState().saveDocumentLocally(false);
                }
                closeDocumentTab(tabToCloseConfirm.id);
                setTabToCloseConfirm(null);
              }}
              className="px-3 py-1.5 rounded bg-[#185ABD] hover:bg-[#154c9e] text-white font-medium transition cursor-pointer"
              {...getTooltipProps('Save changes and close tab', { placement: 'top' })}
            >
              Save
            </button>
            <button
              onClick={() => {
                closeDocumentTab(tabToCloseConfirm.id);
                setTabToCloseConfirm(null);
              }}
              className="px-3 py-1.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 font-medium transition cursor-pointer"
              {...getTooltipProps('Discard unsaved changes and close tab', { placement: 'top' })}
            >
              Don't Save
            </button>
            <button
              onClick={() => setTabToCloseConfirm(null)}
              className="px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium transition cursor-pointer"
              {...getTooltipProps('Keep document tab open', { placement: 'top' })}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Hide entire document sidebar when Copilot tab is open
  if (isCopilotOpen) {
    return null;
  }

  return (
    <>
      <aside
        className={`bg-surface-primary border-l border-surface-border flex flex-col select-none text-xs z-20 shrink-0 shadow-lg overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] relative ${
          isRightSidebarOpen ? 'w-72 max-w-[300px]' : 'w-9'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".docx,.dotx,.docm,.dotm,.odt,.rtf,.txt,.html,.htm,.md"
          onChange={handleFileOpen}
        />

        {/* Collapsed Narrow Dock Strip (Smooth crossfade) */}
        <div
          className={`absolute top-0 bottom-0 left-0 w-9 bg-[#f9fafb] dark:bg-[#18181b] flex flex-col items-center py-2 z-10 transition-all duration-200 ${
            isRightSidebarOpen
              ? 'opacity-0 pointer-events-none -translate-x-3'
              : 'opacity-100 pointer-events-auto translate-x-0 delay-75'
          }`}
        >
          {/* Navigation Pane Toggle Icon Button */}
          <button
            onClick={toggleNavigationPane}
            className={`p-1.5 rounded-md transition-dock-item cursor-pointer mb-1 ${
              isNavigationPaneVisible
                ? 'bg-[#185ABD] text-white shadow-xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#185ABD] dark:hover:text-blue-400'
            }`}
            {...getTooltipProps(isNavigationPaneVisible ? 'Close Navigation Pane' : 'Open Navigation Pane', { placement: 'left' })}
          >
            <Compass className="w-4 h-4" />
          </button>

          {/* Copilot Assistant Icon Button */}
          <button
            onClick={() => setCopilotOpen(!isCopilotOpen)}
            className={`p-1.5 rounded-md transition-dock-item cursor-pointer mb-1.5 ${
              isCopilotOpen
                ? 'bg-[#185ABD] text-white shadow-xs'
                : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-[#185ABD] dark:text-blue-400'
            }`}
            {...getTooltipProps('Copilot Assistant', { placement: 'left' })}
          >
            <Sparkles className={`w-4 h-4 ${isCopilotOpen ? 'text-amber-300 animate-pulse' : 'text-[#185ABD] dark:text-blue-400'}`} />
          </button>

          {isCurlyPluginActive && (
            <button
              type="button"
              data-testid="sidebar-curly-btn"
              onClick={() => setCurlyTaskPaneOpen(!isCurlyTaskPaneOpen)}
              className={`relative p-1.5 rounded-md transition-dock-item cursor-pointer mb-1.5 ${
                isCurlyTaskPaneOpen
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'hover:bg-violet-500/10 text-violet-600 dark:text-violet-400'
              }`}
              {...getTooltipProps(
                isCurlyTaskPaneOpen
                  ? 'Close Curly Fill Pane'
                  : curlyTagCount > 0
                  ? `Open Curly Fill Pane (${curlyTagCount} tags)`
                  : 'Open Curly Fill Pane',
                { placement: 'left' }
              )}
            >
              <Braces className="w-4 h-4" />
              {curlyTagCount > 0 && !isCurlyTaskPaneOpen && (
                <span className="absolute -top-1 -right-1 px-1 min-w-3.5 h-3.5 rounded-full bg-violet-600 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                  {curlyTagCount}
                </span>
              )}
            </button>
          )}

          {isMermaidPluginActive && (
            <button
              type="button"
              data-testid="sidebar-mermaid-btn"
              onClick={() => setMermaidPaneOpen(!isMermaidPaneOpen)}
              className={`relative p-1.5 rounded-md transition-dock-item cursor-pointer mb-1.5 ${
                isMermaidPaneOpen
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'hover:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
              }`}
              {...getTooltipProps(
                isMermaidPaneOpen ? 'Close Mermaid Diagrams Pane' : 'Open Mermaid Diagrams Pane',
                { placement: 'left' }
              )}
            >
              <Workflow className="w-4 h-4" />
            </button>
          )}

          {isFocusPluginActive && (
            <button
              type="button"
              data-testid="sidebar-focus-btn"
              onClick={() => toggleFocusActive(wordCount)}
              className={`relative p-1.5 rounded-md transition-dock-item cursor-pointer mb-1.5 ${
                isFocusActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
              }`}
              {...getTooltipProps(
                isFocusActive ? 'Exit Focus & Typewriter Mode' : 'Enter Focus & Typewriter Mode',
                { placement: 'left' }
              )}
            >
              <Crosshair className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={toggleRightSidebar}
            className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-dock-item cursor-pointer mb-2"
            {...getTooltipProps('Expand Documents Sidebar', { placement: 'left' })}
          >
            <PanelRightOpen className="w-4 h-4 text-[#185ABD] dark:text-blue-400" />
          </button>

          <button
            onClick={toggleRightSidebar}
            className="relative p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#185ABD] dark:hover:text-blue-400 transition-dock-item cursor-pointer my-1"
            {...getTooltipProps(`Open Documents (${documentTabs.length})`, { placement: 'left' })}
          >
            <DocxFileIcon className="w-4 h-4 shrink-0" />
            {documentTabs.length > 0 && (
              <span className="absolute -top-1 -right-1 px-1 min-w-3.5 h-3.5 rounded-full bg-[#185ABD] text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                {documentTabs.length}
              </span>
            )}
          </button>

          <div className="w-4 h-[1px] bg-slate-200 dark:bg-slate-800 my-2" />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#185ABD] dark:hover:text-blue-400 transition-dock-item cursor-pointer mb-1"
            {...getTooltipProps('Open Document File (.docx, .odt, .rtf, .txt, .html, .md)', { placement: 'left' })}
          >
            <FolderOpen className="w-4 h-4" />
          </button>

          <button
            onClick={() => openNewDocumentTab()}
            className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#185ABD] dark:hover:text-blue-400 transition-dock-item cursor-pointer"
            {...getTooltipProps('New Document Tab', { placement: 'left', shortcut: 'Ctrl+T' })}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Expanded Drawer Container (Smooth slide & fade) */}
        <div
          className={`w-72 max-w-[300px] h-full flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isRightSidebarOpen
              ? 'opacity-100 translate-x-0 pointer-events-auto'
              : 'opacity-0 translate-x-6 pointer-events-none'
          }`}
        >
          {/* Sidebar Header: Title + Badge on left, Action Buttons firmly anchored on right */}
          <div className="h-10 px-3 border-b border-surface-border flex items-center justify-between bg-surface-secondary/40 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <DocxFileIcon className="w-4 h-4 shrink-0" active />
              <span className="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate">
                Open Documents
              </span>
              <span className="px-1.5 py-0.2 bg-[#185ABD]/10 dark:bg-blue-400/20 text-[#185ABD] dark:text-blue-300 rounded-full text-[10px] font-bold shrink-0">
                {documentTabs.length}
              </span>
            </div>

            {/* Header Action Buttons: Navigation Pane, Copilot, Curly, Open, New, and Close Sidebar */}
            <div className="flex items-center gap-1 shrink-0 ml-2">
              <button
                onClick={toggleNavigationPane}
                className={`p-1.5 rounded transition cursor-pointer ${
                  isNavigationPaneVisible
                    ? 'bg-[#185ABD] text-white shadow-xs'
                    : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#185ABD] dark:hover:text-blue-400'
                }`}
                {...getTooltipProps(isNavigationPaneVisible ? 'Close Navigation Pane' : 'Open Navigation Pane', { placement: 'bottom' })}
              >
                <Compass className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCopilotOpen(!isCopilotOpen)}
                className={`p-1.5 rounded transition cursor-pointer ${
                  isCopilotOpen
                    ? 'bg-[#185ABD] text-white shadow-xs'
                    : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-[#185ABD] dark:text-blue-400'
                }`}
                {...getTooltipProps('Copilot Assistant', { placement: 'bottom' })}
              >
                <Sparkles className={`w-3.5 h-3.5 ${isCopilotOpen ? 'text-amber-300 animate-pulse' : 'text-[#185ABD] dark:text-blue-400'}`} />
              </button>
              {isCurlyPluginActive && (
                <button
                  type="button"
                  data-testid="sidebar-curly-expanded-btn"
                  onClick={() => setCurlyTaskPaneOpen(!isCurlyTaskPaneOpen)}
                  className={`p-1.5 rounded transition cursor-pointer ${
                    isCurlyTaskPaneOpen
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'hover:bg-violet-500/10 text-violet-600 dark:text-violet-400'
                  }`}
                  {...getTooltipProps(isCurlyTaskPaneOpen ? 'Close Curly Fill Pane' : 'Open Curly Fill Pane', { placement: 'bottom' })}
                >
                  <Braces className="w-3.5 h-3.5" />
                </button>
              )}
              {isMermaidPluginActive && (
                <button
                  type="button"
                  data-testid="sidebar-mermaid-expanded-btn"
                  onClick={() => setMermaidPaneOpen(!isMermaidPaneOpen)}
                  className={`p-1.5 rounded transition cursor-pointer ${
                    isMermaidPaneOpen
                      ? 'bg-cyan-600 text-white shadow-xs'
                      : 'hover:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                  }`}
                  {...getTooltipProps(isMermaidPaneOpen ? 'Close Mermaid Diagrams Pane' : 'Open Mermaid Diagrams Pane', { placement: 'bottom' })}
                >
                  <Workflow className="w-3.5 h-3.5" />
                </button>
              )}
              {isFocusPluginActive && (
                <button
                  type="button"
                  data-testid="sidebar-focus-expanded-btn"
                  onClick={() => toggleFocusActive(wordCount)}
                  className={`p-1.5 rounded transition cursor-pointer ${
                    isFocusActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                  }`}
                  {...getTooltipProps(isFocusActive ? 'Exit Focus & Typewriter Mode' : 'Enter Focus & Typewriter Mode', { placement: 'bottom' })}
                >
                  <Crosshair className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#185ABD] dark:hover:text-blue-400 transition cursor-pointer"
                {...getTooltipProps('Open Document File (.docx, .odt, .rtf, .txt, .html, .md)', { placement: 'bottom' })}
              >
                <FolderOpen className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => openNewDocumentTab()}
                className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#185ABD] dark:hover:text-blue-400 transition cursor-pointer"
                {...getTooltipProps('New Document Tab', { placement: 'bottom', shortcut: 'Ctrl+T' })}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={toggleRightSidebar}
                className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition cursor-pointer"
                {...getTooltipProps('Collapse Documents Sidebar', { placement: 'bottom' })}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Sub-header / Split view indicator if active */}
          {isSplitWindowActive && (
            <div className="px-3 py-1 bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-900/40 flex items-center justify-between text-[11px] text-[#185ABD] dark:text-blue-300 shrink-0">
              <span className="flex items-center gap-1.5 font-medium">
                <Columns className="w-3 h-3" />
                <span>Split Window Active</span>
              </span>
            </div>
          )}

          {/* Tab Content List */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2 custom-scrollbar">
            {documentTabs.map((tab, idx) => {
              const isActive = tab.id === activeTabId;
              const isEditing = editingTabId === tab.id;
              const wordCount = tab.metadata?.wordCount || 0;

              return (
                <div
                  key={tab.id}
                  onClick={() => {
                    if (!isActive) switchDocumentTab(tab.id);
                  }}
                  onDoubleClick={(e) => startRename(tab, e)}
                  onContextMenu={(e) => openSidebarTabMenu(e, tab)}
                  className={`group relative flex flex-col gap-1 p-2.5 rounded-lg border transition-all duration-200 cursor-pointer overflow-hidden ${
                    isActive
                      ? 'bg-white dark:bg-[#1E1E1E] border-[#185ABD] dark:border-blue-500 shadow-md ring-1 ring-[#185ABD]/20'
                      : 'bg-surface-secondary/50 hover:bg-surface-secondary border-surface-border hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {/* Left Active Accent Pill */}
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 bg-[#185ABD] dark:bg-blue-400 rounded-r" />
                  )}

                  {/* Top Row: Icon + Title + Status Dot + Actions */}
                  <div className="flex items-center gap-2 pl-0.5 min-w-0">
                    <DocxFileIcon className="w-4 h-4 shrink-0" active={isActive} muted={!isActive} />

                    {isEditing ? (
                      <div className="flex items-center gap-1 flex-1 min-w-0">
                        <input
                          ref={renameInputRef}
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onBlur={() => commitRename(tab.id)}
                          onKeyDown={(e) => handleKeyDown(e, tab.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-[#185ABD] rounded px-1.5 py-0.5 outline-none font-medium"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            commitRename(tab.id);
                          }}
                          className="p-1 text-emerald-600 hover:text-emerald-700 shrink-0 cursor-pointer"
                          {...getTooltipProps('Save title', { placement: 'top' })}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <span
                          className={`truncate text-xs font-medium min-w-0 ${
                            isActive ? 'text-[#185ABD] dark:text-blue-400 font-semibold' : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {tab.title || `Document ${idx + 1}`}
                        </span>

                        {/* Unsaved Changes Dot */}
                        {tab.hasUnsavedChanges && (
                          <span
                            className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                            title="Unsaved changes (Save dialog will prompt if closed)"
                          />
                        )}
                      </div>
                    )}

                    {/* Action Buttons: Rename & Close Tab - firmly anchored on the right */}
                    {!isEditing && (
                      <div className="flex items-center gap-0.5 shrink-0 ml-auto pl-1">
                        <button
                          onClick={(e) => startRename(tab, e)}
                          className="opacity-0 group-hover:opacity-70 hover:opacity-100 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition rounded cursor-pointer"
                          {...getTooltipProps('Rename Document', { placement: 'top' })}
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            requestCloseTab(tab.id);
                          }}
                          className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950/60 text-slate-400 hover:text-red-600 transition cursor-pointer"
                          {...getTooltipProps('Close Document', { placement: 'top' })}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Bottom Row: Metadata info */}
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pl-6 pr-1">
                    <span>
                      {wordCount} {wordCount === 1 ? 'word' : 'words'}
                    </span>
                    <span className="text-[9px] font-mono">
                      {isActive ? 'Active Document' : 'Click to view'}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Quick Actions: New Document & Open Document */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => openNewDocumentTab()}
                className="py-2 px-2.5 border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#185ABD] dark:hover:border-blue-400 rounded-lg text-slate-600 dark:text-slate-300 hover:text-[#185ABD] dark:hover:text-blue-400 flex items-center justify-center gap-1.5 transition cursor-pointer text-xs font-medium bg-surface-secondary/20 hover:bg-surface-secondary/60"
                {...getTooltipProps('Create New Document Tab', { placement: 'top', shortcut: 'Ctrl+T' })}
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">New Doc</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="py-2 px-2.5 border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#185ABD] dark:hover:border-blue-400 rounded-lg text-slate-600 dark:text-slate-300 hover:text-[#185ABD] dark:hover:text-blue-400 flex items-center justify-center gap-1.5 transition cursor-pointer text-xs font-medium bg-surface-secondary/20 hover:bg-surface-secondary/60"
                {...getTooltipProps('Open Existing Document (.docx, .odt, .rtf, .txt, .html, .md)', { placement: 'top' })}
              >
                <FolderOpen className="w-3.5 h-3.5 shrink-0 text-[#185ABD] dark:text-blue-400" />
                <span className="truncate">Open Doc</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
      {renderCloseConfirmModal()}
      {renderTooltip()}
      <DesktopContextMenu
        isOpen={sidebarTabMenu.isOpen}
        x={sidebarTabMenu.x}
        y={sidebarTabMenu.y}
        onClose={closeSidebarTabMenu}
        testId="sidebar-tab-context-menu"
        ariaLabel="Document Tab Context Menu"
        items={
          sidebarTabMenu.payload
            ? buildDocumentTabMenuItems({
                tab: sidebarTabMenu.payload,
                totalTabs: documentTabs.length,
                isActive: sidebarTabMenu.payload.id === activeTabId,
                onSwitch: () => switchDocumentTab(sidebarTabMenu.payload!.id),
                onRename: () => {
                  setEditingTabId(sidebarTabMenu.payload!.id);
                  setEditingTitle(sidebarTabMenu.payload!.title || '');
                },
                onDuplicate: () => {
                  const targetTab = sidebarTabMenu.payload!;
                  openNewDocumentTab({
                    title: `${targetTab.title || 'Document'} (Copy)`,
                    content:
                      targetTab.id === activeTabId
                        ? useDocumentStore.getState().content || targetTab.content
                        : targetTab.content,
                  });
                },
                onNewTab: () => openNewDocumentTab(),
                onCloseTab: () => requestCloseTab(sidebarTabMenu.payload!.id),
                onCloseOtherTabs: () => {
                  const keepId = sidebarTabMenu.payload!.id;
                  for (const t of documentTabs) {
                    if (t.id !== keepId) {
                      closeDocumentTab(t.id);
                    }
                  }
                },
              })
            : []
        }
      />
    </>
  );
};
