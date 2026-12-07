import { Link, useLoaderData } from 'react-router';
import Banner from '../../Banner/Banner';
import Lawyers from '../Lawyers/Lawyers';
import { useLawyerPanel } from '../../../lib/lawyers';

const steps = [
  {
    title: 'Compare profiles',
    text: 'Filter by speciality, years of practice and consultation fee before you commit to anyone.',
  },
  {
    title: 'Book a slot',
    text: 'Pick a date and time that works for you. Your booking is confirmed instantly.',
  },
  {
    title: 'Talk it through',
    text: 'Meet in chambers or online, with a clear fee agreed up front — no surprises.',
  },
];

const Home = () => {
  const data = useLawyerPanel(useLoaderData() ?? []);

  return (
    <div className="shell space-y-16 py-6 sm:space-y-20 sm:py-8">
      <Banner />

      <Lawyers data={data} initialCount={6} />

      <section id="how-it-works" className="scroll-mt-24">
        <div className="mb-8 max-w-2xl">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
            How it works
          </p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Three steps from problem to appointment
          </h2>
        </div>

        <ol className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="card p-6">
              <span className="font-display text-3xl font-semibold text-gold-400/85">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="card flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
        <div>
          <h2 className="text-2xl font-semibold sm:text-3xl">Not sure who to pick?</h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
            Send us a short description of your case and we will point you to the right advocate on
            the panel — free of charge.
          </p>
        </div>
        <Link to="/lawyers" className="btn btn-primary btn-block sm:w-auto">
          See all lawyers
        </Link>
      </section>
    </div>
  );
};

export default Home;
