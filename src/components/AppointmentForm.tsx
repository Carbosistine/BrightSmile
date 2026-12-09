import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import type { AppointmentFormValues, DentalService } from '../types';
import { fetchBookedTimes } from '../data/appointments';
import { SlotTakenError, friendlyError } from '../lib/errors';
import { MAX_ADVANCE_DAYS, addDays, isSunday, isValidDateStr, todayStr } from '../utils/dates';
import { validateBooking, type Errors } from '../utils/validation';
import Alert from './Alert';
import Button from './Button';
import { SelectField, TextAreaField, TextField } from './FormFields';
import TimeSlotPicker from './TimeSlotPicker';

interface AppointmentFormProps {
  services: DentalService[];
  initial?: Partial<AppointmentFormValues>;
  /** The slot an existing appointment already holds (edit mode). */
  ownSlot?: { date: string; time: string };
  submitLabel: string;
  onSubmit: (values: AppointmentFormValues) => Promise<void>;
  onCancel?: () => void;
}

/** Used for both "Book appointment" and "Edit / reschedule". */
export default function AppointmentForm({ services, initial, ownSlot, submitLabel, onSubmit, onCancel }: AppointmentFormProps) {
  const [values, setValues] = useState<AppointmentFormValues>({
    serviceId: initial?.serviceId ?? '',
    date: initial?.date ?? '',
    time: initial?.time ?? '',
    phone: initial?.phone ?? '',
    notes: initial?.notes ?? '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const minDate = todayStr();
  const maxDate = addDays(minDate, MAX_ADVANCE_DAYS);
  const dateUsable = values.date !== '' && isValidDateStr(values.date) && !isSunday(values.date);

  // Load which times are taken whenever the chosen date changes.
  useEffect(() => {
    if (!dateUsable) {
      setBookedTimes([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    setSlotError('');
    fetchBookedTimes(values.date)
      .then((times) => !cancelled && setBookedTimes(times))
      .catch((e) => !cancelled && setSlotError(friendlyError(e)))
      .finally(() => !cancelled && setLoadingSlots(false));
    return () => {
      cancelled = true;
    };
  }, [values.date, dateUsable, refreshKey]);

  function clearError(name: string) {
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    // Changing the date invalidates the previously chosen time.
    setValues((v) => ({ ...v, [name]: value, ...(name === 'date' ? { time: '' } : {}) }));
    clearError(name);
    if (name === 'date') clearError('time');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateBooking(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit(values);
    } catch (err) {
      setSubmitError(friendlyError(err));
      if (err instanceof SlotTakenError) {
        setValues((v) => ({ ...v, time: '' }));
        setRefreshKey((k) => k + 1);
      }
      setSubmitting(false);
    }
  }

  const selectedService = services.find((s) => s.id === values.serviceId);
  const ownTime = ownSlot && ownSlot.date === values.date ? ownSlot.time : undefined;

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      {submitError && <Alert type="error">{submitError}</Alert>}

      <SelectField
        label="Service"
        name="serviceId"
        value={values.serviceId}
        onChange={handleChange}
        error={errors.serviceId}
        hint={selectedService ? `${selectedService.durationMins} minutes · ${selectedService.category}` : undefined}
        required
      >
        <option value="">Select a service…</option>
        {services.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </SelectField>

      <TextField
        label="Preferred date"
        name="date"
        type="date"
        min={minDate}
        max={maxDate}
        value={values.date}
        onChange={handleChange}
        error={errors.date}
        hint="Open Monday to Saturday."
        required
      />

      {dateUsable && (
        <TimeSlotPicker
          date={values.date}
          selected={values.time}
          bookedTimes={bookedTimes}
          ownTime={ownTime}
          loading={loadingSlots}
          error={errors.time || slotError}
          onSelect={(time) => {
            setValues((v) => ({ ...v, time }));
            clearError('time');
          }}
        />
      )}
      {!dateUsable && errors.time && (
        <p className="error-text" role="alert">
          {errors.time}
        </p>
      )}

      <TextField
        label="Contact number"
        name="phone"
        type="tel"
        autoComplete="tel"
        value={values.phone}
        onChange={handleChange}
        error={errors.phone}
        required
      />

      <TextAreaField
        label="Notes (optional)"
        name="notes"
        rows={3}
        maxLength={300}
        value={values.notes}
        onChange={handleChange}
        error={errors.notes}
        hint={`${values.notes.length}/300 — tell us about pain, allergies or anything we should know.`}
      />

      <div className="form-actions">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
