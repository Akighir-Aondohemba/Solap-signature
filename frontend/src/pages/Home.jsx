import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SeoHead, { faqSchema } from '../components/SeoHead.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { useInspection } from '../components/InspectionModal.jsx';
import { DISTRICTS, SITE, assetUrl, organizationSchema } from '../data/site.js';
import Credentials from '../components/Credentials.jsx';
import { getInsights, getProperties, useApiData, useInitialData, useSettings } from '../utils/api.js';
import { formatDate } from '../components/MilestoneTracker.jsx';
import Testimonials from '../components/Testimonials.jsx';
import RecentlyViewed from '../components/RecentlyViewed.jsx';
import { AREAS } from '../data/areas.js';
import IllustrativeTag from '../components/IllustrativeTag.jsx';
import Img from '../components/Img.jsx';
import { formatNGN } from '../utils/currency.js';
import CountUp from '../components/CountUp.jsx';

export const HOME_FAQS = [
  {
    q: 'How do I know a Solap Signature property title is genuine?',
    a: 'Title documents for every development are available for your lawyer to inspect before you pay anything. We encourage an independent search at AGIS (Abuja Geographic Information Systems).',
  },
  {
    q: 'Can I buy from abroad without travelling to Nigeria?',
    a: 'Yes. We run live video inspections, share documents digitally for your lawyer, accept payment into our corporate account only and post dated construction photos on every listing.',
  },
  {
    q: 'Do you offer payment plans?',
    a: 'Most developments offer outright, 12-month and 24-month options. The exact deposit, duration and total price for each plan are shown on every property page.',
  },
  {
    q: 'What is the difference between C of O, R of O and Minister\'s Consent?',
    a: "A C of O evidences a statutory right of occupancy. In Abuja an R of O is the earlier grant before a C of O is processed. Minister's Consent perfects the transfer of FCT land that already has a title. Our insights guide explains each in detail.",
  },
];

