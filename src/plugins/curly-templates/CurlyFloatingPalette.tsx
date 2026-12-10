import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Braces,
  GripHorizontal,
  Plus,
  Search,
  X,
  GitBranch,
  Move,
} from 'lucide-react';
import { sanitizeCurlyTagName, useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { getActiveDocumentHtml } from './CurlyExportHelper';
import {
  DesktopContextMenu,
  useDesktopContextMenu,
} from '../../components/shared/DesktopContextMenu';

interface CurlyFloatingPaletteProps {
  onInsertText: (text: string) => void;
}

export const CURLY_TAG_DRAG_MIME = 'application/x-signet-curly-tag';

export const CurlyFloatingPalette: React.FC<CurlyFloatingPaletteProps> = ({
  onInsertText,
}) => {
  const {
    isFloatingPaletteOpen,
    setFloatingPaletteOpen,
    tagDefs,
    detectedTags,
    setCreateTagOpen,
    setEditTagsOpen,
    setIfElseOpen,
    upsertTagDef,
    removeTagDef,
    syncTagsFromContent,
  } = useCurlyTemplatesStore();
  const { menuState: paletteMenu, openMenu: openPaletteMenu, closeMenu: closePaletteMenu } =
    useDesktopContextMenu<string>();

  useEffect(() => {
    if (isFloatingPaletteOpen) {
      syncTagsFromContent(getActiveDocumentHtml());
    }
  }, [isFloatingPaletteOpen, syncTagsFromContent]);

  const [pos, setPos] = useState({ x: 32, y: 150 });
  const [search, setSearch] = useState('');
  const [quickTagDraft, setQuickTagDraft] = useState('');
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const active = dragRef.current;
      if (!active) return;
      const dx = e.clientX - active.startX;
      const dy = e.clientY - active.startY;
      const maxX = typeof window !== 'undefined' ? window.innerWidth - 280 : 900;
      const maxY = typeof window !== 'undefined' ? window.innerHeight - 120 : 600;
      setPos({
        x: Math.max(8, Math.min(maxX, active.origX + dx)),
        y: Math.max(40, Math.min(maxY, active.origY + dy)),
      });
    };
    const handleUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, []);

  const allTagNames = useMemo(() => {
    const names = new Set<string>();
    for (const d of tagDefs) names.add(d.name);
    for (const t of detectedTags) names.add(t);
    const q = search.trim().toLowerCase();
    return Array.from(names).filter((name) => !q || name.toLowerCase().includes(q));
  }, [tagDefs, detectedTags, search]);

  if (!isFloatingPaletteOpen) return null;

  return (
    <div
      data-testid="curly-floating-palette"
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      className="fixed z-40 w-64 bg-surface-primary text-surface-text border border-surface-border rounded-xl shadow-2xl overflow-hidden text-xs select-none no-print animate-in fade-in zoom-in-95 duration-150"
    >
      {/* Draggable Titlebar */}
      <div
        onPointerDown={(e) => {
          if (e.button !== 0 || (e.target as HTMLElement)?.closest('button')) return;
          e.preventDefault();
          dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: pos.x,
            origY: pos.y,
          };
        }}
        className="px-3 py-2 bg-dialog-header-bg border-b border-surface-border flex items-center justify-between cursor-move"
      >
        <div className="flex items-center gap-1.5 font-semibold text-dialog-header-text">
          <GripHorizontal className="w-3.5 h-3.5 text-surface-text-muted" />
          <Braces className="w-3.5 h-3.5 text-amber-500" />
          <span>Tag Palette</span>
          <span className="px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
            {allTagNames.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setFloatingPaletteOpen(false)}
          className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-surface-text-muted cursor-pointer"
          title="Close Tag Palette"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-2.5 space-y-2.5">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="w-3 h-3 text-surface-text-muted absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tags..."
              className="w-full pl-6 pr-2 py-1 rounded border border-input-border bg-input-bg text-[11px] text-input-text focus:border-brand-primary focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setCreateTagOpen(true)}
            title="Create new tag"
            className="p-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-[10px] text-surface-text-muted flex items-center gap-1">
          <Move className="w-3 h-3 shrink-0" />
          <span>Drag any tag onto the page or click to insert.</span>
        </p>

        <div className="max-h-56 overflow-y-auto space-y-1.5 pr-0.5">
          {allTagNames.length === 0 ? (
            <div className="py-5 text-center text-[11px] text-surface-text-muted border border-dashed border-surface-border rounded-lg">
              No tags yet. Click <strong>+</strong> to create one.
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {allTagNames.map((tagName) => {
                const token = `{{${tagName}}}`;
                return (
                  <button
                    key={tagName}
                    type="button"
                    draggable
                    data-curly-palette-chip={tagName}
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'copy';
                      e.dataTransfer.setData(CURLY_TAG_DRAG_MIME, token);
                      e.dataTransfer.setData('text/plain', token);
                    }}
                    onClick={() => onInsertText(token)}
                    onContextMenu={(e) => openPaletteMenu(e, tagName)}
                    title={`Drag or click to insert ${token}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-amber-300/80 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-200 font-mono text-[11px] font-medium cursor-grab active:cursor-grabbing transition shadow-2xs"
                  >
                    <span>{token}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Logic Quick Insert & Inline Quick Create */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const clean = sanitizeCurlyTagName(quickTagDraft);
            if (!clean) return;
            upsertTagDef({ name: clean, label: clean, type: 'text', defaultValue: '' });
            setQuickTagDraft('');
          }}
          className="pt-2 border-t border-surface-border flex items-center gap-1.5"
        >
          <input
            type="text"
            value={quickTagDraft}
            onChange={(e) => setQuickTagDraft(e.target.value)}
            placeholder="Quick add tag..."
            className="flex-1 min-w-0 bg-input-bg border border-input-border rounded px-2 py-1 font-mono text-[10.5px] text-input-text focus:border-brand-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={!sanitizeCurlyTagName(quickTagDraft)}
            className="px-2 py-1 rounded bg-amber-500 hover:bg-amber-600 text-white text-[10.5px] font-semibold cursor-pointer disabled:opacity-40"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setIfElseOpen(true)}
            title="Insert IF-ELSE logic block"
            className="px-2 py-1 rounded border border-violet-300/80 dark:border-violet-700/70 bg-violet-50 dark:bg-violet-950/30 hover:bg-violet-100 text-violet-800 dark:text-violet-200 text-[10.5px] font-medium flex items-center justify-center gap-1 cursor-pointer shrink-0"
          >
            <GitBranch className="w-3 h-3" />
            <span>IF</span>
          </button>
        </form>
      </div>
      <DesktopContextMenu
        isOpen={paletteMenu.isOpen}
        x={paletteMenu.x}
        y={paletteMenu.y}
        onClose={closePaletteMenu}
        testId="curly-palette-context-menu"
        ariaLabel="Curly Tag Context Menu"
        items={
          paletteMenu.payload
            ? [
                { type: 'header', label: `{{${paletteMenu.payload}}}` },
                {
                  type: 'item',
                  id: 'cpal-insert',
                  label: `Insert {{${paletteMenu.payload}}}`,
                  icon: <Plus className="w-3.5 h-3.5" />,
                  onSelect: () => onInsertText(`{{${paletteMenu.payload}}}`),
                },
                {
                  type: 'item',
                  id: 'cpal-edit',
                  label: 'Edit / Rename Tags...',
                  onSelect: () => setEditTagsOpen(true),
                },
                { type: 'divider' },
                {
                  type: 'item',
                  id: 'cpal-remove',
                  label: 'Remove Tag Definition',
                  danger: true,
                  onSelect: () => removeTagDef(paletteMenu.payload!),
                },
              ]
            : []
        }
      />
    </div>
  );
};
