import { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useBookingForm } from '../../hooks/useBookingForm';
import { ApiClient } from '../../api/client';
import { Placement } from '../../api/types';
import styles from './BookingForm.module.css';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface BookingFormProps {
  placement: Placement;
  apiClient: ApiClient;
  onBookingCreated: () => void;
  onClose: () => void;
}

// ─── Component ──────────────────────────────────────────────────────────────

export function BookingForm({ placement, apiClient, onBookingCreated, onClose }: BookingFormProps) {
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 7 * 86_400_000).toISOString().split('T')[0];

  const { fields, errors, formError, isSubmitting, handleChange, handleSubmit } = useBookingForm({
    placementId: placement.id,
    apiClient,
    onBookingCreated,
    defaultStartDate: today,
    defaultEndDate: nextWeek,
  });

  const firstInputRef = useRef<HTMLInputElement>(null);
  const titleId = 'booking-form-title';

  // Focus first input on open
  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  // Escape to close
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const form = (
    <div
      className={styles.overlay}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={styles.form}
      >
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            New Booking — {placement.name}
          </h2>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close booking form">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.body}>
            {/* Form-level error */}
            {formError && (
              <div role="alert" className={styles.formError}>
                {formError}
              </div>
            )}

            {/* Dates */}
            <div className={styles.dateRow}>
              <div className={styles.fieldGroup}>
                <label htmlFor="booking-start" className={styles.label}>
                  Start date<span className={styles.required} aria-hidden="true">*</span>
                </label>
                <input
                  id="booking-start"
                  ref={firstInputRef}
                  type="date"
                  className={[styles.input, errors.startDate ? styles.inputError : ''].join(' ')}
                  value={fields.startDate}
                  onChange={(e) => handleChange('startDate', e.target.value)}
                  aria-required="true"
                  aria-invalid={!!errors.startDate}
                  aria-describedby={errors.startDate ? 'err-start' : undefined}
                />
                {errors.startDate && (
                  <span id="err-start" className={styles.fieldError} role="alert">
                    {errors.startDate}
                  </span>
                )}
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="booking-end" className={styles.label}>
                  End date<span className={styles.required} aria-hidden="true">*</span>
                </label>
                <input
                  id="booking-end"
                  type="date"
                  className={[styles.input, errors.endDate ? styles.inputError : ''].join(' ')}
                  value={fields.endDate}
                  onChange={(e) => handleChange('endDate', e.target.value)}
                  aria-required="true"
                  aria-invalid={!!errors.endDate}
                  aria-describedby={errors.endDate ? 'err-end' : undefined}
                />
                {errors.endDate && (
                  <span id="err-end" className={styles.fieldError} role="alert">
                    {errors.endDate}
                  </span>
                )}
              </div>
            </div>

            {/* Campaign ID */}
            <div className={styles.fieldGroup}>
              <label htmlFor="booking-campaign" className={styles.label}>
                Campaign ID
              </label>
              <input
                id="booking-campaign"
                type="text"
                className={styles.input}
                value={fields.campaignId}
                onChange={(e) => handleChange('campaignId', e.target.value)}
                placeholder="e.g. CAMP-2026-001"
                maxLength={100}
              />
            </div>

            {/* Advertiser Name */}
            <div className={styles.fieldGroup}>
              <label htmlFor="booking-advertiser" className={styles.label}>
                Advertiser name
              </label>
              <input
                id="booking-advertiser"
                type="text"
                className={styles.input}
                value={fields.advertiserName}
                onChange={(e) => handleChange('advertiserName', e.target.value)}
                placeholder="e.g. Acme Corp"
                maxLength={255}
              />
            </div>
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelFormButton}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={isSubmitting}
              aria-disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving…' : 'Create booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return ReactDOM.createPortal(form, document.body);
}
