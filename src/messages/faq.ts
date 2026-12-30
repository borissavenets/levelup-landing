// FAQ copy. Fake-door honesty: every answer is true about the product, none claims it can be used today.

export interface FaqItem { q: string; a: string }

const PHONE: FaqItem = {
  q: "Does my kid need their own phone?",
  a: "No. LEVEL UP runs in the browser on any phone, tablet or computer — yours, theirs or a shared family tablet. Nothing to install.",
};

/** `price` is the visitor's pinned price, e.g. "$5.99", so the FAQ never contradicts checkout. */
export function landingFaq(price: string): FaqItem[] {
  return [
    {
      q: "How much does it cost?",
      a: `${price}/month for the whole family, billed monthly in USD. Cancel anytime. Building and previewing your first challenge is free.`,
    },
    {
      q: "What ages is it for?",
      a: "Kids 8–12. Younger kids can use it too, with a parent reading missions together.",
    },
    PHONE,
    {
      q: "Who checks that tasks are really done?",
      a: "You do. Your kid marks a mission done, you get a notification and confirm it — or ask them to try again. XP and progress only count after you confirm.",
    },
    {
      q: "Isn't this just paying kids to behave?",
      a: "No. You agree on one reward together — a bike, a trip, a later bedtime — and your kid earns it with steady effort over weeks, not cash per chore.",
    },
    {
      q: "What if my kid loses interest?",
      a: "Levels, streaks and badges keep progress visible day to day, and when one goal is reached your kid sets the next one — so there's always something to work toward.",
    },
    {
      q: "What do you know about my child?",
      a: "Only a first name. No ads, no chat with strangers, no in-app purchases, and we never sell data.",
    },
  ];
}

export function checkoutFaq(): FaqItem[] {
  return [
    { q: "Can I cancel anytime?", a: "Yes. It's month to month — cancel whenever you like, no questions asked." },
    PHONE,
    { q: "What do you know about my child?", a: "Only a first name. No ads, no chat with strangers, no in-app purchases, and we never sell data." },
  ];
}
