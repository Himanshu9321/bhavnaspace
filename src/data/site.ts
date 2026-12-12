export const site = {
  name: 'Bhavna Space',
  tagline: 'Interiors shaped by light, material, and living.',
  descriptor: 'INTERIORS • FURNITURE • DECOR',
  concept: 'Quiet Luxury Meets Architectural Editorial',
  description:
    'Bhavna Space is an interior architecture and design studio serving Mumbai, Kalyan, and Dombivli — creating bespoke residential interiors, kitchens, tailored furniture, and thoughtful decor.',
  /** Primary homepage / brand SEO description with local intent. */
  seoDescription:
    'Interior designer in Kalyan, Dombivli & Mumbai — Bhavna Space creates bespoke residential interiors, kitchens, custom furniture and quiet luxury homes across the Mumbai Metropolitan Region.',
  url: 'https://bhavnaspace.com',
  whatsappNumber: '918652062395',
  phone: '+91 86520 62395',
  email: 'hello@bhavnaspace.com',
  studioEmail: 'connect@bhavnaspace.com',
  city: 'Mumbai',
  location: 'Mumbai, Maharashtra, India',
  /** Display line for service coverage — matches real project geography. */
  serviceAreaLabel: 'Mumbai · Kalyan · Dombivli · Thane',
  hours: 'Monday–Saturday, 10:00 AM–7:00 PM IST',
  instagram: 'https://www.instagram.com/bhavnaspace/',
  logo: '/images/logo.png',
  logoNavbar: '/images/logo-navbar.webp',
  ogImage: '/images/living-room-sunset-view.webp',
  locale: 'en_IN',
  geoRegion: 'IN-MH',
  geoPlacename: 'Mumbai, Kalyan, Dombivli',
} as const;

/** Cities / localities the studio serves — used in JSON-LD areaServed. */
export const serviceAreas = [
  { name: 'Kalyan', region: 'Maharashtra' },
  { name: 'Dombivli', region: 'Maharashtra', alternateName: 'Dombivali' },
  { name: 'Thane', region: 'Maharashtra' },
  { name: 'Mumbai', region: 'Maharashtra' },
  { name: 'Navi Mumbai', region: 'Maharashtra' },
] as const;

export const PROPERTY_TYPES = ['1 BHK', '2 BHK', '3 BHK', '3 BHK+'] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const quoteConfig = {
  delaySeconds: 15,
  dismissDays: 7,
  storageKey: 'bhavna_quote_popup_v2',
  sessionKey: 'bhavna_quote_session_v2',
} as const;

/** Build a WhatsApp deep link from the central number. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${site.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export const whatsappMessages = {
  freeQuote:
    'Hello Bhavna Space, I would like to get a free quotation for my space.',
  consultation:
    'Hello Bhavna Space, I would like to schedule an interior design consultation.',
  general:
    'Hello Bhavna Space, I would like to inquire about your interior architecture and furniture design services.',
  project:
    'Hello Bhavna Space, I would like to discuss an interior architecture project.',
} as const;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Furniture', href: '/furniture/' },
  { label: 'About', href: '/about/' },
  { label: 'Services', href: '/services/' },
  { label: 'Contact', href: '/contact/' },
] as const;
