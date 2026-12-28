# LEVEL UP Landing

Interactive fake-door landing for LEVEL UP: parents build a challenge for their kid, see a live preview, reach a real-price checkout, and join the early access list instead of paying. Measures willingness to pay before the app is rebuilt for the US market.

Design: `docs/superpowers/specs/2026-12-28-landing-fake-door-design.md`. Plan: `docs/superpowers/plans/2026-12-28-landing-fake-door.md`.

Separate from the LEVEL UP app (`sport-challenge`): own repo, own Vercel project, own Supabase project.

## Run locally

Node.js >= 20.9.

```bash
npm install
cp .env.local.example .env.local   # fill in the keys
npm run dev                        # http://localhost:3000
npm test
npm run build
```

Without Supabase or PostHog keys the site still works: drafts stay in the browser and analytics is a no-op.

## Environment variables

See `.env.local.example`. Set the same values in Vercel.

## Database

Run the files in `supabase/migrations/` in order in the Supabase SQL Editor of the landing's project.

## Ad links

```
https://levelup-landing.vercel.app/?price=599&utm_source=facebook&utm_campaign=wave1&utm_content=ad1
```

- `price=599|799` — the price shown at checkout. The first visit pins it for that visitor for a year; later links can't change it.
- `utm_*` — first-touch attribution, stored with drafts and waitlist sign-ups.
