import { useState } from 'react';

import type { AppData } from '../../domain/types';
import { AppleTree } from '../scenes/AppleTree';
import { type YardTree, yardTrees } from './yardView';

type YardPageProps = {
  data: AppData;
  now: Date;
};

function YardTreeCard({ tree, isSelected, onSelect }: { tree: YardTree; isSelected: boolean; onSelect(): void }) {
  const isHarvested = tree.kind === 'harvested';

  return (
    <button
      type="button"
      className={isSelected ? 'yard-tree yard-tree--selected' : 'yard-tree'}
      disabled={!isHarvested}
      onClick={onSelect}
    >
      <svg viewBox="-80 -180 160 196" className="yard-tree-svg" aria-hidden="true">
        <ellipse cx="0" cy="6" rx="70" ry="10" fill="var(--grass)" />
        <AppleTree
          stage={isHarvested ? 'harvest' : tree.stage}
          health={isHarvested ? 'healthy' : tree.health}
          size="yard"
        />
      </svg>
      <span className="yard-tree-name">{tree.name}</span>
      <span className="yard-tree-note">{isHarvested ? `${tree.days} 天` : '還在長大中 🌱'}</span>
    </button>
  );
}

export function YardPage({ data, now }: YardPageProps) {
  const trees = yardTrees(data, now);
  const harvestedCount = trees.filter((tree) => tree.kind === 'harvested').length;

  const [selectedId, setSelectedId] = useState<string>();
  const selected = trees.find((tree) => tree.id === selectedId && tree.kind === 'harvested');

  return (
    <div className="page">
      <h1 className="page-title">我的院子</h1>
      <p className="page-subtitle">已經採收 {harvestedCount} 棵蘋果樹</p>

      {trees.length === 0 ? (
        <p className="page-empty">院子還空空的。小蘋果在窗台上長到第 21 天，就會移植過來。</p>
      ) : (
        <div className="yard-strip" data-tour="yard-strip">
          {trees.map((tree) => (
            <YardTreeCard key={tree.id} tree={tree} isSelected={tree.id === selectedId} onSelect={() => setSelectedId(tree.id)} />
          ))}
        </div>
      )}

      {selected?.kind === 'harvested' && (
        <dl className="detail-card">
          <dt>名字</dt>
          <dd>{selected.name}</dd>
          <dt>種下</dt>
          <dd>{selected.plantedLabel}</dd>
          <dt>採收</dt>
          <dd>{selected.harvestedLabel}</dd>
          <dt>總簽到</dt>
          <dd>{selected.days} 天</dd>
        </dl>
      )}
    </div>
  );
}
