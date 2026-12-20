import { Link } from 'react-router-dom';
import SeoHead, { breadcrumbSchema } from '../components/SeoHead.jsx';
import { useInspection } from '../components/InspectionModal.jsx';
import { SITE, STATUS_LABELS, TEAM, assetUrl, directionsUrl, organizationSchema, telHref, visible } from '../data/site.js';
import { whatsappUrl } from '../utils/tracking.js';
import { SocialLinks } from '../components/SocialIcons.jsx';
import Testimonials from '../components/Testimonials.jsx';
import { CredentialCards } from '../components/Credentials.jsx';
import { getProperties, useApiData, useInitialData, useSettings } from '../utils/api.js';

const VALUES = [
  ['Transparency', 'Title documents, approvals and prices disclosed up front, and progress published with dates.'],
  ['Speed of documentation', 'Contracts, receipts and allocation letters issued promptly, so buyers are never left waiting for paperwork.'],
  ['Investor-first', 'Locations and specifications chosen for long-term value, rental demand and resale.'],
  ['Craftsmanship', 'Premium finishes, sound engineering and estate infrastructure that lasts.'],
];

export default function About() {
  const initial = useInitialData();
  const settings = useSettings();
  const { openLead } = useInspection();
  const { data } = useApiData((s) => getProperties({}, s), [], initial.properties ? { data: initial.properties } : undefined);
  const portfolio = data?.data || [];
  const team = visible(TEAM);
  const byStatus = portfolio.reduce((acc, p) => ({ ...acc, [p.status]: (acc[p.status] || 0) + 1 }), {});

  return (
    <>
      <SeoHead
        title="About Solap Signature Properties Limited | Verified Real Estate Developer"
        description="Solap Signature Properties Limited (RC 1994384) is a CAC-registered, SCUML-registered developer of verified luxury homes and land in Abuja. See our certificates, track record and commitments to buyers."
        path="/about-solap-signature"
        jsonLd={[
          { ...organizationSchema(settings), '@type': ['RealEstateAgent', 'Organization'] },
          breadcrumbSchema([['Home', '/'], ['About', '/about-solap-signature']]),
        ]}
      />

      <section className="bg-ink text-white">
        <div className="container-site py-16 sm:py-24">
          <p className="eyebrow !text-gold-light">About us</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Building trust into every square metre.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/80">
            {SITE.legalName} is a real estate development and sales company based in Abuja, with
            every one of our estates in prime and emerging districts of the FCT. We exist to make luxury property ownership verifiable, documented and simple, whether you live in Maitama or Manchester.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="values-heading">
        <div className="container-site">
          <p className="eyebrow">What we stand for</p>
          <h2 id="values-heading" className="section-title">Our commitments to buyers</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(([t, d]) => (
              <div key={t} className="rounded-2xl bg-white p-6 shadow-card">
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-ink/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {team.length ? (
        <section className="section bg-white" aria-labelledby="team-heading">
          <div className="container-site">
            <p className="eyebrow">Leadership</p>
            <h2 id="team-heading" className="section-title">The people accountable to you</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((m, i) => (
                <figure key={`${m.name}-${i}`} className="relative rounded-2xl bg-cream p-5">
                  {m.sample ? <span className="badge absolute right-7 top-7 z-10 bg-white text-gold-dark">Sample</span> : null}
                  {m.photo ? <img src={assetUrl(m.photo)} alt={m.name} className="aspect-square w-full rounded-xl object-cover" loading="lazy" /> : null}
                  <figcaption className="mt-4">
                    <span className="block font-semibold">{m.name}</span>
                    <span className="block text-sm text-gold-dark">{m.role}</span>
                    {m.bio ? <span className="mt-2 block text-sm text-ink/70">{m.bio}</span> : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section bg-white" aria-labelledby="record-heading">
        <div className="container-site">
          <p className="eyebrow">Track record</p>
          <h2 id="record-heading" className="section-title">Our current portfolio</h2>
          <dl className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {Object.entries(STATUS_LABELS).map(([k, label]) => (
              <div key={k} className="rounded-2xl border border-ink/10 p-5 text-center">
                <dt className="text-xs uppercase tracking-wider text-ink/60">{label}</dt>
                <dd className="mt-1 font-serif text-3xl font-semibold">{byStatus[k] || 0}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/60">
                <tr><th className="py-3">Development</th><th>Location</th><th>Title</th><th>Status</th></tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {portfolio.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-medium"><Link to={`/properties/${p.slug}`} className="hover:text-gold-dark">{p.title}</Link></td>
                    <td>{p.area}, {p.city}</td>
                    <td>{p.title_document}</td>
                    <td>{STATUS_LABELS[p.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Testimonials />

      <section id="credentials" className="section scroll-mt-24 bg-white" aria-labelledby="credentials-heading">
        <div className="container-site">
          <div data-reveal="up" className="max-w-2xl">
            <p className="eyebrow">Registered &amp; regulated</p>
            <h2 id="credentials-heading" className="section-title">Our company certificates</h2>
            <p className="mt-4 text-ink/70">
              {SITE.legalName} was incorporated in Abuja on 2 November 2022 under the Companies and Allied Matters Act 2020 and is
              registered with the EFCC's Special Control Unit Against Money Laundering. Tap a certificate to view it in full, search our
              RC number on the CAC portal, and ask to see the originals when you visit.
            </p>
          </div>
          <CredentialCards className="mt-10" />
        </div>
      </section>

      <section className="section" aria-labelledby="verify-heading">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Verify us</p>
            <h2 id="verify-heading" className="section-title">Don't take our word for it</h2>
            <p className="mt-4 text-ink/70">
              We want every buyer to check us independently. Ask for our company registration details, visit our office, have your lawyer search the title of any
              development, and ask to speak with existing buyers.
            </p>
            {SITE.rcNumber ? <p className="mt-4 font-semibold">CAC registration: RC {SITE.rcNumber} · SCUML registration: {SITE.scumlNumber}</p> : null}
          </div>
          <div className="overflow-hidden rounded-2xl bg-white shadow-card">
            <img src={assetUrl(SITE.officePhoto)} alt={`${SITE.name} office`} width="1200" height="800" loading="lazy" className="aspect-[16/9] w-full object-cover" />
            <div className="p-6">
            <h3 className="font-semibold">Visit or call us</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink/80">
              {SITE.offices.map((o) => (
                <li key={o.city}>
                  <strong>{o.label}:</strong> {o.address}{' '}
                  <a className="font-semibold text-gold-dark underline" href={directionsUrl(o.address)} target="_blank" rel="noopener">Get directions</a>
                </li>
              ))}
              <li>
                <strong>Phone:</strong>{' '}
                {(settings.phones || [settings.sales_phone]).map((ph, i) => (
                  <span key={ph}>{i ? ', ' : ''}<a className="underline" href={telHref(ph)}>{ph}</a></span>
                ))}
              </li>
              <li><strong>WhatsApp:</strong> <a className="underline" href={whatsappUrl(settings.whatsapp_number, 'Hello Solap Signature, I have an enquiry.')} target="_blank" rel="noopener">+{settings.whatsapp_number.replace(/^(\d{3})(\d{3})(\d{3})(\d+)$/, '$1 $2 $3 $4')}</a></li>
              <li><strong>Email:</strong> <a className="underline" href={`mailto:${settings.sales_email}`}>{settings.sales_email}</a></li>
              <li><strong>Hours:</strong> {SITE.hours}</li>
            </ul>
            <SocialLinks className="mt-5" />
            <button type="button" className="btn-primary mt-6 w-full" onClick={() => openLead({ type: 'callback' })}>Request a call back</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
