# 003 — Match Inspector entrance axis to mobile bottom sheet

- **Status**: DONE
- **Commit**: n/a (no git)
- **Severity**: MEDIUM
- **Category**: Physicality & origin
- **Estimated scope**: 1 file (`src/components/Inspector.tsx`), ~20 lines

## Problem

On viewports `<= 760px`, `.inspector-panel` switches to a bottom-docked sheet (`src/styles/app.css:2065-2080`), yet `Inspector.tsx` still animates horizontally (`x: 12`) regardless of viewport width.

```tsx
/* src/components/Inspector.tsx:277-293 — current */
        <motion.aside
          key="inspector"
          className="inspector-panel"
          aria-label={title}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: 12 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
          exit={
            reduced
              ? { opacity: 0, transition: { duration: 0.14 } }
              : { opacity: 0, x: 12, transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] } }
          }
```

## Target

- Track `(max-width: 760px)` via `window.matchMedia` inside `Inspector.tsx`.
- When `isMobile` is true (and `!reduced`), animate `{ opacity: 0, y: 24 } -> { opacity: 1, y: 0 }` over `220ms` `[0.23, 1, 0.32, 1]`, and exit to `{ opacity: 0, y: 24 }` over `160ms`.
- When `isMobile` is false (and `!reduced`), keep `{ opacity: 0, x: 12 } -> { opacity: 1, x: 0 }`.
- When `reduced` is true, animate opacity only (`0 <-> 1`).

## Repo conventions to follow

- Breakpoint `760px` matches `@media (max-width: 760px)` in `src/styles/app.css:2025`.
- Uses `useReducedMotion` from `motion/react` as already imported in `src/components/Inspector.tsx:2`.

## Steps

1. Add a small `useState` + `useEffect` `window.matchMedia('(max-width: 760px)')` listener in `src/components/Inspector.tsx`.
2. Branch `initial`, `animate`, and `exit` props on `reduced` and `isMobile`.

## Boundaries

- Do NOT modify inspector contents, close shortcuts, or CSS layout rules.

## Verification

- **Mechanical**: `npm.cmd run build` exits 0.
- **Feel check**: At 390×844, tap any calendar day to open the bottom sheet and confirm it rises cleanly from the bottom edge (`y: 24 -> 0`) rather than sliding sideways.
- **Done when**: Mobile inspector enters/exits along Y-axis and desktop inspector enters/exits along X-axis.
