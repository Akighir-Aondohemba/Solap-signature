import { useState } from 'react';
import { trackEvent } from '../utils/tracking.js';

// Hosts whose share links can be embedded safely in an iframe.
const EMBEDDABLE = ['kuula.co', 'my.matterport.com', 'momento360.com', 'www.momento360.com', 'tour.panoee.com', 'cloudpano.com', 'app.cloudpano.com'];

function embedUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || !EMBEDDABLE.includes(u.hostname)) return null;
    if (u.hostname === 'kuula.co' && u.pathname.startsWith('/post/')) return `https://kuula.co/share${u.pathname.slice(5)}?fs=1&vr=1&thumbs=1&info=0&logo=-1`;
    return u.toString();
  } catch {
    return null;
  }
}

/** 360° walk-around tour (Kuula, Matterport, Momento360…), loaded only when the visitor starts it. */
export default function VirtualTour({ url, title }) {
  const [open, setOpen] = useState(false);
  if (!url) return null;
  const src = embedUrl(url);

  return (
    <section aria-labelledby="tour-heading" className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
      <p className="eyebrow">360° virtual tour</p>
      <h2 id="tour-heading" className="mt-1 font-serif text-2xl font-semibold">Walk around {title} at your own pace</h2>
      <p className="mt-2 text-sm text-ink/70">Drag to look around and tap the arrows to move between rooms. Works on phones and VR headsets.</p>
      {src ? (
        <div className="relative mt-5 aspect-video overflow-hidden rounded-xl bg-ink">
          {open ? (
            <iframe src={src} title={`360° tour of ${title}`} className="h-full w-full border-0" allowFullScreen
              allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen" />
          ) : (
            <button type="button" onClick={() => { setOpen(true); trackEvent('tour_start', { property_title: title }); }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white" aria-label={`Start the 360° tour of ${title}`}>
              <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-gold text-xl font-semibold text-gold">360°</span>
              <span className="font-semibold">Start the tour</span>
            </button>
          )}
        </div>
      ) : (
        <a href={url} target="_blank" rel="noopener" className="btn-outline mt-5">Open the 360° tour</a>
      )}
    </section>
  );
}
