# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Build the library (packages/planogram-ui → dist/)
npm run build

# Run the demo app dev server (localhost:3000)
npm run dev

# Lint all source files
npm run lint

# Type-check the entire monorepo
npm run typecheck

# Workspace-scoped variants
npm run build --workspace=packages/planogram-ui
npm run dev --workspace=apps/demo
```

There is no test runner configured. Type checking (`npm run typecheck`) is the primary correctness validation.

## Repository Structure

This is an npm workspaces monorepo:

- `packages/planogram-ui/` — the publishable library (`@store/planogram-ui`), built as ESM + UMD via Vite
- `apps/demo/` — a Vite SPA that consumes the library for local development
- `docs/swagger.json` — the backend API spec the library talks to
- `tsconfig.base.json` — shared TypeScript config (ES2020, strict, no unused locals)

## Architecture

### Public API

`src/index.ts` is the only export surface. The library exports:
- `PlanogramViewer` — the single root component consumers render
- `createApiClient` / `ApiClient` — can be used standalone if needed
- Domain types from `api/types.ts`

### Data flow inside `PlanogramViewer`

1. `createApiClient(config)` is memoized from props (`apiBaseUrl`, `apiKey`)
2. `usePlanogramData(client, storeId, startDate, endDate)` runs three parallel fetches on mount: `getStore`, `getStorePlacements`, `getBulkAvailability` — results are held in a `useReducer`
3. `PlanogramGrid` renders the CSS grid from that state; click → `handlePlacementClick` → `PlacementDetailPanel` modal
4. `PlacementDetailPanel` lazily fetches `listBookings` when opened; "New Booking" opens `BookingForm`
5. Mutations (create/cancel booking, move placement) dispatch reducer actions and refetch availability

### DnD and keyboard interaction

Drag-and-drop uses native HTML5 (no library). The keyboard alternative: press `M` on a focused placement cell, use arrow keys to reposition, press `Enter` to confirm. Move calls `PATCH /api/v1/stores/{storeId}/hierarchy/{nodeId}/move`.

> **Known limitation**: the move API persists grid position in the hierarchy node, not in the placement record, so a refresh will reset visual positions. This is a backend constraint.

### Styling

All styles are CSS Modules — no globals, no design-system dependency. The grid cell size is controlled by the `--planogram-cell-size` CSS variable (default `80px`). Four availability states drive cell colors: `available`, `partial`, `full`, `archived`.

### Modals

Both `PlacementDetailPanel` and `BookingForm` render via `ReactDOM.createPortal` to `document.body` and implement focus trapping for accessibility.

### Build output

`vite.config.ts` produces `dist/planogram-ui.js` (ESM) and `dist/planogram-ui.umd.cjs` (UMD). `react`, `react-dom`, and `react/jsx-runtime` are externalized. Type declarations are bundled via `vite-plugin-dts` into a single rolled `.d.ts`.
