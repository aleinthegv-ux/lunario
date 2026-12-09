export type CountryCode = 'IT' | 'GB' | 'FR' | 'ES';
export type WeekStart = 0 | 1;

export interface DayCell {
  key: string;
  y: number;
  m: number;
  d: number;
  inMonth: boolean;
  dow: number; // 0 = Sunday .. 6 = Saturday
}

export interface MonthGrid {
  weeks: DayCell[][];
  weekNumbers: number[];
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function makeDateKey(y: number, m: number, d: number): string {
  return `${y}-${pad2(m + 1)}-${pad2(d)}`;
}

export function makeNoonDate(y: number, m: number, d: number): Date {
  return new Date(y, m, d, 12, 0, 0, 0);
}

export function daysInMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0, 12, 0, 0, 0).getDate();
}

export function isoWeek(date: Date): number {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const jan1 = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc.getTime() - jan1.getTime()) / 86400000 + 1) / 7);
}

export function buildMonth(y: number, m: number, weekStart: WeekStart): MonthGrid {
  const dim = daysInMonth(y, m);
  const firstDay = makeNoonDate(y, m, 1);
  const offset = (firstDay.getDay() - weekStart + 7) % 7;
  const rows = Math.ceil((offset + dim) / 7);

  const weeks: DayCell[][] = [];
  const weekNumbers: number[] = [];

  for (let r = 0; r < rows; r++) {
    const row: DayCell[] = [];
    for (let c = 0; c < 7; c++) {
      const idx = r * 7 + c - offset;
      const cellDate = makeNoonDate(y, m, idx + 1);
      const cy = cellDate.getFullYear();
      const cm = cellDate.getMonth();
      const cd = cellDate.getDate();
      row.push({
        key: makeDateKey(cy, cm, cd),
        y: cy,
        m: cm,
        d: cd,
        inMonth: cy === y && cm === m,
        dow: cellDate.getDay(),
      });
    }
    weeks.push(row);

    // ISO week of the Thursday in that row (index with dow===4, or fallback to first in-month cell)
    const thursday = row.find((cell) => cell.dow === 4);
    const refCell = thursday ?? row.find((cell) => cell.inMonth) ?? row[0];
    weekNumbers.push(isoWeek(makeNoonDate(refCell.y, refCell.m, refCell.d)));
  }

  return { weeks, weekNumbers };
}

/**
 * Anonymous Gregorian Easter Sunday algorithm.
 */
export function easter(y: number): Date {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return makeNoonDate(y, month, day);
}

