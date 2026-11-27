import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ChevronRight,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  X,
  Plus,
  Minus,
  Maximize2,
  Minimize2,
  ListTree,
  Type,
  FileText,
  AlignLeft,
  Check,
  Hash,
  PlusCircle,
  FolderMinus,
  FolderPlus,
} from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';
import { useCopilotStore } from '../../store/copilotStore';
import { BlockElement, Paragraph, Run } from '../../services/docx/docxTypes';

interface OutlineViewProps {
  onClose: () => void;
  onRefresh?: () => void;
}

/**
 * Returns the range [startIndex, endIndex] of a section in blocks:
 * Starting at headingIdx, encompasses all children and subheadings
 * until the next heading of level <= the target heading level (or end of array).
 */
function getSectionRange(blocks: BlockElement[], headingIdx: number): [number, number] {
  const start = headingIdx;
  const startBlock = blocks[start];
  if (!startBlock || startBlock.type !== 'paragraph' || !startBlock.data.heading_level) {
    return [start, start + 1];
  }
  const targetLevel = startBlock.data.heading_level;
  let end = start + 1;
  while (end < blocks.length) {
    const b = blocks[end];
    if (b.type === 'paragraph' && b.data.heading_level && b.data.heading_level <= targetLevel) {
      break;
    }
    end++;
  }
  return [start, end];
}

