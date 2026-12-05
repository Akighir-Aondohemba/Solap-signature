import { TESTIMONIALS } from '../data/site.js';

/** Real buyer testimonials from site.js. Renders nothing until some are added. */
export default function Testimonials({ title = 'What our buyers say', className = '' }) {
  if (!TESTIMONIALS.length) return null;
  return (
    <section className={`section ${className}`} aria-labelledby="testimonials-heading">
      <div className="container-site">
        <p className="eyebrow">Buyer stories</p>
        <h2 id="testimonials-heading" className="section-title">{title}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name + t.quote.slice(0, 20)} className="flex flex-col rounded-2xl bg-white p-6 shadow-card">
              <span className="font-serif text-5xl leading-none text-gold" aria-hidden="true">“</span>
              <blockquote className="mt-2 flex-1 text-ink/80">{t.quote}</blockquote>
              <figcaption className="mt-5 border-t border-ink/10 pt-4">
                <span className="block font-semibold">{t.name}</span>
                {t.detail ? <span className="block text-sm text-ink/60">{t.detail}</span> : null}
                {t.video_url ? <a href={t.video_url} target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-semibold text-gold-dark underline">Watch their story</a> : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
