import { describe, expect, it } from 'vitest';

import { performCheckIn } from '../../domain/checkIn';
import { settleTrees } from '../../domain/treeHealth';
import { dailyCheckIns, makeData } from '../../test/fixtures';
import { local } from '../../test/time';
import { buttonView, celebrationFor, homeView } from './homeView';

describe('buttonView', () => {
  it('maps each button state to its label, look and note', () => {
    expect(buttonView({ kind: 'ready', deadline: '10:00' })).toEqual({
      label: '💧 澆水簽到',
      disabled: false,
      variant: 'primary',
      note: '今天 10:00 前要澆水',
    });
    expect(buttonView({ kind: 'done', at: local('2026-12-02 08:42:00') })).toEqual({
      label: '今天 08:42 已簽到 ✓',
      disabled: true,
      variant: 'done',
    });
    expect(buttonView({ kind: 'missed', nextDeadline: '09:30' })).toEqual({
      label: '💧 澆水簽到',
      disabled: true,
      variant: 'muted',
      note: '今天錯過了，明天 09:30 前再來',
    });
    expect(buttonView({ kind: 'dead' })).toEqual({ label: '重新種一顆種子', disabled: false, variant: 'primary' });
  });
});

describe('homeView', () => {
  it('shows a new tree on the windowsill', () => {
    const view = homeView(makeData(), local('2026-12-01 08:30:00'));

    expect(view).toMatchObject({
      title: '小蘋果 #1',
      greeting: '早安 ☀️',
      dateLabel: '12 月 1 日 週二',
      statusLine: '第 0 天．種子．連續 0 天',
      scene: { kind: 'pot', stage: 'seed', health: 'healthy' },
    });
    expect(view.warning).toBeUndefined();
  });

  it('moves to the yard after the transplant and counts harvested trees', () => {
    const harvested = performCheckIn(makeData({ checkIns: dailyCheckIns('2026-12-01', 59) }), local('2027-01-29 09:00:00')).data;
    const view = homeView(harvested, local('2027-01-29 12:00:00'));

    expect(view.title).toBe('小蘋果 #2');
    expect(view.scene).toEqual({ kind: 'pot', stage: 'seed', health: 'healthy' });

    const transplanted = makeData({ checkIns: dailyCheckIns('2026-12-01', 21) });

    expect(homeView(transplanted, local('2026-12-21 12:00:00')).scene).toEqual({
      kind: 'yard',
      stage: 'young',
      health: 'healthy',
      harvestedCount: 0,
    });
  });

  it('warns while the tree is wilting', () => {
    const view = homeView(makeData(), local('2026-12-03 12:00:00'));

    expect(view.warning).toBe('已經 3 天沒澆水了');
    expect(view.scene).toMatchObject({ health: 'wilting' });
  });

  it('shows the dead panel once the tree has died', () => {
    const dead = settleTrees(makeData(), local('2026-12-05 12:00:00'));
    const view = homeView(dead, local('2026-12-05 12:00:00'));

    expect(view.scene).toEqual({ kind: 'dead', treeName: '小蘋果 #1' });
    expect(view.warning).toBeUndefined();
    expect(view.button.label).toBe('重新種一顆種子');
  });
});

describe('celebrationFor', () => {
  it('puts a harvest before a transplant before a stage-up', () => {
    expect(celebrationFor([{ type: 'harvest', treeNumber: 2 }])).toEqual({ kind: 'harvest', treeNumber: 2 });
    expect(celebrationFor([{ type: 'stageUp', stage: 'young' }, { type: 'transplant' }])).toEqual({ kind: 'transplant' });
    expect(celebrationFor([{ type: 'stageUp', stage: 'sprout' }])).toEqual({ kind: 'stageUp', label: '發芽' });
    expect(celebrationFor([])).toBeNull();
  });
});
