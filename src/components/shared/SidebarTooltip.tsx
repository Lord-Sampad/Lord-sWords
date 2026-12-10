import React, { useState, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export type TooltipPlacement = 'left' | 'right' | 'top' | 'bottom';

export interface ActiveTooltipState {
  label: string;
  shortcut?: string;
  placement: TooltipPlacement;
  rect: {
    top: number;
    left: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
}

export interface TooltipOptions {
  placement?: TooltipPlacement;
  shortcut?: string;
}

const VIEWPORT_MARGIN = 8;
const GAP = 8;
const HOVER_DELAY_MS = 800;

/**
 * Lightweight hover/focus tooltip controller that renders in a body portal
 * so narrow or overflow-hidden sidebars never clip button tooltips.
 */
export function useHoverTooltip() {
  const [tooltip, setTooltip] = useState<ActiveTooltipState | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  const clearTooltip = useCallback(() => {
    clearHoverTimer();
    setTooltip(null);
  }, [clearHoverTimer]);

  useEffect(() => {
    const handleDismiss = () => {
      clearHoverTimer();
      setTooltip(null);
    };
    window.addEventListener('scroll', handleDismiss, true);
    window.addEventListener('resize', handleDismiss);
    return () => {
      clearHoverTimer();
      window.removeEventListener('scroll', handleDismiss, true);
      window.removeEventListener('resize', handleDismiss);
    };
  }, [clearHoverTimer]);

  const showFromElement = useCallback(
    (el: HTMLElement | null, label: string, options?: TooltipOptions) => {
      if (!el || !el.isConnected || !label) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      setTooltip({
        label,
        shortcut: options?.shortcut,
        placement: options?.placement || 'left',
        rect: {
          top: r.top,
          left: r.left,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        },
      });
    },
    []
  );

  const scheduleFromElement = useCallback(
    (el: HTMLElement | null, label: string, options?: TooltipOptions) => {
      clearHoverTimer();
      setTooltip(null);
      if (!el || !label) return;
      hoverTimerRef.current = window.setTimeout(() => {
        hoverTimerRef.current = null;
        showFromElement(el, label, options);
      }, HOVER_DELAY_MS);
    },
    [clearHoverTimer, showFromElement]
  );

  const getTooltipProps = useCallback(
    (label: string, options?: TooltipOptions) => {
      const ariaLabel = options?.shortcut ? `${label} (${options.shortcut})` : label;
      return {
        'aria-label': ariaLabel,
        'data-tooltip': label,
        onMouseEnter: (e: React.MouseEvent<HTMLElement>) => scheduleFromElement(e.currentTarget, label, options),
        onMouseLeave: clearTooltip,
        onFocus: (e: React.FocusEvent<HTMLElement>) => {
          clearHoverTimer();
          showFromElement(e.currentTarget, label, options);
        },
        onBlur: clearTooltip,
        onMouseDown: clearTooltip,
      };
    },
    [scheduleFromElement, showFromElement, clearHoverTimer, clearTooltip]
  );

  const renderTooltip = useCallback(() => {
    if (!tooltip || typeof document === 'undefined') return null;
    const { rect, placement, label, shortcut } = tooltip;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let style: React.CSSProperties;
    if (placement === 'left') {
      const clampedY = Math.min(Math.max(rect.top + rect.height / 2, VIEWPORT_MARGIN + 14), vh - VIEWPORT_MARGIN - 14);
      style = {
        position: 'fixed',
        right: Math.max(VIEWPORT_MARGIN, vw - rect.left + GAP),
        top: clampedY,
        transform: 'translateY(-50%)',
      };
    } else if (placement === 'right') {
      const clampedY = Math.min(Math.max(rect.top + rect.height / 2, VIEWPORT_MARGIN + 14), vh - VIEWPORT_MARGIN - 14);
      style = {
        position: 'fixed',
        left: Math.min(vw - VIEWPORT_MARGIN, rect.right + GAP),
        top: clampedY,
        transform: 'translateY(-50%)',
      };
    } else if (placement === 'top') {
      const centerX = Math.min(Math.max(rect.left + rect.width / 2, 70), vw - 70);
      style = {
        position: 'fixed',
        left: centerX,
        bottom: Math.max(VIEWPORT_MARGIN, vh - rect.top + GAP),
        transform: 'translateX(-50%)',
      };
    } else {
      // 'bottom': keep inside viewport right edge for top-right header buttons
      const rightAligned = rect.right > vw - 120;
      style = rightAligned
        ? {
            position: 'fixed',
            right: Math.max(VIEWPORT_MARGIN, vw - rect.right),
            top: Math.min(vh - 36, rect.bottom + GAP),
          }
        : {
            position: 'fixed',
            left: Math.min(Math.max(rect.left + rect.width / 2, 70), vw - 70),
            top: Math.min(vh - 36, rect.bottom + GAP),
            transform: 'translateX(-50%)',
          };
    }

    return createPortal(
      <div
        role="tooltip"
        data-testid="sidebar-floating-tooltip"
        style={style}
        className="z-[220] pointer-events-none select-none px-2.5 py-1 rounded-md text-[11px] font-medium leading-tight whitespace-nowrap shadow-lg bg-slate-900 text-white dark:bg-[#2a2a2e] dark:text-slate-100 border border-slate-700/70 dark:border-white/15 animate-in fade-in duration-75 flex items-center gap-1.5"
      >
        <span>{label}</span>
        {shortcut && (
          <span className="px-1 py-px rounded bg-white/15 text-slate-200 font-mono text-[10px]">
            {shortcut}
          </span>
        )}
      </div>,
      document.body
    );
  }, [tooltip]);

  return {
    getTooltipProps,
    clearTooltip,
    renderTooltip,
  };
}
