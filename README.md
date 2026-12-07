# Law.BD — BD Lawyers Online Platform

A small React app for browsing verified lawyers in Bangladesh and booking a consultation.

## Stack

- React 19 + Vite 7
- Tailwind CSS v4 (`@tailwindcss/vite`, design tokens in `src/index.css`)
- React Router 7 data router (loaders)

## Pages

| Route | Page |
| --- | --- |
| `/` | Hero, featured lawyers (6 + "show all"), how it works, CTA |
| `/lawyers` | Full panel of 12 lawyers |
| `/appointment` | Booking page — pick a lawyer, date and time |
| `/bookings` | Bookings saved in this browser (cancel, open profile) |
| `/lawyerDetails/:id` | Profile, credentials, fee and the booking form |
| `/admin/login` | Admin sign-in (credentials from `.env`) |
| `/admin` | Admin panel — add or remove verified lawyers |
| `*` | Friendly 404 |

## Scripts

```bash
npm run dev      # dev server
npm run build    # production build
npm run preview  # preview the build
npm run lint     # eslint
```

## Data

`public/lawyerData.json` holds the panel. Shape:

```json
{
  "layerId": 1,
  "image": "https://…/lawyer.png",
  "name": "Adv. Tahsinul Islam",
  "specially": "Criminal Law",
  "experience": "10 years",
  "law": "BD-CR-10234",
  "consultationFee": 10000,
  "Details": "Short biography…"
}
```

Images that fail to load fall back to `src/assets/lawyer.png`.

## Bookings

A booking is a two-step flow:

1. **Details** — lawyer, name, phone, **NID** (10/13/17 digits), address, date, time slot.
2. **Payment** — a **25% advance** of the consultation fee, paid through a **demo** gateway
   (bKash, Rocket, debit/credit card or Visa). Nothing is charged and no card data is stored;
   the screen just generates a fake `TXN-XXXXXX` reference.
3. Confirmation shows the reference, advance paid, balance due at the meeting and the method,
   plus a **Download PDF** receipt.

The receipt is built with `jspdf` in `src/lib/receipt.js` (loaded on demand, so it stays out of
the main bundle). It includes the consultation details, NID/address, payment summary,
transaction reference and a "what to bring" checklist. The same receipt can be downloaded
again later from `/bookings`.

`src/lib/bookings.js` is a tiny store on top of `localStorage` (`lawbd:bookings`):

- `createBooking()` returns a record with a reference like `LB-AB12CD`
- `isSlotTaken(lawyerId, date, time)` blocks double-booking the same slot
- `cancelBooking(id)` removes one
- `useBookings()` re-renders any component when bookings change

The shared form lives in `src/components/Booking/BookingForm.jsx` and is used by both
`/appointment` (with a lawyer picker) and the profile page (lawyer fixed).

## Admin panel

Copy `.env.example` to `.env` and set the login:

```
VITE_ADMIN_EMAIL=admin123@gmail.com
VITE_ADMIN_PASSWORD=admin123
```

Then open `/admin/login` (or the **Admin** link in the footer) and sign in. The panel can add
verified lawyers — name, speciality, experience, licence number, fee, photo URL and summary —
and remove the ones it added. New lawyers appear immediately on the home page, on
`/lawyers`, in the booking dropdown and on their own profile page.

Added lawyers live in `localStorage` under `lawbd:lawyers` and are merged with the JSON seed
list by `useLawyerPanel()` in `src/lib/lawyers.js`.

> `VITE_*` values are compiled into the client bundle, so this login is a demo gate, not real
> security. Move it to a server-side session before it protects anything valuable.

## Notes

- Everything is client-side: bookings are stored in the visitor's browser only, so there is
  no shared availability between devices and nothing is sent to a server yet.
- The theme lives in `src/index.css` (`@theme` tokens + `.btn`, `.chip`, `.field`, `.card`
  component classes).
