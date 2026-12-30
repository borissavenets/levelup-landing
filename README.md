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
https://levelup-landing-psi.vercel.app/?v=wish&price=599&utm_source=facebook&utm_campaign=wave1&utm_content=ad1
```

- `v=wish|habits` — the hero message, matching the ad. `wish`: "Turn your child's wishes into achievements." `habits`: "Less reminding. More independence."
- `price=599|799` — the price shown at checkout.
- Both are pinned by the first visit for a year; later links can't change them, so one person never sees two prices or two messages.
- `utm_*` — first-touch attribution, stored with drafts and waitlist sign-ups.

**One test at a time.** With a small budget, split traffic on a single question: first the message (same price for everyone), then the price (with the winning message). A 2×2 split won't have enough sign-ups to tell anything.

## Ad pixels

Set `NEXT_PUBLIC_META_PIXEL_ID` and/or `NEXT_PUBLIC_GADS_ID` (+ the two conversion labels) to switch them on. They receive PageView, `InitiateCheckout` ("Start subscription", with the price) and `Lead` (early access sign-up). Never `Purchase`, never challenge texts or emails.

The code turns off Meta's automatic configuration and Google's enhanced conversions. Also keep them off in the dashboards, or the pixels may read button texts and the email field:

- Meta Events Manager → the pixel → Settings: **Automatic advanced matching: Off**, **Track events automatically without code: Off**.
- Google Ads → Conversions → Settings: **Enhanced conversions: Off**.

PostHog: autocapture and heatmaps stay off (also forced off in code). Session replay is on with every text and input masked (`src/domain/posthog-config.ts`); turn on "Record user sessions" in the PostHog project settings for it to record.
