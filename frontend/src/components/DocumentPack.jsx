import { SITE, assetUrl } from '../data/site.js';
import { CredentialBadges } from './Credentials.jsx';
import { useInspection } from './InspectionModal.jsx';

/** "Verify this property": the documents behind the listing, with a request for full copies. */
export default function DocumentPack({ property }) {
  const { openLead } = useInspection();
  const docs = property.documents || [];
  if (!docs.length) return null;

  return (
    <section aria-labelledby="docs-heading" className="rounded-2xl border-2 border-emerald-700/15 bg-white p-6 shadow-card sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow !text-emerald-800">Verify this property</p>
          <h2 id="docs-heading" className="mt-1 font-serif text-2xl font-semibold">Verification pack</h2>
          <p className="mt-2 max-w-xl text-sm text-ink/70">
            These documents back this listing. Your lawyer can inspect the full copies and run an official search
            before you pay anything.
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">✓ {property.title_document}</span>
      </div>

      <ul className="mt-6 divide-y divide-ink/10 rounded-xl border border-ink/10">
        {docs.map((d, i) => (
          <li key={`${d.name}-${i}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <span className="flex items-center gap-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#005200" strokeWidth="1.8" aria-hidden="true">
                <path d="M7 3h7l5 5v13H7zM14 3v5h5" />
              </svg>
              <span>
                <span className="block text-sm font-semibold">{d.name}</span>
                <span className="block text-xs text-ink/60">{d.status}</span>
              </span>
            </span>
            {d.url ? (
              <a href={assetUrl(d.url)} target="_blank" rel="noopener" className="text-sm font-semibold text-gold-dark underline">
                View redacted preview
              </a>
            ) : (
              <span className="text-xs text-ink/60">Full copy on request</span>
            )}
          </li>
        ))}
      </ul>

      <button type="button" className="btn-primary mt-6" onClick={() => openLead({ type: 'documents', property })}>
        Request full copies for my lawyer
      </button>

      <div className="mt-6 rounded-xl bg-cream p-4">
        <p className="text-sm">
          <span className="font-semibold">You buy from {SITE.legalName}</span>
          <span className="text-ink/70">, a registered company. Pay only into the corporate account in this name.</span>
        </p>
        <CredentialBadges className="mt-3" />
      </div>
    </section>
  );
}
