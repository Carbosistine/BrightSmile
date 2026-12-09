import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EmptyState from './EmptyState';
import Spinner from './Spinner';

/** Guards nested routes: requires login, and optionally the admin role. */
export default function ProtectedRoute({ adminOnly = false }: { adminOnly?: boolean }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner label="Checking your session…" fullPage />;
  if (!user) return <Navigate to={adminOnly ? '/admin/login' : '/login'} replace state={{ from: location.pathname }} />;
  if (adminOnly && !isAdmin) {
    return (
      <div className="container">
        <EmptyState title="Staff access only" message="Your account does not have permission to view this page." />
      </div>
    );
  }
  return <Outlet />;
}
