import { lazy, Suspense, useMemo } from 'react';

import { readDeviceEnv } from './platform/installGuide';
import { type AppDataRepo, createLocalStorageRepo } from './storage/repo';
import { AppWithTutorial } from './tutorial/AppWithTutorial';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { LoadingScreen } from './ui/LoadingScreen';

const Gallery = import.meta.env.DEV
  ? lazy(() => import('./dev/Gallery').then((module) => ({ default: module.Gallery })))
  : null;

/** The scenario switcher is a development tool; the public site teaches through the tutorial instead. */
const DemoApp = import.meta.env.DEV
  ? lazy(() => import('./demo/DemoApp').then((module) => ({ default: module.DemoApp })))
  : null;

const searchParams = new URLSearchParams(window.location.search);

function RoutedPage({ repo }: { repo: AppDataRepo }) {
  const env = useMemo(() => readDeviceEnv(), []);

  if (Gallery && searchParams.has('gallery')) {
    return <Gallery />;
  }

  if (DemoApp && searchParams.has('demo')) {
    return <DemoApp />;
  }

  return <AppWithTutorial repo={repo} env={env} />;
}

export function Root() {
  const repo = useMemo(() => createLocalStorageRepo(window.localStorage), []);

  return (
    <ErrorBoundary repo={repo}>
      <Suspense
        fallback={
          <div className="app-shell">
            <LoadingScreen />
          </div>
        }
      >
        <RoutedPage repo={repo} />
      </Suspense>
    </ErrorBoundary>
  );
}
