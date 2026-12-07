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
| `/lawyerDetails/:id` | Profile, credentials, fee and the booking form |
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

## Notes

- Bookings are handled in the browser only — the form validates and shows a confirmation
  summary; nothing is sent to a server yet.
- The theme lives in `src/index.css` (`@theme` tokens + `.btn`, `.chip`, `.field`, `.card`
  component classes).
