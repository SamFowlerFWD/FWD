// Every service FWD sells, and every price the site shows, in one place.
// Change a number in PRICES and the menu, homepage, services and pricing pages,
// service pages, hub pages, llms.txt and Google's structured data all follow.
// Blog posts are dated articles and still carry their own prices.

import type { ServiceKey } from './taxonomy';

export const PRICES = {
  websites: { starter: 299, professional: 799, bespoke: 1999, typicalTo: 2500 },
  automation: { simple: 799, typicalFrom: 1500, complex: 3000 },
  apps: { smaller: 1299, typicalFrom: 2000, larger: 5000 },
  ai: { oneToOne: 299, workshop: 499, support: 99 },
  // Monthly plans, in two tracks: sole traders, and established firms with staff.
  monthly: {
    essential: { setup: 299, monthly: 29 },
    allIn: 39,
    booked: 49,
    bronze: 195,
    silver: 395,
    gold: 695,
    staffAi: { setup: 1950, monthly: 450 },
    saleable: 950,
  },
} as const;

/** The lowest monthly price on the site. */
export const MONTHLY_FROM = PRICES.monthly.essential.monthly;

/** Minimum term, in months, for the sole trader plans with nothing upfront. */
export const SOLO_TERM_MONTHS = 12;

/** Payment plans are offered on projects over this amount. */
export const PAYMENT_PLANS_OVER = 2000;

/** 1299 -> "£1,299" */
export const gbp = (amount: number) => `£${amount.toLocaleString('en-GB')}`;

export interface Service {
  key: ServiceKey;
  /** Short tag used on project and blog cards, e.g. "Websites". */
  label: string;
  /** Full name: menu, footer, services page, related links. */
  name: string;
  /** Shorter name for tight spaces: homepage cards, pricing page. */
  shortName: string;
  href: string;
  icon: string;
  /** Lowest price. */
  from: number;
  monthly?: boolean;
  /** One line under the name in the menu. */
  menuText: string;
  /** Homepage card. */
  homeText: string;
  /** Services page card. */
  summary: string;
  highlights: string[];
  /** Pricing page card. */
  pricingText: string;
  /** Business schema offer catalog. */
  schemaDescription: string;
}

export const SERVICES: Record<ServiceKey, Service> = {
  websites: {
    key: 'websites',
    label: 'Websites',
    name: 'Web Design',
    shortName: 'Web Design',
    href: '/services/professional-websites',
    icon: '🌐',
    from: PRICES.websites.starter,
    menuText: 'Fast websites for Norfolk and UK businesses',
    homeText: 'Fast, mobile-friendly websites for Norwich and Norfolk businesses, built in 2 to 3 weeks. SEO-ready from day one.',
    summary: 'Fast, mobile-friendly websites that represent your business well. Built in 2 to 3 weeks, SEO-ready from day one. Pay once and own it outright, or pay monthly with nothing upfront.',
    highlights: ['Mobile responsive', 'SEO optimised', 'Fast loading', 'Easy to update'],
    pricingText: 'Clean, fast, mobile-friendly sites that represent your business well.',
    schemaDescription: 'Fast, mobile-friendly, SEO-optimised websites for businesses in Norwich, Norfolk and the UK',
  },
  automation: {
    key: 'automation',
    label: 'Automation',
    name: 'Business Process Automation',
    shortName: 'Business Automation',
    href: '/services/business-process-automation',
    icon: '⚡',
    from: PRICES.automation.simple,
    menuText: 'Turn 40-hour weeks into 4-hour oversight',
    homeText: 'Automate invoicing, emails, data entry and scheduling. Let technology handle the routine.',
    summary: 'Automate the repetitive tasks that eat into your day. Invoicing, emails, data entry, and scheduling. Let technology handle the routine work.',
    highlights: ['Invoice & data processing', 'Email automation', 'Workflow integration', 'Works with your existing tools'],
    pricingText: 'Automate repetitive tasks like invoicing, emails, and data entry.',
    schemaDescription: 'Automate repetitive business tasks including invoicing, emails, data entry and scheduling',
  },
  apps: {
    key: 'apps',
    label: 'Apps',
    name: 'Custom App Development',
    shortName: 'Custom Apps',
    href: '/services/custom-app-development',
    icon: '📱',
    from: PRICES.apps.smaller,
    menuText: 'Bespoke apps for your business',
    homeText: 'Booking systems, dashboards, internal tools. Built around your specific needs.',
    summary: 'Bespoke web and mobile applications built to solve your specific business problems. Booking systems, dashboards, and internal tools.',
    highlights: ['Web & mobile apps', 'Booking systems', 'Business dashboards', 'API development'],
    pricingText: 'Bespoke software built around your specific business needs.',
    schemaDescription: 'Bespoke web and mobile applications including booking systems, dashboards and internal tools',
  },
  // The 'hosting' key now stands for the monthly plans, which include hosting.
  // Projects are still tagged 'hosting' where Sam hosts the site.
  hosting: {
    key: 'hosting',
    label: 'Hosting',
    name: 'Monthly Plans',
    shortName: 'Monthly Plans',
    href: '/pricing#monthly',
    icon: '📅',
    from: MONTHLY_FROM,
    monthly: true,
    menuText: 'Your website and Google looked after, monthly',
    homeText: 'A website, hosting and your Google profile looked after for one monthly price. Plans for sole traders and for established firms with staff.',
    summary: 'One monthly price for your website, hosting, updates and Google profile. Sole traders can start with nothing upfront. Established firms can add lead capture, bookings, SEO and automation.',
    highlights: ['Hosting and security', 'Updates included', 'Google profile care', 'Plans for every size'],
    pricingText: 'Your website, hosting and Google profile looked after for one monthly price.',
    schemaDescription: 'Monthly website, hosting, Google Business Profile, booking and automation plans for sole traders and established businesses',
  },
  ai: {
    key: 'ai',
    label: 'AI',
    name: 'AI Training',
    shortName: 'AI Training',
    href: '/services/ai-training',
    icon: '🤖',
    from: PRICES.ai.oneToOne,
    menuText: 'Learn to use AI tools properly',
    homeText: 'Learn to use ChatGPT, Claude and AI tools properly. Hands-on training for your team.',
    summary: 'Learn to use ChatGPT, Claude, and AI tools properly. Hands-on training tailored to your actual workflows, not generic tips.',
    highlights: ['1-to-1 sessions', 'Team workshops', 'Ongoing support', 'Practical, not theoretical'],
    pricingText: 'Hands-on training for ChatGPT, Claude, and other AI tools.',
    schemaDescription: 'Hands-on AI training for businesses in Norwich, Norfolk and across the UK',
  },
};

