import type { ReactNode } from 'react';

import type { Health, StageId } from '../../domain/types';

type AppleTreeProps = {
  stage: StageId;
  health: Health;
  size: 'pot' | 'yard' | 'small';
};

type LeafSpec = [x: number, y: number, angle: number, length: number];

type Point = [x: number, y: number];

const LEAF_PALETTE_MAP: Record<Health, [string, string, string]> = {
  healthy: ['#6aa65a', '#7cb46b', '#8fc47c'],
  wilting: ['#a3a957', '#b5b762', '#c4c473'],
  severe: ['#b08c48', '#c49f5c', '#d3b370'],
  dead: ['#a08868', '#b09878', '#c0a888'],
};

const STEM_COLOR_MAP: Record<Health, string> = {
  healthy: '#5a9a4c',
  wilting: '#8a9a4c',
  severe: '#9a8550',
  dead: '#8a7a60',
};

const LEAF_DROOP_MAP: Record<Health, number> = {
  healthy: 0,
  wilting: 28,
  severe: 50,
  dead: 60,
};

const CANOPY_SAG_MAP: Record<Health, number> = {
  healthy: 0,
  wilting: 6,
  severe: 12,
  dead: 14,
};

const FALLEN_LEAF_COUNT_MAP: Record<Health, number> = {
  healthy: 0,
  wilting: 2,
  severe: 5,
  dead: 5,
};

const FLOWER_COLOR_MAP: Record<Health, { petal: string; center: string }> = {
  healthy: { petal: '#ffd1dc', center: '#fff3a8' },
  wilting: { petal: '#ebdcc6', center: '#d6c58e' },
  severe: { petal: '#cfb18c', center: '#b39760' },
  dead: { petal: '#c2a684', center: '#a88c5c' },
};

const APPLE_COLOR_MAP: Record<Health, { skin: string; shine: number }> = {
  healthy: { skin: '#e0483e', shine: 0.6 },
  wilting: { skin: '#c4644c', shine: 0.3 },
  severe: { skin: '#9c6c4a', shine: 0.15 },
  dead: { skin: '#8e6648', shine: 0.1 },
};

/** Share of flowers or apples still on the branch; the rest have dropped. */
const BLOOM_KEEP_RATIO_MAP: Record<Health, number> = {
  healthy: 1,
  wilting: 0.7,
  severe: 0.4,
  dead: 0.4,
};

const SMALL_TREE_SCALE = 0.45;

const POT_STAGE_MAP: Record<StageId, boolean> = {
  seed: true,
  sprout: true,
  seedling: true,
  sapling: true,
  young: false,
  grown: false,
  blossom: false,
  fruit: false,
  harvest: false,
};

const SPROUT_LEAVES: LeafSpec[] = [
  [0, -74, -165, 15],
  [0, -74, -15, 15],
];

const SEEDLING_LEAVES: LeafSpec[] = [
  [0, -68, -165, 15],
  [0, -76, -20, 17],
  [0, -86, -158, 18],
  [0, -94, -40, 16],
  [0, -97, -120, 14],
];

const SAPLING_LEAVES: LeafSpec[] = [
  [0, -86, -170, 18],
  [0, -94, -10, 18],
  [-1, -104, -150, 20],
  [18, -110, -45, 18],
  [18, -110, 5, 15],
  [0, -112, -25, 18],
  [0, -120, -130, 20],
  [0, -122, -60, 19],
  [0, -124, -95, 17],
];

const FLOWER_POINTS: Point[] = [
  [-30, -118], [-8, -140], [18, -128], [38, -108], [-42, -96], [6, -110],
  [-18, -96], [28, -146], [-26, -138], [44, -122], [12, -88], [-46, -112],
];

const FRUIT_POINTS: Point[] = [
  [-28, -112], [-6, -136], [20, -124], [36, -104], [-40, -92], [4, -104],
  [-16, -90], [26, -94],
];

const HARVEST_POINTS: Point[] = [
  ...FRUIT_POINTS,
  [-24, -134], [40, -126], [-46, -110], [12, -150], [-4, -84], [30, -140],
];

const FALLEN_LEAF_POINTS: Point[] = [
  [-34, -2], [26, -1], [-14, 1], [40, -3], [6, 2],
];

function getDroopedAngle(angle: number, droop: number) {
  const isPointingRight = Math.cos((angle * Math.PI) / 180) >= 0;
  return isPointingRight ? angle + droop : angle - droop;
}

function Leaf({ x, y, angle, length, color }: { x: number; y: number; angle: number; length: number; color: string }) {
  const width = length * 0.4;
  const d = `M0 0 C${length * 0.3} ${-width}, ${length * 0.75} ${-width}, ${length} 0 C${length * 0.75} ${width}, ${length * 0.3} ${width}, 0 0Z`;

  return <path d={d} fill={color} transform={`translate(${x} ${y}) rotate(${angle})`} />;
}

