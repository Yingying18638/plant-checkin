import type { StageId } from './types';

export type Stage = {
  id: StageId;
  minDays: number;
  label: string;
  location: 'pot' | 'yard';
};

export const TRANSPLANT_DAYS = 21;

export const HARVEST_DAYS = 60;

export const STAGES: Stage[] = [
  { id: 'seed', minDays: 0, label: '種子', location: 'pot' },
  { id: 'sprout', minDays: 3, label: '發芽', location: 'pot' },
  { id: 'seedling', minDays: 7, label: '小苗', location: 'pot' },
  { id: 'sapling', minDays: 14, label: '樹苗', location: 'pot' },
  { id: 'young', minDays: TRANSPLANT_DAYS, label: '小樹', location: 'yard' },
  { id: 'grown', minDays: 30, label: '長大', location: 'yard' },
  { id: 'blossom', minDays: 40, label: '開花', location: 'yard' },
  { id: 'fruit', minDays: 50, label: '結果', location: 'yard' },
  { id: 'harvest', minDays: HARVEST_DAYS, label: '採果', location: 'yard' },
];

export function stageForDays(days: number): Stage {
  return STAGES.findLast((stage) => days >= stage.minDays) ?? STAGES[0];
}
