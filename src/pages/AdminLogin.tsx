import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import { TextField } from '../components/FormFields';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { friendlyError } from '../lib/errors';
import { validateLogin, type Errors } from '../utils/validation';

export default function AdminLogin() {
  useDocumentTitle('Admin login');
  const { user, loading, isAdmin, signIn, logOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const from = (location.state as { from?: string } | null)?.from;
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to={isAdmin ? from ?? '/admin' : '/appointments'} replace />;

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: '' }));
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
      if (profile?.role !== 'admin') {
        await logOut();
        setSubmitError('This account does not have administrator access. Please use an admin account.');
        setSubmitting(false);
        return;
      }
      navigate(from ?? '/admin', { replace: true });
    } catch (err) {
      setSubmitError(friendlyError(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="container auth-wrap">
      <div className="card auth-card">
        <h1>Admin login</h1>
        <p className="muted">Sign in to manage clinic appointments, services and reports.</p>
        {submitError && <Alert type="error">{submitError}</Alert>}
        <form onSubmit={handleSubmit} noValidate className="form">
          <TextField
            label="Admin email"
            name="email"
            type="email"
            autoComplete="username"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
            required
          />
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
            {submitting ? 'Signing in…' : 'Sign in as admin'}
          </Button>
        </form>
        <p className="auth-switch">
          Patient? <Link to="/login">Go to patient login</Link>
        </p>
      </div>
    </div>
  );
}
