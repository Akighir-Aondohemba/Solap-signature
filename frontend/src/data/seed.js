/**
 * SAMPLE SEED DATA — single source of truth.
 *
 * Used by:
 *   - `npm run dev` when the PHP API is not running (development fallback only)
 *   - the build pre-renderer when PRERENDER_API_URL is not set
 *   - tools/build-seed-sql.mjs, which generates backend/database.sql from this file
 *
 * Every listing, price, plan and milestone below is ILLUSTRATIVE. Replace it with
 * Solap Signature's real portfolio (through /admin) before launch. Landmark drive
 * times are approximate and should be re-checked on the ground.
 */

const plans = (price, { outrightDiscount = 0.05, twelve = 0.3, twentyFour = 0.4 } = {}) => [
  {
    name: 'Outright payment',
    deposit_pct: 100,
    duration_months: 0,
    total_price_ngn: Math.round(price * (1 - outrightDiscount)),
    note: `${Math.round(outrightDiscount * 100)}% discount on full payment within 30 days`,
  },
  {
    name: '12-month instalment',
    deposit_pct: Math.round(twelve * 100),
    duration_months: 12,
    total_price_ngn: price,
    note: 'Fixed price, equal monthly instalments, no interest',
  },
  {
    name: '24-month instalment',
    deposit_pct: Math.round(twentyFour * 100),
    duration_months: 24,
    total_price_ngn: Math.round(price * 1.1),
    note: 'Price includes 10% plan premium',
  },
];

/** Verification pack shown on each listing. Add a url (redacted scan) in /admin when ready. */
const DOC_PREVIEW = '/images/placeholders/document.svg'; // sample: replace with real redacted scans in /admin
const docs = (title, extra = []) => [
  { name: title, status: 'Available for inspection', url: DOC_PREVIEW },
  { name: 'Registered survey plan', status: 'Available for inspection', url: DOC_PREVIEW },
  ...extra,
];
const BUILD_DOCS = [{ name: 'Approved building plan', status: 'Available for inspection', url: DOC_PREVIEW }];

// Sample galleries: every slot is labelled so it is clear which real photo goes where.
const P = (n) => `/images/placeholders/${n}.svg`;
// Illustrative public-domain photos (see public/images/stock/CREDITS.md); tagged "Illustrative image" on the site.
const S = (n) => `/images/stock/${n}.jpg`;
const HOME_GALLERY = (front, living = 'living', extra = []) => [S(front), S(living), S('kitchen'), S('bedroom'), S('bathroom'), ...extra, P('floorplan')];
const LAND_GALLERY = (first = 'land', second = 'land-2') => [S(first), S(second), S('estate-gate'), P('aerial')];

