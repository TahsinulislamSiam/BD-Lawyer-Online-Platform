import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import logo from '../../assets/logo.png';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/lawyers', label: 'Find a lawyer' },
  { to: '/bookings', label: 'My bookings' },
];

const Header = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // close the mobile panel whenever the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const linkClass = ({ isActive }) =>
    [
      'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
      isActive
        ? 'bg-black/6 text-gold-300'
        : 'text-muted hover:bg-black/5 hover:text-paper',
    ].join(' ');

  return (
    <header className="sticky top-0 z-50 border-b border-black/8 bg-white/85 backdrop-blur-xl">
      <div className="shell flex h-16 items-center justify-between gap-4">
        {/* brand */}
        <Link to="/" className="flex items-center gap-2.5" aria-label="Law.BD home">
          <img src={logo} alt="" className="h-9 w-9 rounded-lg object-contain" />
          <span className="leading-tight">
            <span className="block font-display text-lg font-semibold tracking-tight">Law.BD</span>
            <span className="block text-[0.62rem] font-medium uppercase tracking-[0.22em] text-muted">
              Lawyers online
            </span>
          </span>
        </Link>

        {/* desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {navLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/#how-it-works" className={linkClass({ isActive: false })}>
            How it works
          </Link>
        </nav>

        {/* actions */}
        <div className="flex items-center gap-2">
          <Link to="/appointment" className="btn btn-primary hidden sm:inline-flex">
            Book a consultation
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/15 text-paper transition-colors hover:border-gold-400/60 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* mobile panel */}
      <div
        id="mobile-menu"
        className={`md:hidden overflow-hidden border-t border-black/8 bg-white/98 backdrop-blur-xl transition-[max-height,opacity] duration-300 ${
          open ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav className="shell flex flex-col gap-1 py-4" aria-label="Mobile">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-black/6 text-gold-300' : 'text-muted hover:bg-black/5 hover:text-paper'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            to="/#how-it-works"
            onClick={() => setOpen(false)}
            className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-black/5 hover:text-paper"
          >
            How it works
          </Link>
          <Link to="/appointment" className="btn btn-primary mt-2 sm:hidden">
            Book a consultation
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
