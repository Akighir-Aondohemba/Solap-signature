import { useId, useState } from 'react';
import { submitLead } from '../utils/api.js';
import { getUtm, trackLead } from '../utils/tracking.js';

/**
 * Compact sign-up form used for property alerts and the newsletter.
 * `fields`: which inputs to show (name, email, phone). `extra`: payload merged into the lead.
 */
export default function LeadInlineForm({ type, fields = ['email'], extra = {}, cta = 'Subscribe', dark = false, children }) {
  const id = useId();
  const [form, setForm] = useState({ name: '', email: '', phone: '', website: '' });
  const [status, setStatus] = useState({ state: 'idle', message: '', errors: {}, whatsapp: null });
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const inputCls = dark ? 'input !border-white/20 !bg-white/10 !text-white placeholder:!text-white/50' : 'input';

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: 'loading', message: '', errors: {}, whatsapp: null });
    try {
      const res = await submitLead({ ...form, ...extra, lead_type: type, page_url: window.location.href, ...getUtm() });
      trackLead({ leadType: type });
      setStatus({ state: 'success', message: res.message, errors: {}, whatsapp: res.via_whatsapp ? res.whatsapp_url : null });
    } catch (err) {
      setStatus({ state: 'error', message: err.message, errors: err.details || {}, whatsapp: null });
    }
  }

  if (status.state === 'success') {
    return (
      <div role="status" className={`rounded-xl p-4 text-sm ${dark ? 'bg-white/10 text-white' : 'bg-emerald-50 text-emerald-900'}`}>
        {status.message}
        {status.whatsapp ? <a href={status.whatsapp} target="_blank" rel="noopener" className="btn-whatsapp mt-3 w-full">Send on WhatsApp</a> : null}
      </div>
    );
  }

  const placeholders = { name: 'Your name', email: 'Email address', phone: 'WhatsApp number (optional)' };
  const types = { name: 'text', email: 'email', phone: 'tel' };
  const auto = { name: 'name', email: 'email', phone: 'tel' };
  const errorText = Object.values(status.errors || {})[0];

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      {children}
      <div className={`grid gap-3 ${fields.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {fields.map((f) => (
          <div key={f}>
            <label htmlFor={`${id}-${f}`} className="sr-only">{placeholders[f]}</label>
            <input id={`${id}-${f}`} className={inputCls} type={types[f]} autoComplete={auto[f]} placeholder={placeholders[f]}
              value={form[f]} onChange={update(f)} aria-invalid={!!status.errors?.[f]} />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} />
      </div>
      {status.state === 'error' ? <p role="alert" className={`text-xs ${dark ? 'text-red-200' : 'text-red-700'}`}>{errorText || status.message}</p> : null}
      <button className={dark ? 'btn-gold w-full' : 'btn-primary w-full'} disabled={status.state === 'loading'}>
        {status.state === 'loading' ? 'Sending…' : cta}
      </button>
    </form>
  );
}
