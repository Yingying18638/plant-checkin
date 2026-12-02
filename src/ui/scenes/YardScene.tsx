import type { DecorationId, Health, StageId } from '../../domain/types';
import { AppleTree } from './AppleTree';

type YardSceneProps = {
  current: { stage: StageId; health: Health } | null;
  harvestedCount: number;
  decorations: DecorationId[];
};

/** Back-row slots for harvested trees, outermost first; the yard page shows the rest. */
const HARVEST_SLOT_X = [42, 218, 14, 246, 80, 180];

/** Points on the light string's curve, so the bulbs hang from it. */
const LIGHT_BULB_POINTS: [x: number, y: number][] = [
  [31, 139], [68, 146], [105, 149], [155, 149], [192, 146], [229, 139],
];

function Hills() {
  return (
    <g>
      <ellipse cx="50" cy="184" rx="112" ry="34" fill="var(--hill)" />
      <ellipse cx="216" cy="188" rx="106" ry="30" fill="var(--hill)" />
    </g>
  );
}

function YardLights() {
  return (
    <g>
      <rect x="4" y="128" width="4" height="74" rx="2" fill="var(--wood)" />
      <rect x="252" y="128" width="4" height="74" rx="2" fill="var(--wood)" />
      <path d="M6 132 Q130 168 254 132" fill="none" stroke="#8a6a50" strokeWidth="1.2" />
      {LIGHT_BULB_POINTS.map(([x, y], index) => (
        <g key={x}>
          <circle cx={x} cy={y + 4} r="7" fill={index % 2 ? '#ff9f7a' : '#ffd166'} opacity="0.25" />
          <circle cx={x} cy={y + 4} r="3.5" fill={index % 2 ? '#ff9f7a' : '#ffd166'} />
        </g>
      ))}
    </g>
  );
}

function Swing() {
  return (
    <g transform="translate(50 240)">
      <path d="M-16 0 L-8 -46 L8 -46 L16 0" fill="none" stroke="var(--wood)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-4 -46 V-14 M4 -46 V-14" stroke="#8a6a50" strokeWidth="1.2" />
      <rect x="-7" y="-15" width="14" height="4" rx="1.5" fill="var(--pot)" />
    </g>
  );
}

function Birdhouse() {
  return (
    <g transform="translate(232 238)">
      <rect x="-1.5" y="-40" width="3" height="40" fill="var(--wood)" />
      <path d="M-10 -40 H10 V-56 L0 -64 L-10 -56 Z" fill="#7fb7a4" />
      <path d="M-13 -55 L0 -66 L13 -55" fill="none" stroke="var(--pot)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="-49" r="3" fill="#5b3a29" />
    </g>
  );
}

function PicnicMat() {
  return (
    <g transform="translate(184 244)">
      <path d="M-26 0 L-16 -12 H30 L22 0 Z" fill="#fff6ee" />
      <path d="M-21 -6 H26 M-10 -12 L-16 0 M4 -12 L-2 0 M18 -12 L12 0" stroke="#f08a8a" strokeWidth="2.4" />
      <circle cx="12" cy="-9" r="3" fill="var(--apple)" />
    </g>
  );
}

export function YardScene({ current, harvestedCount, decorations }: YardSceneProps) {
  const harvestedSlots = HARVEST_SLOT_X.slice(0, harvestedCount);

  return (
    <svg viewBox="0 0 260 250" className="scene-svg" role="img" aria-label="院子裡的蘋果樹">
      <rect x="0" y="0" width="260" height="180" rx="14" fill="var(--sky)" />
      <circle cx="218" cy="38" r="17" fill="var(--sun)" />
      <ellipse cx="58" cy="40" rx="22" ry="9" fill="#fff" opacity="0.85" />
      <ellipse cx="74" cy="34" rx="15" ry="9" fill="#fff" opacity="0.85" />
      <Hills />
      <ellipse cx="130" cy="232" rx="160" ry="64" fill="var(--grass)" />
      {decorations.includes('yardLights') && <YardLights />}
      <ellipse cx="130" cy="214" rx="48" ry="10" fill="var(--grass-shade)" />
      {harvestedSlots.map((x) => (
        <g key={x} transform={`translate(${x} 186)`}>
          <AppleTree stage="harvest" health="healthy" size="small" />
        </g>
      ))}
      {decorations.includes('birdhouse') && <Birdhouse />}
      {decorations.includes('swing') && <Swing />}
      {current && (
        <g transform="translate(130 214) scale(0.95)">
          <AppleTree stage={current.stage} health={current.health} size="yard" />
        </g>
      )}
      {decorations.includes('picnicMat') && <PicnicMat />}
    </svg>
  );
}
