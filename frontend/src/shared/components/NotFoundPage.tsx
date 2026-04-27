import { Link } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Page not found');

  return (
    <div className="error-page">
      <h1 className="error-page__code">404</h1>
      <h2 className="error-page__title">Page not found</h2>
      <p className="error-page__message">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn btn--primary btn--md">
        Go to dashboard
      </Link>
    </div>
  );
}
