import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import type { Lang } from '../i18n/strings';
import type { WeekStart } from '../lib/calendar';
import { deletePhotoBlob, loadPhotoBlobs, savePhotoBlob } from '../lib/photoDb';

export type TemplateId = 'workshop' | 'editorial' | 'swiss';
export type GridStyleId = 'classic' | 'minimal' | 'strip';
export type PairingId = 'milano' | 'zurigo' | 'parigi';
export type BindingId = 'spiral' | 'eyelet' | 'none';
export type FilterId = 'original' | 'warm' | 'bw' | 'faded';
export type PaperTintId = 'cotton' | 'linen' | 'ivory' | 'ecru' | 'mist';
export type AccentId = 'camel' | 'mustard' | 'sage' | 'sienna' | 'ink';

export const PAPER_TINTS: Record<PaperTintId, { hex: string; labelKey: 'tintCotton' | 'tintLinen' | 'tintIvory' | 'tintEcru' | 'tintMist' }> = {
  cotton: { hex: '#F5F0E6', labelKey: 'tintCotton' },
  linen: { hex: '#EEE6D6', labelKey: 'tintLinen' },
  ivory: { hex: '#F4EEDF', labelKey: 'tintIvory' },
  ecru: { hex: '#E8DEC8', labelKey: 'tintEcru' },
  mist: { hex: '#ECEAE4', labelKey: 'tintMist' },
};

export const ACCENTS: Record<AccentId, { hex: string; labelKey: 'accentCamel' | 'accentMustard' | 'accentSage' | 'accentSienna' | 'accentInk' }> = {
  camel: { hex: '#8A6A43', labelKey: 'accentCamel' },
  mustard: { hex: '#9A7A2A', labelKey: 'accentMustard' },
  sage: { hex: '#7E8466', labelKey: 'accentSage' },
  sienna: { hex: '#9C5B3F', labelKey: 'accentSienna' },
  ink: { hex: '#2B2621', labelKey: 'accentInk' },
};

export interface PhotoItem {
  id: string;
  src: string;
  w: number;
  h: number;
  builtin: boolean;
}

export interface CropState {
  x: number; // normalized -1 .. 1
  y: number; // normalized -1 .. 1
  scale: number; // 1 .. 3
}

export interface MonthPage {
  photoId: string | null;
  crop: CropState;
  filter: FilterId;
}

export type Selection =
  | null
  | { kind: 'photo' }
  | { kind: 'day'; key: string }
  | { kind: 'paper' };

export interface TurnState {
  dir: 1 | -1;
  from: number;
  fromYear: number;
  seq: number;
  kind: 'turn' | 'scrub';
}

export interface AtelierState {
  lang: Lang;
  year: number;
  month: number; // 0..11
  template: TemplateId;
  gridStyle: GridStyleId;
  pairing: PairingId;
  density: number; // 0..1
  margin: number; // 0..1
  grain: number; // 0..1
  paperTint: PaperTintId;
  accent: AccentId;
  binding: BindingId;
  perforation: boolean;
  weekStart: WeekStart;
  showWeekNumbers: boolean;
  showHolidays: boolean;
  photos: PhotoItem[];
  pages: Record<number, MonthPage>;
  highlights: Record<string, { label: string }>;
  dayPhotos: Record<string, string>;
  selection: Selection;
  inspect: boolean;
  turn: TurnState | null;
}

export const BUILTIN_PHOTOS: PhotoItem[] = [
  { id: 'p1', src: '/photos/p1.jpg', w: 1152, h: 864, builtin: true },
  { id: 'p2', src: '/photos/p2.jpg', w: 864, h: 1152, builtin: true },
  { id: 'p3', src: '/photos/p3.jpg', w: 1152, h: 864, builtin: true },
  { id: 'p4', src: '/photos/p4.jpg', w: 864, h: 1152, builtin: true },
  { id: 'p5', src: '/photos/p5.jpg', w: 1152, h: 864, builtin: true },
  { id: 'p6', src: '/photos/p6.jpg', w: 864, h: 1152, builtin: true },
  { id: 'p7', src: '/photos/p7.jpg', w: 1152, h: 864, builtin: true },
  { id: 'p8', src: '/photos/p8.jpg', w: 864, h: 1152, builtin: true },
];

const DEFAULT_CROP: CropState = { x: 0, y: 0, scale: 1 };

