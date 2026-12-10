import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Clipboard, Copy, Scissors, Trash2, CheckSquare, Undo2 } from 'lucide-react';

export type DesktopContextMenuItem =
  | {
      type: 'item';
      id: string;
      label: string;
      icon?: React.ReactNode;
      shortcut?: string;
      checked?: boolean;
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    }
  | { type: 'divider'; id?: string }
  | { type: 'header'; id?: string; label: string };

const CONTEXT_MENU_OPEN_EVENT = 'signet:contextmenu-open';

export function broadcastContextMenuOpen(sourceId: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CONTEXT_MENU_OPEN_EVENT, { detail: sourceId }));
  }
}

export interface ContextMenuState<T = null> {
  isOpen: boolean;
  x: number;
  y: number;
  payload: T | null;
}

export function useDesktopContextMenu<T = null>() {
  const menuId = useId();
  const [menuState, setMenuState] = useState<ContextMenuState<T>>({
    isOpen: false,
    x: 0,
    y: 0,
    payload: null,
  });

  const closeMenu = useCallback(() => {
    setMenuState((prev) => (prev.isOpen ? { ...prev, isOpen: false } : prev));
  }, []);

  const openMenu = useCallback(
    (e: React.MouseEvent | MouseEvent, payload: T | null = null) => {
      e.preventDefault();
      e.stopPropagation();
      broadcastContextMenuOpen(menuId);
      setMenuState({
        isOpen: true,
        x: e.clientX,
        y: e.clientY,
        payload,
      });
    },
    [menuId]
  );

  useEffect(() => {
    const handleOtherOpen = (ev: Event) => {
      const senderId = (ev as CustomEvent<string>).detail;
      if (senderId !== menuId) {
        closeMenu();
      }
    };
    window.addEventListener(CONTEXT_MENU_OPEN_EVENT, handleOtherOpen);
    return () => window.removeEventListener(CONTEXT_MENU_OPEN_EVENT, handleOtherOpen);
  }, [menuId, closeMenu]);

  return { menuId, menuState, openMenu, closeMenu };
}

interface DesktopContextMenuProps {
  isOpen: boolean;
  x: number;
  y: number;
  items: DesktopContextMenuItem[];
  onClose: () => void;
  testId?: string;
  ariaLabel?: string;
}

