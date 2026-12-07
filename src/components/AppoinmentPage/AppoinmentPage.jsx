import { useState } from 'react';

const TIMES = ['10:00 AM', '11:30 AM', '2:00 PM', '4:00 PM', '6:30 PM'];

const emptyForm = { name: '', phone: '', date: '', time: TIMES[0], note: '' };

const todayISO = () => new Date().toISOString().slice(0, 10);

const AppoinmentPage = ({ lawyer }) => {
  const [form, setForm] = useState(emptyForm);
  const [booked, setBooked] = useState(null);
  const [error, setError] = useState('');

  const fee = lawyer?.consultationFee ?? 0;
  const lawyerName = lawyer?.name ?? 'the selected lawyer';

  const update = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.date) {
      setError('Please add your name, phone number and a preferred date.');
      return;
    }
    setError('');
    setBooked({ ...form });
  };

  const reset = () => {
    setForm(emptyForm);
    setBooked(null);
  };

  return (
    <section className="card p-6 sm:p-8" aria-labelledby="booking-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="booking-heading" className="text-xl font-semibold sm:text-2xl">
            {booked ? 'Booking requested' : 'Book an appointment'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {booked
              ? 'You will get a confirmation call within one working day.'
              : `Consultation with ${lawyerName} · BDT ${fee.toLocaleString('en-US')}`}
          </p>
        </div>
        <span className="chip chip-mint">Today only</span>
      </div>

      <p className="mt-4 rounded-xl border border-gold-500/30 bg-gold-500/8 px-4 py-3 text-[0.82rem] leading-relaxed text-gold-300">
        Due to high demand we are currently accepting appointments for today and tomorrow only. We
        appreciate your understanding.
      </p>

      {booked ? (
        <div className="mt-6 space-y-4">
          <dl className="grid gap-3 rounded-xl border border-black/8 bg-black/3 p-4 text-sm sm:grid-cols-2">
            {[
              ['Lawyer', lawyerName],
              ['Name', booked.name],
              ['Phone', booked.phone],
              ['Date', booked.date],
              ['Time', booked.time],
              ['Fee', `BDT ${fee.toLocaleString('en-US')}`],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  {label}
                </dt>
                <dd className="mt-0.5 font-medium text-paper">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={reset} className="btn btn-outline btn-block sm:w-auto">
              Book another slot
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="field-label">
                Full name
              </label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={update}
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
                value={form.phone}
                onChange={update}
                className="field"
                placeholder="+880 1XXX XXXXXX"
                autoComplete="tel"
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
                value={form.date}
                onChange={update}
                className="field"
                required
              />
            </div>
            <div>
              <label htmlFor="time" className="field-label">
                Preferred time
              </label>
              <select id="time" name="time" value={form.time} onChange={update} className="field">
                {TIMES.map((t) => (
                  <option key={t} value={t} className="bg-ink-900 text-paper">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="note" className="field-label">
              Short note (optional)
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              value={form.note}
              onChange={update}
              className="field resize-none"
              placeholder="Briefly describe what you need help with"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block">
            Book appointment · BDT {fee.toLocaleString('en-US')}
          </button>
          <p className="text-center text-[0.72rem] leading-relaxed text-muted">
            No card needed now — you pay the fee at the consultation.
          </p>
        </form>
      )}
    </section>
  );
};

export default AppoinmentPage;
