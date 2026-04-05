import {
  ApiClientConfig,
  ApiError,
  AvailabilityResponse,
  Booking,
  BulkAvailabilityRequest,
  CreateBookingRequest,
  MoveNodeRequest,
  Placement,
  PlacementType,
  Store,
  StoreHierarchyNode,
} from './types';

async function apiFetch<T>(
  config: ApiClientConfig,
  path: string,
  init: RequestInit = {},
  signal?: AbortSignal
): Promise<T> {
  const url = `${config.baseUrl}${path}`;

  const response = await fetch(url, {
    ...init,
    credentials: 'omit',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': config.apiKey,
      ...init.headers,
    },
  });

  if (!response.ok) {
    let title = `HTTP ${response.status}`;
    let detail = 'An unexpected error occurred.';

    try {
      const problem = await response.json();
      title = problem.title ?? title;
      detail = problem.detail ?? detail;
    } catch {
      // ignore JSON parse failure
    }

    throw new ApiError(response.status, title, detail);
  }

  // 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function createApiClient(config: ApiClientConfig) {
  return {
    // ─── Stores ──────────────────────────────────────────────────────────

    getStore(storeId: string, signal?: AbortSignal): Promise<Store> {
      return apiFetch<Store>(config, `/api/v1/stores/${storeId}`, {}, signal);
    },

    getStoreHierarchy(storeId: string, signal?: AbortSignal): Promise<StoreHierarchyNode> {
      return apiFetch<StoreHierarchyNode>(
        config,
        `/api/v1/stores/${storeId}/hierarchy`,
        {},
        signal
      );
    },

    moveHierarchyNode(
      storeId: string,
      nodeId: string,
      body: MoveNodeRequest,
      signal?: AbortSignal
    ): Promise<void> {
      return apiFetch<void>(
        config,
        `/api/v1/stores/${storeId}/hierarchy/${nodeId}/move`,
        { method: 'PATCH', body: JSON.stringify(body) },
        signal
      );
    },

    // ─── Planogram ───────────────────────────────────────────────────────

    getStorePlacements(
      storeId: string,
      startDate: string,
      endDate: string,
      signal?: AbortSignal
    ): Promise<Placement[]> {
      const params = new URLSearchParams({ startDate, endDate });
      return apiFetch<Placement[]>(
        config,
        `/api/v1/stores/${storeId}/planogram?${params}`,
        {},
        signal
      );
    },

    // ─── Availability ────────────────────────────────────────────────────

    getBulkAvailability(
      body: BulkAvailabilityRequest,
      signal?: AbortSignal
    ): Promise<AvailabilityResponse[]> {
      return apiFetch<AvailabilityResponse[]>(
        config,
        '/api/v1/availability/bulk',
        { method: 'POST', body: JSON.stringify(body) },
        signal
      );
    },

    // ─── Bookings ────────────────────────────────────────────────────────

    listBookings(
      placementId: string,
      signal?: AbortSignal
    ): Promise<Booking[]> {
      const params = new URLSearchParams({ placementId, pageSize: '100' });
      return apiFetch<Booking[]>(config, `/api/v1/bookings?${params}`, {}, signal);
    },

    createBooking(body: CreateBookingRequest, signal?: AbortSignal): Promise<void> {
      return apiFetch<void>(
        config,
        '/api/v1/bookings',
        { method: 'POST', body: JSON.stringify(body) },
        signal
      );
    },

    cancelBooking(bookingId: string, signal?: AbortSignal): Promise<void> {
      return apiFetch<void>(
        config,
        `/api/v1/bookings/${bookingId}`,
        { method: 'DELETE' },
        signal
      );
    },

    // ─── Placement Types ─────────────────────────────────────────────────

    listPlacementTypes(signal?: AbortSignal): Promise<PlacementType[]> {
      return apiFetch<PlacementType[]>(config, '/api/v1/placement-types', {}, signal);
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