/** The order services appear in lists across the site. */
export const SERVICE_ORDER: ServiceKey[] = ['websites', 'automation', 'apps', 'hosting', 'ai'];

export const serviceList = (order: ServiceKey[] = SERVICE_ORDER) => order.map(key => SERVICES[key]);

/** "From £299", "From £20/month" (or "From £20/mo" when short). */
export const fromPrice = (service: Service, short = false) =>
  `From ${gbp(service.from)}${service.monthly ? (short ? '/mo' : '/month') : ''}`;

export type TrackId = 'solo' | 'sme';

export interface Plan {
  id: string;
  name: string;
  /** Monthly fee. */
  monthly: number;
  /** One-off setup fee, if there is one. */
  setup?: number;
  /** Shown under the price, e.g. "Nothing upfront, 12 month term". */
  terms: string;
  bestFor: string;
  /** What spending this gets them, in plain words. */
  unlock: string;
  includes: string[];
  /** Badge on the card, e.g. "Most popular". */
  badge?: string;
}

export interface Track {
  id: TrackId;
  label: string;
  /** The button people press to pick this track. */
  choice: string;
  heading: string;
  intro: string;
  plans: Plan[];
  /** Specialist packages shown under the main plans. */
  packages?: Plan[];
  footnote: string;
}

const M = PRICES.monthly;
const SOLO_TERMS = `Nothing upfront, ${SOLO_TERM_MONTHS} month term`;
const SME_TERMS = 'Nothing upfront, term agreed before we start';

