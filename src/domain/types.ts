/** Local calendar day, formatted `yyyy-MM-dd`. */
export type DayKey = string;

export type StageId =
  | 'seed'
  | 'sprout'
  | 'seedling'
  | 'sapling'
  | 'young'
  | 'grown'
  | 'blossom'
  | 'fruit'
  | 'harvest';

export type Health = 'healthy' | 'wilting' | 'severe' | 'dead';

export type DecorationId =
  | 'stringLights'
  | 'books'
  | 'vase'
  | 'swing'
  | 'birdhouse'
  | 'picnicMat'
  | 'yardLights';

export type DeadlineChange = {
  /** `HH:mm`, the last minute of the day that still counts as on time. */
  time: string;
  effectiveFrom: DayKey;
};

export type CheckIn = {
  id: string;
  /** `formatISO` output, including the device's UTC offset. */
  at: string;
  treeId: string;
};

export type TreeStatus = 'growing' | 'harvested' | 'dead';

export type Tree = {
  id: string;
  number: number;
  species: 'apple';
  plantedAt: string;
  status: TreeStatus;
  harvestedAt?: string;
  diedAt?: string;
};

/**
 * The whole persisted state.
 *
 * `deadlineChanges` is ordered by `effectiveFrom`, `checkIns` by time, and
 * `trees` by `number`. The last tree is always the current one: either
 * growing, or dead and waiting to be replanted.
 */
export type AppData = {
  schemaVersion: 1;
  deadlineChanges: DeadlineChange[];
  checkIns: CheckIn[];
  trees: Tree[];
};
