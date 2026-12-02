import { format, parseISO } from 'date-fns';

import { stageForDays } from '../../domain/growth';
import { cumulativeDays, currentTree, healthFor, missedStreak } from '../../domain/treeHealth';
import type { AppData, Health, StageId } from '../../domain/types';
import { treeName } from '../../platform/labels';

export type YardTree =
  | { kind: 'harvested'; id: string; name: string; plantedLabel: string; harvestedLabel: string; days: number }
  | { kind: 'growing'; id: string; name: string; stage: StageId; health: Health; days: number };

const DATE_LABEL_FORMAT = 'yyyy/MM/dd';

/** Harvested trees oldest first, then the current tree once it has been transplanted. */
export function yardTrees(data: AppData, now: Date): YardTree[] {
  const harvested: YardTree[] = data.trees
    .filter((tree) => tree.status === 'harvested')
    .map((tree) => ({
      kind: 'harvested',
      id: tree.id,
      name: treeName(tree),
      plantedLabel: format(parseISO(tree.plantedAt), DATE_LABEL_FORMAT),
      harvestedLabel: format(parseISO(tree.harvestedAt ?? tree.plantedAt), DATE_LABEL_FORMAT),
      days: cumulativeDays(data, tree.id),
    }));

  const tree = currentTree(data);
  const days = cumulativeDays(data, tree.id);
  const stage = stageForDays(days);
  const isInYard = tree.status === 'growing' && stage.location === 'yard';

  if (!isInYard) {
    return harvested;
  }

  return [
    ...harvested,
    { kind: 'growing', id: tree.id, name: treeName(tree), stage: stage.id, health: healthFor(missedStreak(data, now)), days },
  ];
}
