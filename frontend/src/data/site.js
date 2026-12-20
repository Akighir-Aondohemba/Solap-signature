/**
 * Brand constants. Items marked TODO must be confirmed by Solap Signature before launch:
 * nothing here should be published as fact until it has been checked.
 */
/** GitHub Pages edition: no PHP backend, sample data bundled, enquiries go to WhatsApp. */
export const STATIC_MODE = import.meta.env.VITE_STATIC === 'true';
/** The static preview carries sample listings, so it stays out of search engines unless enabled. */
export const ALLOW_INDEXING = !STATIC_MODE || import.meta.env.VITE_ALLOW_INDEXING === 'true';
const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
/**
 * Sample content (team, testimonials, unset social links) shows on the preview site so you can
 * see where real content goes. It is hidden on the live, indexed site until replaced.
 */
export const SHOW_SAMPLES = import.meta.env.VITE_SHOW_SAMPLES ? import.meta.env.VITE_SHOW_SAMPLES === 'true' : !ALLOW_INDEXING;
const ENV = import.meta.env;

/** Prefix root-relative asset paths ("/images/x.svg") with the deploy base path (e.g. /Solap-signature). */
/** True for the illustrative stock photos, which carry an "Illustrative image" tag on the site. */
export const isStockImage = (src) => typeof src === 'string' && src.includes('/images/stock/');

