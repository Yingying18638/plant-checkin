import { describe, expect, it } from 'vitest';

import { makeData } from '../test/fixtures';
import { screenFor } from './screen';

describe('screenFor', () => {
  it('asks a new iOS browser user to install first, others to set up', () => {
    expect(screenFor({ status: 'empty' }, true)).toBe('installGuide');
    expect(screenFor({ status: 'empty' }, false)).toBe('setup');
  });

  it('shows corrupt data before anything else', () => {
    expect(screenFor({ status: 'corrupt', raw: 'x' }, true)).toBe('corrupt');
    expect(screenFor({ status: 'corrupt', raw: 'x' }, false)).toBe('corrupt');
  });

  it('opens the app when there is data, even in an iOS browser', () => {
    expect(screenFor({ status: 'ok', data: makeData() }, true)).toBe('main');
  });
});
