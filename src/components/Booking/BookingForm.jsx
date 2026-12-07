import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { createBooking, isSlotTaken } from '../../lib/bookings';
import { downloadReceipt } from '../../lib/receipt';

const TIMES = ['10:00 AM', '11:30 AM', '2:00 PM', '4:00 PM', '6:30 PM'];
const ADVANCE_RATE = 0.25; // 25% paid up front

const PAYMENT_METHODS = [
  { id: 'bkash', label: 'bKash', hint: 'Mobile wallet', kind: 'mobile', accent: '#e2136e' },
  { id: 'rocket', label: 'Rocket', hint: 'Mobile wallet', kind: 'mobile', accent: '#8a2be2' },
  { id: 'card', label: 'Debit / Credit card', hint: 'Any bank card', kind: 'card', accent: '#475569' },
  { id: 'visa', label: 'Visa', hint: 'Visa debit or credit', kind: 'card', accent: '#1a1f71' },
];

const emptyDetails = {
  name: '',
  phone: '',
  nid: '',
  address: '',
  date: '',
  time: TIMES[0],
  note: '',
};

const emptyPayment = { method: 'bkash', wallet: '', cardName: '', cardNumber: '', expiry: '', cvv: '' };

const digitsOnly = (value) => value.replace(/\D/g, '');

