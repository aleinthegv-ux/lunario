import type { CSSProperties } from 'react';
import { useT } from '../../i18n';
import {
  daysInMonth,
  formatLongDate,
  holidays,
  makeDateKey,
  makeNoonDate,
  pad2,
} from '../../lib/calendar';
import { useStore } from '../../state/store';
import { useDayPhotoDrop } from './useDayPhotoDrop';

interface GridProps {
  year: number;
  month: number;
  interactive: boolean;
}

export function GridStrip({ year, month, interactive }: GridProps) {
  const { state, dispatch } = useStore();
  const { locale, country } = useT();
  const { photoMap, dragOverKey, bindDayDrop } = useDayPhotoDrop(interactive);

  const totalDays = daysInMonth(year, month);
  const holidayMap = state.showHolidays ? holidays(country, year) : new Map<string, string>();
  const selectedKey =
    interactive && !state.inspect && state.selection?.kind === 'day'
      ? state.selection.key
      : null;

  const narrowFmt = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });

  const days = Array.from({ length: totalDays }, (_, i) => {
    const d = i + 1;
    const date = makeNoonDate(year, month, d);
    const dow = date.getDay();
    const key = makeDateKey(year, month, d);
    const wd = narrowFmt.format(date).toLocaleUpperCase(locale);
    return { d, dow, key, wd };
  });

  return (
    <div
      className="grid-strip"
      style={{ '--days-count': totalDays } as CSSProperties}
    >
      {days.map((item) => {
        const holidayName = holidayMap.get(item.key);
        const highlight = state.highlights[item.key];
        const dayPhotoId = state.dayPhotos[item.key];
        const dayPhoto = dayPhotoId ? photoMap.get(dayPhotoId) : undefined;
        const isSunday = item.dow === 0;
        const isHoliday = Boolean(holidayName);
        const isMarked = highlight !== undefined;
        const isSelected = selectedKey === item.key;

        const longDate = formatLongDate(locale, year, month, item.d);
        const ariaParts = [longDate];
        if (holidayName) ariaParts.push(holidayName);
        if (highlight?.label) ariaParts.push(highlight.label);

        return (
          <button
            key={item.key}
            type="button"
            disabled={!interactive}
            aria-label={ariaParts.join(' — ')}
            aria-pressed={isSelected}
            className={[
              'gs-cell',
              isSunday ? 'is-sunday' : '',
              isHoliday ? 'is-holiday' : '',
              isMarked ? 'is-marked' : '',
              isSelected ? 'is-selected' : '',
              dayPhoto ? 'has-photo' : '',
              dragOverKey === item.key ? 'is-drop-target' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              dispatch({ type: 'SET_SELECTION', selection: { kind: 'day', key: item.key } });
            }}
            {...bindDayDrop(item.key)}
          >
            {dayPhoto && (
              <span className="day-bg-photo" aria-hidden="true">
                <img src={dayPhoto.src} alt="" />
              </span>
            )}
            <span className="gs-wd">{item.wd}</span>
            <span className="gs-num tabular">{pad2(item.d)}</span>
            {isMarked && <span className="gs-dot" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
