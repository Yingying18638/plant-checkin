import { AppleTree } from '../scenes/AppleTree';

type WelcomeProps = {
  onStartTutorial(): void;
  onSkip(): void;
};

export function Welcome({ onStartTutorial, onSkip }: WelcomeProps) {
  return (
    <div className="onboarding">
      <svg viewBox="-80 -175 160 190" className="welcome-tree" aria-hidden="true">
        <AppleTree stage="fruit" health="healthy" size="yard" />
      </svg>
      <h1 className="onboarding-title">歡迎來種蘋果！</h1>
      <p className="onboarding-text">每天澆一次水，把一顆種子養成蘋果樹。先花 1 分鐘看看怎麼玩？</p>
      <button type="button" className="check-button check-button--primary" onClick={onStartTutorial}>
        看教學（1 分鐘）
      </button>
      <button type="button" className="text-button" onClick={onSkip}>
        直接開始種
      </button>
    </div>
  );
}
