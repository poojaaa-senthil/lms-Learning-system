import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '../components/common/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center animate-fade-in">
      <div className="rounded-2xl bg-brand-50 px-4 py-1.5 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        404 Error
      </div>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl dark:text-white">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-600 dark:text-slate-400">
        We couldn&apos;t find the page you were looking for. It may have been moved, renamed, or
        the link might be incorrect.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="primary">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Button>
        </Link>
        <Link to="/courses">
          <Button variant="outline">
            <Compass className="h-4 w-4" /> Explore Courses
          </Button>
        </Link>
      </div>
    </div>
  );
}
