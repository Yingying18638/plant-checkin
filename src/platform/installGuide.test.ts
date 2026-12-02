import { describe, expect, it } from 'vitest';

import { type DeviceEnv, needsInstallGuide, needsInstallHint } from './installGuide';

const iphoneSafari: DeviceEnv = {
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
  platform: 'iPhone',
  maxTouchPoints: 5,
  navigatorStandalone: false,
  displayModeStandalone: false,
};

describe('needsInstallGuide', () => {
  it('guides iPhone Safari users to the home screen first', () => {
    expect(needsInstallGuide(iphoneSafari)).toBe(true);
  });

  it('lets the home-screen app straight in', () => {
    expect(needsInstallGuide({ ...iphoneSafari, navigatorStandalone: true })).toBe(false);
    expect(needsInstallGuide({ ...iphoneSafari, displayModeStandalone: true })).toBe(false);
  });

  it('treats an iPad reporting as a Mac as iOS, but not a real Mac', () => {
    const ipad = { ...iphoneSafari, userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel' };

    expect(needsInstallGuide(ipad)).toBe(true);
    expect(needsInstallGuide({ ...ipad, maxTouchPoints: 0 })).toBe(false);
  });

  it('only reads a touch Mac as an iPad when the user agent says Macintosh', () => {
    const androidOnMacHost = {
      ...iphoneSafari,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)',
      platform: 'MacIntel',
    };

    expect(needsInstallGuide(androidOnMacHost)).toBe(false);
  });

  it('offers a gentle home-screen hint only outside iOS and outside the installed app', () => {
    const android = { ...iphoneSafari, userAgent: 'Mozilla/5.0 (Linux; Android 15)', platform: 'Linux armv8l' };

    expect(needsInstallHint(android)).toBe(true);
    expect(needsInstallHint({ ...android, displayModeStandalone: true })).toBe(false);
    expect(needsInstallHint(iphoneSafari)).toBe(false);
  });

  it('skips the guide on Android', () => {
    expect(
      needsInstallGuide({ ...iphoneSafari, userAgent: 'Mozilla/5.0 (Linux; Android 15)', platform: 'Linux armv8l' }),
    ).toBe(false);
  });
});
