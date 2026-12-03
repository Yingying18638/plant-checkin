import { useState } from 'react';

import { summary } from '../../domain/stats';
import type { AppData } from '../../domain/types';
import { type CalendarCell, calendarCells, monthLabel, shiftMonth, toMonthKey } from './calendarView';

type CalendarPageProps = {
  data: AppData;
  now: Date;
};

const WEEKDAY_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

const DIED_ICON = '🍂';

function CalendarDay({ cell, onSelect }: { cell: CalendarCell; onSelect(): void }) {
  const className = ['calendar-day', `calendar-day--${cell.status}`, cell.isToday ? 'calendar-day--today' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={className} onClick={onSelect}>
      {cell.status === 'died' ? DIED_ICON : cell.date}
    </button>
  );
}

export function CalendarPage({ data, now }: CalendarPageProps) {
  const stats = summary(data);

  const [month, setMonth] = useState(() => toMonthKey(now));
  const [selected, setSelected] = useState<CalendarCell>();

  const cells = calendarCells(data, month, now);

  return (
    <div className="page">
      <h1 className="page-title">簽到月曆</h1>

      <div className="stat-row">
        <div className="stat-tile">
          <span className="stat-value">{stats.totalCheckIns}</span>
          總簽到天數
        </div>
        <div className="stat-tile">
          <span className="stat-value">{stats.longestStreak}</span>
          最長連續
        </div>
        <div className="stat-tile">
          <span className="stat-value">{stats.harvestedCount}</span>
          採收的樹
        </div>
      </div>

      <div className="month-nav">
        <button type="button" className="month-nav-button" aria-label="上個月" onClick={() => setMonth(shiftMonth(month, -1))}>
          ‹
        </button>
        <span className="month-nav-label">{monthLabel(month)}</span>
        <button type="button" className="month-nav-button" aria-label="下個月" onClick={() => setMonth(shiftMonth(month, 1))}>
          ›
        </button>
      </div>

      <div className="calendar-grid" data-tour="calendar-grid">
        {WEEKDAY_HEADERS.map((weekday) => (
          <span key={weekday} className="calendar-weekday">
            {weekday}
          </span>
        ))}
        {cells.map((cell, index) =>
          cell ? <CalendarDay key={cell.day} cell={cell} onSelect={() => setSelected(cell)} /> : <span key={`blank-${index}`} />,
        )}
      </div>

      <p className="calendar-detail">
        {selected?.checkInTime ? `${selected.date} 日 ${selected.checkInTime} 簽到` : ' '}
      </p>

      <div className="calendar-legend">
        <span className="legend-dot legend-dot--onTime" /> 準時澆水
        <span className="legend-dot legend-dot--missed" /> 沒澆水
        <span>{DIED_ICON} 枯萎</span>
      </div>
    </div>
  );
}
