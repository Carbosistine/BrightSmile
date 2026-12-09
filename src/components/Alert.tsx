import type { ReactNode } from 'react';
import Icon from './Icon';

interface AlertProps {
  type?: 'success' | 'error' | 'info' | 'warning';
  children: ReactNode;
  onClose?: () => void;
}

export default function Alert({ type = 'info', children, onClose }: AlertProps) {
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span className="alert-icon" aria-hidden="true">
        <Icon
          name={type === 'success' ? 'check' : type === 'info' ? 'info' : 'alert'}
          size={16}
        />
      </span>
      <div className="alert-body">{children}</div>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Dismiss message">
          <Icon name="close" size={18} />
        </button>
      )}
    </div>
  );
}
