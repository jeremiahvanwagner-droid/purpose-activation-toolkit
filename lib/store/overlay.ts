/**
 * What the storefront knows that GHL does not.
 *
 * GHL holds the product, its price, its image and its long description. It
 * does not know how the store is organised, which sentence goes on a card,
 * where "Buy" should go, or that a stock mockup on file is not fit for the
 * brand. That knowledge lives here, keyed by GHL product id, and is merged
 * with the live catalog in catalog.ts.
 *
 * Copy rules (from the brand): faith-first, calm, invitational. Gifts are
 * gifts. Nothing asserts a lack in the reader. No hype, no urgency, no
 * struck-through anchors, and the retired assessment name never appears.
 */

import { courseAccessHref } from "./course-access";
import type { CheckoutAction } from "@/components/store/CheckoutButton";
import { AUDIT_CHECKOUT_URL, BLUEPRINT_CHECKOUT_URL, CHECKOUT_URL, PAID_AUDIT_PATH, PAID_BLUEPRINT_PATH } from "@/lib/links";

export type CollectionKey =
  | "start-here"
  | "courses-workbooks"
  | "programs-mentorship"
  | "work-with-jeremiah"
  | "library";

export type Collection = {
  key: CollectionKey;
  /** GHL collection id — the store's navigation was designed there first. */
  ghlId: string;
  title: string;
  /** Short form for navigation and card kickers. */
  short: string;
  /** One italic line under the section title. */
  blurb: string;
  /** Search-result description. */
  seo: string;
};

export const COLLECTIONS: Collection[] = [
  {
    key: "start-here",
    ghlId: "6a9b42f44dd022c447c95739",
    title: "Start Here",
    short: "Start Here",
    blurb: "Two places to begin. The Audit shows you where you stand; the Toolkit walks you forward.",
    seo: "Begin with the Inner Alignment Audit or the Purpose Activation Toolkit — faith-first tools from Truth J Blue.",
  },
  {
    key: "courses-workbooks",
    ghlId: "6a9b42f4781b201d30e180bd",
    title: "Courses & Workbooks",
    short: "Courses",
    blurb: "Self-paced work you can begin this week — short, guided, and built to be lived rather than read.",
    seo: "Self-paced courses and written workbooks from Truth J Blue: the Inner-Work Integration Course, the Divine Alignment Blueprint, and First Step Through the Veil.",
  },
  {
    key: "programs-mentorship",
    ghlId: "6a9b42f4781b201d30e180bf",
    title: "Programs & Mentorship",
    short: "Programs",
    blurb: "Where we go deeper, together, over weeks. Each one begins with a conversation.",
    seo: "The Beyond the Veil Mentorship and the Ascension Intensive — guided programs from Truth J Blue.",
  },
  {
    key: "work-with-jeremiah",
    ghlId: "6a9b42f4a9ea305ae58d99be",
    title: "Work With Jeremiah",
    short: "Work With Jeremiah",
    blurb: "One-to-one, and in small rooms. By conversation first, always.",
    seo: "Sessions, coaching, the VIP Mastermind and strategic partnership with Jeremiah Van Wagner, Truth J Blue.",
  },
  {
    key: "library",
    ghlId: "69840153e4a1e0622868ac09",
    title: "The Library",
    short: "Library",
    blurb: "The Teachings of the Palace of Excellence — twelve books, one path. Read them on Amazon.",
    seo: "The twelve-book Palace of Excellence series by Jeremiah Van Wagner, available on Amazon.",
  },
];

export type ProductMeta = {
  id: string;
  collection: CollectionKey;
  order: number;
  featured?: boolean;
  badge?: string;
  kicker: string;
  tagline: string;
  /** Overrides the GHL slug where it is missing or carries a retired name. */
  slug?: string;
  /** Which GHL price to display; default is the highest one-time price. */
  priceId?: string;
  priceNote?: string;
  /** Only display this checkout when its selected GHL price matches the verified one-time amount. */
  checkoutUsd?: number;
  /** Exact GHL price name when a single-price product has no recorded price ID. */
  checkoutPriceName?: string;
  /** These Store listings have a separate release decision for advertising. */
  excludeFromMetaFeed?: boolean;
  /** Hidden from every storefront surface until its copy is approved. */
  hidden?: boolean;
  checkout: CheckoutAction;
  /** Small line under the checkout button. */
  note?: string;
  /** For products delivered inside this app: where a buyer opens what they own. */
  access?: { href: string; label: string };
  art:
    | { kind: "photo"; position?: string }
    | { kind: "plate"; title: string; accent?: string; variant?: 1 | 2 | 3 };
  /** Replaces the GHL description. Used only where the GHL copy is empty or
   *  still refers to the retired assessment by name. HTML. */
  description?: string;
  steps: [string, string, string] | [string, string];
};

