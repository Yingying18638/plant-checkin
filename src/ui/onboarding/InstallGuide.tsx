import { AppleTree } from '../scenes/AppleTree';

const INSTALL_STEPS = [
  { icon: '⬆️', text: '點畫面下方的「分享」按鈕' },
  { icon: '➕', text: '往下找到「加入主畫面」' },
  { icon: '🍎', text: '回到主畫面，點「種蘋果」圖示打開' },
];

export function InstallGuide() {
  return (
    <div className="onboarding">
      <svg viewBox="-60 -130 120 140" className="onboarding-plant" aria-hidden="true">
        <AppleTree stage="sprout" health="healthy" size="pot" />
      </svg>
      <h1 className="onboarding-title">先把小蘋果搬到主畫面</h1>
      <p className="onboarding-text">
        在 iPhone 上，從主畫面打開才能好好保存你的樹。直接在 Safari 裡種，一週沒來可能會被清掉。
      </p>
      <ol className="install-steps">
        {INSTALL_STEPS.map(({ icon, text }, index) => (
          <li key={text} className="install-step">
            <span className="install-step-number">{index + 1}</span>
            <span className="install-step-icon" aria-hidden="true">
              {icon}
            </span>
            {text}
          </li>
        ))}
      </ol>
    </div>
  );
}
