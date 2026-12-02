type DeadPanelProps = {
  treeName: string;
};

/** Replaces the scene once the tree has died; the home button carries the replant action. */
export function DeadPanel({ treeName }: DeadPanelProps) {
  return (
    <div className="dead-panel">
      <svg viewBox="20 84 220 116" className="scene-svg" role="img" aria-label="枯萎的盆栽">
        <ellipse cx="130" cy="186" rx="96" ry="9" fill="#e9d6c2" />
        <g transform="translate(130 182) scale(1.1)">
          <path d="M-26 0 H26 L31 -46 H-31 Z" fill="#c4a894" />
          <rect x="-35" y="-56" width="70" height="12" rx="4" fill="#cfb5a1" />
          <ellipse cx="0" cy="-56" rx="29" ry="4" fill="#8b7462" />
          <path d="M-12 -57 L-4 -55 L2 -58 L10 -55" stroke="#6e5a4a" strokeWidth="1" fill="none" />
          <path d="M2 -57 Q0 -68 -8 -74 Q-14 -76 -18 -72" stroke="#8a7458" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </g>
        <ellipse cx="186" cy="182" rx="9" ry="3.5" fill="#b08c60" transform="rotate(-18 186 182)" />
        <ellipse cx="84" cy="184" rx="7" ry="3" fill="#a07c56" transform="rotate(24 84 184)" />
      </svg>
      <p className="dead-panel-text">{treeName} 枯萎了…</p>
    </div>
  );
}
