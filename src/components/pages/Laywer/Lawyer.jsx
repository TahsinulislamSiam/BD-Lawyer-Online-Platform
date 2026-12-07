import { useState } from 'react';
import { Link } from 'react-router';
import placeholder from '../../../assets/lawyer.png';

const Lawyer = ({ singleLawyer }) => {
  const { image, experience, name, specially, law, layerId, consultationFee } = singleLawyer;
  const [src, setSrc] = useState(image || placeholder);

  return (
    <article className="card group flex h-full flex-col overflow-hidden transition-colors duration-300 hover:border-gold-500/40">
      <div className="relative aspect-4/3 overflow-hidden bg-ink-800">
        <img
          src={src}
          alt={`Portrait of ${name}`}
          loading="lazy"
          decoding="async"
          onError={() => setSrc(placeholder)}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink-900 to-transparent" />
        <span className="chip chip-mint absolute left-3 top-3">Available</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-lg font-semibold leading-snug text-paper">{name}</h3>
          <p className="mt-0.5 text-sm text-gold-300">{specially}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="chip chip-gold">{experience}</span>
          <span className="chip border-black/12 text-muted">Licence {law}</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-black/8 pt-4">
          <div>
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">
              Consultation
            </p>
            <p className="font-display text-lg font-semibold text-paper">
              BDT {(consultationFee ?? 0).toLocaleString('en-US')}
            </p>
          </div>
          <Link
            to={`/lawyerDetails/${layerId}`}
            className="btn btn-outline px-4 py-2 text-[0.82rem]"
            aria-label={`View profile of ${name}`}
          >
            View profile
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
};

export default Lawyer;
