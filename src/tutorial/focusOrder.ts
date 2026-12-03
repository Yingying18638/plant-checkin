/**
 * The next control to focus when Tab cycles inside the tour; focus that has
 * wandered outside (`current` is -1) comes back to the first or last control.
 */
export function nextFocusIndex(current: number, count: number, backwards: boolean): number {
  if (current < 0) {
    return backwards ? count - 1 : 0;
  }

  return (current + (backwards ? -1 : 1) + count) % count;
}