function LeafCluster({ leaves, health }: { leaves: LeafSpec[]; health: Health }) {
  const palette = LEAF_PALETTE_MAP[health];
  const droop = LEAF_DROOP_MAP[health];

  return (
    <g>
      {leaves.map(([x, y, angle, length], index) => (
        <Leaf
          key={index}
          x={x}
          y={y}
          angle={getDroopedAngle(angle, droop)}
          length={length}
          color={palette[index % palette.length]}
        />
      ))}
    </g>
  );
}

function Pot() {
  return (
    <g>
      <path d="M-26 0 H26 L31 -46 H-31 Z" fill="var(--pot)" />
      <path d="M-24 -6 H24" stroke="var(--pot-shade)" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      <rect x="-35" y="-56" width="70" height="12" rx="4" fill="var(--pot-rim)" />
      <ellipse cx="0" cy="-56" rx="29" ry="4" fill="var(--soil)" />
    </g>
  );
}

function Stem({ d, health, width }: { d: string; health: Health; width: number }) {
  return <path d={d} stroke={STEM_COLOR_MAP[health]} strokeWidth={width} fill="none" strokeLinecap="round" />;
}

function SeedPlant({ health }: { health: Health }) {
  return (
    <g>
      <ellipse cx="0" cy="-57" rx="12" ry="4" fill="var(--soil-light)" />
      <ellipse cx="0" cy="-60" rx="5.5" ry="3.8" fill="#c08a5a" transform="rotate(-20 0 -60)" />
      <Leaf x={1} y={-62} angle={getDroopedAngle(-70, LEAF_DROOP_MAP[health])} length={7} color={LEAF_PALETTE_MAP[health][2]} />
    </g>
  );
}

function SproutPlant({ health }: { health: Health }) {
  return (
    <g>
      <Stem d="M0 -56 Q-2 -64 0 -74" health={health} width={3} />
      <LeafCluster leaves={SPROUT_LEAVES} health={health} />
    </g>
  );
}

function SeedlingPlant({ health }: { health: Health }) {
  return (
    <g>
      <Stem d="M0 -56 Q-3 -76 0 -97" health={health} width={3.5} />
      <LeafCluster leaves={SEEDLING_LEAVES} health={health} />
    </g>
  );
}

function SaplingPlant({ health }: { health: Health }) {
  return (
    <g>
      <path d="M0 -56 Q-3 -88 0 -124" stroke="var(--trunk)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M0 -96 Q10 -100 18 -110" stroke="var(--trunk)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <LeafCluster leaves={SAPLING_LEAVES} health={health} />
    </g>
  );
}

function FallenLeaves({ health }: { health: Health }) {
  const palette = LEAF_PALETTE_MAP[health];

  return (
    <g>
      {FALLEN_LEAF_POINTS.slice(0, FALLEN_LEAF_COUNT_MAP[health]).map(([x, y], index) => (
        <ellipse key={index} cx={x} cy={y} rx="5" ry="2.2" fill={palette[index % palette.length]} transform={`rotate(${index * 37} ${x} ${y})`} />
      ))}
    </g>
  );
}

function Canopy({ circles, health }: { circles: [x: number, y: number, r: number][]; health: Health }) {
  const palette = LEAF_PALETTE_MAP[health];

  return (
    <g transform={`translate(0 ${CANOPY_SAG_MAP[health]})`}>
      {circles.map(([x, y, r], index) => (
        <circle key={index} cx={x} cy={y} r={r} fill={palette[index % palette.length]} />
      ))}
    </g>
  );
}

function Flowers({ points, health }: { points: Point[]; health: Health }) {
  const { petal, center } = FLOWER_COLOR_MAP[health];
  const keptPoints = points.slice(0, Math.ceil(points.length * BLOOM_KEEP_RATIO_MAP[health]));

  return (
    <g transform={`translate(0 ${CANOPY_SAG_MAP[health]})`}>
      {keptPoints.map(([x, y], index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          <circle r="4.6" fill={petal} />
          <circle r="1.8" fill={center} />
        </g>
      ))}
    </g>
  );
}

function Apples({ points, health }: { points: Point[]; health: Health }) {
  const { skin, shine } = APPLE_COLOR_MAP[health];
  const keptPoints = points.slice(0, Math.ceil(points.length * BLOOM_KEEP_RATIO_MAP[health]));

  return (
    <g transform={`translate(0 ${CANOPY_SAG_MAP[health]})`}>
      {keptPoints.map(([x, y], index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          <path d="M0 -5 Q1 -8 3 -9" stroke="var(--trunk)" strokeWidth="1.4" fill="none" />
          <circle r="5.5" fill={skin} />
          <circle cx="-1.8" cy="-1.8" r="1.4" fill="#fff" opacity={shine} />
        </g>
      ))}
    </g>
  );
}

