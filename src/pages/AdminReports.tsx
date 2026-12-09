import { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { SelectField, TextField } from '../components/FormFields';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { fetchAllAppointments } from '../data/appointments';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { friendlyError } from '../lib/errors';
import { formatDate, formatTime, todayStr } from '../utils/dates';
import type { Appointment, AppointmentStatus } from '../types';

const statuses: AppointmentStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];

function csvCell(value: string | number): string {
  const text = String(value);
  const safeText = /^[\t\r\n ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

function downloadCsv(appointments: Appointment[]) {
  const rows = [
    ['Patient', 'Email', 'Phone', 'Service', 'Date', 'Time', 'Status', 'Notes'],
    ...appointments.map((appointment) => [
      appointment.patientName,
      appointment.patientEmail,
      appointment.patientPhone,
      appointment.serviceName,
      appointment.date,
      appointment.time,
      appointment.status,
      appointment.notes,
    ]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `brightsmile-appointments-${todayStr()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function AdminReports() {
  useDocumentTitle('Admin · Reports');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setAppointments(await fetchAllAppointments());
      setError('');
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);
  const filtered = useMemo(
    () =>
      appointments
        .filter(
          (appointment) =>
            (!fromDate || appointment.date >= fromDate) &&
            (!toDate || appointment.date <= toDate) &&
            (statusFilter === 'all' || appointment.status === statusFilter),
        )
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [appointments, fromDate, toDate, statusFilter],
  );
  const counts = useMemo(
    () => statuses.map((status) => ({ status, count: filtered.filter((appointment) => appointment.status === status).length })),
    [filtered],
  );

  return (
    <div className="container section">
      <PageHeader
        title="Appointment reports"
        subtitle="Review appointment records and export the filtered report."
        action={
          <div className="inline-actions">
            <Button variant="secondary" onClick={load} disabled={loading}>
              Refresh
            </Button>
            <Button onClick={() => downloadCsv(filtered)} disabled={loading || filtered.length === 0 || invalidDateRange}>
              Download CSV
            </Button>
          </div>
        }
      />

      {error && <Alert type="error">{error}</Alert>}
      {invalidDateRange && <Alert type="error">The start date must be on or before the end date.</Alert>}

      <div className="toolbar toolbar-row">
        <TextField label="From date" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        <TextField label="To date" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        <SelectField label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | AppointmentStatus)}>
          <option value="all">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </SelectField>
      </div>

      {loading ? (
        <Spinner label="Loading appointment report…" />
      ) : (
        <>
          <h2 className="report-count">{filtered.length} appointment{filtered.length === 1 ? '' : 's'}</h2>
          <div className="stats">
            {counts.map(({ status, count }) => (
              <StatCard key={status} label={status.charAt(0).toUpperCase() + status.slice(1)} value={count} tone={status} />
            ))}
          </div>
          {invalidDateRange ? null : filtered.length === 0 ? (
            <EmptyState title="No appointments found" message="Try changing the date range or status filter." />
          ) : (
            <div className="report-table-wrap">
              <table className="report-table">
                <thead>
                  <tr>
                    <th scope="col">Patient</th>
                    <th scope="col">Contact</th>
                    <th scope="col">Service</th>
                    <th scope="col">Appointment</th>
                    <th scope="col">Status</th>
                    <th scope="col">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>{appointment.patientName}</td>
                      <td>
                        <a href={`mailto:${appointment.patientEmail}`}>{appointment.patientEmail}</a>
                        <br />
                        {appointment.patientPhone}
                      </td>
                      <td>{appointment.serviceName}</td>
                      <td>
                        {formatDate(appointment.date)}
                        <br />
                        {formatTime(appointment.time)}
                      </td>
                      <td>
                        <StatusBadge status={appointment.status} />
                      </td>
                      <td>{appointment.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
