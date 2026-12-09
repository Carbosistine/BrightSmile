import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import EmptyState from '../components/EmptyState';
import { TextField } from '../components/FormFields';
import PageHeader from '../components/PageHeader';
import ServiceCard from '../components/ServiceCard';
import Spinner from '../components/Spinner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useServices } from '../hooks/useServices';

export default function Services() {
  useDocumentTitle('Services');
  const { services, loading, error } = useServices();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const categories = useMemo(() => ['All', ...Array.from(new Set(services.map((s) => s.category))).sort()], [services]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter(
      (s) =>
        (category === 'All' || s.category === category) &&
        (!q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)),
    );
  }, [services, category, search]);

  return (
    <div className="container section">
      <PageHeader title="Our services" subtitle="Transparent pricing and clear durations for every treatment." />

      {error && <Alert type="warning">{error} Showing our standard price list instead.</Alert>}

      <div className="toolbar">
        <TextField
          label="Search services"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="e.g. cleaning, whitening"
        />
        <div className="chips" role="group" aria-label="Filter by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip${category === c ? ' chip-active' : ''}`}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading services…" />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No services found"
          message="Try a different search or category."
          action={
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <>
          <p className="muted" aria-live="polite">
            Showing {visible.length} of {services.length} services
          </p>
          <div className="grid grid-3">
            {visible.map((s) => (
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
        </>
      )}
    </div>
  );
}
