import { Link, useLoaderData } from 'react-router';
import BookingForm from '../../Booking/BookingForm';
import { useLawyerPanel } from '../../../lib/lawyers';

const BookConsultation = () => {
  const lawyers = useLawyerPanel(useLoaderData() ?? []);

  return (
    <div className="shell space-y-8 py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
          Book a consultation
        </p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
          One conversation with the right advocate
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Pick a lawyer, choose a time, and leave a short note about your case. You pay the
          consultation fee at the meeting — no card needed now.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <BookingForm lawyers={lawyers} />

        <aside className="card space-y-5 p-6 lg:sticky lg:top-24">
          <h2 className="text-base font-semibold">What happens next</h2>
          <ol className="space-y-3 text-sm text-muted">
            {[
              'You get a booking reference on screen straight away.',
              'The chamber calls you within one working day to confirm.',
              'Meet in chambers or by video — fee settled at the meeting.',
            ].map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-[0.7rem] font-semibold text-gold-600">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>

          <div className="border-t border-black/8 pt-4">
            <p className="text-sm text-muted">Not sure who to pick?</p>
            <Link to="/lawyers" className="btn btn-outline mt-3 w-full">
              Compare all 12 lawyers
            </Link>
            <Link to="/bookings" className="btn btn-ghost mt-2 w-full">
              See my bookings
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default BookConsultation;
