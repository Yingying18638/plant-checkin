import { useState } from 'react';

import { isValidTime } from '../../domain/deadline';
import { AppleTree } from '../scenes/AppleTree';

type FirstSetupProps = {
  onSetup(deadline: string): void;
};

const DEFAULT_DEADLINE = '10:00';

export function FirstSetup({ onSetup }: FirstSetupProps) {
  const [deadline, setDeadline] = useState(DEFAULT_DEADLINE);

  return (
    <div className="onboarding">
      <svg viewBox="-60 -130 120 140" className="onboarding-plant" aria-hidden="true">
        <AppleTree stage="seed" health="healthy" size="pot" />
      </svg>
      <h1 className="onboarding-title">種下第一顆種子</h1>
      <p className="onboarding-text">每天在這個時間之前澆水，小蘋果才會長大。連續 3 天沒澆會枯萎，5 天就會死掉。</p>

      <label className="time-field">
        最晚澆水時間
        <input type="time" className="time-input" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
      </label>
      <p className="onboarding-hint">之後可以在設定裡修改，隔天生效。</p>

      <button
        type="button"
        className="check-button check-button--primary"
        disabled={!isValidTime(deadline)}
        onClick={() => onSetup(deadline)}
      >
        開始種第一顆種子
      </button>
    </div>
  );
}
