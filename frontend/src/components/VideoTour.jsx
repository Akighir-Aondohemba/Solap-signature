import { useState } from 'react';
import { trackEvent } from '../utils/tracking.js';
import { SHOW_SAMPLES, assetUrl } from '../data/site.js';

function parseVideo(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return { kind: 'youtube', id: u.pathname.slice(1) };
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') || u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{6,})/)?.[1];
      if (id) return { kind: 'youtube', id };
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = u.pathname.match(/(\d{6,})/)?.[1];
      if (id) return { kind: 'vimeo', id };
    }
  } catch {
    /* invalid URL */
  }
  return { kind: 'link', url };
}

/** Video tour with a click-to-load facade: no third-party player loads until the visitor presses play. */
export default function VideoTour({ url, title }) {
  const [playing, setPlaying] = useState(false);
  const video = parseVideo(url);
  if (!video) {
    if (!SHOW_SAMPLES) return null;
    // Preview only: shows where the video tour will appear once a YouTube/Vimeo link is added.
    return (
      <section aria-labelledby="video-heading" className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
        <p className="eyebrow">Video tour</p>
        <h2 id="video-heading" className="mt-1 font-serif text-2xl font-semibold">Walk through {title}</h2>
        <img src={assetUrl('/images/placeholders/video-tour.svg')} alt="Video tour coming soon (sample)" loading="lazy"
          className="mt-5 aspect-video w-full rounded-xl object-cover" />
      </section>
    );
  }

  if (video.kind === 'link') {
    return (
      <a href={video.url} target="_blank" rel="noopener" className="btn-outline">
        Watch the video tour
      </a>
    );
  }

  const src =
    video.kind === 'youtube'
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0`
      : `https://player.vimeo.com/video/${encodeURIComponent(video.id)}?autoplay=1&dnt=1`;
  const thumb = video.kind === 'youtube' ? `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg` : null;

  return (
    <section aria-labelledby="video-heading" className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
      <p className="eyebrow">Video tour</p>
      <h2 id="video-heading" className="mt-1 font-serif text-2xl font-semibold">Walk through {title}</h2>
      <div className="relative mt-5 aspect-video overflow-hidden rounded-xl bg-ink">
        {playing ? (
          <iframe src={src} title={`Video tour of ${title}`} className="h-full w-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        ) : (
          <button type="button" className="group absolute inset-0 flex items-center justify-center"
            onClick={() => { setPlaying(true); trackEvent('video_play', { property_title: title }); }}
            aria-label={`Play video tour of ${title}`}>
            {thumb ? <img src={thumb} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" loading="lazy" /> : null}
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gold text-ink shadow-xl transition group-hover:scale-110">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
