# GZM Party Rentals — website demo

Bilingual (English / Español), mobile-first redesign of gzmpartyrentals.com for GZM Party Rentals, Reno NV.
Next.js App Router + TypeScript + Tailwind. **Demo mode only:** no data is sent, no dates are reserved and no payments are taken.

The live site, domain, customer records and payment systems are untouched.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000  (redirects to /en or /es)
npm test             # pricing, seating and inventory engine (Vitest)
npm run build && npm start
```

Acceptance walkthrough (needs Python Playwright + Chrome, server on :3000):
`python3 tests/acceptance_walkthrough.py`

## Deploy to Vercel

Import the repo in Vercel (framework: Next.js). No secrets or database needed.
Optional env vars (see `.env.example`):

- `NEXT_PUBLIC_SITE_URL`: canonical origin (default `https://gzmpartyrentals.com`)
- `NEXT_PUBLIC_SITE_MODE`: leave unset (`preview`) so every page is **noindex**. Set `production` only at launch.

## Routes

| Path | What |
|---|---|
| `/en`, `/es` | Home: hero, planner bar, categories, **Shop this setup**, popular, how it works, gallery, FAQ |
| `/[locale]/rentals` | Search (EN + ES terms such as sillas, mesas, brincolines, carpas), category, sort, mobile filter drawer. Filters live in the URL so Back keeps them |
| `/[locale]/rentals/[slug]` | Product page: media, unit size vs space needed, setup questions, related, sticky add |
| `/[locale]/packages` | GZM 20×20 Package + interactive setup |
| `/[locale]/plan` | Build My Party: 9 steps, editable, persisted |
| `/[locale]/my-event` | Itemized estimate, pending fees, copy / print / text / email drafts |
| `/[locale]/contact`, `/faq`, `/rental-policy`, `/gallery` | |
| `/[locale]/demo/owner` (or `/demo/owner`) | Owner demo: requests, statuses, calendar, stock, maintenance, rates, checklist, review list |

Spanish pages use the same path segments under `/es` (for example `/es/rentals`). Localized slugs such as `/es/rentas` can be added with rewrites later.

## Where things live

- `lib/business.ts`: the single business record (phone, SMS, email, socials, Google link)
- `lib/catalog.ts`: typed catalog: slugs, EN/ES names, cents, variants, components, media, active flag, verification notes, sample stock
- `lib/pricing.ts`: line totals, package upgrade, set expansion, seat count, `ceil((guests − seats) / 8)` set suggestion
- `lib/inventory.ts`: availability = stock − overlapping holds/confirmed/out-on-rent − maintenance, with setup/turnaround buffers and expired-hold release
- `lib/store.ts`: My Event (localStorage stores only non-sensitive planning data; contact fields stay in memory)
- `lib/demoStore.ts`: owner demo state (this browser only, fictional samples, Reset button)
- `lib/i18n.ts`: all EN/ES strings
- `lib/content.ts`: FAQ and labeled policy summary

## Docs

- `docs/MEDIA_MAP.md`: every photo and clip and where it is used
- `docs/OWNER_VERIFICATION.md`: what GZM must confirm before launch
- `docs/REDIRECTS.md`: old WordPress URLs → new routes (implemented in `next.config.mjs`)
- `docs/PRODUCTION_PLAN.md`: what real bookings, payments and email need
