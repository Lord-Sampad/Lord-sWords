import React, { useState, useEffect, useRef } from 'react';
import {
  Scissors,
  Copy,
  Clipboard,
  ClipboardPaste,
  Download,
  Image as ImageIcon,
  Layers,
  ArrowUp,
  ArrowDown,
  Link2,
  MessageSquare,
  MessageSquarePlus,
  Paintbrush,
  Table as TableIcon,
  ChevronRight,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Highlighter,
  Type,
  List,
  ListOrdered,
  Sparkles,
  Check,
  EyeOff,
  Plus,
  Trash2,
  Columns,
  Rows,
  Split,
  Maximize2,
  Minimize2,
  HelpCircle,
  FileText,
  Search,
  BookOpen,
  Settings,
  WrapText,
  FileSpreadsheet,
} from 'lucide-react';
import { broadcastContextMenuOpen } from '../shared/DesktopContextMenu';

export interface WordContextMenuProps {
  isOpen: boolean;
  x: number;
  y: number;
  target: 'image' | 'table' | 'text' | 'spell' | 'canvas';
  pageIndex: number;
  onClose: () => void;
  // Target details
  imageOverlay?: any;
  misspelledWord?: string;
  misspelledSuggestions?: string[];
  selectedText?: string;
  wordAtCaret?: string;
  isTableActive?: boolean;
  canMergeCells?: boolean;
  canSplitCells?: boolean;
  isDocumentProtected?: boolean;
  // Clipboard
  onCut: () => void;
  onCopy: () => void;
  onPaste: (mode?: 'source' | 'merge' | 'text') => void;
  onSelectAll?: () => void;
  // Formatting
  onApplyFormat: (command: string, value?: any) => void;
  activeFormatting?: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strikethrough?: boolean;
    fontFamily?: string;
    fontSize?: number | string;
    color?: string;
    highlight?: string;
    align?: 'left' | 'center' | 'right' | 'justify';
  };
  // Image actions
  onFormatPicture?: () => void;
  onSaveAsPicture?: () => void;
  onChangePicture?: () => void;
  onBringForward?: (toFront?: boolean) => void;
  onSendBackward?: (toBack?: boolean) => void;
  onWrapText?: (mode: string) => void;
  onOpenPictureCrop?: () => void;
  // Table actions
  onInsertTableRow?: (pos: 'above' | 'below') => void;
  onInsertTableColumn?: (pos: 'left' | 'right') => void;
  onDeleteTableRow?: () => void;
  onDeleteTableColumn?: () => void;
  onDeleteTable?: () => void;
  onMergeCells?: () => void;
  onSplitCells?: () => void;
  onSetTableCellAlignment?: (align: string) => void;
  // Dialog openers
  onOpenFontDialog?: () => void;
  onOpenParagraphDialog?: () => void;
  onOpenLinkModal?: (initialText?: string) => void;
  onOpenCommentModal?: () => void;
  onOpenBookmarkModal?: () => void;
  onOpenCaptionDialog?: () => void;
  onOpenPageSetupDialog?: () => void;
  onOpenThesaurusDialog?: (word?: string) => void;
  onOpenSmartLookup?: (query?: string) => void;
  // Spell check actions
  onReplaceWord?: (word: string, replacement: string) => void;
  onIgnoreOnce?: (word: string) => void;
  onIgnoreAll?: (word: string) => void;
  onAddToDictionary?: (word: string) => void;
  // Copilot actions
  onExecuteCopilotAction?: (action: string, prompt?: string, label?: string) => void;
}

