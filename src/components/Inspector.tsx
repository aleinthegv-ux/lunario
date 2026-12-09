import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { useT } from '../i18n';
import { formatLongDate, holidays } from '../lib/calendar';
import {
  ACCENTS,
  PAPER_TINTS,
  useStore,
  type AccentId,
  type FilterId,
  type PaperTintId,
} from '../state/store';
import { Button } from './controls/Button';
import { Slider } from './controls/Slider';
import { Toggle } from './controls/Toggle';

export function Inspector() {
  const { state, dispatch, uploadFiles } = useStore();
  const { locale, country, t } = useT();
  const reduced = useReducedMotion();
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const dayFileInputRef = useRef<HTMLInputElement>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 760px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const selection = state.inspect ? null : state.selection;

  useEffect(() => {
    if (!selection) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        dispatch({ type: 'SET_SELECTION', selection: null });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selection, dispatch]);

  const page = state.pages[state.month];
  const photo = state.photos.find((p) => p.id === page?.photoId) ?? null;

  const title =
    selection?.kind === 'photo'
      ? t('inspectorPhoto')
      : selection?.kind === 'day'
        ? t('inspectorDay')
        : selection?.kind === 'paper'
          ? t('inspectorPaper')
          : '';

  const renderPhotoInspector = () => {
    const currentFilter = page?.filter ?? 'original';
    const currentZoom = page?.crop.scale ?? 1;

    const filters: Array<{ id: FilterId; label: string }> = [
      { id: 'original', label: t('filterOriginal') },
      { id: 'warm', label: t('filterWarm') },
      { id: 'bw', label: t('filterBw') },
      { id: 'faded', label: t('filterFaded') },
    ];

    return (
      <div className="inspector-body">
        <div className="ctrl-group">
          <span className="ctrl-label">{t('filterLabel')}</span>
          <div className="filter-grid">
            {filters.map((f) => {
              const active = currentFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  className={`filter-chip ${active ? 'is-active' : ''}`}
                  onClick={() =>
                    dispatch({ type: 'SET_PAGE_FILTER', month: state.month, filter: f.id })
                  }
                >
                  <span className={`filter-thumb filter-fx--${f.id}`}>
                    {photo ? <img src={photo.src} alt="" /> : <span className="filter-thumb-empty" />}
                  </span>
                  <span className="filter-name">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Slider
          label={t('zoom')}
          value={currentZoom}
          min={1}
          max={3}
          step={0.02}
          formatValue={(v) => `${v.toFixed(2)}×`}
          onChange={(scale) => {
            if (!page) return;
            dispatch({
              type: 'SET_PAGE_CROP',
              month: state.month,
              crop: { ...page.crop, scale },
            });
          }}
        />

        <div className="inspector-actions">
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              if (e.target.files && e.target.files.length > 0) {
                await uploadFiles([e.target.files[0]], true);
                e.target.value = '';
              }
            }}
          />
          <Button onClick={() => replaceInputRef.current?.click()}>{t('replacePhoto')}</Button>
          <Button
            onClick={() =>
              dispatch({
                type: 'SET_PAGE_CROP',
                month: state.month,
                crop: { x: 0, y: 0, scale: 1 },
              })
            }
          >
            {t('resetCrop')}
          </Button>
          <Button
            variant="danger"
            onClick={() => dispatch({ type: 'ASSIGN_PAGE_PHOTO', month: state.month, photoId: null })}
          >
            {t('removePhoto')}
          </Button>
        </div>
      </div>
    );
  };

  const renderDayInspector = (key: string) => {
    const [yy, mm, dd] = key.split('-').map(Number);
    const longDate = formatLongDate(locale, yy, mm - 1, dd);
    const existing = state.highlights[key];
    const isMarked = existing !== undefined;
    const holidayMap = state.showHolidays ? holidays(country, yy) : new Map<string, string>();
    const holidayName = holidayMap.get(key);
    const activeDayPhotoId = state.dayPhotos[key] ?? null;

    return (
      <div className="inspector-body">
        <p className="inspector-date-title">{longDate}</p>

        {holidayName && (
          <div className="inspector-holiday-box">
            <span className="ctrl-label">{t('publicHoliday')}</span>
            <span className="inspector-holiday-name">{holidayName}</span>
          </div>
        )}

        <Toggle
          label={t('markDay')}
          checked={isMarked}
          onChange={(on) => {
            if (on) {
              dispatch({ type: 'SET_HIGHLIGHT', key, label: existing?.label ?? '' });
            } else {
              dispatch({ type: 'REMOVE_HIGHLIGHT', key });
            }
          }}
        />

        <div className="ctrl-group">
          <label htmlFor="day-note-input" className="ctrl-label">
            {t('dayNote')}
          </label>
          <input
            id="day-note-input"
            type="text"
            maxLength={28}
            className="ctrl-input"
            placeholder={t('dayNotePlaceholder')}
            value={existing?.label ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              dispatch({ type: 'SET_HIGHLIGHT', key, label: val });
            }}
          />
        </div>

        <div className="ctrl-group">
          <span className="ctrl-label">{t('dayPhoto')}</span>
          <input
            ref={dayFileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              if (e.target.files && e.target.files.length > 0) {
                await uploadFiles([e.target.files[0]], { dayKey: key });
                e.target.value = '';
              }
            }}
          />
          <div className="day-photo-picker">
            {state.photos.map((p, idx) => {
              const active = activeDayPhotoId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`${t('photoAlt')} ${idx + 1}`}
                  aria-pressed={active}
                  className={`day-photo-thumb ${active ? 'is-active' : ''}`}
                  onClick={() =>
                    dispatch({
                      type: 'SET_DAY_PHOTO',
                      key,
                      photoId: active ? null : p.id,
                    })
                  }
                >
                  <img src={p.src} alt="" loading="lazy" />
                </button>
              );
            })}
          </div>
          <div className="inspector-actions">
            <Button onClick={() => dayFileInputRef.current?.click()}>
              {t('uploadDayPhoto')}
            </Button>
            {activeDayPhotoId && (
              <Button
                variant="danger"
                onClick={() => dispatch({ type: 'SET_DAY_PHOTO', key, photoId: null })}
              >
                {t('removeDayPhoto')}
              </Button>
            )}
          </div>
        </div>

        <div className="ctrl-group">
          <span className="ctrl-label">{t('accentTone')}</span>
          <div className="swatch-row">
            {(Object.keys(ACCENTS) as AccentId[]).map((id) => {
              const item = ACCENTS[id];
              const active = state.accent === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={t(item.labelKey)}
                  title={t(item.labelKey)}
                  aria-pressed={active}
                  className={`swatch-btn ${active ? 'is-active' : ''}`}
                  style={{ background: item.hex }}
                  onClick={() => dispatch({ type: 'SET_ACCENT', accent: id })}
                />
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderPaperInspector = () => {
    return (
      <div className="inspector-body">
        <div className="ctrl-group">
          <span className="ctrl-label">{t('paperTint')}</span>
          <div className="paper-swatch-list">
            {(Object.keys(PAPER_TINTS) as PaperTintId[]).map((id) => {
              const item = PAPER_TINTS[id];
              const active = state.paperTint === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  className={`paper-swatch-row ${active ? 'is-active' : ''}`}
                  onClick={() => dispatch({ type: 'SET_PAPER_TINT', paperTint: id })}
                >
                  <span className="paper-swatch-chip" style={{ background: item.hex }} />
                  <span className="paper-swatch-name">{t(item.labelKey)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Slider
          label={t('grain')}
          value={state.grain}
          min={0}
          max={1}
          step={0.01}
          onChange={(grain) => dispatch({ type: 'SET_GRAIN', grain })}
        />

        <div className="ctrl-group">
          <span className="ctrl-label">{t('accentTone')}</span>
          <div className="swatch-row">
            {(Object.keys(ACCENTS) as AccentId[]).map((id) => {
              const item = ACCENTS[id];
              const active = state.accent === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={t(item.labelKey)}
                  title={t(item.labelKey)}
                  aria-pressed={active}
                  className={`swatch-btn ${active ? 'is-active' : ''}`}
                  style={{ background: item.hex }}
                  onClick={() => dispatch({ type: 'SET_ACCENT', accent: id })}
                />
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {selection && (
        <motion.aside
          key="inspector"
          className="inspector-panel"
          aria-label={title}
          initial={
            reduced ? { opacity: 0 } : isMobile ? { opacity: 0, y: 24 } : { opacity: 0, x: 12 }
          }
          animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0, y: 0 }}
          exit={
            reduced
              ? { opacity: 0, transition: { duration: 0.14 } }
              : isMobile
                ? { opacity: 0, y: 24, transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] } }
                : { opacity: 0, x: 12, transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] } }
          }
          transition={
            reduced
              ? { duration: 0.16 }
              : { duration: 0.22, ease: [0.23, 1, 0.32, 1] }
          }
        >
          <div className="inspector-head">
            <h2 className="inspector-title">{title}</h2>
            <button
              type="button"
              className="inspector-close"
              aria-label={t('close')}
              onClick={() => dispatch({ type: 'SET_SELECTION', selection: null })}
            >
              <X size={15} strokeWidth={1.25} />
            </button>
          </div>
          {selection.kind === 'photo' && renderPhotoInspector()}
          {selection.kind === 'day' && renderDayInspector(selection.key)}
          {selection.kind === 'paper' && renderPaperInspector()}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
