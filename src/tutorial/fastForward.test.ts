import { describe, expect, it } from 'vitest';

import { buttonState, performCheckIn } from '../domain/checkIn';
import { cumulativeDays, currentTree, healthFor, missedStreak, settleTrees } from '../domain/treeHealth';
import { local } from '../test/time';
import { type Sandbox, skipUntilMissed, stageUpLabel, startSandbox, waterUntil } from './fastForward';

function waterNow(sandbox: Sandbox) {
  const { data, events } = performCheckIn(sandbox.data, sandbox.now);

  return { sandbox: { data, now: sandbox.now }, events };
}

function treeDays(sandbox: Sandbox) {
  return cumulativeDays(sandbox.data, currentTree(sandbox.data).id);
}

describe('startSandbox', () => {
  it('plants a tutorial tree today at 09:00 with a 23:59 deadline, ready to water', () => {
    const sandbox = startSandbox(local('2026-12-02 15:00:00'));

    expect(sandbox.now).toEqual(local('2026-12-02 09:00:00'));
    expect(sandbox.data.deadlineChanges).toEqual([{ time: '23:59', effectiveFrom: '2026-12-02' }]);
    expect(buttonState(sandbox.data, sandbox.now).kind).toBe('ready');
  });
});

describe('a whole tutorial run', () => {
  const watered = waterNow(startSandbox(local('2026-12-02 15:00:00'))).sandbox;

  it('grows to day 3 and stays on that day, already watered', () => {
    const grown = waterUntil(watered, 3, { stopBeforeNextWatering: false });

    expect(treeDays(grown)).toBe(3);
    expect(grown.now).toEqual(local('2026-12-04 09:00:00'));
    expect(buttonState(grown.data, grown.now).kind).toBe('done');
  });

  it('stops the morning after day 20, so the user can water the transplant', () => {
    const before = waterUntil(watered, 20, { stopBeforeNextWatering: true });

    expect(treeDays(before)).toBe(20);
    expect(before.now).toEqual(local('2026-12-22 08:00:00'));
    expect(buttonState(before.data, before.now).kind).toBe('ready');
    expect(waterNow(before).events).toContainEqual({ type: 'transplant' });
  });

  it('stops the morning after day 59, so the user can water the harvest', () => {
    const before = waterUntil(watered, 59, { stopBeforeNextWatering: true });

    expect(treeDays(before)).toBe(59);
    expect(buttonState(before.data, before.now).kind).toBe('ready');
    expect(waterNow(before).events).toEqual([{ type: 'harvest', treeNumber: 1 }]);
  });

  it('lets the second tree miss exactly 3 days, then exactly 5', () => {
    const harvested = waterNow(waterUntil(watered, 59, { stopBeforeNextWatering: true })).sandbox;
    const seedling = waterUntil(harvested, 8, { stopBeforeNextWatering: false });
    const wilting = skipUntilMissed(seedling, 3);

    expect(currentTree(wilting.data).number).toBe(2);
    expect(treeDays(seedling)).toBe(8);
    expect(missedStreak(wilting.data, wilting.now)).toBe(3);
    expect(healthFor(missedStreak(wilting.data, wilting.now))).toBe('wilting');

    const dead = skipUntilMissed(wilting, 5);

    expect(currentTree(settleTrees(dead.data, dead.now)).status).toBe('dead');
  });
});

describe('stageUpLabel', () => {
  const watered = waterNow(startSandbox(local('2026-12-02 15:00:00'))).sandbox;

  it('names the stage a fast-forward grew the tree into', () => {
    expect(stageUpLabel(watered.data, waterUntil(watered, 3, { stopBeforeNextWatering: false }).data)).toBe('發芽');
  });

  it('says nothing when the stage did not change', () => {
    expect(stageUpLabel(watered.data, waterUntil(watered, 2, { stopBeforeNextWatering: false }).data)).toBeNull();
    expect(stageUpLabel(watered.data, skipUntilMissed(watered, 3).data)).toBeNull();
  });
});
