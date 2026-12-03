export type Rect = { top: number; left: number; width: number; height: number };

const GAP = 12;

const BOTTOM_MARGIN = 16;

/** Room taken by the progress bar along the top of the screen. */
const TOP_MARGIN = 56;

/** Below the target if it fits, else above it, else pinned to the bottom of the screen. */
export function placeBubble(
  target: Rect,
  viewport: { width: number; height: number },
  bubbleHeight: number,
): { top: number; side: 'below' | 'above' } {
  const belowTop = target.top + target.height + GAP;

  if (belowTop + bubbleHeight <= viewport.height - BOTTOM_MARGIN) {
    return { top: belowTop, side: 'below' };
  }

  const aboveTop = target.top - GAP - bubbleHeight;

  if (aboveTop >= TOP_MARGIN) {
    return { top: aboveTop, side: 'above' };
  }

  return { top: viewport.height - BOTTOM_MARGIN - bubbleHeight, side: 'below' };
}

const HINT_ARROW_MAP: Record<'below' | 'above', string> = {
  below: '👆',
  above: '👇',
};

/** The tap hint points from the bubble towards the lit target. */
export function hintArrow(side: 'below' | 'above'): string {
  return HINT_ARROW_MAP[side];
}
