import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CREDENTIALS, SITE, assetUrl } from '../data/site.js';

const ABOUT_ANCHOR = '/about-solap-signature#credentials';

const ShieldIcon = ({ className = '' }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <path d="M9 12l2 2 4-4M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z" />
  </svg>
);

/** Full-size certificate in a native <dialog>; closes on Esc, the close button or a click outside. */
function CertificateDialog({ credential, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (credential && !d.open) d.showModal();
    if (!credential && d.open) d.close();
  }, [credential]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={credential ? `${credential.title}, ${SITE.legalName}` : undefined}
      className="lead-dialog w-[min(94vw,960px)] max-w-none rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-ink/80"
    >
      {credential ? (
        <div className="flex max-h-[92vh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-3">
            <p className="text-sm font-semibold">{credential.title} · {credential.issuer}</p>
            <button type="button" onClick={onClose} className="rounded-full px-3 py-1 text-2xl leading-none text-ink/60 hover:bg-ink/5 hover:text-ink" aria-label="Close">×</button>
          </div>
          <div className="overflow-auto bg-cream-dark p-3 sm:p-5">
            <img src={assetUrl(credential.image)} alt={`${credential.title} issued to ${SITE.legalName}`} width={credential.width} height={credential.height} className="mx-auto h-auto max-h-[78vh] w-auto rounded shadow-card" />
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

/** Certificate cards: thumbnail (opens the full certificate), key facts and how to verify. */
export function CredentialCards({ className = '', dark = false }) {
  const [open, setOpen] = useState(null);
  return (
    <>
      <ul data-reveal="stagger" className={`grid gap-6 lg:grid-cols-2 ${className}`}>
        {CREDENTIALS.map((c) => (
          <li key={c.id} className={`flex flex-col overflow-hidden rounded-2xl shadow-card sm:flex-row ${dark ? 'bg-white text-ink' : 'bg-white'}`}>
            <button
              type="button"
              onClick={() => setOpen(c)}
              className="group relative flex shrink-0 items-center justify-center bg-cream-dark p-4 sm:w-52"
              aria-label={`View the ${c.title}`}
            >
              <img src={assetUrl(c.thumb)} alt="" width={c.width} height={c.height} loading="lazy" decoding="async" className="h-auto max-h-56 w-auto rounded shadow-md transition duration-300 group-hover:scale-[1.03]" />
              <span className="absolute inset-x-4 bottom-4 rounded-full bg-ink/85 px-3 py-1.5 text-center text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                View certificate
              </span>
            </button>
            <div className="flex flex-1 flex-col p-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-leaf"><ShieldIcon />{c.issuer}</p>
              <h3 className="mt-2 font-serif text-xl font-semibold">{c.title}</h3>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {c.facts.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-ink/60">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-5 text-sm">
                <button type="button" onClick={() => setOpen(c)} className="font-semibold text-gold-dark underline">View certificate</button>
                {c.verify ? (
                  <a href={c.verify.url} target="_blank" rel="noopener" className="font-semibold text-gold-dark underline">{c.verify.label} ↗</a>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <CertificateDialog credential={open} onClose={() => setOpen(null)} />
    </>
  );
}

/** Complete section with heading, used on the home, About and Diaspora pages. */
export default function Credentials({ id = 'credentials', className = '', eyebrow = 'Registered & regulated', title = 'A registered company you can check', intro }) {
  return (
    <section id={id} className={`section scroll-mt-24 ${className}`} aria-labelledby={`${id}-heading`}>
      <div className="container-site">
        <div data-reveal="up" className="max-w-2xl">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={`${id}-heading`} className="section-title">{title}</h2>
          <p className="mt-4 text-ink/70">
            {intro ||
              `${SITE.legalName} is incorporated with the Corporate Affairs Commission and registered with the EFCC's Special Control Unit Against Money Laundering. Look up our RC number yourself, and ask to see the originals when you visit our Abuja office.`}
          </p>
        </div>
        <CredentialCards className="mt-10" />
      </div>
    </section>
  );
}

/** One-line trust strip: "CAC registered · RC 1994384 · SCUML registered", linking to the certificates. */
export function CredentialBadges({ className = '', light = false }) {
  const tone = light ? 'border-white/25 bg-white/10 text-white' : 'border-emerald-700/20 bg-emerald-50 text-emerald-900';
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Company registration">
      <li><Link to={ABOUT_ANCHOR} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:opacity-80 ${tone}`}><ShieldIcon />CAC registered · RC {SITE.rcNumber}</Link></li>
      <li><Link to={ABOUT_ANCHOR} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:opacity-80 ${tone}`}><ShieldIcon />SCUML registered (EFCC)</Link></li>
    </ul>
  );
}
