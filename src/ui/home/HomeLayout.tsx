import type { ReactNode } from 'react';

export type ButtonView = {
  label: string;
  disabled: boolean;
  variant: 'primary' | 'done' | 'muted';
  note?: string;
};

type HomeLayoutProps = {
  greeting: string;
  dateLabel: string;
  title: string;
  warning?: string;
  scene: ReactNode;
  statusLine: string;
  button: ButtonView;
  onButton(): void;
};

export function HomeLayout({ greeting, dateLabel, title, warning, scene, statusLine, button, onButton }: HomeLayoutProps) {
  return (
    <div className="home">
      {warning && <p className="home-warning" data-tour="warning">🥀 {warning}</p>}

      <header className="home-header">
        <p className="home-greeting">
          {greeting} {dateLabel}
        </p>
        <h1 className="home-title">{title}</h1>
      </header>

      <div className="home-scene" data-tour="scene">{scene}</div>

      <p className="home-status">{statusLine}</p>

      <button
        type="button"
        className={`check-button check-button--${button.variant}`}
        data-tour="water-button"
        disabled={button.disabled}
        onClick={onButton}
      >
        {button.label}
      </button>
      <p className="home-note">{button.note ?? ' '}</p>
    </div>
  );
}
