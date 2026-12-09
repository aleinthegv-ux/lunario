# Lunario — Animation Audit & Plans

## Recon Summary (Phase 1)
- **Stack**: Vite 5 + React 18 + TypeScript + plain CSS custom tokens (`src/styles/tokens.css`, `src/styles/base.css`, `src/styles/app.css`) + `motion/react` v12 (`AnimatePresence`, `motion`, `animate`, `useMotionValue`, `useReducedMotion`).
- **Motion Locations**:
  - Tokens: `src/styles/tokens.css` (`--ease-out`, `--ease-in-out`, `--ease-drawer`, `--d-press`, `--d-fast`, `--d-ui`, `--d-sheet`, `--d-turn`)
  - CSS transitions & entrance keyframes: `src/styles/app.css` (`.atelier-shell`, `.studio-drawer`, `.canvas-toolbar`, `.canvas-sheet-wrap`, `.canvas-sheet-scaler`, `.canvas-sheet-inner`, `.canvas-scrubber-bar`, `.scrubber-indicator`, `.ctrl-segmented-pill`, `.ctrl-toggle-thumb`, `.photo-print`, `.ctrl-btn`)
  - JS/Spring motion: `src/components/calendar/TurnStage.tsx` (3D page flip & unbound blur/clip-path), `src/components/calendar/PhotoFrame.tsx` (drop spring & crop pan rubber-band), `src/components/Inspector.tsx` (mount/unmount slide).
- **Personality**: Tactile, editorial print studio — calm, physical paper weight, crisp 160–220ms UI responses, deliberate 620ms page turn.
- **Frequency Map**:
  - *100+ times/day (zero animation)*: Keyboard month stepping (`ArrowLeft`/`ArrowRight`/`PageUp`/`PageDown` in `Canvas.tsx`). Verified: uses `mode: 'instant'`, zero animation.
  - *Tens of times/day (fast/minimal)*: Scrubber clicks/scrubs, hover states (`@media (hover: hover) and (pointer: fine)`), press feedback (`scale(0.97)`).
  - *Occasional*: Inspector open/close, mobile drawer sheet, Inspect Print zoom, month page turn.

## Vetted Findings (Phases 2–3)

| # | Severity | Category | Location | Finding | Fix summary |
|---|---|---|---|---|---|
| 1 | HIGH | Performance | `src/styles/app.css:16-29, 809-826` | `.atelier-shell` transitions `grid-template-columns` and `.canvas-sheet-scaler` transitions `width`/`height` when toggling Inspect Print, forcing layout reflow every frame. | Move desktop drawer out of grid flow as a fixed panel (`transform` only) and animate only `transform: translate3d(...) scale(...)` on `.canvas-sheet-inner`. |
| 2 | MEDIUM | Accessibility | `src/styles/app.css:47-56, 481-519, 737-875, 1995-2023` | `prefers-reduced-motion: reduce` only suppresses `scroll-behavior` and JS motion hooks, leaving CSS `transform` transitions active on drawer, toolbar, scrubber, segmented pill, toggle thumb, and sheet zoom. | Add `@media (prefers-reduced-motion: reduce)` overrides replacing positional `transform` transitions with brief `opacity` transitions (keeping color/state comprehension). |
| 3 | MEDIUM | Physicality & origin | `src/components/Inspector.tsx:277-292` | On viewports `<= 760px`, `.inspector-panel` docks as a bottom sheet (`bottom: 0`), but `Inspector.tsx` still animates `x: 12` (horizontal slide from right) instead of entering vertically from the bottom edge. | Branch initial/exit offsets in `Inspector.tsx` with a `<= 760px` media query so mobile animates `y: 24 -> 0` while desktop animates `x: 12 -> 0`. |

### Cleared Checks
- **Purpose & frequency**: Keyboard stepping (`ArrowLeft`/`ArrowRight`/`PageUp`/`PageDown`) dispatches `mode: 'instant'` with zero animation (`Canvas.tsx:68-73`).
- **Interruptibility**: `TurnStage.tsx` keys active turn animations by `turn.seq`, cleanly remounting on rapid successive clicks without restarting from a stale intermediate state; `PhotoFrame.tsx` uses `motion.div` + `animate()` springs with pointer capture and single-pointer guard.
- **No `scale(0)` / no `transition: all` / no `ease-in`**: Confirmed zero occurrences across `src/`.
- **Hover gating**: All `:hover` transform/shadow lifts are wrapped in `@media (hover: hover) and (pointer: fine)`.

## Missed Opportunities (Additive)
1. **Empty photo-frame fade**: When clearing a photo (`Remove from page`), `.photo-frame-empty` swaps in immediately; a 160ms opacity fade prevents a harsh snap.
2. **Selected day cell inset ring**: `.gc-cell.is-selected`, `.gm-cell.is-selected`, and `.gs-cell.is-selected` toggle `box-shadow` instantaneously; transitioning `box-shadow 140ms var(--ease-out)` softens day-to-day selection jumps.
3. **Inspect Exit button spatial hint**: `.inspect-exit-btn` fades in/out on pointer wake; pairing opacity with a subtle `translateY(-4px)` -> `0` (opacity-only under reduced motion) anchors it to the top edge.
4. **Photo well delete icon reveal**: `.photo-delete-btn` uses opacity-only on hover; adding `scale(0.94)` -> `1` over 140ms `--ease-out` gives crisp micro-feedback.

## Execution Plan Order

| Plan | Title | Severity | Status |
|---|---|---|---|
| [001-compositor-only-inspect-zoom-and-drawer.md](./001-compositor-only-inspect-zoom-and-drawer.md) | Compositor-only Inspect Print zoom and drawer | HIGH | DONE |
| [002-reduced-motion-css-movement-drop.md](./002-reduced-motion-css-movement-drop.md) | Drop CSS positional motion under reduced-motion | MEDIUM | DONE |
| [003-responsive-inspector-spatial-origin.md](./003-responsive-inspector-spatial-origin.md) | Match Inspector entrance axis to mobile bottom sheet | MEDIUM | DONE |
