export type DeviceEnv = {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  /** iOS Safari's own flag for a page opened from the home screen. */
  navigatorStandalone: boolean | undefined;
  displayModeStandalone: boolean;
};

const IOS_USER_AGENT_PATTERN = /iPhone|iPad|iPod/;

/** iPadOS reports itself as a Mac; the touch screen gives it away. */
function isIos(env: DeviceEnv): boolean {
  const isIpadAsMac = env.userAgent.includes('Macintosh') && env.platform === 'MacIntel' && env.maxTouchPoints > 1;

  return IOS_USER_AGENT_PATTERN.test(env.userAgent) || isIpadAsMac;
}

/**
 * iOS keeps the home-screen app's storage apart from Safari's, and may clear
 * Safari's after a week away, so iOS users start from the home screen.
 */
function isStandalone(env: DeviceEnv): boolean {
  return env.navigatorStandalone === true || env.displayModeStandalone;
}

export function needsInstallGuide(env: DeviceEnv): boolean {
  return isIos(env) && !isStandalone(env);
}

/** Elsewhere adding to the home screen is only a convenience, so it is a hint, not a gate. */
export function needsInstallHint(env: DeviceEnv): boolean {
  return !isIos(env) && !isStandalone(env);
}

export function readDeviceEnv(): DeviceEnv {
  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
    navigatorStandalone: (navigator as Navigator & { standalone?: boolean }).standalone,
    displayModeStandalone: window.matchMedia('(display-mode: standalone)').matches,
  };
}
