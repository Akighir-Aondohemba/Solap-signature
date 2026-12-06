/**
 * District landing pages (/areas/:slug). Copy is deliberately general: confirm local
 * details (roads, utilities, schools) on inspection, and edit freely.
 */
export const AREAS = [
  {
    slug: 'maitama',
    name: 'Maitama',
    city: 'Abuja',
    summary: "Abuja's most established prestige district, home to embassies, top hotels and mature infrastructure.",
    intro:
      'Maitama is one of the original high-end districts of the Federal Capital Territory. Wide, tree-lined streets, diplomatic residences and quick access to the Central Business District and Wuse 2 make it the address of choice for buyers who want stability and prestige.',
    suits: ['Owner-occupiers wanting an established address', 'Diplomatic and corporate lets', 'Long-term capital preservation'],
    consider: 'Entry prices are the highest in Abuja, so the case rests on stability rather than rapid growth.',
  },
  {
    slug: 'guzape',
    name: 'Guzape',
    city: 'Abuja',
    summary: 'A hillside district beside Asokoro, popular for new luxury terraces and detached homes with city views.',
    intro:
      'Guzape sits on the hills next to Asokoro, a short drive from the Central Business District. It has attracted many of Abuja\'s newer luxury developments, so buyers can choose modern specifications in a location that is still close to the centre.',
    suits: ['Buyers wanting new-build luxury close to the centre', 'Executive rentals', 'Off-plan investors'],
    consider: 'Infrastructure varies from street to street; inspect road access and drainage for the specific plot.',
  },
  {
    slug: 'katampe-extension',
    name: 'Katampe Extension',
    city: 'Abuja',
    summary: 'A developing district bordering Maitama, where lower entry prices attract growth-focused buyers.',
    intro:
      'Katampe Extension lies next to Maitama. Because parts of its infrastructure are still being completed, prices are lower than in neighbouring districts, which is why off-plan buyers look here for appreciation.',
    suits: ['Growth-focused investors', 'Off-plan buyers on payment plans', 'Families wanting space near Maitama'],
    consider: 'Weigh the lower entry price against delivery timelines and the pace of infrastructure work.',
  },
  {
    slug: 'kaura',
    name: 'Kaura',
    city: 'Abuja',
    summary: 'A residential district near Games Village and the National Stadium with good mid-market demand.',
    intro:
      'Kaura is a residential district close to Games Village and the National Stadium, with access to the airport road. It offers family homes at prices below the central districts.',
    suits: ['Families', 'Mid-market rental investors'],
    consider: 'Check commute times to your workplace at peak hours.',
  },
  {
    slug: 'dakwo',
    name: 'Dakwo',
    city: 'Abuja',
    summary: 'A growing district near Lokogoma and Galadimawa, popular for serviced plots and estate living.',
    intro:
      'Dakwo is a growing residential district near Lokogoma and Galadimawa. Serviced estates with internal roads and drainage make it a practical choice for buyers who want to build or land-bank.',
    suits: ['Buyers who want to build their own home', 'Land banking'],
    consider: 'Confirm which services (roads, drainage, power) are already in place on the estate.',
  },
  {
    slug: 'lugbe',
    name: 'Lugbe',
    city: 'Abuja',
    summary: 'An affordable district off the Airport Road, popular with first-time buyers and landlords.',
    intro:
      'Lugbe stretches along the Airport Road and is one of the more affordable places to own a home in Abuja, with steady demand from tenants and first-time buyers.',
    suits: ['First-time buyers', 'Rental investors targeting mid-market tenants'],
    consider: 'Traffic on the Airport Road can be heavy at peak times.',
  },
  {
    slug: 'apo',
    name: 'Apo',
    city: 'Abuja',
    summary: 'An established district with quick access to Garki and Asokoro, suited to family homes.',
    intro:
      'Apo is an established district close to Garki and Asokoro. Its mix of estates, schools and amenities makes it popular with families who want to stay close to the centre at a lower price.',
    suits: ['Families', 'Buyers wanting value near the centre'],
    consider: 'Compare individual estates: quality and services vary.',
  },
  {
    slug: 'kuje',
    name: 'Kuje',
    city: 'Abuja',
    summary: 'An area council south-west of the city with low entry prices for long-term land banking.',
    intro:
      'Kuje is an area council south-west of central Abuja. Land here costs far less than in the city districts, so buyers use it to land-bank early in the area\'s growth.',
    suits: ['Long-term land banking', 'Buyers with smaller budgets'],
    consider: 'Titles here are often Area Council documents; have your lawyer explain what each one means before you buy.',
  },
  {
    slug: 'lekki-phase-1',
    name: 'Lekki Phase 1',
    city: 'Lagos',
    summary: 'An established Lagos estate around Admiralty Way with strong long-let and short-let demand.',
    intro:
      'Lekki Phase 1 is one of the most established estates on the Lekki peninsula, with shops, restaurants and offices along Admiralty Way and quick access to Victoria Island and Ikoyi via the Lekki–Ikoyi Link Bridge.',
    suits: ['Short-let and long-let investors', 'Young professionals', 'Diaspora buyers wanting rental income'],
    consider: 'Check drainage on the specific street during the rainy season.',
  },
  {
    slug: 'ikoyi',
    name: 'Ikoyi',
    city: 'Lagos',
    summary: "One of Lagos's most prestigious neighbourhoods, next to Victoria Island and the lagoon.",
    intro:
      'Ikoyi is one of the most sought-after addresses in Lagos, close to Victoria Island and the Lagos lagoon, with luxury apartments, embassies and established residential streets.',
    suits: ['Luxury owner-occupiers', 'Corporate and expatriate lets', 'Capital preservation'],
    consider: 'Premium pricing means returns rely more on stability and rental quality than fast growth.',
  },
  {
    slug: 'epe',
    name: 'Epe',
    city: 'Lagos',
    summary: 'A town on the Lekki–Epe corridor where buyers secure land early for long-term appreciation.',
    intro:
      'Epe sits at the eastern end of the Lekki–Epe corridor. As development along the corridor continues, buyers secure land here at early-stage prices and hold it for the long term.',
    suits: ['Long-term land banking', 'Buyers with smaller budgets'],
    consider: 'Confirm the land is dry, gazetted or excised as stated, and not under government acquisition.',
  },
];

/** Sample area photo (labelled); replace /images/placeholders/area-<slug>.svg or set `image` per area. */
// Illustrative city photos until district photography is ready: Abuja City Gate, Lagos skylines.
const CITY_PHOTO = { Abuja: '/images/stock/city-abuja.jpg', Lagos: '/images/stock/city-lagos.jpg' };
export const areaImage = (area) =>
  area.image || (area.slug === 'ikoyi' ? '/images/stock/city-lagos-2.jpg' : CITY_PHOTO[area.city]) || `/images/placeholders/area-${area.slug}.svg`;

export const areaSlug = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const findArea = (slug) => AREAS.find((a) => a.slug === slug);
