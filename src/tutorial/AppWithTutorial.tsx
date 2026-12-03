import { useState } from 'react';

import { App } from '../App';
import type { DeviceEnv } from '../platform/installGuide';
import type { AppDataRepo } from '../storage/repo';
import { Tutorial } from './Tutorial';

type AppWithTutorialProps = {
  repo: AppDataRepo;
  env: DeviceEnv;
};

/** The real app, with the welcome card and the tutorial it can hand over to. */
export function AppWithTutorial({ repo, env }: AppWithTutorialProps) {
  const [tutorialReturnTo, setTutorialReturnTo] = useState<'setup' | 'app' | null>(null);
  const [isWelcomeDone, setIsWelcomeDone] = useState(false);

  if (tutorialReturnTo) {
    return (
      <Tutorial
        returnTo={tutorialReturnTo}
        onDone={() => {
          setIsWelcomeDone(true);
          setTutorialReturnTo(null);
        }}
      />
    );
  }

  return (
    <App
      repo={repo}
      env={env}
      welcome={isWelcomeDone ? null : { onStartTutorial: () => setTutorialReturnTo('setup') }}
      onStartTutorial={() => setTutorialReturnTo('app')}
    />
  );
}
