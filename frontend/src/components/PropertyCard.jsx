import { Link } from 'react-router-dom';
import { STATUS_LABELS, assetUrl } from '../data/site.js';
import { formatNumber, useCurrency } from '../utils/currency.js';
import { useShortlist } from '../utils/compare.js';
import IllustrativeTag from './IllustrativeTag.jsx';
import Img from './Img.jsx';

const STATUS_STYLES = {
  'off-plan': 'bg-gold text-ink',
  'under-construction': 'bg-sky-100 text-sky-900',
  ready: 'bg-emerald-100 text-emerald-900',
  'sold-out': 'bg-ink/80 text-white',
};

export default function PropertyCard({ property: p, priority = false }) {
  const { formatBoth } = useCurrency();
  const { isCompared, toggleCompare } = useShortlist();
  const compared = isCompared(p.slug);
  const price = formatBoth(p.price_ngn, { compact: true });
  const hasPlan = (p.payment_plans || []).some((plan) => plan.duration_months > 0);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition hover:-translate-y-1 hover:shadow-xl focus-within:ring-2 focus-within:ring-gold">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-dark">
        <Img
          src={p.featured_image || '/images/placeholders/villa.svg'}
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
          alt=""
          width="640"
          height="480"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <IllustrativeTag src={p.featured_image} />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className={`badge ${STATUS_STYLES[p.status] || 'bg-white text-ink'}`}>{STATUS_LABELS[p.status] || p.status}</span>
          {hasPlan && p.status !== 'sold-out' ? <span className="badge bg-white/95 text-ink">Payment plan</span> : null}
        </div>
        <button
          type="button"
          onClick={() => toggleCompare(p.slug)}
          aria-pressed={compared}
          aria-label={compared ? `Remove ${p.title} from comparison` : `Add ${p.title} to comparison`}
          className={`absolute right-3 top-3 z-10 rounded-full px-3 py-1.5 text-[11px] font-semibold shadow transition ${
            compared ? 'bg-gold text-ink' : 'bg-white/95 text-ink hover:bg-white'
          }`}
        >
          {compared ? '✓ Comparing' : '+ Compare'}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">
          {p.area}, {p.city}
        </p>
        <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-ink">
          <Link to={`/properties/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {p.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink/70">{p.short_description}</p>

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-ink/70" aria-label="Key facts">
          <li>{p.property_type}</li>
          {p.bedrooms > 0 ? <li>{p.bedrooms} bed</li> : null}
          {p.size_sqm > 0 ? <li>{formatNumber(p.size_sqm)} sqm</li> : null}
          <li className="font-semibold text-emerald-800">✓ {p.title_document}</li>
        </ul>

        <div className="mt-auto flex items-end justify-between border-t border-ink/10 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-ink/60">From</p>
            <p className="font-serif text-2xl font-semibold text-ink">{price.primary}</p>
            <p className="text-xs text-ink/60">{price.secondary}</p>
          </div>
          <span className="text-sm font-semibold text-gold-dark transition group-hover:translate-x-1" aria-hidden="true">
            View →
          </span>
        </div>
      </div>
    </article>
  );
}
