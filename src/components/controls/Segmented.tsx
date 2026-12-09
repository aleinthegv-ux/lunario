import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  ariaLabel: string;
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  compact?: boolean;
}

export function Segmented<T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
  compact = false,
}: SegmentedProps<T>) {
  const groupRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  const measure = useCallback(() => {
    const idx = options.findIndex((o) => o.value === value);
    const btn = btnRefs.current[idx];
    const group = groupRef.current;
    if (!btn || !group) return;
    setIndicator({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
    });
  }, [options, value]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(group);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={ariaLabel}
      className={`ctrl-segmented ${compact ? 'is-compact' : ''}`}
    >
      {indicator && (
        <span
          className="ctrl-segmented-pill"
          aria-hidden="true"
          style={{
            width: `${indicator.width}px`,
            transform: `translateX(${indicator.left - 2}px)`,
          }}
        />
      )}
      {options.map((opt, idx) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            className={`ctrl-segmented-btn ${active ? 'is-active' : ''}`}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