export const DesktopContextMenu: React.FC<DesktopContextMenuProps> = ({
  isOpen,
  x,
  y,
  items,
  onClose,
  testId,
  ariaLabel = 'Context Menu',
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const handleWindowBlur = () => onClose();
    const handleScroll = () => onClose();

    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, onClose]);

  if (!isOpen || items.length === 0 || typeof document === 'undefined') return null;

  // Compute synchronous, zero-lag, zero-jump corner placement on the very first frame
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 8;
  const estWidth = 240;
  const estHeight =
    12 +
    items.reduce(
      (sum, it) => sum + (it.type === 'divider' ? 9 : it.type === 'header' ? 24 : 30),
      0
    );
  const openLeft = x + estWidth > vw - pad && x > estWidth + pad;
  const openUp = y + estHeight > vh - pad && y > estHeight + pad;

  const menuStyle: React.CSSProperties = {
    left: openLeft ? undefined : Math.min(Math.max(pad, x), Math.max(pad, vw - estWidth - pad)),
    right: openLeft ? Math.max(pad, vw - x) : undefined,
    top: openUp ? undefined : Math.min(Math.max(pad, y), Math.max(pad, vh - estHeight - pad)),
    bottom: openUp ? Math.max(pad, vh - y) : undefined,
  };

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={ariaLabel}
      data-testid={testId}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      style={menuStyle}
      className="fixed z-[220] min-w-[205px] max-w-[280px] max-h-[calc(100vh-16px)] overflow-y-auto bg-surface-primary text-surface-text border border-surface-border rounded-lg shadow-2xl py-1 text-xs font-sans select-none no-print"
    >
      {items.map((item, idx) => {
        if (item.type === 'divider') {
          return <div key={item.id || `div-${idx}`} className="my-1 border-t border-surface-border" />;
        }
        if (item.type === 'header') {
          return (
            <div
              key={item.id || `hdr-${idx}`}
              className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted truncate"
            >
              {item.label}
            </div>
          );
        }
        return (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            disabled={item.disabled}
            data-context-item={item.id}
            onClick={() => {
              if (item.disabled) return;
              onClose();
              item.onSelect();
            }}
            className={`w-full flex items-center justify-between gap-2.5 px-3 py-1.5 text-left transition ${
              item.disabled
                ? 'opacity-40 cursor-not-allowed text-surface-text-muted'
                : item.danger
                ? 'hover:bg-rose-500/12 text-rose-600 dark:text-rose-400 cursor-pointer'
                : 'hover:bg-surface-hover text-surface-text cursor-pointer'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0 text-surface-text-muted">
                {item.checked !== undefined ? (
                  item.checked ? (
                    <Check className="w-3.5 h-3.5 text-brand-primary" />
                  ) : null
                ) : (
                  item.icon || null
                )}
              </span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.shortcut && (
              <span className="text-[10px] text-surface-text-muted font-mono shrink-0 ml-2">
                {item.shortcut}
              </span>
            )}
          </button>
        );
      })}
    </div>,
    document.body
  );
};

function isEditableTextInput(el: HTMLElement | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (!el) return false;
  if (el.tagName === 'TEXTAREA') {
    return !(el as HTMLTextAreaElement).disabled;
  }
  if (el.tagName === 'INPUT') {
    const inp = el as HTMLInputElement;
    if (inp.disabled) return false;
    const type = (inp.type || 'text').toLowerCase();
    return ['text', 'search', 'url', 'email', 'number', 'password', 'tel'].includes(type);
  }
  return false;
}

function replaceInputSelection(
  el: HTMLInputElement | HTMLTextAreaElement,
  replacement: string
) {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const nextVal = el.value.slice(0, start) + replacement + el.value.slice(end);
  const proto =
    el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) {
    setter.call(el, nextVal);
  } else {
    el.value = nextVal;
  }
  const nextCaret = start + replacement.length;
  try {
    el.setSelectionRange(nextCaret, nextCaret);
  } catch {}
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Global desktop right-click manager:
 * - Suppresses the browser's default context menu everywhere in the app.
 * - Provides a native-style edit context menu when right-clicking editable <input> / <textarea> controls.
 */
export const GlobalDesktopContextMenu: React.FC = () => {
  const { menuState, openMenu, closeMenu } = useDesktopContextMenu<{
    target: HTMLInputElement | HTMLTextAreaElement;
    hasSelection: boolean;
    readOnly: boolean;
    selectedText: string;
  }>();

  useEffect(() => {
    const handleDocumentContextMenu = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      e.preventDefault();

      const rawTarget = e.target as HTMLElement | null;
      if (isEditableTextInput(rawTarget)) {
        const start = rawTarget.selectionStart ?? 0;
        const end = rawTarget.selectionEnd ?? 0;
        const selectedText = end > start ? rawTarget.value.slice(start, end) : '';
        openMenu(e, {
          target: rawTarget,
          hasSelection: end > start,
          readOnly: rawTarget.readOnly,
          selectedText,
        });
      } else {
        // Close any open custom menu when right-clicking non-interactive chrome/empty regions
        broadcastContextMenuOpen('global-empty');
      }
    };

    document.addEventListener('contextmenu', handleDocumentContextMenu);
    return () => document.removeEventListener('contextmenu', handleDocumentContextMenu);
  }, [openMenu]);

  const payload = menuState.payload;
  const items: DesktopContextMenuItem[] = payload
    ? [
        {
          type: 'item',
          id: 'input-undo',
          label: 'Undo',
          shortcut: 'Ctrl+Z',
          icon: <Undo2 className="w-3.5 h-3.5" />,
          disabled: payload.readOnly,
          onSelect: () => {
            payload.target.focus();
            try {
              document.execCommand('undo');
            } catch {}
          },
        },
        { type: 'divider' },
        {
          type: 'item',
          id: 'input-cut',
          label: 'Cut',
          shortcut: 'Ctrl+X',
          icon: <Scissors className="w-3.5 h-3.5" />,
          disabled: payload.readOnly || !payload.hasSelection,
          onSelect: async () => {
            payload.target.focus();
            if (payload.selectedText) {
              try {
                await navigator.clipboard.writeText(payload.selectedText);
              } catch {}
            }
            replaceInputSelection(payload.target, '');
          },
        },
        {
          type: 'item',
          id: 'input-copy',
          label: 'Copy',
          shortcut: 'Ctrl+C',
          icon: <Copy className="w-3.5 h-3.5" />,
          disabled: !payload.hasSelection,
          onSelect: async () => {
            payload.target.focus();
            if (payload.selectedText) {
              try {
                await navigator.clipboard.writeText(payload.selectedText);
              } catch {}
            }
          },
        },
        {
          type: 'item',
          id: 'input-paste',
          label: 'Paste',
          shortcut: 'Ctrl+V',
          icon: <Clipboard className="w-3.5 h-3.5" />,
          disabled: payload.readOnly,
          onSelect: async () => {
            payload.target.focus();
            try {
              const clip = await navigator.clipboard.readText();
              if (clip) {
                replaceInputSelection(payload.target, clip);
              }
            } catch {}
          },
        },
        {
          type: 'item',
          id: 'input-delete',
          label: 'Delete',
          shortcut: 'Del',
          icon: <Trash2 className="w-3.5 h-3.5" />,
          disabled: payload.readOnly || !payload.hasSelection,
          onSelect: () => {
            payload.target.focus();
            replaceInputSelection(payload.target, '');
          },
        },
        { type: 'divider' },
        {
          type: 'item',
          id: 'input-select-all',
          label: 'Select All',
          shortcut: 'Ctrl+A',
          icon: <CheckSquare className="w-3.5 h-3.5" />,
          disabled: !payload.target.value,
          onSelect: () => {
            payload.target.focus();
            payload.target.select();
          },
        },
      ]
    : [];

  return (
    <DesktopContextMenu
      isOpen={menuState.isOpen}
      x={menuState.x}
      y={menuState.y}
      items={items}
      onClose={closeMenu}
      testId="input-context-menu"
      ariaLabel="Text Input Context Menu"
    />
  );
};
