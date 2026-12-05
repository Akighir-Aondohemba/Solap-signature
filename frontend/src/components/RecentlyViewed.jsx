import { useShortlist } from '../utils/compare.js';
import PropertyCard from './PropertyCard.jsx';

/** Properties this visitor opened recently (stored in their browser only). */
export default function RecentlyViewed({ properties = [], exclude, className = '' }) {
  const { recent } = useShortlist();
  const list = recent
    .filter((slug) => slug !== exclude)
    .map((slug) => properties.find((p) => p.slug === slug))
    .filter(Boolean)
    .slice(0, 3);
  if (!list.length) return null;
  return (
    <section className={`section ${className}`} aria-labelledby="recent-heading">
      <div className="container-site">
        <h2 id="recent-heading" className="section-title">Recently viewed</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      </div>
    </section>
  );
}
