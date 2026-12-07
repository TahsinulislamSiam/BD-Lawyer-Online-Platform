import { Link } from 'react-router';
import logo from '../../assets/logo-footer.png';

const links = [
  { to: '/', label: 'Home' },
  { to: '/lawyers', label: 'Find a lawyer' },
  { to: '/lawyers', label: 'Book a consultation' },
  { to: '/admin/login', label: 'Admin' },
];

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-black/8 bg-ink-950">
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Link to="/" className="flex items-center gap-2.5" aria-label="Law.BD home">
            <img src={logo} alt="" className="h-9 w-9 rounded-lg object-contain" />
            <span className="font-display text-lg font-semibold">Law.BD</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            A verified panel of advocates across Bangladesh. Compare credentials, agree a fee and
            book a consultation in minutes.
          </p>

          <div className="mt-5 flex gap-2">
            {[
              { label: 'Twitter', path: 'M24 4.557a9.83 9.83 0 01-2.828.775 4.93 4.93 0 002.165-2.724 9.86 9.86 0 01-3.127 1.195 4.92 4.92 0 00-8.384 4.482A13.94 13.94 0 011.671 3.15a4.92 4.92 0 001.523 6.574 4.9 4.9 0 01-2.229-.616v.061a4.93 4.93 0 003.949 4.89 4.96 4.96 0 01-2.224.084 4.93 4.93 0 004.6 3.419A9.87 9.87 0 010 19.54a13.94 13.94 0 007.548 2.212c9.057 0 14.01-7.503 14.01-14.01 0-.213 0-.425-.015-.636A10 10 0 0024 4.557z' },
              { label: 'YouTube', path: 'M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.015 3.015 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.121 2.136c1.871.505 9.377.505 9.377.505s7.505 0 9.377-.505a3.016 3.016 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' },
              { label: 'Facebook', path: 'M9 8h-3v4h3v12h5v-12h3.642L18 8h-4V6.333C14 5.378 14.192 5 15.115 5H18V0h-3.808C10.596 0 9 1.583 9 4.615V8z' },
            ].map((s) => (
              <a
                key={s.label}
                href="#"
                aria-label={s.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/15 text-paper/70 transition-colors hover:border-gold-500/70 hover:bg-gold-500/10 hover:text-gold-600"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={s.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted">
            Explore
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {links.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="text-paper/80 transition-colors hover:text-gold-300">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted">
            Contact
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-paper/80">
            <li>
              <a href="tel:+8801000000000" className="transition-colors hover:text-gold-300">
                +880 1000 000000
              </a>
            </li>
            <li>
              <a href="mailto:hello@lawbd.example" className="transition-colors hover:text-gold-300">
                hello@lawbd.example
              </a>
            </li>
            <li className="text-muted">Dhanmondi, Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-black/8">
        <div className="shell flex flex-col items-center justify-between gap-2 py-5 text-[0.78rem] text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Law.BD — All rights reserved.</p>
          <p>Built by Siam Ltd</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
