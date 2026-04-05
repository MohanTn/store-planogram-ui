import { FormEvent, useState } from 'react';
import { ApiClient } from '../api/client';
import { ApiError } from '../api/types';

// ─── Types ──────────────────────────────────────────────────────────────────

interface BookingFormFields {
  startDate: string;
  endDate: string;
  campaignId: string;
  advertiserName: string;
}

interface BookingFormErrors {
  startDate?: string;
  endDate?: string;
}

interface UseBookingFormOptions {
  placementId: string;
  apiClient: ApiClient;
  onBookingCreated: () => void;
  defaultStartDate: string;
  defaultEndDate: string;
}

// ─── Validation ─────────────────────────────────────────────────────────────

const CAMPAIGN_ID_RE = /^[a-zA-Z0-9 _\-]*$/;

function validate(fields: BookingFormFields): BookingFormErrors {
  const errors: BookingFormErrors = {};
  if (!fields.startDate) errors.startDate = 'Start date is required.';
  if (!fields.endDate) errors.endDate = 'End date is required.';
  if (fields.startDate && fields.endDate && fields.endDate < fields.startDate) {
    errors.endDate = 'End date must be on or after the start date.';
  }
  return errors;
}

// ─── Hook ───────────────────────────────────────────────────────────────────

export function useBookingForm({
  placementId,
  apiClient,
  onBookingCreated,
  defaultStartDate,
  defaultEndDate,
}: UseBookingFormOptions) {
  const [fields, setFields] = useState<BookingFormFields>({
    startDate: defaultStartDate,
    endDate: defaultEndDate,
    campaignId: '',
    advertiserName: '',
  });
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(name: keyof BookingFormFields, value: string) {
    // Sanitize free-text fields
    if (name === 'campaignId' && !CAMPAIGN_ID_RE.test(value)) return;
    if (name === 'advertiserName' && value.includes('\0')) return;

    setFields((prev) => ({ ...prev, [name]: value }));
    // Clear specific field error on change
    if (name in errors) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    setFormError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const validationErrors = validate(fields);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.createBooking({
        placementId,
        startDate: fields.startDate,
        endDate: fields.endDate,
        campaignId: fields.campaignId.trim() || undefined,
        advertiserName: fields.advertiserName.trim().slice(0, 255) || undefined,
        idempotencyKey: crypto.randomUUID(),
      });
      onBookingCreated();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFormError('This placement is unavailable for the selected dates.');
      } else if (err instanceof ApiError) {
        setFormError(err.detail || err.title || 'Failed to create booking. Please try again.');
      } else {
        setFormError('Failed to create booking. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return { fields, errors, formError, isSubmitting, handleChange, handleSubmit };
}
