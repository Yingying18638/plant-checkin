import type { DecorationId, Health, StageId } from '../../domain/types';
import { AppleTree } from './AppleTree';

type WindowsillSceneProps = {
  stage: StageId;
  health: Health;
  decorations: DecorationId[];
};

const BULB_POINTS: [x: number, y: number, color: string][] = [
  [62, 30, '#ffd166'],
  [92, 38, '#ff9f7a'],
  [130, 41, '#ffd166'],
  [168, 38, '#ff9f7a'],
  [198, 30, '#ffd166'],
];

function StringLights() {
  return (
    <g>
      <path d="M40 20 Q130 52 220 20" fill="none" stroke="#8a6a50" strokeWidth="1.5" />
      {BULB_POINTS.map(([x, y, color]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="7" fill={color} opacity="0.25" />
          <circle cx={x} cy={y} r="4" fill={color} />
        </g>
      ))}
    </g>
  );
}

function Books() {
  return (
    <g transform="translate(186 196)">
      <rect x="0" y="-12" width="34" height="12" rx="2" fill="#e9a6a6" />
      <rect x="3" y="-22" width="30" height="10" rx="2" fill="#7fb7a4" />
      <rect x="1" y="-30" width="28" height="8" rx="2" fill="#f2c879" />
      <path d="M5 -6 H30" stroke="#fff" strokeWidth="1" opacity="0.6" />
    </g>
  );
}

function Vase() {
  return (
    <g transform="translate(58 196)">
      <path d="M-8 0 H8 L10 -14 Q10 -22 4 -24 H-4 Q-10 -22 -10 -14 Z" fill="#a9c7e8" />
      <path d="M0 -24 Q-2 -34 -6 -42" stroke="#5a9a4c" strokeWidth="1.6" fill="none" />
      <path d="M0 -24 Q3 -32 7 -38" stroke="#5a9a4c" strokeWidth="1.6" fill="none" />
      <circle cx="-6" cy="-43" r="4" fill="#ffb3c4" />
      <circle cx="7" cy="-39" r="3.5" fill="#fff3a8" />
    </g>
  );
}

export function WindowsillScene({ stage, health, decorations }: WindowsillSceneProps) {
  return (
    <svg viewBox="0 0 260 250" className="scene-svg" role="img" aria-label="窗台上的盆栽">
      <rect x="40" y="10" width="180" height="150" rx="14" fill="var(--sky)" />
      <circle cx="186" cy="46" r="17" fill="var(--sun)" />
      <ellipse cx="82" cy="58" rx="20" ry="8" fill="#fff" opacity="0.8" />
      <ellipse cx="96" cy="53" rx="13" ry="8" fill="#fff" opacity="0.8" />
      <rect x="40" y="10" width="180" height="150" rx="14" fill="none" stroke="var(--wood)" strokeWidth="8" />
      <line x1="130" y1="10" x2="130" y2="160" stroke="var(--wood)" strokeWidth="6" />
      <line x1="40" y1="85" x2="220" y2="85" stroke="var(--wood)" strokeWidth="6" />
      {decorations.includes('stringLights') && <StringLights />}
      <rect x="16" y="196" width="228" height="14" rx="5" fill="var(--wood)" />
      <rect x="22" y="210" width="216" height="5" rx="2" fill="var(--wood-shade)" />
      {decorations.includes('vase') && <Vase />}
      {decorations.includes('books') && <Books />}
      <g transform="translate(130 196) scale(1.1)">
        <AppleTree stage={stage} health={health} size="pot" />
      </g>
    </svg>
  );
}
