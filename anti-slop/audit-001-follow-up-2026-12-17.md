# UI Audit 001 — Follow-up — 2026-12-17

Finding 1 was approved and fixed.

- Set `--card-radius` to `1rem` (16px) in `src/styles/base.css` for card shells using the shared token.
- Set `--card-inner-radius` to `calc(var(--card-radius) - var(--card-shell-padding))` so inset card surfaces follow the concentric radius rule.
- Replaced the mobile date-picker sheet's larger responsive radius with `var(--card-radius)` in `src/components/islands/BookingDateRangePicker.vue` so it follows the same 16px card radius as desktop.
- The inner radius resolves to `0.5rem` (8px): outer radius minus `--card-shell-padding` (`1rem - 0.5rem`).

`git diff --check` passed. Tests were not run.
