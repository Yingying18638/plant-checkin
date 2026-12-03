export type Tab = 'home' | 'yard' | 'calendar' | 'settings';

type TabBarProps = {
  active: Tab;
  onChange(tab: Tab): void;
};

const TAB_ITEMS: { tab: Tab; icon: string; label: string }[] = [
  { tab: 'home', icon: '🏠', label: '首頁' },
  { tab: 'yard', icon: '🌳', label: '院子' },
  { tab: 'calendar', icon: '📅', label: '月曆' },
  { tab: 'settings', icon: '⚙️', label: '設定' },
];

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <nav className="tab-bar" data-tour="tab-bar">
      {TAB_ITEMS.map(({ tab, icon, label }) => (
        <button
          key={tab}
          type="button"
          className={tab === active ? 'tab-bar-item tab-bar-item--active' : 'tab-bar-item'}
          aria-current={tab === active ? 'page' : undefined}
          onClick={() => onChange(tab)}
        >
          <span className="tab-bar-icon" aria-hidden="true">
            {icon}
          </span>
          {label}
        </button>
      ))}
    </nav>
  );
}
