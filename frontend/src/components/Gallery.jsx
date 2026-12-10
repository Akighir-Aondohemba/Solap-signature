import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../data/site.js';
import IllustrativeTag from './IllustrativeTag.jsx';
import Img from './Img.jsx';

/** Main image + thumbnails, with a full-screen lightbox (arrow keys, swipe and Esc supported). */
export default function Gallery({ images, alt, badge }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const touchX = useRef(null);
  const count = images.length;
  const go = (d) => setActive((i) => (i + d + count) % count);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    const onClose = () => setOpen(false);
    dialog.addEventListener('keydown', onKey);
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('keydown', onKey);
      dialog.removeEventListener('close', onClose);
    };
  }, [open, count]); // eslint-disable-line react-hooks/exhaustive-deps


  return (
    <div>
      <button type="button" onClick={() => setOpen(true)} className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-cream-dark"
        aria-label={`Open photo ${active + 1} of ${count} full screen`}>
        <Img src={images[active] || '/images/placeholders/villa.svg'} alt={alt} width="1200" height="750" sizes="(min-width: 1024px) 760px, 100vw" className="h-full w-full object-cover" fetchpriority="high" />
        <IllustrativeTag src={images[active]} className="bottom-4 left-4" />
        {badge ? <span className="badge absolute left-4 top-4 bg-gold text-ink">{badge}</span> : null}
        {count > 1 ? (
          <span className="absolute bottom-4 right-4 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-white">
            {active + 1} / {count} · View all
          </span>
        ) : null}
      </button>

      {count > 1 ? (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button key={img} type="button" onClick={() => setActive(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={i === active}
              className={`h-16 w-24 flex-none overflow-hidden rounded-lg border-2 ${i === active ? 'border-gold' : 'border-transparent opacity-70'}`}>
              <Img src={img} alt="" sizes="96px" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}

      <dialog ref={dialogRef} aria-label="Photo gallery" className="m-0 h-full max-h-none w-full max-w-none bg-ink/95 p-0 backdrop:bg-ink/90"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}>
        {open ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-4 text-white">
              <span className="text-sm">{active + 1} / {count}</span>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-white/10" aria-label="Close gallery">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4 pb-6">
              <span className="relative inline-flex max-h-full">
                <Img src={images[active]} alt={`${alt} (photo ${active + 1})`} sizes="100vw" className="max-h-[80vh] max-w-full rounded-lg object-contain" />
                <IllustrativeTag src={images[active]} className="bottom-3 left-3" />
              </span>
              {count > 1 ? (
                <>
                  <button type="button" onClick={() => go(-1)} className="absolute left-3 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Previous photo">‹</button>
                  <button type="button" onClick={() => go(1)} className="absolute right-3 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Next photo">›</button>
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
