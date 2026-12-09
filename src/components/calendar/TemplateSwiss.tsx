import { useT } from '../../i18n';
import { monthName, pad2 } from '../../lib/calendar';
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

export function TemplateSwiss({
  year,
  month,
  canvasScale,
  interactive,
}: TemplateProps) {
  const { state } = useStore();
  const { locale } = useT();
  const title = monthName(locale, month, 'long');

  return (
    <div className="tpl-swiss">
      <div className="tpl-swiss-top">
        <div className="tpl-swiss-meta">
          <span className="tpl-swiss-num tabular">{pad2(month + 1)}</span>
          <div className="tpl-swiss-label">
            <h1 className="tpl-swiss-month">{title}</h1>
            <span className="tpl-swiss-year tabular">{year}</span>
          </div>
        </div>
        <div className="tpl-swiss-photo">
          <PhotoFrame
            month={month}
            canvasScale={canvasScale}
            interactive={interactive}
          />
        </div>
      </div>

      {state.perforation ? <Perforation /> : <div className="tpl-swiss-rule" aria-hidden="true" />}

      <GridSlot
        year={year}
        month={month}
        interactive={interactive}
        className="tpl-swiss-grid"
      />
    </div>
  );
}