export const WordContextMenu: React.FC<WordContextMenuProps> = ({
  isOpen,
  x,
  y,
  target,
  onClose,
  imageOverlay,
  misspelledWord,
  misspelledSuggestions = [],
  selectedText = '',
  wordAtCaret = '',
  isTableActive,
  canMergeCells,
  canSplitCells,
  isDocumentProtected,
  onCut,
  onCopy,
  onPaste,
  onSelectAll,
  onApplyFormat,
  activeFormatting = {},
  onFormatPicture,
  onSaveAsPicture,
  onChangePicture,
  onBringForward,
  onSendBackward,
  onWrapText,
  onOpenPictureCrop,
  onInsertTableRow,
  onInsertTableColumn,
  onDeleteTableRow,
  onDeleteTableColumn,
  onDeleteTable,
  onMergeCells,
  onSplitCells,
  onSetTableCellAlignment,
  onOpenFontDialog,
  onOpenParagraphDialog,
  onOpenLinkModal,
  onOpenCommentModal,
  onOpenBookmarkModal,
  onOpenCaptionDialog,
  onOpenPageSetupDialog,
  onOpenThesaurusDialog,
  onOpenSmartLookup,
  onReplaceWord,
  onIgnoreOnce,
  onIgnoreAll,
  onAddToDictionary,
  onExecuteCopilotAction,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const submenuRef = useRef<HTMLDivElement>(null);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [submenuStyle, setSubmenuStyle] = useState<React.CSSProperties>({});
  const submenuTimeoutRef = useRef<any>(null);

  // Ensure submenus are completely reset whenever the menu opens, closes, or changes position
  useEffect(() => {
    setActiveSubmenu(null);
    setSubmenuStyle({});
    if (submenuTimeoutRef.current) {
      clearTimeout(submenuTimeoutRef.current);
      submenuTimeoutRef.current = null;
    }
  }, [isOpen, x, y, target]);

  // Close menu on click outside, Escape, or another custom context menu opening
  useEffect(() => {
    if (!isOpen) return;
    broadcastContextMenuOpen('word-canvas');

    const handleExternalMenu = (ev: Event) => {
      if ((ev as CustomEvent<string>).detail !== 'word-canvas') {
        onClose();
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      const targetNode = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(targetNode) &&
        (!submenuRef.current || !submenuRef.current.contains(targetNode))
      ) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleMouseDown, true);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('signet:contextmenu-open', handleExternalMenu);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown, true);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('signet:contextmenu-open', handleExternalMenu);
      if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
    };
  }, [isOpen, onClose]);

  // Synchronous, zero-lag, zero-jump position calculation on the very first frame
  const menuWidth = 218;
  const padding = 8;
  const openLeft = x + menuWidth > window.innerWidth - padding;
  // If clicked within 360px of screen bottom, open upwards
  const openUp = window.innerHeight - y < 360;

  const mainMenuStyle: React.CSSProperties = {
    position: 'fixed',
    zIndex: 9999,
    left: openLeft ? undefined : Math.max(padding, x),
    right: openLeft ? Math.max(padding, window.innerWidth - x) : undefined,
    top: openUp ? undefined : Math.max(padding, y),
    bottom: openUp ? Math.max(padding, window.innerHeight - y) : undefined,
  };

  // Immediate hover & absolute/fixed positioning for submenus with reliable hover bridging
  const handleItemMouseEnter = (e: React.MouseEvent<HTMLDivElement>, submenuKey?: string) => {
    // Check if this item is inside the floating submenu
    const isInsideSubmenu = Boolean(e.currentTarget.closest('[data-submenu="true"]'));
    if (isInsideSubmenu) {
      // Hovering an item inside the submenu MUST keep the submenu open and clear any pending close timer!
      if (submenuTimeoutRef.current) {
        clearTimeout(submenuTimeoutRef.current);
        submenuTimeoutRef.current = null;
      }
      return;
    }

    if (!submenuKey) {
      // Main menu item without a submenu.
      // If a submenu is currently open, provide a generous 350ms delay
      // so the user can easily move diagonally towards the open submenu without it collapsing!
      if (activeSubmenu) {
        if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
        submenuTimeoutRef.current = setTimeout(() => {
          setActiveSubmenu(null);
        }, 350);
      }
      return;
    }

    // Main menu item WITH a submenu
    if (activeSubmenu === submenuKey) {
      // Already active: ensure any pending close timer is aborted
      if (submenuTimeoutRef.current) {
        clearTimeout(submenuTimeoutRef.current);
        submenuTimeoutRef.current = null;
      }
      return;
    }

    if (submenuTimeoutRef.current) {
      clearTimeout(submenuTimeoutRef.current);
      submenuTimeoutRef.current = null;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const submenuWidth = 195;
    const spaceRight = window.innerWidth - rect.right;
    const subOpenLeft = spaceRight < submenuWidth + padding;
    const subOpenUp = window.innerHeight - rect.top < 220;

    const computedStyle: React.CSSProperties = {
      position: 'fixed',
      zIndex: 10001,
      left: subOpenLeft
        ? Math.max(padding, rect.left - submenuWidth + 2)
        : Math.min(window.innerWidth - submenuWidth - padding, rect.right - 2),
      top: subOpenUp ? undefined : Math.max(padding, rect.top - 2),
      bottom: subOpenUp ? Math.max(padding, window.innerHeight - rect.bottom - 2) : undefined,
    };

    // If another submenu is already displayed, wait 250ms so sweeping across doesn't hijack;
    // if no submenu is open, open crisply in 120ms.
    submenuTimeoutRef.current = setTimeout(() => {
      setSubmenuStyle(computedStyle);
      setActiveSubmenu(submenuKey);
    }, activeSubmenu ? 250 : 120);
  };

  const handleMenuMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const related = e.relatedTarget as Node | null;
    // If moving into the submenu or its bridge, do not schedule close
    if (submenuRef.current && related && submenuRef.current.contains(related)) {
      if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
      return;
    }
    // Give 350ms buffer so travelling across the boundary to the submenu never collapses it
    if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
    submenuTimeoutRef.current = setTimeout(() => {
      setActiveSubmenu(null);
    }, 350);
  };

  const handleSubmenuMouseEnter = () => {
    if (submenuTimeoutRef.current) {
      clearTimeout(submenuTimeoutRef.current);
      submenuTimeoutRef.current = null;
    }
  };

  const handleSubmenuMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const related = e.relatedTarget as Node | null;
    // If moving back into the main menu, do not schedule close
    if (menuRef.current && related && menuRef.current.contains(related)) {
      if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
      return;
    }
    // Mouse left both menus completely: close after 350ms
    if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
    submenuTimeoutRef.current = setTimeout(() => {
      setActiveSubmenu(null);
    }, 350);
  };

  if (!isOpen) return null;

  const hasSelection = Boolean(selectedText && selectedText.trim());
  const effectiveWord = wordAtCaret || selectedText;

  // Render a classic Office-style menu item
  const renderItem = (
    label: React.ReactNode,
    icon?: React.ReactNode,
    onClick?: () => void,
    options?: {
      disabled?: boolean;
      shortcut?: string;
      hasSubmenu?: boolean;
      submenuKey?: string;
    }
  ) => {
    const isDisabled = Boolean(options?.disabled);
    const isSubActive = Boolean(options?.submenuKey && activeSubmenu === options.submenuKey);

    return (
      <div
        className={`relative flex items-center h-[26px] px-1 text-[11.5px] font-sans select-none transition-colors cursor-pointer ${
          isDisabled
            ? 'opacity-40 cursor-default pointer-events-none text-slate-400 dark:text-slate-600'
            : isSubActive
            ? 'bg-gradient-to-r from-[#FFF4D0] to-[#FFE699] dark:from-[#5C4207] dark:to-[#483305] text-[#1E1E1E] dark:text-white border-y border-[#D3B26F] dark:border-[#96701B]'
            : 'text-[#242424] dark:text-[#E0E0E0] hover:bg-gradient-to-r hover:from-[#FFF4D0] hover:to-[#FFE699] dark:hover:from-[#5C4207] dark:hover:to-[#483305] hover:text-[#1E1E1E] dark:hover:text-white border-y border-transparent hover:border-[#D3B26F] dark:hover:border-[#96701B]'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          if (isDisabled) return;
          if (onClick) {
            onClick();
            onClose();
          }
        }}
        onMouseEnter={(e) => handleItemMouseEnter(e, options?.submenuKey)}
      >
        {/* Left 26px gutter icon */}
        <div className="w-[26px] flex items-center justify-center shrink-0 text-[#444444] dark:text-[#CCCCCC]">
          {icon || <span className="w-4 h-4" />}
        </div>

        {/* Text label */}
        <span className="flex-1 ml-1.5 truncate leading-none">{label}</span>

        {/* Shortcut or Submenu Arrow */}
        {options?.shortcut && (
          <span className="ml-3 text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-tight shrink-0">
            {options.shortcut}
          </span>
        )}
        {options?.hasSubmenu && (
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-400 shrink-0 ml-1.5" />
        )}
      </div>
    );
  };

  const renderDivider = () => (
    <div className="my-1 border-t border-[#E5E5E5] dark:border-[#383838] ml-[28px]" />
  );

  // Office Paste Options row
  const renderPasteOptions = () => (
    <div className="px-2 py-1 select-none">
      <div className="text-[10.5px] font-medium text-slate-600 dark:text-slate-400 ml-[26px] mb-1">
        <span className="underline">P</span>aste Options:
      </div>
      <div className="flex items-center gap-1.5 ml-[26px]">
        {/* 1. Keep Source Formatting */}
        <button
          onClick={() => {
            onPaste('source');
            onClose();
          }}
          disabled={isDocumentProtected}
          className="w-7 h-7 flex items-center justify-center rounded border border-[#C6C6C6] dark:border-[#444] bg-[#F7F7F7] dark:bg-[#2A2A2A] hover:bg-[#FFE8A6] dark:hover:bg-[#5C4207] hover:border-[#D3B26F] transition cursor-pointer text-[#185ABD] shadow-2xs group"
          title="Keep Source Formatting (K)"
        >
          <Clipboard className="w-4 h-4" />
        </button>

        {/* 2. Merge Formatting */}
        <button
          onClick={() => {
            onPaste('merge');
            onClose();
          }}
          disabled={isDocumentProtected}
          className="w-7 h-7 flex items-center justify-center rounded border border-[#C6C6C6] dark:border-[#444] bg-[#F7F7F7] dark:bg-[#2A2A2A] hover:bg-[#FFE8A6] dark:hover:bg-[#5C4207] hover:border-[#D3B26F] transition cursor-pointer text-emerald-600 shadow-2xs group"
          title="Merge Formatting (M)"
        >
          <ClipboardPaste className="w-4 h-4" />
        </button>

        {/* 3. Keep Text Only */}
        <button
          onClick={() => {
            onPaste('text');
            onClose();
          }}
          disabled={isDocumentProtected}
          className="w-7 h-7 flex items-center justify-center rounded border border-[#C6C6C6] dark:border-[#444] bg-[#F7F7F7] dark:bg-[#2A2A2A] hover:bg-[#FFE8A6] dark:hover:bg-[#5C4207] hover:border-[#D3B26F] transition cursor-pointer text-slate-700 dark:text-slate-200 shadow-2xs group font-serif font-bold text-xs"
          title="Keep Text Only (T)"
        >
          <span>A</span>
        </button>
      </div>
    </div>
  );

  const renderSubmenuContent = () => {
    switch (activeSubmenu) {
      case 'img_group':
        return (
          <>
            {renderItem(<span>Group</span>, undefined, undefined, { disabled: true })}
            {renderItem(<span>Ungroup</span>, undefined, undefined, { disabled: true })}
            {renderItem(<span>Regroup</span>, undefined, undefined, { disabled: true })}
          </>
        );
      case 'img_bring_front':
        return (
          <>
            {renderItem(<span>Bring to Front</span>, <ArrowUp className="w-3.5 h-3.5 text-blue-600" />, () => onBringForward?.(true))}
            {renderItem(<span>Bring Forward</span>, <ArrowUp className="w-3.5 h-3.5 text-slate-600" />, () => onBringForward?.(false))}
            {renderItem(<span>In Front of Text</span>, <Layers className="w-3.5 h-3.5 text-emerald-600" />, () => onWrapText?.('infront'))}
          </>
        );
      case 'img_send_back':
        return (
          <>
            {renderItem(<span>Send to Back</span>, <ArrowDown className="w-3.5 h-3.5 text-blue-600" />, () => onSendBackward?.(true))}
            {renderItem(<span>Send Backward</span>, <ArrowDown className="w-3.5 h-3.5 text-slate-600" />, () => onSendBackward?.(false))}
            {renderItem(<span>Behind Text</span>, <Layers className="w-3.5 h-3.5 text-emerald-600" />, () => onWrapText?.('behind'))}
          </>
        );
      case 'img_wrap':
        return (
          <>
            {renderItem(<span>In Line with Text</span>, undefined, () => onWrapText?.('inline'))}
            {renderItem(<span>Square</span>, undefined, () => onWrapText?.('square'))}
            {renderItem(<span>Tight</span>, undefined, () => onWrapText?.('tight'))}
            {renderItem(<span>Through</span>, undefined, () => onWrapText?.('through'))}
            {renderItem(<span>Top and Bottom</span>, undefined, () => onWrapText?.('topbottom'))}
            {renderItem(<span>Behind Text</span>, undefined, () => onWrapText?.('behind'))}
            {renderItem(<span>In Front of Text</span>, undefined, () => onWrapText?.('infront'))}
          </>
        );
      case 'tbl_insert':
        return (
          <>
            {renderItem(<span>Insert Columns to the Left</span>, <Columns className="w-3.5 h-3.5 text-blue-600" />, () => onInsertTableColumn?.('left'))}
            {renderItem(<span>Insert Columns to the Right</span>, <Columns className="w-3.5 h-3.5 text-blue-600" />, () => onInsertTableColumn?.('right'))}
            {renderDivider()}
            {renderItem(<span>Insert Rows Above</span>, <Rows className="w-3.5 h-3.5 text-emerald-600" />, () => onInsertTableRow?.('above'))}
            {renderItem(<span>Insert Rows Below</span>, <Rows className="w-3.5 h-3.5 text-emerald-600" />, () => onInsertTableRow?.('below'))}
          </>
        );
      case 'tbl_delete':
        return (
          <>
            {renderItem(<span>Delete Columns</span>, <Columns className="w-3.5 h-3.5 text-rose-600" />, onDeleteTableColumn)}
            {renderItem(<span>Delete Rows</span>, <Rows className="w-3.5 h-3.5 text-rose-600" />, onDeleteTableRow)}
            {renderDivider()}
            {renderItem(<span>Delete Table</span>, <Trash2 className="w-3.5 h-3.5 text-rose-700" />, onDeleteTable)}
          </>
        );
      case 'tbl_align':
        return (
          <>
            {renderItem(<span>Align Top Left</span>, <AlignLeft className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('top-left'))}
            {renderItem(<span>Align Top Center</span>, <AlignCenter className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('top-center'))}
            {renderItem(<span>Align Top Right</span>, <AlignRight className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('top-right'))}
            {renderDivider()}
            {renderItem(<span>Align Center Left</span>, <AlignLeft className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('middle-left'))}
            {renderItem(<span>Align Center</span>, <AlignCenter className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('middle-center'))}
            {renderItem(<span>Align Center Right</span>, <AlignRight className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('middle-right'))}
            {renderDivider()}
            {renderItem(<span>Align Bottom Left</span>, <AlignLeft className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('bottom-left'))}
            {renderItem(<span>Align Bottom Center</span>, <AlignCenter className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('bottom-center'))}
            {renderItem(<span>Align Bottom Right</span>, <AlignRight className="w-3.5 h-3.5" />, () => onSetTableCellAlignment?.('bottom-right'))}
          </>
        );
      case 'thesaurus':
        return (
          <>
            {['significant', 'crucial', 'vital', 'essential', 'key'].map((syn) => (
              <div
                key={syn}
                onClick={() => {
                  if (effectiveWord && onReplaceWord) {
                    onReplaceWord(effectiveWord, syn);
                  }
                  onClose();
                }}
                className="flex items-center h-[26px] px-3 font-medium text-xs text-slate-800 dark:text-slate-200 hover:bg-[#FFE8A6] dark:hover:bg-[#5C4207] hover:border-y hover:border-[#D3B26F] transition cursor-pointer"
              >
                <span>{syn}</span>
              </div>
            ))}
            {renderDivider()}
            {renderItem(<span>Thesaurus...</span>, <BookOpen className="w-3.5 h-3.5 text-indigo-600" />, () => onOpenThesaurusDialog?.(effectiveWord))}
          </>
        );
      case 'canvas_insert':
        return (
          <>
            {renderItem(<span>Page Break</span>, undefined, () => onApplyFormat('pageBreak'))}
            {renderItem(<span>Table...</span>, <TableIcon className="w-3.5 h-3.5 text-blue-600" />, () => onApplyFormat('insertTableDialog'))}
            {renderItem(<span>Picture...</span>, <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />, () => onApplyFormat('insertPictureDialog'))}
            {renderItem(<span>Comment</span>, <MessageSquare className="w-3.5 h-3.5 text-amber-600" />, onOpenCommentModal)}
          </>
        );
      case 'copilot':
        return (
          <>
            {renderItem(<span>Rewrite Selection</span>, <Sparkles className="w-3.5 h-3.5 text-amber-500" />, () => onExecuteCopilotAction?.('rewrite', 'Rewrite selected text for optimal flow', 'Rewrite'))}
            {renderItem(<span>Make Concise</span>, <Minimize2 className="w-3.5 h-3.5 text-slate-600" />, () => onExecuteCopilotAction?.('concise', 'Condense text to be concise and punchy', 'Make Concise'))}
            {renderItem(<span>Elaborate Points</span>, <Maximize2 className="w-3.5 h-3.5 text-indigo-500" />, () => onExecuteCopilotAction?.('elaborate', 'Elaborate on text with professional context', 'Elaborate'))}
            {renderItem(<span>Explain Text</span>, <HelpCircle className="w-3.5 h-3.5 text-teal-600" />, () => onExecuteCopilotAction?.('explain', 'Explain text simply in plain English', 'Explain Selection'))}
            {renderDivider()}
            {renderItem(<span>Summarize Text</span>, <FileText className="w-3.5 h-3.5 text-blue-600" />, () => onExecuteCopilotAction?.('summarize', 'Provide an executive summary with takeaways', 'Summarize'))}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* Main Menu Box with authentic Office vertical stripe */}
      <div
        ref={menuRef}
        className="fixed z-[9999] text-xs font-sans no-print select-none"
        style={mainMenuStyle}
        onClick={(e) => e.stopPropagation()}
        onMouseLeave={handleMenuMouseLeave}
      >
        <div className="relative w-[218px] bg-white dark:bg-[#1E1E1E] border border-[#CCCCCC] dark:border-[#383838] rounded-md shadow-2xl py-1 text-slate-800 dark:text-slate-200 select-none">
          {/* Left 28px gutter vertical separator */}
          <div className="absolute left-[28px] top-0 bottom-0 w-[1px] bg-[#E5E5E5] dark:bg-[#333333] pointer-events-none" />

        {/* =========================================================================
            TARGET: IMAGE / PICTURE (Exact Match with Attached User Screenshot)
           ========================================================================= */}
        {target === 'image' && (
          <>
            {renderItem(<span>Cu<span className="underline">t</span></span>, <Scissors className="w-3.5 h-3.5" />, onCut, { shortcut: 'Ctrl+X', disabled: isDocumentProtected })}
            {renderItem(<span><span className="underline">C</span>opy</span>, <Copy className="w-3.5 h-3.5" />, onCopy, { shortcut: 'Ctrl+C' })}
            {renderPasteOptions()}
            {renderDivider()}

            {renderItem(<span>Edit Picture</span>, undefined, undefined, { disabled: true })}
            {renderItem(<span><span className="underline">S</span>ave as Picture...</span>, <Download className="w-3.5 h-3.5 text-blue-600" />, onSaveAsPicture)}
            {renderItem(<span>Change <span className="underline">P</span>icture...</span>, <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />, onChangePicture)}
            {renderDivider()}

            {/* Group Submenu */}
            {renderItem(<span><span className="underline">G</span>roup</span>, <Layers className="w-3.5 h-3.5 text-indigo-500" />, undefined, { hasSubmenu: true, submenuKey: 'img_group' })}
            {/* Bring to Front Submenu */}
            {renderItem(<span>Bring to <span className="underline">F</span>ront</span>, <ArrowUp className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />, undefined, { hasSubmenu: true, submenuKey: 'img_bring_front' })}
            {/* Send to Back Submenu */}
            {renderItem(<span>Send to <span className="underline">B</span>ack</span>, <ArrowDown className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />, undefined, { hasSubmenu: true, submenuKey: 'img_send_back' })}
            {renderDivider()}

            {renderItem(<span>H<span className="underline">y</span>perlink...</span>, <Link2 className="w-3.5 h-3.5 text-blue-600" />, () => onOpenLinkModal?.())}
            {renderItem(<span>Insert Ca<span className="underline">p</span>tion...</span>, <MessageSquarePlus className="w-3.5 h-3.5 text-amber-600" />, onOpenCaptionDialog)}
            {/* Wrap Text Submenu */}
            {renderItem(<span><span className="underline">W</span>rap Text</span>, <WrapText className="w-3.5 h-3.5 text-teal-600" />, undefined, { hasSubmenu: true, submenuKey: 'img_wrap' })}
            {renderItem(<span>More <span className="underline">L</span>ayout Options...</span>, undefined, onOpenPictureCrop)}
            {renderDivider()}

            {/* Format Picture */}
            {renderItem(
              <span>F<span className="underline">o</span>rmat Picture...</span>,
              <Paintbrush className="w-3.5 h-3.5 text-amber-600" />,
              onFormatPicture
            )}
          </>
        )}

        {/* =========================================================================
            TARGET: SPELL-CHECK / PROOFING MISSPELLED WORD
           ========================================================================= */}
        {target === 'spell' && (
          <>
            {/* Suggestions list at top */}
            {misspelledSuggestions.length > 0 ? (
              <div className="py-0.5">
                {misspelledSuggestions.slice(0, 5).map((sug) => (
                  <div
                    key={sug}
                    onClick={() => {
                      if (misspelledWord && onReplaceWord) {
                        onReplaceWord(misspelledWord, sug);
                      }
                      onClose();
                    }}
                    className="flex items-center h-[26px] px-2 font-bold text-xs text-blue-700 dark:text-blue-400 hover:bg-[#FFE8A6] dark:hover:bg-[#5C4207] hover:border-y hover:border-[#D3B26F] transition cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 mr-2 shrink-0 text-emerald-600" />
                    <span>{sug}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-3 py-1 text-[11px] italic text-slate-400">
                (No spelling suggestions)
              </div>
            )}
            {renderDivider()}

            {misspelledWord && renderItem(<span>Ignore Once</span>, <EyeOff className="w-3.5 h-3.5 text-slate-500" />, () => onIgnoreOnce?.(misspelledWord))}
            {misspelledWord && renderItem(<span>Ignore All</span>, <EyeOff className="w-3.5 h-3.5 text-slate-500" />, () => onIgnoreAll?.(misspelledWord))}
            {misspelledWord && renderItem(<span>Add to Dictionary</span>, <Plus className="w-3.5 h-3.5 text-emerald-600" />, () => onAddToDictionary?.(misspelledWord))}
            {renderDivider()}

            {renderItem(<span>Cu<span className="underline">t</span></span>, <Scissors className="w-3.5 h-3.5" />, onCut, { shortcut: 'Ctrl+X', disabled: isDocumentProtected })}
            {renderItem(<span><span className="underline">C</span>opy</span>, <Copy className="w-3.5 h-3.5" />, onCopy, { shortcut: 'Ctrl+C' })}
            {renderPasteOptions()}
            {renderDivider()}

            {renderItem(<span>Synonyms</span>, <BookOpen className="w-3.5 h-3.5 text-indigo-500" />, undefined, { hasSubmenu: true, submenuKey: 'thesaurus' })}
            {renderItem(<span>Smart Lookup...</span>, <Search className="w-3.5 h-3.5 text-teal-600" />, () => onOpenSmartLookup?.(misspelledWord))}
          </>
        )}

        {/* =========================================================================
            TARGET: TABLE
           ========================================================================= */}
        {target === 'table' && (
          <>
            {renderItem(<span>Cu<span className="underline">t</span></span>, <Scissors className="w-3.5 h-3.5" />, onCut, { shortcut: 'Ctrl+X', disabled: isDocumentProtected })}
            {renderItem(<span><span className="underline">C</span>opy</span>, <Copy className="w-3.5 h-3.5" />, onCopy, { shortcut: 'Ctrl+C' })}
            {renderPasteOptions()}
            {renderDivider()}

            {/* Table Insert Submenu */}
            {renderItem(<span><span className="underline">I</span>nsert</span>, <Plus className="w-3.5 h-3.5 text-blue-600" />, undefined, { hasSubmenu: true, submenuKey: 'tbl_insert', disabled: isDocumentProtected })}
            {/* Table Delete Submenu */}
            {renderItem(<span><span className="underline">D</span>elete</span>, <Trash2 className="w-3.5 h-3.5 text-rose-600" />, undefined, { hasSubmenu: true, submenuKey: 'tbl_delete', disabled: isDocumentProtected })}
            {renderDivider()}

            {renderItem(<span><span className="underline">M</span>erge Cells</span>, <Split className="w-3.5 h-3.5" />, onMergeCells, { disabled: isDocumentProtected || !canMergeCells })}
            {renderItem(<span>Sp<span className="underline">l</span>it Cells...</span>, <Split className="w-3.5 h-3.5" />, onSplitCells, { disabled: isDocumentProtected || !canSplitCells })}
            {/* Cell Alignment Submenu */}
            {renderItem(<span>Cell <span className="underline">A</span>lignment</span>, <AlignLeft className="w-3.5 h-3.5 text-teal-600" />, undefined, { hasSubmenu: true, submenuKey: 'tbl_align' })}
            {renderDivider()}

            {renderItem(<span>Table <span className="underline">P</span>roperties...</span>, <Settings className="w-3.5 h-3.5 text-indigo-600" />, () => onApplyFormat('tableProperties'))}
          </>
        )}

        {/* =========================================================================
            TARGET: TEXT (Selected or Caret)
           ========================================================================= */}
        {target === 'text' && (
          <>
            {renderItem(<span>Cu<span className="underline">t</span></span>, <Scissors className="w-3.5 h-3.5" />, onCut, { shortcut: 'Ctrl+X', disabled: isDocumentProtected || !hasSelection })}
            {renderItem(<span><span className="underline">C</span>opy</span>, <Copy className="w-3.5 h-3.5" />, onCopy, { shortcut: 'Ctrl+C', disabled: !hasSelection })}
            {renderPasteOptions()}
            {renderDivider()}

            {renderItem(<span><span className="underline">F</span>ont...</span>, <Type className="w-3.5 h-3.5 text-blue-600" />, onOpenFontDialog, { shortcut: 'Ctrl+D' })}
            {renderItem(<span><span className="underline">P</span>aragraph...</span>, <AlignLeft className="w-3.5 h-3.5 text-indigo-600" />, onOpenParagraphDialog)}
            {renderItem(<span>Smart <span className="underline">L</span>ookup...</span>, <Search className="w-3.5 h-3.5 text-teal-600" />, () => onOpenSmartLookup?.(effectiveWord))}
            {/* Synonyms Submenu */}
            {renderItem(<span>Synon<span className="underline">y</span>ms</span>, <BookOpen className="w-3.5 h-3.5 text-indigo-500" />, undefined, { hasSubmenu: true, submenuKey: 'thesaurus' })}
            {renderDivider()}

            {renderItem(<span>New <span className="underline">C</span>omment</span>, <MessageSquare className="w-3.5 h-3.5 text-amber-600" />, onOpenCommentModal)}
            {renderItem(<span>Add <span className="underline">B</span>ookmark...</span>, <BookOpen className="w-3.5 h-3.5 text-purple-600" />, onOpenBookmarkModal)}
            {renderItem(<span>H<span className="underline">y</span>perlink...</span>, <Link2 className="w-3.5 h-3.5 text-blue-600" />, () => onOpenLinkModal?.(effectiveWord), { shortcut: 'Ctrl+K' })}
            {renderDivider()}

            {/* Copilot AI Actions Submenu */}
            {renderItem(
              <span><span className="underline">C</span>opilot AI Actions</span>,
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />,
              undefined,
              { hasSubmenu: true, submenuKey: 'copilot' }
            )}
          </>
        )}

        {/* =========================================================================
            TARGET: BLANK CANVAS / GENERAL
           ========================================================================= */}
        {target === 'canvas' && (
          <>
            {renderPasteOptions()}
            {renderItem(<span>Select <span className="underline">A</span>ll</span>, undefined, onSelectAll, { shortcut: 'Ctrl+A' })}
            {renderDivider()}

            {renderItem(<span><span className="underline">F</span>ont...</span>, <Type className="w-3.5 h-3.5 text-blue-600" />, onOpenFontDialog, { shortcut: 'Ctrl+D' })}
            {renderItem(<span><span className="underline">P</span>aragraph...</span>, <AlignLeft className="w-3.5 h-3.5 text-indigo-600" />, onOpenParagraphDialog)}
            {renderItem(<span>Page <span className="underline">S</span>etup...</span>, <Settings className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />, onOpenPageSetupDialog)}
            {renderDivider()}

            {/* Insert Submenu */}
            {renderItem(<span><span className="underline">I</span>nsert</span>, <Plus className="w-3.5 h-3.5 text-blue-600" />, undefined, { hasSubmenu: true, submenuKey: 'canvas_insert' })}
            {renderDivider()}

            {renderItem(<span>Ask <span className="underline">C</span>opilot...</span>, <Sparkles className="w-3.5 h-3.5 text-amber-500" />, () => onExecuteCopilotAction?.('draft', '', 'Ask Copilot'))}
          </>
        )}

        </div>
      </div>

      {/* Floating Fixed Submenu (Rendered completely independent of parent menu with continuous hover bridge) */}
      {activeSubmenu && (
        <div
          ref={submenuRef}
          data-submenu="true"
          className="fixed z-[10001] w-[195px] bg-white dark:bg-[#1E1E1E] border border-[#CCCCCC] dark:border-[#383838] rounded-md shadow-2xl py-1 text-slate-800 dark:text-slate-200 select-none text-xs font-sans no-print overflow-y-auto max-h-[calc(100vh-16px)] before:absolute before:-left-3 before:top-0 before:bottom-0 before:w-4 before:content-[''] after:absolute after:-right-3 after:top-0 after:bottom-0 after:w-4 after:content-['']"
          style={submenuStyle}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={handleSubmenuMouseEnter}
          onMouseLeave={handleSubmenuMouseLeave}
        >
          {/* Left 28px gutter vertical separator */}
          <div className="absolute left-[28px] top-0 bottom-0 w-[1px] bg-[#E5E5E5] dark:bg-[#333333] pointer-events-none" />
          {renderSubmenuContent()}
        </div>
      )}
    </>
  );
};
