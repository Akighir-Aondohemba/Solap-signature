import { Link, useParams } from 'react-router-dom';
import SeoHead, { breadcrumbSchema } from '../components/SeoHead.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import AlertSignup from '../components/AlertSignup.jsx';
import { useInspection } from '../components/InspectionModal.jsx';
import { AREAS, areaImage, findArea } from '../data/areas.js';
import { absoluteUrl, assetUrl } from '../data/site.js';
import { getInsights, getProperties, useApiData, useInitialData } from '../utils/api.js';
import NotFound from './NotFound.jsx';
import IllustrativeTag from '../components/IllustrativeTag.jsx';
import Img from '../components/Img.jsx';

export default function AreaPage() {
  const { slug } = useParams();
  const area = findArea(slug);
  const initial = useInitialData();
  const { openLead } = useInspection();
  const { data } = useApiData((s) => getProperties({}, s), [], initial.properties ? { data: initial.properties } : undefined);
  const { data: insightsJson } = useApiData((s) => getInsights({ limit: 100 }, s), [], initial.insights ? { data: initial.insights } : undefined);
  if (!area) return <NotFound />;

  const listings = (data?.data || []).filter((p) => p.area === area.name);
  const guides = (insightsJson?.data || [])
    .filter((a) => `${a.title} ${a.keywords || ''}`.toLowerCase().includes(area.name.toLowerCase()))
    .slice(0, 3);
  const nearby = AREAS.filter((a) => a.city === area.city && a.slug !== area.slug).slice(0, 4);
  const path = `/areas/${area.slug}`;

  return (
    <>
      <SeoHead
        image={areaImage(area)}
        title={`Property for Sale in ${area.name}, ${area.city}: Homes, Land & Area Guide`}
        description={`${area.summary} See verified homes and land for sale in ${area.name} with title documents and payment plans.`}
        path={path}
        jsonLd={[
          breadcrumbSchema([['Home', '/'], ['Areas', '/areas'], [area.name, path]]),
          {
            '@context': 'https://schema.org',
            '@type': 'Place',
            name: `${area.name}, ${area.city}`,
            description: area.summary,
            containedInPlace: { '@type': 'City', name: area.city },
          },
          listings.length
            ? {
                '@context': 'https://schema.org',
                '@type': 'ItemList',
                name: `Properties for sale in ${area.name}`,
                itemListElement: listings.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(`/properties/${p.slug}`), name: p.title })),
              }
            : null,
        ]}
      />

      <section className="relative overflow-hidden bg-ink text-white">
        <Img src={areaImage(area)} sizes="100vw" alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" aria-hidden="true" />
        <IllustrativeTag src={areaImage(area)} className="bottom-3 right-3" />
        <div className="container-site relative py-14 sm:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-white/60">
            <Link to="/" className="hover:text-white">Home</Link> / <Link to="/areas" className="hover:text-white">Areas</Link> / <span className="text-white">{area.name}</span>
          </nav>
          <p className="eyebrow mt-6 !text-gold-light">{area.city} area guide</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">Property for sale in {area.name}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">{area.summary}</p>
        </div>
      </section>

      <div className="container-site grid gap-10 py-12 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <section aria-labelledby="about-area">
            <h2 id="about-area" className="font-serif text-2xl font-semibold">About {area.name}</h2>
            <p className="mt-3 text-[17px] leading-relaxed text-ink/80">{area.intro}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-5 shadow-card">
                <h3 className="font-semibold">Best suited to</h3>
                <ul className="mt-2 space-y-1 text-sm text-ink/75">{area.suits.map((x) => <li key={x}>✓ {x}</li>)}</ul>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-card">
                <h3 className="font-semibold">Worth checking</h3>
                <p className="mt-2 text-sm text-ink/75">{area.consider}</p>
              </div>
            </div>
          </section>

          <section aria-labelledby="area-listings">
            <h2 id="area-listings" className="font-serif text-2xl font-semibold">
              {listings.length ? `${listings.length} ${listings.length === 1 ? 'property' : 'properties'} in ${area.name}` : `No listings in ${area.name} right now`}
            </h2>
            {listings.length ? (
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {listings.map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
            ) : (
              <p className="mt-3 text-ink/70">
                New releases go to our alert list first. Sign up, or{' '}
                <Link to={`/properties?city=${area.city}`} className="font-semibold text-gold-dark underline">see everything in {area.city}</Link>.
              </p>
            )}
          </section>

          {guides.length ? (
            <section aria-labelledby="area-guides">
              <h2 id="area-guides" className="font-serif text-2xl font-semibold">Guides that mention {area.name}</h2>
              <ul className="mt-4 space-y-2">
                {guides.map((g) => <li key={g.slug}><Link to={`/insights/${g.slug}`} className="font-semibold text-gold-dark underline">{g.title}</Link></li>)}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="nearby">
            <h2 id="nearby" className="font-serif text-2xl font-semibold">Other areas in {area.city}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {nearby.map((a) => <Link key={a.slug} to={`/areas/${a.slug}`} className="rounded-full bg-white px-4 py-2 text-sm font-medium shadow-card hover:text-gold-dark">{a.name}</Link>)}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start" aria-label={`Get help buying in ${area.name}`}>
          <AlertSignup area={area.name} city={area.city} compact />
          <div className="rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-semibold">Talk to an advisor about {area.name}</h2>
            <p className="mt-2 text-sm text-ink/70">Get an honest view of prices, titles and what's coming up.</p>
            <button type="button" className="btn-primary mt-4 w-full" onClick={() => openLead({ type: 'callback' })}>Request a call back</button>
          </div>
        </aside>
      </div>
    </>
  );
}
