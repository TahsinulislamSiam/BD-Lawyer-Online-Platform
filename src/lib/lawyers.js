import { useEffect, useMemo, useState } from 'react';

/**
 * Lawyers added by the admin are stored in localStorage and merged into the
 * panel that ships in public/lawyerData.json.
 */

const STORAGE_KEY = 'lawbd:lawyers';
const EVENT = 'lawbd:lawyers-changed';

export const readAddedLawyers = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const persist = (list) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // storage blocked — the panel still works for this page view
  }
  window.dispatchEvent(new Event(EVENT));
};

/** Next free id, so new lawyers never clash with the JSON panel. */
export const nextLawyerId = (base = []) => {
  const ids = [...base, ...readAddedLawyers()].map((l) => Number(l.layerId) || 0);
  return Math.max(0, ...ids) + 1;
};

export const addLawyer = (lawyer) => {
  const record = {
    ...lawyer,
    addedByAdmin: true,
    createdAt: new Date().toISOString(),
  };
  persist([...readAddedLawyers(), record]);
  return record;
};

export const removeLawyer = (layerId) => {
  persist(readAddedLawyers().filter((l) => l.layerId !== layerId));
};

/** Live list of admin-added lawyers. */
export const useAddedLawyers = () => {
  const [added, setAdded] = useState(readAddedLawyers);

  useEffect(() => {
    const sync = () => setAdded(readAddedLawyers());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return added;
};

/** The JSON panel plus everything the admin added, ordered by id. */
export const useLawyerPanel = (base = []) => {
  const added = useAddedLawyers();
  return useMemo(
    () => [...base, ...added].sort((a, b) => Number(a.layerId) - Number(b.layerId)),
    [base, added],
  );
};
