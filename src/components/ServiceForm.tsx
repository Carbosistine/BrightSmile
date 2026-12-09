import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { DentalService, ServiceInput } from '../types';
import { validateServiceForm, type Errors } from '../utils/validation';
import { friendlyError } from '../lib/errors';
import Alert from './Alert';
import Button from './Button';
import { SelectField, TextAreaField, TextField } from './FormFields';

const CATEGORIES = ['General', 'Preventive', 'Restorative', 'Cosmetic', 'Orthodontics', 'Surgical'];

interface ServiceFormProps {
  initial?: DentalService;
  onSubmit: (input: ServiceInput) => Promise<void>;
  onCancel: () => void;
}

export default function ServiceForm({ initial, onSubmit, onCancel }: ServiceFormProps) {
  const [values, setValues] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    category: initial?.category ?? 'General',
    durationMins: String(initial?.durationMins ?? 30),
    price: String(initial?.price ?? ''),
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateServiceForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit({
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
        durationMins: Number(values.durationMins),
        price: Number(values.price),
      });
    } catch (err) {
      setSubmitError(friendlyError(err));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      {submitError && <Alert type="error">{submitError}</Alert>}
      <TextField label="Service name" name="name" value={values.name} onChange={handleChange} error={errors.name} required />
      <TextAreaField
        label="Description"
        name="description"
        rows={3}
        value={values.description}
        onChange={handleChange}
        error={errors.description}
        required
      />
      <SelectField label="Category" name="category" value={values.category} onChange={handleChange} error={errors.category} required>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </SelectField>
      <div className="form-row">
        <TextField
          label="Duration (minutes)"
          name="durationMins"
          type="number"
          inputMode="numeric"
          min={5}
          max={480}
          value={values.durationMins}
          onChange={handleChange}
          error={errors.durationMins}
          required
        />
        <TextField
          label="Price (PHP)"
          name="price"
          type="number"
          inputMode="decimal"
          min={0}
          value={values.price}
          onChange={handleChange}
          error={errors.price}
          required
        />
      </div>
      <div className="form-actions">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {initial ? 'Save changes' : 'Add service'}
        </Button>
      </div>
    </form>
  );
}
