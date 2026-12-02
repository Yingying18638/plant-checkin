import { format } from 'date-fns';

import { type ButtonState, buttonState, type CheckInEvent } from '../../domain/checkIn';
import { unlockedDecorations } from '../../domain/decorations';
import { stageForDays, STAGES } from '../../domain/growth';
import { currentStreak } from '../../domain/stats';
import { cumulativeDays, currentTree, healthFor, missedStreak } from '../../domain/treeHealth';
import type { AppData, DecorationId, Health, StageId } from '../../domain/types';
import { dateLabel, greeting, treeName } from '../../platform/labels';
import type { ButtonView } from './HomeLayout';

export type HomeScene =
  | { kind: 'pot'; stage: StageId; health: Health }
  | { kind: 'yard'; stage: StageId; health: Health; harvestedCount: number }
  | { kind: 'dead'; treeName: string };

export type HomeView = {
  greeting: string;
  dateLabel: string;
  title: string;
  warning?: string;
  statusLine: string;
  scene: HomeScene;
  button: ButtonView;
  decorations: DecorationId[];
};

export type Celebration =
  | { kind: 'harvest'; treeNumber: number }
  | { kind: 'transplant' }
  | { kind: 'stageUp'; label: string };

const WATER_LABEL = '💧 澆水簽到';

export function buttonView(state: ButtonState): ButtonView {
  switch (state.kind) {
    case 'ready':
      return { label: WATER_LABEL, disabled: false, variant: 'primary', note: `今天 ${state.deadline} 前要澆水` };
    case 'done':
      return { label: `今天 ${format(state.at, 'HH:mm')} 已簽到 ✓`, disabled: true, variant: 'done' };
    case 'missed':
      return { label: WATER_LABEL, disabled: true, variant: 'muted', note: `今天錯過了，明天 ${state.nextDeadline} 前再來` };
    case 'dead':
      return { label: '重新種一顆種子', disabled: false, variant: 'primary' };
  }
}

/** Expects data already passed through `settleTrees`. */
export function homeView(data: AppData, now: Date): HomeView {
  const tree = currentTree(data);
  const days = cumulativeDays(data, tree.id);
  const stage = stageForDays(days);
  const streak = missedStreak(data, now);
  const isDead = tree.status === 'dead';
  const health = healthFor(streak);
  const isWilting = !isDead && (health === 'wilting' || health === 'severe');
  const harvestedCount = data.trees.filter((each) => each.status === 'harvested').length;

  const sceneByLocation: Record<'pot' | 'yard', HomeScene> = {
    pot: { kind: 'pot', stage: stage.id, health },
    yard: { kind: 'yard', stage: stage.id, health, harvestedCount },
  };

  return {
    greeting: greeting(now),
    dateLabel: dateLabel(now),
    title: treeName(tree),
    warning: isWilting ? `已經 ${streak} 天沒澆水了` : undefined,
    statusLine: `第 ${days} 天．${stage.label}．連續 ${currentStreak(data, now)} 天`,
    scene: isDead ? { kind: 'dead', treeName: treeName(tree) } : sceneByLocation[stage.location],
    button: buttonView(buttonState(data, now)),
    decorations: unlockedDecorations(data),
  };
}

/** The one celebration worth showing for a check-in: harvest, then transplant, then a new stage. */
export function celebrationFor(events: CheckInEvent[]): Celebration | null {
  const harvest = events.find((event) => event.type === 'harvest');

  if (harvest) {
    return { kind: 'harvest', treeNumber: harvest.treeNumber };
  }

  if (events.some((event) => event.type === 'transplant')) {
    return { kind: 'transplant' };
  }

  const stageUp = events.find((event) => event.type === 'stageUp');
  const label = STAGES.find((stage) => stage.id === stageUp?.stage)?.label;

  return label ? { kind: 'stageUp', label } : null;
}
