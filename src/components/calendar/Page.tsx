import type { CSSProperties } from 'react';
import { useT } from '../../i18n';
import { ACCENTS, PAPER_TINTS, useStore } from '../../state/store';
import { Binding } from './Binding';
import { TemplateEditorial } from './TemplateEditorial';
import { TemplateSwiss } from './TemplateSwiss';
import { TemplateWorkshop } from './TemplateWorkshop';

interface PageProps {
  year: number;
  month: number;
  canvasScale: number;
  interactive: boolean;
  lifted?: boolean;
  className?: string;
}

export function Page({
  year,
  month,
  canvasScale,
  interactive,
  lifted = false,
  className = '',
}: PageProps) {
  const { state, dispatch } = useStore();
  const { t } = useT();

  const paperHex = PAPER_TINTS[state.paperTint].hex;
  const accentHex = ACCENTS[state.accent].hex;
  const paddingPx = Math.round(32 + state.margin * 48);
  const grainOpacity = Number((state.grain * 0.35).toFixed(3));
  const topOffset =
    state.binding === 'spiral' ? 28 : state.binding === 'eyelet' ? 22 : 0;

  return (
    <article
      aria-label={t('calendarPageAria')}
      data-pairing={state.pairing}
      data-template={state.template}
      data-binding={state.binding}
      className={`calendar-page ${lifted ? 'is-lifted' : ''} ${
        interactive && !state.inspect && state.selection?.kind === 'paper' ? 'is-paper-selected' : ''
      } ${className}`.trim()}
      style={
        {
          '--paper': paperHex,
          '--accent': accentHex,
          '--page-pad': `${paddingPx}px`,
          '--binding-offset': `${topOffset}px`,
          '--paper-grain-opacity': grainOpacity,
        } as CSSProperties
      }
      onClick={(e) => {
        if (!interactive || state.inspect) return;
        e.stopPropagation();
        dispatch({ type: 'SET_SELECTION', selection: { kind: 'paper' } });
      }}
    >
      <Binding type={state.binding} />

      <div className="calendar-page-surface">
        <div className="calendar-page-content">
          {state.template === 'workshop' && (
            <TemplateWorkshop
              year={year}
              month={month}
              canvasScale={canvasScale}
              interactive={interactive}
            />
          )}
          {state.template === 'editorial' && (
            <TemplateEditorial
              year={year}
              month={month}
              canvasScale={canvasScale}
              interactive={interactive}
            />
          )}
          {state.template === 'swiss' && (
            <TemplateSwiss
              year={year}
              month={month}
              canvasScale={canvasScale}
              interactive={interactive}
            />
          )}
        </div>

        {/* Tactile Paper Grain & Directional Studio Light Falloff */}
        <div className="calendar-page-grain" aria-hidden="true" />
        <div className="calendar-page-falloff" aria-hidden="true" />
      </div>
    </article>
  );
}
