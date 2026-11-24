/**
 * Universal Number Scrubber for Precision Value Fields
 *
 * Provides:
 * 1. Double-headed horizontal resize cursor (cursor-ew-resize) on all numeric inputs.
 * 2. Click-and-drag horizontally to smoothly increase or decrease the value:
 *    - Dragging right increases value.
 *    - Dragging left decreases value.
 *    - Holding Shift = 10x step (fast scrub).
 *    - Holding Alt/Ctrl = 0.1x step (fine micro-adjustment).
 * 3. Normal single click (<3px move) preserves standard text editing and typing.
 * 4. Zero lag: throttled with requestAnimationFrame and pointer capture.
 * 5. React synthetic onChange event compatibility.
 */

function getPrecision(stepVal: number): number {
  if (!Number.isFinite(stepVal)) return 0;
  const str = String(stepVal);
  if (str.includes('.')) {
    return str.split('.')[1].length;
  }
  return 0;
}

let isInitialized = false;

export function initUniversalNumberScrubber(): () => void {
  if (typeof window === 'undefined' || isInitialized) {
    return () => {};
  }
  isInitialized = true;

  let activeInput: HTMLInputElement | null = null;
  let startX = 0;
  let startY = 0;
  let startValue = 0;
  let isDragging = false;
  let animationFrameId: number | null = null;
  let step = 1;
  let min = -Infinity;
  let max = Infinity;
  let precision = 0;
  let pointerId: number | null = null;
  const PIXELS_PER_STEP = 4; // 4px drag per step

  const handlePointerDown = (e: PointerEvent) => {
    // Only primary mouse button (left-click) or single touch
    if (e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (!target) return;

    const input = target.closest('input[type="number"], input.scrubbable-value, [data-scrub="true"]') as HTMLInputElement | null;
    if (!input || input.disabled || input.readOnly) return;

    // Check if user clicked on native spinners on right side
    const rect = input.getBoundingClientRect();
    const isSpinnerArea = e.clientX > rect.right - 18;
    if (isSpinnerArea) return; // let native spinner operate

    activeInput = input;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;

    const parsedVal = parseFloat(input.value);
    startValue = Number.isFinite(parsedVal) ? parsedVal : 0;

    const stepAttr = input.getAttribute('step');
    step = stepAttr && stepAttr !== 'any' ? parseFloat(stepAttr) || 1 : 1;
    precision = getPrecision(step);

    const minAttr = input.getAttribute('min');
    min = minAttr !== null && minAttr !== '' ? parseFloat(minAttr) : -Infinity;

    const maxAttr = input.getAttribute('max');
    max = maxAttr !== null && maxAttr !== '' ? parseFloat(maxAttr) : Infinity;

    isDragging = false;

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!activeInput) return;

    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;

    // If moved more than 3px horizontally, activate scrub dragging
    if (!isDragging) {
      if (Math.abs(deltaX) > 3) {
        isDragging = true;
        document.body.classList.add('is-scrubbing');
        try {
          if (pointerId !== null) {
            activeInput.setPointerCapture(pointerId);
          }
        } catch {
          // ignore if setPointerCapture not supported
        }
      } else if (Math.abs(deltaY) > 8) {
        // Likely vertical scrolling, cancel scrub
        cleanup();
        return;
      }
    }

    if (isDragging) {
      e.preventDefault();

      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }

      animationFrameId = requestAnimationFrame(() => {
        if (!activeInput) return;

        let multiplier = 1;
        if (e.shiftKey) multiplier = 10;
        else if (e.altKey || e.ctrlKey) multiplier = 0.1;

        // Calculate steps moved
        const rawSteps = deltaX / PIXELS_PER_STEP;
        let deltaVal = rawSteps * step * multiplier;

        let nextValue = startValue + deltaVal;

        // Clamp to min/max
        if (nextValue < min) nextValue = min;
        if (nextValue > max) nextValue = max;

        // Format according to precision
        let formattedValue: string;
        if (precision > 0) {
          formattedValue = nextValue.toFixed(precision);
        } else if (multiplier < 1) {
          formattedValue = nextValue.toFixed(1);
        } else {
          formattedValue = String(Math.round(nextValue));
        }

        // Set value via native setter to trigger React synthetic onChange
        const prototypeSetter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value'
        )?.set;

        if (prototypeSetter) {
          prototypeSetter.call(activeInput, formattedValue);
        } else {
          activeInput.value = formattedValue;
        }

        // Dispatch input and change events
        activeInput.dispatchEvent(new Event('input', { bubbles: true }));
        activeInput.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
  };

  const handlePointerUp = (e: PointerEvent) => {
    if (activeInput && isDragging) {
      e.preventDefault();
      e.stopPropagation();

      // Suppress standard click event that follows pointerup
      const suppressClick = (clickEvent: MouseEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        window.removeEventListener('click', suppressClick, true);
      };
      window.addEventListener('click', suppressClick, true);
      setTimeout(() => window.removeEventListener('click', suppressClick, true), 100);
    }

    cleanup();
  };

  const cleanup = () => {
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    if (activeInput && pointerId !== null) {
      try {
        activeInput.releasePointerCapture(pointerId);
      } catch {
        // ignore
      }
    }

    document.body.classList.remove('is-scrubbing');
    activeInput = null;
    pointerId = null;
    isDragging = false;

    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
    window.removeEventListener('pointercancel', handlePointerUp);
  };

  document.addEventListener('pointerdown', handlePointerDown, { capture: true });

  return () => {
    cleanup();
    document.removeEventListener('pointerdown', handlePointerDown, { capture: true });
    isInitialized = false;
  };
}
