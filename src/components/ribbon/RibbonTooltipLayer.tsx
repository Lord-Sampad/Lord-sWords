import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface RibbonTooltipLayerProps {
  ribbonRef: React.RefObject<HTMLDivElement | null>;
  activeMenu: string | null;
  activeTab: string;
  isRibbonCollapsed: boolean;
}

interface TooltipState {
  text: string;
  btnCenterX: number;
  btnBottom: number;
  ribbonWidth: number;
}

const HOVER_DELAY_MS = 800;

const SHORTCUT_SUFFIX_RE =
  /\s+\(((?:Ctrl|Alt|Shift|Meta|Cmd|Esc|F\d+|Tab|Enter|Backspace|Delete)(?:\s*\+\s*[^)]+)?)\)$/i;

function splitTooltipText(raw: string): { label: string; shortcut?: string } {
  const match = raw.match(SHORTCUT_SUFFIX_RE);
  if (!match) return { label: raw };
  const label = raw.slice(0, match.index).trim();
  const shortcut = match[1].trim();
  return label ? { label, shortcut } : { label: raw };
}

function isInsideDialog(el: Element): boolean {
  return Boolean(el.closest('.fixed.inset-0, [role="dialog"]'));
}

function clampTooltipX(btnCenterX: number, ribbonWidth: number, tipWidth: number) {
  const margin = 8;
  const maxLeft = Math.max(margin, ribbonWidth - tipWidth - margin);
  const left = Math.min(Math.max(btnCenterX - tipWidth / 2, margin), maxLeft);
  const arrowLeft = Math.min(Math.max(btnCenterX - left, 12), Math.max(12, tipWidth - 12));
  return { left, arrowLeft };
}

/**
 * Replaces native browser `title` tooltips inside `.office-ribbon` with styled
 * `position: absolute` tooltips rendered directly below the hovered/focused button.
 */
