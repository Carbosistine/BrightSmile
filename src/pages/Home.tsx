import { Link } from 'react-router-dom';
import ServiceCard from '../components/ServiceCard';
import Spinner from '../components/Spinner';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useServices } from '../hooks/useServices';

const FEATURES = [
  { icon: 'calendar' as const, title: 'Book in under a minute', text: 'Pick a service, choose a free time slot and you are done. No phone calls or waiting on hold.' },
  { icon: 'bell' as const, title: 'Always up to date', text: 'Track whether your visit is pending, confirmed or completed, and reschedule when plans change.' },
  { icon: 'shield' as const, title: 'Safe and gentle care', text: 'Modern equipment, strict sterilisation and a friendly team that makes every visit comfortable.' },
];

export default function Home() {
  useDocumentTitle('Book your dental visit');
  const { user } = useAuth();
  const { services, loading } = useServices();

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <p className="eyebrow">Dental care made simple</p>
            <h1>A healthier smile starts with an easy appointment.</h1>
            <p className="lead">
              Reserve your time at BrightSmile online, see live availability, and manage every visit from one place.
            </p>
            <div className="hero-actions">
              <Link to={user ? '/book' : '/register'} className="btn btn-primary">
                {user ? 'Book an appointment' : 'Create a free account'}
              </Link>
              <Link to="/services" className="btn btn-secondary">
                View services
              </Link>
            </div>
          </div>
          <div className="hero-card" aria-label="Clinic hours">
            <h2>Clinic hours</h2>
            <ul className="hours">
              <li>
                <span>Monday – Saturday</span>
                <strong>9:00 AM – 5:00 PM</strong>
              </li>
              <li>
                <span>Lunch break</span>
                <strong>12:00 – 1:00 PM</strong>
              </li>
              <li>
                <span>Sunday</span>
                <strong>Closed</strong>
              </li>
            </ul>
            <p className="muted">Each appointment reserves a 30-minute time slot.</p>
          </div>
        </div>
      </section>

      <section className="container section" aria-labelledby="why-title">
        <h2 id="why-title">Why patients choose BrightSmile</h2>
        <div className="grid grid-3">
          {FEATURES.map((f) => (
            <div className="card feature" key={f.title}>
              <span className="feature-icon" aria-hidden="true">
                <Icon name={f.icon} size={24} />
              </span>
              <h3>{f.title}</h3>
              <p className="muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section" aria-labelledby="popular-title">
        <div className="section-head">
          <h2 id="popular-title">Popular services</h2>
          <Link to="/services">See all services</Link>
        </div>
        {loading ? (
          <Spinner label="Loading services…" />
        ) : (
          <div className="grid grid-3">
            {services.slice(0, 3).map((s) => (
              <ServiceCard
                key={s.id}
                service={s}
                actions={
                  <Link to={`/book?service=${s.id}`} className="btn btn-primary btn-sm">
                    Book this
                  </Link>
                }
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
