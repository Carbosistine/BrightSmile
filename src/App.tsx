import { Outlet, Route, Routes } from 'react-router-dom';
import Alert from './components/Alert';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { isFirebaseConfigured } from './lib/firebase';
import AdminAppointments from './pages/AdminAppointments';
import AdminLogin from './pages/AdminLogin';
import AdminReports from './pages/AdminReports';
import AdminServices from './pages/AdminServices';
import Book from './pages/Book';
import Home from './pages/Home';
import Login from './pages/Login';
import MyAppointments from './pages/MyAppointments';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import Services from './pages/Services';

function Layout() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      {!isFirebaseConfigured && (
        <div className="container banner">
          <Alert type="warning">
            Firebase is not configured. Copy <code>.env.example</code> to <code>.env</code> and add your Firebase web app
            keys (or set them as Vercel environment variables), then restart.
          </Alert>
        </div>
      )}
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="login" element={<Login />} />
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="book" element={<Book />} />
          <Route path="appointments" element={<MyAppointments />} />
        </Route>

        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="admin" element={<AdminAppointments />} />
          <Route path="admin/services" element={<AdminServices />} />
          <Route path="admin/reports" element={<AdminReports />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
