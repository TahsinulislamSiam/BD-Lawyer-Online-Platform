import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { adminConfigured, isAdmin, signInAdmin } from '../../../lib/auth';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (isAdmin()) return <Navigate to="/admin" replace />;

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = signInAdmin(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div className="shell flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="card p-7 sm:p-8">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
            Admin
          </p>
          <h1 className="mt-2 text-2xl font-semibold">Sign in to the panel</h1>
          <p className="mt-2 text-sm text-muted">
            Managers use this area to add verified advocates to the public panel.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="field"
                placeholder="you@lawbd.example"
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="field pr-12"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-muted hover:text-paper"
                  aria-pressed={showPassword}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-block">
              Sign in
            </button>
          </form>

          <p className="mt-5 border-t border-black/8 pt-4 text-[0.74rem] leading-relaxed text-muted">
            {adminConfigured
              ? 'Demo login: the email and password are set in VITE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD in the .env file.'
              : 'Admin credentials are missing — add VITE_ADMIN_EMAIL and VITE_ADMIN_PASSWORD to .env and restart the dev server.'}
          </p>
        </div>

        <p className="mt-4 text-center text-sm">
          <Link to="/" className="text-muted transition-colors hover:text-gold-600">
            ← Back to the site
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