export const SEED_PROPERTIES = [
  {
    id: 1,
    slug: 'maitama-signature-residences',
    title: 'Maitama Signature Residences',
    area: 'Maitama',
    city: 'Abuja',
    state: 'FCT',
    address: 'Off Aguiyi Ironsi Street, Maitama, Abuja',
    property_type: 'Fully Detached Duplex',
    status: 'ready',
    price_ngn: 1450000000,
    bedrooms: 5,
    bathrooms: 6,
    size_sqm: 650,
    title_document: 'FCDA C of O',
    documents: docs('FCDA C of O', BUILD_DOCS),
    short_description:
      'Five-bedroom fully detached mansion with BQ, cinema room and private pool in the heart of Maitama.',
    description:
      '<p>Maitama Signature Residences is a completed, move-in-ready five-bedroom fully detached duplex on a secure, tree-lined close in Abuja\'s most established diplomatic district.</p><p>The home is delivered with an FCDA Certificate of Occupancy, approved building plan and full documentation pack available for inspection before any payment is made.</p><ul><li>Double-volume living room with imported Italian finishes</li><li>Private swimming pool and landscaped garden</li><li>Two-room boys\' quarters and gatehouse</li></ul>',
    features: [
      'Swimming pool',
      'Home cinema',
      'Two-room BQ',
      'Smart home automation',
      'Solar inverter backup',
      'CCTV & 24/7 security',
      'Fitted Italian kitchen',
      'Elevator-ready shaft',
    ],
    payment_plans: plans(1450000000, { outrightDiscount: 0.03, twelve: 0.5, twentyFour: 0.6 }),
    landmarks: [
      { name: 'Central Business District', category: 'Business', distance_km: 4.5, drive_minutes: 10 },
      { name: 'Transcorp Hilton Abuja', category: 'Hospitality', distance_km: 3.2, drive_minutes: 8 },
      { name: 'Maitama District Hospital', category: 'Healthcare', distance_km: 2.1, drive_minutes: 6 },
      { name: 'Nnamdi Azikiwe International Airport', category: 'Transport', distance_km: 42, drive_minutes: 40 },
    ],
    latitude: 9.0882,
    longitude: 7.4934,
    featured_image: '/images/stock/exterior-detached.jpg',
    gallery: HOME_GALLERY('exterior-detached', 'living', [S('pool')]),
    brochure_url: '',
    video_url: '',
    tour_url: '',
    appreciation_pct: 10,
    rental_yield_pct: 6,
    completion_date: '2025-11-30',
    is_featured: 1,
    meta_title: '5 Bedroom Detached Duplex for Sale in Maitama, Abuja | FCDA C of O',
    meta_description:
      'Move-in-ready 5-bedroom fully detached duplex with pool, cinema and BQ in Maitama, Abuja. FCDA C of O. Book a physical or virtual inspection today.',
    focus_keyword: 'detached duplex for sale in Maitama',
    updated_at: '2026-11-20 10:00:00',
  },
  {
    id: 2,
    slug: 'guzape-hills-terraces',
    title: 'Guzape Hills Terraces',
    area: 'Guzape',
    city: 'Abuja',
    state: 'FCT',
    address: 'Guzape District, Abuja',
    property_type: 'Terrace Duplex',
    status: 'under-construction',
    price_ngn: 285000000,
    bedrooms: 4,
    bathrooms: 5,
    size_sqm: 320,
    title_document: 'FCDA C of O',
    documents: docs('FCDA C of O', BUILD_DOCS),
    short_description:
      'Four-bedroom terrace duplexes with BQ and city views on the Guzape hillside, with 24-month payment plans.',
    description:
      '<p>A boutique development of 14 four-bedroom terrace duplexes on the Guzape hills, minutes from Asokoro and the Central Business District.</p><p>Construction progress is published here with dated site photos so remote buyers can follow every stage from foundation to handover.</p>',
    features: ['Rooftop terrace', 'One-room BQ', 'Fitted kitchen', 'Estate solar street lights', 'Central water treatment', 'Gated & secured'],
    payment_plans: plans(285000000),
    landmarks: [
      { name: 'Asokoro District', category: 'Residential', distance_km: 5, drive_minutes: 10 },
      { name: 'Central Business District', category: 'Business', distance_km: 8, drive_minutes: 15 },
      { name: 'Jabi Lake Mall', category: 'Shopping', distance_km: 15, drive_minutes: 25 },
      { name: 'Nnamdi Azikiwe International Airport', category: 'Transport', distance_km: 38, drive_minutes: 35 },
    ],
    latitude: 9.0255,
    longitude: 7.516,
    featured_image: '/images/stock/exterior-terrace.jpg',
    gallery: HOME_GALLERY('exterior-terrace'),
    brochure_url: '',
    video_url: '',
    tour_url: '',
    appreciation_pct: 15,
    rental_yield_pct: 7,
    completion_date: '2027-09-30',
    is_featured: 1,
    meta_title: '4 Bedroom Terrace Duplex for Sale in Guzape, Abuja | Payment Plan',
    meta_description:
      '4-bedroom terrace duplexes with BQ in Guzape, Abuja. FCDA C of O, 24-month payment plan and dated construction updates. Book an inspection.',
    focus_keyword: 'terrace duplex for sale in Guzape',
    updated_at: '2026-11-28 09:30:00',
  },
  {
    id: 3,
    slug: 'katampe-extension-semi-detached-homes',
    title: 'Katampe Extension Semi-Detached Homes',
    area: 'Katampe Extension',
    city: 'Abuja',
    state: 'FCT',
    address: 'Katampe Extension (Diplomatic Zone), Abuja',
    property_type: 'Semi-Detached Duplex',
    status: 'off-plan',
    price_ngn: 240000000,
    bedrooms: 4,
    bathrooms: 5,
    size_sqm: 300,
    title_document: 'FCDA C of O',
    documents: docs('FCDA C of O', BUILD_DOCS),
    short_description:
      'Off-plan four-bedroom semi-detached duplexes with BQ near Maitama, with early-bird pricing.',
    description:
      '<p>Secure an early-bird price on four-bedroom semi-detached duplexes in Katampe Extension, a fast-developing district bordering Maitama and Mpape.</p><p>Off-plan buyers lock in today\'s price and pay in instalments while the estate is built.</p>',
    features: ['One-room BQ', 'Family lounge', 'Walk-in wardrobe', 'Estate gym', 'Children\'s play area', 'Gated & secured'],
    payment_plans: plans(240000000, { outrightDiscount: 0.07 }),
    landmarks: [
      { name: 'Maitama District', category: 'Residential', distance_km: 6, drive_minutes: 12 },
      { name: 'Central Business District', category: 'Business', distance_km: 11, drive_minutes: 20 },
      { name: 'Jabi Lake Mall', category: 'Shopping', distance_km: 10, drive_minutes: 18 },
    ],
    latitude: 9.118,
    longitude: 7.456,
    featured_image: '/images/stock/exterior-semi.jpg',
    gallery: HOME_GALLERY('exterior-semi'),
    brochure_url: '',
    video_url: '',
    tour_url: '',
    appreciation_pct: 18,
    rental_yield_pct: 6.5,
    completion_date: '2028-03-31',
    is_featured: 1,
    meta_title: 'Off-Plan 4 Bedroom Semi-Detached Duplex in Katampe Extension, Abuja',
    meta_description:
      'Early-bird off-plan 4-bedroom semi-detached duplexes in Katampe Extension, Abuja. FCDA C of O and flexible instalments.',
    focus_keyword: 'semi-detached duplex Katampe Extension',
    updated_at: '2026-11-15 12:00:00',
  },
  {
    id: 4,
    slug: 'kaura-courtyard-homes',
    title: 'Kaura Courtyard Homes',
    area: 'Kaura',
    city: 'Abuja',
    state: 'FCT',
    address: 'Kaura District, Abuja',
    property_type: 'Terrace Duplex',
    status: 'under-construction',
    price_ngn: 145000000,
    bedrooms: 3,
    bathrooms: 4,
    size_sqm: 210,
    title_document: 'FCDA R of O',
    documents: docs('FCDA R of O', BUILD_DOCS),
    short_description: 'Three-bedroom terrace duplexes around a landscaped courtyard in Kaura, close to Games Village.',
    description:
      '<p>Kaura Courtyard Homes are three-bedroom terrace duplexes arranged around a shared landscaped courtyard, a short drive from Games Village and the airport road.</p>',
    features: ['Landscaped courtyard', 'Fitted kitchen', 'Ample parking', 'Prepaid meters', 'Gated & secured'],
    payment_plans: plans(145000000),
    landmarks: [
      { name: 'Games Village', category: 'Residential', distance_km: 3, drive_minutes: 7 },
      { name: 'National Stadium Abuja', category: 'Leisure', distance_km: 5, drive_minutes: 10 },
      { name: 'Central Business District', category: 'Business', distance_km: 10, drive_minutes: 18 },
    ],
    latitude: 8.986,
    longitude: 7.45,
    featured_image: '/images/stock/exterior-terrace.jpg',
    gallery: HOME_GALLERY('exterior-terrace', 'living-loft'),
    brochure_url: '',
    video_url: '',
    tour_url: '',
    appreciation_pct: 14,
    rental_yield_pct: 7.5,
    completion_date: '2027-06-30',
    is_featured: 1,
    meta_title: '3 Bedroom Terrace Duplex for Sale in Kaura District, Abuja',
    meta_description: '3-bedroom terrace duplexes in Kaura, Abuja with instalment plans and published construction milestones.',
    focus_keyword: 'terrace duplex Kaura Abuja',
    updated_at: '2026-11-10 08:00:00',
  },
  {
    id: 5,
    slug: 'dakwo-garden-estate-plots',
    title: 'Dakwo Garden Estate Plots',
    area: 'Dakwo',
    city: 'Abuja',
    state: 'FCT',
    address: 'Dakwo District, Abuja',
    property_type: 'Land',
    status: 'ready',
    price_ngn: 38000000,
    bedrooms: 0,
    bathrooms: 0,
    size_sqm: 450,
    title_document: 'FCDA R of O',
    documents: docs('FCDA R of O'),
    short_description: 'Serviced 450 sqm residential plots with roads and drainage in Dakwo, ready for immediate allocation.',
    description:
      '<p>Serviced residential plots in a gated estate in Dakwo, with internal roads, drainage and perimeter fencing in place. Build immediately or hold for appreciation.</p>',
    features: ['Tarred internal roads', 'Drainage', 'Perimeter fence', 'Immediate allocation', 'Survey plan provided'],
    payment_plans: plans(38000000, { twelve: 0.4, twentyFour: 0.5 }),
    landmarks: [
      { name: 'Lokogoma', category: 'Residential', distance_km: 4, drive_minutes: 8 },
      { name: 'Galadimawa Roundabout', category: 'Transport', distance_km: 6, drive_minutes: 12 },
      { name: 'Central Business District', category: 'Business', distance_km: 14, drive_minutes: 22 },
    ],
    latitude: 8.98,
    longitude: 7.431,
    featured_image: '/images/stock/land.jpg',
    gallery: LAND_GALLERY(),
    brochure_url: '',
    video_url: '',
    tour_url: '',
    appreciation_pct: 20,
    rental_yield_pct: 0,
    completion_date: null,
    is_featured: 1,
    meta_title: 'Land for Sale in Dakwo, Abuja | 450sqm Serviced Plots',
    meta_description: 'Serviced 450 sqm residential plots for sale in Dakwo, Abuja with roads, drainage and FCDA R of O. Instalment plans available.',
    focus_keyword: 'land for sale in Dakwo Abuja',
    updated_at: '2026-10-30 14:00:00',
  },
  {
    id: 6,
    slug: 'lugbe-starter-homes',
    title: 'Lugbe Starter Homes',
    area: 'Lugbe',
    city: 'Abuja',
    state: 'FCT',
    address: 'Airport Road, Lugbe, Abuja',
    property_type: 'Terrace Bungalow',
    status: 'off-plan',
    price_ngn: 55000000,
    bedrooms: 3,
    bathrooms: 3,
    size_sqm: 140,
    title_document: 'FCDA R of O',
    documents: docs('FCDA R of O', BUILD_DOCS),
    short_description: 'Affordable three-bedroom terrace bungalows off the Airport Road for first-time buyers and landlords.',
    description:
      '<p>Entry-level three-bedroom terrace bungalows off the Airport Road, designed for first-time buyers and rental investors targeting Abuja\'s strong demand for mid-market homes.</p>',
    features: ['Fitted kitchen', 'Prepaid meter', 'Borehole', 'Gated & secured'],
    payment_plans: plans(55000000, { twelve: 0.25, twentyFour: 0.3 }),
    landmarks: [
      { name: 'Nnamdi Azikiwe International Airport', category: 'Transport', distance_km: 20, drive_minutes: 20 },
      { name: 'Central Business District', category: 'Business', distance_km: 18, drive_minutes: 25 },
    ],
    latitude: 8.975,
    longitude: 7.37,
    featured_image: '/images/stock/exterior-bungalow.jpg',
    gallery: HOME_GALLERY('exterior-bungalow'),
    brochure_url: '',
    video_url: '',
    tour_url: '',
    appreciation_pct: 12,
    rental_yield_pct: 8,
    completion_date: '2028-01-31',
    is_featured: 1,
    meta_title: '3 Bedroom Terrace Bungalow for Sale in Lugbe, Abuja | Off-Plan',
    meta_description: 'Affordable off-plan 3-bedroom terrace bungalows in Lugbe, Abuja with low deposits and up to 24-month instalments.',
    focus_keyword: 'house for sale in Lugbe Abuja',
    updated_at: '2026-10-22 10:00:00',
  },
  {
    id: 7,
    slug: 'apo-family-terraces',
    title: 'Apo Family Terraces',
    area: 'Apo',
    city: 'Abuja',
    state: 'FCT',
    address: 'Apo District, Abuja',
    property_type: 'Terrace Duplex',
    status: 'under-construction',
    price_ngn: 120000000,
    bedrooms: 4,
    bathrooms: 4,
    size_sqm: 240,
    title_document: 'FCDA C of O',
    documents: docs('FCDA C of O', BUILD_DOCS),
    short_description: 'Four-bedroom family terraces in Apo with quick access to Garki, Asokoro and Lokogoma.',
    description: '<p>Spacious four-bedroom terrace duplexes for growing families in Apo, close to schools, Garki and Asokoro.</p>',
    features: ['Family lounge', 'Fitted kitchen', 'Ample parking', 'Estate security'],
    payment_plans: plans(120000000),
    landmarks: [
      { name: 'Garki District', category: 'Business', distance_km: 7, drive_minutes: 12 },
      { name: 'Asokoro District', category: 'Residential', distance_km: 8, drive_minutes: 14 },
    ],
    latitude: 8.978,
    longitude: 7.5,
    featured_image: '/images/stock/exterior-semi.jpg',
    gallery: HOME_GALLERY('exterior-semi', 'living-loft'),
    brochure_url: '',
    video_url: '',
    tour_url: '',
    appreciation_pct: 13,
    rental_yield_pct: 7,
    completion_date: '2027-08-31',
    is_featured: 0,
    meta_title: '4 Bedroom Terrace Duplex for Sale in Apo, Abuja',
    meta_description: '4-bedroom family terrace duplexes for sale in Apo, Abuja. FCDA C of O and 24-month payment plan.',
    focus_keyword: 'terrace duplex for sale in Apo Abuja',
    updated_at: '2026-10-18 10:00:00',
  },
  {
    id: 8,
    slug: 'kuje-garden-city-plots',
    title: 'Kuje Garden City Plots',
    area: 'Kuje',
    city: 'Abuja',
    state: 'FCT',
    address: 'Kuje Area Council, Abuja',
    property_type: 'Land',
    status: 'ready',
    price_ngn: 8500000,
    bedrooms: 0,
    bathrooms: 0,
    size_sqm: 600,
    title_document: 'Area Council R of O',
    documents: docs('Area Council R of O'),
    short_description: 'Low-entry 600 sqm plots in Kuje for land banking, with 12-month instalments.',
    description: '<p>Affordable 600 sqm plots in Kuje for buyers who want to land-bank at an early stage of the area\'s growth.</p>',
    features: ['Survey plan provided', 'Graded roads', 'Instant allocation'],
    payment_plans: plans(8500000, { twelve: 0.3, twentyFour: 0.3 }),
    landmarks: [
      { name: 'Kuje Town', category: 'Residential', distance_km: 3, drive_minutes: 6 },
      { name: 'Nnamdi Azikiwe International Airport', category: 'Transport', distance_km: 25, drive_minutes: 30 },
    ],
    latitude: 8.879,
    longitude: 7.227,
    featured_image: '/images/stock/land-2.jpg',
    gallery: LAND_GALLERY('land-2', 'land'),
    brochure_url: '',
    video_url: '',
    tour_url: '',
    appreciation_pct: 15,
    rental_yield_pct: 0,
    completion_date: null,
    is_featured: 0,
    meta_title: 'Land for Sale in Kuje, Abuja | 600sqm Plots with Instalments',
    meta_description: 'Buy 600 sqm plots in Kuje, Abuja with a low deposit and 12-month instalments. Ideal for land banking.',
    focus_keyword: 'land for sale in Kuje',
    updated_at: '2026-09-30 10:00:00',
  },
];

