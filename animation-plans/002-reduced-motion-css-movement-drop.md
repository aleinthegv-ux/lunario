# 002 — Drop CSS positional motion under reduced-motion

- **Status**: DONE
- **Commit**: n/a (no git)
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Estimated scope**: 1 file (`src/styles/app.css`), ~35 lines

## Problem

Under `prefers-reduced-motion: reduce`, JavaScript motion components (`TurnStage.tsx`, `Inspector.tsx`) and `.canvas-sheet-wrap` reduce to opacity fades, but CSS transitions in `src/styles/app.css` still translate and scale UI elements across space.

```css
/* src/styles/app.css:47-50, 873, 898-900 — current */
.studio-drawer {
  transition:
    transform var(--d-sheet) var(--ease-drawer),
    opacity var(--d-ui) var(--ease-out);
}
.scrubber-indicator {
  transition: transform 240ms var(--ease-out);
}
.scrubber-tab:active {
  transform: scale(0.95);
}
```

## Target

Inside `@media (prefers-reduced-motion: reduce)` in `src/styles/app.css`:
- `.studio-drawer`, `.canvas-toolbar`, `.canvas-scrubber-bar`, `.canvas-sheet-inner`, `.inspect-exit-btn`, `.ctrl-toggle-thumb`, `.ctrl-segmented-pill`, `.scrubber-indicator` set `transition-property: opacity, color, background-color, border-color; transition-duration: 160ms; transition-timing-function: ease;` (dropping `transform` duration to `0ms` so state changes remain instant without spatial slide/scale).
- Press `:active` scale transforms (`scale(0.97)` / `scale(0.95)`) and hover lifts (`translateY(-2px)`) are disabled under reduced motion, leaving subtle background/border state feedback.

## Repo conventions to follow

- `src/styles/app.css:799-803` already provides `@media (prefers-reduced-motion: reduce)` for `.canvas-sheet-wrap`.

## Steps

1. Expand the `@media (prefers-reduced-motion: reduce)` block in `src/styles/app.css` to replace positional `transform` transitions with `0ms` on `transform` while keeping `160ms ease` on `opacity`, `background-color`, `border-color`, and `color`.
2. Disable `:hover` `translateY(-2px)` on `.photo-print` and `:active` `scale(...)` on buttons/tabs inside `@media (prefers-reduced-motion: reduce)`.

## Boundaries

- Do NOT remove opacity or color transitions — reduced motion means gentler transitions, not zero feedback.
- Do NOT alter normal-motion curves or durations.

## Verification

- **Mechanical**: `npm.cmd run build` exits 0.
- **Feel check**: In browser DevTools -> Rendering -> Emulate CSS media feature `prefers-reduced-motion: reduce`:
  - Toggle Inspect Print, switch tabs in Segmented control, toggle switches, and open mobile Studio drawer: zero positional sliding or scaling occurs, while opacity/color changes remain legible.
- **Done when**: No element translates or scales under `prefers-reduced-motion: reduce`.
