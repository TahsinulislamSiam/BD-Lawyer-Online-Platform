import { useState } from 'react';
import { Link, Navigate, useLoaderData, useNavigate } from 'react-router';
import { adminEmail, signOutAdmin, useAdmin } from '../../../lib/auth';
import { addLawyer, nextLawyerId, removeLawyer, useAddedLawyers } from '../../../lib/lawyers';
import placeholder from '../../../assets/lawyer.png';

const emptyForm = {
  name: '',
  specially: '',
  experience: '',
  law: '',
  consultationFee: '',
  image: '',
  Details: '',
};

const AdminDashboard = () => {
  const admin = useAdmin();
  const navigate = useNavigate();
  const base = useLoaderData() ?? [];
  const added = useAddedLawyers();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  if (!admin) return <Navigate to="/admin/login" replace />;

  const update = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError('');
    setSaved('');
  };

  const submit = (event) => {
    event.preventDefault();

    if (form.name.trim().length < 3) return setError('Enter the lawyer’s full name.');
    if (form.specially.trim().length < 3) return setError('Enter a speciality, e.g. Criminal Law.');
    if (!form.experience.trim()) return setError('Enter years of experience, e.g. 8 years.');
    if (form.law.trim().length < 4) return setError('Enter the licence number, e.g. BD-CR-10234.');

    const fee = Number(form.consultationFee);
    if (!Number.isFinite(fee) || fee <= 0) return setError('Consultation fee must be a number above zero.');

    const image = form.image.trim();
    if (image && !/^(https?:\/\/|data:image\/)/i.test(image)) {
      return setError('Photo URL should start with http:// or https:// (or leave it empty).');
    }

    const record = addLawyer({
      layerId: nextLawyerId(base),
      name: form.name.trim(),
      specially: form.specially.trim(),
      experience: form.experience.trim(),
      law: form.law.trim(),
      consultationFee: fee,
      image,
      Details: form.Details.trim(),
    });

    setForm(emptyForm);
    setError('');
    setSaved(`${record.name} was added to the panel.`);
  };

  const handleRemove = (layerId) => {
    removeLawyer(layerId);
    setSaved('Lawyer removed from the panel.');
  };

  const total = base.length + added.length;

  return (
    <div className="shell space-y-8 py-10 sm:py-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
            Admin panel
          </p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Verified lawyers</h1>
          <p className="mt-2 text-sm text-muted">
            Signed in as <span className="font-medium text-paper">{adminEmail}</span> · additions are
            saved in this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            signOutAdmin();
            navigate('/', { replace: true });
          }}
          className="btn btn-outline"
        >
          Sign out
        </button>
      </header>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {[
          ['Total in panel', total],
          ['From the seed list', base.length],
          ['Added here', added.length],
        ].map(([label, value]) => (
          <div key={label} className="card p-5">
            <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted">
              {label}
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-gold-600">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        {/* ------------------------------- add form ------------------------- */}
        <section className="card p-6 sm:p-8" aria-labelledby="add-lawyer">
          <h2 id="add-lawyer" className="text-xl font-semibold">
            Add a verified lawyer
          </h2>
          <p className="mt-1 text-sm text-muted">
            The new profile appears on the home page, the lawyer list and the booking form straight
            away.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="field-label">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={update}
                  className="field"
                  placeholder="Adv. Nusrat Jahan"
                  required
                />
              </div>

              <div>
                <label htmlFor="specially" className="field-label">
                  Speciality
                </label>
                <input
                  id="specially"
                  name="specially"
                  value={form.specially}
                  onChange={update}
                  className="field"
                  placeholder="Family Law"
                  required
                />
              </div>

              <div>
                <label htmlFor="experience" className="field-label">
                  Experience
                </label>
                <input
                  id="experience"
                  name="experience"
                  value={form.experience}
                  onChange={update}
                  className="field"
                  placeholder="8 years"
                  required
                />
              </div>

              <div>
                <label htmlFor="law" className="field-label">
                  Licence number
                </label>
                <input
                  id="law"
                  name="law"
                  value={form.law}
                  onChange={update}
                  className="field"
                  placeholder="BD-FM-30112"
                  required
                />
              </div>

              <div>
                <label htmlFor="consultationFee" className="field-label">
                  Consultation fee (BDT)
                </label>
                <input
                  id="consultationFee"
                  name="consultationFee"
                  value={form.consultationFee}
                  onChange={update}
                  inputMode="numeric"
                  className="field"
                  placeholder="7000"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="image" className="field-label">
                  Photo URL (optional)
                </label>
                <input
                  id="image"
                  name="image"
                  value={form.image}
                  onChange={update}
                  className="field"
                  placeholder="https://…/advocate.jpg"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="Details" className="field-label">
                  Profile summary (optional)
                </label>
                <textarea
                  id="Details"
                  name="Details"
                  rows={3}
                  value={form.Details}
                  onChange={update}
                  className="field resize-none"
                  placeholder="Short introduction shown on the profile page"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}
            {saved && (
              <p
                role="status"
                className="rounded-lg bg-emerald-soft/10 px-3 py-2 text-sm text-emerald-soft"
              >
                {saved}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-block">
              Add to panel
            </button>
          </form>
        </section>

        {/* --------------------------- added lawyers ------------------------- */}
        <aside className="card p-6">
          <h2 className="text-base font-semibold">Added in this browser</h2>
          <p className="mt-1 text-sm text-muted">
            {added.length === 0
              ? 'Nothing added yet — your new lawyers will be listed here.'
              : `${added.length} lawyer${added.length > 1 ? 's' : ''} you added.`}
          </p>

          {added.length > 0 && (
            <ul className="mt-4 space-y-3">
              {added.map((lawyer) => (
                <li key={lawyer.layerId} className="rounded-xl border border-black/8 p-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={lawyer.image || placeholder}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = placeholder;
                      }}
                      className="h-12 w-12 shrink-0 rounded-lg border border-black/8 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{lawyer.name}</p>
                      <p className="truncate text-[0.78rem] text-muted">
                        {lawyer.specially} · BDT {Number(lawyer.consultationFee).toLocaleString('en-US')}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Link
                      to={`/lawyerDetails/${lawyer.layerId}`}
                      className="btn btn-outline flex-1 px-3 py-1.5 text-[0.75rem]"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(lawyer.layerId)}
                      className="btn btn-ghost px-3 py-1.5 text-[0.75rem] text-red-600 hover:bg-red-500/10"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
};

export default AdminDashboard;
