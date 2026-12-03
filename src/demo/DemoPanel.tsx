import { useState } from 'react';

import { SCENARIOS, type ScenarioId } from './scenarios';

type DemoPanelProps = {
  current: ScenarioId;
  onSelect(id: ScenarioId): void;
  onReset(): void;
};

const SCENARIO_GROUPS = [...new Set(SCENARIOS.map((scenario) => scenario.group))];

export function DemoPanel({ current, onSelect, onReset }: DemoPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentLabel = SCENARIOS.find((scenario) => scenario.id === current)?.label;

  if (!isOpen) {
    return (
      <button type="button" className="demo-pill" onClick={() => setIsOpen(true)}>
        🧪 示範：{currentLabel}
      </button>
    );
  }

  return (
    <div className="demo-sheet-backdrop" onClick={() => setIsOpen(false)}>
      <div className="demo-sheet" onClick={(event) => event.stopPropagation()}>
        <div className="demo-sheet-header">
          <h2 className="demo-sheet-title">🧪 示範模式</h2>
          <button type="button" className="text-button" onClick={() => setIsOpen(false)}>
            關閉
          </button>
        </div>
        <p className="demo-sheet-note">資料只存在這個頁面，重新整理就回到原樣，不會動到你真正的樹。</p>

        {SCENARIO_GROUPS.map((group) => (
          <section key={group} className="demo-group">
            <h3 className="demo-group-title">{group}</h3>
            <div className="demo-chips">
              {SCENARIOS.filter((scenario) => scenario.group === group).map((scenario) => (
                <button
                  key={scenario.id}
                  type="button"
                  className={scenario.id === current ? 'demo-chip demo-chip--active' : 'demo-chip'}
                  onClick={() => {
                    onSelect(scenario.id);
                    setIsOpen(false);
                  }}
                >
                  {scenario.label}
                </button>
              ))}
            </div>
          </section>
        ))}

        <button
          type="button"
          className="secondary-button demo-reset"
          onClick={() => {
            onReset();
            setIsOpen(false);
          }}
        >
          重設目前的情境
        </button>
      </div>
    </div>
  );
}
