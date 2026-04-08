# Store Planogram UI

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![npm version](https://img.shields.io/npm/v/@store/planogram-ui.svg)](https://www.npmjs.com/package/@store/planogram-ui)

A flexible, open-source React component library for visualizing and managing retail media store planograms. Built framework-agnostically to integrate with any REST API-based retail media backend.

## 🚀 Quick Start

```bash
npm install @store/planogram-ui react react-dom
```

```tsx
import { PlanogramViewer } from '@store/planogram-ui';

export function App() {
  return (
    <PlanogramViewer
      apiBaseUrl="http://localhost:5000/api"
      apiKey="your-api-key"
      storeId="550e8400-e29b-41d4-a716-446655440000"
      startDate="2026-04-01"
      endDate="2026-04-30"
    />
  );
}
```

## 🎯 Features

- **Visual CSS Grid Planogram** — Responsive grid layout with drag-and-drop placement repositioning
- **Availability Status** — Colour-coded inventory states (available, partial, full, archived)
- **Booking Management** — Create and cancel bookings directly from the UI
- **Keyboard Navigation** — Full keyboard accessibility for planogram interactions (M key + arrows for repositioning)
- **Type-Safe API Integration** — Fully typed TypeScript API client with zero design-system dependencies
- **Accessibility First** — WCAG 2.1 AA compliant with screen reader support and colour-blind friendly status indicators
- **Framework Agnostic Backend** — Works with any REST API that implements the required endpoints

## 📦 What's in This Repo

This is an npm workspaces monorepo containing:

| Path | Purpose |
|------|---------|
| `packages/planogram-ui/` | The publishable library (`@store/planogram-ui`) — React component + API client |
| `apps/demo/` | Vite SPA demo app showcasing the library with local integration testing |
| `docs/swagger.json` | OpenAPI 3.0 specification for the backend API contract |
| `tsconfig.base.json` | Shared TypeScript configuration (ES2020, strict mode) |

## 🔌 Backend Flexibility

The **core innovation** of this project is its **backend independence**. The component doesn't prescribe *how* you implement store availability — it only requires a REST API that implements the endpoints defined in `docs/swagger.json`.

### Supported Backends

#### 1. **Retail Media Availability Engine** (Recommended)
   - 🔗 **Repository**: [github.com/MohanTn/RETAIL-MEDIA-INVENTORY](https://github.com/MohanTn/RETAIL-MEDIA-INVENTORY)
   - **Language**: Go / Rust / your choice
   - **Features**: Inventory management, multi-store hierarchy, booking workflows, availability calculations
   - **Status**: Production-ready open-source backend
   - **Setup**: See [Backend Setup Guide](#backend-setup-guide) below

#### 2. **Custom Implementation**
   - Implement the swagger spec endpoints in any language/framework
   - Examples: Python/FastAPI, Node.js/Express, .NET/ASP.NET Core, Java/Spring Boot
   - Only requirement: **REST endpoints that match the OpenAPI contract**

#### 3. **Proxy / Adapter Pattern**
   - If your existing backend has a different schema, create a lightweight adapter layer that translates to the required contract
   - Example: Your backend stores availability in a document database → adapter normalizes to the REST API spec

### API Contract Overview

The component expects these endpoints (see `docs/swagger.json` for full spec):

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/v1/stores/{storeId}` | Fetch store metadata |
| `GET` | `/api/v1/stores/{storeId}/placements` | List all placements in a store |
| `GET` | `/api/v1/stores/{storeId}/availability/bulk` | Fetch availability matrix for date range |
| `GET` | `/api/v1/placements/{placementId}/bookings` | List bookings for a placement |
| `POST` | `/api/v1/placements/{placementId}/bookings` | Create a new booking |
| `DELETE` | `/api/v1/bookings/{bookingId}` | Cancel a booking |
| `PATCH` | `/api/v1/stores/{storeId}/hierarchy/{nodeId}/move` | Reposition a placement |

### Why This Design?

1. **Decoupled Frontend & Backend** — Teams can iterate independently
2. **Technology Freedom** — Use whatever tech stack best fits your business logic
3. **Multi-Backend Support** — Migrate backends without changing the UI
4. **Testability** — Mock API responses in tests; test the UI in isolation

## 🚀 Backend Setup Guide

### Option A: Using RETAIL-MEDIA-INVENTORY (Recommended)

The [RETAIL-MEDIA-INVENTORY](https://github.com/MohanTn/RETAIL-MEDIA-INVENTORY) repository provides a complete, production-ready backend for retail media inventory management:

```bash
# Clone the backend repository
git clone https://github.com/MohanTn/RETAIL-MEDIA-INVENTORY.git
cd RETAIL-MEDIA-INVENTORY

# Follow the backend's README for installation
# Typically:
# - Install dependencies
# - Set up environment variables (database connection, API keys)
# - Run migrations
# - Start the API server

# Default API runs on http://localhost:5000/api
```

Then in your app, point to this backend:

```tsx
<PlanogramViewer
  apiBaseUrl="http://localhost:5000/api"
  apiKey={process.env.REACT_APP_API_KEY}
  storeId="your-store-uuid"
  startDate="2026-04-01"
  endDate="2026-04-30"
/>
```

### Option B: Rolling Your Own Backend

Use this checklist to implement the required endpoints:

1. **Data Model**
   - Stores: UUID, name, location, metadata
   - Placements: UUID, storeId, gridX, gridY, dimensions, status
   - Bookings: UUID, placementId, advertiserId, dates, status
   - Hierarchy: parent-child relationships for store organization

2. **Endpoints** — Implement all methods in the swagger spec
3. **Authentication** — Extract `X-Api-Key` header and validate on all endpoints
4. **Error Handling** — Return 400/404/500 with consistent error payloads (see swagger)
5. **CORS** — Enable CORS for your frontend origin during development

#### Quick Example (Node.js/Express)

```js
import express from 'express';
const app = express();

// Middleware
app.use((req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || !validateApiKey(apiKey)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

// Endpoints
app.get('/api/v1/stores/:storeId', (req, res) => {
  // Return store metadata
  res.json({ id: req.params.storeId, name: 'Store Name' });
});

app.get('/api/v1/stores/:storeId/placements', (req, res) => {
  // Return placement grid
  res.json({
    placements: [
      { id: '...', gridX: 0, gridY: 0, width: 2, height: 2, status: 'active' },
      // ...
    ]
  });
});

app.get('/api/v1/stores/:storeId/availability/bulk', (req, res) => {
  // Return availability matrix
  // Key: placementId, Value: { date: availabilityState }
  res.json({
    'placement-1': {
      '2026-04-01': 'available',
      '2026-04-02': 'partial',
      // ...
    }
  });
});

// ... implement remaining endpoints
```

## 📚 Project Documentation

### For Component Users

- **[Component Library README](./packages/planogram-ui/README.md)** — Installation, props, keyboard shortcuts, accessibility
- **[API Contract Specification](./docs/swagger.json)** — OpenAPI 3.0 spec; import into Postman/Swagger UI for interactive testing

### For Contributors

- **[Development Setup](#development-setup)** — Build, lint, type-check
- **[Architecture Overview](#architecture) — How the component works internally
- **[Testing Approach](#testing)** — Type checking strategy

## 🛠️ Development Setup

### Prerequisites

- Node.js 18+ (LTS recommended)
- npm 9+ (or use your preferred package manager)

### Installation

```bash
git clone https://github.com/yourusername/store-planogram-ui.git
cd store-planogram-ui
npm install
```

### Commands

```bash
# Build the library (packages/planogram-ui → dist/)
npm run build

# Watch mode for development
npm run dev

# Run type checker
npm run typecheck

# Lint source files
npm run lint

# Workspace-scoped commands
npm run build --workspace=packages/planogram-ui
npm run dev --workspace=apps/demo
```

## 🏗️ Architecture

### Component Structure

```
PlanogramViewer (root)
├── useApiClient (memoized createApiClient)
├── usePlanogramData (state machine + data fetching)
│   ├── getStore
│   ├── getStorePlacements
│   └── getBulkAvailability (parallel fetch)
├── PlanogramGrid (CSS grid rendering)
│   └── PlacementCell (drag-drop + keyboard interaction)
│       └── handlePlacementClick → PlacementDetailPanel
│           └── PlacementDetailPanel (modal, focus trap)
│               └── listBookings (lazy fetch)
│               └── BookingForm (create booking)
└── Mutations (create/cancel booking, move placement)
    └── Refetch availability on mutation
```

### Data Flow

1. **Initialization** — `apiBaseUrl` and `apiKey` props → memoized `ApiClient`
2. **Load** — Three parallel API calls populate store, placements, and availability in `useReducer`
3. **Interaction** — Click cell → open detail panel; create/cancel booking → dispatch action → refetch availability
4. **Drag-Drop** — Native HTML5 drag-drop on grid cells; alternative keyboard move mode (M + arrows) for accessibility
5. **Persistence** — All mutations call the backend; grid state refetches on success

### Known Limitation

The component makes a `PATCH /api/v1/stores/{storeId}/hierarchy/{nodeId}/move` call to reposition placements, but the swagger spec doesn't include a dedicated grid-coordinate update endpoint. Grid repositioning is **optimistic** (client-side only); a page refresh resets positions to the server state.

**Workaround**: If your backend persists grid coordinates in the placement record, add a `PATCH /api/v1/placements/{placementId}` endpoint with `gridX` and `gridY` fields, and update the component's drag-drop handler accordingly.

### Styling

- **CSS Modules** — All styles are scoped; no global styles or design-system dependencies
- **Customization** — Override `--planogram-cell-size` on the parent container (default: `80px`)
- **States** — Cells are coloured by availability: `available` (green), `partial` (yellow), `full` (red), `archived` (grey)

## ♿ Accessibility

- **WCAG 2.1 AA** compliant
- **Keyboard Navigation** — Tab between cells, Enter to open detail panel, M key to enter keyboard move mode
- **Screen Reader** — `aria-live` announcements for state changes
- **Colour Blindness** — Status communicated via text labels *and* colour

## 🔐 Security

The `apiKey` prop is sent directly in browser fetch requests. In production:

- ✅ **Recommended** — Proxy API calls through your backend service
- ✅ Use HTTPS for all communication
- ✅ Rotate API keys regularly
- ⚠️ **Avoid** — Hardcoding keys in client code; use environment variables

## 📦 Build Output

The library is built with Vite in library mode:

- **ESM**: `dist/planogram-ui.mjs` (modern bundlers)
- **UMD**: `dist/planogram-ui.umd.js` (browsers, legacy tools)
- **Types**: `dist/index.d.ts` (TypeScript definitions)

### Externalized Dependencies

`react`, `react-dom`, and `react/jsx-runtime` are treated as peer dependencies and not bundled.

## 📄 License

MIT — See [LICENSE](LICENSE) for details.

**You are free to:**
- Use this software for any purpose
- Modify and distribute the code
- Include it in proprietary applications

**You must:**
- Include a copy of the license and copyright notice

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork this repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add your feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a pull request

### Development Guidelines

- **Code Style** — ESLint + Prettier (run `npm run lint` before committing)
- **Type Safety** — Strict TypeScript (`npm run typecheck`)
- **Testing** — Type checking is our primary validation (no unit test runner configured)
- **Accessibility** — All interactive elements must be keyboard accessible
- **Documentation** — Update README and inline comments for non-obvious logic

## 🐛 Reporting Issues

Found a bug or have a feature request? [Open an issue](https://github.com/yourusername/store-planogram-ui/issues) with:

- A clear description of the problem
- Steps to reproduce (if a bug)
- Your environment (Node version, browser, OS)
- Any error logs or screenshots

## 📞 Support

- **Documentation** — See [packages/planogram-ui/README.md](./packages/planogram-ui/README.md)
- **Swagger UI** — Host `docs/swagger.json` on Swagger UI to explore the API contract interactively
- **Backend Help** — See the [RETAIL-MEDIA-INVENTORY](https://github.com/MohanTn/RETAIL-MEDIA-INVENTORY) repository

## 🎓 Learn More

- [React 18 Docs](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref)
- [OpenAPI 3.0 Specification](https://spec.openapis.org/oas/v3.0.3)

---

**Happy planogramming!** 🎨

Built with ❤️ for the open-source retail media community.