function createDefaultPages(): Record<number, MonthPage> {
  const pages: Record<number, MonthPage> = {};
  for (let m = 0; m < 12; m++) {
    const builtin = BUILTIN_PHOTOS[m % BUILTIN_PHOTOS.length];
    pages[m] = {
      photoId: builtin.id,
      crop: { ...DEFAULT_CROP },
      filter: 'original',
    };
  }
  return pages;
}

const STORAGE_KEY = 'lunario.v1';

interface PersistedSlice {
  lang: Lang;
  year: number;
  month: number;
  template: TemplateId;
  gridStyle: GridStyleId;
  pairing: PairingId;
  density: number;
  margin: number;
  grain: number;
  paperTint: PaperTintId;
  accent: AccentId;
  binding: BindingId;
  perforation: boolean;
  weekStart: WeekStart;
  showWeekNumbers: boolean;
  showHolidays: boolean;
  uploadedPhotos: Array<{ id: string; w: number; h: number }>;
  pages: Record<number, MonthPage>;
  highlights: Record<string, { label: string }>;
  dayPhotos: Record<string, string>;
}

function readPersisted(): Partial<PersistedSlice> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<PersistedSlice>;
  } catch {
    return null;
  }
}

function readQueryOverrides(): Partial<AtelierState> {
  if (typeof window === 'undefined') return {};
  const sp = new URLSearchParams(window.location.search);
  const out: Partial<AtelierState> = {};

  const lang = sp.get('lang');
  if (lang === 'it' || lang === 'en' || lang === 'fr' || lang === 'es') {
    out.lang = lang;
  }

  const tpl = sp.get('template');
  if (tpl === 'workshop' || tpl === 'editorial' || tpl === 'swiss') {
    out.template = tpl;
    if (tpl === 'workshop') {
      out.gridStyle = 'classic';
      out.binding = 'spiral';
      out.perforation = true;
    } else if (tpl === 'editorial') {
      out.gridStyle = 'minimal';
      out.binding = 'eyelet';
      out.perforation = false;
    } else {
      out.gridStyle = 'strip';
      out.binding = 'none';
      out.perforation = false;
    }
  }

  const grid = sp.get('grid');
  if (grid === 'classic' || grid === 'minimal' || grid === 'strip') {
    out.gridStyle = grid;
  }

  const pairing = sp.get('pairing');
  if (pairing === 'milano' || pairing === 'zurigo' || pairing === 'parigi') {
    out.pairing = pairing;
  }

  const monthRaw = sp.get('month');
  if (monthRaw !== null) {
    const m = Number(monthRaw);
    if (Number.isInteger(m) && m >= 0 && m <= 11) {
      out.month = m;
    }
  }

  const yearRaw = sp.get('year');
  if (yearRaw !== null) {
    const y = Number(yearRaw);
    if (Number.isInteger(y) && y >= 1900 && y <= 2100) {
      out.year = y;
    }
  }

  if (sp.get('inspect') === '1') {
    out.inspect = true;
  }

  const sel = sp.get('select');
  if (sel === 'photo') {
    out.selection = { kind: 'photo' };
  } else if (sel === 'paper') {
    out.selection = { kind: 'paper' };
  } else if (sel && sel.startsWith('day:')) {
    const key = sel.slice(4);
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
      out.selection = { kind: 'day', key };
    }
  }

  const dp = sp.get('dayphoto');
  if (dp) {
    const colon = dp.indexOf(':');
    if (colon > 0) {
      const k = dp.slice(0, colon);
      const pid = dp.slice(colon + 1);
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && pid) {
        out.dayPhotos = { [k]: pid };
      }
    }
  }

  return out;
}

function getInitialState(): AtelierState {
  const saved = readPersisted();
  const query = readQueryOverrides();

  const base: AtelierState = {
    lang: saved?.lang ?? 'it',
    year: saved?.year ?? 2027,
    month: saved?.month ?? 0,
    template: saved?.template ?? 'workshop',
    gridStyle: saved?.gridStyle ?? 'classic',
    pairing: saved?.pairing ?? 'milano',
    density: saved?.density ?? 0.5,
    margin: saved?.margin ?? 0.5,
    grain: saved?.grain ?? 0.35,
    paperTint: saved?.paperTint ?? 'cotton',
    accent: saved?.accent ?? 'camel',
    binding: saved?.binding ?? 'spiral',
    perforation: saved?.perforation ?? true,
    weekStart: saved?.weekStart ?? 1,
    showWeekNumbers: saved?.showWeekNumbers ?? true,
    showHolidays: saved?.showHolidays ?? true,
    photos: BUILTIN_PHOTOS,
    pages: saved?.pages ?? createDefaultPages(),
    highlights: saved?.highlights ?? {},
    dayPhotos: saved?.dayPhotos ?? {},
    selection: null,
    inspect: false,
    turn: null,
  };

  return {
    ...base,
    ...query,
  };
}

