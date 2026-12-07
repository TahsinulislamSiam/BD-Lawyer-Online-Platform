import { Link } from 'react-router';
import banner from '../../assets/banner-img-1.png';

const stats = [
  { value: '12', label: 'Verified lawyers' },
  { value: '10+', label: 'Years of practice' },
  { value: '4.9', label: 'Client rating' },
  { value: '10k', label: 'Fees from BDT' },
];

const Banner = () => {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-black/8 shadow-[0_30px_60px_-45px_rgba(15,23,36,0.6)]">
      <img
        src={banner}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-scrim via-scrim/85 to-scrim/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-scrim/90 via-transparent to-transparent" />

      <div className="relative flex min-h-[440px] flex-col justify-center px-5 py-12 sm:px-8 md:min-h-[520px] md:px-12 md:py-16">
        <span className="chip w-fit border-white/25 bg-white/10 text-gold-light backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-300" aria-hidden="true" />
          Verified lawyers across Bangladesh
        </span>

        <h1 className="mt-5 max-w-2xl text-3xl font-semibold leading-[1.1] text-white sm:text-4xl md:text-5xl">
          Find the right lawyer, without the guesswork.
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
          Compare verified advocates by speciality, experience and consultation fee — then book a
          time that suits you. Clear pricing, real credentials, no pressure.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link to="/lawyers" className="btn btn-primary btn-block sm:w-auto">
            Browse lawyers
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </Link>
          <Link
            to="/#how-it-works"
            className="btn btn-block border border-white/35 bg-white/5 text-white hover:border-gold-300/70 hover:bg-white/10 hover:text-gold-light sm:w-auto"
          >
            How it works
          </Link>
        </div>

        <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 border-t border-black/8 pt-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/60">
                {s.label}
              </dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-gold-light">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Banner;
