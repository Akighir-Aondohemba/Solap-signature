import { useState } from 'react';
import SeoHead, { breadcrumbSchema, faqSchema } from '../components/SeoHead.jsx';
import { SITE, absoluteUrl } from '../data/site.js';
import { submitLead } from '../utils/api.js';
import { getUtm, trackLead } from '../utils/tracking.js';

const FAQS = [
  { q: 'Who can join?', a: 'Registered realtors, estate agents, and professionals with a network of serious buyers in Nigeria or abroad.' },
  { q: 'How do I get credit for a buyer?', a: 'Share your personal link. Any enquiry your buyer makes after opening it is tagged with your partner code for 90 days, and you can also introduce buyers to us directly.' },
  { q: 'When is commission paid?', a: 'Commission terms, rates and payment timing are agreed in writing when your application is approved.' },
  { q: 'Do I need to handle documentation?', a: 'No. Our sales and documentation team handles inspections, title verification, contracts and payments. You stay informed throughout.' },
];

export default function Partners() {
  return (
    <>
      <SeoHead
        title="Realtor & Referral Partner Programme"
        description={`Refer buyers to verified ${SITE.name} developments in Abuja and Lagos and earn commission. Apply to get your partner code and referral link.`}
        path="/partners"
        jsonLd={[breadcrumbSchema([['Home', '/'], ['Partners', '/partners']]), faqSchema(FAQS)]}
      />
      <section className="bg-ink text-white">
        <div className="container-site grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow !text-gold-light">Partner programme</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight sm:text-5xl">Refer buyers. Earn on every completed sale.</h1>
            <p className="mt-5 text-lg text-white/80">
              Realtors and agents across Nigeria and the diaspora can sell verified {SITE.name} properties with full support:
              documents ready for inspection, flexible payment plans and a team that closes the deal with you.
            </p>
            <ul className="mt-6 space-y-2 text-white/80">
              <li>✓ Your own referral link, tracked for 90 days</li>
              <li>✓ Marketing material: photos, brochures, videos</li>
              <li>✓ Verified titles your buyers can check</li>
            </ul>
          </div>
          <ApplyForm />
        </div>
      </section>

      <section className="section" aria-labelledby="how-heading">
        <div className="container-site">
          <h2 id="how-heading" className="section-title">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            {[
              ['Apply', 'Fill in the short form. We review applications within 2 business days.'],
              ['Get your link', `You receive a partner code and a link like ${absoluteUrl('/').replace(/^https?:\/\//, '')}?ref=YOURCODE.`],
              ['Share', 'Send listings to your buyers. Their enquiries are credited to you automatically.'],
              ['Earn', 'Receive commission on completed sales, under the terms agreed with you in writing.'],
            ].map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-white p-5 shadow-card">
                <span className="font-serif text-3xl font-semibold text-gold-dark">{i + 1}</span>
                <h3 className="mt-2 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-ink/70">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="pfaq-heading">
        <div className="container-site max-w-3xl">
          <h2 id="pfaq-heading" className="section-title">Partner FAQs</h2>
          <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {FAQS.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{q}<span className="text-gold-dark transition group-open:rotate-45" aria-hidden="true">+</span></summary>
                <p className="mt-3 text-ink/70">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function ApplyForm() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', company: '', city: '', message: '', website: '' });
  const [status, setStatus] = useState({ state: 'idle', message: '', errors: {} });
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: 'loading', message: '', errors: {} });
    try {
      const res = await submitLead({ ...form, lead_type: 'partner', page_url: window.location.href, ...getUtm() });
      trackLead({ leadType: 'partner' });
      setStatus({ state: 'success', message: res.message, errors: {}, whatsapp: res.via_whatsapp ? res.whatsapp_url : null });
    } catch (err) {
      setStatus({ state: 'error', message: err.message, errors: err.details || {} });
    }
  }

  if (status.state === 'success') {
    return (
      <div className="rounded-2xl bg-white p-6 text-ink shadow-2xl" role="status">
        <h2 className="font-serif text-2xl font-semibold">Application received</h2>
        <p className="mt-2 text-ink/70">{status.message}</p>
        {status.whatsapp ? <a href={status.whatsapp} target="_blank" rel="noopener" className="btn-whatsapp mt-4 w-full">Send my application on WhatsApp</a> : null}
      </div>
    );
  }
  const fieldErr = (k) => (status.errors[k] ? <p className="mt-1 text-xs text-red-700">{status.errors[k]}</p> : null);
  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl bg-white p-6 text-ink shadow-2xl" aria-labelledby="apply-heading">
      <h2 id="apply-heading" className="font-serif text-2xl font-semibold">Apply to become a partner</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="pa-name" className="label">Full name</label><input id="pa-name" className="input" autoComplete="name" value={form.name} onChange={update('name')} />{fieldErr('name')}</div>
        <div><label htmlFor="pa-company" className="label">Company <span className="font-normal text-ink/60">(optional)</span></label><input id="pa-company" className="input" autoComplete="organization" value={form.company} onChange={update('company')} /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="pa-phone" className="label">Phone / WhatsApp</label><input id="pa-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={update('phone')} />{fieldErr('phone')}</div>
        <div><label htmlFor="pa-email" className="label">Email</label><input id="pa-email" type="email" className="input" autoComplete="email" value={form.email} onChange={update('email')} />{fieldErr('email')}</div>
      </div>
      <div><label htmlFor="pa-city" className="label">City / country</label><input id="pa-city" className="input" value={form.city} onChange={update('city')} placeholder="Abuja, Lagos, London…" /></div>
      <div><label htmlFor="pa-msg" className="label">Tell us about your experience <span className="font-normal text-ink/60">(optional)</span></label><textarea id="pa-msg" className="input min-h-[80px]" value={form.message} onChange={update('message')} /></div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} /></div>
      {status.state === 'error' ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{status.message}</p> : null}
      <button className="btn-gold w-full" disabled={status.state === 'loading'}>{status.state === 'loading' ? 'Sending…' : 'Apply now'}</button>
    </form>
  );
}
