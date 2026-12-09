import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { useT } from '../i18n';
import type { Lang } from '../i18n/strings';
import { monthName } from '../lib/calendar';
import {
  useStore,
  type BindingId,
  type GridStyleId,
  type PairingId,
  type TemplateId,
} from '../state/store';
import { Button } from './controls/Button';
import { Segmented } from './controls/Segmented';
import { Slider } from './controls/Slider';
import { Toggle } from './controls/Toggle';

function TemplateThumbnail({ id }: { id: TemplateId }) {
  if (id === 'workshop') {
    return (
      <svg width="44" height="62" viewBox="0 0 44 62" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="43" height="61" fill="var(--paper)" stroke="var(--hair-strong)" />
        {/* Spiral dots */}
        <line x1="6" y1="3.5" x2="38" y2="3.5" stroke="var(--ink-faint)" strokeWidth="1" strokeDasharray="1.5 2.5" />
        {/* Photo block */}
        <rect x="4" y="6" width="36" height="25" fill="var(--desk-shade)" fillOpacity="0.45" stroke="var(--hair-strong)" strokeWidth="0.75" />
        {/* Perforation */}
        <line x1="4" y1="33.5" x2="40" y2="33.5" stroke="var(--ink-faint)" strokeWidth="0.75" strokeDasharray="1 2" />
        {/* Title */}
        <rect x="4" y="36" width="20" height="4" fill="var(--ink)" fillOpacity="0.85" />
        {/* Grid lines */}
        <line x1="4" y1="43" x2="40" y2="43" stroke="var(--hair-strong)" strokeWidth="0.75" />
        <line x1="4" y1="48" x2="40" y2="48" stroke="var(--hair)" strokeWidth="0.75" />
        <line x1="4" y1="53" x2="40" y2="53" stroke="var(--hair)" strokeWidth="0.75" />
        <line x1="16" y1="43" x2="16" y2="57" stroke="var(--hair)" strokeWidth="0.75" />
        <line x1="28" y1="43" x2="28" y2="57" stroke="var(--hair)" strokeWidth="0.75" />
      </svg>
    );
  }
  if (id === 'editorial') {
    return (
      <svg width="44" height="62" viewBox="0 0 44 62" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="43" height="61" fill="var(--paper)" stroke="var(--hair-strong)" />
        {/* Full-bleed top photo */}
        <rect x="1" y="1" width="42" height="36" fill="var(--desk-shade)" fillOpacity="0.48" />
        {/* Eyelet */}
        <circle cx="22" cy="4" r="1.4" fill="var(--paper)" stroke="var(--camel-deep)" strokeWidth="0.8" />
        {/* Editorial italic-like title */}
        <rect x="4" y="40" width="22" height="4.5" fill="var(--ink)" fillOpacity="0.85" />
        {/* Right-aligned minimal grid */}
        <rect x="18" y="47" width="22" height="1" fill="var(--hair-strong)" />
        <rect x="18" y="50" width="22" height="1" fill="var(--hair)" />
        <rect x="18" y="53" width="22" height="1" fill="var(--hair)" />
        <rect x="18" y="56" width="22" height="1" fill="var(--hair)" />
      </svg>
    );
  }
  return (
    <svg width="44" height="62" viewBox="0 0 44 62" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="43" height="61" fill="var(--paper)" stroke="var(--hair-strong)" />
      {/* Big Swiss numeral */}
      <rect x="4" y="5" width="14" height="16" fill="var(--ink)" fillOpacity="0.88" />
      <rect x="4" y="24" width="13" height="2.5" fill="var(--ink-soft)" />
      {/* Top-right photo */}
      <rect x="21" y="5" width="19" height="31" fill="var(--desk-shade)" fillOpacity="0.45" stroke="var(--hair-strong)" strokeWidth="0.75" />
      {/* 2px Swiss rule */}
      <line x1="4" y1="40" x2="40" y2="40" stroke="var(--ink)" strokeWidth="1.5" />
      {/* Strip bottom */}
      <rect x="4" y="44" width="36" height="9" fill="var(--hair)" />
    </svg>
  );
}

interface DrawerProps {
  openMobile: boolean;
  onCloseMobile: () => void;
}

