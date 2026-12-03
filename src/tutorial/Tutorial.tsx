import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { App } from '../App';
import type { DeviceEnv } from '../platform/installGuide';
import type { AppEvent } from '../state/useAppData';
import { MemoryStorage } from '../storage/MemoryStorage';
import { createLocalStorageRepo } from '../storage/repo';
import { WATERING_DURATION_MS } from '../ui/home/watering';
import { Toast } from '../ui/Toast';
import { type Sandbox, skipUntilMissed, stageUpLabel, startSandbox, waterUntil } from './fastForward';
import { advanceTour, type Prep, shouldWaitForWatering, STEPS, type TourState } from './steps';
import { TourOverlay } from './TourOverlay';

type TutorialProps = {
  /** Where the finish card sends the user: first-time visitors go on to set up their own tree. */
  returnTo: 'setup' | 'app';
  onDone(): void;
};

/** The tutorial always runs as the installed app, so the iOS install guide never interrupts it. */
const TUTORIAL_ENV: DeviceEnv = {
  userAgent: 'tutorial',
  platform: 'tutorial',
  maxTouchPoints: 0,
  navigatorStandalone: true,
  displayModeStandalone: true,
};

const FIRST_STEP: TourState = { index: 0, phase: 'main' };

function applyPrep(sandbox: Sandbox, prep: Prep): Sandbox {
  return prep.kind === 'water'
    ? waterUntil(sandbox, prep.days, { stopBeforeNextWatering: prep.stopBeforeNextWatering })
    : skipUntilMissed(sandbox, prep.missed);
}

const noop = () => {};

const REPLAY_FINISH_TEXT = '剛剛那棵是教學用的，你自己的樹都還好好的。';

/** Runs the real app on an in-memory tutorial tree, with the tour laid over it. */
export function Tutorial({ returnTo, onDone }: TutorialProps) {
  const repo = useMemo(() => createLocalStorageRepo(new MemoryStorage()), []);

  const [now, setNow] = useState(() => {
    const sandbox = startSandbox(new Date());

    repo.save(sandbox.data);

    return sandbox.now;
  });
  const [tour, setTour] = useState<TourState>(FIRST_STEP);
  const [appKey, setAppKey] = useState(0);
  const [stageNote, setStageNote] = useState<string>();

  const step = STEPS[tour.index];
  const clock = useCallback(() => now, [now]);

  const nowRef = useRef(now);

  // keep the latest clock for the prep below, which must not rerun when the clock moves
  useLayoutEffect(() => {
    nowRef.current = now;
  }, [now]);

  // fast-forward before the step shows, then remount the app on the moved data and clock
  useLayoutEffect(() => {
    const load = repo.load();

    if (!step.prep || load.status !== 'ok') {
      return;
    }

    const moved = step.prep.reduce(applyPrep, { data: load.data, now: nowRef.current });
    const grownInto = step.announcesStage ? stageUpLabel(load.data, moved.data) : null;

    repo.save(moved.data);
    setNow(moved.now);
    setAppKey((key) => key + 1);

    if (grownInto) {
      setStageNote(`🌱 長成${grownInto}了！`);
    }
  }, [step, repo]);

  const stepRef = useRef(step);

  // the event handler below reads the step it was sent from
  useLayoutEffect(() => {
    stepRef.current = step;
  }, [step]);

  const handleEvent = useCallback((event: AppEvent) => {
    const advance = () => setTour((state) => advanceTour(state, event));

    if (shouldWaitForWatering(stepRef.current, event)) {
      window.setTimeout(advance, WATERING_DURATION_MS);
      return;
    }

    advance();
  }, []);

  const handleStageNoteClose = useCallback(() => setStageNote(undefined), []);
  const handleNext = useCallback(() => setTour((state) => advanceTour(state, { type: 'next' })), []);

  const handleRestart = () => {
    const sandbox = startSandbox(new Date());

    repo.save(sandbox.data);
    setNow(sandbox.now);
    setTour(FIRST_STEP);
    setAppKey((key) => key + 1);
  };

  const isFinish = step.id === 'finish';
  const afterNote = tour.phase === 'after' ? step.after : undefined;

  const finishCard = (
    <>
      <p className="tour-card-emoji">🎉</p>
      <h2 className="tour-card-title">教學結束！</h2>
      <p className="tour-card-text">{returnTo === 'setup' ? step.text : REPLAY_FINISH_TEXT}</p>
      <button type="button" className="check-button check-button--primary" onClick={onDone}>
        {returnTo === 'setup' ? '設定最晚澆水時間' : '回到我的樹'}
      </button>
      <button type="button" className="text-button" onClick={handleRestart}>
        再看一次
      </button>
    </>
  );

  return (
    <>
      <App
        key={appKey}
        repo={repo}
        env={TUTORIAL_ENV}
        clock={clock}
        tab={step.tab}
        onTabChange={noop}
        sandbox
        onEvent={handleEvent}
      />
      <TourOverlay
        target={isFinish ? null : (afterNote?.target ?? step.target)}
        text={afterNote?.text ?? step.text}
        hint={afterNote ? undefined : step.hint}
        stepNumber={tour.index + 1}
        stepCount={STEPS.length}
        nextLabel={afterNote ? undefined : step.nextLabel}
        onNext={afterNote || step.advanceOn === 'next' ? handleNext : undefined}
        onSkip={onDone}
        card={isFinish ? finishCard : undefined}
        isHidden={tour.phase === 'celebrating'}
        layoutKey={appKey}
      />
      {stageNote && <Toast message={stageNote} onClose={handleStageNoteClose} />}
    </>
  );
}
