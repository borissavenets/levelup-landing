# LEVEL UP — ТЗ 2.0 (витяг для лендінгу)

Технічне завдання на міжнародний MVP та валідацію продажів, версія 2.0, 28.12.2026. Надане власником у чаті. Тут збережено розділи, на які спирається лендінг; англійські тексти — дослівно.

Перший ринок: United States. Мова: English. Валюта: USD. Модель: monthly subscription, тест цін $5.99 / $7.99. Аудиторія: parents of kids 8–12.

**Рішення від 28.12.2026:** замість справжньої оплати — fake door (клік на оплату → лист очікування). Застосунок `sport-challenge` не змінюється. Див. `superpowers/specs/2026-12-28-landing-fake-door-design.md`.

## 2. Продуктова концепція

LEVEL UP — From wish to achievement.

Категорії: Health & Fitness · Learning & Knowledge · Independence & Responsibility · Creativity & Skills · Personal Goals & Wishes. Усі категорії використовують єдину механіку.

## 4. Landing Page

### 4.1 Hero

- Заголовок: **Turn your child's wishes into achievements.**
- Пояснення: **Make goals exciting with personalized challenges, progress tracking, game rewards and a little more independence every day.**
- Основний CTA: **Create Your First Challenge**
- Другорядний CTA: **See How It Works**

### 4.2 Demo Video

30–45 с, реальний інтерфейс. *(Відкладено: застосунок поки українською.)*

### 4.3 How It Works

1. Set a Goal.
2. Create a Challenge.
3. Complete Tasks.
4. Earn XP & Level Up.
5. Achieve the Goal.

### 4.4 Benefits

- Less reminding. More independence.
- Make progress visible.
- Turn motivation into action.
- Celebrate real achievements.
- Build better habits together.

### 4.5 CTA

Заклик перейти до створення першого челенджу. Не перевантажувати лендінг маркетинговим текстом.

## 5. Challenge Builder

Батьки за 3–5 хвилин створюють реальний чернетковий челендж.

- **Goal-first** — приклади: Read every day · Become more independent · Exercise regularly · Learn a new skill · Improve school habits.
- **Reward-first** — приклади: New bicycle · LEGO set · Video game · Family trip · Special experience.
- **Спільна структура:** Challenge title, Goal description, Challenge category, Duration, Start date, Tasks, Task frequency, Completion criteria, Reward, XP configuration, Coins configuration, Parent instructions.
- **Шаблони:** Daily Reading Challenge · Active Kid Challenge · Independence Challenge · Learning Challenge · Creative Skills Challenge · Save for a Wish Challenge. Батьки можуть вибрати шаблон, редагувати назву, змінювати завдання й тривалість, налаштовувати винагороди, додавати власні завдання. Шаблони — стартові конфігурації.

## 6. Live Preview

- **Parent View:** назва цілі, налаштування, завдання, тривалість, винагорода, правила.
- **Child View:** назва челенджу, персонаж, поточний рівень, XP та coins, завдання, прогрес, винагорода.
- Оновлюється після кожної зміни. Демонстраційний режим: не можна реально завершувати завдання, нараховувати XP/coins, створювати звіти, активувати челендж.

## 7. Збереження чернетки

Не губиться після оновлення сторінки, закриття вкладки, переходу до checkout і повернення. Таблиця `challenge_drafts` (id, session_id, user_id nullable, challenge_data JSONB, source_type, status, created_at, updated_at, expires_at).

## 8.1 / 8.3 Підписка і checkout

Одна підписка Monthly. Ціни конфігураційні. Checkout показує: назву підписки, ціну, періодичність, валюту, дату наступного платежу або умови початку, умови скасування, посилання на Terms of Service і Privacy Policy.

Тест цін (рішення власника): не змішувати $5.99 і $7.99 випадково в одному потоці; ціна фіксується для кожного користувача.

## 12. Аналітика

Події: landing_view, video_play, demo_started, scenario_selected, goal_created, reward_selected, template_selected, task_added, challenge_created, child_preview_viewed, checkout_viewed, checkout_started, registration_completed, payment_success, payment_failed, subscription_cancelled, challenge_activated, child_activated.

Властивості: anonymous_session_id, user_id, timestamp, scenario_type, template_id, price_id, currency, country, language, UTM source / medium / campaign.

Не передавати до рекламної аналітики приватний текст цілей дитини, особисті записи, звіти, настрій та інші приватні дитячі дані.

## 13–14. Приватність і UX

Мінімізація персональних даних дитини, Privacy Policy, Terms of Service, перевірка вимог COPPA до публічного запуску. Mobile-first, мінімум кроків, видимий прогрес заповнення, повернення на попередній крок, автозбереження, паралельний Parent / Child Preview, єдина візуальна мова лендінгу й застосунку.

## 18. Критерій успіху

Чи розуміють батьки цінність, чи готові створювати челендж, чи готові платити щомісяця. Основна метрика — кількість «оплат» (у fake door: `checkout_started` і `waitlist_joined`) від цільової аудиторії.
