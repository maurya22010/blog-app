import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '../../../components/common/Button';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <p className="text-6xl font-bold text-brand-600">404</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600 max-w-sm">
        Sorry, we couldn&apos;t find the page you were looking for. It may have been moved or
        removed.
      </p>
      <Link to="/blogs" className="mt-6">
        <Button leftIcon={<Home className="h-4 w-4" />}>Back to Articles</Button>
      </Link>
    </div>
  );
}
