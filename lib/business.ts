export const business = {
  name: "Centurion Business Machines",
  since: 1978,
  phone: "(518) 458-9665",
  phoneHref: "tel:+15184589665",
  email: "Sales@centurionbusiness.com",
  fax: "(518) 458-9159",
  street: "1252 Central Avenue",
  city: "Albany",
  state: "NY",
  zip: "12205",
  area: "Capital District",
  hours: [
    { days: "Monday–Thursday", time: "9:00 AM–5:00 PM" },
    { days: "Friday", time: "9:00 AM–4:30 PM" },
  ],
  directions:
    "https://www.google.com/maps/search/?api=1&query=1252+Central+Avenue+Albany+NY+12205",
};

const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (vercelHost ? "https://" + vercelHost : "http://localhost:3000"),
);
export const indexable = process.env.SITE_INDEXABLE === "true";

export const photos = {
  homepage: {
    src: "/images/centurion-home-copier.webp",
    alt: "Canon multifunction copier beside office windows",
  },
  equipment: {
    src: "/images/office.webp",
    alt: "Commercial multifunction copier in a light-filled office",
  },
  technician: {
    src: "/images/service.webp",
    alt: "Technician servicing a commercial multifunction printer",
  },
  typewriter: {
    src: "/images/heritage.webp",
    alt: "Hands adjusting a vintage typewriter on a workbench",
  },
} as const;

export const pages = {
  home: {
    title: "Copier Sales, Rentals & Repair in Albany, NY",
    description:
      "Family-owned office equipment sales, leasing, rentals and repair in Albany and the Capital District since 1978.",
  },
  equipment: {
    title: "Office Equipment Sales & Leasing in Albany, NY",
    description:
      "Explore new and used copiers, multifunction printers and office equipment, with local delivery, installation and training.",
  },
  service: {
    title: "Copier, Printer & Typewriter Repair in Albany, NY",
    description:
      "Request on-site or in-shop copier, printer, typewriter and office equipment repair in the Capital District.",
  },
  rentals: {
    title: "Copier & Printer Rentals in Albany, NY",
    description:
      "Ask about daily, monthly and long-term office equipment rentals for events, job sites and temporary offices.",
  },
  about: {
    title: "About Centurion Business Machines",
    description:
      "Meet Albany’s family-owned office equipment dealer and repair shop, serving the Capital District since 1978.",
  },
  contact: {
    title: "Contact Our Albany Office",
    description:
      "Find Centurion Business Machines on Central Avenue in Albany, NY. Call, get directions or send a general inquiry.",
  },
  "request-service": {
    title: "Request Office Equipment Repair",
    description:
      "Tell our Albany service team what equipment needs repair and whether you would prefer on-site or in-shop service.",
  },
  "request-quote": {
    title: "Request an Equipment Quote",
    description:
      "Ask about buying, leasing or renting office equipment in the Albany Capital District.",
  },
  privacy: {
    title: "Privacy Policy",
    description:
      "How Centurion Business Machines uses information submitted through this website.",
  },
} as const;

export type Page = keyof typeof pages;
export const pageKeys = Object.keys(pages) as Page[];

export function pagePath(page: Page) {
  return page === "home" ? "/" : "/" + page;
}

export const nav = [
  { page: "home", label: "Home" },
  { page: "equipment", label: "Equipment" },
  { page: "service", label: "Service & Repair" },
  { page: "rentals", label: "Rentals" },
  { page: "about", label: "About" },
  { page: "contact", label: "Contact" },
] as const;

export const equipment = [
  {
    title: "Copiers & multifunction printers",
    items:
      "Black-and-white and color copiers, networked multifunction devices, laser printers and production printers.",
  },
  {
    title: "Scanning & document handling",
    items: "Scanners, fax machines, letter folders and paper shredders.",
  },
  {
    title: "Specialty office machines",
    items: "Time clocks, calculators, typewriters and other office machines.",
  },
];

export const equipmentChoices = [
  "Copier",
  "Multifunction printer",
  "Laser printer",
  "Production printer",
  "Scanner",
  "Fax machine",
  "Letter folder",
  "Paper shredder",
  "Time clock",
  "Typewriter",
  "Calculator",
  "Other or unsure",
];
