import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import { TextField } from '../components/FormFields';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { friendlyError } from '../lib/errors';
import { validateRegister, type Errors } from '../utils/validation';

export default function Register() {
  useDocumentTitle('Create account');
  const { user, loading, signUp } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user && !submitting) return <Navigate to="/appointments" replace />;

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await signUp(values.name, values.email, values.phone, values.password);
      navigate('/book', { replace: true });
    } catch (err) {
      setSubmitError(friendlyError(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="container auth-wrap">
      <div className="card auth-card">
        <h1>Create your account</h1>
        <p className="muted">It takes less than a minute.</p>
        {submitError && <Alert type="error">{submitError}</Alert>}
        <form onSubmit={handleSubmit} noValidate className="form">
          <TextField label="Full name" name="name" autoComplete="name" value={values.name} onChange={handleChange} error={errors.name} required />
          <TextField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} required />
          <TextField label="Mobile number" name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={handleChange} error={errors.phone} required />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            hint="At least 6 characters."
            required
          />
          <TextField
            label="Confirm password"
            name="confirm"
            type="password"
            autoComplete="new-password"
            value={values.confirm}
            onChange={handleChange}
            error={errors.confirm}
            required
          />
          <Button type="submit" loading={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
