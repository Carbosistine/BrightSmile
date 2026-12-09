import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import { TextField } from '../components/FormFields';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { friendlyError } from '../lib/errors';
import { validateLogin, type Errors } from '../utils/validation';

export default function Login() {
  useDocumentTitle('Log in');
  const { user, loading, isAdmin, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user && !submitting) return <Navigate to={from ?? (isAdmin ? '/admin' : '/appointments')} replace />;

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const profile = await signIn(values.email, values.password);
      navigate(from ?? (profile?.role === 'admin' ? '/admin' : '/appointments'), { replace: true });
    } catch (err) {
      setSubmitError(friendlyError(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="container auth-wrap">
      <div className="card auth-card">
        <h1>Welcome back</h1>
        <p className="muted">Log in to book and manage your appointments.</p>
        {from && <Alert type="info">Please log in to continue.</Alert>}
        {submitError && <Alert type="error">{submitError}</Alert>}
        <form onSubmit={handleSubmit} noValidate className="form">
          <TextField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} required />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
          <Button type="submit" loading={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
          </Button>
        </form>
        <p className="auth-switch">
          New to BrightSmile? <Link to="/register">Create an account</Link>
        </p>
        <p className="auth-switch">
          Clinic staff? <Link to="/admin/login">Admin login</Link>
        </p>
      </div>
    </div>
  );
}
