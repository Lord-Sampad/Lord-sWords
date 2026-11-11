import React, { useState, useRef, useEffect } from 'react';
import { Plus, X, FileText, Check, Copy } from 'lucide-react';
import { useDocumentStore, DocumentTab } from '../../store/documentStore';

export const DocumentTabBar: React.FC = () => {
  const documentTabs = useDocumentStore((state) => state.documentTabs || []);
  const activeTabId = useDocumentStore((state) => state.activeTabId);
  const switchDocumentTab = useDocumentStore((state) => state.switchDocumentTab);
  const closeDocumentTab = useDocumentStore((state) => state.closeDocumentTab);
  const openNewDocumentTab = useDocumentStore((state) => state.openNewDocumentTab);
  const renameDocumentTab = useDocumentStore((state) => state.renameDocumentTab);
  const isSplitWindowActive = useDocumentStore((state) => state.isSplitWindowActive);
  const splitOrientation = useDocumentStore((state) => state.splitOrientation);

  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto focus input when renaming
  useEffect(() => {
    if (editingTabId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTabId]);

  const startRename = (tab: DocumentTab, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTabId(tab.id);
    setEditingTitle(tab.title);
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

  // Enable horizontal mouse wheel scrolling across tabs
  const handleWheel = (e: React.WheelEvent) => {
    if (scrollContainerRef.current) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        scrollContainerRef.current.scrollLeft += e.deltaY;
      }
    }
  };

  return (
    <div
      className="flex items-center justify-between h-[34px] px-2 bg-[#f3f4f6] dark:bg-[#1f1f23] border-b border-[#e5e7eb] dark:border-[#2d2d32] select-none text-xs z-20 shrink-0 transition-colors"
      onWheel={handleWheel}
    >
      {/* Scrollable Tabs List + New Tab Button */}
      <div
        ref={scrollContainerRef}
        className="flex items-center gap-1 overflow-x-auto no-scrollbar h-full py-0.5 flex-1 min-w-0"
      >
        {documentTabs.map((tab, idx) => {
          const isActive = tab.id === activeTabId;
          const isEditing = editingTabId === tab.id;

          return (
            <div
              key={tab.id}
              onClick={() => {
                if (!isActive) switchDocumentTab(tab.id);
              }}
              onDoubleClick={(e) => startRename(tab, e)}
              className={`group relative flex items-center gap-2 px-2.5 h-[30px] rounded-t-md transition-all cursor-pointer shrink-0 max-w-[200px] min-w-[110px] border-t-2 ${
                isActive
                  ? 'bg-white dark:bg-[#18181b] border-t-[#2b579a] dark:border-t-blue-500 text-slate-800 dark:text-slate-100 font-medium shadow-xs'
                  : 'bg-transparent border-t-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-[#27272a] hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title={`${tab.title} (Double-click to rename)`}
            >
              {/* Document Icon (Word Blue) */}
              <FileText className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#185abd] dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />

              {/* Title or Inline Edit Input */}
              {isEditing ? (
                <input
                  ref={inputRef}
                  type="text"
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  onBlur={() => commitRename(tab.id)}
                  onKeyDown={(e) => handleKeyDown(e, tab.id)}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full text-xs bg-surface-primary text-surface-text border border-brand-primary rounded px-1 py-0.5 outline-none font-normal"
                />
              ) : (
                <span className="truncate text-[11.5px] leading-tight select-none">
                  {tab.title || `Document ${idx + 1}`}
                </span>
              )}

              {/* Dirty / Unsaved Changes Indicator Dot */}
              {tab.hasUnsavedChanges && (
                <span
                  className="w-2 h-2 rounded-full bg-amber-500 shrink-0 transition-opacity"
                  title="Document has unsaved changes"
                />
              )}

              {/* Close Tab Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeDocumentTab(tab.id);
                }}
                className={`p-0.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition shrink-0 ml-auto ${
                  isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
                title="Close Tab (Ctrl+W)"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}

        {/* Plus Button to open a new document tab */}
        <button
          onClick={() => openNewDocumentTab()}
          className="flex items-center justify-center w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#2d2d32] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition cursor-pointer shrink-0 ml-0.5"
          title="New Document Tab (Ctrl+T)"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Right-side Status / Quick Tools */}
      <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
        {isSplitWindowActive && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-[#185abd] dark:text-blue-300 font-medium text-[10.5px]">
            Split {splitOrientation === 'vertical' ? 'Side-by-Side' : 'Horizontal'}
          </span>
        )}
        <span className="hidden sm:inline font-mono text-[10.5px]">
          {documentTabs.length} {documentTabs.length === 1 ? 'doc' : 'docs'}
        </span>
      </div>
    </div>
  );
};