export function Drawer({ openMobile, onCloseMobile }: DrawerProps) {
  const { state, dispatch, uploadFiles, deleteUploadedPhoto } = useStore();
  const { locale, t } = useT();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [wellDragOver, setWellDragOver] = useState(false);

  const currentPhotoId = state.pages[state.month]?.photoId ?? null;
  const specimenMonth = monthName(locale, state.month, 'long');

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await uploadFiles(e.target.files, false);
      e.target.value = '';
    }
  };

  const handleWellDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setWellDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadFiles(e.dataTransfer.files, false);
    }
  };

  return (
    <aside
      className={`studio-drawer ${openMobile ? 'is-mobile-open' : ''}`}
      aria-label={t('studioToggle')}
    >
      {/* Header: Brand + Language Switcher */}
      <div className="drawer-header">
        <div className="drawer-brand-row">
          <span className="drawer-brand">{t('brand')}</span>
          <button
            type="button"
            className="drawer-mobile-close"
            onClick={onCloseMobile}
            aria-label={t('close')}
          >
            <X size={16} strokeWidth={1.25} />
          </button>
        </div>
        <Segmented<Lang>
          ariaLabel={t('languageLabel')}
          compact
          value={state.lang}
          onChange={(lang) => dispatch({ type: 'SET_LANG', lang })}
          options={[
            { value: 'it', label: 'IT' },
            { value: 'en', label: 'EN' },
            { value: 'fr', label: 'FR' },
            { value: 'es', label: 'ES' },
          ]}
        />
      </div>

      {/* 1. Layout Archetypes */}
      <section className="drawer-section">
        <h2 className="drawer-title">{t('sectionLayouts')}</h2>
        <div className="archetype-list" role="radiogroup" aria-label={t('sectionLayouts')}>
          {(
            [
              { id: 'workshop', label: t('tplWorkshop') },
              { id: 'editorial', label: t('tplEditorial') },
              { id: 'swiss', label: t('tplSwiss') },
            ] as const
          ).map((item) => {
            const active = state.template === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`archetype-row ${active ? 'is-active' : ''}`}
                onClick={() => dispatch({ type: 'SET_TEMPLATE', template: item.id })}
              >
                <TemplateThumbnail id={item.id} />
                <span className="archetype-name">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Photo Well */}
      <section
        className="drawer-section"
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setWellDragOver(true);
          }
        }}
        onDragLeave={() => setWellDragOver(false)}
        onDrop={handleWellDrop}
      >
        <h2 className="drawer-title">{t('sectionPhotos')}</h2>

        <div className={`photo-dropzone ${wellDragOver ? 'is-dragover' : ''}`}>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="sr-only"
            onChange={handleFileInput}
          />
          <Button
            className="photo-add-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Plus size={14} strokeWidth={1.25} />
            <span>{t('addPhotos')}</span>
          </Button>
          <p className="photo-dropzone-hint">{t('dropWellHint')}</p>
        </div>

        <div className="photo-well-grid">
          {state.photos.map((photo, index) => {
            const inUse = currentPhotoId === photo.id;
            return (
              <div key={photo.id} className="photo-print-wrap">
                <button
                  type="button"
                  draggable
                  className={`photo-print ${inUse ? 'is-in-use' : ''}`}
                  aria-label={`${t('photoAlt')} ${index + 1}${inUse ? ` — ${t('usedThisMonth')}` : ''}`}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-lunario-photo', photo.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() =>
                    dispatch({
                      type: 'ASSIGN_PAGE_PHOTO',
                      month: state.month,
                      photoId: photo.id,
                    })
                  }
                >
                  <img src={photo.src} alt={`${t('photoAlt')} ${index + 1}`} loading="lazy" />
                  {inUse && <span className="photo-used-dot" aria-hidden="true" />}
                </button>
                {!photo.builtin && (
                  <button
                    type="button"
                    className="photo-delete-btn"
                    aria-label={t('removePhoto')}
                    onClick={(e) => {
                      e.stopPropagation();
                      void deleteUploadedPhoto(photo.id);
                    }}
                  >
                    <Trash2 size={11} strokeWidth={1.25} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Typography */}
      <section className="drawer-section">
        <h2 className="drawer-title">{t('sectionTypography')}</h2>
        <div className="pairing-list" role="radiogroup" aria-label={t('sectionTypography')}>
          {(
            [
              { id: 'milano', label: t('pairingMilano') },
              { id: 'zurigo', label: t('pairingZurigo') },
              { id: 'parigi', label: t('pairingParigi') },
            ] as Array<{ id: PairingId; label: string }>
          ).map((p) => {
            const active = state.pairing === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-pairing={p.id}
                className={`pairing-card ${active ? 'is-active' : ''}`}
                onClick={() => dispatch({ type: 'SET_PAIRING', pairing: p.id })}
              >
                <span className="pairing-specimen">
                  <span className="pairing-specimen-display">{specimenMonth}</span>
                  <span className="pairing-specimen-num tabular">12</span>
                </span>
                <span className="pairing-name">{p.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Grid Style */}
      <section className="drawer-section">
        <h2 className="drawer-title">{t('sectionGridStyle')}</h2>
        <Segmented<GridStyleId>
          ariaLabel={t('sectionGridStyle')}
          value={state.gridStyle}
          onChange={(gridStyle) => dispatch({ type: 'SET_GRID_STYLE', gridStyle })}
          options={[
            { value: 'classic', label: t('gridClassic') },
            { value: 'minimal', label: t('gridMinimal') },
            { value: 'strip', label: t('gridStrip') },
          ]}
        />
      </section>

      {/* 5. Grid & Paper Controls */}
      <section className="drawer-section">
        <h2 className="drawer-title">{t('sectionGridPaper')}</h2>

        <div className="drawer-controls-stack">
          <Slider
            label={t('density')}
            value={state.density}
            min={0}
            max={1}
            step={0.01}
            onChange={(density) => dispatch({ type: 'SET_DENSITY', density })}
          />
          <Slider
            label={t('margin')}
            value={state.margin}
            min={0}
            max={1}
            step={0.01}
            onChange={(margin) => dispatch({ type: 'SET_MARGIN', margin })}
          />
          <Slider
            label={t('grain')}
            value={state.grain}
            min={0}
            max={1}
            step={0.01}
            onChange={(grain) => dispatch({ type: 'SET_GRAIN', grain })}
          />

          <div className="ctrl-group">
            <span className="ctrl-label">{t('binding')}</span>
            <Segmented<BindingId>
              ariaLabel={t('binding')}
              value={state.binding}
              onChange={(binding) => dispatch({ type: 'SET_BINDING', binding })}
              options={[
                { value: 'spiral', label: t('bindingSpiral') },
                { value: 'eyelet', label: t('bindingEyelet') },
                { value: 'none', label: t('bindingNone') },
              ]}
            />
          </div>

          <Toggle
            label={t('perforation')}
            checked={state.perforation}
            onChange={(perforation) => dispatch({ type: 'SET_PERFORATION', perforation })}
          />
          <Toggle
            label={t('weekNumbers')}
            checked={state.showWeekNumbers}
            onChange={(show) => dispatch({ type: 'SET_SHOW_WEEK_NUMBERS', show })}
          />
          <Toggle
            label={t('holidays')}
            checked={state.showHolidays}
            onChange={(show) => dispatch({ type: 'SET_SHOW_HOLIDAYS', show })}
          />
          <Toggle
            label={t('mondayStart')}
            checked={state.weekStart === 1}
            onChange={(on) => dispatch({ type: 'SET_WEEK_START', weekStart: on ? 1 : 0 })}
          />

          <div className="ctrl-year-row">
            <span className="ctrl-label">{t('year')}</span>
            <div className="ctrl-year-stepper">
              <button
                type="button"
                className="ctrl-step-btn"
                aria-label={t('prevYear')}
                onClick={() => dispatch({ type: 'SET_YEAR', year: state.year - 1, animate: true })}
              >
                <ChevronLeft size={14} strokeWidth={1.25} />
              </button>
              <span className="ctrl-year-val tabular">{state.year}</span>
              <button
                type="button"
                className="ctrl-step-btn"
                aria-label={t('nextYear')}
                onClick={() => dispatch({ type: 'SET_YEAR', year: state.year + 1, animate: true })}
              >
                <ChevronRight size={14} strokeWidth={1.25} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </aside>
  );
}
