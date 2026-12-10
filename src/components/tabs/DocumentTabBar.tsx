import React, { useState, useRef, useEffect } from 'react';
import { Plus, X, Check, Copy, Columns, PanelRightOpen, PanelRightClose, Edit2, FolderPlus } from 'lucide-react';
import { useDocumentStore, DocumentTab } from '../../store/documentStore';
import { DocxFileIcon } from '../icons/DocxFileIcon';
import {
  DesktopContextMenu,
  DesktopContextMenuItem,
  useDesktopContextMenu,
} from '../shared/DesktopContextMenu';

export function buildDocumentTabMenuItems(params: {
  tab: DocumentTab;
  totalTabs: number;
  isActive: boolean;
  onSwitch: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  onNewTab: () => void;
  onCloseTab: () => void;
  onCloseOtherTabs: () => void;
}): DesktopContextMenuItem[] {
  const {
    tab,
    totalTabs,
    isActive,
    onSwitch,
    onRename,
    onDuplicate,
    onNewTab,
    onCloseTab,
    onCloseOtherTabs,
  } = params;
  return [
    { type: 'header', label: tab.title || 'Untitled Document' },
    ...(!isActive
      ? [
          {
            type: 'item' as const,
            id: 'tab-switch',
            label: 'Switch to Tab',
      icon: <DocxFileIcon className="w-3.5 h-3.5 shrink-0" active />,
            onSelect: onSwitch,
          },
        ]
      : []),
    {
      type: 'item',
      id: 'tab-rename',
      label: 'Rename Document',
      icon: <Edit2 className="w-3.5 h-3.5" />,
      onSelect: onRename,
    },
    {
      type: 'item',
      id: 'tab-duplicate',
      label: 'Duplicate Tab',
      icon: <Copy className="w-3.5 h-3.5" />,
      onSelect: onDuplicate,
    },
    {
      type: 'item',
      id: 'tab-new',
      label: 'New Document Tab',
      shortcut: 'Ctrl+T',
      icon: <FolderPlus className="w-3.5 h-3.5" />,
      onSelect: onNewTab,
    },
    { type: 'divider' },
    {
      type: 'item',
      id: 'tab-close',
      label: 'Close Tab',
      shortcut: 'Ctrl+W',
      danger: true,
      icon: <X className="w-3.5 h-3.5" />,
      onSelect: onCloseTab,
    },
    ...(totalTabs > 1
      ? [
          {
            type: 'item' as const,
            id: 'tab-close-others',
            label: 'Close Other Tabs',
            onSelect: onCloseOtherTabs,
          },
        ]
      : []),
  ];
}

export interface DocumentTabBarProps {
  embedded?: boolean;
}

