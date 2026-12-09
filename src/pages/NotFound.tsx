import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="container section">
      <EmptyState
        title="404 – Page not found"
        message="The page you are looking for does not exist or has moved."
        action={
          <Link to="/" className="btn btn-primary">
            Back to home
          </Link>
        }
      />
    </div>
  );
}
