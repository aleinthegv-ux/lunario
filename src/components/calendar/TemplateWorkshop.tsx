import { useT } from '../../i18n';
import {
  buildMonth,
  daysInMonth,
  holidays,
  makeDateKey,
  monthName,
  weekdayNames,
} from '../../lib/calendar';
import { useStore } from '../../state/store';
import { Perforation } from './Binding';
import { GridSlot } from './GridSlot';
import { PhotoFrame } from './PhotoFrame';

interface TemplateProps {
  year: number;
  month: number;
  canvasScale: number;
  interactive: boolean;
}

function MiniMonth({ year, month }: { year: number; month: number }) {
  const { state } = useStore();
  const { locale } = useT();
  const { weeks } = buildMonth(year, month, state.weekStart);
  const wdays = weekdayNames(locale, state.weekStart, 'narrow');
  const title = monthName(locale, month, 'short');

  return (
    <div className="mini-month" aria-hidden="true">
      <div className="mini-month-head">
        <span>{title}</span>
        <span className="tabular">{year}</span>
      </div>
      <div className="mini-month-grid">
        {wdays.map((w, i) => (
          <span key={`h-${i}`} className="mini-month-wd">
            {w}
          </span>
        ))}
        {weeks.flat().map((cell) => (
          <span
            key={cell.key}
            className={`mini-month-d tabular ${cell.inMonth ? '' : 'is-out'}`}
          >
            {cell.inMonth ? cell.d : ''}
          </span>
        ))}
      </div>
    </div>
  );
}

export function TemplateWorkshop({
  year,
  month,
  canvasScale,
  interactive,
}: TemplateProps) {
  const { state } = useStore();
  const { locale, country } = useT();

  const title = monthName(locale, month, 'long');
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;

  // Collect holidays in this month for footer legend
  const monthHolidays: Array<{ d: number; name: string }> = [];
  if (state.showHolidays) {
    const hMap = holidays(country, year);
    const dim = daysInMonth(year, month);
    for (let d = 1; d <= dim; d++) {
      const name = hMap.get(makeDateKey(year, month, d));
      if (name) {
        monthHolidays.push({ d, name });
      }
    }
  }

  return (
    <div className="tpl-workshop">
      <div className="tpl-workshop-photo">
        <PhotoFrame
          month={month}
          canvasScale={canvasScale}
          interactive={interactive}
        />
      </div>

      {state.perforation && <Perforation />}

      <div className="tpl-workshop-header">
        <h1 className="tpl-workshop-month">{title}</h1>
        <span className="tpl-workshop-year tabular">{year}</span>
      </div>

      <GridSlot
        year={year}
        month={month}
        interactive={interactive}
        className="tpl-workshop-grid"
      />

      <footer className="tpl-workshop-footer">
        <MiniMonth year={prevYear} month={prevMonth} />
        <div className="tpl-workshop-legend tabular">
          {monthHolidays.map((h, i) => (
            <span key={h.d}>
              {i > 0 ? ' · ' : ''}
              {h.d} {h.name}
            </span>
          ))}
        </div>
        <MiniMonth year={nextYear} month={nextMonth} />
      </footer>
    </div>
  );
}