function AppleBasket() {
  return (
    <g transform="translate(50 0)">
      <path d="M-16 -18 Q0 -40 16 -18" stroke="#b8865c" strokeWidth="3" fill="none" />
      <circle cx="-8" cy="-19" r="5.5" fill="var(--apple)" />
      <circle cx="3" cy="-21" r="5.5" fill="var(--apple)" />
      <circle cx="11" cy="-17" r="5" fill="var(--apple)" />
      <path d="M-18 -16 H18 L14 0 H-14 Z" fill="#d9a46c" />
      <path d="M-16 -9 H16" stroke="#b8865c" strokeWidth="1.5" />
    </g>
  );
}

/** Drawn over the trunk's base so the tree reads as planted, not standing on the grass. */
function SoilMound({ width }: { width: number }) {
  const halfWidth = width / 2;

  return (
    <g>
      <ellipse cx="0" cy="4" rx={halfWidth} ry={halfWidth * 0.16} fill="var(--soil)" />
      <path d={`M${-halfWidth * 0.72} 4 Q0 ${-halfWidth * 0.32} ${halfWidth * 0.72} 4 Z`} fill="var(--soil-mound)" />
      <circle cx={-halfWidth * 0.3} cy="2" r="1.3" fill="var(--soil)" />
      <circle cx={halfWidth * 0.36} cy="1" r="1.1" fill="var(--soil)" />
      <path
        d={`M${-halfWidth - 3} 5 l2 -7 l2 7 M${-halfWidth + 2} 5 l1.5 -5 l1.5 5 M${halfWidth - 5} 5 l1.5 -5 l1.5 5 M${halfWidth} 5 l2 -7 l2 7`}
        stroke="var(--leaf-dark)"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function YoungTree({ health }: { health: Health }) {
  return (
    <g>
      <path d="M-10 4 Q-6 0 -6 -8 L-3.5 -70 L3.5 -70 L6 -8 Q6 0 10 4 Z" fill="var(--trunk)" />
      <SoilMound width={48} />
      <path d="M-1 -48 Q-12 -58 -18 -68" stroke="var(--trunk)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <Canopy circles={[[0, -96, 32], [-26, -80, 24], [26, -80, 24], [-12, -110, 22], [14, -112, 22], [0, -70, 22]]} health={health} />
      <FallenLeaves health={health} />
    </g>
  );
}

function GrownTree({ health, children }: { health: Health; children?: ReactNode }) {
  return (
    <g>
      <path d="M-16 4 Q-9 0 -9 -10 C-7 -40 -6 -70 -4 -92 L4 -92 C6 -70 7 -40 9 -10 Q9 0 16 4 Z" fill="var(--trunk)" />
      <SoilMound width={72} />
      <path d="M-3 -70 Q-18 -84 -30 -96" stroke="var(--trunk)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M3 -64 Q20 -78 32 -92" stroke="var(--trunk)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Canopy
        circles={[[0, -122, 40], [-34, -102, 30], [34, -102, 30], [-20, -134, 28], [22, -136, 28], [0, -94, 30]]}
        health={health}
      />
      {children}
      <FallenLeaves health={health} />
    </g>
  );
}

function GroundTree({ stage, health }: { stage: StageId; health: Health }) {
  const treeByStage: Partial<Record<StageId, ReactNode>> = {
    young: <YoungTree health={health} />,
    grown: <GrownTree health={health} />,
    blossom: (
      <GrownTree health={health}>
        <Flowers points={FLOWER_POINTS} health={health} />
      </GrownTree>
    ),
    fruit: (
      <GrownTree health={health}>
        <Apples points={FRUIT_POINTS} health={health} />
      </GrownTree>
    ),
    harvest: (
      <g>
        <GrownTree health={health}>
          <Apples points={HARVEST_POINTS} health={health} />
        </GrownTree>
        <AppleBasket />
      </g>
    ),
  };

  return treeByStage[stage] ?? null;
}

function PottedPlant({ stage, health }: { stage: StageId; health: Health }) {
  const plantByStage: Partial<Record<StageId, ReactNode>> = {
    seed: <SeedPlant health={health} />,
    sprout: <SproutPlant health={health} />,
    seedling: <SeedlingPlant health={health} />,
    sapling: <SaplingPlant health={health} />,
  };

  return (
    <g>
      <Pot />
      {plantByStage[stage]}
    </g>
  );
}

/**
 * Draws the tree with its base at (0, 0), growing towards negative y, so a
 * scene places it with a single `translate`. Pot stages include the pot;
 * yard stages stand on whatever ground the scene draws.
 */
export function AppleTree({ stage, health, size }: AppleTreeProps) {
  if (POT_STAGE_MAP[stage]) {
    return <PottedPlant stage={stage} health={health} />;
  }

  return (
    <g transform={size === 'small' ? `scale(${SMALL_TREE_SCALE})` : undefined}>
      <GroundTree stage={stage} health={health} />
    </g>
  );
}
