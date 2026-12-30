// Plain-English drafts for the early access stage. Not legal advice: have a lawyer review before scaling ads.

export interface LegalDoc {
  title: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}

export const CONTACT_FALLBACK = "Contact details will be listed here before LEVEL UP opens.";
export const CONTACT_WITH_EMAIL = "Questions or requests? Email us at {email}.";

export const terms: LegalDoc = {
  title: "Terms of Service",
  updated: "Last updated: December 28, 2026",
  intro:
    "LEVEL UP is not open yet. This site lets parents try our challenge builder and join an early access list. These terms cover that early access stage.",
  sections: [
    {
      heading: "No payments yet",
      body: [
        "We do not collect payment details and we do not charge anything. The checkout page shows the planned price, but pressing “Start subscription” only adds you to the early access list.",
      ],
    },
    {
      heading: "Your early access price",
      body: [
        "If you join the early access list, we will offer you the monthly price you saw on the checkout page when LEVEL UP opens. You can decide then whether to subscribe; joining the list does not commit you to anything.",
      ],
    },
    {
      heading: "Who can use this site",
      body: ["This site is for parents and guardians. Challenges are created by adults for their own children."],
    },
    {
      heading: "Your challenge",
      body: [
        "The challenges you build stay yours. We store them so you don't lose your work and so we can bring them into the app when it opens.",
      ],
    },
    {
      heading: "Changes",
      body: ["We may update these terms before launch. We will post the new version here with a new date."],
    },
  ],
};

export const privacy: LegalDoc = {
  title: "Privacy Policy",
  updated: "Last updated: December 30, 2026",
  intro: "We keep data to the minimum needed to run the challenge builder and the early access list.",
  sections: [
    {
      heading: "What we collect",
      body: [
        "Your challenge settings (title, tasks, schedule, reward), linked to a random anonymous ID stored in a cookie.",
        "If you join the early access list: your email address, the price you were shown, and the date you joined.",
        "The country your visit comes from and the ad campaign that brought you here (UTM tags), to understand which ads work.",
      ],
    },
    {
      heading: "Your child's information",
      body: [
        "We don't ask for your child's personal details. The optional first name in the builder stays in your browser and is never sent to us.",
      ],
    },
    {
      heading: "How we use it",
      body: [
        "To save your challenge, to send you one email when LEVEL UP opens, and to measure how people use this site.",
        "We never sell your data.",
      ],
    },
    {
      heading: "Analytics and ads",
      body: [
        "We use PostHog to count steps like opening the builder or the checkout, and how far people scroll. We never send challenge texts, names or emails to analytics.",
        "PostHog also records anonymized session replays to help us improve the page: they show clicks, scrolling and page layout, but every piece of text and every form field is masked, so what you type is never recorded.",
        "If advertising pixels (Meta, Google) are enabled, they receive only page views and whether checkout or the early access sign-up happened.",
      ],
    },
    {
      heading: "Deleting your data",
      body: ["You can ask us at any time to delete your email and your challenge, and we will do so."],
    },
  ],
};
