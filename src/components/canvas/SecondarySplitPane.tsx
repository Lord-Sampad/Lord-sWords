import React, { useRef, useState, useEffect } from 'react';
import {
  Plus,
  FolderOpen,
  Copy,
  X,
  ChevronDown,
  Check,
  Columns2,
} from 'lucide-react';
import { DocxFileIcon } from '../icons/DocxFileIcon';
import { DocumentTab, useDocumentStore, withDocumentImportLoading } from '../../store/documentStore';
import { DocumentCanvas } from './DocumentCanvas';

export interface SecondarySplitPaneProps {
  onSelectionChange?: (selectedText: string) => void;
}

export const SecondarySplitPane: React.FC<SecondarySplitPaneProps> = ({ onSelectionChange }) => {
  const {
    documentTabs = [],
    activeTabId,
    secondaryTabId,
    setSecondaryTabId,
    openNewDocumentTab,
    setSplitWindowActive,
    loadDocument,
  } = useDocumentStore();

  const [isChoiceDropdownOpen, setIsChoiceDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsChoiceDropdownOpen(false);
      }
    };
    if (isChoiceDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isChoiceDropdownOpen]);

  // Compute other tabs besides activeTabId
  const otherTabs = documentTabs.filter((t) => t.id !== activeTabId);

  // Determine which tab to show in this secondary pane
  const selectedTab =
    otherTabs.find((t) => t.id === secondaryTabId) ||
    (otherTabs.length > 0 ? otherTabs[0] : null);

  // Auto-sync secondaryTabId if it was unset or stale
  useEffect(() => {
    if (otherTabs.length > 0) {
      if (!secondaryTabId || !otherTabs.some((t) => t.id === secondaryTabId)) {
        setSecondaryTabId(otherTabs[0].id);
      }
    } else if (secondaryTabId !== null) {
      setSecondaryTabId(null);
    }
  }, [otherTabs, secondaryTabId, setSecondaryTabId]);

  const handleCreateNewTab = () => {
    const newId = openNewDocumentTab({ selectAsSecondary: true });
    setSecondaryTabId(newId);
  };

  const handleDuplicateCurrentTab = () => {
    const newId = openNewDocumentTab({ copyCurrent: true, selectAsSecondary: true });
    setSecondaryTabId(newId);
  };

  const handleOpenFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (file.size === 0) {
        throw new Error('The selected file is empty (0 bytes).');
      }
      await withDocumentImportLoading(file.name, async () => {
        const { importDocumentFile } = await import('../../lib/importEngine');
        const result = await importDocumentFile(file);
        if (!result || !result.htmlContent || !result.htmlContent.trim()) {
          throw new Error('The document content could not be read or is empty.');
        }
        const newId = openNewDocumentTab({
          title: result.title,
          content: result.htmlContent,
          selectAsSecondary: true,
        });
        setSecondaryTabId(newId);
      });
    } catch (err: any) {
      console.error('Failed to open document file into secondary pane:', err);
      useDocumentStore.getState().showMessageBox({
        title: 'Cannot Open File',
        message: `The file "${file.name}" could not be opened: ${err?.message || 'Unsupported format'}`,
        type: 'error',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex-1 overflow-hidden h-full flex flex-col bg-surface-primary text-surface-text relative">
      {/* Hidden file input for opening documents directly into secondary pane */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept=".docx,.doc,.txt,.html,.md"
        className="hidden"
      />

      {/* Case 1: Only 1 tab is present (no other tabs open) */}
      {otherTabs.length === 0 ? (
        <div className="flex-1 flex flex-col h-full overflow-y-auto">
          {/* Minimal top bar with Close Split button */}
          <div className="h-9 px-3 bg-surface-secondary border-b border-surface-border flex items-center justify-between text-xs select-none shrink-0">
            <div className="flex items-center gap-1.5 text-surface-text-muted">
              <Columns2 className="w-3.5 h-3.5 text-brand-primary" />
              <span className="font-semibold text-[11px] uppercase tracking-wider text-surface-text">
                Split Window (Pane 2)
              </span>
            </div>
            <button
              onClick={() => setSplitWindowActive(false)}
              className="p-1 rounded hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer"
              title="Close Split View"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Empty state card */}
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-4 shadow-2xs">
              <Columns2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-semibold text-surface-text mb-1.5">
              Split View: No Second Document Open
            </h3>
            <p className="text-xs text-surface-text-muted mb-6 leading-relaxed max-w-sm">
              Split and Side-by-Side view shows two tabs at once. Create a new document tab or open an existing file to view and work side by side.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full justify-center">
              <button
                onClick={handleCreateNewTab}
                className="w-full sm:w-auto px-4 py-2 bg-brand-primary hover:bg-brand-hover text-white rounded-md font-medium text-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer transition active:scale-98"
                title="Create a new blank document in this second tab"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New Tab</span>
              </button>

              <button
                onClick={handleOpenFileClick}
                className="w-full sm:w-auto px-4 py-2 border border-surface-border hover:bg-surface-hover text-surface-text rounded-md font-medium text-xs flex items-center justify-center gap-2 cursor-pointer transition"
                title="Open a .docx or text file from your computer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-brand-primary" />
                <span>Open Document</span>
              </button>
            </div>

            <button
              onClick={handleDuplicateCurrentTab}
              className="mt-4 text-[11px] text-surface-text-muted hover:text-brand-primary flex items-center gap-1.5 cursor-pointer transition"
              title="Duplicate current document into a new tab to view two sections side by side"
            >
              <Copy className="w-3 h-3" />
              <span>Or duplicate current document to compare sections</span>
            </button>
          </div>
        </div>
      ) : (
        /* Case 2 & 3: One or more second tabs are present */
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Pane 2 Header Bar */}
          <div className="h-9 px-2 bg-surface-secondary border-b border-surface-border flex items-center justify-between text-xs select-none shrink-0 gap-2">
            {/* Left: Tab Title / Choice Selector */}
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <DocxFileIcon className="w-3.5 h-3.5 shrink-0" active />

              {/* If only 1 other tab is present: show title with badge */}
              {otherTabs.length === 1 ? (
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-surface-text truncate text-xs">
                    {selectedTab?.title || 'Document 2'}
                  </span>
                  <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-medium px-1.5 py-0.5 rounded shrink-0">
                    Pane 2
                  </span>
                </div>
              ) : (
                /* If more than 2 tabs are present: show choice dropdown & pills */
                <div className="relative flex items-center gap-1 min-w-0" ref={dropdownRef}>
                  <button
                    onClick={() => setIsChoiceDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-surface-hover text-surface-text font-medium text-xs border border-surface-border cursor-pointer transition max-w-[200px]"
                    title="Choose which open document tab to display in this split pane"
                  >
                    <span className="truncate">{selectedTab?.title || 'Select Tab'}</span>
                    <ChevronDown className="w-3 h-3 text-surface-text-muted shrink-0" />
                  </button>

                  {/* Open Tab Choice Dropdown */}
                  {isChoiceDropdownOpen && (
                    <div className="absolute top-full left-0 mt-1 bg-surface-primary text-surface-text border border-surface-border rounded-md shadow-2xl py-1 w-64 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs">
                      <div className="px-3 py-1.5 text-[10px] text-surface-text-muted font-semibold uppercase tracking-wider border-b border-surface-border">
                        Display Tab in Pane 2 ({otherTabs.length} available)
                      </div>
                      <div className="max-h-60 overflow-y-auto py-1">
                        {documentTabs.map((tab, idx) => {
                          const isCurrentSplit = tab.id === selectedTab?.id;
                          const isPrimary = tab.id === activeTabId;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => {
                                setSecondaryTabId(tab.id);
                                setIsChoiceDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-1.5 flex items-center justify-between font-medium cursor-pointer transition ${
                                isCurrentSplit
                                  ? 'bg-brand-primary/10 text-brand-primary'
                                  : 'hover:bg-surface-hover text-surface-text'
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate pr-2">
                                <span className="text-surface-text-muted text-[10px] font-mono shrink-0">
                                  {idx + 1}
                                </span>
                                <span className="truncate">{tab.title || `Document ${idx + 1}`}</span>
                                {isPrimary && (
                                  <span className="text-[9px] bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-1 rounded shrink-0">
                                    Pane 1
                                  </span>
                                )}
                                {tab.hasUnsavedChanges && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                )}
                              </div>
                              {isCurrentSplit && (
                                <Check className="w-3.5 h-3.5 text-brand-primary shrink-0 ml-1" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Horizontal Tab Choice Pills */}
                  <div className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[260px] pl-1">
                    {otherTabs.map((tab) => {
                      const isCurrent = tab.id === selectedTab?.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setSecondaryTabId(tab.id)}
                          className={`px-2 py-0.5 rounded text-[11px] truncate max-w-[100px] cursor-pointer transition ${
                            isCurrent
                              ? 'bg-brand-primary text-white font-medium shadow-2xs'
                              : 'bg-surface-primary hover:bg-surface-hover text-surface-text-muted border border-surface-border'
                          }`}
                          title={`Switch Pane 2 to ${tab.title}`}
                        >
                          {tab.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Action Buttons (+ New Tab, Open Document, Close Split) */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handleCreateNewTab}
                className="flex items-center gap-1 px-2 py-1 rounded bg-surface-primary hover:bg-surface-hover text-surface-text border border-surface-border transition cursor-pointer text-[11px]"
                title="Create a new document tab in this pane"
              >
                <Plus className="w-3 h-3 text-brand-primary" />
                <span className="hidden sm:inline">New Tab</span>
              </button>

              <button
                onClick={handleOpenFileClick}
                className="flex items-center gap-1 px-2 py-1 rounded bg-surface-primary hover:bg-surface-hover text-surface-text border border-surface-border transition cursor-pointer text-[11px]"
                title="Open a document file from disk in this pane"
              >
                <FolderOpen className="w-3 h-3 text-brand-primary" />
                <span className="hidden sm:inline">Open</span>
              </button>

              <button
                onClick={() => setSplitWindowActive(false)}
                className="p-1 rounded hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer ml-0.5"
                title="Close Split View and return to single window"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Pane 2 Canvas Area */}
          <div className="flex-1 overflow-hidden relative">
            {selectedTab && (
              <DocumentCanvas
                splitTabId={selectedTab.id}
                documentTab={selectedTab}
                isSecondarySplit
                onSelectionChange={onSelectionChange}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