export const SEED_MILESTONES = [
  { id: 1, property_id: 2, title: 'Site clearing & setting out', description: 'Site cleared, survey beacons confirmed and building lines set out.', milestone_date: '2026-02-14', progress_pct: 5, image_url: '/images/stock/foundation.jpg' },
  { id: 2, property_id: 2, title: 'Foundations completed', description: 'Foundations and German floor completed for all 14 units.', milestone_date: '2026-05-20', progress_pct: 25, image_url: '/images/stock/foundation.jpg' },
  { id: 3, property_id: 2, title: 'Ground floor walls & first-floor slab', description: 'Blockwork to lintel level and first-floor slab cast on blocks A and B.', milestone_date: '2026-09-02', progress_pct: 45, image_url: '/images/stock/structure.jpg' },
  { id: 4, property_id: 2, title: 'Roofing in progress', description: 'Roof trusses installed on block A; block B in progress.', milestone_date: '2026-11-25', progress_pct: 60, image_url: '/images/stock/roofing.jpg' },
  { id: 5, property_id: 4, title: 'Foundations completed', description: 'Foundations completed across the courtyard cluster.', milestone_date: '2026-06-10', progress_pct: 20, image_url: '/images/stock/foundation.jpg' },
  { id: 6, property_id: 4, title: 'Blockwork to roof level', description: 'Blockwork completed to roof level on units 1–6.', milestone_date: '2026-10-28', progress_pct: 50, image_url: '/images/stock/roofing.jpg' },
  { id: 9, property_id: 7, title: 'Foundations completed', description: 'Foundations completed for all units.', milestone_date: '2026-08-12', progress_pct: 20, image_url: '/images/stock/foundation.jpg' },
];

