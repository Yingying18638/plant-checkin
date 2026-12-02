import { lazy, Suspense } from 'react';

import { App } from './App';

const Gallery = import.meta.env.DEV
  ? lazy(() => import('./dev/Gallery').then((module) => ({ default: module.Gallery })))
  : null;

const showGallery = new URLSearchParams(window.location.search).has('gallery');

export function Root() {
  if (!Gallery || !showGallery) {
    return <App />;
  }

  return (
    <Suspense fallback={null}>
      <Gallery />
    </Suspense>
  );
}
