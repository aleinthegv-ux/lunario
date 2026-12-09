import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useT } from '../i18n';
import { monthName } from '../lib/calendar';
import { useStore } from '../state/store';

export function MonthScrubber() {
  const { state, dispatch } = useStore();
  const { locale, t } = useT();
  const trackRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scrubbingRef = useRef(false);
  const activePointerRef = useRef<number | null>(null);
  const [underline, setUnderline] = useState<{ left: number; width: number } | null>(null);

  const measure = useCallback(() => {
    const btn = tabRefs.current[state.month];
    if (!btn) return;
    setUnderline({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
    });
  }, [state.month, state.lang]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [measure]);

  const monthFromClientX = (clientX: number): number | null => {
    const track = trackRef.current;
    if (!track) return null;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return null;
    const rel = Math.max(0, Math.min(0.9999, (clientX - rect.left) / rect.width));
    return Math.floor(rel * 12);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || activePointerRef.current !== null) return;
    activePointerRef.current = e.pointerId;
    scrubbingRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    if (!scrubbingRef.current && e.buttons === 1) {
      scrubbingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!scrubbingRef.current) return;
    const targetMonth = monthFromClientX(e.clientX);
    if (targetMonth !== null && targetMonth !== state.month) {
      dispatch({ type: 'SET_MONTH', month: targetMonth, mode: 'scrub' });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    if (scrubbingRef.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    activePointerRef.current = null;
    // Defer resetting scrubbing flag so click doesn't double-fire after drag
    window.setTimeout(() => {
      scrubbingRef.current = false;
    }, 0);
  };

  return (
    <nav className="scrubber-wrap" aria-label={t('monthNavAria')}>
      <div
        ref={trackRef}
        role="tablist"
        aria-label={t('monthNavAria')}
        className="scrubber-track"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {underline && (
          <span
            className="scrubber-indicator"
            aria-hidden="true"
            style={{
              width: `${underline.width}px`,
              transform: `translateX(${underline.left}px)`,
            }}
          />
        )}
        {Array.from({ length: 12 }, (_, idx) => {
          const active = idx === state.month;
          const shortLabel = monthName(locale, idx, 'short');
          const longLabel = monthName(locale, idx, 'long');
          return (
            <button
              key={idx}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={longLabel}
              className={`scrubber-tab tabular ${active ? 'is-active' : ''}`}
              onClick={() => {
                if (scrubbingRef.current) return;
                dispatch({ type: 'SET_MONTH', month: idx, mode: 'turn' });
              }}
            >
              {shortLabel}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
