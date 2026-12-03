import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { nextFocusIndex } from './focusOrder';
import { hintArrow, placeBubble, type Rect } from './placement';

type TourOverlayProps = {
  /** The `data-tour` element to light up; null dims everything and centres `card`. */
  target: string | null;
  text?: string;
  hint?: string;
  stepNumber: number;
  stepCount: number;
  nextLabel?: string;
  onNext?(): void;
  onSkip(): void;
  card?: ReactNode;
  /** Hide the mask and bubble but keep the progress bar, e.g. while a celebration is open. */
  isHidden?: boolean;
  /** Changes when the app underneath remounts, so the target is found and scrolled to again at once. */
  layoutKey?: number;
};

const HOLE_PADDING = 6;

const REMEASURE_INTERVAL_MS = 300;

const DEFAULT_BUBBLE_HEIGHT = 140;

function isSameRect(a: Rect | null, b: Rect | null) {
  return a?.top === b?.top && a?.left === b?.left && a?.width === b?.width && a?.height === b?.height;
}

/** Tracks where the target sits on screen; the app may re-render or scroll under the tour. */
function useTargetRect(target: string | null, layoutKey: number): Rect | null {
  const [rect, setRect] = useState<Rect | null>(null);

  useLayoutEffect(() => {
    let scrolledElement: Element | null = null;

    const handleMeasure = () => {
      const element = target ? document.querySelector(`[data-tour="${target}"]`) : null;

      // a remounted app brings a new node scrolled back to the top, so bring each new node into view
      if (element && element !== scrolledElement) {
        element.scrollIntoView({ block: 'center' });
        scrolledElement = element;
      }

      const box = element?.getBoundingClientRect();
      const next = box
        ? {
            top: box.top - HOLE_PADDING,
            left: box.left - HOLE_PADDING,
            width: box.width + HOLE_PADDING * 2,
            height: box.height + HOLE_PADDING * 2,
          }
        : null;

      setRect((previous) => (isSameRect(previous, next) ? previous : next));
    };

    handleMeasure();

    const timer = window.setInterval(handleMeasure, REMEASURE_INTERVAL_MS);
    window.addEventListener('resize', handleMeasure);
    window.addEventListener('scroll', handleMeasure, true);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', handleMeasure);
      window.removeEventListener('scroll', handleMeasure, true);
    };
  }, [target, layoutKey]);

  return rect;
}

function Masks({ hole }: { hole: Rect | null }) {
  if (!hole) {
    return <div className="tour-mask" style={{ inset: 0 }} />;
  }

  const bottom = hole.top + hole.height;
  const right = hole.left + hole.width;

  return (
    <>
      <div className="tour-mask" style={{ top: 0, left: 0, right: 0, height: Math.max(hole.top, 0) }} />
      <div className="tour-mask" style={{ top: bottom, left: 0, right: 0, bottom: 0 }} />
      <div className="tour-mask" style={{ top: hole.top, left: 0, width: Math.max(hole.left, 0), height: hole.height }} />
      <div className="tour-mask" style={{ top: hole.top, left: right, right: 0, height: hole.height }} />
      <div className="tour-ring" style={{ top: hole.top, left: hole.left, width: hole.width, height: hole.height }} />
    </>
  );
}

/** Dims the app except one lit element, which stays tappable; everything else is blocked. */
const FOCUSABLE_SELECTOR = 'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * Keeps keyboard focus on the lit target and the tour's own buttons; masks only
 * stop the pointer, so without this Tab would reach the dimmed app.
 */
function useFocusTrap(overlayRef: React.RefObject<HTMLDivElement | null>, target: string | null, isHidden: boolean, focusKey: unknown) {
  useEffect(() => {
    if (isHidden) {
      return;
    }

    const getAllowed = () => {
      const targetElement = target ? document.querySelector(`[data-tour="${target}"]`) : null;
      const tourControls = [...(overlayRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [])];

      return targetElement instanceof HTMLElement && targetElement.matches(FOCUSABLE_SELECTOR)
        ? [targetElement, ...tourControls]
        : tourControls;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') {
        return;
      }

      const allowed = getAllowed();

      if (allowed.length === 0) {
        return;
      }

      event.preventDefault();
      allowed[nextFocusIndex(allowed.indexOf(document.activeElement as HTMLElement), allowed.length, event.shiftKey)].focus();
    };

    getAllowed()[0]?.focus({ preventScroll: true });
    document.addEventListener('keydown', handleKeyDown, true);

    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [overlayRef, target, isHidden, focusKey]);
}

export function TourOverlay({ target, text, hint, stepNumber, stepCount, nextLabel, onNext, onSkip, card, isHidden = false, layoutKey = 0 }: TourOverlayProps) {
  const rect = useTargetRect(isHidden ? null : target, layoutKey);

  const overlayRef = useRef<HTMLDivElement>(null);
  useFocusTrap(overlayRef, target, isHidden, `${text}-${layoutKey}`);

  const bubbleRef = useRef<HTMLDivElement>(null);
  const [bubbleHeight, setBubbleHeight] = useState(DEFAULT_BUBBLE_HEIGHT);

  // re-measure when the bubble's content changes, so placement uses its real height
  useLayoutEffect(() => {
    const height = bubbleRef.current?.offsetHeight;

    if (height) {
      setBubbleHeight((previous) => (previous === height ? previous : height));
    }
  }, [text, hint, nextLabel, isHidden]);

  const viewport = { width: window.innerWidth, height: window.innerHeight };
  const placement = rect ? placeBubble(rect, viewport, bubbleHeight) : null;
  const bubbleTop = placement?.top ?? (viewport.height - bubbleHeight) / 2;

  return (
    <div ref={overlayRef} className="tour" role="dialog" aria-modal="true" aria-label="教學">
      <div className="tour-bar">
        <span className="tour-dots" aria-label={`第 ${stepNumber} 步，共 ${stepCount} 步`}>
          {Array.from({ length: stepCount }, (_, index) => (
            <i key={index} className={index < stepNumber ? 'tour-dot tour-dot--on' : 'tour-dot'} />
          ))}
        </span>
        <button type="button" className="tour-skip" onClick={onSkip}>
          略過教學
        </button>
      </div>

      {!isHidden && (
        <>
          <Masks hole={target ? rect : null} />
          {card ? (
            <div className="tour-card">{card}</div>
          ) : (
            <div ref={bubbleRef} className="tour-bubble" style={{ top: bubbleTop }}>
              <p className="tour-bubble-text">{text}</p>
              {hint && (
                <p className="tour-bubble-hint">
                  {hintArrow(placement?.side ?? 'below')} {hint}
                </p>
              )}
              {onNext && (
                <div className="tour-bubble-actions">
                  <button type="button" className="tour-next" onClick={onNext}>
                    {nextLabel ?? '下一步'}
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
