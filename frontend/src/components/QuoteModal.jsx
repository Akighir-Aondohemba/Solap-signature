import { useEffect, useMemo, useRef, useState } from 'react';
import { submitLead, useSettings } from '../utils/api.js';
import { getUtm, trackEvent, trackLead } from '../utils/tracking.js';
import { useCurrency } from '../utils/currency.js';
import { buildSchedule } from '../utils/paymentSchedule.js';

const todayISO = () => new Date().toISOString().slice(0, 10);

/** "Get my payment schedule (PDF)": capture the lead, then build the PDF in the browser. */
export default function QuoteModal({ property, initialPlan = 0, onClose }) {
  const ref = useRef(null);
  const settings = useSettings();
  const { format } = useCurrency();
  const plans = property.payment_plans || [];
  const [form, setForm] = useState({ name: '', phone: '', email: '', plan: initialPlan, start: todayISO(), website: '' });
  const [status, setStatus] = useState({ state: 'idle', message: '', errors: {} });
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const plan = plans[Number(form.plan)] || plans[0];
  const preview = useMemo(() => (plan ? buildSchedule(plan, property.price_ngn, form.start || todayISO()) : null), [plan, property.price_ngn, form.start]);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const onCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    d?.addEventListener('cancel', onCancel);
    return () => d?.removeEventListener('cancel', onCancel);
  }, [onClose]);

  async function makePdf(reference) {
    const { downloadQuotePdf } = await import('../utils/quotePdf.js');
    await downloadQuotePdf({
      property, plan, startDate: form.start || todayISO(), settings, reference,
      buyer: { name: form.name, phone: form.phone, email: form.email },
    });
    trackEvent('quote_pdf_download', { property_title: property.title, plan: plan.name });
  }

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: 'loading', message: '', errors: {} });
    try {
      const res = await submitLead({
        lead_type: 'quote', name: form.name, phone: form.phone, email: form.email, property_id: property.id, website: form.website,
        message: `Plan: ${plan.name}; start date: ${form.start}`, page_url: window.location.href, ...getUtm(),
      });
      trackLead({ leadType: 'quote', propertyId: property.id, propertyTitle: property.title, value: preview?.total });
      const reference = res.lead_id ? `Q${res.lead_id}` : `Q${Date.now().toString(36).toUpperCase()}`;
      await makePdf(reference);
      setStatus({ state: 'success', message: res.message, errors: {}, whatsapp: res.whatsapp_url, reference });
    } catch (err) {
      setStatus({ state: 'error', message: err.message, errors: err.details || {} });
    }
  }

  const err = (k) => (status.errors?.[k] ? <p className="mt-1 text-xs text-red-700">{status.errors[k]}</p> : null);

  return (
    <dialog ref={ref} aria-labelledby="quote-title" className="lead-dialog w-full max-w-lg rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/70"
      onClick={(e) => e.target === ref.current && onClose()}>
      <div className="max-h-[90vh] overflow-y-auto p-6 sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Payment schedule</p>
            <h2 id="quote-title" className="mt-1 font-serif text-2xl font-semibold">Get your schedule as a PDF</h2>
            <p className="mt-1 text-sm text-ink/70">{property.title} · {property.area}, {property.city}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-ink/60 hover:bg-cream" aria-label="Close">✕</button>
        </div>

        {status.state === 'success' ? (
          <div className="space-y-4" role="status">
            <div className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
              Your PDF has downloaded (ref {status.reference}). {status.message}
            </div>
            <button type="button" className="btn-outline w-full" onClick={() => makePdf(status.reference)}>Download again</button>
            {status.whatsapp ? <a href={status.whatsapp} target="_blank" rel="noopener" className="btn-whatsapp w-full">Ask a question on WhatsApp</a> : null}
            <button type="button" className="btn-outline w-full" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="q-plan" className="label">Payment plan</label>
                <select id="q-plan" className="input" value={form.plan} onChange={update('plan')}>
                  {plans.map((p, i) => <option key={p.name + i} value={i}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="q-start" className="label">First payment date</label>
                <input id="q-start" type="date" className="input" min={todayISO()} value={form.start} onChange={update('start')} />
              </div>
            </div>
            {preview ? (
              <p className="rounded-lg bg-cream p-3 text-sm text-ink/80">
                {preview.rows.length > 1
                  ? <>Deposit <strong>{format(preview.rows[0].amount, { compact: true })}</strong>, then {preview.rows.length - 1} monthly payments of about <strong>{format(preview.rows[1].amount, { compact: true })}</strong>. Total {format(preview.total, { compact: true })}.</>
                  : <>One payment of <strong>{format(preview.total, { compact: true })}</strong>.</>}
              </p>
            ) : null}
            <div>
              <label htmlFor="q-name" className="label">Full name</label>
              <input id="q-name" className="input" autoComplete="name" value={form.name} onChange={update('name')} aria-invalid={!!status.errors?.name} />
              {err('name')}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="q-phone" className="label">Phone / WhatsApp</label>
                <input id="q-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={update('phone')} aria-invalid={!!status.errors?.phone} />
                {err('phone')}
              </div>
              <div>
                <label htmlFor="q-email" className="label">Email <span className="font-normal text-ink/60">(optional)</span></label>
                <input id="q-email" type="email" className="input" autoComplete="email" value={form.email} onChange={update('email')} aria-invalid={!!status.errors?.email} />
                {err('email')}
              </div>
            </div>
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} />
            </div>
            {status.state === 'error' ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{status.message}</p> : null}
            <button className="btn-gold w-full" disabled={status.state === 'loading'}>
              {status.state === 'loading' ? 'Preparing your PDF…' : 'Download my payment schedule'}
            </button>
            <p className="text-center text-xs text-ink/60">Indicative and subject to contract. We'll only use your details to follow up on this property.</p>
          </form>
        )}
      </div>
    </dialog>
  );
}
