import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Alert from '../components/Alert';
import AppointmentCard from '../components/AppointmentCard';
import AppointmentForm from '../components/AppointmentForm';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { deleteAppointment, fetchMyAppointments, setAppointmentStatus, updateAppointment } from '../data/appointments';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useServices } from '../hooks/useServices';
import { friendlyError } from '../lib/errors';
import { todayStr } from '../utils/dates';
import type { Appointment, AppointmentFormValues } from '../types';

type Tab = 'upcoming' | 'past';
type Pending = { kind: 'cancel' | 'delete'; appt: Appointment } | null;

export default function MyAppointments() {
  useDocumentTitle('My appointments');
  const { user } = useAuth();
  const { services } = useServices();
  const location = useLocation();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState((location.state as { flash?: string } | null)?.flash ?? '');
  const [tab, setTab] = useState<Tab>('upcoming');
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [working, setWorking] = useState(false);

  const uid = user?.uid;

  const load = useCallback(async () => {
    if (!uid) return;
    setLoading(true);
    try {
      setAppointments(await fetchMyAppointments(uid));
      setError('');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [uid]);

  useEffect(() => {
    load();
  }, [load]);

  // Clear the flash message from history state so it does not reappear on refresh.
  useEffect(() => {
    if (location.state) window.history.replaceState({}, '');
  }, [location.state]);

  const { upcoming, past } = useMemo(() => {
    const today = todayStr();
    const isUpcoming = (a: Appointment) => (a.status === 'pending' || a.status === 'confirmed') && a.date >= today;
    const key = (a: Appointment) => a.date + a.time;
    return {
      upcoming: appointments.filter(isUpcoming).sort((a, b) => key(a).localeCompare(key(b))),
      past: appointments.filter((a) => !isUpcoming(a)).sort((a, b) => key(b).localeCompare(key(a))),
    };
  }, [appointments]);

  const shown = tab === 'upcoming' ? upcoming : past;

  async function handleEdit(values: AppointmentFormValues) {
    const service = services.find((s) => s.id === values.serviceId);
    if (!editing || !service) throw new Error('Unknown service');
    await updateAppointment(editing, service, values);
    setEditing(null);
    setSuccess('Appointment updated.');
    await load();
  }

  async function confirmPending() {
    if (!pending) return;
    setWorking(true);
    setError('');
    try {
      if (pending.kind === 'cancel') {
        await setAppointmentStatus(pending.appt, 'cancelled');
        setSuccess('Appointment cancelled. Your time slot has been released.');
      } else {
        await deleteAppointment(pending.appt);
        setSuccess('Appointment removed from your history.');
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
        title="My appointments"
        subtitle="Review, reschedule or cancel your visits."
        action={
          <Link to="/book" className="btn btn-primary">
            + New appointment
          </Link>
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

      <div className="tabs" role="group" aria-label="Appointment filter">
        <button type="button" className={`chip${tab === 'upcoming' ? ' chip-active' : ''}`} aria-pressed={tab === 'upcoming'} onClick={() => setTab('upcoming')}>
          Upcoming ({upcoming.length})
        </button>
        <button type="button" className={`chip${tab === 'past' ? ' chip-active' : ''}`} aria-pressed={tab === 'past'} onClick={() => setTab('past')}>
          Past &amp; cancelled ({past.length})
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading your appointments…" />
      ) : shown.length === 0 ? (
        <EmptyState
          title={tab === 'upcoming' ? 'No upcoming appointments' : 'Nothing here yet'}
          message={tab === 'upcoming' ? 'Book a visit and it will show up here.' : 'Completed and cancelled visits appear here.'}
          action={
            tab === 'upcoming' ? (
              <Link to="/book" className="btn btn-primary btn-sm">
                Book now
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="stack">
          {shown.map((a) => (
            <AppointmentCard
              key={a.id}
              appointment={a}
              actions={
                tab === 'upcoming' ? (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => setEditing(a)}>
                      Edit / reschedule
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setPending({ kind: 'cancel', appt: a })}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => setPending({ kind: 'delete', appt: a })}>
                    Remove
                  </Button>
                )
              }
            />
          ))}
        </div>
      )}

      <Modal open={editing !== null} title="Edit appointment" onClose={() => setEditing(null)}>
        {editing && (
          <AppointmentForm
            services={services}
            initial={{ serviceId: editing.serviceId, date: editing.date, time: editing.time, phone: editing.patientPhone, notes: editing.notes }}
            ownSlot={{ date: editing.date, time: editing.time }}
            submitLabel="Save changes"
            onSubmit={handleEdit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal
        open={pending !== null}
        title={pending?.kind === 'cancel' ? 'Cancel this appointment?' : 'Remove this appointment?'}
        onClose={() => !working && setPending(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)} disabled={working}>
              Keep it
            </Button>
            <Button variant="danger" onClick={confirmPending} loading={working}>
              {pending?.kind === 'cancel' ? 'Yes, cancel' : 'Yes, remove'}
            </Button>
          </>
        }
      >
        <p>
          {pending?.kind === 'cancel'
            ? 'Your time slot will be released for other patients.'
            : 'This permanently deletes the record from your history.'}
        </p>
      </Modal>
    </div>
  );
}