export const OutlineView: React.FC<OutlineViewProps> = ({ onClose, onRefresh }) => {
  const { setTotalPages } = useDocumentStore();
  const isAiLoading = useCopilotStore((s) => s.isLoading);

  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedBlockIdx, setSelectedBlockIdx] = useState<number | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
  const [showLevel, setShowLevel] = useState<'all' | '1' | '2' | '3' | '4'>('all');
  const [showFirstLineOnly, setShowFirstLineOnly] = useState(false);
  const [showFormatting, setShowFormatting] = useState(true);

  const blockRefs = useRef<Record<number, HTMLElement | null>>({});

  const eng = TauriDocxService.getEngine();
  const blocks = eng?.document?.body || [];

  const forceRefresh = useCallback(() => {
    if (!eng) return;
    eng.refreshLayout();
    setTotalPages(eng.pages.length);
    setRefreshKey((k) => k + 1);
    window.dispatchEvent(new CustomEvent('signetword:canvas-updated'));
    if (onRefresh) onRefresh();
  }, [eng, setTotalPages, onRefresh]);

  // Expand / Collapse toggles
  const toggleCollapse = useCallback((id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    setCollapsedIds(new Set());
  }, []);

  const collapseAll = useCallback(() => {
    const newCollapsed = new Set<string>();
    blocks.forEach((b) => {
      if (b.type === 'paragraph' && b.data.heading_level) {
        newCollapsed.add(b.data.id);
      }
    });
    setCollapsedIds(newCollapsed);
  }, [blocks]);

  // Reorder: Move Section Up
  const handleMoveUp = useCallback(() => {
    if (selectedBlockIdx === null || selectedBlockIdx <= 0) return;
    const [start, end] = getSectionRange(blocks, selectedBlockIdx);
    if (start <= 0) return;

    // Find preceding heading
    let prevHeadingIdx = -1;
    for (let i = start - 1; i >= 0; i--) {
      const b = blocks[i];
      if (b.type === 'paragraph' && b.data.heading_level) {
        prevHeadingIdx = i;
        break;
      }
    }

    const insertAt = prevHeadingIdx !== -1 ? prevHeadingIdx : start - 1;
    const moving = blocks.splice(start, end - start);
    blocks.splice(insertAt, 0, ...moving);

    setSelectedBlockIdx(insertAt);
    forceRefresh();
  }, [selectedBlockIdx, blocks, forceRefresh]);

  // Reorder: Move Section Down
  const handleMoveDown = useCallback(() => {
    if (selectedBlockIdx === null || selectedBlockIdx >= blocks.length - 1) return;
    const [start, end] = getSectionRange(blocks, selectedBlockIdx);
    if (end >= blocks.length) return;

    // Find end of following section
    const [, nextEnd] = getSectionRange(blocks, end);
    const moving = blocks.splice(start, end - start);
    const newInsertAt = nextEnd - moving.length;
    blocks.splice(newInsertAt, 0, ...moving);

    setSelectedBlockIdx(newInsertAt);
    forceRefresh();
  }, [selectedBlockIdx, blocks, forceRefresh]);

  // Level: Promote Heading (Level 2 -> Level 1)
  const handlePromote = useCallback(() => {
    if (selectedBlockIdx === null) return;
    const b = blocks[selectedBlockIdx];
    if (!b || b.type !== 'paragraph') return;
    if (b.data.heading_level && b.data.heading_level > 1) {
      b.data.heading_level -= 1;
    } else if (!b.data.heading_level) {
      b.data.heading_level = 1;
    }
    forceRefresh();
  }, [selectedBlockIdx, blocks, forceRefresh]);

  // Level: Demote Heading (Level 1 -> Level 2)
  const handleDemote = useCallback(() => {
    if (selectedBlockIdx === null) return;
    const b = blocks[selectedBlockIdx];
    if (!b || b.type !== 'paragraph') return;
    const current = b.data.heading_level || 0;
    b.data.heading_level = Math.min(4, current + 1);
    forceRefresh();
  }, [selectedBlockIdx, blocks, forceRefresh]);

  // Level: Demote to Body Text
  const handleDemoteToBody = useCallback(() => {
    if (selectedBlockIdx === null) return;
    const b = blocks[selectedBlockIdx];
    if (!b || b.type !== 'paragraph') return;
    b.data.heading_level = null;
    forceRefresh();
  }, [selectedBlockIdx, blocks, forceRefresh]);

  // Insert New Heading below current selection
  const handleInsertHeading = useCallback(() => {
    const idx = selectedBlockIdx !== null ? selectedBlockIdx : blocks.length - 1;
    const currentBlock = blocks[idx];
    const targetLevel = (currentBlock && currentBlock.type === 'paragraph' && currentBlock.data.heading_level) || 1;

    const newHeading: Paragraph = {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      runs: [
        {
          id: `r-${Date.now()}`,
          text: 'New Section',
          font_family: 'Calibri',
          font_size_pt: targetLevel === 1 ? 16 : targetLevel === 2 ? 14 : 12,
          bold: true,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#185ABD',
        },
      ],
      alignment: 'left',
      indent_left_twips: 0,
      indent_right_twips: 0,
      first_line_twips: 0,
      spacing_before_twips: 240,
      spacing_after_twips: 120,
      line_spacing_multiplier: 1.15,
      heading_level: targetLevel,
    };

    blocks.splice(idx + 1, 0, { type: 'paragraph', data: newHeading });
    setSelectedBlockIdx(idx + 1);
    forceRefresh();
  }, [selectedBlockIdx, blocks, forceRefresh]);

  // Keyboard navigation & shortcuts
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, idx: number) => {
      if (e.altKey && e.shiftKey) {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          handleMoveUp();
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          handleMoveDown();
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePromote();
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleDemote();
          return;
        }
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        if (e.shiftKey) {
          handlePromote();
        } else {
          handleDemote();
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        handleInsertHeading();
        return;
      }
    },
    [handleMoveUp, handleMoveDown, handlePromote, handleDemote, handleInsertHeading]
  );

  // Compute outline tree items with visibility based on collapsed parent headings
  const outlineItems = useMemo(() => {
    const items: {
      block: BlockElement;
      index: number;
      isHeading: boolean;
      level: number;
      text: string;
      hasChildren: boolean;
      isCollapsed: boolean;
      isVisible: boolean;
      id: string;
    }[] = [];

    let currentCollapsedLevel: number | null = null;

    blocks.forEach((block, idx) => {
      if (block.type === 'paragraph') {
        const p = block.data;
        const isHeading = Boolean(p.heading_level);
        const level = p.heading_level || 5; // 5 = body text
        const text = p.runs.map((r) => r.text || '').join('');

        // If a collapsed heading above encompasses this element
        if (currentCollapsedLevel !== null) {
          if (isHeading && p.heading_level && p.heading_level <= currentCollapsedLevel) {
            // Reached equal or higher heading: end collapse scope
            currentCollapsedLevel = null;
          }
        }

        const isCollapsed = collapsedIds.has(p.id);

        // Check if this heading has any child content/subheadings
        let hasChildren = false;
        if (isHeading) {
          const nextBlock = blocks[idx + 1];
          if (nextBlock) {
            if (nextBlock.type !== 'paragraph' || !nextBlock.data.heading_level || nextBlock.data.heading_level > level) {
              hasChildren = true;
            }
          }
        }

        // Level Filter: e.g. "Level 1" hides deeper levels
        let allowedByLevelFilter = true;
        if (showLevel === '1' && level > 1) allowedByLevelFilter = false;
        if (showLevel === '2' && level > 2) allowedByLevelFilter = false;
        if (showLevel === '3' && level > 3) allowedByLevelFilter = false;
        if (showLevel === '4' && level > 4) allowedByLevelFilter = false;

        const isVisible = currentCollapsedLevel === null && allowedByLevelFilter;

        items.push({
          block,
          index: idx,
          isHeading,
          level,
          text,
          hasChildren,
          isCollapsed,
          isVisible,
          id: p.id,
        });

        if (isHeading && isCollapsed && currentCollapsedLevel === null) {
          currentCollapsedLevel = level;
        }
      } else if (block.type === 'table' || block.type === 'image' || block.type === 'illustration') {
        const isVisible = currentCollapsedLevel === null && showLevel === 'all';
        items.push({
          block,
          index: idx,
          isHeading: false,
          level: 5,
          text: block.type === 'table' ? `[Table: ${block.data.rows.length} rows]` : `[${block.type.toUpperCase()}]`,
          hasChildren: false,
          isCollapsed: false,
          isVisible,
          id: (block.data as any)?.id || `block-${idx}`,
        });
      }
    });

    return items;
  }, [blocks, collapsedIds, showLevel, refreshKey]);

  // Statistics
  const stats = useMemo(() => {
    let headingCount = 0;
    let wordCount = 0;
    blocks.forEach((b) => {
      if (b.type === 'paragraph') {
        if (b.data.heading_level) headingCount++;
        const txt = b.data.runs.map((r) => r.text || '').join(' ').trim();
        if (txt) {
          wordCount += txt.split(/\s+/).filter(Boolean).length;
        }
      }
    });
    return { headingCount, wordCount };
  }, [blocks, refreshKey]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-surface-primary text-surface-text transition-colors duration-200">
      {/* ==================== OUTLINE VIEW TOOLBAR ==================== */}
      <div className="w-full bg-surface-secondary border-b border-surface-border px-4 py-2.5 flex flex-wrap items-center justify-between text-xs text-surface-text shrink-0 shadow-xs z-20 no-print gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          {/* View Title */}
          <div className="flex items-center gap-1.5 font-bold text-brand-primary">
            <ListTree className="w-4 h-4" />
            <span>Outline Tools</span>
          </div>

          <div className="h-4 w-[1px] bg-surface-border hidden sm:block" />

          {/* Promote / Demote Group */}
          <div className="flex items-center gap-1 bg-surface-primary border border-surface-border rounded p-0.5 shadow-2xs">
            <button
              onClick={handlePromote}
              disabled={selectedBlockIdx === null}
              className="p-1 hover:bg-surface-hover rounded text-surface-text disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1"
              title="Promote: Shift Heading Up a Level (Shift+Alt+Left / Shift+Tab)"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium hidden md:inline">Promote</span>
            </button>
            <button
              onClick={handleDemote}
              disabled={selectedBlockIdx === null}
              className="p-1 hover:bg-surface-hover rounded text-surface-text disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1"
              title="Demote: Shift Heading Down a Level (Shift+Alt+Right / Tab)"
            >
              <span className="text-[11px] font-medium hidden md:inline">Demote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <div className="h-3 w-[1px] bg-surface-border" />
            <button
              onClick={handleDemoteToBody}
              disabled={selectedBlockIdx === null}
              className="px-1.5 py-0.5 hover:bg-surface-hover rounded text-[11px] font-medium text-surface-text disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              title="Demote to Body Text"
            >
              Body Text
            </button>
          </div>

          {/* Move Up / Move Down Reordering Group */}
          <div className="flex items-center gap-1 bg-surface-primary border border-surface-border rounded p-0.5 shadow-2xs">
            <button
              onClick={handleMoveUp}
              disabled={selectedBlockIdx === null || selectedBlockIdx <= 0}
              className="p-1 hover:bg-surface-hover rounded text-surface-text disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1"
              title="Move Up: Shift entire section before previous section (Alt+Shift+Up)"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium hidden md:inline">Move Up</span>
            </button>
            <button
              onClick={handleMoveDown}
              disabled={selectedBlockIdx === null || selectedBlockIdx >= blocks.length - 1}
              className="p-1 hover:bg-surface-hover rounded text-surface-text disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1"
              title="Move Down: Shift entire section after next section (Alt+Shift+Down)"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium hidden md:inline">Move Down</span>
            </button>
          </div>

          {/* Expand / Collapse Section Buttons */}
          <div className="flex items-center gap-1 bg-surface-primary border border-surface-border rounded p-0.5 shadow-2xs">
            <button
              onClick={expandAll}
              className="p-1 hover:bg-surface-hover rounded text-surface-text transition cursor-pointer flex items-center gap-1 text-[11px]"
              title="Expand All Headings"
            >
              <FolderPlus className="w-3.5 h-3.5 text-brand-primary" />
              <span className="hidden lg:inline">Expand All</span>
            </button>
            <button
              onClick={collapseAll}
              className="p-1 hover:bg-surface-hover rounded text-surface-text transition cursor-pointer flex items-center gap-1 text-[11px]"
              title="Collapse All Headings"
            >
              <FolderMinus className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden lg:inline">Collapse All</span>
            </button>
          </div>

          {/* Show Level Filter Dropdown */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="text-surface-text-muted hidden sm:inline">Show Level:</span>
            <select
              value={showLevel}
              onChange={(e) => setShowLevel(e.target.value as any)}
              className="bg-input-bg border border-input-border text-input-text rounded px-2 py-0.5 outline-none font-medium text-xs cursor-pointer focus:border-brand-primary"
            >
              <option value="all">All Levels</option>
              <option value="1">Level 1 Only</option>
              <option value="2">Level 1–2</option>
              <option value="3">Level 1–3</option>
              <option value="4">Level 1–4</option>
            </select>
          </div>

          {/* Show First Line Only Toggle */}
          <label className="flex items-center gap-1.5 text-[11px] text-surface-text cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showFirstLineOnly}
              onChange={(e) => setShowFirstLineOnly(e.target.checked)}
              className="rounded accent-brand-primary cursor-pointer"
            />
            <span>Show First Line Only</span>
          </label>

          {/* Show Formatting Toggle */}
          <label className="flex items-center gap-1.5 text-[11px] text-surface-text cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showFormatting}
              onChange={(e) => setShowFormatting(e.target.checked)}
              className="rounded accent-brand-primary cursor-pointer"
            />
            <span>Show Formatting</span>
          </label>
        </div>

        {/* Right Section: Add Heading & Close View */}
        <div className="flex items-center gap-3">
          {/* Quick stats pill */}
          <div className="hidden xl:flex items-center gap-2 text-[11px] text-surface-text-muted bg-surface-primary border border-surface-border px-2.5 py-1 rounded-full">
            <span>{stats.headingCount} headings</span>
            <span>•</span>
            <span>{stats.wordCount.toLocaleString()} words</span>
          </div>

          <button
            onClick={handleInsertHeading}
            className="flex items-center gap-1 px-2.5 py-1 bg-surface-primary hover:bg-surface-hover border border-surface-border text-surface-text rounded text-xs font-medium cursor-pointer transition shadow-2xs"
            title="Insert a new heading at the current level (Enter)"
          >
            <Plus className="w-3.5 h-3.5 text-brand-primary" />
            <span>New Heading</span>
          </button>

          <button
            onClick={onClose}
            className="flex items-center gap-1 px-3 py-1 bg-brand-primary hover:bg-brand-primary-hover text-white rounded text-xs font-semibold shadow-xs cursor-pointer transition"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close Outline View</span>
          </button>
        </div>
      </div>

      {/* ==================== OUTLINE TREE CANVAS ==================== */}
      <div className="flex-1 overflow-y-auto bg-surface-primary relative">
        <div className="w-full max-w-5xl mx-auto px-6 sm:px-12 py-8 min-h-full pb-32 flex flex-col">
          {outlineItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center my-auto py-16 text-center text-surface-text-muted space-y-3">
              <ListTree className="w-12 h-12 text-surface-text-muted/50" />
              <p className="text-base font-semibold">Your document outline is empty</p>
              <p className="text-xs max-w-md">
                Click "New Heading" above or format headings from the Home tab to build your document's hierarchical outline.
              </p>
              <button
                onClick={handleInsertHeading}
                className="mt-2 px-3 py-1.5 bg-brand-primary text-white rounded text-xs font-semibold cursor-pointer shadow-xs hover:bg-brand-primary-hover transition"
              >
                + Insert Heading
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {outlineItems.map((item) => {
                if (!item.isVisible) return null;
                const isSelected = selectedBlockIdx === item.index;
                const indentPx = Math.max(0, (item.level - 1) * 28);

                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      blockRefs.current[item.index] = el;
                    }}
                    onClick={() => setSelectedBlockIdx(item.index)}
                    onKeyDown={(e) => handleKeyDown(e, item.index)}
                    style={{ paddingLeft: `${indentPx}px` }}
                    className={`group relative flex items-start gap-2 py-1.5 px-2 rounded-md transition-all ${
                      isSelected
                        ? 'bg-brand-primary/10 ring-1 ring-brand-primary shadow-xs'
                        : 'hover:bg-surface-secondary/70'
                    }`}
                  >
                    {/* Outline Symbol / Icon */}
                    <div className="pt-0.5 shrink-0 select-none">
                      {item.isHeading ? (
                        item.hasChildren ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (item.block.type === 'paragraph') {
                                toggleCollapse(item.block.data.id);
                              }
                            }}
                            className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-surface-hover text-surface-text border border-surface-border cursor-pointer transition"
                            title={item.isCollapsed ? 'Expand section' : 'Collapse section'}
                          >
                            {item.isCollapsed ? (
                              <Plus className="w-3 h-3 text-brand-primary" />
                            ) : (
                              <Minus className="w-3 h-3 text-slate-500" />
                            )}
                          </button>
                        ) : (
                          <div className="w-5 h-5 flex items-center justify-center">
                            <span className="w-2 h-2 rounded-full border border-brand-primary/60 bg-brand-primary/20" />
                          </div>
                        )
                      ) : (
                        <div className="w-5 h-5 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-surface-text-muted/50" />
                        </div>
                      )}
                    </div>

                    {/* Heading Level Badge */}
                    {item.isHeading && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded shrink-0 select-none uppercase tracking-wider ${
                          item.level === 1
                            ? 'bg-brand-primary text-white shadow-2xs'
                            : item.level === 2
                            ? 'bg-sky-600 text-white'
                            : item.level === 3
                            ? 'bg-teal-600 text-white'
                            : 'bg-slate-500 text-white'
                        }`}
                      >
                        H{item.level}
                      </span>
                    )}

                    {/* Editable Text Area */}
                    <div className="flex-1 min-w-0">
                      <div
                        contentEditable={!isAiLoading}
                        suppressContentEditableWarning
                        onFocus={() => setSelectedBlockIdx(item.index)}
                        onBlur={(e) => {
                          const newText = e.currentTarget.innerText;
                          if (item.block.type === 'paragraph') {
                            if (item.block.data.runs.length > 0) {
                              item.block.data.runs[0].text = newText;
                              if (item.block.data.runs.length > 1) {
                                item.block.data.runs.splice(1);
                              }
                            } else {
                              item.block.data.runs.push({
                                id: `r-${Date.now()}`,
                                text: newText,
                                font_family: 'Calibri',
                                font_size_pt: 11,
                                bold: item.isHeading,
                                italic: false,
                                underline: false,
                                strikethrough: false,
                                subscript: false,
                                superscript: false,
                                color: '#000000',
                              });
                            }
                            forceRefresh();
                          }
                        }}
                        className={`outline-none break-words select-text ${
                          isAiLoading ? 'pointer-events-none opacity-85 ' : ''
                        }${
                          !showFormatting
                            ? 'font-mono text-xs'
                            : item.isHeading
                            ? item.level === 1
                              ? 'text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug'
                              : item.level === 2
                              ? 'text-base font-semibold text-slate-800 dark:text-slate-200 leading-snug'
                              : 'text-sm font-semibold text-slate-700 dark:text-slate-300 leading-snug'
                            : 'text-xs text-slate-700 dark:text-slate-300 leading-relaxed'
                        } ${showFirstLineOnly && !item.isHeading ? 'line-clamp-1 truncate' : ''}`}
                      >
                        {item.text || (
                          <span className="text-surface-text-muted italic select-none">
                            {item.isHeading ? 'Empty heading...' : 'Empty paragraph...'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Collapsed Indicator Pill */}
                    {item.isCollapsed && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold select-none shrink-0 border border-amber-500/30">
                        Section Collapsed
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
