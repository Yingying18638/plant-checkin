import { formatISO, parseISO } from 'date-fns';

import { addDays, toDayKey } from './dates';
import { deadlineTimeFor, isOnTime } from './deadline';
import { HARVEST_DAYS, stageForDays, TRANSPLANT_DAYS } from './growth';
import { cumulativeDays, currentTree } from './treeHealth';
import type { AppData, StageId, Tree } from './types';

export type ButtonState =
  | { kind: 'ready'; deadline: string }
  | { kind: 'done'; at: Date }
  | { kind: 'missed'; nextDeadline: string }
  | { kind: 'dead' };

export type CheckInEvent =
  | { type: 'stageUp'; stage: StageId }
  | { type: 'transplant' }
  | { type: 'harvest'; treeNumber: number };

const DEFAULT_NEW_ID = () => crypto.randomUUID();

function plantTree(number: number, now: Date, newId: () => string): Tree {
  return { id: newId(), number, species: 'apple', plantedAt: formatISO(now), status: 'growing' };
}

export function createInitialData(deadline: string, now: Date, newId: () => string = DEFAULT_NEW_ID): AppData {
  return {
    schemaVersion: 1,
    deadlineChanges: [{ time: deadline, effectiveFrom: toDayKey(now) }],
    checkIns: [],
    trees: [plantTree(1, now, newId)],
  };
}

/** Expects data already passed through `settleTrees`, so a death is visible here. */
export function buttonState(data: AppData, now: Date): ButtonState {
  const today = toDayKey(now);

  if (currentTree(data).status === 'dead') {
    return { kind: 'dead' };
  }

  const todayCheckIn = data.checkIns.find((checkIn) => toDayKey(parseISO(checkIn.at)) === today);

  if (todayCheckIn) {
    return { kind: 'done', at: parseISO(todayCheckIn.at) };
  }

  if (!isOnTime(now, data.deadlineChanges)) {
    return { kind: 'missed', nextDeadline: deadlineTimeFor(data.deadlineChanges, addDays(today, 1)) };
  }

  return { kind: 'ready', deadline: deadlineTimeFor(data.deadlineChanges, today) };
}

export function performCheckIn(
  data: AppData,
  now: Date,
  newId: () => string = DEFAULT_NEW_ID,
): { data: AppData; events: CheckInEvent[] } {
  const state = buttonState(data, now);

  if (state.kind !== 'ready') {
    throw new Error(`Cannot check in while the button is ${state.kind}`);
  }

  const tree = currentTree(data);
  const daysBefore = cumulativeDays(data, tree.id);
  const days = daysBefore + 1;
  const checkIns = [...data.checkIns, { id: newId(), at: formatISO(now), treeId: tree.id }];

  if (days >= HARVEST_DAYS) {
    const harvestedTree: Tree = { ...tree, status: 'harvested', harvestedAt: formatISO(now) };
    const trees = [...data.trees.slice(0, -1), harvestedTree, plantTree(tree.number + 1, now, newId)];

    return { data: { ...data, checkIns, trees }, events: [{ type: 'harvest', treeNumber: tree.number }] };
  }

  const stageBefore = stageForDays(daysBefore);
  const stageAfter = stageForDays(days);
  const events: CheckInEvent[] = [];

  if (stageAfter.id !== stageBefore.id) {
    events.push({ type: 'stageUp', stage: stageAfter.id });
  }

  if (days === TRANSPLANT_DAYS) {
    events.push({ type: 'transplant' });
  }

  return { data: { ...data, checkIns }, events };
}

export function replant(data: AppData, now: Date, newId: () => string = DEFAULT_NEW_ID): AppData {
  const tree = currentTree(data);

  if (tree.status !== 'dead') {
    throw new Error('Only a dead tree can be replanted');
  }

  return { ...data, trees: [...data.trees, plantTree(tree.number + 1, now, newId)] };
}
