import { TESTIMONIALS, assetUrl, visible } from '../data/site.js';

/** Real buyer testimonials from site.js. Renders nothing until some are added. */
export default function Testimonials({ title = 'What our buyers say', className = '' }) {
  const items = visible(TESTIMONIALS);
  if (!items.length) return null;
  return (
    <section className={`section ${className}`} aria-labelledby="testimonials-heading">
      <div className="container-site">
        <p className="eyebrow">Buyer stories</p>
        <h2 id="testimonials-heading" className="section-title">{title}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => (
            <figure key={`${t.name}-${i}`} className="relative flex flex-col rounded-2xl bg-white p-6 shadow-card">
              {t.sample ? <span className="badge absolute right-4 top-4 bg-gold/15 text-gold-dark">Sample</span> : null}
              <span className="font-serif text-5xl leading-none text-gold-dark" aria-hidden="true">“</span>
              <blockquote className="mt-2 flex-1 text-ink/80">{t.quote}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-ink/10 pt-4">
                {t.photo ? <img src={assetUrl(t.photo)} alt="" width="48" height="48" loading="lazy" className="h-12 w-12 flex-none rounded-full object-cover" /> : null}
                <span>
                <span className="block font-semibold">{t.name}</span>
                {t.detail ? <span className="block text-sm text-ink/60">{t.detail}</span> : null}
                {t.video_url ? <a href={t.video_url} target="_blank" rel="noopener" className="mt-1 inline-block text-sm font-semibold text-gold-dark underline">Watch their story</a> : null}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
