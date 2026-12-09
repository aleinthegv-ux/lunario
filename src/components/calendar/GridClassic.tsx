import React from 'react';
import { useT } from '../../i18n';
import {
  buildMonth,
  formatLongDate,
  holidays,
  weekdayNames,
} from '../../lib/calendar';
import { useStore } from '../../state/store';
import { useDayPhotoDrop } from './useDayPhotoDrop';

interface GridProps {
  year: number;
  month: number;
  interactive: boolean;
}

export function GridClassic({ year, month, interactive }: GridProps) {
  const { state, dispatch } = useStore();
  const { locale, country, t } = useT();
  const { photoMap, dragOverKey, bindDayDrop } = useDayPhotoDrop(interactive);

  const { weeks, weekNumbers } = buildMonth(year, month, state.weekStart);
  const wdays = weekdayNames(locale, state.weekStart, 'short');
  const holidayMap = state.showHolidays ? holidays(country, year) : new Map<string, string>();
  const selectedKey =
    interactive && !state.inspect && state.selection?.kind === 'day'
      ? state.selection.key
      : null;

  return (
    <div
      className={`grid-classic ${state.showWeekNumbers ? 'has-weeks' : ''}`}
      style={{ '--rows': weeks.length } as React.CSSProperties}
    >
      {/* Header Row */}
      {state.showWeekNumbers && (
        <div className="gc-head gc-wk-head">{t('weekAbbr')}</div>
      )}
      {wdays.map((wd, i) => {
        const dow = state.weekStart === 1 ? (i + 1) % 7 : i;
        return (
          <div key={i} className={`gc-head ${dow === 0 ? 'is-sun' : ''}`}>
            {wd}
          </div>
        );
      })}

      {/* Week Rows */}
      {weeks.map((row, rIdx) => (
        <React.Fragment key={rIdx}>
          {state.showWeekNumbers && (
            <div className="gc-wk-num tabular">{weekNumbers[rIdx]}</div>
          )}
          {row.map((cell) => {
            if (!cell.inMonth) {
              return <div key={cell.key} className="gc-cell is-empty" aria-hidden="true" />;
            }

            const holidayName = holidayMap.get(cell.key);
            const highlight = state.highlights[cell.key];
            const dayPhotoId = state.dayPhotos[cell.key];
            const dayPhoto = dayPhotoId ? photoMap.get(dayPhotoId) : undefined;
            const isSunday = cell.dow === 0;
            const isAccent = isSunday || Boolean(holidayName);
            const isMarked = highlight !== undefined;
            const isSelected = selectedKey === cell.key;

            const longDate = formatLongDate(locale, cell.y, cell.m, cell.d);
            const ariaParts = [longDate];
            if (holidayName) ariaParts.push(holidayName);
            if (highlight?.label) ariaParts.push(highlight.label);

            return (
              <button
                key={cell.key}
                type="button"
                disabled={!interactive}
                aria-label={ariaParts.join(' — ')}
                aria-pressed={isSelected}
                className={[
                  'gc-cell',
                  isAccent ? 'is-accent' : '',
                  isMarked ? 'is-marked' : '',
                  isSelected ? 'is-selected' : '',
                  dayPhoto ? 'has-photo' : '',
                  dragOverKey === cell.key ? 'is-drop-target' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={(e) => {
                  if (!interactive) return;
                  e.stopPropagation();
                  dispatch({ type: 'SET_SELECTION', selection: { kind: 'day', key: cell.key } });
                }}
                {...bindDayDrop(cell.key)}
              >
                {dayPhoto && (
                  <span className="day-bg-photo" aria-hidden="true">
                    <img src={dayPhoto.src} alt="" />
                  </span>
                )}
                <span className="gc-num-box">
                  <span className="gc-num tabular">{cell.d}</span>
                </span>
                {highlight?.label ? (
                  <span className="gc-note">{highlight.label}</span>
                ) : holidayName ? (
                  <span className="gc-holiday">{holidayName}</span>
                ) : null}
              </button>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );
}
