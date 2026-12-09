import type { CSSProperties } from 'react';
import { useStore } from '../../state/store';
import { GridClassic } from './GridClassic';
import { GridMinimal } from './GridMinimal';
import { GridStrip } from './GridStrip';

interface GridSlotProps {
  year: number;
  month: number;
  interactive: boolean;
  className?: string;
}

export function GridSlot({ year, month, interactive, className = '' }: GridSlotProps) {
  const { state } = useStore();

  return (
    <div
      className={`grid-slot ${className}`.trim()}
      style={{ '--density': state.density } as CSSProperties}
    >
      {state.gridStyle === 'classic' && (
        <GridClassic year={year} month={month} interactive={interactive} />
      )}
      {state.gridStyle === 'minimal' && (
        <GridMinimal year={year} month={month} interactive={interactive} />
      )}
      {state.gridStyle === 'strip' && (
        <GridStrip year={year} month={month} interactive={interactive} />
      )}
    </div>
  );
}
