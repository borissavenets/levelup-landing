# LEVEL UP Landing — інтерактивний лендінг із fake door

Дата: 28.12.2026. ТЗ (витяг із дослівними англійськими текстами): `docs/LEVEL-UP-ТЗ-2.0.md`, аудит застосунку: `docs/LEVEL-UP-аудит.md`.

## Навіщо

Треба перевірити, чи готові батьки у США платити щомісяця за LEVEL UP, ще до того, як вкладатися в переробку застосунку (сім'ї, переклад, оплата). Батько проходить увесь шлях: розуміє продукт → створює челендж для своєї дитини → бачить, як це виглядатиме для неї → натискає «Start subscription» за реальною ціною. Гроші не списуються. Замість оплати показуємо чесне повідомлення про список раннього доступу і просимо email. Натискання на оплату = вимірювана готовність платити.

## Цілі

- Англомовний лендінг для батьків дітей 8–12 років у США, mobile-first.
- Конструктор челенджу з двома входами (від цілі / від бажання дитини) і шаблонами, який батько проходить за 3–5 хвилин.
- Живе превʼю: Parent View і Child View, оновлюється з кожною зміною.
- Checkout зі справжньою ціною ($5.99 або $7.99 на місяць, USD), закріпленою за відвідувачем.
- Після «Start subscription» — повідомлення про early access і збір email.
- Воронка в PostHog від відвідування до кліку на оплату й залишеного email, з розбивкою за ціною, сценарієм і рекламним джерелом.

## Не входить

- Будь-які зміни в застосунку `sport-challenge` (його ні код, ні база не чіпаємо).
- Справжня оплата, платіжний провайдер, підписки, webhooks.
- Реєстрація, акаунти, вхід, активація челенджу в застосунку.
- Демо-відео (застосунок поки українською). Його роль виконує живе превʼю.
- Інші мови, крім англійської (але тексти не розкидаємо по компонентах, див. «Обмеження»).

## Антицілі (провал, навіть якщо все технічно працює)

- **Обман.** Сторінка ніколи не запитує дані картки і ніде не стверджує, що гроші списано. Після кліку одразу кажемо: «You have not been charged».
- **Витік дитячих даних.** Ім'я дитини, назви цілей, завдань і нагород не потрапляють в аналітику, а ім'я дитини не потрапляє навіть у нашу базу.
- **Доступ до бази застосунку.** Лендінг не має жодних ключів від Supabase-проєкту застосунку.
- **Лендінг, що виглядає як шаблон.** Превʼю має виглядати як справжній LEVEL UP (неон, аватар, XP-бар), бо саме воно продає продукт.

## Обмеження

- Окремий проєкт: папка `C:\Users\To\Documents\Projects\levelup-landing`, окремий GitHub-репозиторій `levelup-landing`, окремий проєкт на Vercel, окремий проєкт Supabase (регіон East US). Регіон Vercel — `iad1`. Адреса: `https://levelup-landing-psi.vercel.app` (власного домену поки немає).
- Стек як у застосунку: Next.js 15 (App Router), React 19, Tailwind 4, TypeScript, zod, motion, vitest. Компоненти стилю й дитячих екранів копіюємо з `sport-challenge` (без залежності від нього).
- Усі тексти UI — в одному файлі ресурсів (`messages/en.ts` або `en.json`), а не прямо в компонентах. Фреймворк i18n поки не потрібен.
- Ціни — у конфігурації, не в компонентах.
- Ключі (`SUPABASE_SERVICE_ROLE_KEY` тощо) — лише на сервері, у `.env.local` і в Vercel.

## Підходи

1. **Next.js + Tailwind, окремий проєкт (обрано).** Візуальну мову й дитячі компоненти можна скопіювати з застосунку, тож превʼю виглядатиме як справжній продукт. Серверні маршрути безпечно пишуть у Supabase. Окремий репозиторій, Vercel і Supabase означають нуль ризику для застосунку, яким уже користується сім'я.
2. Підпапка в репозиторії застосунку. Відхилено: потребує змін у конфігурації застосунку й проєкті Vercel, а користувач просив застосунок не чіпати.
3. Конструктор сайтів (Framer, Webflow) або статичний сайт. Відхилено: не потягне живий конструктор із превʼю, а компоненти довелося б малювати з нуля.

## Користувацький шлях

```
/            Landing
  ↓ «Create Your First Challenge»
/build       Конструктор (кроки 1–4) + живе превʼю
  ↓ «Continue to checkout»
/checkout    Підписка, ціна, умови → «Start subscription»
  ↓
/checkout    (той самий екран, інший стан) Early access + email → «Thanks»
/terms, /privacy
```

### Landing (`/`)

Секції за ТЗ §4. Заголовки hero, CTA, 5 кроків How It Works і 5 тез Benefits — дослівно з `docs/LEVEL-UP-ТЗ-2.0.md` §4; короткі пояснення під кроками й тезами (одне речення) пише розробник:

- **Hero.** «Turn your child's wishes into achievements.» Підзаголовок: «Make goals exciting with personalized challenges, progress tracking, game rewards and a little more independence every day.» Головна CTA — «Create Your First Challenge» (→ `/build`), другорядна — «See How It Works» (прокрутка до наступної секції). Поруч із hero — статичний або злегка анімований Child View (той самий компонент превʼю з прикладом челенджу), щоб одразу було видно продукт.
- **How It Works**: 5 кроків (Set a Goal → Create a Challenge → Complete Tasks → Earn XP & Level Up → Achieve the Goal).
- **Benefits**: 5 тез із ТЗ §4.4.
- **Фінальна CTA** → `/build`.
- Футер: Terms, Privacy, контактний email. Email береться зі змінної `CONTACT_EMAIL`; поки вона порожня, адреса ніде не показується (власник визначить її пізніше, **до запуску реклами**).

Ціна на лендінгу не показується, вперше вона з'являється на checkout (так ми міряємо реакцію на ціну саме в момент рішення).

### Конструктор (`/build`)

Індикатор кроків зверху. Можна повернутися на попередній крок, нічого не втративши.

1. **Як почати?** Дві великі картки: «Start with a goal» (goal-first) і «Start with a wish» (reward-first).
2. **Вибір.**
   - Goal-first: список шаблонів-цілей (Daily Reading, Active Kid, Independence, Learning, Creative Skills) + «Start from scratch».
   - Reward-first: чого хоче дитина (New bicycle, LEGO set, Video game, Family trip, Special experience, Something else — своя назва). Потім «What should help earn it?»: вибір однієї зі сфер (Reading, Activity, Chores & independence, School, Creativity). Сфера підставляє завдання з відповідного шаблону, а бажання стає нагородою. Це шаблон «Save for a Wish».
3. **Налаштування.** Назва челенджу, опис цілі, завдання (редагувати, видалити, додати своє, частота), тривалість і дата старту, нагорода, умова отримання нагороди. Блок «Advanced» (згорнутий): XP і монети за завдання, нотатки для батька. Необов'язкове поле «Child's first name» — лише для превʼю.
4. **Огляд.** Підсумок челенджу (Parent View на весь екран) + «Continue to checkout».

**Превʼю.** На десктопі — праворуч, закріплене при прокрутці, з перемикачем Parent / Child. На телефоні — перемикач «Edit / Preview» зверху екрана кроку. Під час кроків 1–2 превʼю показує приклад, з кроку 3 — челендж користувача.

- **Child View** (у вигляді телефона): аватар, ім'я (або «Your kid»), рівень «Rookie», XP 0 і порожній XP-бар, монети 0, «Day 1 of N», список завдань на сьогодні (за частотою), картка нагороди з прогресом 0% і текстом на кшталт «Complete 80% of tasks to unlock». Натискання на завдання показує анімацію «+10 XP» і заповнює бар **лише візуально**, нічого не зберігається, під превʼю є позначка «Preview». Перезавантаження або зміна челенджу скидає цей стан.
- **Parent View**: назва, ціль, категорія, тривалість і дати, таблиця завдань із частотою та XP/монетами, нагорода, умова, нотатки.

### Checkout (`/checkout`)

Якщо чернетки немає, редірект на `/build`.

Показуємо (ТЗ §8.3): назву «LEVEL UP Family — Monthly», ціну у форматі `$5.99 / month` (через `Intl.NumberFormat`, `en-US`, `USD`), «Billed monthly», «Cancel anytime», короткий підсумок челенджу, посилання на Terms і Privacy. Кнопка «Start subscription».

**Після кліку** (без переходу на іншу сторінку):

> **You have not been charged.**
> LEVEL UP is opening to families soon. Join the early access list — we'll save your challenge and email you when it's ready, at the price you saw today.

Поле email + «Join early access» + текст про згоду на один лист про запуск (з посиланням на Privacy). Після відправки — «You're on the list!» і кнопка «Back to my challenge». **Жодних листів зараз не надсилаємо** (ні підтвердження, ні double opt-in): email лише зберігається, лист про запуск надішлемо пізніше вручну. Поштовий провайдер не потрібен.

Обіцянку «at the price you saw today» власник підтвердив: ціна з `waitlist.price_id` — зобов'язання перед цією людиною на момент запуску.

### Terms і Privacy (`/terms`, `/privacy`)

Короткі сторінки простою англійською: сервіс ще не працює, гроші не збираються, email використовуємо лише для повідомлення про запуск і можемо видалити на запит, ім'я дитини на сервер не надсилається, аналітика PostHog. Це чернетки, а не юридична консультація; перед масштабуванням їх має переглянути юрист.

## Модель челенджу

Одна схема (zod) для обох сценаріїв. Згодом саме вона піде в застосунок при активації (ТЗ §5.3).

```ts
Challenge {
  version: 1
  scenario: 'goal' | 'wish'
  templateId: string | null            // 'daily-reading', 'active-kid', 'independence', 'learning', 'creative', 'save-for-wish'
  category: 'health' | 'learning' | 'independence' | 'creativity' | 'personal'
  title: string                        // 1–60
  goal: string                         // 0–200
  durationWeeks: number                // 1–8, за замовчуванням 4
  startDate: 'YYYY-MM-DD'              // за замовчуванням наступний понеділок
  tasks: Task[]                        // 1–10
  reward: { kind: 'item' | 'experience' | 'privilege'; title: string; emoji: string }
  completionPercent: number            // 50–100, за замовчуванням 80
  parentNotes: string                  // 0–300
}
Task {
  id: string
  title: string                        // 1–50
  emoji: string
  frequency: { type: 'daily' } | { type: 'days'; days: (1..7)[] } | { type: 'perWeek'; times: 1..7 }
  xp: number                           // за замовчуванням 10
  coins: number                        // за замовчуванням 5
}
```

`childName` у схему не входить: живе лише в стані браузера й `localStorage`.

Шаблони — це просто готові об'єкти `Challenge` (3–5 завдань у кожному). Конкретні завдання й емодзі вирішує розробник, у дусі ТЗ: Daily Reading (20 min reading, tell what you read…), Active Kid (поточний спортивний челендж застосунку, спрощений), Independence (make your bed, pack school bag…), Learning, Creative Skills, Save for a Wish (завдання з обраної сфери + нагорода-бажання).

Рівні в превʼю — англійські аналоги рівнів застосунку: Rookie, Fighter, Pro, Master, Legend, Champion.

## Ціна

- Конфігурація: `prices = [{ id: 'monthly_599', amount: 599 }, { id: 'monthly_799', amount: 799 }]`, валюта USD, період — місяць. Ціна за замовчуванням задається змінною оточення (`DEFAULT_PRICE_ID`).
- Яку ціну показати, вирішує рекламне посилання: `?price=599` або `?price=799`. Без параметра — ціна за замовчуванням.
- **Перший візит фіксує ціну назавжди:** вона записується в cookie `lu_price` (1 рік) і більше не змінюється, навіть якщо людина потім прийде за іншим посиланням. Так одна людина ніколи не бачить двох цін.
- Тест проводимо хвилями: перша хвиля реклами з `?price=599`, друга — з `?price=799` (або паралельно різні кампанії з різними цінами, на розсуд запуску).

## Дані (новий проєкт Supabase)

```sql
challenge_drafts (
  id uuid pk, session_id uuid not null, challenge jsonb not null,
  scenario text, template_id text, price_id text not null,
  status text check (status in ('draft','checkout_viewed','checkout_started','waitlisted')),
  utm jsonb, country text, created_at, updated_at
)
waitlist (
  id uuid pk, email text not null, draft_id uuid references challenge_drafts,
  price_id text not null, session_id uuid, utm jsonb, country text,
  consent_at timestamptz not null, created_at
)
-- unique (lower(email)): повторна відправка оновлює draft_id і ціну не змінює
```

- RLS увімкнено, політик немає: з браузера таблиці недоступні. Пише лише сервер (route handlers) із service role.
- `session_id` — анонімний UUID у cookie `lu_sid` (1 рік), видається при першому візиті.
- Чернетка зберігається в `localStorage` на кожну зміну і на сервер (upsert за `session_id`) з дебаунсом ~2 с і при переході між кроками. При відкритті `/build` чернетка відновлюється з `localStorage`; якщо там порожньо — з сервера за `session_id`.
- `country` — з заголовка Vercel `x-vercel-ip-country`.
- UTM-мітки зберігаємо з першого візиту (cookie разом із ціною).
- Захист форм: zod-валідація на сервері, обмеження розміру тіла, honeypot-поле в email-формі.

## Аналітика (PostHog, US Cloud)

Події (з ТЗ §12; оплату замінили на waitlist):

| Подія | Коли |
| --- | --- |
| `landing_view` | відкрито `/` |
| `demo_started` | відкрито `/build` |
| `scenario_selected` | крок 1 (`scenario_type`) |
| `template_selected` | крок 2, goal-first (`template_id`) |
| `reward_selected` | крок 2, reward-first (тип бажання, напр. `bicycle`, не власний текст) |
| `task_added` | додано своє завдання (лише кількість, не текст) |
| `challenge_created` | крок 4 досягнуто |
| `child_preview_viewed` | Child View вперше показано з челенджем користувача |
| `checkout_viewed` | відкрито `/checkout` |
| `checkout_started` | клік «Start subscription» — **головна метрика** |
| `waitlist_joined` | email збережено |

Властивості: `anonymous_session_id`, `scenario_type`, `template_id`, `category`, `duration_weeks`, `task_count`, `price_id`, `currency`, `language: 'en'`. UTM і країну PostHog фіксує сам.

Ніколи не відправляємо: назву челенджу, ціль, тексти завдань, назву нагороди, ім'я дитини, email. Autocapture вимкнено, session replay вимкнено.

## Підготовка до реклами (додано 28.12.2026)

- **Варіант меседжу:** `?v=wish` (hero з ТЗ) або `?v=habits` (заголовок «Less reminding. More independence.»). Закріплюється за відвідувачем у cookie `lu_variant`, як і ціна; іде в PostHog (`variant`), `challenge_drafts` і `waitlist`.
- **Рекламні пікселі** Meta і Google Ads вмикаються лише за наявності ID у змінних оточення. Події: PageView, `InitiateCheckout` (клік «Start subscription»), `Lead` (email у листі очікування). Ніколи `Purchase`, жодних текстів челенджу.
- **Превʼю посилання:** Open Graph картинка й опис.
- **Правило тестування:** один тест за раз (спершу меседж за однієї ціни, потім ціна), бо на малому бюджеті 2×2 не дасть висновків.

## Що залишено розробнику

- Тексти, яких немає в ТЗ: пояснення під кроками How It Works і тезами Benefits (по одному реченню), мікротексти конструктора й checkout. Самі заголовки — дослівно з ТЗ.
- Конкретні завдання й емодзі шаблонів, набір аватарів для превʼю.
- Бібліотека для зберігання текстів (простий об'єкт чи JSON), структура компонентів.
- Точна верстка й анімації в межах стилю застосунку.
- Юніт-тести: схема челенджу, розрахунок завдань «на сьогодні» за частотою, вибір і фіксація ціни, мапінг шаблонів. E2E не обов'язкові.

## Готовність

1. Лендінг задеплоєний на Vercel і відкривається на телефоні без горизонтальної прокрутки.
2. Обидва сценарії конструктора доводять до checkout, шаблони редагуються, превʼю оновлюється одразу.
3. Чернетка переживає перезавантаження сторінки й повернення з checkout.
4. `?price=799` показує $7.99 і цю ціну потім не перебити іншим посиланням.
5. Клік «Start subscription» не запитує картку, показує «You have not been charged», email потрапляє в `waitlist`.
6. Усі події з таблиці видно в PostHog з `price_id`, без приватних текстів.

## Від власника

Створити: проєкт Supabase (East US), акаунт PostHog (US Cloud), порожній репозиторій GitHub `levelup-landing`, потім імпорт у Vercel. Ключі покласти в `.env.local` нової папки.