export type AtelierAction =
  | { type: 'SET_LANG'; lang: Lang }
  | { type: 'SET_YEAR'; year: number; animate?: boolean }
  | { type: 'SET_MONTH'; month: number; mode: 'turn' | 'scrub' | 'instant' }
  | { type: 'CLEAR_TURN' }
  | { type: 'SET_TEMPLATE'; template: TemplateId }
  | { type: 'SET_GRID_STYLE'; gridStyle: GridStyleId }
  | { type: 'SET_PAIRING'; pairing: PairingId }
  | { type: 'SET_DENSITY'; density: number }
  | { type: 'SET_MARGIN'; margin: number }
  | { type: 'SET_GRAIN'; grain: number }
  | { type: 'SET_PAPER_TINT'; paperTint: PaperTintId }
  | { type: 'SET_ACCENT'; accent: AccentId }
  | { type: 'SET_BINDING'; binding: BindingId }
  | { type: 'SET_PERFORATION'; perforation: boolean }
  | { type: 'SET_WEEK_START'; weekStart: WeekStart }
  | { type: 'SET_SHOW_WEEK_NUMBERS'; show: boolean }
  | { type: 'SET_SHOW_HOLIDAYS'; show: boolean }
  | { type: 'SET_SELECTION'; selection: Selection }
  | { type: 'SET_INSPECT'; inspect: boolean }
  | { type: 'ADD_PHOTOS'; photos: PhotoItem[] }
  | { type: 'HYDRATE_UPLOADED_PHOTOS'; photos: PhotoItem[] }
  | { type: 'REMOVE_PHOTO_ITEM'; id: string }
  | { type: 'ASSIGN_PAGE_PHOTO'; month: number; photoId: string | null }
  | { type: 'SET_PAGE_CROP'; month: number; crop: CropState }
  | { type: 'SET_PAGE_FILTER'; month: number; filter: FilterId }
  | { type: 'SET_HIGHLIGHT'; key: string; label: string }
  | { type: 'REMOVE_HIGHLIGHT'; key: string }
  | { type: 'SET_DAY_PHOTO'; key: string; photoId: string | null };

