import { useEffect, useState } from 'react';

const STORAGE_KEY = 'lawbd:bookings';
const EVENT = 'lawbd:bookings-changed';

/** Read every booking saved in this browser (newest first). */
export const readBookings = () => {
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
    // storage can be blocked (private mode) — the app still works for this session
  }
  window.dispatchEvent(new Event(EVENT));
};

const makeReference = () => {
  const random = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `LB-${Date.now().toString(36).slice(-4).toUpperCase()}${random}`;
};

/** Save a booking and return the stored record. */
export const createBooking = (booking) => {
  const record = {
    id: makeReference(),
    createdAt: new Date().toISOString(),
    ...booking,
  };
  persist([record, ...readBookings()]);
  return record;
};

/** Remove one booking by id. */
export const cancelBooking = (id) => {
  persist(readBookings().filter((item) => item.id !== id));
};

/** True when that lawyer already has a booking at that date + time. */
export const isSlotTaken = (lawyerId, date, time, ignoreId) =>
  readBookings().some(
    (item) =>
      item.lawyerId === lawyerId && item.date === date && item.time === time && item.id !== ignoreId,
  );

/** Live list of bookings for any component that needs it. */
export const useBookings = () => {
  const [bookings, setBookings] = useState(readBookings);

  useEffect(() => {
    const sync = () => setBookings(readBookings());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return bookings;
};
