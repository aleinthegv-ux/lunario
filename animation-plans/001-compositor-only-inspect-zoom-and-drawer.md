# 001 — Compositor-only Inspect Print zoom and drawer

- **Status**: DONE
- **Commit**: n/a (no git)
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 2 files (`src/styles/app.css`, `src/components/Canvas.tsx`), ~60 lines

## Problem

Toggling "Inspect Print" animates layout-triggering properties (`grid-template-columns`, `width`, `height`), causing full document layout recalculation and paint on every frame alongside the sheet scale transform.

```css
/* src/styles/app.css:16-29 — current */
.atelier-shell {
  position: relative;
  display: grid;
  grid-template-columns: 280px 1fr;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--desk);
  transition: grid-template-columns var(--d-sheet) var(--ease-drawer);
}

.atelier-shell.is-inspecting {
  grid-template-columns: 0px 1fr;
}
```

```css
/* src/styles/app.css:809-826 — current */
.canvas-sheet-scaler {
  position: relative;
  transition:
    width 520ms var(--ease-in-out),
    height 520ms var(--ease-in-out);
}

.drafting-canvas:not(.is-inspecting) .canvas-sheet-scaler {
  transition-duration: 300ms;
}

.canvas-sheet-inner {
  transition: transform 520ms var(--ease-in-out);
}
```

## Target

1. `.atelier-shell` occupies `100% × 100%` without a grid track transition; `.studio-drawer` is `position: fixed; top: 0; left: 0; bottom: 0; width: 280px;` and moves solely via `transform: translateX(-100%)` + `opacity` over `360ms var(--ease-drawer)` (exit `260ms var(--ease-out)`).
2. In `Canvas.tsx`, the measured viewport `boxSize` drives `availW = boxSize.w - (showDrawer ? 280 : 0)`, `baseFit`, and `inspectScale`. The sheet container stays fixed at `840px × 1188px` centered in the drafting canvas, and `.canvas-sheet-inner` animates solely `transform: translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})` where `offsetX = !state.inspect && boxSize.w > 1100 ? 140 : 0` and `offsetY = state.inspect ? 0 : -18`.
3. Toolbar (`left`) and scrubber (`left: 50%` shifted by `+140px` when desktop drawer is open) position cleanly without any layout-property transition.

## Repo conventions to follow

- Tokens in `src/styles/tokens.css`: `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`, `--d-sheet: 360ms`.
- Exemplar: `src/styles/app.css:47-56` already animates `.studio-drawer` using `transform` and `opacity` only.

## Steps

1. In `src/styles/tokens.css`, add `--d-inspect: 520ms;` and `--d-inspect-exit: 300ms;` under Motion tokens.
2. In `src/styles/app.css`, change `.atelier-shell` to `position: relative; width: 100%; height: 100%; overflow: hidden; background: var(--desk);` (remove `display: grid` and `grid-template-columns` transition). Make `.studio-drawer` `position: fixed; top: 0; left: 0; bottom: 0;`. Offset `.canvas-toolbar` (`left: calc(280px + var(--s-5))` on `> 1100px`) and `.canvas-scrubber-bar` (`left: calc(50% + 140px)` on `> 1100px`, resetting to `left: 50%` when `.is-inspecting` or `<= 1100px`).
3. In `src/components/Canvas.tsx`, compute `desktopDrawerOffset = !state.inspect && boxSize.w > 1100 ? 140 : 0`, `availW = boxSize.w - (boxSize.w > 1100 && !state.inspect ? 280 : 0)`, and render `.canvas-sheet-scaler` as a fixed `840px × 1188px` un-transitioned box while `.canvas-sheet-inner` animates `transform: translate3d(${desktopDrawerOffset}px, ${state.inspect ? 0 : -18}px, 0) scale(${scale})`.
4. Remove `width`/`height` transitions from `.canvas-sheet-scaler` in `src/styles/app.css` and update `.canvas-sheet-inner` to `transition: transform var(--d-inspect) var(--ease-in-out);` (and `var(--d-inspect-exit)` when exiting).

## Boundaries

- Do NOT modify `TurnStage.tsx`, `Page.tsx`, `PhotoFrame.tsx`, or any calendar grid files.
- Do NOT add new dependencies.

## Verification

- **Mechanical**: `npm.cmd run build` exits 0 with zero TypeScript errors.
- **Feel check**: Toggle "Inspect Print" on/off at 1440×900 and confirm:
  - The calendar smoothly glides from the desk center `(860, 432)` to viewport center `(720, 450)` while zooming, with zero frame drops.
  - Rapidly toggling Inspect Print retargets smoothly mid-flight.
- **Done when**: `desktop.png`, `inspect.png`, and `mobile.png` show exact centered positioning and `app.css` has zero `grid-template-columns`, `width`, or `height` transitions.
