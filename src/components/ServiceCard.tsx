import type { ReactNode } from 'react';
import type { DentalService } from '../types';
import { formatPrice } from '../utils/dates';

interface ServiceCardProps {
  service: DentalService;
  /** Buttons/links rendered at the bottom of the card (composition). */
  actions?: ReactNode;
}

export default function ServiceCard({ service, actions }: ServiceCardProps) {
  return (
    <article className="card service-card">
      <span className="chip chip-static">{service.category}</span>
      <h3>{service.name}</h3>
      <p className="muted">{service.description}</p>
      <dl className="meta-row">
        <div>
          <dt>Duration</dt>
          <dd>{service.durationMins} min</dd>
        </div>
        <div>
          <dt>Starts at</dt>
          <dd>{formatPrice(service.price)}</dd>
        </div>
      </dl>
      {actions && <div className="card-actions">{actions}</div>}
    </article>
  );
}
