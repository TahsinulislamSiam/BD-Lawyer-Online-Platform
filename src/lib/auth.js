import { useEffect, useState } from 'react';

/**
 * Demo admin auth.
 *
 * The credentials come from the environment (.env):
 *   VITE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD
 *
 * Everything prefixed with VITE_ is shipped in the client bundle, so this is
 * a demo login only — it keeps the admin screens apart from the public site,
 * it is not real security.
 */

const STORAGE_KEY = 'lawbd:admin';
const EVENT = 'lawbd:admin-changed';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL ?? '').trim();
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD ?? '';

export const adminConfigured = Boolean(ADMIN_EMAIL && ADMIN_PASSWORD);
export const adminEmail = ADMIN_EMAIL;

const notify = () => window.dispatchEvent(new Event(EVENT));

export const isAdmin = () => {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

export const signInAdmin = (email, password) => {
  if (!adminConfigured) {
    return { ok: false, error: 'Admin credentials are not configured. Add VITE_ADMIN_EMAIL and VITE_ADMIN_PASSWORD to .env.' };
  }
  const emailOk = String(email).trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const passOk = String(password) === ADMIN_PASSWORD;

  if (!emailOk || !passOk) {
    return { ok: false, error: 'Wrong email or password.' };
  }

  try {
    window.sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // private mode — the session simply is not remembered
  }
  notify();
  return { ok: true };
};

export const signOutAdmin = () => {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  notify();
};

/** Reactive admin flag for components. */
export const useAdmin = () => {
  const [admin, setAdmin] = useState(isAdmin);

  useEffect(() => {
    const sync = () => setAdmin(isAdmin());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return admin;
};
