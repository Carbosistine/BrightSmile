import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SERVICES, fetchServices } from '../data/dentalServices';
import { friendlyError } from '../lib/errors';
import type { DentalService } from '../types';

const defaultsWithIds = (): DentalService[] => DEFAULT_SERVICES.map((s, i) => ({ ...s, id: `default-${i}` }));

/** Loads the service catalogue from Firestore, falling back to built-in defaults. */
export function useServices() {
  const [services, setServices] = useState<DentalService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchServices()
      .then((list) => {
        if (cancelled) return;
        setError('');
        if (list.length === 0) {
          setServices(defaultsWithIds());
          setUsingDefaults(true);
        } else {
          setServices(list);
          setUsingDefaults(false);
        }
      })
      .catch((e) => {
        if (cancelled) return;
        setError(friendlyError(e));
        setServices(defaultsWithIds());
        setUsingDefaults(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { services, loading, error, usingDefaults, reload };
}