function addDays(date: Date, delta: number): Date {
  return makeNoonDate(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

function dateKey(date: Date): string {
  return makeDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

function nthWeekdayOfMonth(y: number, m: number, dow: number, nth: number): Date {
  const first = makeNoonDate(y, m, 1);
  const delta = (dow - first.getDay() + 7) % 7;
  return makeNoonDate(y, m, 1 + delta + (nth - 1) * 7);
}

function lastWeekdayOfMonth(y: number, m: number, dow: number): Date {
  const dim = daysInMonth(y, m);
  const last = makeNoonDate(y, m, dim);
  const delta = (last.getDay() - dow + 7) % 7;
  return makeNoonDate(y, m, dim - delta);
}

export function holidays(country: CountryCode, y: number): Map<string, string> {
  const map = new Map<string, string>();
  const easterSun = easter(y);
  const goodFri = addDays(easterSun, -2);
  const easterMon = addDays(easterSun, 1);

  if (country === 'IT') {
    map.set(makeDateKey(y, 0, 1), 'Capodanno');
    map.set(makeDateKey(y, 0, 6), 'Epifania');
    map.set(dateKey(easterSun), 'Pasqua');
    map.set(dateKey(easterMon), 'Pasquetta');
    map.set(makeDateKey(y, 3, 25), 'Festa della Liberazione');
    map.set(makeDateKey(y, 4, 1), 'Festa del Lavoro');
    map.set(makeDateKey(y, 5, 2), 'Festa della Repubblica');
    map.set(makeDateKey(y, 7, 15), 'Ferragosto');
    map.set(makeDateKey(y, 10, 1), 'Tutti i Santi');
    map.set(makeDateKey(y, 11, 8), 'Immacolata Concezione');
    map.set(makeDateKey(y, 11, 25), 'Natale');
    map.set(makeDateKey(y, 11, 26), 'Santo Stefano');
    return map;
  }

  if (country === 'FR') {
    map.set(makeDateKey(y, 0, 1), "Jour de l'An");
    map.set(dateKey(easterMon), 'Lundi de Pâques');
    map.set(makeDateKey(y, 4, 1), 'Fête du Travail');
    map.set(makeDateKey(y, 4, 8), 'Victoire 1945');
    map.set(dateKey(addDays(easterSun, 39)), 'Ascension');
    map.set(dateKey(addDays(easterSun, 50)), 'Lundi de Pentecôte');
    map.set(makeDateKey(y, 6, 14), 'Fête nationale');
    map.set(makeDateKey(y, 7, 15), 'Assomption');
    map.set(makeDateKey(y, 10, 1), 'Toussaint');
    map.set(makeDateKey(y, 10, 11), 'Armistice 1918');
    map.set(makeDateKey(y, 11, 25), 'Noël');
    return map;
  }

  if (country === 'ES') {
    map.set(makeDateKey(y, 0, 1), 'Año Nuevo');
    map.set(makeDateKey(y, 0, 6), 'Epifanía del Señor');
    map.set(dateKey(goodFri), 'Viernes Santo');
    map.set(makeDateKey(y, 4, 1), 'Fiesta del Trabajo');
    map.set(makeDateKey(y, 7, 15), 'Asunción de la Virgen');
    map.set(makeDateKey(y, 9, 12), 'Fiesta Nacional');
    map.set(makeDateKey(y, 10, 1), 'Todos los Santos');
    map.set(makeDateKey(y, 11, 6), 'Día de la Constitución');
    map.set(makeDateKey(y, 11, 8), 'Inmaculada Concepción');
    map.set(makeDateKey(y, 11, 25), 'Navidad');
    return map;
  }

  // GB (England & Wales)
  const jan1 = makeNoonDate(y, 0, 1);
  if (jan1.getDay() === 6) {
    map.set(makeDateKey(y, 0, 3), "New Year's Day (substitute)");
  } else if (jan1.getDay() === 0) {
    map.set(makeDateKey(y, 0, 2), "New Year's Day (substitute)");
  } else {
    map.set(makeDateKey(y, 0, 1), "New Year's Day");
  }

  map.set(dateKey(goodFri), 'Good Friday');
  map.set(dateKey(easterMon), 'Easter Monday');
  map.set(dateKey(nthWeekdayOfMonth(y, 4, 1, 1)), 'Early May Bank Holiday');
  map.set(dateKey(lastWeekdayOfMonth(y, 4, 1)), 'Spring Bank Holiday');
  map.set(dateKey(lastWeekdayOfMonth(y, 7, 1)), 'Summer Bank Holiday');

  const xmas = makeNoonDate(y, 11, 25);
  const xmasDow = xmas.getDay();
  if (xmasDow === 6) {
    // Saturday: Dec 27 Christmas substitute, Dec 28 Boxing Day substitute
    map.set(makeDateKey(y, 11, 27), 'Christmas Day (substitute)');
    map.set(makeDateKey(y, 11, 28), 'Boxing Day (substitute)');
  } else if (xmasDow === 0) {
    // Sunday: Dec 26 Boxing Day, Dec 27 Christmas substitute
    map.set(makeDateKey(y, 11, 26), 'Boxing Day');
    map.set(makeDateKey(y, 11, 27), 'Christmas Day (substitute)');
  } else if (xmasDow === 5) {
    // Friday: Dec 25 Christmas, Dec 28 Boxing Day substitute
    map.set(makeDateKey(y, 11, 25), 'Christmas Day');
    map.set(makeDateKey(y, 11, 28), 'Boxing Day (substitute)');
  } else {
    map.set(makeDateKey(y, 11, 25), 'Christmas Day');
    map.set(makeDateKey(y, 11, 26), 'Boxing Day');
  }

  return map;
}

export function capitalizeLocale(str: string, locale: string): string {
  if (!str) return str;
  const first = str.charAt(0).toLocaleUpperCase(locale);
  return first + str.slice(1);
}

export function monthName(locale: string, m: number, format: 'long' | 'short'): string {
  const raw = new Intl.DateTimeFormat(locale, { month: format }).format(makeNoonDate(2024, m, 1));
  return capitalizeLocale(raw.replace(/\.$/, ''), locale);
}

export function weekdayNames(
  locale: string,
  weekStart: WeekStart,
  format: 'short' | 'narrow'
): string[] {
  // Base Monday: 2024-01-01 is a Monday
  const fmt = new Intl.DateTimeFormat(locale, { weekday: format });
  const names: string[] = [];
  for (let i = 0; i < 7; i++) {
    const offset = weekStart === 1 ? i : (i + 6) % 7;
    const raw = fmt.format(makeNoonDate(2024, 0, 1 + offset)).replace(/\.$/, '');
    names.push(capitalizeLocale(raw, locale));
  }
  return names;
}

export function formatLongDate(locale: string, y: number, m: number, d: number): string {
  const raw = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(makeNoonDate(y, m, d));
  return capitalizeLocale(raw, locale);
}
