import { isStockImage } from '../data/site.js';

/** Small "Illustrative image" tag over stock photos, so they are never mistaken for the actual property. */
export default function IllustrativeTag({ src, className = 'bottom-2 left-2', compact = false }) {
  if (!isStockImage(src)) return null;
  return (
    <span className={`pointer-events-none absolute z-[1] rounded-full font-medium text-white ${compact ? 'bg-ink/55 px-2 py-0.5 text-[9px]' : 'bg-ink/70 px-2.5 py-1 text-[10px]'} ${className}`}>
      {compact ? 'Illustrative' : 'Illustrative image'}
    </span>
  );
}
