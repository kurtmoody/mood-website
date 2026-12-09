/** Homepage copy (from the Figma homepage). Moves to the CMS later; the words are the same in every mood. */
export const NAV = [
  { label: "Work", href: "/work/" },
  { label: "About", href: "/about/" },
  { label: "Services", href: "/services/" },
  { label: "Let’s Talk", href: "/contact/" },
];

export const HERO = {
  title: "Set the mood.",
  tagline: "We help you find yours, and build everything around it.",
  primary: { label: "See the work", href: "/work/" },
  secondary: { label: "Start the project", href: "/contact/" },
};

/** Ticker band under the hero. */
export const TICKER = ["Brand Strategy", "Identity", "Social Media", "Content", "Video Production", "Paid Media"];

export const INTRO = {
  title: "We don’t over complicate things.",
  body: "We keep your brand sharp, your content on point, and your process smooth from start to finish with room to explore, evolve, and try new things along the way.",
  cta: { label: "View project", href: "/work/dean-gera/" },
  image: { src: "/home/drinks.jpg", alt: "Two women toasting with cocktails in a bar", w: 662, h: 389 },
};

/**
 * Services cards. Card copy comes from the earlier build's service content (Figma repeats placeholder copy).
 * Card images are the Figma placeholder (Everly business cards) until real work images are supplied.
 * `details` only where real copy exists (Figma's Branding Strategy pop-up); the rest link to the service page.
 */
export interface Service { slug: string; title: string; blurb: string; lead: string; details?: { title: string; text: string }[]; href: string }
export const SERVICES: Service[] = [
  {
    slug: "branding-strategy", title: "Branding Strategy", href: "/services/branding/",
    blurb: "Positioning, naming and a clear idea of what your brand stands for, before a single pixel gets designed.",
    lead: "We build identities that stick. From a first logo to a full rebrand, we shape how your brand looks, sounds and feels, and we make sure it holds up everywhere it shows up.",
    details: [
      { title: "Brand Strategy", text: "We start by figuring out what your brand actually stands for (audience, positioning, personality) before a single pixel gets designed. Everything else builds on this." },
      { title: "Logo Design", text: "A logo that works small, big, in colour, in black and white, at a glance. We design marks that are distinctive, versatile, and built to last." },
      { title: "Rebrands", text: "Outgrown your current look? We take existing brands and give them a new direction with a new identity and new energy." },
      { title: "Brand Guidelines", text: "So your brand doesn't fall apart the moment someone else touches it. Clear, practical guidelines your team and partners can actually use." },
    ],
  },
  {
    slug: "identity", title: "Identity", href: "/services/branding/",
    blurb: "Logos and full identity systems that make a business instantly recognisable.",
    lead: "We build identities that stick. From a first logo to a full rebrand, we shape how your brand looks, sounds and feels, and we make sure it holds up everywhere it shows up.",
  },
  {
    slug: "social-content", title: "Social Content", href: "/services/social-media/",
    blurb: "Monthly content, community management and reporting for brands that need to show up consistently.",
    lead: "Monthly content, community management and reporting for brands that need to show up consistently.",
  },
  {
    slug: "video", title: "Video", href: "/services/video-production/",
    blurb: "Reels, campaign films and shoots planned around where the video will run and what it needs to do.",
    lead: "Reels, campaign films and shoots planned around where the video will run and what it needs to do.",
  },
  {
    slug: "paid-media", title: "Paid Media", href: "/services/paid-media/",
    blurb: "Google, Meta and LinkedIn campaigns built around cost per lead and return on spend.",
    lead: "Google, Meta and LinkedIn campaigns built around cost per lead and return on spend.",
  },
  {
    slug: "websites", title: "Websites", href: "/services/web-design/",
    blurb: "Fast, considered sites designed to turn visitors into enquiries and sales.",
    lead: "Fast, considered sites designed to turn visitors into enquiries and sales.",
  },
];
export const SERVICE_IMAGE = { src: "/home/everly.jpg", alt: "", w: 299, h: 292 };

export const FEATURED = {
  title: "A warmer identity across salons",
  client: "Dean Gera Salons",
  href: "/work/dean-gera/",
  image: { src: "/home/dg-laptop.jpg", alt: "The Dean Gera Salons website on a laptop", w: 1440, h: 744 },
};

