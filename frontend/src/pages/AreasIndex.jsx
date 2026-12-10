import { Link } from 'react-router-dom';
import SeoHead, { breadcrumbSchema } from '../components/SeoHead.jsx';
import { AREAS, areaImage } from '../data/areas.js';
import { assetUrl } from '../data/site.js';
import IllustrativeTag from '../components/IllustrativeTag.jsx';
import { getProperties, useApiData, useInitialData } from '../utils/api.js';
import Img from '../components/Img.jsx';

export default function AreasIndex() {
  const initial = useInitialData();
  const { data } = useApiData((s) => getProperties({}, s), [], initial.properties ? { data: initial.properties } : undefined);
  const all = data?.data || [];
  const count = (name) => all.filter((p) => p.area === name).length;

  return (
    <>
      <SeoHead
        title="Where to Buy Property in Abuja and Lagos: Area Guides"
        description="Guides to Maitama, Guzape, Katampe Extension, Lugbe, Lekki Phase 1, Ikoyi, Epe and more: who each district suits, what to check and properties for sale."
        path="/areas"
        jsonLd={breadcrumbSchema([['Home', '/'], ['Areas', '/areas']])}
      />
      <section className="border-b border-ink/10 bg-white">
        <div className="container-site py-10 sm:py-14">
          <p className="eyebrow">Area guides</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-5xl">Where to buy in Abuja and Lagos</h1>
          <p className="mt-3 max-w-2xl text-ink/70">Each district suits a different buyer. Start with the guide, then see what's available there.</p>
        </div>
      </section>
      <div className="container-site space-y-12 py-12">
        {['Abuja', 'Lagos'].map((city) => (
          <section key={city} aria-labelledby={`city-${city}`}>
            <h2 id={`city-${city}`} className="section-title">{city}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {AREAS.filter((a) => a.city === city).map((a) => (
                <article key={a.slug} className="relative overflow-hidden rounded-2xl bg-white shadow-card transition hover:-translate-y-1">
                  <div className="relative">
                    <Img src={areaImage(a)} alt="" sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" width="600" height="400" loading="lazy" className="aspect-[3/2] w-full object-cover" />
                    <IllustrativeTag src={areaImage(a)} />
                  </div>
                  <div className="p-6">
                  <h3 className="font-serif text-xl font-semibold">
                    <Link to={`/areas/${a.slug}`} className="after:absolute after:inset-0 after:content-['']">{a.name}</Link>
                  </h3>
                  <p className="mt-2 text-sm text-ink/70">{a.summary}</p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-gold-dark">
                    {count(a.name) ? `${count(a.name)} ${count(a.name) === 1 ? 'property' : 'properties'} available` : 'Area guide'}
                  </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