export const DocumentTabBar: React.FC<DocumentTabBarProps> = ({ embedded = false }) => {
  const documentTabs = useDocumentStore((state) => state.documentTabs || []);
  const activeTabId = useDocumentStore((state) => state.activeTabId);
  const switchDocumentTab = useDocumentStore((state) => state.switchDocumentTab);
  const requestCloseTab = useDocumentStore((state) => state.requestCloseTab);
  const openNewDocumentTab = useDocumentStore((state) => state.openNewDocumentTab);
  const renameDocumentTab = useDocumentStore((state) => state.renameDocumentTab);
  const isSplitWindowActive = useDocumentStore((state) => state.isSplitWindowActive);
  const splitOrientation = useDocumentStore((state) => state.splitOrientation);
  const isRightSidebarOpen = useDocumentStore((state) => state.isRightSidebarOpen);
  const toggleRightSidebar = useDocumentStore((state) => state.toggleRightSidebar);

  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { menuState: tabMenu, openMenu: openTabMenu, closeMenu: closeTabMenu } =
    useDesktopContextMenu<DocumentTab>();

  const tabMenuItems: DesktopContextMenuItem[] = tabMenu.payload
    ? buildDocumentTabMenuItems({
        tab: tabMenu.payload,
        totalTabs: documentTabs.length,
        isActive: tabMenu.payload.id === activeTabId,
        onSwitch: () => switchDocumentTab(tabMenu.payload!.id),
        onRename: () => {
          setEditingTabId(tabMenu.payload!.id);
          setEditingTitle(tabMenu.payload!.title || '');
        },
        onDuplicate: () => {
          const targetTab = tabMenu.payload!;
          openNewDocumentTab({
            title: `${targetTab.title || 'Document'} (Copy)`,
            content:
              targetTab.id === activeTabId
                ? useDocumentStore.getState().content || targetTab.content
                : targetTab.content,
          });
        },
        onNewTab: () => openNewDocumentTab(),
        onCloseTab: () => requestCloseTab(tabMenu.payload!.id),
        onCloseOtherTabs: () => {
          const keepId = tabMenu.payload!.id;
          for (const t of documentTabs) {
            if (t.id !== keepId) {
              useDocumentStore.getState().closeDocumentTab(t.id);
            }
          }
        },
      })
    : [];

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

  if (embedded) {
    return (
      <div
        className="flex items-center gap-1 select-none text-xs ml-auto shrink-0 max-w-[500px]"
        onWheel={handleWheel}
      >
        {/* Scrollable Tab Heads Container */}
        <div
          ref={scrollContainerRef}
          className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 max-w-[420px]"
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
                onContextMenu={(e) => openTabMenu(e, tab)}
                className={`group relative flex items-center gap-1.5 px-2.5 h-[27px] rounded-t-md transition-all cursor-pointer shrink-0 max-w-[140px] min-w-[70px] border-t-2 ${
                  isActive
                    ? 'bg-white dark:bg-[#1E1E1E] border-t-[#185ABD] dark:border-t-blue-400 text-[#185ABD] dark:text-blue-400 font-semibold shadow-xs border-x border-slate-200 dark:border-slate-700/60'
                    : 'bg-black/5 dark:bg-white/5 border-t-transparent text-slate-600 dark:text-slate-400 hover:bg-black/10 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-slate-200 border-x border-transparent'
                }`}
                title={`${tab.title} (Double-click to rename)`}
              >
                {/* Document Icon (.docx minimalistic file icon) */}
                <DocxFileIcon className="w-3.5 h-3.5 shrink-0" active={isActive} muted={!isActive} />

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
                    className="w-full text-[11px] bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-[#185ABD] rounded px-1 py-0 outline-none font-normal"
                  />
                ) : (
                  <span className="truncate text-[11px] leading-tight select-none">
                    {tab.title || `Doc ${idx + 1}`}
                  </span>
                )}

                {/* Dirty / Unsaved Changes Indicator Dot */}
                {tab.hasUnsavedChanges && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"
                    title="Document has unsaved changes"
                  />
                )}

                {/* Close Tab Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    requestCloseTab(tab.id);
                  }}
                  className={`p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition shrink-0 ml-auto ${
                    isActive ? 'opacity-80 hover:opacity-100' : 'opacity-0 group-hover:opacity-80'
                  }`}
                  title="Close Tab (Ctrl+W)"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            );
          })}

          {/* Plus Button to open a new document tab */}
          <button
            onClick={() => openNewDocumentTab()}
            className="flex items-center justify-center w-6 h-6 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition cursor-pointer shrink-0"
            title="New Document Tab (Ctrl+T)"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Toggle Right Documents Sidebar Button */}
        <button
          onClick={toggleRightSidebar}
          className={`p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition cursor-pointer shrink-0 ${
            isRightSidebarOpen ? 'text-[#185ABD] dark:text-blue-400 bg-black/5 dark:bg-white/5' : 'text-slate-500 dark:text-slate-400'
          }`}
          title={isRightSidebarOpen ? 'Collapse Documents Sidebar' : 'Expand Open Documents Sidebar'}
        >
          {isRightSidebarOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
        </button>

        {/* Split Window Indicator Badge */}
        {isSplitWindowActive && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-[#185ABD] dark:text-blue-300 font-medium text-[10px] shrink-0 border border-blue-200 dark:border-blue-800">
            <Columns className="w-2.5 h-2.5" />
            <span>Split</span>
          </span>
        )}
        <DesktopContextMenu
          isOpen={tabMenu.isOpen}
          x={tabMenu.x}
          y={tabMenu.y}
          onClose={closeTabMenu}
          items={tabMenuItems}
          testId="tab-context-menu"
          ariaLabel="Document Tab Context Menu"
        />
      </div>
    );
  }

  // Standalone mode fallback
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
              onContextMenu={(e) => openTabMenu(e, tab)}
              className={`group relative flex items-center gap-2 px-2.5 h-[30px] rounded-t-md transition-all cursor-pointer shrink-0 max-w-[200px] min-w-[110px] border-t-2 ${
                isActive
                  ? 'bg-white dark:bg-[#18181b] border-t-[#2b579a] dark:border-t-blue-500 text-slate-800 dark:text-slate-100 font-medium shadow-xs'
                  : 'bg-transparent border-t-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-[#27272a] hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title={`${tab.title} (Double-click to rename)`}
            >
              <DocxFileIcon className="w-3.5 h-3.5 shrink-0" active={isActive} muted={!isActive} />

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

              {tab.hasUnsavedChanges && (
                <span
                  className="w-2 h-2 rounded-full bg-amber-500 shrink-0 transition-opacity"
                  title="Document has unsaved changes"
                />
              )}

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  requestCloseTab(tab.id);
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

        <button
          onClick={() => openNewDocumentTab()}
          className="flex items-center justify-center w-7 h-7 rounded hover:bg-slate-200 dark:hover:bg-[#2d2d32] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition cursor-pointer shrink-0 ml-0.5"
          title="New Document Tab (Ctrl+T)"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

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
      <DesktopContextMenu
        isOpen={tabMenu.isOpen}
        x={tabMenu.x}
        y={tabMenu.y}
        onClose={closeTabMenu}
        items={tabMenuItems}
        testId="tab-context-menu"
        ariaLabel="Document Tab Context Menu"
      />
    </div>
  );
};
