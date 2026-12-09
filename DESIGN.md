# Lunario — Design System

> A designer at a drafting table by a north-facing studio window in daylight, so the room is light and the paper is the brightest object.

---

## 1. Color Tokens

### Drafting Table & Studio Chrome
| Token | Value | Role |
|---|---|---|
| `--desk` | `#CBBFA9` | Drafting table base surface |
| `--desk-shade` | `#B9AC94` | Recessed punch holes & outer edge tone |
| `--chrome` | `#F1ECE3` | Curated Drawer background |
| `--chrome-raised` | `#F7F3EC` | Floating Inspector & popover surface |

### Ink & Hairlines
| Token | Value | Contrast / Role |
|---|---|---|
| `--ink` | `#2B2621` | Primary text, rules, active indicators |
| `--ink-soft` | `#5C534A` | Secondary labels & body copy (~7:1 on `--chrome`) |
| `--ink-faint` | `#857A6E` | Week numbers, disabled/decorative numerals only |
| `--hair` | `rgba(43, 38, 33, 0.12)` | Dividers, calendar cell hairlines |
| `--hair-strong` | `rgba(43, 38, 33, 0.22)` | Control borders, scrollbar thumb |

### Earth & Accent Palette
| Token | Value | Role |
|---|---|---|
| `--camel` | `#A8865B` | Used-photo indicator dot, subtle trim |
| `--camel-deep` | `#8A6A43` | Default date accent & focus ring (>=4.5:1 on paper) |
| `--mustard` | `#C8A24A` | Warm highlight swatch |
| `--mustard-deep` | `#9A7A2A` | Legible mustard accent for dates |
| `--mustard-wash` | `#E9D9A8` | Text selection background |
| `--sage` | `#7E8466` | Botanical earth accent |
| `--sienna` | `#9C5B3F` | Terracotta / burnt sienna accent |

### Paper Stock Tints
| ID | IT / EN / FR / ES | Hex |
|---|---|---|
| `cotton` | Cotone / Unbleached Cotton / Coton écru / Algodón | `#F5F0E6` |
| `linen` | Lino / Raw Linen / Lin brut / Lino | `#EEE6D6` |
| `ivory` | Avorio / Warm Ivory / Ivoire / Marfil | `#F4EEDF` |
| `ecru` | Ecru / Heavy Ecru / Écru / Crudo | `#E8DEC8` |
| `mist` | Nebbia / Stone Mist / Brume / Niebla | `#ECEAE4` |

---

## 2. Typography Pairings

Every numeral in the studio chrome and on the calendar artifact enforces `font-variant-numeric: tabular-nums lining-nums`. Section titles in the drawer use 13px / 600 sentence case.

| Pairing | Display Face | Body / Grid Text | Big Numerals | Micro Data |
|---|---|---|---|---|
| **Milano** (default) | Bodoni Moda Variable (incl. italic) | Hanken Grotesk Variable | Archivo Narrow Variable (800, condensed) | Fragment Mono |
| **Zurigo** | Archivo Variable (wdth 125, wght 800) | Archivo Variable | Archivo Variable (wdth 125, 800) | Fragment Mono |
| **Parigi** | Gloock | Hanken Grotesk Variable | Fragment Mono | Fragment Mono |

- **Studio UI Chrome**: Hanken Grotesk 13px / 1.45 (`--ink`), numeric readouts in Fragment Mono 12px (`--ink-soft`).

---

## 3. Spacing & Radii

4px spatial scale:
- `--s-1`: `4px`
- `--s-2`: `8px`
- `--s-3`: `12px`
- `--s-4`: `16px`
- `--s-5`: `24px`
- `--s-6`: `32px`
- `--s-7`: `48px`
- `--s-8`: `64px`
- `--s-9`: `96px`

