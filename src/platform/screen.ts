import type { LoadResult } from '../storage/repo';

export type Screen = 'installGuide' | 'corrupt' | 'setup' | 'main';

export function screenFor(load: LoadResult, installGuide: boolean): Screen {
  if (load.status === 'corrupt') {
    return 'corrupt';
  }

  if (load.status === 'ok') {
    return 'main';
  }

  return installGuide ? 'installGuide' : 'setup';
}
