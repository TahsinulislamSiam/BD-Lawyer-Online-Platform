import { useState } from 'react';
import { Link, useLoaderData, useParams } from 'react-router';
import BookingForm from '../Booking/BookingForm';
import { useLawyerPanel } from '../../lib/lawyers';
import placeholder from '../../assets/lawyer.png';

const BackLink = () => (
  <Link
    to="/lawyers"
    className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-gold-300"
  >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="M11 18l-6-6 6-6" />
    </svg>
    Back to all lawyers
  </Link>
);

const Details = () => {
  const { id } = useParams();
  const data = useLawyerPanel(useLoaderData() ?? []);
  const lawId = Number(id);
  const lawyer = data.find((item) => item.layerId === lawId);
  const [src, setSrc] = useState(lawyer?.image || placeholder);

  if (!lawyer) {
    return (
      <div className="shell py-16">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <p className="font-display text-5xl font-semibold text-gold-500">404</p>
          <h1 className="mt-3 text-2xl font-semibold">We could not find that lawyer</h1>
          <p className="mt-2 text-sm text-muted">
            The profile you are looking for may have been removed. Have a look at the rest of the
            panel instead.
          </p>
          <Link to="/lawyers" className="btn btn-primary mt-6">
            Browse all lawyers
          </Link>
        </div>
      </div>
    );
  }

  const { name, specially, experience, consultationFee, law, Details: bio } = lawyer;

  return (
    <div className="shell space-y-8 py-8 sm:py-12">
      <BackLink />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        {/* portrait + quick facts */}
        <div className="card overflow-hidden">
          <div className="relative aspect-4/3 bg-ink-800">
            <img
              src={src}
              alt={`Portrait of ${name}`}
              onError={() => setSrc(placeholder)}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <dl className="space-y-3 p-5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Experience</dt>
              <dd className="font-medium text-paper">{experience}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Licence</dt>
              <dd className="font-mono text-[0.8rem] text-paper">{law}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-black/8 pt-3">
              <dt className="text-muted">Consultation</dt>
              <dd className="font-display text-lg font-semibold text-gold-300">
                BDT {(consultationFee ?? 0).toLocaleString('en-US')}
              </dd>
            </div>
          </dl>
        </div>

        {/* profile + booking */}
        <div className="space-y-6">
          <div className="card p-6 sm:p-8">
            <span className="chip chip-gold">{specially}</span>
            <h1 className="mt-4 text-2xl font-semibold sm:text-3xl">{name}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.95rem]">
              {bio ||
                'This advocate has not added a longer introduction yet. Book a consultation to discuss your case directly.'}
            </p>

            <ul className="mt-6 grid gap-2 text-sm text-muted sm:grid-cols-2">
              {[
                'In-person or video consultation',
                'Fee confirmed before the meeting',
                'Free rescheduling up to 24h before',
                'Client reviews on request',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <svg className="mt-0.5 shrink-0 text-gold-400" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <BookingForm lawyer={lawyer} />
        </div>
      </div>
    </div>
  );
};

export default Details;