Radii:
- `--r-0`: `0px` — Photo prints, calendar paper sheet, photo frames, accent swatches
- `--r-1`: `2px` — Buttons, segmented controls, inspector panel, text inputs
- `--r-pill`: `999px` — Toggle switch tracks only

---

## 4. Paper Shadows & Surface Light

Light originates from the upper-left studio window (`135deg`).

- **Paper Sheet (`--shadow-paper`)**:
  ```css
  0 0 0 0.5px rgba(70, 52, 30, 0.10),
  0 1px 1px rgba(70, 52, 30, 0.10),
  1px 3px 6px rgba(70, 52, 30, 0.08),
  4px 12px 24px -6px rgba(70, 52, 30, 0.14),
  10px 32px 56px -16px rgba(70, 52, 30, 0.22),
  18px 60px 90px -30px rgba(70, 52, 30, 0.20)
  ```
- **Lifted Paper During Turn (`--shadow-paper-lift`)**:
  Offsets scaled by `1.6x` and alphas increased by `+0.04`.
- **Photo Print (`--shadow-print`)**:
  `0 1px 2px rgba(70, 52, 30, 0.18), 0 4px 10px -4px rgba(70, 52, 30, 0.20)`
- **Floating Inspector (`--shadow-float`)**:
  `0 1px 2px rgba(70, 52, 30, 0.10), 0 12px 32px -12px rgba(70, 52, 30, 0.28)`
- **Light Falloff**: `linear-gradient(135deg, rgba(255, 255, 255, 0.07), transparent 40%, rgba(60, 40, 20, 0.035))`
- **Textures**: SVG `feTurbulence` (`baseFrequency="0.9"`, `numOctaves="2"`, `stitchTiles="stitch"`) passed through `<feColorMatrix type="matrix" values="0 0 0 0 0.17 0 0 0 0 0.15 0 0 0 0 0.13 0 0 0 0.55 0"/>` so noise specks darken cleanly without greying paper brightness, composited with `mix-blend-mode: multiply` (`0.18` on desk; `0` to `0.35` user-controlled on paper).

---

## 5. Layout & Motion Tokens

- **Sheet Container**: Fixed `840×1188px` A-series portrait canvas centered via GPU `transform: translate3d(offsetX, offsetY, 0) scale(scale)` (`transform-origin: center center`) so Inspect Print zoom and drawer slide run purely on the compositor.
- **Swiss Strip Sizing**: Horizontal strip inside `@container (min-aspect-ratio: 1 / 1)` sits top-aligned under the 2px rule (`height: min(100%, 200px)`, numerals `calc(min(10cqh, 2.2cqw) * (0.85 + density * 0.25))`); vertical 2-column strip otherwise.
- **Motion Curves & Durations**:
  - `--ease-out`: `cubic-bezier(0.23, 1, 0.32, 1)`
  - `--ease-in-out`: `cubic-bezier(0.77, 0, 0.175, 1)`
  - `--ease-drawer`: `cubic-bezier(0.32, 0.72, 0, 1)`
  - `--d-press`: `120ms`
  - `--d-fast`: `160ms`
  - `--d-ui`: `220ms`
  - `--d-sheet`: `360ms`
  - `--d-inspect`: `520ms` (exit `--d-inspect-exit`: `300ms`)
  - `--d-turn`: `620ms`
- **Sheet Entrance**: CSS `@keyframes sheet-enter` (`600ms var(--ease-out) 80ms both`, `opacity: 0; translateY(14px)`). Under `prefers-reduced-motion: reduce`, positional transforms drop to `0ms` and entrance uses `sheet-fade` (`250ms ease`).
- **Springs**:
  - Photo drop settle: `{ type: 'spring', duration: 0.5, bounce: 0.15 }`
  - Crop pan rubber-band release: `{ type: 'spring', duration: 0.45, bounce: 0 }`
- **Keyboard actions**: zero animation on keyboard month stepping (`ArrowLeft` / `ArrowRight` / `PageUp` / `PageDown`).
