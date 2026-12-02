import { useState } from 'react';

import type { CheckInEvent } from '../../domain/checkIn';
import type { AppData, DecorationId } from '../../domain/types';
import type { AppActions } from '../../state/useAppData';
import { WindowsillScene } from '../scenes/WindowsillScene';
import { YardScene } from '../scenes/YardScene';
import { downloadBackup } from '../settings/downloadBackup';
import { Celebration } from './Celebration';
import { DeadPanel } from './DeadPanel';
import { HomeLayout } from './HomeLayout';
import { celebrationFor, type HomeScene, homeView } from './homeView';

type HomePageProps = {
  data: AppData;
  now: Date;
  lastEvents: CheckInEvent[];
  actions: AppActions;
};

const WATERING_DURATION_MS = 1200;

const WATER_DROP_COUNT = 5;

function SceneView({ scene, decorations }: { scene: HomeScene; decorations: DecorationId[] }) {
  switch (scene.kind) {
    case 'pot':
      return <WindowsillScene stage={scene.stage} health={scene.health} decorations={decorations} />;
    case 'yard':
      return (
        <YardScene
          current={{ stage: scene.stage, health: scene.health }}
          harvestedCount={scene.harvestedCount}
          decorations={decorations}
        />
      );
    case 'dead':
      return <DeadPanel treeName={scene.treeName} />;
  }
}

export function HomePage({ data, now, lastEvents, actions }: HomePageProps) {
  const view = homeView(data, now);
  const celebration = celebrationFor(lastEvents);

  const [isWatering, setIsWatering] = useState(false);

  const handleButton = () => {
    if (view.scene.kind === 'dead') {
      actions.replant();
      return;
    }

    setIsWatering(true);
    window.setTimeout(() => setIsWatering(false), WATERING_DURATION_MS);
    actions.checkIn();
  };

  return (
    <>
      <HomeLayout
        greeting={view.greeting}
        dateLabel={view.dateLabel}
        title={view.title}
        warning={view.warning}
        scene={
          <>
            <SceneView scene={view.scene} decorations={view.decorations} />
            {isWatering && (
              <div className="watering" aria-hidden="true">
                {Array.from({ length: WATER_DROP_COUNT }, (_, index) => (
                  <span key={index} className="water-drop" style={{ '--drop-index': index } as React.CSSProperties}>
                    💧
                  </span>
                ))}
              </div>
            )}
          </>
        }
        statusLine={view.statusLine}
        button={view.button}
        onButton={handleButton}
      />
      {celebration && (
        <Celebration
          celebration={celebration}
          onExportBackup={() => downloadBackup(data, new Date())}
          onClose={actions.clearEvents}
        />
      )}
    </>
  );
}
