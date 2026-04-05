// ─── Main Component ──────────────────────────────────────────────────────────
export { PlanogramViewer } from './PlanogramViewer';
export type { PlanogramViewerProps } from './PlanogramViewer';

// ─── Public Types ─────────────────────────────────────────────────────────────
export type {
  ApiClientConfig,
  ApiError,
  AvailabilityResponse,
  Booking,
  CreateBookingRequest,
  Placement,
  PlacementType,
  PlacementVariant,
  Store,
  StoreHierarchyNode,
} from './api/types';

export { createApiClient } from './api/client';
export type { ApiClient } from './api/client';
