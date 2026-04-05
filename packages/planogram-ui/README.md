# @store/planogram-ui

A reusable React component library for visualising and managing retail media store planograms — built for the [Retail Media Availability Engine](https://github.com/retail-media-oss/availability-engine) open-source backend.

## Features

- Visual CSS-grid planogram with colour-coded availability
- Click placement → slide-in detail panel with booking list
- Create and cancel bookings inline
- Drag-and-drop placement repositioning (keyboard-accessible alternative included)
- Fully typed TypeScript API — zero design-system dependencies
- WCAG 2.1 AA accessible

## Installation

```bash
npm install @store/planogram-ui
# peer deps
npm install react react-dom
```

## Quick Start

```tsx
import { PlanogramViewer } from '@store/planogram-ui';

function App() {
  return (
    <PlanogramViewer
      apiBaseUrl="http://localhost:5000"
      apiKey="your-api-key-here"
      storeId="550e8400-e29b-41d4-a716-446655440000"
      startDate="2026-04-01"
      endDate="2026-04-30"
    />
  );
}
```

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `apiBaseUrl` | `string` | Yes | Base URL of the Retail Media Availability Engine API |
| `apiKey` | `string` | Yes | API key sent as `X-Api-Key` header on all requests |
| `storeId` | `string` | Yes | UUID of the store to display |
| `startDate` | `string` | Yes | Start date for availability queries (`YYYY-MM-DD`) |
| `endDate` | `string` | Yes | End date for availability queries (`YYYY-MM-DD`) |

## Keyboard Navigation

| Key | Action |
|-----|--------|
| `Tab` | Move focus between placement cells |
| `Enter` / `Space` | Open placement detail panel |
| `M` on a focused cell | Enter keyboard move mode |
| Arrow keys (in move mode) | Move placement one grid unit |
| `Enter` (in move mode) | Confirm move |
| `Escape` | Cancel move / close panel |

## CSS Customisation

The component uses CSS Modules internally. You can override the grid cell size via the `--planogram-cell-size` CSS custom property on the parent container (default: `80px`).

## Accessibility

- WCAG 2.1 AA compliant
- All interactive elements are keyboard accessible
- Drag-and-drop has a keyboard-accessible alternative (M key + arrow keys)
- Screen reader announcements via `aria-live` regions
- Colour-blind friendly: status is communicated via text labels as well as colour

## Security Note

> The `apiKey` prop is passed directly to browser `fetch` requests. In a production environment, consider proxying API calls through your backend service rather than exposing API keys in client-side code.
