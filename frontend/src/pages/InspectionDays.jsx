import { useEffect, useState } from 'react';
import SeoHead, { breadcrumbSchema } from '../components/SeoHead.jsx';
import { formatDate } from '../components/MilestoneTracker.jsx';
import { SITE, absoluteUrl } from '../data/site.js';
import { getInspectionDays, submitLead, useApiData, useInitialData, useSettings } from '../utils/api.js';
import { getUtm, trackLead, whatsappUrl } from '../utils/tracking.js';

const weekday = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });

export default function InspectionDays() {
  const initial = useInitialData();
  const settings = useSettings();
  const { data } = useApiData((s) => getInspectionDays(s), [], initial.inspectionDays ? { data: initial.inspectionDays } : undefined);
  const [today, setToday] = useState(null);
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  // Hide past dates once mounted (the pre-rendered page lists everything known at build time).
  const days = (data?.data || []).filter((d) => !today || d.event_date >= today);
  const [selected, setSelected] = useState(null);
  const day = days.find((d) => d.id === selected) || null;

  return (
    <>
      <SeoHead
        title="Group Inspection Days in Abuja and Lagos"
        description="Join a free guided group inspection of Solap developments in Abuja and Lagos. Pick a date, reserve your seat and meet our team on site."
        path="/inspection-days"
        jsonLd={[
          breadcrumbSchema([['Home', '/'], ['Inspection days', '/inspection-days']]),
          ...days.map((d) => ({
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: `Group property inspection, ${d.city}`,
            startDate: `${d.event_date}T${/^\d{1,2}:\d{2}$/.test(d.start_time) ? d.start_time.padStart(5, '0') : '10:00'}:00+01:00`,
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            isAccessibleForFree: true,
            description: `Guided inspection of ${d.developments}. ${d.notes}`.trim(),
            location: { '@type': 'Place', name: d.meeting_point, address: { '@type': 'PostalAddress', addressLocality: d.city, addressCountry: 'NG' } },
            organizer: { '@type': 'Organization', name: SITE.name, url: absoluteUrl('/') },
            offers: { '@type': 'Offer', price: 0, priceCurrency: 'NGN', availability: 'https://schema.org/InStock', url: absoluteUrl('/inspection-days') },
          })),
        ]}
      />
      <section className="bg-ink text-white">
        <div className="container-site py-14 sm:py-20">
          <p className="eyebrow !text-gold-light">Inspection days</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold sm:text-5xl">See several developments in one morning, with our team</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">
            Free guided group inspections. Meet at the pickup point, ride with us to each site, ask the engineers and our
            documentation team anything, and inspect the title documents on the day.
          </p>
        </div>
      </section>

      <div className="container-site grid gap-10 py-12 lg:grid-cols-[1fr_400px]">
        <section aria-labelledby="dates-heading">
          <h2 id="dates-heading" className="section-title">Upcoming dates</h2>
          {days.length ? (
            <ul className="mt-6 space-y-4">
              {days.map((d) => (
                <li key={d.id} className={`rounded-2xl bg-white p-6 shadow-card ring-2 transition ${selected === d.id ? 'ring-gold' : 'ring-transparent'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow">{d.city}</p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold">{weekday(d.event_date)} {formatDate(d.event_date)}</h3>
                      <p className="mt-1 text-sm text-ink/70">From {d.start_time} · Meeting point: {d.meeting_point}</p>
                      {d.developments ? <p className="mt-3 text-sm"><strong>Developments:</strong> {d.developments}</p> : null}
                      {d.notes ? <p className="mt-1 text-sm text-ink/70">{d.notes}</p> : null}
                    </div>
                    <button type="button" className="btn-gold" onClick={() => { setSelected(d.id); document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth' }); }}>
                      Reserve a seat
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-2xl bg-white p-6 text-ink/70 shadow-card">
              New dates are announced soon. <a className="font-semibold text-gold-dark underline" href={whatsappUrl(settings.whatsapp_number, 'Hello, please tell me about the next group inspection day.')} target="_blank" rel="noopener">Ask us on WhatsApp</a> or book a private inspection.
            </p>
          )}
        </section>

        <aside id="reserve" className="lg:sticky lg:top-24 lg:self-start">
          <ReserveForm day={day} days={days} onPick={setSelected} />
        </aside>
      </div>
    </>
  );
}

function ReserveForm({ day, days, onPick }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', people: '1', website: '' });
  const [status, setStatus] = useState({ state: 'idle', message: '', errors: {} });
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (!day) {
      setStatus({ state: 'error', message: 'Please choose a date first.', errors: {} });
      return;
    }
    setStatus({ state: 'loading', message: '', errors: {} });
    try {
      const res = await submitLead({
        lead_type: 'inspection', name: form.name, phone: form.phone, email: form.email, website: form.website,
        preferred_date: day.event_date, inspection_mode: 'physical',
        message: `Group inspection: ${day.city} · ${day.meeting_point} · ${form.people} ${form.people === '1' ? 'person' : 'people'}`,
        page_url: window.location.href, ...getUtm(),
      });
      trackLead({ leadType: 'group_inspection' });
      setStatus({ state: 'success', message: res.message, errors: {}, whatsapp: res.via_whatsapp ? res.whatsapp_url : null });
    } catch (err) {
      setStatus({ state: 'error', message: err.message, errors: err.details || {} });
    }
  }

  if (status.state === 'success') {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-card" role="status">
        <h2 className="font-serif text-2xl font-semibold">Seat requested</h2>
        <p className="mt-2 text-ink/70">{status.message}</p>
        {status.whatsapp ? <a href={status.whatsapp} target="_blank" rel="noopener" className="btn-whatsapp mt-4 w-full">Send my reservation on WhatsApp</a> : null}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl bg-white p-6 shadow-card" aria-labelledby="reserve-heading">
      <h2 id="reserve-heading" className="font-serif text-2xl font-semibold">Reserve your seat</h2>
      <div>
        <label htmlFor="r-day" className="label">Date</label>
        <select id="r-day" className="input" value={day?.id || ''} onChange={(e) => onPick(Number(e.target.value) || null)}>
          <option value="">Choose a date</option>
          {days.map((d) => <option key={d.id} value={d.id}>{formatDate(d.event_date)} · {d.city}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="r-name" className="label">Full name</label>
        <input id="r-name" className="input" autoComplete="name" value={form.name} onChange={update('name')} />
        {status.errors.name ? <p className="mt-1 text-xs text-red-700">{status.errors.name}</p> : null}
      </div>
      <div>
        <label htmlFor="r-phone" className="label">Phone / WhatsApp</label>
        <input id="r-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={update('phone')} />
        {status.errors.phone ? <p className="mt-1 text-xs text-red-700">{status.errors.phone}</p> : null}
      </div>
      <div className="grid grid-cols-[1fr_110px] gap-3">
        <div>
          <label htmlFor="r-email" className="label">Email <span className="font-normal text-ink/60">(optional)</span></label>
          <input id="r-email" type="email" className="input" autoComplete="email" value={form.email} onChange={update('email')} />
        </div>
        <div>
          <label htmlFor="r-people" className="label">People</label>
          <select id="r-people" className="input" value={form.people} onChange={update('people')}>
            {['1', '2', '3', '4', '5'].map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} /></div>
      {status.state === 'error' ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{status.message}</p> : null}
      <button className="btn-gold w-full" disabled={status.state === 'loading'}>{status.state === 'loading' ? 'Sending…' : 'Reserve my seat'}</button>
      <p className="text-xs text-ink/60">Free. We'll confirm by phone or WhatsApp a few days before.</p>
    </form>
  );
}
