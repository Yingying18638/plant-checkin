import { lazy, Suspense, useMemo } from 'react';

import { App } from './App';
import { readDeviceEnv } from './platform/installGuide';
import { type AppDataRepo, createLocalStorageRepo } from './storage/repo';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { LoadingScreen } from './ui/LoadingScreen';

const Gallery = import.meta.env.DEV
  ? lazy(() => import('./dev/Gallery').then((module) => ({ default: module.Gallery })))
  : null;

const DemoApp = lazy(() => import('./demo/DemoApp').then((module) => ({ default: module.DemoApp })));

const searchParams = new URLSearchParams(window.location.search);

function RoutedPage({ repo }: { repo: AppDataRepo }) {
  const env = useMemo(() => readDeviceEnv(), []);

  if (Gallery && searchParams.has('gallery')) {
    return <Gallery />;
  }

  if (searchParams.has('demo')) {
    return <DemoApp />;
  }

  return <App repo={repo} env={env} />;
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
