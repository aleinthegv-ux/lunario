import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useStore } from '../../state/store';
import { Page } from './Page';

interface TurnStageProps {
  canvasScale: number;
}

export function TurnStage({ canvasScale }: TurnStageProps) {
  const { state, dispatch } = useStore();
  const reduced = useReducedMotion();

  const slowmo =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('slowmo') === '1';
  const mult = slowmo ? 5 : 1;

  const turn = state.turn;
  const hasBinding = state.binding !== 'none';

  useEffect(() => {
    if (!turn) return;
    let ms = 620;
    if (reduced) {
      ms = 180;
    } else if (turn.kind === 'scrub') {
      ms = 120;
    } else if (!hasBinding) {
      ms = 480;
    }
    const timer = window.setTimeout(() => {
      dispatch({ type: 'CLEAR_TURN' });
    }, ms * mult + 20);
    return () => window.clearTimeout(timer);
  }, [turn, reduced, hasBinding, mult, dispatch]);

  // Steady state (no active turn)
  if (!turn) {
    return (
      <div className="turn-stage">
        <div className="turn-contact-shadow" aria-hidden="true" />
        <Page
          year={state.year}
          month={state.month}
          canvasScale={canvasScale}
          interactive={!state.inspect}
        />
      </div>
    );
  }

  // Reduced motion or scrub: crisp opacity crossfade
  if (reduced || turn.kind === 'scrub') {
    const dur = (reduced ? 0.18 : 0.12) * mult;
    return (
      <div className="turn-stage">
        <div className="turn-contact-shadow" aria-hidden="true" />
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={`${state.year}-${state.month}`}
            className="turn-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: dur, ease: [0.23, 1, 0.32, 1] }}
          >
            <Page
              year={state.year}
              month={state.month}
              canvasScale={canvasScale}
              interactive={!state.inspect}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // Unbound ("none") editorial sheet replacement: blur exit + clip-path photo reveal
  if (!hasBinding) {
    return (
      <div className="turn-stage is-unbound">
        <div className="turn-contact-shadow" aria-hidden="true" />
        <div className="turn-layer is-under">
          <motion.div
            key={`new-${turn.seq}`}
            className="unbound-reveal"
            initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.92 }}
            animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
            transition={{ duration: 0.42 * mult, ease: [0.23, 1, 0.32, 1] }}
          >
            <Page
              year={state.year}
              month={state.month}
              canvasScale={canvasScale}
              interactive={!state.inspect}
            />
          </motion.div>
        </div>

        <motion.div
          key={`old-${turn.seq}`}
          className="turn-layer is-over"
          initial={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          animate={{ opacity: 0, y: -8, filter: 'blur(2px)' }}
          transition={{ duration: 0.26 * mult, ease: [0.23, 1, 0.32, 1] }}
        >
          <Page
            year={turn.fromYear}
            month={turn.from}
            canvasScale={canvasScale}
            interactive={false}
          />
        </motion.div>
      </div>
    );
  }

  // Bound (spiral or eyelet): physical 3D overhead page turn
  const turnDur = 0.62 * mult;
  const easeTurn: [number, number, number, number] = [0.77, 0, 0.175, 1];

  if (turn.dir === 1) {
    // Forward: new month sits underneath; old month lifts toward viewer (+rotateX) and up over binding
    return (
      <div className="turn-stage is-3d">
        <div className="turn-contact-shadow" aria-hidden="true" />
        <div className="turn-layer is-under">
          <Page
            year={state.year}
            month={state.month}
            canvasScale={canvasScale}
            interactive={!state.inspect}
          />
          <motion.div
            key={`cast-${turn.seq}`}
            className="turn-cast-shadow"
            aria-hidden="true"
            initial={{ opacity: 0.16 }}
            animate={{ opacity: 0 }}
            transition={{ duration: turnDur, ease: easeTurn }}
          />
        </div>

        <motion.div
          key={`flip-fwd-${turn.seq}`}
          className="turn-layer is-over turn-sheet-3d"
          initial={{ rotateX: 0, opacity: 1 }}
          animate={{ rotateX: 165, opacity: [1, 1, 0] }}
          transition={{
            rotateX: { duration: turnDur, ease: easeTurn },
            opacity: { duration: turnDur, times: [0, 0.75, 1], ease: 'linear' },
          }}
        >
          <Page
            year={turn.fromYear}
            month={turn.from}
            canvasScale={canvasScale}
            interactive={false}
            lifted
          />
          <motion.div
            className="turn-shade-overlay"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.18 }}
            transition={{ duration: turnDur, ease: easeTurn }}
          />
        </motion.div>
      </div>
    );
  }

  // Backward: current (old) month stays below while previous (new) month drops from 165deg -> 0deg
  return (
    <div className="turn-stage is-3d">
      <div className="turn-contact-shadow" aria-hidden="true" />
      <div className="turn-layer is-under">
        <Page
          year={turn.fromYear}
          month={turn.from}
          canvasScale={canvasScale}
          interactive={false}
        />
        <motion.div
          key={`cast-back-${turn.seq}`}
          className="turn-cast-shadow"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.16 }}
          transition={{ duration: turnDur, ease: easeTurn }}
        />
      </div>

      <motion.div
        key={`flip-back-${turn.seq}`}
        className="turn-layer is-over turn-sheet-3d"
        initial={{ rotateX: 165, opacity: 0 }}
        animate={{ rotateX: 0, opacity: [0, 1, 1] }}
        transition={{
          rotateX: { duration: turnDur, ease: easeTurn },
          opacity: { duration: turnDur, times: [0, 0.25, 1], ease: 'linear' },
        }}
      >
        <Page
          year={state.year}
          month={state.month}
          canvasScale={canvasScale}
          interactive={!state.inspect}
          lifted
        />
        <motion.div
          className="turn-shade-overlay"
          aria-hidden="true"
          initial={{ opacity: 0.18 }}
          animate={{ opacity: 0 }}
          transition={{ duration: turnDur, ease: easeTurn }}
        />
      </motion.div>
    </div>
  );
}