export const RibbonTooltipLayer: React.FC<RibbonTooltipLayerProps> = ({
  ribbonRef,
  activeMenu,
  activeTab,
  isRibbonCollapsed,
}) => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [coords, setCoords] = useState<{ left: number; arrowLeft: number }>({
    left: 8,
    arrowLeft: 24,
  });

  const tipRef = useRef<HTMLDivElement | null>(null);
  const hoveredElRef = useRef<HTMLElement | null>(null);
  const pendingElRef = useRef<HTMLElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const suppressedElRef = useRef<HTMLElement | null>(null);
  const activeMenuRef = useRef<string | null>(activeMenu);
  activeMenuRef.current = activeMenu;

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    pendingElRef.current = null;
  };

  // Clear tooltip, timer & suppression on tab switch, collapse toggle, or dropdown open
  useEffect(() => {
    clearHoverTimer();
    hoveredElRef.current = null;
    suppressedElRef.current = null;
    setTooltip(null);
  }, [activeMenu, activeTab, isRibbonCollapsed]);

  // Convert any native `title` attributes under `.office-ribbon` to `data-ribbon-tooltip`
  // so browser default OS tooltips never pop up alongside the custom tooltip.
  useEffect(() => {
    const ribbon = ribbonRef.current;
    if (!ribbon) return;

    const harvestElement = (el: HTMLElement) => {
      if (isInsideDialog(el)) return;
      const raw = el.getAttribute('title');
      if (raw === null) return;
      const trimmed = raw.trim();
      if (trimmed) {
        el.setAttribute('data-ribbon-tooltip', trimmed);
        if (!el.getAttribute('aria-label')) {
          el.setAttribute('aria-label', trimmed);
        }
        if (hoveredElRef.current === el) {
          setTooltip((prev) => (prev ? { ...prev, text: trimmed } : prev));
        }
      }
      el.removeAttribute('title');
    };

    const scanSubtree = (root: ParentNode) => {
      if (root instanceof HTMLElement) {
        harvestElement(root);
      }
      root.querySelectorAll<HTMLElement>('[title]').forEach(harvestElement);
    };

    scanSubtree(ribbon);
    const raf = requestAnimationFrame(() => scanSubtree(ribbon));

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'attributes' && m.attributeName === 'title' && m.target instanceof HTMLElement) {
          harvestElement(m.target);
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((node) => {
            if (node instanceof HTMLElement) {
              scanSubtree(node);
            }
          });
        }
      }
    });

    observer.observe(ribbon, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['title'],
    });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [ribbonRef, activeTab, isRibbonCollapsed]);

  // Delegated hover & keyboard focus listeners on `.office-ribbon`
  useEffect(() => {
    const ribbon = ribbonRef.current;
    if (!ribbon) return;

    const showForElement = (el: HTMLElement | null) => {
      if (!el || !el.isConnected || !ribbon.contains(el) || isInsideDialog(el) || activeMenuRef.current) {
        return;
      }
      const raw = (
        el.getAttribute('data-ribbon-tooltip') ||
        el.getAttribute('title') ||
        el.getAttribute('aria-label') ||
        ''
      ).trim();
      if (!raw) return;

      if (el.hasAttribute('title')) {
        el.setAttribute('data-ribbon-tooltip', raw);
        if (!el.getAttribute('aria-label')) {
          el.setAttribute('aria-label', raw);
        }
        el.removeAttribute('title');
      }

      const btnRect = el.getBoundingClientRect();
      const ribbonRect = ribbon.getBoundingClientRect();
      if (btnRect.width === 0 && btnRect.height === 0) return;

      const btnCenterX = btnRect.left - ribbonRect.left + btnRect.width / 2;
      const est = clampTooltipX(btnCenterX, ribbonRect.width, Math.min(260, Math.max(90, raw.length * 6.5 + 24)));

      hoveredElRef.current = el;
      setCoords(est);
      setTooltip({
        text: raw,
        btnCenterX,
        btnBottom: btnRect.bottom - ribbonRect.top,
        ribbonWidth: ribbonRect.width,
      });
    };

    const resolveTarget = (rawTarget: EventTarget | null) => {
      const el = (rawTarget as Element | null)?.closest?.(
        '[data-ribbon-tooltip], [title], button[aria-label]'
      ) as HTMLElement | null;
      if (!el || !ribbon.contains(el) || isInsideDialog(el)) return null;
      return el;
    };

    const handleEnterEvent = (e: Event) => {
      const target = resolveTarget(e.target);
      if (!target || activeMenuRef.current) return;
      if (suppressedElRef.current === target) return;
      if (hoveredElRef.current === target || pendingElRef.current === target) return;

      clearHoverTimer();
      if (hoveredElRef.current) {
        hoveredElRef.current = null;
        setTooltip(null);
      }

      pendingElRef.current = target;
      hoverTimerRef.current = window.setTimeout(() => {
        hoverTimerRef.current = null;
        pendingElRef.current = null;
        showForElement(target);
      }, HOVER_DELAY_MS);
    };

    const handleLeaveEvent = (e: MouseEvent | PointerEvent) => {
      const activeOrPending = hoveredElRef.current || pendingElRef.current;
      const related = e.relatedTarget as Node | null;
      if (suppressedElRef.current && (!related || !suppressedElRef.current.contains(related))) {
        suppressedElRef.current = null;
      }
      if (!activeOrPending) return;
      if (related && activeOrPending.contains(related)) return;
      clearHoverTimer();
      hoveredElRef.current = null;
      setTooltip(null);
    };

    const handleRibbonLeave = () => {
      clearHoverTimer();
      hoveredElRef.current = null;
      suppressedElRef.current = null;
      setTooltip(null);
    };

    const handlePressDown = (e: Event) => {
      clearHoverTimer();
      const target = resolveTarget(e.target);
      suppressedElRef.current = target;
      hoveredElRef.current = null;
      setTooltip(null);
    };

    const handleFocusIn = (e: FocusEvent) => {
      const target = resolveTarget(e.target);
      if (!target || !target.matches(':focus-visible')) return;
      clearHoverTimer();
      showForElement(target);
    };

    const handleFocusOut = () => {
      clearHoverTimer();
      hoveredElRef.current = null;
      setTooltip(null);
    };

    const handleDismiss = () => {
      clearHoverTimer();
      hoveredElRef.current = null;
      setTooltip(null);
    };

    ribbon.addEventListener('pointerover', handleEnterEvent);
    ribbon.addEventListener('mouseover', handleEnterEvent);
    ribbon.addEventListener('pointerout', handleLeaveEvent);
    ribbon.addEventListener('mouseout', handleLeaveEvent);
    ribbon.addEventListener('pointerleave', handleRibbonLeave);
    ribbon.addEventListener('mouseleave', handleRibbonLeave);
    ribbon.addEventListener('pointerdown', handlePressDown, true);
    ribbon.addEventListener('mousedown', handlePressDown, true);
    ribbon.addEventListener('focusin', handleFocusIn);
    ribbon.addEventListener('focusout', handleFocusOut);
    window.addEventListener('resize', handleDismiss);
    window.addEventListener('scroll', handleDismiss, true);

    return () => {
      clearHoverTimer();
      ribbon.removeEventListener('pointerover', handleEnterEvent);
      ribbon.removeEventListener('mouseover', handleEnterEvent);
      ribbon.removeEventListener('pointerout', handleLeaveEvent);
      ribbon.removeEventListener('mouseout', handleLeaveEvent);
      ribbon.removeEventListener('pointerleave', handleRibbonLeave);
      ribbon.removeEventListener('mouseleave', handleRibbonLeave);
      ribbon.removeEventListener('pointerdown', handlePressDown, true);
      ribbon.removeEventListener('mousedown', handlePressDown, true);
      ribbon.removeEventListener('focusin', handleFocusIn);
      ribbon.removeEventListener('focusout', handleFocusOut);
      window.removeEventListener('resize', handleDismiss);
      window.removeEventListener('scroll', handleDismiss, true);
    };
  }, [ribbonRef]);

  // Refine horizontal clamp cleanly with actual rendered tooltip width
  useLayoutEffect(() => {
    if (!tooltip || !tipRef.current) return;
    const tipWidth = tipRef.current.offsetWidth || 120;
    const refined = clampTooltipX(tooltip.btnCenterX, tooltip.ribbonWidth, tipWidth);
    setCoords((prev) =>
      Math.abs(prev.left - refined.left) < 0.5 && Math.abs(prev.arrowLeft - refined.arrowLeft) < 0.5
        ? prev
        : refined
    );
  }, [tooltip]);

  if (!tooltip) return null;

  const { label, shortcut } = splitTooltipText(tooltip.text);

  return (
    <div
      ref={tipRef}
      role="tooltip"
      data-testid="ribbon-floating-tooltip"
      data-ribbon-tooltip-popup="true"
      style={{
        top: `${tooltip.btnBottom + 7}px`,
        left: `${coords.left}px`,
      }}
      className="absolute z-[70] pointer-events-none select-none w-max max-w-[260px] px-2.5 py-1 rounded-md shadow-lg bg-slate-900 text-white dark:bg-[#2a2a2e] dark:text-slate-100 border border-slate-700/70 dark:border-white/15 text-[11px] font-medium leading-snug text-center animate-in fade-in duration-75"
    >
      <span
        style={{ left: `${coords.arrowLeft}px` }}
        className="absolute -top-[5px] -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-slate-900 dark:bg-[#2a2a2e] border-l border-t border-slate-700/70 dark:border-white/15"
      />
      <span className="relative z-10 inline-flex items-center flex-wrap justify-center gap-1.5">
        <span>{label}</span>
        {shortcut && (
          <span className="px-1 py-px rounded bg-white/15 text-slate-200 font-mono text-[10px] leading-none">
            {shortcut}
          </span>
        )}
      </span>
    </div>
  );
};
