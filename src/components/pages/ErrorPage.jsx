import { Link, isRouteErrorResponse, useRouteError } from 'react-router';

const ErrorPage = () => {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 404;
  const message =
    isRouteErrorResponse(error) && error.statusText
      ? error.statusText
      : 'The page you are looking for does not exist or has moved.';

  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-6xl font-semibold text-gold-500">{status}</p>
      <h1 className="mt-4 text-2xl font-semibold sm:text-3xl">Page not found</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{message}</p>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link to="/lawyers" className="btn btn-outline">
          Browse lawyers
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;
