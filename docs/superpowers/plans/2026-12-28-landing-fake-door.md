# LEVEL UP Landing (fake door) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Англомовний інтерактивний лендінг: конструктор челенджу з живим превʼю → checkout із закріпленою ціною → «You have not been charged» + email у лист очікування, з воронкою в PostHog.

**Architecture:** Окремий Next.js 15 проєкт у `C:\Users\To\Documents\Projects\levelup-landing`. Уся логіка (схема челенджу, шаблони, розрахунки превʼю, ціна, редʼюсер конструктора, санітизація аналітики) — чисті функції в `src/domain/`, покриті vitest. Стан конструктора живе в браузері (`localStorage`) і дублюється на сервер через route handlers, які пишуть в окремий Supabase з service role. `middleware.ts` видає анонімний `session_id`, фіксує ціну й UTM у cookies.

**Tech Stack:** Next.js 15.5.31 (App Router), React 19.1.0, TypeScript 5 (strict), Tailwind 4, zod ^4.6.7, motion ^15, @supabase/supabase-js ^2.121.0, posthog-js, vitest ^3.2.7.

**Spec:** `docs/superpowers/specs/2026-12-28-landing-fake-door-design.md` (+ англійські тексти в `docs/LEVEL-UP-ТЗ-2.0.md`). Візуальний стиль — з `C:\Users\To\Documents\Projects\sport-challenge` (тільки читати, нічого там не змінювати).

## Global Constraints

