import type { CSSProperties } from 'react';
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

export function GridMinimal({ year, month, interactive }: GridProps) {
  const { state, dispatch } = useStore();
  const { locale, country } = useT();
  const { photoMap, dragOverKey, bindDayDrop } = useDayPhotoDrop(interactive);

  const { weeks } = buildMonth(year, month, state.weekStart);
  const wdays = weekdayNames(locale, state.weekStart, 'narrow');
  const holidayMap = state.showHolidays ? holidays(country, year) : new Map<string, string>();
  const selectedKey =
    interactive && !state.inspect && state.selection?.kind === 'day'
      ? state.selection.key
      : null;

  return (
    <div
      className="grid-minimal"
      style={{ '--rows': weeks.length } as CSSProperties}
    >
      {wdays.map((wd, i) => {
        const dow = state.weekStart === 1 ? (i + 1) % 7 : i;
        return (
          <div key={i} className={`gm-head ${dow === 0 ? 'is-sun' : ''}`}>
            {wd}
          </div>
        );
      })}

      {weeks.map((row) =>
        row.map((cell) => {
          if (!cell.inMonth) {
            return <div key={cell.key} className="gm-cell is-empty" aria-hidden="true" />;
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
                'gm-cell',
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
              <span className="gm-num tabular">{cell.d}</span>
              {isMarked && <span className="gm-dot" aria-hidden="true" />}
            </button>
          );
        })
      )}
    </div>
  );
}
