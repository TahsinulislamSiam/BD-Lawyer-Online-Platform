import { useLoaderData } from 'react-router';
import Lawyers from '../Lawyers/Lawyers';
import { useLawyerPanel } from '../../../lib/lawyers';

const AllLawyers = () => {
  const data = useLawyerPanel(useLoaderData() ?? []);

  return (
    <div className="shell space-y-10 py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
          The panel
        </p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Every lawyer, side by side</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {data.length} verified advocates across criminal, civil, family and corporate practice.
          Open a profile to see credentials, fees and available appointment times.
        </p>
      </header>

      <Lawyers data={data} initialCount={data.length} heading={false} />
    </div>
  );
};

export default AllLawyers;
