import { useEffect, useReducer } from 'react';
import { ApiClient } from '../api/client';
import { ApiError, AvailabilityResponse, Placement, Store } from '../api/types';

// ─── State ───────────────────────────────────────────────────────────────────

interface PlanogramState {
  isLoading: boolean;
  error: string | null;
  store: Store | null;
  placements: Placement[];
  availabilityMap: Map<string, AvailabilityResponse>;
}

type PlanogramAction =
  | { type: 'FETCH_START' }
  | {
      type: 'FETCH_SUCCESS';
      store: Store;
      placements: Placement[];
      availabilityMap: Map<string, AvailabilityResponse>;
    }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'UPDATE_AVAILABILITY'; availabilityMap: Map<string, AvailabilityResponse> }
  | { type: 'PLACEMENT_MOVED'; placementId: string; newGridX: number; newGridY: number };

const initialState: PlanogramState = {
  isLoading: false,
  error: null,
  store: null,
  placements: [],
  availabilityMap: new Map(),
};

function reducer(state: PlanogramState, action: PlanogramAction): PlanogramState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        error: null,
        store: action.store,
        placements: action.placements,
        availabilityMap: action.availabilityMap,
      };
    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.message };
    case 'UPDATE_AVAILABILITY':
      return { ...state, availabilityMap: action.availabilityMap };
    case 'PLACEMENT_MOVED':
      return {
        ...state,
        placements: state.placements.map((p) =>
          p.id === action.placementId
            ? { ...p, gridX: action.newGridX, gridY: action.newGridY }
            : p
        ),
      };
    default:
      return state;
  }
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function usePlanogramData(
  apiClient: ApiClient,
  storeId: string,
  startDate: string,
  endDate: string
) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (!storeId || !startDate || !endDate) return;

    const controller = new AbortController();

    async function fetchAll() {
      dispatch({ type: 'FETCH_START' });
      try {
        const [store, placements] = await Promise.all([
          apiClient.getStore(storeId, controller.signal),
          apiClient.getStorePlacements(storeId, startDate, endDate, controller.signal),
        ]);

        let availabilityMap = new Map<string, AvailabilityResponse>();
        if (placements.length > 0) {
          const availResults = await apiClient.getBulkAvailability(
            {
              placementIds: placements.map((p) => p.id),
              startDate,
              endDate,
            },
            controller.signal
          );
          availabilityMap = new Map(availResults.map((a) => [a.placementId, a]));
        }

        dispatch({ type: 'FETCH_SUCCESS', store, placements, availabilityMap });
      } catch (err) {
        if ((err as { name?: string }).name === 'AbortError') return;
        const message =
          err instanceof ApiError
            ? err.detail || err.title
            : 'Failed to load planogram data. Please try again.';
        dispatch({ type: 'FETCH_ERROR', message });
      }
    }

    fetchAll();
    return () => controller.abort();
  }, [apiClient, storeId, startDate, endDate]);

  async function refreshAvailability() {
    if (state.placements.length === 0) return;
    try {
      const results = await apiClient.getBulkAvailability({
        placementIds: state.placements.map((p) => p.id),
        startDate,
        endDate,
      });
      dispatch({
        type: 'UPDATE_AVAILABILITY',
        availabilityMap: new Map(results.map((a) => [a.placementId, a])),
      });
    } catch {
      // best-effort refresh — silently ignore
    }
  }

  function applyPlacementMove(placementId: string, newGridX: number, newGridY: number) {
    dispatch({ type: 'PLACEMENT_MOVED', placementId, newGridX, newGridY });
  }

  return { ...state, refreshAvailability, applyPlacementMove };
}