export const CLIENTS_TITLE = "Join the brands that trust our vision";
/** Client logos, cut from the Figma frame (1x). Replace with the clients' vector logos before launch. */
const LOGO_SIZES: Record<string, [number, number]> = { "4strength": [137, 29], "aventis": [126, 34], "botanical-rooftop": [128, 77], "cult-rhea": [130, 33], "dayone": [125, 32], "dean-gera": [147, 35], "firetech": [103, 35], "gdn-ventures": [115, 67], "jeremy-gingell": [135, 50], "ligi-ai": [102, 43], "malta-polo-club": [145, 68], "malta-property-show": [150, 44], "misco": [100, 24], "pro-limestone": [155, 33], "propjeta-malta": [128, 49], "sara-paris": [151, 65], "solar-solutions": [133, 41], "valentina-hotel": [104, 91], "vouch": [165, 48] };
export const CLIENTS = [
  ["4strength", "4Strength"], ["aventis", "Aventis"], ["cult-rhea", "Cult Rhea"], ["dayone", "Dayone"], ["dean-gera", "Dean Gera Salons"],
  ["firetech", "Firetech"], ["gdn-ventures", "GDN Ventures"], ["jeremy-gingell", "Jeremy Gingell"], ["ligi-ai", "ligi.ai"], ["malta-polo-club", "Malta Polo Club"],
  ["malta-property-show", "Malta Property Show"], ["misco", "Misco"], ["pro-limestone", "Pro Limestone"], ["propjeta-malta", "Propjetà Malta"], ["sara-paris", "Sara Paris"],
  ["solar-solutions", "Solar Solutions"], ["botanical-rooftop", "The Botanical Rooftop"], ["valentina-hotel", "Valentina Hotel"], ["vouch", "Vouch"],
].map(([slug, name]) => ({ slug, name, src: `/home/clients/${slug}.png`, w: LOGO_SIZES[slug][0], h: LOGO_SIZES[slug][1] }));


export const METHOD = {
  title: "Our Method",
  steps: [
    { name: "Listen", text: "We start with your numbers, your customers and your competitors, and agree what success looks like before anything is designed." },
    { name: "Shape", text: "Strategy turns into a clear position, a message and a plan for where it will be seen, so creative work has a job to do." },
    { name: "Make", text: "Identity, content, video and websites produced in-house by the same team that wrote the strategy, which keeps the idea intact all the way through." },
    { name: "Measure", text: "Campaigns are tracked against the targets set at the start, and we report what moved, what didn't and what we are changing next." },
  ],
};

/** Selected work. Titles follow Figma; every image is the Dean Gera signage placeholder until real images arrive. */
export const WORK = {
  title: "Selected work",
  all: { label: "See all the work", href: "/work/" },
  projects: [
    { title: "Dean Gera Salons", client: "Dean Gera", href: "/work/dean-gera/", size: "tall" },
    { title: "Malta Budget Insights", client: "NM Group", href: "/work/", size: "wide" },
    { title: "Misco", client: "Misco", href: "/work/misco/", size: "full" },
  ],
  image: { src: "/home/dg-signage.jpg", alt: "Dean Gera Salons signage on a sunlit wall", w: 1181, h: 527 },
};

/** Footer. Social handles come from the earlier build and were never confirmed. */
export const FOOTER = {
  cols: [
    { title: "Change your mood", links: [{ label: "Contact", href: "/contact/" }, { label: "Careers", href: "/careers/" }] },
    { title: "Follow our socials", links: [
      { label: "Linkedin", href: "https://www.linkedin.com/company/mood-malta/" },
      { label: "Instagram", href: "https://www.instagram.com/mood.malta/" },
      { label: "Facebook", href: "https://www.facebook.com/mood.malta/" },
    ] },
  ],
  email: "info@mood.mt",
  phone: "+356 9991 1386",
  address: ["New Street off", "Regional Road,", "Msida, MSD 1111,", "Malta"],
  legal: [{ label: "Privacy", href: "/privacy/" }, { label: "Cookies", href: "/cookies/" }],
};
