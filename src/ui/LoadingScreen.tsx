import { AppleTree } from './scenes/AppleTree';

export function LoadingScreen() {
  return (
    <div className="status-screen" role="status">
      <svg viewBox="-60 -110 120 120" className="loading-plant" aria-hidden="true">
        <AppleTree stage="sprout" health="healthy" size="pot" />
      </svg>
      <p className="status-title">小蘋果準備中…</p>
    </div>
  );
}