const todayISO = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const prettyDate = (iso) => {
  if (!iso) return '';
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const bdt = (value) => `BDT ${Number(value ?? 0).toLocaleString('en-US')}`;

const Steps = ({ step }) => {
  const labels = ['Your details', 'Payment', 'Confirmed'];
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em]">
      {labels.map((label, i) => {
        const index = i + 1;
        const state = step === index ? 'current' : step > index ? 'done' : 'todo';
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[0.68rem] ${
                state === 'current'
                  ? 'bg-gold-500 text-[#221708]'
                  : state === 'done'
                    ? 'bg-emerald-soft/15 text-emerald-soft'
                    : 'bg-black/6 text-muted'
              }`}
            >
              {index}
            </span>
            <span className={state === 'todo' ? 'text-muted' : 'text-paper'}>{label}</span>
            {index < labels.length && (
              <span aria-hidden="true" className="mx-1 hidden h-px w-6 bg-black/15 sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
};

const BookingForm = ({ lawyers = [], lawyer = null, id = 'booking-heading' }) => {
  const [lawyerId, setLawyerId] = useState(lawyer?.layerId ?? '');
  const [details, setDetails] = useState(emptyDetails);
  const [payment, setPayment] = useState(emptyPayment);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [booking, setBooking] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const activeLawyer = lawyer ?? lawyers.find((item) => item.layerId === Number(lawyerId)) ?? null;
  const fee = activeLawyer?.consultationFee ?? 0;
  const advance = Math.round(fee * ADVANCE_RATE);
  const balance = fee - advance;
  const method = PAYMENT_METHODS.find((m) => m.id === payment.method) ?? PAYMENT_METHODS[0];

  const takenSlots =
    details.date && activeLawyer
      ? TIMES.filter((t) => isSlotTaken(activeLawyer.layerId, details.date, t))
      : [];

  const updateDetails = (event) => {
    const { name, value } = event.target;
    setDetails((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const updatePayment = (event) => {
    const { name, value } = event.target;
    setPayment((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  // fake gateway: show the processing state for a moment, then the confirmation
  useEffect(() => {
    if (!processing) return undefined;
    const timer = setTimeout(() => setProcessing(false), 1400);
    return () => clearTimeout(timer);
  }, [processing]);

  const goToPayment = (event) => {
    event.preventDefault();

    if (!activeLawyer) return setError('Pick a lawyer to book with.');
    if (details.name.trim().length < 2) return setError('Please enter your full name.');
    if (digitsOnly(details.phone).length < 10) {
      return setError('Please enter a valid phone number (at least 10 digits).');
    }
    const nid = digitsOnly(details.nid);
    if (![10, 13, 17].includes(nid.length)) {
      return setError('NID number should be 10, 13 or 17 digits.');
    }
    if (details.address.trim().length < 10) {
      return setError('Please write your full address (street, area, district).');
    }
    if (!details.date) return setError('Please choose a date.');
    if (details.date < todayISO()) return setError('That date has already passed — pick today or later.');
    if (isSlotTaken(activeLawyer.layerId, details.date, details.time)) {
      return setError('That time is already booked with this lawyer. Please choose another slot.');
    }

    setError('');
    setStep(2);
  };

  const payNow = (event) => {
    event.preventDefault();

    if (!method) return setError('Choose a payment method.');

    if (method.kind === 'mobile') {
      const wallet = digitsOnly(payment.wallet);
      if (wallet.length !== 11 || !wallet.startsWith('01')) {
        return setError(`Enter the 11-digit ${method.label} number, e.g. 01712345678.`);
      }
    } else {
      const card = digitsOnly(payment.cardNumber);
      if (card.length !== 16) return setError('Card number should be 16 digits.');
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(payment.expiry)) {
        return setError('Expiry should be in MM/YY format.');
      }
      if (!/^\d{3,4}$/.test(payment.cvv)) return setError('CVV should be 3 or 4 digits.');
      if (payment.cardName.trim().length < 3) return setError('Add the name printed on the card.');
    }

    const record = createBooking({
      lawyerId: activeLawyer.layerId,
      lawyerName: activeLawyer.name,
      speciality: activeLawyer.specially,
      fee,
      advance,
      balance,
      paymentMethod: method.label,
      paymentRef: `TXN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      paidAt: new Date().toISOString(),
      ...details,
      name: details.name.trim(),
      phone: details.phone.trim(),
      nid: digitsOnly(details.nid),
      address: details.address.trim(),
      note: details.note.trim(),
    });

    setError('');
    setBooking(record);
    setProcessing(true);
  };

  const saveReceipt = async () => {
    if (!booking) return;
    setDownloading(true);
    try {
      await downloadReceipt(booking);
    } catch (err) {
      console.error('Could not build the PDF receipt', err);
    } finally {
      setDownloading(false);
    }
  };

  const reset = () => {
    setDetails(emptyDetails);
    setPayment(emptyPayment);
    setBooking(null);
    setStep(1);
    setError('');
  };

  /* ------------------------------- confirmed ------------------------------ */
  if (booking && !processing) {
    return (
      <section className="card p-6 sm:p-8" aria-labelledby={id}>
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-soft/15 text-emerald-soft">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </span>
          <div>
            <h2 id={id} className="text-xl font-semibold sm:text-2xl">
              Booking confirmed
            </h2>
            <p className="mt-1 text-sm text-muted">
              Reference <span className="font-mono font-semibold text-paper">{booking.id}</span> · the
              chamber will call you on {booking.phone}.
            </p>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 rounded-xl border border-black/8 bg-black/3 p-4 text-sm sm:grid-cols-2">
          {[
            ['Lawyer', booking.lawyerName],
            ['Date', prettyDate(booking.date)],
            ['Time', booking.time],
            ['Booked as', booking.name],
            ['Advance paid (25%)', bdt(booking.advance)],
            ['Balance at meeting', bdt(booking.balance)],
            ['Paid with', booking.paymentMethod],
            ['Transaction', booking.paymentRef],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted">
                {label}
              </dt>
              <dd className="mt-0.5 font-medium text-paper">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-gold-500/30 bg-gold-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-paper">Your receipt is ready</p>
            <p className="text-[0.78rem] text-muted">
              Download the confirmation as a PDF — bring it to the consultation.
            </p>
          </div>
          <button
            type="button"
            onClick={saveReceipt}
            disabled={downloading}
            className="btn btn-primary shrink-0"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12" />
              <path d="M7 11l5 5 5-5" />
              <path d="M5 21h14" />
            </svg>
            {downloading ? 'Preparing…' : 'Download PDF'}
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link to="/bookings" className="btn btn-outline btn-block sm:w-auto">
            View my bookings
          </Link>
          <button type="button" onClick={reset} className="btn btn-ghost btn-block sm:w-auto">
            Book another slot
          </button>
        </div>
      </section>
    );
  }

  /* ------------------------------ processing ------------------------------ */
  if (processing) {
    return (
      <section className="card p-8 text-center" aria-live="polite">
        <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-2 border-black/10 border-t-gold-500" />
        <h2 className="mt-4 text-lg font-semibold">Confirming your advance payment…</h2>
        <p className="mt-1 text-sm text-muted">This usually takes a few seconds.</p>
      </section>
    );
  }

  /* -------------------------------- step 2 -------------------------------- */
  if (step === 2 && activeLawyer) {
    return (
      <section className="card p-6 sm:p-8" aria-labelledby={id}>
        <Steps step={2} />
        <h2 id={id} className="text-xl font-semibold sm:text-2xl">
          Pay 25% to lock the slot
        </h2>
        <p className="mt-1 text-sm text-muted">
          {activeLawyer.name} · {prettyDate(details.date)} · {details.time}
        </p>

        <dl className="mt-5 space-y-2 rounded-xl border border-black/8 bg-black/3 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Consultation fee</dt>
            <dd className="font-medium">{bdt(fee)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Advance now (25%)</dt>
            <dd className="font-semibold text-gold-600">{bdt(advance)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-black/8 pt-2">
            <dt className="text-muted">Balance at the meeting</dt>
            <dd className="font-medium">{bdt(balance)}</dd>
          </div>
        </dl>

        <form onSubmit={payNow} className="mt-6 space-y-4" noValidate>
          <fieldset>
            <legend className="field-label">Payment method</legend>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map((m) => {
                const selected = payment.method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setPayment((prev) => ({ ...prev, method: m.id }));
                      setError('');
                    }}
                    aria-pressed={selected}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                      selected
                        ? 'border-gold-500 bg-gold-500/12 ring-2 ring-gold-500/25'
                        : 'border-black/12 bg-white hover:border-gold-500/60'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-8 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: m.accent }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{m.label}</span>
                      <span className="block text-[0.72rem] text-muted">{m.hint}</span>
                    </span>
                    {selected && (
                      <svg
                        className="shrink-0 text-gold-600"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {method.kind === 'mobile' ? (
            <div>
              <label htmlFor="wallet" className="field-label">
                {method.label} account number
              </label>
              <input
                id="wallet"
                name="wallet"
                value={payment.wallet}
                onChange={updatePayment}
                inputMode="numeric"
                maxLength={14}
                className="field"
                placeholder="01712345678"
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="cardName" className="field-label">
                  Name on card
                </label>
                <input
                  id="cardName"
                  name="cardName"
                  value={payment.cardName}
                  onChange={updatePayment}
                  className="field"
                  placeholder="TAHSINUL ISLAM"
                  autoComplete="cc-name"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cardNumber" className="field-label">
                  Card number
                </label>
                <input
                  id="cardNumber"
                  name="cardNumber"
                  value={payment.cardNumber}
                  onChange={updatePayment}
                  inputMode="numeric"
                  maxLength={19}
                  className="field"
                  placeholder="4242 4242 4242 4242"
                  autoComplete="cc-number"
                />
              </div>
              <div>
                <label htmlFor="expiry" className="field-label">
                  Expiry (MM/YY)
                </label>
                <input
                  id="expiry"
                  name="expiry"
                  value={payment.expiry}
                  onChange={updatePayment}
                  maxLength={5}
                  className="field"
                  placeholder="09/29"
                  autoComplete="cc-exp"
                />
              </div>
              <div>
                <label htmlFor="cvv" className="field-label">
                  CVV
                </label>
                <input
                  id="cvv"
                  name="cvv"
                  type="password"
                  value={payment.cvv}
                  onChange={updatePayment}
                  inputMode="numeric"
                  maxLength={4}
                  className="field"
                  placeholder="123"
                  autoComplete="cc-csc"
                />
              </div>
            </div>
          )}

          <p className="rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-[0.8rem] leading-relaxed text-gold-600">
            Demo checkout — this is a sample payment screen. No money moves and no card details are
            stored.
          </p>

          {error && (
            <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="submit" className="btn btn-primary btn-block sm:flex-1">
              Pay {bdt(advance)} advance
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setError('');
              }}
              className="btn btn-outline btn-block sm:w-auto"
            >
              Back
            </button>
          </div>
        </form>
      </section>
    );
  }

  /* -------------------------------- step 1 -------------------------------- */
  return (
    <section className="card p-6 sm:p-8" aria-labelledby={id}>
      <Steps step={1} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={id} className="text-xl font-semibold sm:text-2xl">
            Book an appointment
          </h2>
          <p className="mt-1 text-sm text-muted">
            {activeLawyer
              ? `Consultation with ${activeLawyer.name} · ${bdt(fee)}`
              : 'Choose a lawyer and a time that suits you.'}
          </p>
        </div>
        <span className="chip chip-mint">25% advance</span>
      </div>

      <p className="mt-4 rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-[0.82rem] leading-relaxed text-gold-600">
        A 25% advance ({bdt(advance)}) confirms the booking. The balance is paid at the consultation.
      </p>

      <form onSubmit={goToPayment} className="mt-6 space-y-4" noValidate>
        {!lawyer && (
          <div>
            <label htmlFor="lawyer" className="field-label">
              Lawyer
            </label>
            <select
              id="lawyer"
              name="lawyer"
              value={lawyerId}
              onChange={(e) => setLawyerId(e.target.value)}
              className="field"
            >
              <option value="">Select a lawyer…</option>
              {lawyers.map((item) => (
                <option key={item.layerId} value={item.layerId}>
                  {item.name} — {item.specially} ({bdt(item.consultationFee)})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="field-label">
              Full name
            </label>
            <input
              id="name"
              name="name"
              value={details.name}
              onChange={updateDetails}
              className="field"
              placeholder="Your name"
              autoComplete="name"
              required
            />
          </div>
          <div>
            <label htmlFor="phone" className="field-label">
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={details.phone}
              onChange={updateDetails}
              className="field"
              placeholder="+880 1XXX XXXXXX"
              autoComplete="tel"
              inputMode="tel"
              required
            />
          </div>
          <div>
            <label htmlFor="nid" className="field-label">
              NID number
            </label>
            <input
              id="nid"
              name="nid"
              value={details.nid}
              onChange={updateDetails}
              inputMode="numeric"
              maxLength={20}
              className="field"
              placeholder="10, 13 or 17 digits"
              required
            />
          </div>
          <div>
            <label htmlFor="date" className="field-label">
              Preferred date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              min={todayISO()}
              value={details.date}
              onChange={updateDetails}
              className="field"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="address" className="field-label">
              Address
            </label>
            <input
              id="address"
              name="address"
              value={details.address}
              onChange={updateDetails}
              className="field"
              placeholder="House, road, area, district"
              autoComplete="street-address"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="time" className="field-label">
              Preferred time
            </label>
            <select id="time" name="time" value={details.time} onChange={updateDetails} className="field">
              {TIMES.map((t) => (
                <option key={t} value={t} disabled={takenSlots.includes(t)}>
                  {t}
                  {takenSlots.includes(t) ? ' — booked' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="note" className="field-label">
              Short note (optional)
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              value={details.note}
              onChange={updateDetails}
              className="field resize-none"
              placeholder="Briefly describe what you need help with"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={!activeLawyer}>
          Continue to payment{fee ? ` · ${bdt(advance)} advance` : ''}
        </button>
        <p className="text-center text-[0.72rem] leading-relaxed text-muted">
          Your NID and address are kept in this browser only.
        </p>
      </form>
    </section>
  );
};

export default BookingForm;
