import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { ImagePlus } from 'lucide-react';
import { useT } from '../../i18n';
import { useStore } from '../../state/store';

interface PhotoFrameProps {
  month: number;
  canvasScale: number;
  interactive: boolean;
  className?: string;
}

export function PhotoFrame({
  month,
  canvasScale,
  interactive,
  className = '',
}: PhotoFrameProps) {
  const { state, dispatch, uploadFiles } = useStore();
  const { t } = useT();
  const reduced = useReducedMotion();

  const frameRef = useRef<HTMLDivElement>(null);
  const [frameSize, setFrameSize] = useState<{ w: number; h: number }>({ w: 720, h: 480 });
  const [dragOver, setDragOver] = useState(false);
  const [dropSeq, setDropSeq] = useState(0);

  const page = state.pages[month];
  const photo = state.photos.find((p) => p.id === page?.photoId) ?? null;
  const filter = page?.filter ?? 'original';
  const crop = page?.crop ?? { x: 0, y: 0, scale: 1 };
  const isSelected = interactive && !state.inspect && state.selection?.kind === 'photo';

  const panX = useMotionValue(0);
  const panY = useMotionValue(0);

  const dragState = useRef<{
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  }>({
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false,
  });

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => {
      setFrameSize({ w: el.clientWidth || 720, h: el.clientHeight || 480 });
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const iw = photo?.w || 1200;
  const ih = photo?.h || 900;
  const fw = frameSize.w;
  const fh = frameSize.h;
  const baseScale = Math.max(fw / iw, fh / ih);
  const rw = iw * baseScale * crop.scale;
  const rh = ih * baseScale * crop.scale;
  const mx = Math.max(0, (rw - fw) / 2);
  const my = Math.max(0, (rh - fh) / 2);

  // Keep motion values synced when crop, month, or frame size changes outside a drag
  useEffect(() => {
    if (dragState.current.pointerId !== null) return;
    panX.set(crop.x * mx);
    panY.set(crop.y * my);
  }, [crop.x, crop.y, mx, my, month, panX, panY]);

  const rubberBand = (val: number, bound: number) => {
    if (val > bound) return bound + (val - bound) * 0.35;
    if (val < -bound) return -bound + (val + bound) * 0.35;
    return val;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !photo || e.button !== 0) return;
    if (dragState.current.pointerId !== null) return;
    e.stopPropagation();

    dragState.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: panX.get(),
      startPanY: panY.get(),
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragState.current.pointerId !== e.pointerId) return;
    const scaleDiv = Math.max(0.1, canvasScale);
    const dx = (e.clientX - dragState.current.startClientX) / scaleDiv;
    const dy = (e.clientY - dragState.current.startClientY) / scaleDiv;

    if (Math.hypot(dx, dy) > 3) {
      dragState.current.moved = true;
    }

    panX.set(rubberBand(dragState.current.startPanX + dx, mx));
    panY.set(rubberBand(dragState.current.startPanY + dy, my));
  };

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (dragState.current.pointerId !== e.pointerId) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      const moved = dragState.current.moved;
      dragState.current.pointerId = null;

      if (!moved) {
        dispatch({ type: 'SET_SELECTION', selection: { kind: 'photo' } });
        return;
      }

      const clampedX = Math.max(-mx, Math.min(mx, panX.get()));
      const clampedY = Math.max(-my, Math.min(my, panY.get()));
      const trans = reduced
        ? { duration: 0.15, ease: [0.23, 1, 0.32, 1] as [number, number, number, number] }
        : { type: 'spring' as const, duration: 0.45, bounce: 0 };

      animate(panX, clampedX, trans);
      animate(panY, clampedY, trans);

      const nx = mx > 0 ? clampedX / mx : 0;
      const ny = my > 0 ? clampedY / my : 0;
      dispatch({
        type: 'SET_PAGE_CROP',
        month,
        crop: { ...crop, x: nx, y: ny },
      });
    },
    [crop, dispatch, month, mx, my, panX, panY, reduced]
  );

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!interactive || !photo) return;
    if (!isSelected && !e.ctrlKey) return;
    e.preventDefault();
    e.stopPropagation();
    const delta = -e.deltaY * 0.0022;
    const nextScale = Math.max(1, Math.min(3, crop.scale + delta));
    dispatch({
      type: 'SET_PAGE_CROP',
      month,
      crop: { ...crop, scale: Number(nextScale.toFixed(3)) },
    });
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    if (!interactive) return;
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);

    const photoId = e.dataTransfer.getData('application/x-lunario-photo');
    if (photoId) {
      dispatch({ type: 'ASSIGN_PAGE_PHOTO', month, photoId });
      dispatch({ type: 'SET_SELECTION', selection: { kind: 'photo' } });
      setDropSeq((s) => s + 1);
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadFiles([e.dataTransfer.files[0]], true);
      dispatch({ type: 'SET_SELECTION', selection: { kind: 'photo' } });
      setDropSeq((s) => s + 1);
    }
  };

  return (
    <div
      ref={frameRef}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? t('photoFrameAria') : undefined}
      className={`photo-frame ${dragOver ? 'is-dragover' : ''} ${isSelected ? 'is-selected' : ''} ${className}`.trim()}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        if (!photo) {
          dispatch({ type: 'SET_SELECTION', selection: { kind: 'photo' } });
        }
      }}
      onKeyDown={(e) => {
        if (!interactive) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          dispatch({ type: 'SET_SELECTION', selection: { kind: 'photo' } });
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onWheel={handleWheel}
      onDragOver={(e) => {
        if (!interactive) return;
        if (
          e.dataTransfer.types.includes('application/x-lunario-photo') ||
          e.dataTransfer.types.includes('Files')
        ) {
          e.preventDefault();
          e.stopPropagation();
          setDragOver(true);
        }
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      {photo ? (
        <motion.div
          key={`${photo.id}-${dropSeq}`}
          className={`photo-frame-inner filter-fx--${filter}`}
          initial={
            dropSeq > 0 && !reduced
              ? { scale: 1.06, opacity: 0 }
              : false
          }
          animate={{ scale: 1, opacity: 1 }}
          transition={
            reduced
              ? { duration: 0.16 }
              : { type: 'spring', duration: 0.5, bounce: 0.15 }
          }
        >
          <motion.img
            src={photo.src}
            alt=""
            draggable={false}
            className="photo-frame-img"
            style={{
              width: `${rw}px`,
              height: `${rh}px`,
              x: panX,
              y: panY,
            }}
          />
          <span className="photo-frame-tint" aria-hidden="true" />
        </motion.div>
      ) : (
        <div className="photo-frame-empty">
          <ImagePlus size={24} strokeWidth={1.25} />
          <span>{t('dropFrameHint')}</span>
        </div>
      )}
    </div>
  );
}
