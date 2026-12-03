import { formatISO, set } from 'date-fns';

import { addDays, dayStart, toDayKey } from '../domain/dates';
import { HARVEST_DAYS } from '../domain/growth';
import type { AppData, CheckIn, DayKey, Tree } from '../domain/types';
import { exportBackup } from '../storage/backup';

export type ScenarioId =
  | 'seed'
  | 'sprout'
  | 'seedling'
  | 'beforeTransplant'
  | 'young'
  | 'blossom'
  | 'beforeHarvest'
  | 'fullYard'
  | 'doneToday'
  | 'missedToday'
  | 'wilting'
  | 'severe'
  | 'dead'
  | 'firstRun'
  | 'installGuide'
  | 'corrupt'
  | 'loading'
  | 'error';

export type Scenario = { id: ScenarioId; group: string; label: string };

export type ScenarioSetup =
  | { kind: 'app'; stored: string | null; iosBrowser: boolean }
  | { kind: 'loading' }
  | { kind: 'error'; stored: string };

export const SCENARIOS: Scenario[] = [
  { id: 'seed', group: '成長階段', label: '種子（剛種下）' },
  { id: 'sprout', group: '成長階段', label: '發芽' },
  { id: 'seedling', group: '成長階段', label: '小苗' },
  { id: 'beforeTransplant', group: '成長階段', label: '樹苗（今天澆就移植）' },
  { id: 'young', group: '成長階段', label: '院子裡的小樹' },
  { id: 'blossom', group: '成長階段', label: '開花' },
  { id: 'beforeHarvest', group: '成長階段', label: '結果（今天澆就採收）' },
  { id: 'fullYard', group: '成長階段', label: '院子已有 3 棵' },
  { id: 'doneToday', group: '今天的按鈕', label: '今天已簽到' },
  { id: 'missedToday', group: '今天的按鈕', label: '今天錯過了' },
  { id: 'wilting', group: '沒澆水', label: '枯萎（3 天沒澆）' },
  { id: 'severe', group: '沒澆水', label: '嚴重枯萎（4 天沒澆）' },
  { id: 'dead', group: '沒澆水', label: '枯死了（5 天沒澆）' },
  { id: 'firstRun', group: '特殊畫面', label: '第一次打開' },
  { id: 'installGuide', group: '特殊畫面', label: 'iPhone 加到主畫面' },
  { id: 'corrupt', group: '特殊畫面', label: '資料損壞' },
  { id: 'loading', group: '特殊畫面', label: '載入中' },
  { id: 'error', group: '特殊畫面', label: '錯誤畫面' },
];

type GrowOptions = {
  /** Check-ins already credited to the current tree. */
  days: number;
  /** Closed days without a check-in, ending yesterday. */
  missed?: number;
  harvested?: number;
  wateredToday?: boolean;
  /** Today's deadline is moved to 00:00 so the button shows as missed. */
  missedToday?: boolean;
};

const CHECK_IN_TIME = { hours: 8, minutes: 30 };

const DEMO_DEADLINE = '23:59';

function at(day: DayKey, time: { hours: number; minutes: number }): string {
  return formatISO(set(dayStart(day), time));
}

/** Builds a history that reads as if every check-in had been made through the app. */
function growData({ days, missed = 0, harvested = 0, wateredToday = false, missedToday = false }: GrowOptions, now: Date): AppData {
  const today = toDayKey(now);
  const lastDay = wateredToday ? today : addDays(today, -1 - missed);
  const firstDay = days > 0 ? addDays(lastDay, 1 - days) : addDays(today, -missed);
  const startDay = addDays(firstDay, -HARVEST_DAYS * harvested);

  const trees: Tree[] = [];
  const checkIns: CheckIn[] = [];
  let plantedAt = at(startDay, { hours: 0, minutes: 0 });
  let day = startDay;

  const water = (treeId: string, count: number) => {
    for (let index = 0; index < count; index += 1) {
      checkIns.push({ id: `c${checkIns.length + 1}`, at: at(day, CHECK_IN_TIME), treeId });
      day = addDays(day, 1);
    }
  };

  for (let number = 1; number <= harvested; number += 1) {
    const id = `t${number}`;

    water(id, HARVEST_DAYS);

    const harvestedAt = checkIns[checkIns.length - 1].at;

    trees.push({ id, number, species: 'apple', plantedAt, status: 'harvested', harvestedAt });
    plantedAt = harvestedAt;
  }

  const currentId = `t${harvested + 1}`;

  water(currentId, days);
  trees.push({ id: currentId, number: harvested + 1, species: 'apple', plantedAt, status: 'growing' });

  const deadlineChanges = [{ time: DEMO_DEADLINE, effectiveFrom: startDay }];

  if (missedToday) {
    deadlineChanges.push({ time: '00:00', effectiveFrom: today }, { time: DEMO_DEADLINE, effectiveFrom: addDays(today, 1) });
  }

  return { schemaVersion: 1, deadlineChanges, checkIns, trees };
}

const GROW_OPTIONS_MAP: Partial<Record<ScenarioId, GrowOptions>> = {
  seed: { days: 0 },
  sprout: { days: 3 },
  seedling: { days: 8 },
  beforeTransplant: { days: 20 },
  young: { days: 25 },
  blossom: { days: 45 },
  beforeHarvest: { days: 59 },
  fullYard: { days: 45, harvested: 3 },
  doneToday: { days: 8, wateredToday: true },
  missedToday: { days: 8, missedToday: true },
  wilting: { days: 8, missed: 3 },
  severe: { days: 8, missed: 4 },
  dead: { days: 8, missed: 5 },
};

const SPECIAL_SETUP_MAP: Partial<Record<ScenarioId, ScenarioSetup>> = {
  firstRun: { kind: 'app', stored: null, iosBrowser: false },
  installGuide: { kind: 'app', stored: null, iosBrowser: true },
  corrupt: { kind: 'app', stored: '{"oops"', iosBrowser: false },
  loading: { kind: 'loading' },
};

/** The error scenario keeps a tree in storage, so its screen offers the raw-data download. */
const ERROR_SCENARIO_GROWTH: GrowOptions = { days: 8 };

export function buildScenario(id: ScenarioId, now: Date): ScenarioSetup {
  const growOptions = GROW_OPTIONS_MAP[id];

  if (growOptions) {
    return { kind: 'app', stored: exportBackup(growData(growOptions, now)), iosBrowser: false };
  }

  return SPECIAL_SETUP_MAP[id] ?? { kind: 'error', stored: exportBackup(growData(ERROR_SCENARIO_GROWTH, now)) };
}
