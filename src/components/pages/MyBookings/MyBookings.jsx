import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { cancelBooking, useBookings } from '../../../lib/bookings';
import { downloadReceipt } from '../../../lib/receipt';
import { useLawyerPanel } from '../../../lib/lawyers';
import placeholder from '../../../assets/lawyer.png';

const prettyDate = (iso) => {
  if (!iso) return '';
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const BookingRow = ({ booking, lawyer }) => {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <img
        src={lawyer?.image || placeholder}
        alt=""
        onError={(e) => {
          e.currentTarget.src = placeholder;
        }}
        className="h-16 w-16 shrink-0 rounded-xl border border-black/8 object-cover"
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-semibold">{booking.lawyerName}</h2>
          <span className="chip chip-gold">{booking.speciality}</span>
        </div>
        <p className="mt-1 text-sm text-muted">
          {prettyDate(booking.date)} · {booking.time} · fee BDT{' '}
          {Number(booking.fee ?? 0).toLocaleString('en-US')}
        </p>
        <p className="mt-1 text-sm text-muted">
          Advance paid{' '}
          <span className="font-medium text-emerald-soft">
            BDT {Number(booking.advance ?? 0).toLocaleString('en-US')}
          </span>{' '}
          {booking.paymentMethod ? `via ${booking.paymentMethod}` : ''} · balance BDT{' '}
          {Number(booking.balance ?? 0).toLocaleString('en-US')}
        </p>
        <p className="mt-1 text-[0.72rem] uppercase tracking-[0.14em] text-muted">
          Ref {booking.id} · {booking.name}
          {booking.nid ? ` · NID •••• ${String(booking.nid).slice(-4)}` : ''}
        </p>
        {booking.address && (
          <p className="mt-0.5 line-clamp-1 text-[0.78rem] text-muted">{booking.address}</p>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap gap-2">
        <button
          type="button"
          onClick={() => downloadReceipt(booking).catch(() => {})}
          className="btn btn-outline px-4 py-2 text-[0.82rem]"
          aria-label={`Download PDF receipt for ${booking.id}`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12" />
            <path d="M7 11l5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
          Receipt
        </button>
        <Link
          to={`/lawyerDetails/${booking.lawyerId}`}
          className="btn btn-outline px-4 py-2 text-[0.82rem]"
        >
          Profile
        </Link>
        {confirming ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => cancelBooking(booking.id)}
              className="btn bg-red-600 px-4 py-2 text-[0.82rem] text-white hover:bg-red-700"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="btn btn-ghost px-3 py-2 text-[0.82rem]"
            >
              Keep
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="btn btn-ghost px-4 py-2 text-[0.82rem]"
          >
            Cancel
          </button>
        )}
      </div>
    </li>
  );
};

const MyBookings = () => {
  const bookings = useBookings();
  const lawyers = useLawyerPanel(useLoaderData() ?? []);

  const findLawyer = (id) => lawyers.find((item) => item.layerId === id);

  return (
    <div className="shell space-y-8 py-10 sm:py-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
            My bookings
          </p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Your consultation requests</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {bookings.length > 0
              ? `${bookings.length} booking${bookings.length > 1 ? 's' : ''} saved in this browser.`
              : 'Nothing booked yet — your appointments will appear here.'}
          </p>
        </div>
        <Link to="/appointment" className="btn btn-primary">
          Book a consultation
        </Link>
      </header>

      {bookings.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-500/15 text-gold-600">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="17" rx="3" />
              <path d="M8 2v4M16 2v4M3 10h18M8 15h4" />
            </svg>
          </span>
          <h2 className="mt-4 text-lg font-semibold">No bookings yet</h2>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Pick a lawyer from the panel, choose a slot and your booking shows up here with a
            reference you can quote on the phone.
          </p>
          <Link to="/lawyers" className="btn btn-outline mt-5">
            Browse lawyers
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {bookings.map((booking) => (
            <BookingRow key={booking.id} booking={booking} lawyer={findLawyer(booking.lawyerId)} />
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyBookings;
