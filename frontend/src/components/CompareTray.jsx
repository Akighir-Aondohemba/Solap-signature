import { Link } from 'react-router-dom';
import { MAX_COMPARE, useShortlist } from '../utils/compare.js';

/** Floating bar that appears once a visitor ticks "Compare" on a property. */
export default function CompareTray() {
  const { compare, clearCompare } = useShortlist();
  if (!compare.length) return null;
  return (
    <div className="fixed inset-x-0 bottom-[84px] z-40 flex justify-center px-3 md:bottom-6" role="region" aria-label="Compare properties">
      <div className="flex items-center gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-sm text-white shadow-2xl">
        <span>
          <strong>{compare.length}</strong> of {MAX_COMPARE} selected
        </span>
        <Link to={`/compare?ids=${compare.join(',')}`} className="rounded-full bg-gold px-4 py-2 font-semibold text-ink hover:bg-gold-light">
          Compare
        </Link>
        <button type="button" onClick={clearCompare} className="rounded-full px-3 py-2 text-white/70 hover:text-white" aria-label="Clear comparison">
          ✕
        </button>
      </div>
    </div>
  );
}
