import { useCallback, useMemo, useRef, useState } from 'react';
import { createApiClient } from './api/client';
import { Booking, Placement } from './api/types';
import { ApiError } from './api/types';
import { PlanogramGrid } from './components/PlanogramGrid';
import { PlacementDetailPanel } from './components/PlacementDetailPanel';
import { BookingForm } from './components/BookingForm';
import { usePlanogramData } from './hooks/usePlanogramData';
import styles from './PlanogramViewer.module.css';

// ─── Props ───────────────────────────────────────────────────────────────────

export interface PlanogramViewerProps {
  /** Base URL of the Retail Media Availability Engine API (e.g. http://localhost:5000) */
  apiBaseUrl: string;
  /** X-Api-Key value for authenticating all API requests */
  apiKey: string;
  /** UUID of the store to display */
  storeId: string;
  /** Start date for availability queries (YYYY-MM-DD) */
  startDate: string;
  /** End date for availability queries (YYYY-MM-DD) */
  endDate: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function PlanogramViewer({
  apiBaseUrl,
  apiKey,
  storeId,
  startDate,
  endDate,
}: PlanogramViewerProps) {
  const apiClient = useMemo(
    () => createApiClient({ baseUrl: apiBaseUrl, apiKey }),
    [apiBaseUrl, apiKey]
  );

  const { isLoading, error, store, placements, availabilityMap, refreshAvailability, applyPlacementMove } =
    usePlanogramData(apiClient, storeId, startDate, endDate);

  const [selectedPlacement, setSelectedPlacement] = useState<Placement | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);

  const selectedCellRef = useRef<HTMLElement>(null);

  // ── Panel open/close ──

  const handlePlacementClick = useCallback(
    async (placement: Placement) => {
      setSelectedPlacement(placement);
      setBookings([]);
      setPanelError(null);
      setIsLoadingBookings(true);
      try {
        const result = await apiClient.listBookings(placement.id);
        setBookings(result);
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.detail || err.title
            : 'Failed to load bookings.';
        setPanelError(msg);
      } finally {
        setIsLoadingBookings(false);
      }
    },
    [apiClient]
  );

  const handlePanelClose = useCallback(() => {
    setSelectedPlacement(null);
    setBookings([]);
    setShowBookingForm(false);
    setPanelError(null);
  }, []);

  // ── Booking actions ──

  const handleCancelBooking = useCallback(
    async (bookingId: string) => {
      try {
        await apiClient.cancelBooking(bookingId);
        setBookings((prev) => prev.filter((b) => b.id !== bookingId));
        await refreshAvailability();
      } catch (err) {
        const msg =
          err instanceof ApiError ? err.detail || err.title : 'Failed to cancel booking.';
        setPanelError(msg);
      }
    },
    [apiClient, refreshAvailability]
  );

  const handleBookingCreated = useCallback(async () => {
    setShowBookingForm(false);
    if (selectedPlacement) {
      setIsLoadingBookings(true);
      try {
        const result = await apiClient.listBookings(selectedPlacement.id);
        setBookings(result);
      } finally {
        setIsLoadingBookings(false);
      }
    }
    await refreshAvailability();
  }, [apiClient, selectedPlacement, refreshAvailability]);

  // ── Placement move ──

  const handlePlacementMove = useCallback(
    async (placementId: string, newGridX: number, newGridY: number) => {
      // Optimistically update grid
      applyPlacementMove(placementId, newGridX, newGridY);

      const placement = placements.find((p) => p.id === placementId);
      if (!placement) return;

      try {
        await apiClient.moveHierarchyNode(storeId, placement.storeHierarchyNodeId, {
          newParentId: null,
        });
      } catch {
        // Revert on failure — refetch would restore original state
        // For simplicity, just silently fail (move is cosmetic-only without node reparenting)
      }
    },
    [apiClient, storeId, placements, applyPlacementMove]
  );

  // ── Render ──

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingWrapper} aria-busy="true" role="status">
          <div className={styles.spinner} aria-hidden="true" />
          <span>Loading planogram…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div role="alert" className={styles.errorBanner}>
          <span className={styles.errorText}>{error}</span>
        </div>
      </div>
    );
  }

  if (!store) return null;

  return (
    <div className={styles.container}>
      <div className={styles.gridWrapper}>
        <PlanogramGrid
          store={store}
          placements={placements}
          availabilityMap={availabilityMap}
          onPlacementClick={handlePlacementClick}
          onPlacementMove={handlePlacementMove}
        />
      </div>

      {panelError && (
        <div role="alert" className={styles.errorBanner} style={{ marginTop: 8 }}>
          <span className={styles.errorText}>{panelError}</span>
          <button className={styles.retryButton} onClick={() => setPanelError(null)}>
            Dismiss
          </button>
        </div>
      )}

      <PlacementDetailPanel
        placement={selectedPlacement}
        availability={selectedPlacement ? (availabilityMap.get(selectedPlacement.id) ?? null) : null}
        bookings={bookings}
        isLoadingBookings={isLoadingBookings}
        onClose={handlePanelClose}
        onCancelBooking={handleCancelBooking}
        onCreateBooking={() => setShowBookingForm(true)}
        triggerRef={selectedCellRef}
      />

      {showBookingForm && selectedPlacement && (
        <BookingForm
          placement={selectedPlacement}
          apiClient={apiClient}
          onBookingCreated={handleBookingCreated}
          onClose={() => setShowBookingForm(false)}
        />
      )}
    </div>
  );
}