- Репозиторій `sport-challenge` і його Supabase не змінюються й не використовуються. Жодних його ключів у цьому проєкті.
- Мова UI — English. Усі тексти UI — у `src/messages/en.ts`, компоненти тексти не хардкодять (окрім даних шаблонів у `src/domain/templates.ts`).
- Заголовки з ТЗ дослівно: «Turn your child's wishes into achievements.», «Make goals exciting with personalized challenges, progress tracking, game rewards and a little more independence every day.», «Create Your First Challenge», «See How It Works»; How It Works: «Set a Goal.», «Create a Challenge.», «Complete Tasks.», «Earn XP & Level Up.», «Achieve the Goal.»; Benefits: «Less reminding. More independence.», «Make progress visible.», «Turn motivation into action.», «Celebrate real achievements.», «Build better habits together.»
- Ціни: `monthly_599` = 599 центів, `monthly_799` = 799 центів, USD, щомісяця. Формат `$5.99 / month` через `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`.
- Ніколи не запитувати дані картки. Після «Start subscription» першим рядком — «You have not been charged.»
- Ім'я дитини не залишає браузер (ні API, ні аналітика). Назви челенджу, ціль, тексти завдань, назва нагороди, email — ніколи в PostHog.
- `SUPABASE_SERVICE_ROLE_KEY` лише на сервері (`import 'server-only'`).
- Mobile-first: без горизонтальної прокрутки на 360 px.
- Без env-змінних Supabase/PostHog застосунок працює: API повертає 503, клієнт продовжує з `localStorage`, `track` — no-op.
- Vercel region `iad1`. Адреса `https://levelup-landing-psi.vercel.app`.
- Коміти закінчуються рядком `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Невалідний `?price=` (напр. `?price=1`, `?price=abc`)** — ігнорується, ставиться ціна за замовчуванням, нічого не падає (тест у Task 3).
2. **Пошкоджений або застарілий `localStorage` (не JSON, інша `version`, невалідний челендж) чи заборонений `localStorage`** — конструктор стартує з кроку 1 (або з серверної чернетки), без білого екрана (тест у Task 6).
3. **Повторна відправка того самого email (інший регістр / пробіли, інша вкладка з іншою ціною)** — один рядок у `waitlist`, ціна першої відправки не змінюється (тест у Task 4 + SQL-функція).
4. **Прямий перехід на `/checkout` без чернетки або з невалідною** — редірект на `/build` (Task 9).
5. **Батько видаляє всі завдання / стирає назву / ставить дату старту в минулому** — «Continue» неактивна з поясненням, превʼю не ламається на порожньому списку (тест у Task 2 і Task 6).

---

## File Structure

```
levelup-landing/
├── package.json, tsconfig.json, next.config.ts, postcss.config.mjs, eslint.config.mjs,
│   vitest.config.ts, vercel.json, .gitignore, .env.local.example, README.md
├── supabase/migrations/0001_landing.sql
├── public/icons/…                       (копія з sport-challenge)
├── src/
│   ├── middleware.ts                    cookies: lu_sid, lu_price, lu_utm
│   ├── messages/en.ts                   усі тексти UI
│   ├── domain/
│   │   ├── challenge.ts                 zod-схема, типи, isReadyForCheckout
│   │   ├── templates.ts                 6 шаблонів, бажання, сфери, buildWishChallenge
│   │   ├── preview.ts                   tasksForDay, challengeTotals, levelFor, nextMonday
│   │   ├── pricing.ts                   PRICES, resolvePriceId, formatPrice
│   │   ├── builder.ts                   BuilderState, builderReducer, load/serialize
│   │   └── analytics.ts                 EventName, sanitizeProps
│   ├── server/
│   │   ├── supabase.ts                  admin-клієнт або null
│   │   ├── requests.ts                  parseDraftBody, parseStatusBody, parseWaitlistBody
│   │   └── session.ts                   readSession(req) → sid, priceId, utm, country
│   ├── lib/
│   │   ├── track.ts                     клієнтський track() поверх posthog-js
│   │   └── draft-sync.ts                клієнтська синхронізація з /api/draft
│   ├── components/
│   │   ├── ui/                          Card, Chip, NeonButton, ProgressBar (копії)
│   │   ├── AnalyticsProvider.tsx
│   │   ├── preview/ChildPreview.tsx, ParentPreview.tsx, PreviewPanel.tsx
│   │   ├── landing/Hero.tsx, HowItWorks.tsx, Benefits.tsx, FinalCta.tsx, Footer.tsx
│   │   ├── builder/Builder.tsx, StepScenario.tsx, StepPick.tsx, StepCustomize.tsx,
│   │   │            StepReview.tsx, TaskEditor.tsx, Stepper.tsx
│   │   └── checkout/CheckoutView.tsx, WaitlistForm.tsx
│   └── app/
│       ├── layout.tsx, globals.css, page.tsx
│       ├── build/page.tsx, checkout/page.tsx, terms/page.tsx, privacy/page.tsx
│       └── api/draft/route.ts, api/draft/status/route.ts, api/waitlist/route.ts
└── tests/domain/*.test.ts, tests/server/*.test.ts
```

---

### Task 1: Каркас проєкту

**Files:**
- Create: усі кореневі конфіги зі списку вище, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (тимчасова заглушка), `src/messages/en.ts`, `src/components/ui/{Card,Chip,NeonButton,ProgressBar}.tsx`, `public/icons/*`
- Test: `tests/smoke.test.ts`

**Interfaces:**
- Produces: alias `@/*` → `src/*`; `en` з `src/messages/en.ts` (`export const en = { … } as const`); UI-компоненти з тими ж props, що в `sport-challenge/src/components/ui/`; Tailwind-токени `accent`, `accent-2`, `app`, `card`, `card-solid`, `track`, `edge`, `ink`, `success`, `warning`, `danger`, `font-display`, `font-body`.

- [ ] **Step 1:** Скопіювати з `sport-challenge`: `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `next.config.ts` (без блоку `webpack`), `.gitignore`, `public/icons/*`, `src/components/ui/{Card,Chip,NeonButton,ProgressBar}.tsx`. `package.json` — name `levelup-landing`, ті самі скрипти й версії `next`, `react`, `react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`, `eslint*`, `vitest`, `@vitejs/plugin-react`, `zod`, `motion`, `@supabase/supabase-js`, `server-only`, плюс `posthog-js`. `vercel.json`: `{ "regions": ["iad1"] }`.
- [ ] **Step 2:** `globals.css` — блоки `@theme inline` і `@theme` та `body` з `sport-challenge/src/app/globals.css` (без `[data-palette]`-палітр і без iPhone-смуги). `layout.tsx` — шрифти Orbitron/Exo 2/Inter (лише `latin`), `<html lang="en">`, metadata: title `LEVEL UP — From wish to achievement`, description = підзаголовок hero.
- [ ] **Step 3:** `.env.local.example` зі змінними: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com`, `DEFAULT_PRICE_ID=monthly_599`, `CONTACT_EMAIL=`. README: як запустити, env, як застосувати міграцію, як формувати рекламні посилання (`?price=599|799&utm_…`).
- [ ] **Step 4:** `tests/smoke.test.ts`: `expect(en.hero.title).toBe("Turn your child's wishes into achievements.")`.
- [ ] **Step 5:** `npm install`, потім `npm test` → PASS, `npm run build` → успішно, `npm run lint` → без помилок.
- [ ] **Step 6:** Commit `chore: scaffold landing project`.

### Task 2: Схема челенджу, шаблони, розрахунки превʼю

**Files:**
- Create: `src/domain/challenge.ts`, `src/domain/templates.ts`, `src/domain/preview.ts`
- Test: `tests/domain/challenge.test.ts`, `tests/domain/templates.test.ts`, `tests/domain/preview.test.ts`

**Interfaces:**
- Produces:
  - `ChallengeSchema` (zod) і `type Challenge`, `type Task`, `type Frequency`, `type Category = 'health'|'learning'|'independence'|'creativity'|'personal'`, `type RewardKind = 'item'|'experience'|'privilege'` — поля й межі точно як у розділі «Модель челенджу» специфікації (`version: 1`, title 1–60, goal 0–200, durationWeeks 1–8, tasks 1–10, task title 1–50, completionPercent 50–100, parentNotes 0–300, xp/coins цілі ≥0 ≤100, `days` — непорожній масив 1–7 без повторів, `perWeek.times` 1–7).
  - `isReadyForCheckout(c: unknown, today: string): { ok: true } | { ok: false; reason: 'invalid' | 'start_in_past' }`
  - `TEMPLATE_IDS = ['daily-reading','active-kid','independence','learning','creative'] as const`, `getTemplate(id: TemplateId, startDate: string): Challenge`, `blankChallenge(startDate: string): Challenge` (category `personal`, одне порожнє-за-назвою завдання не допускається — одне завдання `"My first task"`).
  - `WISH_TYPES = ['bicycle','lego','video-game','family-trip','experience','other'] as const` з емодзі/назвою/`RewardKind` (`family-trip`, `experience` → `experience`, решта → `item`).
  - `FOCUS_AREAS = ['reading','activity','chores','school','creativity'] as const` → шаблони `daily-reading`, `active-kid`, `independence`, `learning`, `creative`.
  - `buildWishChallenge(wish: WishType, customTitle: string | null, focus: FocusArea, startDate: string): Challenge` — `scenario: 'wish'`, `templateId: 'save-for-wish'`, `category: 'personal'`, завдання з шаблону сфери, `reward` = бажання (для `other` — `customTitle`), title `Earn a {reward title}` (≤60 символів, обрізати).
  - `tasksForDay(c: Challenge, weekday: 1..7): Task[]` — `daily` завжди, `days` якщо містить weekday, `perWeek` завжди.
  - `challengeTotals(c: Challenge): { slotsPerWeek: number; taskSlots: number; maxXp: number; maxCoins: number; unlockSlots: number }` — слоти за тиждень: daily 7, days — довжина, perWeek — times; `taskSlots = slotsPerWeek × durationWeeks`; `unlockSlots = ceil(taskSlots × completionPercent / 100)`.
  - `LEVEL_NAMES = ['Rookie','Fighter','Pro','Master','Legend','Champion']`, `levelFor(xp: number, maxXp: number): { index: number; name: string; pct: number; nextName: string | null }` — пороги як частки maxXp `[0, .15, .35, .6, .85, 1]`, `pct` — прогрес до наступного рівня 0–100; `maxXp = 0` → Rookie, pct 0.
  - `nextMonday(today: string): string` (ISO-дати `YYYY-MM-DD`, UTC-арифметика як у `sport-challenge/src/domain/time.ts`; якщо сьогодні понеділок — через 7 днів), `isoWeekday(date: string): 1..7`.

- [ ] **Step 1: Тести** (основні асерти):
  - `getTemplate(id, '2027-01-04')` для кожного `TEMPLATE_IDS` проходить `ChallengeSchema.parse`, має 3–5 завдань, `scenario: 'goal'`, `templateId === id`.
  - `buildWishChallenge('bicycle', null, 'reading', '2027-01-04')` → `reward.kind === 'item'`, `title === 'Earn a New bicycle'` (назва бажання з `WISH_TYPES`), завдання = завдання `daily-reading`; `'other'` з `customTitle: 'Trip to the zoo'` → `reward.title === 'Trip to the zoo'`; кастомна назва 80 символів → `title.length <= 60`.
  - Схема відкидає: `tasks: []`, `title: ''`, `durationWeeks: 9`, `days: []`, `completionPercent: 40`.
  - `isReadyForCheckout(validChallengeStarting('2027-01-03'), '2027-01-04')` → `{ ok: false, reason: 'start_in_past' }`; той самий з `today = '2027-01-03'` → `{ ok: true }`; `{}` → `reason: 'invalid'`.
  - Челендж із завданнями `daily(xp10)`, `days [1,3,5] (xp10)`, `perWeek 2 (xp20)`, 4 тижні, 80% → `slotsPerWeek 12`, `taskSlots 48`, `maxXp 4·(70+30+40)=560`, `unlockSlots 39`.
  - `tasksForDay(той самий, 2)` → завдання `daily` і `perWeek`, без `days`.
  - `levelFor(0, 560)` → `Rookie`, `nextName 'Fighter'`; `levelFor(560, 560)` → `Champion`, `nextName null`, `pct 100`; `levelFor(0, 0)` → `Rookie`.
  - `nextMonday('2026-12-28')` (понеділок) → `'2027-01-04'`; `nextMonday('2026-12-31')` → `'2027-01-04'`.
- [ ] **Step 2:** `npm test` → FAIL (модулі відсутні).
- [ ] **Step 3:** Реалізувати три модулі. Тексти шаблонів (назви, цілі, завдання, емодзі, нагороди за замовчуванням) — англійською, на розсуд розробника, у дусі ТЗ §5.4; `active-kid` — спрощена версія вправ із `sport-challenge/src/domain/defaults.ts` (без підходів, напр. «20 push-ups», «Jump rope 2 min»). Значення за замовчуванням: `durationWeeks 4`, `completionPercent 80`, `xp 10`, `coins 5`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: challenge schema, templates and preview math`.

### Task 3: Ціна, сесія, UTM

**Files:**
- Create: `src/domain/pricing.ts`, `src/middleware.ts`, `src/server/session.ts`
- Test: `tests/domain/pricing.test.ts`

**Interfaces:**
- Produces:
  - `PRICES: readonly { id: PriceId; amount: number; currency: 'USD'; interval: 'month' }[]`, `type PriceId = 'monthly_599' | 'monthly_799'`, `isPriceId(v: unknown): v is PriceId`.
  - `resolvePriceId(existingCookie: string | undefined, param: string | null, fallback: string | undefined): PriceId` — валідний cookie завжди виграє; інакше `param` `'599'|'799'` або повний id; інакше `fallback`, якщо валідний; інакше `'monthly_599'`.
  - `formatPrice(amount: number, currency = 'USD', locale = 'en-US'): string` → `'$5.99'`.
  - `pickUtm(params: URLSearchParams): Record<string, string> | null` — лише `utm_source|utm_medium|utm_campaign|utm_content|utm_term`, кожне ≤100 символів; null, якщо жодного.
  - Cookies (усі `path=/`, `sameSite=lax`, `maxAge` 1 рік, `secure` у production, **не** httpOnly, бо клієнт читає `lu_sid`/`lu_price` для аналітики): `lu_sid` (UUID v4), `lu_price` (PriceId), `lu_utm` (JSON, лише перший дотик — не перезаписується).
  - `readSession(req: Request): { sid: string | null; priceId: PriceId; utm: Record<string,string> | null; country: string | null }` (server-only; `country` з `x-vercel-ip-country`).

- [ ] **Step 1: Тести:** `resolvePriceId(undefined, '799', 'monthly_599') === 'monthly_799'`; `resolvePriceId('monthly_599', '799', …) === 'monthly_599'` (ціна не перебивається); `resolvePriceId(undefined, '1', 'monthly_799') === 'monthly_799'`; `resolvePriceId(undefined, 'abc', 'garbage') === 'monthly_599'`; `resolvePriceId('hacked', null, undefined) === 'monthly_599'`; `formatPrice(599) === '$5.99'`, `formatPrice(799) === '$7.99'`; `pickUtm(new URLSearchParams('utm_source=fb&x=1'))` → `{ utm_source: 'fb' }`; без utm → `null`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Реалізувати. Middleware виконується для сторінок (matcher виключає `_next`, `icons`, файли зі статичними розширеннями) і ставить відсутні cookies **і на request** (`request.cookies.set`, потім `NextResponse.next({ request })`), щоб серверні компоненти бачили їх уже в першому запиті — той самий прийом, що в `sport-challenge/src/middleware.ts`. `DEFAULT_PRICE_ID` читається з `process.env`.
- [ ] **Step 4:** `npm test` → PASS; `npm run dev`, відкрити `/?price=799`, потім `/?price=599` — у DevTools `lu_price=monthly_799` залишився.
- [ ] **Step 5:** Commit `feat: sticky price, anonymous session and first-touch UTM cookies`.

### Task 4: База й API чернеток і листа очікування

**Files:**
- Create: `supabase/migrations/0001_landing.sql`, `src/server/supabase.ts`, `src/server/requests.ts`, `src/app/api/draft/route.ts`, `src/app/api/draft/status/route.ts`, `src/app/api/waitlist/route.ts`
- Test: `tests/server/requests.test.ts`

**Interfaces:**
- Consumes: `ChallengeSchema` (Task 2), `readSession`, `PriceId` (Task 3).
- Produces:
  - Таблиці з розділу «Дані» специфікації; `challenge_drafts.session_id` **unique**; статуси `draft → checkout_viewed → checkout_started → waitlisted` (лише вперед). `waitlist.email` зберігається в нижньому регістрі без пробілів, `unique (email)`. RLS увімкнено на обох, політик немає, `revoke all … from anon, authenticated`.
  - SQL-функція `join_waitlist(p_email text, p_draft_id uuid, p_session_id uuid, p_price_id text, p_utm jsonb, p_country text) returns void` — `insert … on conflict (email) do update set draft_id = excluded.draft_id, session_id = excluded.session_id` (ціна, `created_at`, `consent_at` не змінюються). `security invoker`, execute лише для `service_role`.
  - SQL-функція `advance_draft_status(p_session_id uuid, p_status text) returns void` — оновлює, лише якщо новий статус далі за поточний.
  - `getAdmin(): SupabaseClient | null` — null без env.
  - `parseDraftBody(body: unknown): { ok: true; challenge: Challenge } | { ok: false }`; `parseStatusBody(body: unknown): { ok: true; status: 'checkout_viewed'|'checkout_started' } | { ok: false }`; `parseWaitlistBody(body: unknown): { ok: true; email: string } | { ok: false; reason: 'invalid' | 'bot' }` — email trim + lowercase, ≤254, zod `email()`; непорожнє поле `website` (honeypot) → `bot`; обов'язкове `consent: true`.
  - HTTP:
    - `GET /api/draft` → `200 { challenge }` | `404` | `503`.
    - `PUT /api/draft` body `{ challenge }` → upsert за `session_id` (`price_id`, `utm`, `country`, `scenario`, `template_id`, `updated_at`) → `204` | `400` | `503`. Тіло >20 KB → `413`.
    - `POST /api/draft/status` body `{ status }` → `204`.
    - `POST /api/waitlist` body `{ email, consent, website }` → викликає `advance_draft_status(…, 'waitlisted')` і `join_waitlist` з ціною з cookie → `204`; `bot` → теж `204` без запису; `400` для невалідного.
    - Без `lu_sid` → `400`; без Supabase env → `503`.

- [ ] **Step 1: Тести:** `parseWaitlistBody({ email: '  Mom@Example.COM ', consent: true, website: '' })` → `{ ok: true, email: 'mom@example.com' }`; без `consent` → `invalid`; `website: 'x'` → `bot`; `email: 'nope'` → `invalid`; `parseDraftBody({ challenge: getTemplate('learning', '2027-01-04') })` → ok; `parseDraftBody({ challenge: { …, childName: 'Max' } })` → результат **не містить** `childName` (zod strip); `parseStatusBody({ status: 'waitlisted' })` → `{ ok: false }` (клієнт не може сам поставити waitlisted).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Реалізувати міграцію, клієнт, парсери, маршрути (`export const runtime = 'nodejs'`).
- [ ] **Step 4:** `npm test` → PASS. Якщо `.env.local` уже містить ключі нового Supabase — застосувати міграцію в SQL Editor проєкту і перевірити `curl -X PUT` / `POST /api/waitlist` двічі з різним регістром email → один рядок, ціна першого запиту. Без ключів — перевірити, що маршрути повертають 503.
- [ ] **Step 5:** Commit `feat: drafts and waitlist storage with idempotent sign-up`.

### Task 5: Аналітика

**Files:**
- Create: `src/domain/analytics.ts`, `src/lib/track.ts`, `src/components/AnalyticsProvider.tsx`
- Modify: `src/app/layout.tsx`
- Test: `tests/domain/analytics.test.ts`

**Interfaces:**
- Produces:
  - `type EventName = 'landing_view'|'demo_started'|'scenario_selected'|'template_selected'|'reward_selected'|'task_added'|'challenge_created'|'child_preview_viewed'|'checkout_viewed'|'checkout_started'|'waitlist_joined'`.
  - `ALLOWED_PROPS = ['scenario_type','template_id','category','duration_weeks','task_count','wish_type','price_id','currency','language'] as const`; `sanitizeProps(p: Record<string, unknown>): Record<string, string | number | boolean>` — лишає тільки дозволені ключі з примітивними значеннями, рядки обрізає до 40 символів.
  - `track(event: EventName, props?: Record<string, unknown>): void` — no-op без `NEXT_PUBLIC_POSTHOG_KEY` або до ініціалізації; завжди проганяє `sanitizeProps`.
  - `<AnalyticsProvider sid priceId>` (client) — `posthog.init(key, { api_host, autocapture: false, capture_pageview: false, capture_pageleave: false, disable_session_recording: true, persistence: 'localStorage+cookie', bootstrap: { distinctID: sid } })`, потім `posthog.register({ anonymous_session_id: sid, price_id, currency: 'USD', language: 'en' })`. `layout.tsx` читає `lu_sid`/`lu_price` через `cookies()` і передає props.

- [ ] **Step 1: Тести:** `sanitizeProps({ template_id: 'learning', title: 'Read daily', childName: 'Max', task_count: 3, reward: { title: 'Bike' } })` → `{ template_id: 'learning', task_count: 3 }`; рядок 100 символів у `wish_type` → довжина 40.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Реалізувати.
- [ ] **Step 4:** `npm test` → PASS; `npm run build` → успішно.
- [ ] **Step 5:** Commit `feat: privacy-safe PostHog tracking`.

### Task 6: Стан конструктора

**Files:**
- Create: `src/domain/builder.ts`, `src/lib/draft-sync.ts`
- Test: `tests/domain/builder.test.ts`

**Interfaces:**
- Consumes: Task 2 (`Challenge`, `getTemplate`, `blankChallenge`, `buildWishChallenge`, `WishType`, `FocusArea`, `TemplateId`, `nextMonday`).
- Produces:
  - `type Step = 1 | 2 | 3 | 4`; `interface BuilderState { version: 1; step: Step; scenario: 'goal' | 'wish' | null; wish: { type: WishType; customTitle: string | null } | null; challenge: Challenge | null; childName: string }`.
  - `initialState(): BuilderState` (step 1, усе null, `childName ''`).
  - `type BuilderAction = { type: 'scenario'; scenario: 'goal'|'wish' } | { type: 'template'; id: TemplateId | 'blank'; today: string } | { type: 'wish'; wish: WishType; customTitle: string | null; focus: FocusArea; today: string } | { type: 'patch'; patch: Partial<Omit<Challenge,'tasks'|'version'>> } | { type: 'addTask'; id: string } | { type: 'updateTask'; id: string; patch: Partial<Omit<Task,'id'>> } | { type: 'removeTask'; id: string } | { type: 'childName'; value: string } | { type: 'goto'; step: Step } | { type: 'restore'; challenge: Challenge }`.
  - `builderReducer(s: BuilderState, a: BuilderAction): BuilderState` — правила: `scenario` → step 2 і скидає `challenge`, якщо сценарій змінився; `template`/`wish` → `challenge` з `startDate = nextMonday(today)`, step 3; `addTask` додає `{ title: 'New task', emoji: '⭐', frequency: { type: 'daily' }, xp: 10, coins: 5 }`, не більше 10; `removeTask` дозволяє дійти до 0 (тоді `isReadyForCheckout` блокує «Continue»); `goto` на 3–4 без `challenge` ігнорується; `restore` → step 3; `childName` обрізається до 20 символів.
  - `STORAGE_KEY = 'lu_builder_v1'`; `loadState(raw: string | null): BuilderState | null` — null для null/не-JSON/`version !== 1`/невалідного `challenge` (валідний з `challenge: null` — ок); `serializeState(s: BuilderState): string`.
  - `draft-sync.ts` (client): `fetchServerDraft(): Promise<Challenge | null>` (будь-яка помилка → null), `saveServerDraft(c: Challenge): void` (дебаунс 2000 мс, `PUT /api/draft`, помилки ігноруються, `childName` ніколи не надсилається — функція приймає лише `Challenge`), `flushServerDraft(): Promise<void>` (негайно, викликається при зміні кроку й перед переходом на checkout), `postStatus(status)`, safe-обгортки `readLocal()` / `writeLocal()` у try/catch.

- [ ] **Step 1: Тести:** сценарій `goal` → `template 'learning'` → step 3, `challenge.templateId === 'learning'`, `startDate === nextMonday(today)`; `wish 'lego'` + `focus 'chores'` → `challenge.reward.title` з `WISH_TYPES`, step 3; 11-й `addTask` ігнорується; три `removeTask` поспіль з шаблону з 3 завданнями → `tasks.length === 0`, reducer не кидає; зміна сценарію `goal → wish` скидає `challenge`; `goto 4` з `challenge: null` → step не змінюється; `loadState('{oops')`, `loadState(JSON.stringify({ version: 2 }))`, `loadState(JSON.stringify({ …valid, challenge: { title: '' } }))` → `null`; round-trip `loadState(serializeState(s))` дорівнює `s`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Реалізувати.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: builder state, local persistence and server draft sync`.

### Task 7: Превʼю (Parent / Child)

**Files:**
- Create: `src/components/preview/ChildPreview.tsx`, `src/components/preview/ParentPreview.tsx`, `src/components/preview/PreviewPanel.tsx`
- Modify: `src/messages/en.ts`

**Interfaces:**
- Consumes: `Challenge`, `tasksForDay`, `challengeTotals`, `levelFor`, `isoWeekday`, `LEVEL_NAMES` (Task 2); `track` (Task 5); UI (Task 1).
- Produces:
  - `<ChildPreview challenge={Challenge} childName={string} interactive={boolean} />` — рамка телефона; шапка `LEVEL UP` як у `sport-challenge/src/components/player/PlayerHeader.tsx`; аватар (емодзі в кільці, стиль `sport-challenge/src/components/Avatar.tsx`, рівень 0); ім'я або «Your kid»; рівень, XP-бар, монети; «Day 1 of {durationWeeks·7}»; список `tasksForDay(challenge, isoWeekday(startDate))` (для `perWeek` — підпис «0/{times} this week»); картка нагороди «0 / {unlockSlots} tasks — {completionPercent}% unlocks {reward}». Якщо `interactive`: тап по завданню — галочка, анімація `+{xp} XP` (motion), XP-бар і монети ростуть; стан локальний (`useState`), скидається при зміні `challenge` (key = JSON челенджу). Бейдж «Preview» під рамкою. Порожній список завдань → текст «Add a task to see it here».
  - `<ParentPreview challenge={Challenge} />` — назва, ціль, категорія, тривалість і дати (start – end = start + weeks·7 − 1), таблиця завдань (емодзі, назва, частота словами: «Every day» / «Mon, Wed, Fri» / «3× a week», XP, coins), нагорода, умова, «Max XP {maxXp}», нотатки.
  - `<PreviewPanel challenge childName />` — перемикач Parent / Child (за замовчуванням Child); перше показування Child View з челенджем користувача → `track('child_preview_viewed', { template_id, scenario_type })` один раз за сесію сторінки.

- [ ] **Step 1:** Реалізувати компоненти. Тексти — в `en.preview`.
- [ ] **Step 2:** Тимчасово відрендерити `PreviewPanel` з `getTemplate('daily-reading', …)` на `src/app/page.tsx`; `npm run dev`; перевірити на 360 px і 1280 px: усе вміщається, тап дає `+10 XP`, перемикач працює, шаблон без завдань (через DevTools state) не ламає верстку.
- [ ] **Step 3:** `npm run lint` і `npm run build` → успішно.
- [ ] **Step 4:** Commit `feat: live parent and child preview`.

### Task 8: Конструктор `/build`

**Files:**
- Create: `src/app/build/page.tsx`, `src/components/builder/{Builder,Stepper,StepScenario,StepPick,StepCustomize,TaskEditor,StepReview}.tsx`
- Modify: `src/messages/en.ts`

**Interfaces:**
- Consumes: Task 2, 5, 6, 7.
- Produces: маршрут `/build`; кнопка «Continue to checkout» викликає `flushServerDraft()` і переходить на `/checkout`.

- [ ] **Step 1:** `Builder` (client): `useReducer(builderReducer)`; при монтуванні `loadState(readLocal())` → якщо null, `fetchServerDraft()` → `restore`; інакше `initialState()`. Кожна зміна → `writeLocal(serializeState(s))` і, якщо `challenge`, `saveServerDraft(challenge)`; зміна кроку → `flushServerDraft()`. `today` — локальна дата браузера `YYYY-MM-DD`. `track('demo_started')` при монтуванні.
- [ ] **Step 2:** Кроки за специфікацією. Події: `scenario_selected { scenario_type }`, `template_selected { template_id, category }`, `reward_selected { wish_type }` (тип, не текст), `task_added { task_count }`, `challenge_created { scenario_type, template_id, category, duration_weeks, task_count }` при вході на крок 4. `StepCustomize`: поля з межами схеми (`maxLength`), дата `min = today`, частота — сегмент «Every day / Some days / Times a week», тривалість 1–8 тижнів, completion 50–100 % кроком 10, «Advanced» згорнуте (xp, coins, parentNotes), «Child's first name (optional, stays on this device)». «Next»/«Continue» неактивні, доки `isReadyForCheckout` не `ok`, з поясненням причини (`en.builder.errors.invalid` / `start_in_past`).
- [ ] **Step 3:** Розкладка: ≥1024 px — дві колонки, `PreviewPanel` праворуч `sticky top-4`; <1024 px — перемикач «Edit / Preview» над кроком. Кроки 1–2 показують превʼю прикладу (`getTemplate('daily-reading', …)`), з кроку 3 — челендж користувача. `Stepper` дозволяє клік на вже пройдені кроки.
- [ ] **Step 4:** `npm run dev`; пройти обидва сценарії до кроку 4; перезавантажити на кроці 3 — стан на місці; очистити localStorage (сервер без env) → крок 1 без помилок; у PostHog debug (`posthog.debug()`) події без текстів.
- [ ] **Step 5:** `npm test`, `npm run lint`, `npm run build` → успішно. Commit `feat: challenge builder with goal-first and wish-first flows`.

### Task 9: Checkout і лист очікування

**Files:**
- Create: `src/app/checkout/page.tsx`, `src/components/checkout/CheckoutView.tsx`, `src/components/checkout/WaitlistForm.tsx`
- Modify: `src/messages/en.ts`

**Interfaces:**
- Consumes: `readLocal`, `loadState`, `isReadyForCheckout`, `postStatus` (Task 6), `PRICES`, `formatPrice` (Task 3), `ParentPreview` (Task 7), `track` (Task 5), `/api/waitlist` (Task 4).

- [ ] **Step 1:** `page.tsx` (server) читає `lu_price` і передає `priceId` у `CheckoutView` (client). `CheckoutView` при монтуванні: стан із `localStorage`; якщо немає або `isReadyForCheckout` не `ok` → `router.replace('/build')`. Інакше `track('checkout_viewed')`, `postStatus('checkout_viewed')`.
- [ ] **Step 2:** Екран: «LEVEL UP Family — Monthly», `{formatPrice(amount)} / month`, «Billed monthly in USD», «Cancel anytime», підсумок челенджу (згорнутий `ParentPreview`), посилання на `/terms` і `/privacy`, кнопка «Start subscription». Жодних полів картки.
- [ ] **Step 3:** Клік → `track('checkout_started')`, `postStatus('checkout_started')`, стан `waitlist`: «You have not been charged.» + текст зі специфікації (дослівно, з «at the price you saw today») + `WaitlistForm`: email, чекбокс згоди (обов'язковий, з посиланням на Privacy), приховане поле `website` (`tabIndex=-1`, `autoComplete="off"`, візуально сховане). Відправка → `POST /api/waitlist`; `204` → «You're on the list!» + `track('waitlist_joined')` + кнопка «Back to my challenge» (`/build`); `503`/мережева помилка → повідомлення «Something went wrong — please try again» і кнопка повтору; `400` → підсвітити email.
- [ ] **Step 4:** `npm run dev`: прямий `/checkout` у чистому браузері → редірект на `/build`; з `?price=799` на першому візиті → `$7.99 / month`; повний шлях до «You're on the list!».
- [ ] **Step 5:** `npm run lint`, `npm run build` → успішно. Commit `feat: checkout with fake-door waitlist`.

### Task 10: Лендінг, Terms, Privacy

**Files:**
- Modify: `src/app/page.tsx`, `src/messages/en.ts`
- Create: `src/components/landing/{Hero,HowItWorks,Benefits,FinalCta,Footer}.tsx`, `src/app/terms/page.tsx`, `src/app/privacy/page.tsx`

**Interfaces:**
- Consumes: `ChildPreview` (Task 7), `getTemplate` (Task 2), `track` (Task 5), UI (Task 1).

- [ ] **Step 1:** Секції за специфікацією з дослівними текстами з Global Constraints. Hero — `ChildPreview` прикладу (`active-kid` або `daily-reading`), `interactive`. «See How It Works» → плавна прокрутка до `#how-it-works`. Ціни на лендінгу немає. `track('landing_view')` при монтуванні.
- [ ] **Step 2:** `Footer`: Terms, Privacy, email із `process.env.CONTACT_EMAIL` (читається в server component), не показується, якщо порожній.
- [ ] **Step 3:** `/terms` і `/privacy` — короткі сторінки простою англійською за пунктами специфікації (сервіс ще не працює, гроші не збираються, email лише для листа про запуск і видаляється на запит, ціна з листа очікування зберігається для цієї людини, ім'я дитини не надсилається, PostHog без запису сесій, дата «Last updated: December 28, 2026»).
- [ ] **Step 4:** Прибрати тимчасове превʼю з Task 7. `npm run dev`, перевірити 360 px / 768 px / 1280 px: без горизонтальної прокрутки, CTA веде на `/build`.
- [ ] **Step 5:** `npm test`, `npm run lint`, `npm run build` → успішно. Commit `feat: landing page, terms and privacy`.

### Task 11: Варіанти меседжу, рекламні пікселі, превʼю посилання

**Files:**
- Create: `src/domain/variants.ts`, `src/lib/ad-pixels.ts`, `src/components/AdPixels.tsx`, `src/app/opengraph-image.png` (1200×630, неоновий стиль, заголовок hero)
- Modify: `src/middleware.ts`, `src/server/session.ts`, `src/components/AnalyticsProvider.tsx`, `src/lib/track.ts`, `src/components/landing/Hero.tsx`, `src/app/layout.tsx`, `src/messages/en.ts`, `supabase/migrations/0002_variant.sql`, `src/app/api/draft/route.ts`, `src/app/api/waitlist/route.ts`, `.env.local.example`, `README.md`
- Test: `tests/domain/variants.test.ts`

**Interfaces:**
- Consumes: cookies і `readSession` (Task 3), `track` (Task 5), маршрути API (Task 4).
- Produces:
  - `VARIANTS = ['wish', 'habits'] as const`, `type Variant`, `resolveVariant(existingCookie: string | undefined, param: string | null): Variant` — валідний cookie виграє, далі `?v=`, інакше `'wish'`. Cookie `lu_variant` (ті самі параметри, що `lu_price`), ставиться в middleware.
  - `en.hero.variants.wish` = заголовок і підзаголовок із ТЗ (дослівно); `en.hero.variants.habits` = заголовок «Less reminding. More independence.» і підзаголовок, який пише розробник (про щоденні звички без нагадувань). Решта лендінгу однакова.
  - `readSession` повертає ще `variant: Variant`; `ALLOWED_PROPS` + `'variant'`; `posthog.register` додає `variant`.
  - Міграція `0002_variant.sql`: `alter table challenge_drafts add column variant text; alter table waitlist add column variant text;` і новий параметр `p_variant text` у `join_waitlist` (при конфлікті не змінюється, як і ціна). API пише `variant` з cookie.
  - `adEvent(name: 'InitiateCheckout' | 'Lead'): void` — Meta (`fbq('track', name)`) і Google Ads (`gtag('event', 'conversion', { send_to: \`${GADS_ID}/${label}\` })`; label з `NEXT_PUBLIC_GADS_LABEL_CHECKOUT` / `NEXT_PUBLIC_GADS_LABEL_LEAD`); жодних параметрів, крім `value`/`currency` для `InitiateCheckout` (ціна в доларах, `USD`). No-op, якщо скрипти не завантажені.
  - `<AdPixels />` у `layout.tsx` — через `next/script` (`afterInteractive`) завантажує Meta Pixel лише якщо є `NEXT_PUBLIC_META_PIXEL_ID`, і gtag лише якщо є `NEXT_PUBLIC_GADS_ID`; PageView шле сам базовий код. `checkout_started` → `adEvent('InitiateCheckout')`, `waitlist_joined` → `adEvent('Lead')` (виклик із тих самих місць, що й `track`). Ніколи `Purchase`.
  - Метадані: `openGraph` і `twitter` (`summary_large_image`) з title/description, `metadataBase: new URL('https://levelup-landing-psi.vercel.app')`.

- [ ] **Step 1: Тести:** `resolveVariant(undefined, 'habits') === 'habits'`; `resolveVariant('wish', 'habits') === 'wish'`; `resolveVariant(undefined, 'xyz') === 'wish'`; `resolveVariant('bad', null) === 'wish'`; `sanitizeProps({ variant: 'habits' })` зберігає `variant`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Реалізувати. До `.env.local.example` додати `NEXT_PUBLIC_META_PIXEL_ID=`, `NEXT_PUBLIC_GADS_ID=`, `NEXT_PUBLIC_GADS_LABEL_CHECKOUT=`, `NEXT_PUBLIC_GADS_LABEL_LEAD=`; у README — формат рекламних посилань `/?v=wish|habits&price=599|799&utm_source=…&utm_campaign=…&utm_content=…` і правило «один тест за раз».
- [ ] **Step 4:** `npm test` → PASS; `npm run dev`: `/?v=habits` → заголовок «Less reminding. More independence.», потім `/?v=wish` → лишається habits; без ID пікселів у Network немає запитів до `facebook.net`/`googletagmanager.com`; із тестовим `NEXT_PUBLIC_META_PIXEL_ID` у Meta Pixel Helper видно PageView, InitiateCheckout, Lead.
- [ ] **Step 5:** `npm run lint`, `npm run build` → успішно. Commit `feat: message variants, ad pixels and link previews`.

### Task 12: Деплой і наскрізна перевірка

**Files:** без нових (крім можливих виправлень).

- [ ] **Step 1 (власник):** створити порожній GitHub-репозиторій `levelup-landing`; `git remote add origin …`; `git push -u origin main`.
- [ ] **Step 2 (власник):** Vercel → Add New Project → імпорт `levelup-landing`, ім'я проєкту `levelup-landing` (адреса `levelup-landing-psi.vercel.app`); додати env зі `.env.local.example` (`CONTACT_EMAIL` порожній).
- [ ] **Step 3:** Застосувати `supabase/migrations/0001_landing.sql` і `0002_variant.sql` у SQL Editor нового Supabase-проєкту.
- [ ] **Step 4: Перевірка на продакшені** (телефон + десктоп), відповідно до розділу «Готовність» специфікації:
  - `/?price=799&utm_source=test` → у builder і checkout `$7.99`; потім `/?price=599` → лишається `$7.99`.
  - Обидва сценарії до checkout; перезавантаження на кожному кроці зберігає стан.
  - «Start subscription» → «You have not been charged.»; email двічі (різний регістр) → один рядок у `waitlist` з `price_id = monthly_799`, у `challenge_drafts` статус `waitlisted`, без `childName` у `challenge`.
  - PostHog → Activity: усі 11 подій із `price_id` і `variant`, без назв/імен/email.
  - `/?v=habits` у новому браузері → заголовок habits, `variant = habits` у PostHog і в `waitlist`.
  - Посилання в Telegram/iMessage показує картинку й опис.
- [ ] **Step 5:** Commit виправлень (якщо були) і push.