function reducer(state: AtelierState, action: AtelierAction): AtelierState {
  switch (action.type) {
    case 'SET_LANG':
      return { ...state, lang: action.lang };
    case 'SET_YEAR': {
      const nextYear = Math.max(1900, Math.min(2100, action.year));
      if (nextYear === state.year) return state;
      const dir: 1 | -1 = nextYear > state.year ? 1 : -1;
      const turn: TurnState | null = action.animate
        ? {
            dir,
            from: state.month,
            fromYear: state.year,
            seq: (state.turn?.seq ?? 0) + 1,
            kind: 'turn',
          }
        : null;
      return { ...state, year: nextYear, turn };
    }
    case 'SET_MONTH': {
      const nextMonth = ((action.month % 12) + 12) % 12;
      if (nextMonth === state.month) return state;
      if (action.mode === 'instant') {
        return { ...state, month: nextMonth, turn: null };
      }
      const dir: 1 | -1 = nextMonth > state.month ? 1 : -1;
      return {
        ...state,
        month: nextMonth,
        turn: {
          dir,
          from: state.month,
          fromYear: state.year,
          seq: (state.turn?.seq ?? 0) + 1,
          kind: action.mode,
        },
      };
    }
    case 'CLEAR_TURN':
      return state.turn ? { ...state, turn: null } : state;
    case 'SET_TEMPLATE': {
      if (action.template === 'workshop') {
        return {
          ...state,
          template: 'workshop',
          gridStyle: 'classic',
          binding: 'spiral',
          perforation: true,
        };
      }
      if (action.template === 'editorial') {
        return {
          ...state,
          template: 'editorial',
          gridStyle: 'minimal',
          binding: 'eyelet',
          perforation: false,
        };
      }
      return {
        ...state,
        template: 'swiss',
        gridStyle: 'strip',
        binding: 'none',
        perforation: false,
      };
    }
    case 'SET_GRID_STYLE':
      return { ...state, gridStyle: action.gridStyle };
    case 'SET_PAIRING':
      return { ...state, pairing: action.pairing };
    case 'SET_DENSITY':
      return { ...state, density: Math.max(0, Math.min(1, action.density)) };
    case 'SET_MARGIN':
      return { ...state, margin: Math.max(0, Math.min(1, action.margin)) };
    case 'SET_GRAIN':
      return { ...state, grain: Math.max(0, Math.min(1, action.grain)) };
    case 'SET_PAPER_TINT':
      return { ...state, paperTint: action.paperTint };
    case 'SET_ACCENT':
      return { ...state, accent: action.accent };
    case 'SET_BINDING':
      return { ...state, binding: action.binding };
    case 'SET_PERFORATION':
      return { ...state, perforation: action.perforation };
    case 'SET_WEEK_START':
      return { ...state, weekStart: action.weekStart };
    case 'SET_SHOW_WEEK_NUMBERS':
      return { ...state, showWeekNumbers: action.show };
    case 'SET_SHOW_HOLIDAYS':
      return { ...state, showHolidays: action.show };
    case 'SET_SELECTION':
      return { ...state, selection: action.selection };
    case 'SET_INSPECT':
      return {
        ...state,
        inspect: action.inspect,
        selection: action.inspect ? null : state.selection,
      };
    case 'ADD_PHOTOS':
      return { ...state, photos: [...action.photos, ...state.photos] };
    case 'HYDRATE_UPLOADED_PHOTOS': {
      const existingIds = new Set(state.photos.map((p) => p.id));
      const fresh = action.photos.filter((p) => !existingIds.has(p.id));
      if (fresh.length === 0) return state;
      return { ...state, photos: [...fresh, ...state.photos] };
    }
    case 'REMOVE_PHOTO_ITEM': {
      const photos = state.photos.filter((p) => p.id !== action.id);
      const nextPages = { ...state.pages };
      for (let m = 0; m < 12; m++) {
        if (nextPages[m]?.photoId === action.id) {
          nextPages[m] = { ...nextPages[m], photoId: null, crop: { ...DEFAULT_CROP } };
        }
      }
      const nextDayPhotos = { ...state.dayPhotos };
      for (const [k, pid] of Object.entries(nextDayPhotos)) {
        if (pid === action.id) {
          delete nextDayPhotos[k];
        }
      }
      return { ...state, photos, pages: nextPages, dayPhotos: nextDayPhotos };
    }
    case 'ASSIGN_PAGE_PHOTO': {
      const prev = state.pages[action.month] ?? {
        photoId: null,
        crop: { ...DEFAULT_CROP },
        filter: 'original',
      };
      return {
        ...state,
        pages: {
          ...state.pages,
          [action.month]: {
            ...prev,
            photoId: action.photoId,
            crop: { ...DEFAULT_CROP },
          },
        },
      };
    }
    case 'SET_PAGE_CROP': {
      const prev = state.pages[action.month];
      if (!prev) return state;
      return {
        ...state,
        pages: {
          ...state.pages,
          [action.month]: {
            ...prev,
            crop: action.crop,
          },
        },
      };
    }
    case 'SET_PAGE_FILTER': {
      const prev = state.pages[action.month];
      if (!prev) return state;
      return {
        ...state,
        pages: {
          ...state.pages,
          [action.month]: {
            ...prev,
            filter: action.filter,
          },
        },
      };
    }
    case 'SET_HIGHLIGHT':
      return {
        ...state,
        highlights: {
          ...state.highlights,
          [action.key]: { label: action.label },
        },
      };
    case 'REMOVE_HIGHLIGHT': {
      const next = { ...state.highlights };
      delete next[action.key];
      return { ...state, highlights: next };
    }
    case 'SET_DAY_PHOTO': {
      if (action.photoId === null) {
        const next = { ...state.dayPhotos };
        delete next[action.key];
        return { ...state, dayPhotos: next };
      }
      return {
        ...state,
        dayPhotos: {
          ...state.dayPhotos,
          [action.key]: action.photoId,
        },
      };
    }
    default:
      return state;
  }
}

export type UploadAssignTarget = boolean | { dayKey: string };

