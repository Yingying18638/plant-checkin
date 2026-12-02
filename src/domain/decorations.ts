import { cumulativeDays } from './treeHealth';
import type { AppData, DecorationId } from './types';

type Unlock = { id: DecorationId; bestDays?: number; harvestedTrees?: number };

/** Listed in the order they unlock; each stays once earned, whatever happens to later trees. */
const DECORATION_UNLOCKS: Unlock[] = [
  { id: 'stringLights', bestDays: 3 },
  { id: 'books', bestDays: 7 },
  { id: 'vase', bestDays: 14 },
  { id: 'swing', bestDays: 30 },
  { id: 'birdhouse', bestDays: 40 },
  { id: 'picnicMat', harvestedTrees: 1 },
  { id: 'yardLights', harvestedTrees: 3 },
];

export function unlockedDecorations(data: AppData): DecorationId[] {
  const bestDays = Math.max(0, ...data.trees.map((tree) => cumulativeDays(data, tree.id)));
  const harvestedTrees = data.trees.filter((tree) => tree.status === 'harvested').length;

  return DECORATION_UNLOCKS.filter(
    (unlock) =>
      (unlock.bestDays !== undefined && bestDays >= unlock.bestDays) ||
      (unlock.harvestedTrees !== undefined && harvestedTrees >= unlock.harvestedTrees),
  ).map((unlock) => unlock.id);
}
