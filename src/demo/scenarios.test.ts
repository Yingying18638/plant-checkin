import { describe, expect, it } from 'vitest';

import { buttonState, performCheckIn } from '../domain/checkIn';
import { unlockedDecorations } from '../domain/decorations';
import { currentTree, settleTrees } from '../domain/treeHealth';
import type { AppData } from '../domain/types';
import { parseBackup } from '../storage/backup';
import { local } from '../test/time';
import { homeView } from '../ui/home/homeView';
import { buildScenario, SCENARIOS, type ScenarioId } from './scenarios';

const now = local('2026-12-02 12:00:00');

function loadScenario(id: ScenarioId): AppData {
  const setup = buildScenario(id, now);

  if (setup.kind !== 'app' || setup.stored === null) {
    throw new Error(`${id} has no stored data`);
  }

  const parsed = parseBackup(setup.stored);

  if (!parsed.ok) {
    throw new Error(`${id} stored invalid data: ${parsed.reason}`);
  }

  return settleTrees(parsed.data, now);
}

describe('buildScenario', () => {
  it('builds every listed scenario, and every stored one passes the backup checks', () => {
    SCENARIOS.forEach(({ id }) => {
      const setup = buildScenario(id, now);

      if (setup.kind === 'app' && setup.stored !== null && id !== 'corrupt') {
        expect(parseBackup(setup.stored).ok).toBe(true);
      }
    });
  });

  it('shows each growth stage ready to water', () => {
    expect(homeView(loadScenario('seed'), now)).toMatchObject({ scene: { kind: 'pot', stage: 'seed' }, button: { variant: 'primary' } });
    expect(homeView(loadScenario('sprout'), now).scene).toMatchObject({ stage: 'sprout' });
    expect(homeView(loadScenario('seedling'), now).scene).toMatchObject({ stage: 'seedling' });
    expect(homeView(loadScenario('young'), now).scene).toMatchObject({ kind: 'yard', stage: 'young' });
    expect(homeView(loadScenario('blossom'), now).scene).toMatchObject({ kind: 'yard', stage: 'blossom' });
  });

  it('sets up the check-ins that transplant and harvest', () => {
    expect(performCheckIn(loadScenario('beforeTransplant'), now).events).toContainEqual({ type: 'transplant' });
    expect(performCheckIn(loadScenario('beforeHarvest'), now).events).toEqual([{ type: 'harvest', treeNumber: 1 }]);
  });

  it('fills the yard with three harvested trees and every decoration', () => {
    const data = loadScenario('fullYard');

    expect(homeView(data, now).scene).toMatchObject({ kind: 'yard', harvestedCount: 3 });
    expect(unlockedDecorations(data)).toContain('yardLights');
    expect(currentTree(data).number).toBe(4);
  });

  it('covers today being watered, missed, wilting, severe and dead', () => {
    expect(buttonState(loadScenario('doneToday'), now).kind).toBe('done');
    expect(buttonState(loadScenario('missedToday'), now)).toEqual({ kind: 'missed', nextDeadline: '23:59' });
    expect(homeView(loadScenario('wilting'), now).scene).toMatchObject({ health: 'wilting' });
    expect(homeView(loadScenario('severe'), now).scene).toMatchObject({ health: 'severe' });
    expect(currentTree(loadScenario('dead')).status).toBe('dead');
  });

  it('describes the screens that have no tree yet', () => {
    expect(buildScenario('firstRun', now)).toEqual({ kind: 'app', stored: null, iosBrowser: false });
    expect(buildScenario('installGuide', now)).toEqual({ kind: 'app', stored: null, iosBrowser: true });
    expect(buildScenario('corrupt', now)).toMatchObject({ kind: 'app', stored: '{"oops"' });
    expect(buildScenario('loading', now)).toEqual({ kind: 'loading' });
    expect(buildScenario('error', now)).toMatchObject({ kind: 'error' });
  });
});