interface StoreContextValue {
  state: AtelierState;
  dispatch: React.Dispatch<AtelierAction>;
  uploadFiles: (files: FileList | File[], assignTarget?: UploadAssignTarget) => Promise<void>;
  deleteUploadedPhoto: (id: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

async function downscaleToJpeg(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image decode failed'));
      img.src = url;
    });
    const maxDim = 2400;
    let w = img.naturalWidth || 1200;
    let h = img.naturalHeight || 900;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { blob: file, w, h };
    }
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Canvas toBlob failed'))),
        'image/jpeg',
        0.9
      );
    });
    return { blob, w, h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function readImageDimensions(url: string): Promise<{ w: number; h: number }> {
  const img = new Image();
  img.decoding = 'async';
  return new Promise((resolve) => {
    img.onload = () => resolve({ w: img.naturalWidth || 1200, h: img.naturalHeight || 900 });
    img.onerror = () => resolve({ w: 1200, h: 900 });
    img.src = url;
  });
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState);
  const saveTimer = useRef<number | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  // Hydrate uploaded photos from IndexedDB on boot
  useEffect(() => {
    let active = true;
    const saved = readPersisted();
    const dimMap = new Map<string, { w: number; h: number }>();
    for (const meta of saved?.uploadedPhotos ?? []) {
      dimMap.set(meta.id, { w: meta.w, h: meta.h });
    }

    loadPhotoBlobs()
      .then(async (blobs) => {
        if (!active || blobs.size === 0) return;
        const hydrated: PhotoItem[] = [];
        for (const [id, blob] of blobs.entries()) {
          const url = URL.createObjectURL(blob);
          objectUrlsRef.current.push(url);
          const dims = dimMap.get(id) ?? (await readImageDimensions(url));
          hydrated.push({
            id,
            src: url,
            w: dims.w,
            h: dims.h,
            builtin: false,
          });
        }
        if (active && hydrated.length > 0) {
          dispatch({ type: 'HYDRATE_UPLOADED_PHOTOS', photos: hydrated });
        }
      })
      .catch(() => {
        // IndexedDB unavailable in restricted modes; silently ignore
      });

    return () => {
      active = false;
      for (const u of objectUrlsRef.current) {
        URL.revokeObjectURL(u);
      }
      objectUrlsRef.current = [];
    };
  }, []);

  // Persist slice debounced 300ms
  useEffect(() => {
    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current);
    }
    saveTimer.current = window.setTimeout(() => {
      const slice: PersistedSlice = {
        lang: state.lang,
        year: state.year,
        month: state.month,
        template: state.template,
        gridStyle: state.gridStyle,
        pairing: state.pairing,
        density: state.density,
        margin: state.margin,
        grain: state.grain,
        paperTint: state.paperTint,
        accent: state.accent,
        binding: state.binding,
        perforation: state.perforation,
        weekStart: state.weekStart,
        showWeekNumbers: state.showWeekNumbers,
        showHolidays: state.showHolidays,
        uploadedPhotos: state.photos
          .filter((p) => !p.builtin)
          .map((p) => ({ id: p.id, w: p.w, h: p.h })),
        pages: state.pages,
        highlights: state.highlights,
        dayPhotos: state.dayPhotos,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
      } catch {
        // Ignore quota errors
      }
    }, 300);

    return () => {
      if (saveTimer.current !== null) {
        window.clearTimeout(saveTimer.current);
      }
    };
  }, [
    state.lang,
    state.year,
    state.month,
    state.template,
    state.gridStyle,
    state.pairing,
    state.density,
    state.margin,
    state.grain,
    state.paperTint,
    state.accent,
    state.binding,
    state.perforation,
    state.weekStart,
    state.showWeekNumbers,
    state.showHolidays,
    state.photos,
    state.pages,
    state.highlights,
    state.dayPhotos,
  ]);

  const uploadFiles = async (
    files: FileList | File[],
    assignTarget: UploadAssignTarget = false
  ) => {
    const arr = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (arr.length === 0) return;

    const added: PhotoItem[] = [];
    for (const file of arr) {
      try {
        const { blob, w, h } = await downscaleToJpeg(file);
        const id = `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        await savePhotoBlob(id, blob);
        const src = URL.createObjectURL(blob);
        objectUrlsRef.current.push(src);
        added.push({ id, src, w, h, builtin: false });
      } catch {
        // Skip unreadable files
      }
    }

    if (added.length > 0) {
      dispatch({ type: 'ADD_PHOTOS', photos: added });
      if (assignTarget === true) {
        dispatch({ type: 'ASSIGN_PAGE_PHOTO', month: state.month, photoId: added[0].id });
      } else if (typeof assignTarget === 'object' && assignTarget !== null && 'dayKey' in assignTarget) {
        dispatch({ type: 'SET_DAY_PHOTO', key: assignTarget.dayKey, photoId: added[0].id });
      }
    }
  };

  const deleteUploadedPhoto = async (id: string) => {
    await deletePhotoBlob(id).catch(() => {});
    dispatch({ type: 'REMOVE_PHOTO_ITEM', id });
  };

  return (
    <StoreContext.Provider value={{ state, dispatch, uploadFiles, deleteUploadedPhoto }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