export const SEED_INSIGHTS = [
  {
    id: 1,
    slug: 'c-of-o-vs-r-of-o-vs-ministers-consent',
    title: "C of O vs R of O vs Minister's Consent: Which Abuja Title Should You Accept?",
    excerpt:
      "A plain-English guide to the title documents you will meet when buying property in Abuja, and the checks to run before you pay.",
    category: 'Legal & Titles',
    keywords: 'C of O Abuja, R of O Abuja, Minister\'s Consent, title documents Abuja, AGIS search',
    meta_title: "C of O vs R of O vs Minister's Consent in Abuja Explained | Solap Signature",
    meta_description:
      "Understand C of O, R of O and Minister's Consent before buying property in Abuja, and the AGIS searches to run before you pay.",
    featured_image: '/images/placeholders/article-titles.svg',
    author: 'Solap Signature Research Desk',
    related_property_id: 2,
    published_at: '2026-11-02 09:00:00',
    updated_at: '2026-11-02 09:00:00',
    content:
      '<p>The title document is the single most important thing you buy. The building sits on it. This guide explains the documents you will see most often in Abuja. It is general information, not legal advice: always instruct your own property lawyer.</p>' +
      '<h2>Certificate of Occupancy (C of O)</h2>' +
      '<p>Under the Land Use Act, land is held through a right of occupancy. A C of O is the document that evidences a statutory right of occupancy. In the Federal Capital Territory it is issued through the FCDA and the Abuja Geographic Information Systems (AGIS).</p>' +
      '<h2>Right of Occupancy (R of O)</h2>' +
      '<p>In Abuja, an R of O is the offer that grants a right of occupancy before a C of O is processed. It is a genuine stage in the titling process, but it is not the final document. Ask how far the C of O process has gone, who will pay the outstanding fees, and get it in writing.</p>' +
      "<h2>Minister's Consent</h2>" +
      "<p>When land in the FCT that already has a C of O changes hands, the transfer must be approved by the Minister of the FCT to be perfected. Minister's Consent shows that the transfer has been approved and registered with AGIS, so the buyer's name, not only the seller's, is on record.</p>" +
      '<h2>Checks to run before you pay</h2>' +
      '<ul><li>Conduct an official search at AGIS to confirm the title is genuine and free of encumbrances.</li><li>Confirm the survey plan and that the land is not under government acquisition.</li><li>Make sure the seller\'s name matches the title, or that there is an unbroken chain of transfers.</li><li>Pay only into the developer\'s corporate bank account, never a personal account.</li></ul>' +
      '<p>At Solap Signature we make title documents available for your lawyer to inspect before you make any payment.</p>',
  },
  {
    id: 2,
    slug: 'diaspora-guide-to-buying-property-in-nigeria',
    title: 'The Diaspora Investor\'s Guide to Buying Property in Nigeria Safely',
    excerpt:
      'How Nigerians abroad can inspect, verify, pay for and monitor a property purchase back home without flying in.',
    category: 'Diaspora',
    keywords: 'diaspora property investment Nigeria, buy property in Nigeria from abroad, virtual inspection Abuja',
    meta_title: 'How to Buy Property in Nigeria from Abroad Safely | Diaspora Guide',
    meta_description:
      'A step-by-step guide for Nigerians abroad: virtual inspections, title verification, safe payments and construction monitoring.',
    featured_image: '/images/placeholders/article-diaspora.svg',
    author: 'Solap Signature Research Desk',
    related_property_id: 1,
    published_at: '2026-10-20 09:00:00',
    updated_at: '2026-10-20 09:00:00',
    content:
      '<p>Most diaspora property horror stories share the same causes: no independent verification, payments to individuals and no way to see progress. Here is a process that removes those risks.</p>' +
      '<h2>1. Inspect live, not from old photos</h2><p>Ask for a live video inspection where you choose what the camera shows: the plot boundaries, the access road and the neighbourhood.</p>' +
      '<h2>2. Verify the title independently</h2><p>Instruct your own lawyer in Nigeria to run an official search at AGIS. A trustworthy developer will welcome this.</p>' +
      '<h2>3. Pay the company, not a person</h2><p>Pay only into a corporate account in the developer\'s registered name, and collect a receipt and contract for every payment.</p>' +
      '<h2>4. Monitor construction</h2><p>Insist on dated progress photos and milestones. Every Solap Signature development under construction has a public milestone tracker on its listing.</p>' +
      '<h2>5. Plan for handover</h2><p>Decide early whether a trusted relative or a donated Power of Attorney will receive the keys and documents on your behalf.</p>',
  },
  {
    id: 3,
    slug: 'maitama-vs-guzape-vs-katampe-extension',
    title: 'Maitama vs Guzape vs Katampe Extension: Where Should You Buy in Abuja?',
    excerpt: 'Comparing three of Abuja\'s most sought-after districts on lifestyle, access, entry price and growth potential.',
    category: 'Market Insights',
    keywords: 'Maitama property, Guzape property, Katampe Extension, best area to buy property in Abuja',
    meta_title: 'Maitama vs Guzape vs Katampe Extension: Best Area to Buy in Abuja',
    meta_description: 'Compare Maitama, Guzape and Katampe Extension on lifestyle, access, price and growth to choose where to buy in Abuja.',
    featured_image: '/images/stock/city-abuja.jpg',
    author: 'Solap Signature Research Desk',
    related_property_id: 3,
    published_at: '2026-09-15 09:00:00',
    updated_at: '2026-09-15 09:00:00',
    content:
      '<p>Each of these districts suits a different buyer. Use this comparison as a starting point, then inspect in person or by video.</p>' +
      '<h2>Maitama: established prestige</h2><p>Home to embassies, top hotels and mature infrastructure. Entry prices are the highest of the three, so the case rests on stability and prestige rather than rapid growth.</p>' +
      '<h2>Guzape: views and proximity</h2><p>A hillside district close to Asokoro and the Central Business District, popular for new luxury terraces and detached homes.</p>' +
      '<h2>Katampe Extension: the growth play</h2><p>A developing district bordering Maitama. Infrastructure is still being completed, which is why entry prices are lower and why off-plan buyers look here for appreciation.</p>' +
      '<h2>How to decide</h2><ul><li>Living in the home now? Prioritise completed infrastructure.</li><li>Investing for growth? Weigh lower entry prices against delivery timelines.</li><li>Renting out? Check demand from the tenants you are targeting.</li></ul>',
  },
  {
    id: 4,
    slug: 'how-off-plan-payment-plans-work',
    title: 'How Off-Plan Payment Plans Work (and How to Protect Yourself)',
    excerpt: 'Deposits, instalments, price locks and the contract clauses that protect off-plan buyers in Nigeria.',
    category: 'Buying Guide',
    keywords: 'off-plan property Nigeria, payment plan Abuja, buy house in instalments Abuja',
    meta_title: 'Off-Plan Payment Plans in Nigeria Explained | Solap Signature',
    meta_description: 'Learn how off-plan payment plans work in Nigeria, what a fair deposit looks like and the contract clauses that protect you.',
    featured_image: '/images/stock/structure.jpg',
    author: 'Solap Signature Research Desk',
    related_property_id: 6,
    published_at: '2026-08-28 09:00:00',
    updated_at: '2026-08-28 09:00:00',
    content:
      '<p>Buying off-plan lets you secure a home at today\'s price and spread payments over the build period. It also means trusting the developer to deliver, so the contract matters.</p>' +
      '<h2>How a typical plan works</h2><p>You pay an initial deposit, then fixed instalments over 12 to 24 months. Longer plans usually carry a premium over the outright price.</p>' +
      '<h2>Clauses to look for</h2><ul><li>A fixed price that cannot change once you sign.</li><li>A delivery date and what happens if it slips.</li><li>A clear specification of finishes.</li><li>Refund and resale terms if your circumstances change.</li></ul>' +
      '<h2>Track progress against payments</h2><p>Your payments should match visible progress on site. That is why we publish dated construction milestones for every Solap Signature development.</p>',
  },
  {
    id: 5,
    slug: 'costs-of-buying-property-in-nigeria',
    title: 'Beyond the Price Tag: The Costs of Buying Property in Nigeria',
    excerpt: 'The fees and charges that usually come on top of the purchase price, and how to budget for them before you commit.',
    category: 'Buying Guide',
    keywords: 'cost of buying property Nigeria, legal fees property Abuja, Minister\'s Consent fees, agency fees Abuja',
    meta_title: 'Costs of Buying Property in Nigeria: Fees to Budget For',
    meta_description: 'Legal fees, agency fees, survey, registration and consent charges: what to budget for on top of the price when buying property in Nigeria.',
    featured_image: '/images/stock/exterior-bungalow.jpg',
    author: 'Solap Signature Research Desk',
    related_property_id: 7,
    published_at: '2026-12-01 09:00:00',
    updated_at: '2026-12-01 09:00:00',
    content:
      '<p>The listed price is rarely the full cost of a property purchase. Ask for a written breakdown of every charge before you pay, and budget for the items below. Amounts vary by property and professional, so get current figures from your lawyer.</p>' +
      '<h2>Legal fees</h2><p>Your own lawyer carries out searches, reviews the contract and prepares or checks the transfer documents. Instruct a lawyer who acts only for you.</p>' +
      '<h2>Agency or sales fees</h2><p>Some sales include an agency fee. Confirm in writing whether one applies and who pays it.</p>' +
      '<h2>Survey and documentation</h2><p>A registered survey plan, the deed of assignment or contract of sale, and other documents may carry charges.</p>' +
      "<h2>Registration and consent</h2><p>Perfecting your title, for example obtaining Minister's Consent in the FCT and registering the transfer, involves government fees and charges.</p>" +
      '<h2>Estate and development charges</h2><p>In estates, ask about infrastructure or development levies, service charges and utility connection costs.</p>' +
      '<h2>How to protect yourself</h2><ul><li>Get every charge in writing before you pay.</li><li>Pay only into the developer\'s corporate account and keep every receipt.</li><li>Ask which costs are included in the price and which are not.</li></ul>',
  },
];

