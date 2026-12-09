import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';

export default function Navbar() {
  const { user, profile, isAdmin, logOut } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-link active' : 'nav-link');

  async function handleLogout() {
    await logOut();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="BrightSmile Dental Clinic home">
          BrightSmile
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <Icon name={open ? 'close' : 'menu'} size={20} />
        </button>

        <nav id="main-nav" className={`nav${open ? ' nav-open' : ''}`} aria-label="Main">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/services" className={linkClass}>
            Services
          </NavLink>
          {user && (
            <>
              <NavLink to="/book" className={linkClass}>
                Book
              </NavLink>
              <NavLink to="/appointments" className={linkClass}>
                My Appointments
              </NavLink>
            </>
          )}
          {isAdmin && (
            <>
              <NavLink to="/admin" end className={linkClass}>
                Admin
              </NavLink>
              <NavLink to="/admin/services" className={linkClass}>
                Manage Services
              </NavLink>
              <NavLink to="/admin/reports" className={linkClass}>
                Reports
              </NavLink>
            </>
          )}
          <span className="nav-spacer" />
          {user ? (
            <div className="nav-user">
              <span className="muted nav-name">{profile?.name ?? user.email}</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <div className="nav-user">
              <Link to="/admin/login" className="nav-link">
                Admin
              </Link>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
