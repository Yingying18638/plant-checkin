import { describe, expect, it } from 'vitest';

import { hintArrow, placeBubble } from './placement';

const viewport = { width: 375, height: 812 };

describe('placeBubble', () => {
  it('puts the bubble below a target that leaves room underneath', () => {
    expect(placeBubble({ top: 100, left: 20, width: 300, height: 200 }, viewport, 120)).toEqual({ top: 312, side: 'below' });
  });

  it('puts the bubble above a target near the bottom', () => {
    expect(placeBubble({ top: 650, left: 20, width: 300, height: 60 }, viewport, 120)).toEqual({ top: 518, side: 'above' });
  });

  it('keeps the bubble on screen when the target fills it, clear of the progress bar', () => {
    expect(placeBubble({ top: 60, left: 0, width: 375, height: 700 }, viewport, 120)).toEqual({ top: 676, side: 'below' });
    expect(placeBubble({ top: 150, left: 0, width: 375, height: 600 }, viewport, 120)).toEqual({ top: 676, side: 'below' });
  });
});

describe('hintArrow', () => {
  it('points up at a target above the bubble and down at one below it', () => {
    expect(hintArrow('below')).toBe('👆');
    expect(hintArrow('above')).toBe('👇');
  });
});
