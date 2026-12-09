# Lunario

Editorial wall-calendar layout studio inspired by classic large-format workshop calendars and Milanese print design.

## Features
- **3 Layout Archetypes**: Classic Workshop, Full-Bleed Editorial, and Swiss Brutalist Grid.
- **3 Independent Grid Styles**: Classic, Minimal, and Linear Strip, powered by container-query sizing and `tabular-nums`.
- **3 Curated Typography Pairings**: *Milano* (Bodoni Moda + Hanken Grotesk + Archivo Narrow), *Zurigo* (Archivo + Fragment Mono), and *Parigi* (Gloock + Hanken Grotesk + Fragment Mono).
- **4 Languages & Holiday Calendars**: Instant switching across Italian (`IT`), English (`EN` / GB), French (`FR`), and Spanish (`ES`) with accurate leap years, ISO week numbers, and national holidays.
- **Tactile Photo & Paper Controls**: Drag-and-drop photo well with IndexedDB persistence, 1:1 rubber-band crop/pan, film tone filters, paper stock tints, procedural grain, spiral/eyelet binding, and **Inspect Print** fullscreen preview.

## Development

```bash
npm install
npm run dev
```

## Build & Verification

```bash
node src/lib/calendar.check.ts
npm run build
```
