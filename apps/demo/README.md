# Planogram UI — Demo App

A runnable integration sample showing how to embed `@store/planogram-ui` in a React application.

## Prerequisites

- Node.js 18+
- A running instance of the [Retail Media Availability Engine](https://github.com/retail-media-oss/availability-engine) API
- An API key (created via `POST /api/v1/admin/tenants/{tenantId}/api-keys`)

## Running the demo

```bash
# 1. Install all workspace dependencies from the repo root
npm install

# 2. (Optional) Configure defaults via environment
cp apps/demo/.env.example apps/demo/.env.local
# Edit apps/demo/.env.local and set VITE_API_BASE_URL and VITE_API_KEY

# 3. Start the demo app
npm run dev --workspace=apps/demo
# Opens at http://localhost:3000
```

## Using the demo

1. The settings sidebar pre-populates from `.env.local` if set.
2. Enter your **API Base URL**, **API Key**, and a valid **Store ID** (UUID from `GET /api/v1/stores`).
3. Click **Load Planogram** — the grid renders with all placements colour-coded by availability.
4. Click any placement cell to open the detail panel.
5. Use **+ New Booking** to create a booking or **Cancel booking** to remove one.
6. Drag and drop cells to reposition placements on the grid.

## Security warning

> The `VITE_API_KEY` environment variable is inlined into the browser JavaScript bundle by Vite at build time. **Never deploy this demo to production with real API keys.** For production use, proxy API calls through a backend service.
