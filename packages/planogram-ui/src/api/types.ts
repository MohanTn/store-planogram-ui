// ─── Config ────────────────────────────────────────────────────────────────

export interface ApiClientConfig {
  baseUrl: string;
  apiKey: string;
}

// ─── Error ─────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly title: string,
    public readonly detail: string
  ) {
    super(detail || title);
    this.name = 'ApiError';
  }
}

// ─── Domain Types (mirroring swagger schemas) ───────────────────────────────

export interface Store {
  id: string;
  name: string;
  externalId: string | null;
  gridWidth: number;
  gridHeight: number;
}

export interface StoreHierarchyNode {
  id: string;
  storeId: string;
  parentNodeId: string | null;
  name: string;
  sortOrder: number;
  children?: StoreHierarchyNode[];
}

export interface PlacementVariant {
  id: string;
  machineName: string;
  displayName: string;
}

export interface PlacementType {
  id: string;
  machineName: string;
  displayName: string;
  variants: PlacementVariant[];
}

export interface Placement {
  id: string;
  storeHierarchyNodeId: string;
  placementVariantId: string;
  name: string;
  externalId: string | null;
  maxConcurrentBookings: number;
  gridX: number | null;
  gridY: number | null;
  gridWidth: number | null;
  gridHeight: number | null;
  isArchived: boolean;
}

export interface AvailabilityResponse {
  placementId: string;
  status: string | null;
  maxConcurrentBookings: number;
  bookedCount: number;
  remainingCapacity: number;
  queriedAt: string;
}

export interface Booking {
  id: string;
  placementId: string;
  startDate: string;
  endDate: string;
  campaignId: string | null;
  advertiserName: string | null;
  idempotencyKey: string | null;
  metadata: string | null;
  createdAt: string;
}

// ─── Request Types ──────────────────────────────────────────────────────────

export interface BulkAvailabilityRequest {
  placementIds: string[];
  startDate: string;
  endDate: string;
}

export interface CreateBookingRequest {
  placementId: string;
  startDate: string;
  endDate: string;
  campaignId?: string;
  advertiserName?: string;
  idempotencyKey?: string;
  metadata?: string;
}

export interface UpdateBookingDatesRequest {
  startDate: string;
  endDate: string;
}

export interface MoveNodeRequest {
  newParentId: string | null;
}

// ─── Pagination ─────────────────────────────────────────────────────────────

export interface PaginatedParams {
  page?: number;
  pageSize?: number;
}