const COURSE_STEPS: [string, string] = [
  "Complete the one-time checkout on HighLevel.",
  "Sign in to the TJB course portal with the email address you used at checkout to open your course library.",
];

const STEPS_BOOK: [string, string, string] = [
  "Choose a time that suits you on the calendar.",
  "A confirmation arrives by email with everything you need.",
  "Need to move it? Reschedule from the same email.",
];
const STEPS_APPLY: [string, string, string] = [
  "Share a little about you and where you are.",
  "We reply by email with next steps.",
  "No pressure and no obligation — an honest conversation first.",
];

const booking = (calendarId: string) => `https://site.truthjblue.com/widget/booking/${calendarId}`;
const form = (formId: string) => `https://site.truthjblue.com/widget/form/${formId}`;


export const PRODUCTS: ProductMeta[] = [
  // ── Start here ──────────────────────────────────────────────────────────
  {
    id: "696d7e4ab83430aa974a7746",
    collection: "start-here",
    order: 1,
    kicker: "Self-diagnostic · four domains",
    tagline:
      "Twenty-eight statements across four domains of alignment, with clear scoring.",
    checkout: { kind: "buy", href: AUDIT_CHECKOUT_URL, label: "Get the Audit" },
    note: "Opens once your purchase is on file · sign in with the email you use at checkout",
    access: { href: PAID_AUDIT_PATH, label: "Open your Audit" },
    art: { kind: "plate", title: "Inner Alignment", accent: "Audit", variant: 1 },
    steps: [
      "Secure checkout on HighLevel, our payments platform.",
      "Open your Audit at truthjblue.com/store/audit and sign in with the same email — it's waiting there.",
    ],
  },
  {
    id: "696d7f574f705f240b0875fd",
    collection: "start-here",
    order: 2,
    featured: true,
    badge: "The core offer",
    kicker: "Interactive workbook · four modules",
    tagline:
      "Four interactive modules that turn spiritual clarity into daily, aligned action. Every answer saves as you write it; the finished workbook is yours to keep.",
    checkout: { kind: "buy", href: CHECKOUT_URL, label: "Get the Toolkit" },
    note: "Lifetime access · no subscription",
    access: { href: "https://www.truthjblue.com/toolkit", label: "Sign in to the Toolkit" },
    art: { kind: "plate", title: "Purpose Activation", accent: "Toolkit", variant: 2 },
    steps: [
      "Secure checkout on HighLevel, our payments platform.",
      "Sign in at truthjblue.com/toolkit with the email you used — your modules are waiting.",
      "Your work saves as you go and is kept in your account when you sign in.",
    ],
  },

  // ── Courses & workbooks ─────────────────────────────────────────────────
  {
    id: "699fa003a14ffb50139b4b55",
    collection: "courses-workbooks",
    order: 2,
    kicker: "Personalised written report",
    tagline:
      "A written Blueprint that reads the story behind your Audit scores and lays out a practical seven-day plan to begin shifting into deeper alignment.",
    checkout: { kind: "buy", href: BLUEPRINT_CHECKOUT_URL, label: "Get your Blueprint" },
    note: "Instant access · sign in with the email you use at checkout",
    access: { href: PAID_BLUEPRINT_PATH, label: "Open your Blueprint" },
    art: { kind: "plate", title: "Divine Alignment", accent: "Blueprint", variant: 1 },
    description:
      "<p>Your Audit shows the numbers; the Blueprint reveals the story behind them. Using your responses, the Alignment Agent generates a personalised written Blueprint that interprets your four domain scores, identifies root patterns and blockages, and outlines a practical 7-day plan to begin shifting into deeper alignment.</p><p>You’ll receive a beautifully structured document you can pray through, journal with, and return to whenever you feel yourself drifting off-course.</p>",
    steps: [
      "Secure checkout on HighLevel, our payments platform.",
      "Open your Blueprint at truthjblue.com/store/blueprint with the email you used at checkout. If you still need to answer the questions, you can complete them in your Blueprint.",
      "Read it, save it as a PDF, and walk the seven days.",
    ],
  },

  // ── Education Center courses and collections ─────────────────
  {
    id: "6b11e9b450e0ed3fd5d4cee1",
    collection: "courses-workbooks",
    order: 10,
    kicker: "Four workshops · one learner",
    tagline: "One learner seat for Introduction, Epigenetics, Geopolitics and Cognitive Bias.",
    priceId: "6b11e9b73d04320eb9b77b52",
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b120cd721a48a3872d2beaf", label: "Get workshops 01–04" },
    art: { kind: "plate", title: "From Evidence", accent: "to Eloquence 01–04", variant: 1 },
    steps: [
      "Secure checkout on HighLevel, our payments platform.",
      "Your access details arrive by email right after purchase.",
    ],
  },
  {
    id: "6b11e9b385489e9b5cf02f48",
    collection: "courses-workbooks",
    order: 11,
    kicker: "Four workshops · one learner",
    tagline: "One learner seat for Metacognition, Procrastination, Decision Making, Finance and Economics.",
    priceId: "6b11e9b6390193d7d896f1e1",
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b120d1121a48a3872d2beb0", label: "Get workshops 05–08" },
    art: { kind: "plate", title: "From Evidence", accent: "to Eloquence 05–08", variant: 2 },
    steps: [
      "Secure checkout on HighLevel, our payments platform.",
      "Your access details arrive by email right after purchase.",
    ],
  },
  {
    id: "6b11e9ad7098833eb2124e1e",
    collection: "courses-workbooks",
    order: 12,
    kicker: "Two courses · one learner",
    tagline: "One learner seat for Raising Conscious Humans and Authority Self-Study.",
    priceId: "6b11e9b11c81d3e093a4ee89",
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b120d47906a8b62055dc60b", label: "Get both courses" },
    art: { kind: "plate", title: "Raising", accent: "and Authority", variant: 3 },
    steps: [
      "Secure checkout on HighLevel, our payments platform.",
      "Your access details arrive by email right after purchase.",
    ],
  },
  {
    id: "6b11e9ab50e0ed3fd5d4cdde",
    slug: "three-mini-courses",
    collection: "courses-workbooks",
    order: 13,
    kicker: "Three mini-courses · one learner",
    tagline: "Practice staying grounded, responding to strong emotions and applying spiritual principles to daily decisions.",
    description: "<p>This collection includes three complete mini-courses.</p><ul><li>Awakening Without Losing Your Mind</li><li>Energy, Emotion, and Self-Leadership</li><li>The Mystical Laws Made Simple</li></ul><p>Work through four teaching chapters in each course, then apply the ideas to the course exercises and assessment.</p>",
    priceId: "6b11e9af5d627486b164a461",
    checkoutUsd: 75,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b120bb121a48a3872d2bea6", label: "Get the three mini-courses" },
    art: { kind: "plate", title: "Three", accent: "Mini-Courses", variant: 1 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e9ac424aac86b5a10878",
    slug: "thrive-and-energy",
    collection: "courses-workbooks",
    order: 14,
    kicker: "Two courses · one learner",
    tagline: "Build a plan for a purpose-driven goal and practice choosing a response when a setback interrupts it.",
    description: "<p>Thrive with Purpose includes 23 guided teaching chapters and a case-based exam. Energy, Emotion, and Self-Leadership adds four chapters on noticing a cue, interpreting what happened and choosing a response.</p><p>Both courses open in the same TJB course library.</p>",
    priceId: "6b11e9b025d373c503f8952c",
    checkoutUsd: 69,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b120cb421a48a3872d2bead", label: "Get Thrive and Energy" },
    art: { kind: "plate", title: "Thrive", accent: "and Energy", variant: 2 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b14b5ecf1bb972072ad3b0c",
    slug: "first-step-through-the-veil-self-study",
    collection: "courses-workbooks",
    order: 15,
    kicker: "Guided self-study · one learner",
    tagline: "Use a short reflection to choose one action and observe what happens when you take it.",
    description: "<p>First Step Through the Veil uses everyday situations to help you distinguish what you noticed, what you made of it and what you can do next. Follow six captioned teaching chapters, record your response in the practice materials and try the knowledge check.</p>",
    checkoutUsd: 59,
    checkoutPriceName: "First Step Self-Study · one learner",
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b14b68f4f5353fbf32c9ccc", label: "Get First Step Through the Veil" },
    access: { href: courseAccessHref("first-step"), label: "Get course access help" },
    art: { kind: "plate", title: "First Step", accent: "Through the Veil", variant: 3 },
    steps: COURSE_STEPS,
  },
  {
    id: "699f939f4346b061ac834235",
    slug: "inner-work-integration-course",
    collection: "courses-workbooks",
    order: 16,
    kicker: "Guided self-study · one learner",
    tagline: "Use nine everyday situations to practice separating what you observed from how you interpreted it.",
    description: "<p>Each chapter pairs a captioned teaching example with a written practice. Use the workbook to notice a recurring pattern, try a different response and record the result. Apply the distinction between observation and interpretation in the course assessment.</p>",
    priceId: "699f939f4346b0658483423a",
    checkoutUsd: 47,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b14acd9f1ebd38419e7a9b7", label: "Get the Inner-Work course" },
    access: { href: courseAccessHref("inner-work"), label: "Get course access help" },
    art: { kind: "plate", title: "Inner-Work", accent: "Integration", variant: 1 },
    steps: COURSE_STEPS,
  },
  {
    id: "6997298cfc435545eac68911",
    slug: "the-end-of-outsourced-authority-original",
    collection: "courses-workbooks",
    order: 17,
    kicker: "Original course · one learner",
    tagline: "Practice making a decision in your own words, checking the evidence and choosing a follow-through step.",
    description: "<p>The original End of Outsourced Authority course includes 12 original written lessons, four captioned guided chapters, a workbook and an eight-case knowledge check. Examine an outside claim, explain which evidence you trust and record what you will do next. Worked cases, practice and self-checks accompany each written lesson.</p>",
    priceId: "6997298cfc435533d1c68923",
    checkoutUsd: 97,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/699729c144f21f4ebed80e8d", label: "Get the original Authority course" },
    art: { kind: "plate", title: "The End of", accent: "Outsourced Authority", variant: 2 },
    steps: COURSE_STEPS,
  },
  {
    id: "69a3401907d78cf14e80912a",
    slug: "agentic-ai-mastery",
    collection: "courses-workbooks",
    order: 18,
    kicker: "Business pilot workshop · one learner",
    tagline: "Build a customer-service draft in Zapier, test it on fictional requests and decide when a person should approve a reply.",
    description: "<p>Eight captioned teaching chapters cover use-case selection, human review, monitoring and pilot planning. The six-part customer-service workshop guides you through a draft-only Zapier workflow and a test record. Use the workbook and case exam to prepare a 30-day pilot and a 90-day expansion plan.</p>",
    priceId: "69a3401907d78c69d780912f",
    checkoutUsd: 297,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/69d19164a6c96e61a845fb14", label: "Get Agentic AI Mastery" },
    art: { kind: "plate", title: "Agentic AI", accent: "Mastery", variant: 3 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b12ea46e36cd5923ad3f9ae",
    slug: "mindset-labs-purpose-activation",
    collection: "courses-workbooks",
    order: 20,
    kicker: "Mindset Labs · 21 days",
    tagline: "Write a purpose statement and test it against two commitments over 21 days.",
    description: "<p>Map how you spend your time, choose two commitments and use what happens to revise your purpose statement.</p><p>Seven self-paced modules include captioned teaching videos, a fillable workbook, a final project and a 14-case exam.</p>",
    priceNote: "One-time payment · one learner",
    checkoutUsd: 47,
    excludeFromMetaFeed: true,
    priceId: "6b12ea46e36cd5923ad3f9b6",
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b12eb27906a8b62055dc8a2", label: "Get Purpose Activation" },
    art: { kind: "plate", title: "Mindset Labs", accent: "Purpose Activation", variant: 1 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b12eae5d961ae166f52aa02",
    slug: "mindset-labs-daily-momentum",
    collection: "courses-workbooks",
    order: 21,
    kicker: "Mindset Labs · 14 days",
    tagline: "Track five days of energy and build a routine you can restart after an interruption.",
    description: "<p>Record your energy across a working week, try a schedule that fits and write a restart plan for a disrupted day.</p><p>Seven self-paced modules include captioned teaching videos, a fillable workbook, a final project and a 14-case exam.</p>",
    priceNote: "One-time payment · one learner",
    checkoutUsd: 47,
    excludeFromMetaFeed: true,
    priceId: "6b12eae5d961ae166f52aa0a",
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b12eb3f906a8b62055dc8a4", label: "Get Daily Momentum" },
    art: { kind: "plate", title: "Mindset Labs", accent: "Daily Momentum", variant: 2 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b12ea278b91e2b47913081b",
    slug: "mindset-labs-confident-identity",
    collection: "courses-workbooks",
    order: 22,
    kicker: "Mindset Labs · 21 days",
    tagline: "Use evidence from your own life to rehearse for one event and write a 200-word identity statement.",
    description: "<p>Collect examples, rehearse for a specific situation and test the statement you write against what you actually did.</p><p>Seven self-paced modules include captioned teaching videos, a fillable workbook, a final project and a 14-case exam.</p>",
    priceNote: "One-time payment · one learner",
    checkoutUsd: 47,
    excludeFromMetaFeed: true,
    priceId: "6b12ea278b91e2b479130823",
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b12eb7321a48a3872d2c148", label: "Get Confident Identity" },
    art: { kind: "plate", title: "Mindset Labs", accent: "Confident Identity", variant: 3 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b12eae1594efff123e4e92e",
    slug: "mindset-labs-financial-rhythm",
    collection: "courses-workbooks",
    order: 23,
    kicker: "Mindset Labs · 30 days",
    tagline: "Build a cash-flow calendar, set reserve targets and write a five-year financial rhythm statement.",
    description: "<p>Use a 90-day spending review to map recurring commitments, plan reserves and choose a routine for reviewing your numbers.</p><p>Seven self-paced modules include captioned teaching videos, a fillable workbook, a final project and a 14-case exam.</p>",
    priceNote: "One-time payment · one learner",
    checkoutUsd: 47,
    excludeFromMetaFeed: true,
    priceId: "6b12eae1594efff123e4e936",
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b12ebac21a48a3872d2c14c", label: "Get Financial Rhythm" },
    art: { kind: "plate", title: "Mindset Labs", accent: "Financial Rhythm", variant: 1 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b12eb00594efff123e4edd3",
    slug: "mindset-labs-clear-message",
    collection: "courses-workbooks",
    order: 24,
    kicker: "Mindset Labs · 14 days",
    tagline: "Test a core message and adapt it into a brand story, a content calendar and three sales touchpoints.",
    description: "<p>Try a short introduction with your intended audience, revise it using what they understood and plan a month of communication.</p><p>Seven self-paced modules include captioned teaching videos, a fillable workbook, a final project and a 14-case exam.</p>",
    priceNote: "One-time payment · one learner",
    checkoutUsd: 47,
    excludeFromMetaFeed: true,
    priceId: "6b12eb00594efff123e4eddb",
    checkout: { kind: "buy", href: "https://site.truthjblue.com/payment-link/6b12ebda21a48a3872d2c151", label: "Get Clear Message" },
    art: { kind: "plate", title: "Mindset Labs", accent: "Clear Message", variant: 2 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e9a2d46dcaf7f1b3cb8a",
    slug: "eloquence-workshop-09-neuroplasticity",
    collection: "courses-workbooks",
    order: 25,
    kicker: "Workshop 09 · self-study",
    tagline: "Test whether a rehearsed pitch helps you answer an unfamiliar question.",
    description: "<p>In Workshop 09 of From Evidence to Eloquence, compare an apprentice’s practiced pitch with their response to a new question. Use the case, learner workbook and five written prompts to design a one-week speaking practice plan with a delayed check.</p><p>This purchase opens Workshop 09 for one learner to study independently. A staffed Eastbank panel requires a separate arrangement.</p>",
    priceId: "6b11e9a5d46dcaf7f1b3cc01",
    checkoutUsd: 45,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/0c540c1d-935d-4560-97ec-dffb79bc2ac1", label: "Get Workshop 09" },
    art: { kind: "plate", title: "Eloquence 09", accent: "Neuroplasticity", variant: 3 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e9a1032426f2105f1a83",
    slug: "eloquence-all-nine-self-study-workshops",
    collection: "courses-workbooks",
    order: 26,
    kicker: "Nine workshops · self-study",
    tagline: "Practice judging evidence, making a decision and explaining it aloud across nine cases.",
    description: "<p>Work through all nine numbered From Evidence to Eloquence workshops in your own time. Begin with a briefing, then study epigenetics, geopolitics, cognitive bias, metacognition, procrastination, decision making, finance and economics, and neuroplasticity.</p><p>Each workshop includes a case, a speaking task and five written questions. One purchase opens the nine self-study workshops for one learner. The staffed Eastbank panel is a separate program.</p>",
    priceId: "6b11e9a69b551d009b2bdf7f",
    checkoutUsd: 179,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/0d102583-a453-42c4-befa-b45a483f6e0c", label: "Get all nine workshops" },
    art: { kind: "plate", title: "From Evidence", accent: "to Eloquence 01–09", variant: 1 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e97a032426f2105f169d",
    slug: "awakening-without-losing-your-mind",
    collection: "courses-workbooks",
    order: 27,
    kicker: "Four chapters · self-study",
    tagline: "Choose a grounding routine you can use after a change in perspective.",
    description: "<p>Practice recognizing an integration crisis, making room for the ego and staying grounded in ordinary life. Four chapters, a learner workbook and a case-based knowledge check guide your practice.</p>",
    priceId: "6b11e98121c294011dac7fce",
    checkoutUsd: 29,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/0ca0bb71-cca6-481a-8583-b07811247800", label: "Get the Awakening course" },
    art: { kind: "plate", title: "Awakening", accent: "Without Losing Your Mind", variant: 1 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b14cef2a33718cb71f95ee0",
    slug: "consciousness-in-the-age-of-ai",
    collection: "courses-workbooks",
    order: 28,
    kicker: "Written and video lessons · self-study",
    tagline: "Trace an AI-generated claim to its source and decide what you can responsibly share.",
    description: "<p>Use the written lessons and four captioned chapters to examine attention, evidence and the choices you make around AI. Practice checking a claim’s origin and missing context, then apply what you learned in an eight-case assessment.</p>",
    priceId: "6b14cef5351baf061da80642",
    checkoutUsd: 29,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/b9b199ea-7641-4fff-ba7f-77bb7deb2d1c", label: "Get Consciousness in the Age of AI" },
    art: { kind: "plate", title: "Consciousness", accent: "in the Age of AI", variant: 2 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e97b5d627486b1649c6c",
    slug: "energy-emotion-and-self-leadership",
    collection: "courses-workbooks",
    order: 29,
    kicker: "Four chapters · self-study",
    tagline: "Notice an emotional cue and choose a response you can practice.",
    description: "<p>Work through four guided chapters on the connection between a felt cue, your interpretation and your next action. Use the workbook to examine an everyday setback and test your response in the knowledge check.</p>",
    priceId: "6b11e983d46dcaf7f1b3c7b7",
    checkoutUsd: 29,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/ccf21817-fb08-41f8-96ac-55fc3a30ddca", label: "Get Energy and Self-Leadership" },
    art: { kind: "plate", title: "Energy, Emotion", accent: "and Self-Leadership", variant: 3 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e974d46dcaf7f1b3c623",
    slug: "raising-conscious-humans",
    collection: "courses-workbooks",
    order: 30,
    kicker: "Parenting course · self-study",
    tagline: "Practice a family conversation that names a feeling and leaves a meaningful choice to a child.",
    description: "<p>Use parenting scenarios, four guided chapters and a family workbook to model critical thinking, support emotional awareness and practice decisions together. An eight-case knowledge check lets you apply the ideas to a new situation.</p>",
    priceId: "6b11e977424aac86b5a102e2",
    checkoutUsd: 29,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/342149a0-5c39-4f2e-9c15-0847aba429af", label: "Get Raising Conscious Humans" },
    art: { kind: "plate", title: "Raising", accent: "Conscious Humans", variant: 1 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e97b5d627486b1649c67",
    slug: "the-end-of-outsourced-authority-self-study",
    collection: "courses-workbooks",
    order: 31,
    kicker: "Six-page Self-Study Edition",
    tagline: "Examine advice, document the evidence and make a decision you can explain.",
    description: "<p>This six-page Self-Study Edition guides you through the learner materials, four teaching chapters and an applied knowledge check. Practice deciding how much weight to give someone else’s advice and reviewing the outcome of your own choice.</p>",
    priceId: "6b11e982adefbf43264e9f11",
    checkoutUsd: 29,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/02fe1767-99f2-443b-a3d7-3997e82519c0", label: "Get the Authority Self-Study Edition" },
    art: { kind: "plate", title: "Authority", accent: "Self-Study Edition", variant: 2 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e985ecc43bb97a56c648",
    slug: "the-mystical-laws-made-simple",
    collection: "courses-workbooks",
    order: 32,
    kicker: "Four chapters · self-study",
    tagline: "Apply a spiritual principle to an everyday decision and record what you observe.",
    description: "<p>Four self-paced chapters connect mystical principles to ordinary choices. Use the workbook to try one principle in context, reflect on the result and apply your understanding in a case-based knowledge check.</p>",
    priceId: "6b11e989424aac86b5a1048e",
    checkoutUsd: 29,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/b9df4b4e-5aa9-431b-aef2-f0bc797d9c26", label: "Get The Mystical Laws Made Simple" },
    art: { kind: "plate", title: "The Mystical Laws", accent: "Made Simple", variant: 3 },
    steps: COURSE_STEPS,
  },
  {
    id: "6b11e97385489e9b5cf026b8",
    slug: "thrive-with-purpose",
    collection: "courses-workbooks",
    order: 33,
    kicker: "23 chapters · self-study",
    tagline: "Turn a personal priority into a practical goal and use a weekly review to adjust your next step.",
    description: "<p>Work through 23 guided chapters with worked examples and exercises. Use the learner workbook to connect a goal with a next action, review your results and apply the course to a 23-case assessment.</p>",
    priceId: "6b11e97650e0ed3fd5d4c818",
    checkoutUsd: 59,
    priceNote: "One-time payment · one learner",
    excludeFromMetaFeed: true,
    checkout: { kind: "buy", href: "https://truthjblue.app.clientclub.net/courses/offers/91f7918c-f77f-4be8-81a3-4ec2d3f05839", label: "Get Thrive with Purpose" },
    art: { kind: "plate", title: "Thrive", accent: "with Purpose", variant: 1 },
    steps: COURSE_STEPS,
  },

  // ── Programs & mentorship ───────────────────────────────────────────────
  {
    id: "6975840bb327c56c389e903b",
    collection: "programs-mentorship",
    order: 1,
    kicker: "12-week mentorship",
    tagline:
      "A guided twelve-week adventure through Identity, Purpose, Power, and Transformation — for those fully committed to their spiritual growth.",
    priceNote: "12 weeks · begins with an interview",
    checkout: { kind: "book", href: booking("I04z14pF1pX97tGFqMWH"), label: "Request an interview" },
    note: "Every mentorship begins with a conversation",
    art: { kind: "photo", position: "center" },
    steps: STEPS_BOOK,
  },
  {
    id: "698fb0e8b5e66112ca6e4a23",
    collection: "programs-mentorship",
    order: 2,
    kicker: "6-week intensive",
    tagline:
      "Six weeks of group coaching, Divine Blueprint mapping, and embodiment practice for purpose-driven leaders ready for the next step.",
    priceNote: "6 weeks · by application · payment plan available",
    checkout: { kind: "apply", href: form("lacusUojcMehUSAlo4ER"), label: "Apply for the Intensive" },
    note: "Short application · no obligation",
    art: { kind: "photo", position: "center 40%" },
    steps: STEPS_APPLY,
  },

  // ── Work with Jeremiah ──────────────────────────────────────────────────
  {
    id: "698fb04dfa4fc0dd1ef5c9b0",
    collection: "work-with-jeremiah",
    order: 1,
    slug: "deep-dive-call",
    kicker: "30-minute session",
    tagline: "Walk through your Inner Alignment Audit results together, and leave with the one place to begin.",
    priceNote: "30 minutes · paid as you book",
    checkout: { kind: "book", href: booking("3UdnVZdGVpvaiiRscsxR"), label: "Book your session" },
    note: "Choose a time · paid as you book",
    art: { kind: "plate", title: "Deep Dive", accent: "with Jeremiah", variant: 3 },
    description:
      "<p>A focused 30-minute session that goes through your Inner Alignment Audit results in depth. Together you’ll look at all four domains, name the primary lever, and leave with a clear first move for the next seven days.</p><p>Best taken alongside the Purpose Activation Toolkit, so the session lands on a plan you’re already working.</p>",
    steps: [
      "Choose a time that suits you on the calendar; payment is taken as you book.",
      "A confirmation arrives by email with the details of the call.",
      "Bring your Audit results — the session starts from them.",
    ],
  },
  {
    id: "698fc4bcb5e66117a871dfe1",
    collection: "work-with-jeremiah",
    order: 2,
    kicker: "Quarterly mastermind",
    tagline: "Twenty-five purpose-driven leaders, four intensives a year, and a room that holds you to your calling.",
    priceNote: "Limited to 25 members",
    checkout: { kind: "book", href: booking("Kd7Abr9dHslUyk5dw5V5"), label: "Request an interview" },
    note: "Begins with an application interview",
    art: { kind: "photo", position: "center 30%" },
    steps: STEPS_BOOK,
  },
  {
    id: "698fc4e193a5513ba83d5581",
    collection: "work-with-jeremiah",
    order: 3,
    kicker: "One-to-one",
    tagline: "Thirteen weekly sessions a quarter, direct access between them, and a program designed around you.",
    priceNote: "Limited to 8 clients",
    checkout: { kind: "book", href: booking("Bv3RgsvVaN0jcLm2oU3H"), label: "Book a discovery call" },
    note: "Discovery call · $20, paid as you book",
    art: { kind: "photo", position: "center 25%" },
    steps: STEPS_BOOK,
  },
  {
    id: "698fc5075e6a85c8105c04be",
    collection: "work-with-jeremiah",
    order: 4,
    kicker: "By invitation",
    tagline: "Co-creation at the highest level — joint ventures, shared platforms, and legacy work with at most three partners a year.",
    priceNote: "Maximum three partners a year",
    checkout: { kind: "book", href: booking("UKcFtiWbcDQZvZ0ODp7h"), label: "Request an exploration call" },
    note: "An exploration call to see whether it fits",
    art: { kind: "photo", position: "center 30%" },
    steps: STEPS_BOOK,
  },
];

export type BookMeta = { n: number; id: string; title: string; asin: string };

/** The Teachings of the Palace of Excellence — sold on Amazon (verified ASINs). */
export const BOOKS: BookMeta[] = [
  { n: 1, id: "6a9b43ff781b201d30e1a40b", title: "Discovering Your Purpose", asin: "B0DBNRCZ6W" },
  { n: 2, id: "6a9b44008b0f3acdde90f503", title: "Designing Your Life Plan", asin: "B0DBR6FMD1" },
  { n: 3, id: "6a9b4401781b201d30e1a421", title: "Mindset Mastery", asin: "B0DBR5HCV7" },
  { n: 4, id: "6a9b4402d25a64f62077eb9e", title: "Health and Wellness", asin: "B0DBTV7Z41" },
  { n: 5, id: "6a9b44034acc6c1e94574284", title: "Building Meaningful Relationships", asin: "B0DBTT4XTS" },
  { n: 6, id: "6a9b44043bda2fe47ba8e81d", title: "Career and Purpose", asin: "B0DBZ49GYY" },
  { n: 7, id: "6a9b4406d25a64f62077ebaa", title: "Financial Freedom", asin: "B0DC8J2875" },
  { n: 8, id: "6a9b440770cdb64b961de8f3", title: "Overcoming Challenges", asin: "B0DC98MVQB" },
  { n: 9, id: "6a9b44083bda2fe47ba8e833", title: "Spiritual Growth", asin: "B0DD5TL3TZ" },
  { n: 10, id: "6a9b440970cdb64b961de90c", title: "Creativity and Innovation", asin: "B0DD6NBWBS" },
  { n: 11, id: "6a9b440a4dd022c447c96cdd", title: "Purposeful Leadership", asin: "B0DD6MJHLK" },
  { n: 12, id: "6a9b440ba9aeb58c782b84e6", title: "Legacy and Impact", asin: "B0DD9ZGPHZ" },
];

export const amazonUrl = (asin: string) => `https://www.amazon.com/dp/${asin}`;

export const SERIES_TITLE = "The Teachings of the Palace of Excellence";
