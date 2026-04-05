import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { AvailabilityResponse, Booking, Placement } from '../../api/types';
import styles from './PlacementDetailPanel.module.css';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface PlacementDetailPanelProps {
  placement: Placement | null;
  availability: AvailabilityResponse | null;
  bookings: Booking[];
  isLoadingBookings: boolean;
  onClose: () => void;
  onCancelBooking: (bookingId: string) => void;
  onCreateBooking: () => void;
  triggerRef?: React.RefObject<HTMLElement>;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function getAvailBadgeClass(avail: AvailabilityResponse | null): string {
  if (!avail) return styles.availBadgeAvailable;
  if (avail.remainingCapacity <= 0) return styles.availBadgeFull;
  if (avail.bookedCount > 0) return styles.availBadgePartial;
  return styles.availBadgeAvailable;
}

function getAvailLabel(avail: AvailabilityResponse | null): string {
  if (!avail) return 'Available';
  if (avail.remainingCapacity <= 0) return 'Fully Booked';
  if (avail.bookedCount > 0) return 'Partially Booked';
  return 'Available';
}

// ─── Component ──────────────────────────────────────────────────────────────

export function PlacementDetailPanel({
  placement,
  availability,
  bookings,
  isLoadingBookings,
  onClose,
  onCancelBooking,
  onCreateBooking,
  triggerRef,
}: PlacementDetailPanelProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = 'placement-panel-title';

  // Focus close button on open
  useEffect(() => {
    if (placement) {
      closeButtonRef.current?.focus();
    } else if (triggerRef?.current) {
      triggerRef.current.focus();
    }
  }, [placement, triggerRef]);

  // Focus trap
  useEffect(() => {
    if (!placement) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusable = panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [placement, onClose]);

  if (!placement) return null;

  const panel = (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {/* Header */}
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {placement.name}
          </h2>
          <button
            ref={closeButtonRef}
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close placement details"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {/* Placement Info */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Placement Info</h3>
            {placement.externalId && (
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>External ID</span>
                <span className={styles.metaValue}>{placement.externalId}</span>
              </div>
            )}
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Max bookings</span>
              <span className={styles.metaValue}>{placement.maxConcurrentBookings}</span>
            </div>
            {placement.gridX != null && (
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>Grid position</span>
                <span className={styles.metaValue}>
                  Col {placement.gridX + 1}, Row {(placement.gridY ?? 0) + 1}
                </span>
              </div>
            )}
          </div>

          {/* Availability */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Availability</h3>
            {availability ? (
              <>
                <span
                  className={[styles.availBadge, getAvailBadgeClass(availability)].join(' ')}
                >
                  {getAvailLabel(availability)}
                </span>
                <div className={styles.metaRow} style={{ marginTop: 10 }}>
                  <span className={styles.metaLabel}>Booked</span>
                  <span className={styles.metaValue}>{availability.bookedCount}</span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.metaLabel}>Remaining</span>
                  <span className={styles.metaValue}>{availability.remainingCapacity}</span>
                </div>
              </>
            ) : (
              <span className={styles.emptyState}>No availability data</span>
            )}
          </div>

          {/* Bookings */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Active Bookings</h3>
            {isLoadingBookings ? (
              <span className={styles.emptyState}>Loading bookings…</span>
            ) : bookings.length === 0 ? (
              <span className={styles.emptyState}>No active bookings</span>
            ) : (
              <ul className={styles.bookingList} aria-label="Active bookings">
                {bookings.map((booking) => (
                  <li key={booking.id} className={styles.bookingItem}>
                    <div className={styles.bookingCampaign}>
                      {booking.campaignId ?? '(no campaign)'}
                    </div>
                    {booking.advertiserName && (
                      <div className={styles.bookingAdvertiser}>{booking.advertiserName}</div>
                    )}
                    <div className={styles.bookingDates}>
                      {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
                    </div>
                    <div className={styles.bookingActions}>
                      <button
                        className={styles.cancelButton}
                        onClick={() => onCancelBooking(booking.id)}
                        aria-label={`Cancel booking for ${booking.campaignId ?? 'this campaign'} (${formatDate(booking.startDate)} – ${formatDate(booking.endDate)})`}
                      >
                        Cancel booking
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button
            className={styles.newBookingButton}
            onClick={onCreateBooking}
            disabled={placement.isArchived || (availability?.remainingCapacity ?? 1) <= 0}
            aria-disabled={placement.isArchived || (availability?.remainingCapacity ?? 1) <= 0}
          >
            + New Booking
          </button>
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(panel, document.body);
}
