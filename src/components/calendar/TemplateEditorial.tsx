import { useT } from '../../i18n';
import { monthName } from '../../lib/calendar';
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

export function TemplateEditorial({
  year,
  month,
  canvasScale,
  interactive,
}: TemplateProps) {
  const { state } = useStore();
  const { locale } = useT();
  const title = monthName(locale, month, 'long');

  return (
    <div className="tpl-editorial">
      <div className="tpl-editorial-photo">
        <PhotoFrame
          month={month}
          canvasScale={canvasScale}
          interactive={interactive}
        />
      </div>

      {state.perforation && <Perforation />}

      <div className="tpl-editorial-lower">
        <div className="tpl-editorial-title-row">
          <h1 className="tpl-editorial-month">{title}</h1>
          <span className="tpl-editorial-year tabular">{year}</span>
        </div>

        <div className="tpl-editorial-grid-wrap">
          <GridSlot
            year={year}
            month={month}
            interactive={interactive}
            className="tpl-editorial-grid"
          />
        </div>
      </div>
    </div>
  );
}