export const assetUrl = (path) => (typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') ? BASE + path : path);

export const SITE = {
  name: 'Solap Signature',
  legalName: 'Solap Signature Properties Limited',
  url: (import.meta.env.VITE_SITE_URL || 'https://www.solapsignature.com').replace(/\/$/, ''),
  tagline: 'Verified luxury real estate in Abuja',
  defaultDescription:
    'Solap Signature develops and sells verified luxury homes and land in Abuja, with title documents open for inspection, flexible payment plans and dated construction updates.',
  defaultOgImage: '/images/og-default.png',
  // Head office in Abuja, where all Solap Signature estates are.
  offices: [{ city: 'Abuja', label: 'Head office', address: 'No. 50, Mambolo Street, Wuse Zone 2, Abuja, FCT' }],
  address: { street: 'No. 50, Mambolo Street, Wuse Zone 2', locality: 'Abuja', region: 'FCT', country: 'NG' },
  rcNumber: '1994384', // CAC Certificate of Incorporation
  scumlNumber: 'SC321800705', // SCUML Certificate of Registration
  hours: 'Mon–Sat, 8:00am – 6:00pm WAT',
  officePhoto: '/images/placeholders/office.svg', // replace with a real photo of your office
  // Solap Signature's social profiles (shown in the footer, mobile menu, About page and structured data).
  // Empty = hidden. Repository variables (INSTAGRAM_URL, FACEBOOK_URL, …) override these on GitHub Pages.
  social: {
    instagram: ENV.VITE_INSTAGRAM_URL || 'https://www.instagram.com/solapsignature',
    facebook: ENV.VITE_FACEBOOK_URL || 'https://www.facebook.com/share/1KtTrnBG3a/',
    x: ENV.VITE_X_URL || 'https://x.com/solapgroup',
    linkedin: ENV.VITE_LINKEDIN_URL || '',
    youtube: ENV.VITE_YOUTUBE_URL || 'https://www.youtube.com/@solapsignature',
    tiktok: ENV.VITE_TIKTOK_URL || 'https://www.tiktok.com/@solapsignature',
  },
};

export const SOCIAL_LABELS = { instagram: 'Instagram', facebook: 'Facebook', x: 'X (Twitter)', linkedin: 'LinkedIn', youtube: 'YouTube', tiktok: 'TikTok' };
export const isPlaceholderUrl = (url) => !url || url.includes('your-handle');
/** [key, url] pairs to display: real links always, placeholders only while samples are shown. */
export const socialLinks = () =>
  Object.entries(SITE.social).filter(([, url]) => url && (SHOW_SAMPLES || !isPlaceholderUrl(url)));

/**
 * Real testimonials only, with the buyer's written permission. Sections stay hidden while empty.
 * Example: { quote: '…', name: 'Ada O.', detail: 'Diaspora buyer, London · Guzape Hills Terraces', video_url: '' }
 */
export const TESTIMONIALS = [
  // SAMPLES (sample: true) — shown on the preview only. Replace with real, permitted testimonials and delete these.
  { sample: true, quote: 'Your buyer’s testimonial goes here: what they bought, why they trusted Solap, and how the process went.', name: 'Buyer name', detail: 'Diaspora buyer, London · Property name', photo: '/images/placeholders/avatar.svg' },
  { sample: true, quote: 'A second testimonial, ideally about the inspection, documentation or handover experience.', name: 'Buyer name', detail: 'Investor, Abuja · Property name', photo: '/images/placeholders/avatar.svg' },
  { sample: true, quote: 'A third testimonial. Short video testimonials work even better: add a YouTube link as video_url.', name: 'Buyer name', detail: 'Home owner, Abuja · Property name', photo: '/images/placeholders/avatar.svg' },
];

/**
 * Leadership / team shown on the About page (hidden while empty).
 * Example: { name: 'Full Name', role: 'Managing Director', photo: '/images/team/name.jpg', bio: '…' }
 */
export const TEAM = [
  // SAMPLES (sample: true) — shown on the preview only. Replace with your real leadership and delete these.
  { sample: true, name: 'Full name', role: 'Managing Director / CEO', photo: '/images/placeholders/avatar.svg', bio: 'Short bio: background, years in real estate, what they oversee.' },
  { sample: true, name: 'Full name', role: 'Head of Sales', photo: '/images/placeholders/avatar.svg', bio: 'Short bio and the buyers they look after.' },
  { sample: true, name: 'Full name', role: 'Head of Projects / Engineering', photo: '/images/placeholders/avatar.svg', bio: 'Short bio: qualifications and projects delivered.' },
  { sample: true, name: 'Full name', role: 'Legal & Documentation', photo: '/images/placeholders/avatar.svg', bio: 'Short bio: how they handle titles and documentation.' },
];

/** Entries to display: real ones always, samples only on the preview site. */
export const visible = (list) => list.filter((x) => !x.sample || SHOW_SAMPLES);

// Solap Signature operates in Abuja only. Keyed by city so filters and links (?city=Abuja) keep working.
export const CITIES = {
  Abuja: ['Maitama', 'Guzape', 'Katampe Extension', 'Kaura', 'Dakwo', 'Lugbe', 'Apo', 'Kuje'],
};
export const DISTRICTS = CITIES.Abuja;

/**
 * Company certificates shown on the home, About, Diaspora and property pages (components/Credentials.jsx).
 * Images live in public/images/credentials/. Add REDAN here once a certificate in the company's own name is issued.
 */
export const CREDENTIALS = [
  {
    id: 'cac',
    short: 'CAC registered',
    title: 'Certificate of Incorporation',
    issuer: 'Corporate Affairs Commission (CAC)',
    facts: [['Company', 'Solap Signature Properties Limited'], ['RC number', '1994384'], ['Incorporated', '2 November 2022, Abuja'], ['Law', 'Companies and Allied Matters Act 2020']],
    image: '/images/credentials/cac-certificate.jpg',
    thumb: '/images/credentials/cac-certificate-thumb.webp',
    width: 1206,
    height: 1600,
    verify: { label: 'Search RC 1994384 on the CAC portal', url: 'https://search.cac.gov.ng/' },
  },
  {
    id: 'scuml',
    short: 'SCUML registered',
    title: 'SCUML Certificate of Registration',
    issuer: 'Special Control Unit Against Money Laundering (EFCC)',
    facts: [['Company', 'Solap Signature Properties Limited'], ['Registration no.', 'SC321800705'], ['Issued', '12 January 2023'], ['Law', 'Money Laundering (Prevention and Prohibition) Act 2022']],
    image: '/images/credentials/scuml-certificate.jpg',
    thumb: '/images/credentials/scuml-certificate-thumb.webp',
    width: 1600,
    height: 1153,
  },
];

export const STATUS_LABELS = {
  'off-plan': 'Off-Plan',
  'under-construction': 'Under Construction',
  ready: 'Ready / Completed',
  'sold-out': 'Sold Out',
};

export const TITLE_DOCUMENTS = [
  'FCDA C of O',
  'FCDA R of O',
  "Minister's Consent",
  'Area Council R of O',
  'Gazette (Excision)',
];

/** tel: link for a displayed number ("+234 708 232 6409" → "tel:+2347082326409"). */
export const telHref = (phone) => `tel:${String(phone).replace(/[^\d+]/g, '')}`;
/** Google Maps directions to an address. */
export const directionsUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export const absoluteUrl = (path = '/') =>
  /^https?:\/\//i.test(path) ? path : SITE.url + (path.startsWith('/') ? path : '/' + path);

export const organizationSchema = (settings = {}) => ({
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': `${SITE.url}/#organization`,
  name: SITE.name,
  legalName: SITE.legalName,
  url: `${SITE.url}/`,
  logo: absoluteUrl('/images/logo-solap-large.png'),
  image: absoluteUrl(SITE.defaultOgImage),
  description: SITE.defaultDescription,
  telephone: settings.sales_phone,
  email: settings.sales_email,
  contactPoint: (settings.phones || [settings.sales_phone]).filter(Boolean).map((telephone) => ({
    '@type': 'ContactPoint', telephone, contactType: 'sales', areaServed: 'NG', availableLanguage: 'English',
  })),
  areaServed: [
    { '@type': 'City', name: 'Abuja' },
  ],
  address: { '@type': 'PostalAddress', streetAddress: SITE.address.street, addressLocality: SITE.address.locality, addressRegion: SITE.address.region, addressCountry: SITE.address.country },
  identifier: [
    { '@type': 'PropertyValue', propertyID: 'CAC RC number', value: SITE.rcNumber },
    { '@type': 'PropertyValue', propertyID: 'SCUML registration number', value: SITE.scumlNumber },
  ],
  sameAs: Object.values(SITE.social).filter((u) => !isPlaceholderUrl(u)),
});
