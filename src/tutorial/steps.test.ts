import { describe, expect, it } from 'vitest';

import { advanceTour, STEPS, type StepId, type TourState } from './steps';

function at(id: StepId, phase: TourState['phase'] = 'main'): TourState {
  return { index: STEPS.findIndex((step) => step.id === id), phase };
}

describe('STEPS', () => {
  it('follows the designed order and only points at marked elements', () => {
    expect(STEPS.map((step) => step.id)).toEqual([
      'intro', 'water', 'grow', 'transplant', 'harvest', 'wilt', 'dead', 'tourYard', 'tourCalendar', 'tourSettings', 'finish',
    ]);

    const knownTargets = ['scene', 'water-button', 'warning', 'yard-strip', 'calendar-grid', 'settings', null];

    STEPS.forEach((step) => {
      expect(knownTargets).toContain(step.target);
    });
  });
});

describe('advanceTour', () => {
  it('moves on with "next" only on steps that wait for it', () => {
    expect(advanceTour(at('intro'), { type: 'next' })).toEqual(at('water'));
    expect(advanceTour(at('water'), { type: 'next' })).toEqual(at('water'));
  });

  it('waits for a real check-in on the water step', () => {
    expect(advanceTour(at('water'), { type: 'checkedIn', events: [] })).toEqual(at('grow'));
    expect(advanceTour(at('water'), { type: 'replanted' })).toEqual(at('water'));
  });

  it('lets the transplant celebration finish before moving on', () => {
    const celebrating = advanceTour(at('transplant'), { type: 'checkedIn', events: [{ type: 'transplant' }] });

    expect(celebrating).toEqual(at('transplant', 'celebrating'));
    expect(advanceTour(celebrating, { type: 'next' })).toEqual(celebrating);
    expect(advanceTour(celebrating, { type: 'celebrationClosed' })).toEqual(at('harvest'));
  });

  it('shows the after-harvest note before moving on', () => {
    const celebrating = advanceTour(at('harvest'), { type: 'checkedIn', events: [{ type: 'harvest', treeNumber: 1 }] });
    const after = advanceTour(celebrating, { type: 'celebrationClosed' });

    expect(after).toEqual(at('harvest', 'after'));
    expect(advanceTour(after, { type: 'next' })).toEqual(at('wilt'));
  });

  it('waits for the replant on the dead step', () => {
    expect(advanceTour(at('dead'), { type: 'next' })).toEqual(at('dead'));
    expect(advanceTour(at('dead'), { type: 'replanted' })).toEqual(at('tourYard'));
  });

  it('ignores a celebration closing when none was running', () => {
    expect(advanceTour(at('grow'), { type: 'celebrationClosed' })).toEqual(at('grow'));
  });

  it('stays on the last step', () => {
    expect(advanceTour(at('finish'), { type: 'next' })).toEqual(at('finish'));
  });
});
