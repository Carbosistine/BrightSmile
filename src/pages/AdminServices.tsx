import { useState } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import ServiceCard from '../components/ServiceCard';
import ServiceForm from '../components/ServiceForm';
import Spinner from '../components/Spinner';
import { createService, deleteService, seedDefaultServices, updateService } from '../data/dentalServices';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useServices } from '../hooks/useServices';
import { friendlyError } from '../lib/errors';
import type { DentalService, ServiceInput } from '../types';

type FormState = { mode: 'create' } | { mode: 'edit'; service: DentalService } | null;

export default function AdminServices() {
  useDocumentTitle('Admin · Services');
  const { services, loading, error: loadError, usingDefaults, reload } = useServices();
  const [form, setForm] = useState<FormState>(null);
  const [toDelete, setToDelete] = useState<DentalService | null>(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  async function handleSave(input: ServiceInput) {
    if (form?.mode === 'edit') {
      await updateService(form.service.id, input);
      setSuccess(`"${input.name}" updated.`);
    } else {
      await createService(input);
      setSuccess(`"${input.name}" added.`);
    }
    setForm(null);
    reload();
  }

  async function handleDelete() {
    if (!toDelete) return;
    setWorking(true);
    setError('');
    try {
      await deleteService(toDelete.id);
      setSuccess(`"${toDelete.name}" deleted.`);
      setToDelete(null);
      reload();
    } catch (e) {
      setError(friendlyError(e));
      setToDelete(null);
    } finally {
      setWorking(false);
    }
  }

  async function handleSeed() {
    setWorking(true);
    setError('');
    try {
      await seedDefaultServices();
      setSuccess('Default services saved to Firestore. You can now edit them.');
      reload();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="container section">
      <PageHeader
        title="Manage services"
        subtitle="Add, edit or remove treatments patients can book."
        action={<Button onClick={() => setForm({ mode: 'create' })}>+ Add service</Button>}
      />

      {success && (
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}
      {(error || loadError) && (
        <Alert type="error" onClose={() => setError('')}>
          {error || loadError}
        </Alert>
      )}

      {usingDefaults && !loading && (
        <Alert type="info">
          <div className="inline-actions">
            <span>The catalogue in Firestore is empty, so the built-in price list is being shown. Save it to start editing.</span>
            <Button size="sm" onClick={handleSeed} loading={working}>
              Load default services
            </Button>
          </div>
        </Alert>
      )}

      {loading ? (
        <Spinner label="Loading services…" />
      ) : services.length === 0 ? (
        <EmptyState title="No services yet" message="Add your first service to get started." />
      ) : (
        <div className="grid grid-3">
          {services.map((s) => (
            <ServiceCard
              key={s.id}
              service={s}
              actions={
                !usingDefaults && (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => setForm({ mode: 'edit', service: s })}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setToDelete(s)}>
                      Delete
                    </Button>
                  </>
                )
              }
            />
          ))}
        </div>
      )}

      <Modal open={form !== null} title={form?.mode === 'edit' ? 'Edit service' : 'Add service'} onClose={() => setForm(null)}>
        {form && (
          <ServiceForm
            initial={form.mode === 'edit' ? form.service : undefined}
            onSubmit={handleSave}
            onCancel={() => setForm(null)}
          />
        )}
      </Modal>

      <Modal
        open={toDelete !== null}
        title="Delete service?"
        onClose={() => !working && setToDelete(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)} disabled={working}>
              Keep it
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={working}>
              Delete
            </Button>
          </>
        }
      >
        <p>
          Delete <strong>{toDelete?.name}</strong>? Existing appointments keep their saved service name, but patients will no longer be able to book it.
        </p>
      </Modal>
    </div>
  );
}