// Build-time overrides (GitHub repository variables → VITE_*); undefined in plain Node.
const ENV = (typeof import.meta !== 'undefined' && import.meta.env) || {};

export const SEED_SETTINGS = {
  // ₦ per 1 unit of each currency. Placeholders: set current rates in /admin (or here for GitHub Pages).
  usd_rate: 1500,
  gbp_rate: 1950,
  eur_rate: 1700,
  cad_rate: 1080,
  booking_url: ENV.VITE_BOOKING_URL || '',
  whatsapp_number: ENV.VITE_WHATSAPP_NUMBER || '2349122650173', // business WhatsApp
  sales_phone: ENV.VITE_SALES_PHONE || '+234 708 232 6409', // main number for "Call" buttons
  phones: ['+234 708 232 6409', '+234 703 350 1954', '+234 912 265 0173'],
  sales_email: ENV.VITE_SALES_EMAIL || 'solapsignature@gmail.com',
};

/** Sample group inspection days ("Inspection Saturdays"). Past dates are hidden automatically. */
export const SEED_INSPECTION_DAYS = [
  { id: 1, event_date: '2027-01-09', start_time: '10:00', city: 'Abuja', meeting_point: 'Solap Signature office, No. 50 Mambolo Street, Wuse Zone 2, Abuja', developments: 'Guzape Hills Terraces, Katampe Extension Semi-Detached Homes', capacity: 20, notes: 'Transport provided from the meeting point. Allow about 3 hours.' },
  { id: 3, event_date: '2027-02-06', start_time: '10:00', city: 'Abuja', meeting_point: 'Solap Signature office, No. 50 Mambolo Street, Wuse Zone 2, Abuja', developments: 'Kaura Courtyard Homes, Dakwo Garden Estate Plots, Lugbe Starter Homes', capacity: 20, notes: 'Transport provided from the meeting point.' },
  { id: 4, event_date: '2027-03-06', start_time: '10:00', city: 'Abuja', meeting_point: 'Solap Signature office, No. 50 Mambolo Street, Wuse Zone 2, Abuja', developments: 'Maitama Signature Residences, Guzape Hills Terraces', capacity: 20, notes: 'Transport provided from the meeting point.' },
];

/** Shape used by the pre-renderer and the dev fallback. */
export const SEED = {
  properties: SEED_PROPERTIES,
  milestones: SEED_MILESTONES,
  insights: SEED_INSIGHTS,
  inspectionDays: SEED_INSPECTION_DAYS,
  settings: SEED_SETTINGS,
};
