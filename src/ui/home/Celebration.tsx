import { useEffect, useState } from 'react';

import { AppleTree } from '../scenes/AppleTree';
import type { Celebration as CelebrationKind } from './homeView';

type CelebrationProps = {
  celebration: CelebrationKind;
  onExportBackup(): void;
  onClose(): void;
};

const TOAST_DURATION_MS = 2200;

function StageUpToast({ label, onClose }: { label: string; onClose(): void }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, TOAST_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="toast" role="status">
      🌱 長成{label}了！
    </div>
  );
}

function HarvestCelebration({ treeNumber, onExportBackup, onClose }: { treeNumber: number } & Omit<CelebrationProps, 'celebration'>) {
  const [isAskingBackup, setIsAskingBackup] = useState(false);

  if (isAskingBackup) {
    return (
      <div className="celebration-card">
        <p className="celebration-emoji">💾</p>
        <h2 className="celebration-title">要不要順手備份？</h2>
        <p className="celebration-text">院子裡的樹只存在這台裝置上。匯出一份備份，換手機也找得回來。</p>
        <button
          type="button"
          className="check-button check-button--primary"
          onClick={() => {
            onExportBackup();
            onClose();
          }}
        >
          匯出備份
        </button>
        <button type="button" className="text-button" onClick={onClose}>
          下次再說
        </button>
      </div>
    );
  }

  return (
    <div className="celebration-card">
      <svg viewBox="-90 -175 180 190" className="celebration-tree" aria-hidden="true">
        <AppleTree stage="harvest" health="healthy" size="yard" />
      </svg>
      <h2 className="celebration-title">小蘋果 #{treeNumber} 採收了！</h2>
      <p className="celebration-text">這棵樹會一直留在院子裡。窗台上已經放好一顆新的種子。</p>
      <button type="button" className="check-button check-button--primary" onClick={() => setIsAskingBackup(true)}>
        收進院子
      </button>
    </div>
  );
}

export function Celebration({ celebration, onExportBackup, onClose }: CelebrationProps) {
  if (celebration.kind === 'stageUp') {
    return <StageUpToast label={celebration.label} onClose={onClose} />;
  }

  return (
    <div className="celebration-backdrop" role="dialog" aria-modal="true">
      {celebration.kind === 'harvest' ? (
        <HarvestCelebration treeNumber={celebration.treeNumber} onExportBackup={onExportBackup} onClose={onClose} />
      ) : (
        <div className="celebration-card">
          <svg viewBox="-90 -150 180 165" className="celebration-tree" aria-hidden="true">
            <AppleTree stage="young" health="healthy" size="yard" />
          </svg>
          <h2 className="celebration-title">移植到院子了！</h2>
          <p className="celebration-text">小蘋果長得夠大，從窗台搬到院子裡，接下來會開花、結果。</p>
          <button type="button" className="check-button check-button--primary" onClick={onClose}>
            太好了
          </button>
        </div>
      )}
    </div>
  );
}
