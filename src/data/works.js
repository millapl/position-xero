// Single source for the carousel (3D) and the project texts (DOM).
// Projects and screenshots as on positionxero.com/experience (images in /public/img/works/).
export const WORKS = [
  {
    image: '/img/works/cognexa.webp',
    accent: '#081e59',
    result: 'AI systems',
    type: 'Automation + custom builds',
    name: 'Cognexa',
    text: 'Our own AI company: the automation and custom AI builds behind the AI-search work that ships with every engagement here.',
    tags: ['automation', 'ai-search', 'custom-ai'],
  },
  {
    image: '/img/works/kv-01.webp',
    accent: '#612717',
    result: 'Online quotes',
    type: 'Configurator + paid search',
    name: 'Tiny Homes SA',
    text: 'Prefab homes specced, priced and enquired for without a showroom visit.',
    tags: ['lead-gen', 'e-commerce', 'paid-ads'],
  },
  {
    image: '/img/works/otaku-kulture.webp',
    accent: '#5a1a2e',
    result: 'Online orders',
    type: 'Store + social demand',
    name: 'Otaku Kulture',
    text: 'Anime and car-culture merch sold to a fandom that scrolls first and checks out fast.',
    tags: ['e-commerce', 'paid-ads', 'seo'],
  },
  {
    image: '/img/works/cajee-botes.webp',
    accent: '#c154ba',
    result: 'WhatsApp bookings',
    type: 'Local SEO + booking',
    name: 'Cajee Botes',
    text: 'Orthotics, prosthetics and compression care: assessments booked on WhatsApp, found locally.',
    tags: ['healthcare', 'local-seo', 'booking'],
  },
  {
    image: '/img/works/vital-socks.webp',
    accent: '#0063c5',
    result: 'Online store',
    type: 'Custom Shopify + SEO',
    name: 'Vital Socks',
    text: 'Compression socks for nurses, runners and long office days, with a fit finder that sizes every pair by the ankle.',
    tags: ['e-commerce', 'web-design', 'seo'],
  },
  {
    image: '/img/works/austek-engineering.webp',
    accent: '#002859',
    result: 'Quote requests',
    type: 'Industrial site + local SEO',
    name: 'Austek Engineering',
    text: 'Coded welding and stainless steel fabrication for Gauteng’s production plants, with every service set out and a quote request one click away.',
    tags: ['industrial', 'web-design', 'local-seo'],
  },
  {
    image: '/img/works/peak-leads.webp',
    accent: '#001c59',
    result: 'Booked calls',
    type: '3D site + SEO',
    name: 'Peak Leads',
    text: 'Lead generation for South African trades: a scroll-driven 3D site, a page for every service and a call booking flow.',
    tags: ['lead-gen', 'web-design', 'seo'],
  },
];

/**
 * Maps the `works` runway progress to a fractional project index (0 … n-1).
 * Each project rests in front for a while before the carousel turns to the next one.
 */
export function focusAt(progress, reducedMotion = false) {
  const t = Math.min(1, Math.max(0, (progress - 0.06) / 0.88)) * (WORKS.length - 1);
  if (reducedMotion) return Math.round(t);

  const index = Math.floor(t);
  const k = Math.min(1, Math.max(0, (t - index - 0.2) / 0.6));
  return index + k * k * (3 - 2 * k);
}

/** Progress of the `works` runway at which project i rests in front (see focusAt). */
export const WORK_STOPS = WORKS.map((_, i) => 0.06 + (0.88 * i) / (WORKS.length - 1));
