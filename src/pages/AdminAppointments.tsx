import { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert';
import AppointmentCard from '../components/AppointmentCard';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { SelectField, TextField } from '../components/FormFields';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import { deleteAppointment, fetchAllAppointments, setAppointmentStatus } from '../data/appointments';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { friendlyError } from '../lib/errors';
import { formatDate } from '../utils/dates';
import type { Appointment, AppointmentStatus } from '../types';

type Pending = { kind: 'cancel' | 'delete'; appt: Appointment } | null;

export default function AdminAppointments() {
  useDocumentTitle('Admin · Appointments');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState('');
  const [pending, setPending] = useState<Pending>(null);
  const [working, setWorking] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setAppointments(await fetchAllAppointments());
      setError('');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    appointments.forEach((a) => c[a.status]++);
    return c;
  }, [appointments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments
      .filter(
        (a) =>
          (statusFilter === 'all' || a.status === statusFilter) &&
          (!dateFilter || a.date === dateFilter) &&
          (!q || a.patientName.toLowerCase().includes(q) || a.serviceName.toLowerCase().includes(q) || a.patientEmail.toLowerCase().includes(q)),
      )
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [appointments, statusFilter, dateFilter, search]);

  async function changeStatus(appt: Appointment, status: AppointmentStatus, message: string) {
    setBusyId(appt.id);
    setError('');
    try {
      await setAppointmentStatus(appt, status);
      setSuccess(message);
      await load();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusyId('');
    }
  }

  async function confirmPending() {
    if (!pending) return;
    setWorking(true);
    setError('');
    try {
      if (pending.kind === 'cancel') {
        await setAppointmentStatus(pending.appt, 'cancelled');
        setSuccess(`Cancelled ${pending.appt.patientName}'s appointment.`);
      } else {
        await deleteAppointment(pending.appt);
        setSuccess('Appointment deleted.');
      }
      setPending(null);
      await load();
    } catch (e) {
      setError(friendlyError(e));
      setPending(null);
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="container section">
      <PageHeader
        title="Appointments dashboard"
        subtitle="Confirm, complete, cancel or delete patient appointments."
        action={
          <Button variant="secondary" onClick={load} disabled={loading}>
            Refresh
          </Button>
        }
      />

      {success && (
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}
      {error && (
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <div className="stats">
        <StatCard label="Pending" value={counts.pending} tone="pending" />
        <StatCard label="Confirmed" value={counts.confirmed} tone="confirmed" />
        <StatCard label="Completed" value={counts.completed} tone="completed" />
        <StatCard label="Cancelled" value={counts.cancelled} tone="cancelled" />
      </div>

      <div className="toolbar toolbar-row">
        <TextField label="Search patient or service" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <SelectField label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | AppointmentStatus)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </SelectField>
        <TextField label="Date" type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
      </div>

      {loading ? (
        <Spinner label="Loading appointments…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No appointments match"
          message={appointments.length === 0 ? 'Patient bookings will appear here.' : 'Try changing or clearing the filters.'}
        />
      ) : (
        <div className="stack">
          {filtered.map((a) => (
            <AppointmentCard
              key={a.id}
              appointment={a}
              showPatient
              actions={
                <>
                  {a.status === 'pending' && (
                    <Button size="sm" loading={busyId === a.id} onClick={() => changeStatus(a, 'confirmed', `Confirmed ${a.patientName} on ${formatDate(a.date)}.`)}>
                      Confirm
                    </Button>
                  )}
                  {a.status === 'confirmed' && (
                    <Button size="sm" loading={busyId === a.id} onClick={() => changeStatus(a, 'completed', 'Marked as completed.')}>
                      Mark completed
                    </Button>
                  )}
                  {(a.status === 'pending' || a.status === 'confirmed') && (
                    <Button size="sm" variant="secondary" disabled={busyId === a.id} onClick={() => setPending({ kind: 'cancel', appt: a })}>
                      Cancel
                    </Button>
                  )}
                  <Button size="sm" variant="danger" disabled={busyId === a.id} onClick={() => setPending({ kind: 'delete', appt: a })}>
                    Delete
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}

      <Modal
        open={pending !== null}
        title={pending?.kind === 'cancel' ? 'Cancel appointment?' : 'Delete appointment?'}
        onClose={() => !working && setPending(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)} disabled={working}>
              Go back
            </Button>
            <Button variant="danger" onClick={confirmPending} loading={working}>
              {pending?.kind === 'cancel' ? 'Cancel appointment' : 'Delete permanently'}
            </Button>
          </>
        }
      >
        {pending && (
          <p>
            {pending.kind === 'cancel' ? 'Cancel' : 'Permanently delete'} <strong>{pending.appt.patientName}</strong>'s{' '}
            {pending.appt.serviceName} appointment on {formatDate(pending.appt.date)}? The time slot will be released.
          </p>
        )}
      </Modal>
    </div>
  );
}
