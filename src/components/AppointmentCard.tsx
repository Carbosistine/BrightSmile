import type { ReactNode } from 'react';
import type { Appointment } from '../types';
import { formatDate, formatTime, parseLocalDate } from '../utils/dates';
import StatusBadge from './StatusBadge';

interface AppointmentCardProps {
  appointment: Appointment;
  /** Admin view shows who the patient is. */
  showPatient?: boolean;
  actions?: ReactNode;
}

export default function AppointmentCard({ appointment: a, showPatient = false, actions }: AppointmentCardProps) {
  const d = parseLocalDate(a.date);
  return (
    <article className={`card appt-card${a.status === 'cancelled' ? ' is-cancelled' : ''}`}>
      <div className="appt-date" aria-hidden="true">
        <span className="appt-month">{d.toLocaleDateString('en-PH', { month: 'short' })}</span>
        <span className="appt-day">{d.getDate()}</span>
      </div>
      <div className="appt-main">
        <div className="appt-head">
          <h3>{a.serviceName}</h3>
          <StatusBadge status={a.status} />
        </div>
        <p className="appt-when">
          {formatDate(a.date)} · {formatTime(a.time)} · {a.durationMins} min
        </p>
        {showPatient && (
          <p className="muted">
            <strong>{a.patientName}</strong> · {a.patientPhone} · {a.patientEmail}
          </p>
        )}
        {a.notes && <p className="muted appt-notes">Notes: {a.notes}</p>}
        {actions && <div className="card-actions">{actions}</div>}
      </div>
    </article>
  );
}