export const TRACKS: Record<TrackId, Track> = {
  solo: {
    id: 'solo',
    label: 'Sole traders',
    choice: 'Just me, or me and one other',
    heading: 'For sole traders and small local trades',
    intro: 'Groomers, barbers, salons, plumbers, electricians, plasterers, cleaners and cafes across Norfolk and Suffolk. A proper website and Google presence for less than a tank of fuel a month.',
    plans: [
      {
        id: 'essential',
        name: 'Essential',
        monthly: M.essential.monthly,
        setup: M.essential.setup,
        terms: `${gbp(M.essential.setup)} to build, then ${gbp(M.essential.monthly)} a month`,
        bestFor: 'You are happy to pay once for the build and keep the monthly cost as low as possible.',
        unlock: 'One extra local job a month covers it several times over.',
        includes: [
          'A mobile-friendly website built for your trade and the towns you cover',
          'Hosting, security and backups',
          'Small edits to your details, photos and services',
          'Google Business Profile care',
        ],
      },
      {
        id: 'all-in',
        name: 'All-In',
        monthly: M.allIn,
        terms: SOLO_TERMS,
        bestFor: 'You would rather not pay anything upfront.',
        unlock: 'A proper website that brings enquiries straight to you, with nothing to find upfront.',
        includes: [
          'Your website built and hosted, with nothing to pay upfront',
          'Updates when your details, photos or services change',
          'Google Business Profile set up and kept up to date',
        ],
        badge: 'Most popular',
      },
      {
        id: 'booked',
        name: 'Booked',
        monthly: M.booked,
        terms: SOLO_TERMS,
        bestFor: 'You take bookings, or you miss calls while you are working.',
        unlock: `Fewer missed calls and more Google reviews, for ${gbp(M.booked - M.allIn)} a month more than All-In.`,
        includes: [
          'Everything in All-In',
          'Online booking or enquiry form, so customers can book or send job details at any time',
          'An automatic Google review request after each job or appointment',
        ],
        badge: 'Best for booked trades',
      },
    ],
    footnote: `Rather not pay monthly? A one-off website starts at ${gbp(PRICES.websites.starter)}, and it is yours outright.`,
  },
  sme: {
    id: 'sme',
    label: 'Established firms',
    choice: 'A business with staff',
    heading: 'For established Norfolk and Suffolk firms',
    intro: 'Engineering and manufacturing firms, multi-van trades, construction, rural and equestrian businesses. A monthly partner for your website, enquiries and admin, priced on what it brings back.',
    plans: [
      {
        id: 'bronze',
        name: 'Bronze',
        monthly: M.bronze,
        terms: SME_TERMS,
        bestFor: 'Your website is out of date, insecure or awkward on a phone.',
        unlock: 'A site buyers trust when they check you out, turning trade and B2B searches into quote requests.',
        includes: [
          'A professional website built around your services and area',
          'Local and sector SEO groundwork',
          'Google Business Profile care',
          'Hosting and security updates',
          'A monthly performance report',
        ],
      },
      {
        id: 'silver',
        name: 'Silver',
        monthly: M.silver,
        terms: SME_TERMS,
        bestFor: 'Enquiries, bookings and quotes still come in by phone and email.',
        unlock: 'Every enquiry captured and followed up, and customer details never typed twice.',
        includes: [
          'Everything in Bronze',
          'Proper enquiry capture, plus online booking or quote requests',
          'Connected to your customer records, so details go in once',
          'Automatic Google review requests',
          'Ongoing work to bring in more enquiries',
        ],
        badge: 'Most popular',
      },
      {
        id: 'gold',
        name: 'Gold',
        monthly: M.gold,
        terms: SME_TERMS,
        bestFor: 'You want a steady flow of new enquiries and less admin.',
        unlock: 'More of the searches that turn into work, and hours of office admin handed to automation.',
        includes: [
          'Everything in Silver',
          'Ongoing SEO for the searches that bring in paying work',
          'Custom automations and AI tools for your team',
          'A monthly growth review with Sam',
        ],
      },
    ],
    packages: [
      {
        id: 'staff-ai',
        name: 'Staff AI Helpers and Admin Automation',
        monthly: M.staffAi.monthly,
        setup: M.staffAi.setup,
        terms: `${gbp(M.staffAi.setup)} to set up, then ${gbp(M.staffAi.monthly)} a month`,
        bestFor: 'Your office team spends hours on quotes, inboxes, job sheets, chasing suppliers and paperwork.',
        unlock: 'Hours back every week for each person in the office.',
        includes: [
          'A look at how your office work actually flows',
          '4 to 6 practical AI helpers and automations',
          'Plain-English handover for your staff',
          'Monthly upkeep, plus one new automation every month',
        ],
      },
      {
        id: 'saleable',
        name: 'Make Your Business Saleable',
        monthly: M.saleable,
        terms: SME_TERMS,
        bestFor: 'You are planning to step back, hand over or sell in the next few years.',
        unlock: 'A business that runs on systems a buyer or manager can pick up, not on what is in your head.',
        includes: [
          'A modern website',
          'A customer database you own',
          'An online enquiry pipeline',
          'Quoting and invoicing set up to hand over',
          'Your digital processes written down',
          'A monthly dashboard of the numbers that matter',
        ],
      },
    ],
    footnote: 'We agree exactly what is included, the monthly fee and the minimum term before any work starts.',
  },
};

export const TRACK_ORDER: TrackId[] = ['solo', 'sme'];

/** Every plan, for structured data and lookups. */
export const allPlans = (): Plan[] =>
  TRACK_ORDER.flatMap(id => [...TRACKS[id].plans, ...(TRACKS[id].packages ?? [])]);

export const planById = (id: string) => allPlans().find(plan => plan.id === id);

/** Real results, shown alongside the plans for established firms. */
export const PROOF_POINTS = [
  { client: 'Fakenham Dog Field', result: 'Bookings, payments and gate codes run themselves, with nobody on site', href: '/blog/building-fakenham-dog-field' },
  { client: 'Millers Fitness', result: 'Page one on Google in the UK for "used gym equipment"', href: '/work' },
  { client: 'Horsebox hire software', result: 'Deposits and hire agreements handled automatically', href: '/blog/horsebox-hire-deposits-and-agreements' },
];

export const PAY_MONTHLY = {
  heading: 'Pay Monthly',
  intro: 'One monthly price for your website, hosting and Google presence. Pick the one that fits the size of your business.',
  whatsapp: "Hi Sam, I'm interested in a monthly plan.",
  ownership: 'Your domain, content and customer details are always yours.',
};