const PILLARS = [
  ['Verifiable titles', 'FCDA C of O, R of O and Minister\'s Consent documents open to your lawyer before you pay.', 'M9 12l2 2 4-4M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z'],
  ['Fast documentation', 'Contract of sale, receipts and allocation letters issued promptly after each payment.', 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6'],
  ['Transparent progress', 'Dated site photos and milestone updates on every development under construction.', 'M3 17l6-6 4 4 8-8M15 7h6v6'],
  ['Capital appreciation', 'Prime and emerging Abuja districts selected for long-term value.', 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
];

const STEPS = [
  ['Inspect', 'Visit in person or join a live video inspection.'],
  ['Verify', 'Your lawyer reviews the title and survey documents.'],
  ['Pay securely', 'Outright or by instalments into our corporate account.'],
  ['Track', 'Follow dated construction milestones online.'],
  ['Move in or let', 'Collect your keys and documents at handover.'],
];

export default function Home() {
  const initial = useInitialData();
  const settings = useSettings();
  const { openLead } = useInspection();
  const navigate = useNavigate();

  const { data: propertiesJson } = useApiData((s) => getProperties({}, s), [], initial.properties ? { data: initial.properties } : undefined);
  const { data: insightsJson } = useApiData((s) => getInsights({ limit: 3 }, s), [], initial.insights ? { data: initial.insights } : undefined);

  const properties = propertiesJson?.data || [];
  const featured = (properties.filter((p) => p.is_featured).length ? properties.filter((p) => p.is_featured) : properties).slice(0, 6);
  const insights = (insightsJson?.data || []).slice(0, 3);
  const developmentCount = properties.length;
  const areaCount = new Set(properties.map((p) => p.area)).size;
  const prices = properties.map((p) => Number(p.price_ngn)).filter((n) => n > 0);
  const lowestPrice = prices.length ? Math.min(...prices) : 0;
  const longestPlan = Math.max(0, ...properties.flatMap((p) => (p.payment_plans || []).map((pl) => Number(pl.duration_months) || 0)));
  const STATS = [
    ['Active developments', developmentCount],
    ['Abuja districts', areaCount],
    ['Homes & land from', lowestPrice ? formatNGN(lowestPrice, { compact: true }) : 0],
    ['Interest-free plans up to', longestPlan ? `${longestPlan} months` : 0],
  ].filter(([, v]) => v);

  const [search, setSearch] = useState({ area: '', type: '', budget: '' });
  const submitSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(Object.entries(search).filter(([, v]) => v));
    navigate(`/properties${params.toString() ? '?' + params : ''}`);
  };

  return (
    <>
      <SeoHead
        title="Verified Luxury Homes & Land for Sale in Abuja | Solap Signature"
        description="Buy verified luxury homes and land in Maitama, Guzape, Katampe Extension and across Abuja from a CAC-registered developer (RC 1994384). FCDA titles, payment plans and live construction updates."
        path="/"
        jsonLd={[
          organizationSchema(settings),
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            '@id': `${SITE.url}/#website`,
            url: `${SITE.url}/`,
            name: SITE.name,
            publisher: { '@id': `${SITE.url}/#organization` },
            potentialAction: {
              '@type': 'SearchAction',
              target: `${SITE.url}/properties?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
          faqSchema(HOME_FAQS),
        ]}
      >
        <link rel="preload" as="image" type="image/webp" fetchpriority="high" imageSizes="100vw"
          imageSrcSet={['480', '720', '960', '1600'].map((w) => `${assetUrl(`/images/stock/exterior-tower-${w}.webp`)} ${w}w`).join(', ')} />
        {import.meta.env.VITE_GOOGLE_SITE_VERIFICATION ? <meta name="google-site-verification" content={import.meta.env.VITE_GOOGLE_SITE_VERIFICATION} /> : null}
        {import.meta.env.VITE_BING_SITE_VERIFICATION ? <meta name="msvalidate.01" content={import.meta.env.VITE_BING_SITE_VERIFICATION} /> : null}
      </SeoHead>

      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0" aria-hidden="true">
          <Img src="/images/stock/exterior-tower.jpg" sizes="100vw" alt="" className="h-full w-full object-cover object-right" fetchpriority="high" />
        </div>
        <IllustrativeTag src="/images/stock/exterior-tower.jpg" className="bottom-3 left-3" />
        {/* Photo stays visible: dark only where the text sits (full overlay on phones, left side on desktop). */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/80 to-ink/90 lg:bg-gradient-to-r lg:from-ink lg:via-ink/80 lg:to-ink/10" aria-hidden="true" />
        <div className="container-site relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-28">
          <div>
            <p className="eyebrow hero-in !text-gold-light">Abuja, FCT · Diaspora-ready</p>
            <h1 className="hero-in hero-in-2 mt-4 font-serif text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl">
              Verified luxury homes &amp; land, <span className="text-gold-light">documented before you pay.</span>
            </h1>
            <p className="hero-in hero-in-3 mt-5 max-w-xl text-base text-white/85 sm:hidden">
              Homes and land across Abuja, with titles open to your lawyer and flexible payment plans.
            </p>
            <p className="hero-in hero-in-3 mt-6 hidden max-w-xl text-lg text-white/85 sm:block">
              Solap Signature builds and sells investor-grade properties in Maitama, Guzape, Katampe Extension and across Abuja,
              with titles open for inspection, flexible payment plans and dated construction updates.
            </p>
            <div className="hero-in hero-in-4 mt-8 flex flex-wrap gap-3">
              <Link to="/properties" className="btn-gold">Browse properties</Link>
              <button type="button" className="btn-outline-light" onClick={() => openLead({ type: 'inspection' })}>
                Book a free inspection
              </button>
            </div>
            <ul className="mt-8 hidden flex-wrap gap-x-6 gap-y-2 text-sm text-white/80 sm:flex">
              <li>✓ Titles open to your lawyer</li>
              <li>✓ Live video inspections</li>
              <li>✓ Up to 24-month payment plans</li>
              <li>✓ CAC registered · RC {SITE.rcNumber}</li>
            </ul>
          </div>

          <form onSubmit={submitSearch} className="hero-in hero-in-4 rounded-2xl bg-white p-6 text-ink shadow-2xl" aria-label="Find a property">
            <h2 className="font-serif text-2xl font-semibold">Find your property</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="hs-area" className="label">District</label>
                <select id="hs-area" className="input" value={search.area} onChange={(e) => setSearch({ ...search, area: e.target.value })}>
                  <option value="">All Abuja districts</option>
                  {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="hs-type" className="label">Property type</label>
                <select id="hs-type" className="input" value={search.type} onChange={(e) => setSearch({ ...search, type: e.target.value })}>
                  <option value="">Any type</option>
                  {['Fully Detached Duplex', 'Semi-Detached Duplex', 'Terrace Duplex', 'Terrace Bungalow', 'Apartment', 'Penthouse', 'Land'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="hs-budget" className="label">Budget</label>
                <select id="hs-budget" className="input" value={search.budget} onChange={(e) => setSearch({ ...search, budget: e.target.value })}>
                  <option value="">Any budget</option>
                  <option value="0-50000000">Up to ₦50M</option>
                  <option value="50000000-150000000">₦50M – ₦150M</option>
                  <option value="150000000-500000000">₦150M – ₦500M</option>
                  <option value="500000000-">₦500M+</option>
                </select>
              </div>
              <button className="btn-primary w-full">Search properties</button>
            </div>
          </form>
        </div>
      </section>

      {/* PROOF BAR */}
      {STATS.length ? (
        <section className="border-b border-ink/10 bg-white" aria-label="At a glance">
          <dl className={`container-site grid grid-cols-2 gap-y-8 py-10 text-center ${STATS.length > 3 ? 'md:grid-cols-4' : 'md:grid-cols-3'} md:divide-x md:divide-ink/10`}>
            {STATS.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse gap-1 px-4">
                <dt className="text-xs uppercase tracking-wider text-ink/60">{label}</dt>
                <dd className="font-serif text-3xl font-semibold text-ink sm:text-4xl"><CountUp value={value} /></dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {/* FEATURED */}
      <section className="section" aria-labelledby="featured-heading">
        <div className="container-site">
          <div data-reveal="up" className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Featured portfolio</p>
              <h2 id="featured-heading" className="section-title">Properties investors are booking now</h2>
            </div>
            <Link to="/properties" className="btn-outline">View all properties</Link>
          </div>
          <div data-reveal="stagger" className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => <PropertyCard key={p.id} property={p} priority={i < 3} />)}
          </div>
          {!featured.length ? <p className="mt-10 text-ink/60">New listings are being prepared. <Link className="underline" to="/properties">See all properties</Link>.</p> : null}
        </div>
      </section>

      <RecentlyViewed properties={properties} className="!pt-0" />

      {/* AREAS */}
      <section className="section bg-white" aria-labelledby="areas-heading">
        <div className="container-site">
          <div data-reveal="up" className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Area guides</p>
              <h2 id="areas-heading" className="section-title">Find the right district</h2>
            </div>
            <Link to="/areas" className="btn-outline">All area guides</Link>
          </div>
          <div data-reveal="up" className="group relative isolate mt-10 overflow-hidden rounded-3xl bg-ink text-white shadow-card">
            <Img src="/images/stock/city-abuja.jpg" sizes="(min-width: 1240px) 1240px, 100vw" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105" loading="lazy" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/45 to-ink/5 md:bg-gradient-to-r md:from-ink/90 md:via-ink/55 md:to-transparent" aria-hidden="true" />
            <div className="flex min-h-[340px] max-w-2xl flex-col justify-end p-6 sm:p-10">
              <p className="eyebrow !text-gold-light">Federal Capital Territory</p>
              <h3 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Abuja</h3>
              <p className="mt-2 text-white/80">From established Maitama to fast-growing Katampe Extension and Lugbe: every Solap Signature estate is in Abuja.</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {AREAS.map((a) => (
                  <li key={a.slug}>
                    <Link to={`/areas/${a.slug}`} className="inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-sm transition hover:border-gold-light hover:bg-white/20">
                      {a.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* WHY + HOW */}
      <section className="section" aria-labelledby="why-heading">
        <div className="container-site">
          <div data-reveal="up">
            <p className="eyebrow">Why Solap Signature</p>
            <h2 id="why-heading" className="section-title max-w-2xl">Real estate you can verify, not just admire</h2>
          </div>
          <div data-reveal="stagger" className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map(([title, text, icon]) => (
              <div key={title} className="rounded-2xl bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#005200" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={icon} />
                </svg>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-ink/70">{text}</p>
              </div>
            ))}
          </div>
          <h3 className="mt-14 text-sm font-semibold uppercase tracking-wider text-ink/60">How buying works</h3>
          <ol data-reveal="stagger" className="mt-4 grid gap-3 sm:grid-cols-5">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-3 rounded-xl border border-ink/10 bg-white/60 p-4 sm:block">
                <span className="font-serif text-2xl font-semibold text-gold-dark">{i + 1}</span>
                <span>
                  <span className="block font-semibold sm:mt-1">{title}</span>
                  <span className="block text-sm text-ink/70">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Credentials className="bg-white" />

      <Testimonials />

      {/* DIASPORA */}
      <section className="section bg-ink text-white" aria-labelledby="diaspora-heading">
        <div className="container-site grid gap-10 lg:grid-cols-2 lg:items-center">
          <div data-reveal="up">
            <p className="eyebrow !text-gold-light">For Nigerians abroad</p>
            <h2 id="diaspora-heading" className="section-title !text-white">Invest at home without flying home</h2>
            <p className="mt-4 text-white/75">
              Live video inspections, documents shared with your lawyer, prices in US dollars at the tap of a button and a
              construction tracker you can check from London, Houston or Toronto.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/diaspora-investors" className="btn-gold">Explore the Diaspora Hub</Link>
              <button type="button" className="btn-outline-light" onClick={() => openLead({ type: 'callback' })}>Schedule a call</button>
            </div>
          </div>
          <ul data-reveal="stagger" className="grid gap-4 sm:grid-cols-2">
            {['Virtual inspections on your schedule', 'Title verification support', 'USD price view', 'Dated progress photos'].map((t) => (
              <li key={t} className="rounded-2xl border border-white/15 p-5 text-sm font-medium">✓ {t}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* INSIGHTS */}
      {insights.length ? (
        <section className="section" aria-labelledby="insights-heading">
          <div className="container-site">
            <div data-reveal="up" className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Insights</p>
                <h2 id="insights-heading" className="section-title">Buy smarter: guides from our research desk</h2>
              </div>
              <Link to="/insights" className="btn-outline">All guides</Link>
            </div>
            <div data-reveal="stagger" className="mt-10 grid gap-6 md:grid-cols-3">
              {insights.map((a) => (
                <article key={a.id} className="group relative rounded-2xl bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">{a.category}</p>
                  <h3 className="mt-2 font-serif text-xl font-semibold leading-snug">
                    <Link to={`/insights/${a.slug}`} className="after:absolute after:inset-0 after:content-['']">{a.title}</Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-ink/70">{a.excerpt}</p>
                  <p className="mt-4 text-xs text-ink/60">{formatDate(a.published_at)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* FAQ */}
      <section className="section bg-white" aria-labelledby="faq-heading">
        <div data-reveal="up" className="container-site max-w-3xl">
          <p className="eyebrow">Questions</p>
          <h2 id="faq-heading" className="section-title">Frequently asked questions</h2>
          <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {HOME_FAQS.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {q}
                  <span className="text-gold-dark transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-ink/70">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section">
        <div className="container-site">
          <div data-reveal="up" className="rounded-3xl bg-leaf px-6 py-14 text-center text-white sm:px-12">
            <h2 className="font-serif text-3xl font-semibold text-white sm:text-4xl">See it for yourself this week</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/85">Book a free on-site or video inspection. No obligation, and your lawyer is welcome.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn-gold" onClick={() => openLead({ type: 'inspection' })}>Book inspection</button>
              <button type="button" className="btn-outline-light" onClick={() => openLead({ type: 'callback' })}>Request a call back</button>
            </div>
            <p className="mt-6 text-sm text-white/85">
              Prefer a group visit? <Link to="/inspection-days" className="font-semibold underline">Join an inspection day</Link>
              {' · '}Realtor? <Link to="/partners" className="font-semibold underline">Become a partner</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
