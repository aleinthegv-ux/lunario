import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Eye, Printer, SlidersHorizontal, X } from 'lucide-react';
import { useT } from '../i18n';
import { useStore } from '../state/store';
import { MonthScrubber } from './MonthScrubber';
import { Button } from './controls/Button';
import { TurnStage } from './calendar/TurnStage';

interface CanvasProps {
  onOpenMobileDrawer: () => void;
}

const SHEET_W = 840;
const SHEET_H = 1188;

export function Canvas({ onOpenMobileDrawer }: CanvasProps) {
  const { state, dispatch } = useStore();
  const { t } = useT();

  const areaRef = useRef<HTMLDivElement>(null);
  const [boxSize, setBoxSize] = useState<{ w: number; h: number }>({ w: 960, h: 820 });
  const [exitVisible, setExitVisible] = useState(true);
  const hideTimerRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const measure = () => {
      setBoxSize({ w: el.clientWidth, h: el.clientHeight });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Compute responsive scale inside the drafting table (pure transform centering)
  const hasDesktopDrawer = !state.inspect && boxSize.w > 1100;
  const availW = boxSize.w - (hasDesktopDrawer ? 280 : 0);
  const padX = availW < 640 ? 32 : 96;
  const padY = state.inspect ? (boxSize.w < 640 ? 32 : 56) : boxSize.w < 640 ? 96 : 168;
  const baseFit = Math.max(
    0.2,
    Math.min((availW - padX) / SHEET_W, (boxSize.h - padY) / SHEET_H)
  );
  const inspectMax = Math.min((boxSize.w - 32) / SHEET_W, (boxSize.h - 32) / SHEET_H);
  const scale = state.inspect ? Math.min(inspectMax, baseFit * 1.12) : baseFit;
  const offsetX = hasDesktopDrawer ? 140 : 0;
  const offsetY = state.inspect ? 0 : -18;

  // Keyboard month stepping (NO animation, per Emil's rule) + Esc to exit Inspect Print
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isInput) return;

      if (e.key === 'Escape' && state.inspect) {
        e.preventDefault();
        dispatch({ type: 'SET_INSPECT', inspect: false });
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        dispatch({ type: 'SET_MONTH', month: state.month + 1, mode: 'instant' });
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        dispatch({ type: 'SET_MONTH', month: state.month - 1, mode: 'instant' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.month, state.inspect, dispatch]);

  // Auto-hide Inspect Print Exit control after 2s of no pointer movement
  useEffect(() => {
    if (!state.inspect) {
      setExitVisible(true);
      return;
    }
    const showAndSchedule = () => {
      setExitVisible(true);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        setExitVisible(false);
      }, 2000);
    };
    showAndSchedule();
    window.addEventListener('pointermove', showAndSchedule);
    return () => {
      window.removeEventListener('pointermove', showAndSchedule);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [state.inspect]);

  const enterInspect = () => {
    dispatch({ type: 'SET_INSPECT', inspect: true });
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const exitInspect = () => {
    dispatch({ type: 'SET_INSPECT', inspect: false });
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <main
      ref={areaRef}
      className={`drafting-canvas ${state.inspect ? 'is-inspecting' : ''}`}
      onClick={() => {
        if (!state.inspect && state.selection) {
          dispatch({ type: 'SET_SELECTION', selection: null });
        }
      }}
    >
      {/* Subtle 4% darkening veil in Inspect Print */}
      <div className="canvas-inspect-veil" aria-hidden="true" />

      {/* Top Toolbar */}
      <div
        className={`canvas-toolbar ${state.inspect ? 'is-hidden' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="canvas-toolbar-left">
          <Button className="mobile-studio-btn" onClick={onOpenMobileDrawer}>
            <SlidersHorizontal size={14} strokeWidth={1.25} />
            <span>{t('studioToggle')}</span>
          </Button>
        </div>
        <div className="canvas-toolbar-right">
          <Button aria-label={t('printSheet')} onClick={() => window.print()}>
            <Printer size={14} strokeWidth={1.25} />
            <span>{t('printSheet')}</span>
          </Button>
          <Button aria-label={t('inspectPrint')} onClick={enterInspect}>
            <Eye size={14} strokeWidth={1.25} />
            <span>{t('inspectPrint')}</span>
          </Button>
        </div>
      </div>

      {/* Inspect Print Floating Exit Button */}
      {state.inspect && (
        <button
          type="button"
          className={`inspect-exit-btn ${exitVisible ? 'is-visible' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            exitInspect();
          }}
        >
          <X size={14} strokeWidth={1.25} />
          <span>{t('exitInspect')}</span>
        </button>
      )}

      {/* Centered Calendar Sheet */}
      <div className="canvas-sheet-wrap">
        <div
          className={`canvas-sheet-scaler ${state.inspect ? 'is-inspecting' : ''}`}
          style={{
            width: `${SHEET_W}px`,
            height: `${SHEET_H}px`,
          }}
        >
          <div
            className="canvas-sheet-inner"
            style={{
              width: `${SHEET_W}px`,
              height: `${SHEET_H}px`,
              transform: `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})`,
              transformOrigin: 'center center',
            }}
          >
            <TurnStage canvasScale={scale} />
          </div>
        </div>
      </div>

      {/* Bottom Month Scrubber */}
      <div
        className={`canvas-scrubber-bar ${state.inspect ? 'is-hidden' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <MonthScrubber />
      </div>
    </main>
  );
}
