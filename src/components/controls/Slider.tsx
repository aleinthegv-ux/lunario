import { useId } from 'react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  formatValue?: (val: number) => string;
  onChange: (val: number) => void;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  formatValue,
  onChange,
}: SliderProps) {
  const id = useId();
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const readout = formatValue ? formatValue(value) : `${Math.round(pct)}%`;

  return (
    <div className="ctrl-slider">
      <div className="ctrl-slider-head">
        <label htmlFor={id} className="ctrl-label">
          {label}
        </label>
        <span className="ctrl-readout tabular">{readout}</span>
      </div>
      <div className="ctrl-slider-track-wrap">
        <div className="ctrl-slider-track" aria-hidden="true">
          <div className="ctrl-slider-fill" style={{ width: `${pct}%` }} />
        </div>
        <input
          id={id}
          type="range"
          className="ctrl-slider-input"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
        />
      </div>
    </div>
  );
}
