import { useState } from 'react';
import Lawyer from '../Laywer/Lawyer';

const Lawyers = ({ data = [], initialCount = 6, heading = true }) => {
  const [expanded, setExpanded] = useState(initialCount >= data.length);
  const canToggle = data.length > initialCount;
  const visible = expanded ? data : data.slice(0, initialCount);

  return (
    <section aria-labelledby="lawyers-heading">
      {heading && (
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
              Our panel
            </p>
            <h2 id="lawyers-heading" className="mt-2 text-2xl font-semibold sm:text-3xl">
              Our best lawyers
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Every advocate on the panel is licence-checked and rated by past clients. Compare and
            pick the one who fits your case.
          </p>
        </div>
      )}

      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((singleLawyer) => (
          <li key={singleLawyer.layerId} className="h-full">
            <Lawyer singleLawyer={singleLawyer} />
          </li>
        ))}
      </ul>

      {canToggle && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="btn btn-outline"
            aria-expanded={expanded}
          >
            {expanded ? 'Show fewer lawyers' : `Show all ${data.length} lawyers`}
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
};

export default Lawyers;
