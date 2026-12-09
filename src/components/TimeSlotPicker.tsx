import { formatTime, generateTimeSlots, isPastSlot } from '../utils/dates';
import Spinner from './Spinner';

interface TimeSlotPickerProps {
  date: string;
  selected: string;
  bookedTimes: string[];
  /** The time this appointment already holds (so it stays selectable while rescheduling). */
  ownTime?: string;
  loading?: boolean;
  error?: string;
  onSelect: (time: string) => void;
}

export default function TimeSlotPicker({
  date,
  selected,
  bookedTimes,
  ownTime,
  loading = false,
  error,
  onSelect,
}: TimeSlotPickerProps) {
  const slots = generateTimeSlots();

  return (
    <fieldset className={`slot-picker${error ? ' field-invalid' : ''}`}>
      <legend>
        Time slot <span className="req" aria-hidden="true">*</span>
      </legend>

      {!date && <p className="muted">Choose a date to see available times.</p>}
      {date && loading && <Spinner label="Checking availability…" />}
      {date && !loading && (
        <div className="slot-grid" role="radiogroup" aria-label="Available time slots">
          {slots.map((time) => {
            const taken = bookedTimes.includes(time) && time !== ownTime;
            const past = isPastSlot(date, time);
            const disabled = taken || past;
            const isSelected = selected === time;
            return (
              <button
                key={time}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                className={`slot${isSelected ? ' slot-selected' : ''}`}
                onClick={() => onSelect(time)}
                title={taken ? 'Already booked' : past ? 'Time has passed' : undefined}
              >
                {formatTime(time)}
                {taken && <span className="sr-only"> (booked)</span>}
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
