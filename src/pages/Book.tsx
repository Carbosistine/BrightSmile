import { useNavigate, useSearchParams } from 'react-router-dom';
import Alert from '../components/Alert';
import AppointmentForm from '../components/AppointmentForm';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { createAppointment } from '../data/appointments';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useServices } from '../hooks/useServices';
import type { AppointmentFormValues } from '../types';

export default function Book() {
  useDocumentTitle('Book an appointment');
  const { user, profile } = useAuth();
  const { services, loading, error } = useServices();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  if (loading) return <Spinner label="Loading services…" fullPage />;
  if (!user) return null;

  async function handleSubmit(values: AppointmentFormValues) {
    const service = services.find((s) => s.id === values.serviceId);
    if (!service || !user) throw new Error('Unknown service');
    await createAppointment(
      { uid: user.uid, name: profile?.name ?? user.displayName ?? 'Patient', email: user.email ?? '' },
      service,
      values,
    );
    navigate('/appointments', { state: { flash: 'Appointment requested! The clinic will confirm it shortly.' } });
  }

  const requestedService = params.get('service') ?? '';

  return (
    <div className="container section narrow">
      <PageHeader title="Book an appointment" subtitle="Choose a service and a free time slot. The clinic will confirm your request." />
      {error && <Alert type="warning">{error}</Alert>}
      <div className="card">
        <AppointmentForm
          services={services}
          initial={{
            serviceId: services.some((s) => s.id === requestedService) ? requestedService : '',
            phone: profile?.phone ?? '',
          }}
          submitLabel="Request appointment"
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
