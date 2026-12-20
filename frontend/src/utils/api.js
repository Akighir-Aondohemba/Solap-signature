/**
 * API client + shared data contexts.
 *
 * - Calls the PHP endpoints in /api (same origin on cPanel).
 * - In `npm run dev` only, falls back to the sample seed when the PHP API isn't running.
 * - DataProvider exposes the data the page was pre-rendered with (window.__INITIAL_DATA__),
 *   so hydration renders exactly what the server rendered, then pages refresh in the background.
 */
import { createContext, createElement, useContext, useEffect, useState } from 'react';
import { STATIC_MODE, absoluteUrl } from '../data/site.js';

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(file, { params, method = 'GET', body, signal } = {}) {
  const query = params
    ? '?' +
      new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
      ).toString()
    : '';
  if (STATIC_MODE) return Promise.reject(new ApiError('Static mode', 0));
  const res = await fetch(`${API_BASE}/${file}${query}`, {
    method,
    signal,
    // FormData (file uploads) sets its own multipart Content-Type; everything else is JSON.
    headers: body && !(body instanceof FormData) ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok || !json || json.success === false) {
    throw new ApiError(json?.error || `Request failed (${res.status})`, res.status, json?.errors);
  }
  return json;
}

/** Development convenience: use the sample seed when the PHP API is offline. */
async function withDevFallback(promise, fallback) {
  if (STATIC_MODE) {
    // GitHub Pages edition: answer from the bundled sample data, never touch the network.
    promise.catch(() => {});
    const { SEED } = await import('../data/seed.js');
    const result = fallback(SEED);
    if (!result) throw new ApiError('Not found', 404);
    return result;
  }
  try {
    return await promise;
  } catch (err) {
    if (import.meta.env.DEV && (err.status === undefined || err.status >= 500 || err.status === 404) && fallback) {
      const { SEED } = await import('../data/seed.js');
      const result = fallback(SEED);
      if (result) {
        console.info('[dev] PHP API unavailable, using sample seed data.');
        return result;
      }
    }
    throw err;
  }
}

export const getProperties = (params = {}, signal) =>
  withDevFallback(request('properties.php', { params: { limit: 200, ...params }, signal }), (s) => ({
    data: s.properties,
    meta: { total: s.properties.length },
  }));

export const getProperty = (slug, signal) =>
  withDevFallback(request('properties.php', { params: { slug }, signal }), (s) => {
    const data = s.properties.find((p) => p.slug === slug);
    return data ? { data } : null;
  });

export const getInsights = (params = {}, signal) =>
  withDevFallback(request('insights.php', { params: { limit: 50, ...params }, signal }), (s) => ({
    data: s.insights.map(({ content, ...rest }) => rest),
    meta: { categories: [...new Set(s.insights.map((a) => a.category))] },
  }));

export const getInsight = (slug, signal) =>
  withDevFallback(request('insights.php', { params: { slug }, signal }), (s) => {
    const a = s.insights.find((i) => i.slug === slug);
    return a ? { data: { ...a, related_property: s.properties.find((p) => p.id === a.related_property_id) || null } } : null;
  });

export const getMilestones = (propertyId, signal) =>
  withDevFallback(request('milestones.php', { params: { property_id: propertyId }, signal }), (s) => {
    const data = s.milestones
      .filter((m) => m.property_id === propertyId)
      .sort((a, b) => b.milestone_date.localeCompare(a.milestone_date));
    return { data, meta: { progress_pct: Math.max(0, ...data.map((m) => m.progress_pct)) } };
  });

export const getInspectionDays = (signal) =>
  withDevFallback(request('inspection-days.php', { signal }), (s) => ({ data: s.inspectionDays }));

export const getSettings = (signal) =>
  withDevFallback(request('settings.php', { signal }), (s) => ({ data: s.settings }));

const LEAD_LABELS = {
  inspection: 'Inspection booking',
  brochure: 'Brochure request',
  callback: 'Call-back request',
  diaspora: 'Diaspora call request',
  enquiry: 'Enquiry',
  documents: 'Verification pack request',
  alerts: 'Property alert sign-up',
  newsletter: 'Newsletter sign-up',
  quote: 'Payment schedule request',
  partner: 'Partner programme application',
  career: 'Job application',
};

// Static-edition lead destinations (set as GitHub repository variables, see README).
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY || '';
const SHEETS_WEBHOOK = import.meta.env.VITE_SHEETS_WEBHOOK || '';

async function sendToWeb3Forms(record, subject) {
  if (!WEB3FORMS_KEY) return false;
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject, from_name: 'Solap Signature website', ...record }),
    });
    const json = await res.json().catch(() => ({}));
    return res.ok && json.success !== false;
  } catch {
    return false;
  }
}

async function sendToSheets(record) {
  if (!SHEETS_WEBHOOK) return false;
  try {
    // Apps Script web apps don't send CORS headers: post as text/plain in no-cors mode (response is opaque).
    await fetch(SHEETS_WEBHOOK, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(record) });
    return true;
  } catch {
    return false;
  }
}

/** CV uploads for job applications: PDF or Word, up to 5 MB (checked again on the server / in Apps Script). */
export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_EXTENSIONS = ['pdf', 'doc', 'docx'];
export function cvError(file) {
  if (!file) return 'Please upload your CV (PDF or Word, up to 5 MB).';
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!CV_EXTENSIONS.includes(ext)) return 'Please upload your CV as a PDF or Word document (.pdf, .doc or .docx).';
  if (file.size > CV_MAX_BYTES) return 'Your CV is larger than 5 MB. Please save a smaller copy (for example, export it as PDF) and try again.';
  if (file.size === 0) return 'That file is empty. Please choose your CV again.';
  return '';
}
const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/**
 * Static edition: there is no server to store leads, so the request is handed to WhatsApp
 * with every detail pre-filled. The visitor taps "Send" in WhatsApp to deliver it.
 */
async function staticLead(payload) {
  const errors = {};
  const type = payload.lead_type;
  const phoneOptional = type === 'newsletter' || type === 'alerts';
  if (!phoneOptional && (!payload.name || payload.name.trim().length < 2)) errors.name = 'Please enter your full name.';
  if ((payload.phone || !phoneOptional) && !/^\+?[0-9][0-9\s\-().]{6,24}$/.test(payload.phone || ''))
    errors.phone = 'Please enter a valid phone number, with country code if outside Nigeria.';
  if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) errors.email = 'Please enter a valid email address.';
  if (['brochure', 'newsletter', 'documents', 'partner', 'career'].includes(type) && !payload.email) errors.email = 'Please enter your email address.';
  if (type === 'alerts' && !payload.phone && !payload.email) errors.email = 'Enter an email or a WhatsApp number for your alerts.';
  if (payload.lead_type === 'inspection' && !payload.preferred_date) errors.preferred_date = 'Please choose an inspection date.';
  if (type === 'career' && cvError(payload.cv_file)) errors.cv = cvError(payload.cv_file);
  if (Object.keys(errors).length) throw new ApiError('Please correct the highlighted fields.', 422, errors);
  if (payload.website) return { success: true, message: 'Thank you.' };

  const { SEED } = await import('../data/seed.js');
  const property = SEED.properties.find((p) => p.id === payload.property_id);
  const lines = [
    `Hello Solap Signature, ${LEAD_LABELS[payload.lead_type] || 'Enquiry'}:`,
    payload.name && `Name: ${payload.name}`,
    payload.phone && `Phone: ${payload.phone}`,
    payload.email && `Email: ${payload.email}`,
    payload.country && `Country: ${payload.country}`,
    property && `Property: ${property.title} (${absoluteUrl(`/properties/${property.slug}`)})`,
    payload.preferred_date && `Preferred date: ${payload.preferred_date}${payload.inspection_mode ? ` (${payload.inspection_mode === 'virtual' ? 'live video call' : 'on-site visit'})` : ''}`,
    payload.budget && `Budget: ${payload.budget}`,
    payload.company && `Company: ${payload.company}`,
    payload.city && `City: ${payload.city}`,
    payload.message && `Note: ${payload.message}`,
    payload.referral_code && `Referred by partner: ${payload.referral_code}`,
    payload.cv_file && `CV: ${payload.cv_file.name} (I will attach it in this chat)`,
  ].filter(Boolean);
  const whatsapp_url = `https://wa.me/${String(SEED.settings.whatsapp_number).replace(/\D/g, '')}?text=${encodeURIComponent(lines.join('\n'))}`;

  const record = {
    submitted_at: new Date().toISOString(),
    lead_type: type,
    name: payload.name || '',
    phone: payload.phone || '',
    email: payload.email || '',
    country: payload.country || '',
    property: property ? property.title : '',
    preferred_date: payload.preferred_date || '',
    inspection_mode: payload.inspection_mode || '',
    budget: payload.budget || '',
    message: payload.message || '',
    utm_source: payload.utm_source || '',
    utm_medium: payload.utm_medium || '',
    utm_campaign: payload.utm_campaign || '',
    referral_code: payload.referral_code || '',
    company: payload.company || '',
    city: payload.city || '',
    page_url: payload.page_url || '',
    cv_name: payload.cv_file ? payload.cv_file.name : '',
  };
  const subject = `New ${LEAD_LABELS[type] || 'enquiry'}: ${record.name || record.email}${property ? ` (${property.title})` : ''}`;
  // The CV itself goes only to the Google Sheet script, which saves it to a private Drive folder and
  // attaches it to the notification email. Web3Forms receives the details without the file.
  const sheetRecord = payload.cv_file
    ? { ...record, cv_type: payload.cv_file.type || '', cv_base64: await fileToBase64(payload.cv_file) }
    : record;
  const [mailed, sheeted] = await Promise.all([sendToWeb3Forms(record, subject), sendToSheets(sheetRecord)]);

  // A CV can only be stored by the Google Sheet script. Without it, ask the applicant to send the file on WhatsApp.
  if (payload.cv_file && !sheeted) {
    return {
      success: true,
      message: mailed
        ? 'Your details have been received. To complete your application, tap below and attach your CV in the WhatsApp chat.'
        : 'Almost done: tap below to send your application on WhatsApp, then attach your CV in the chat.',
      whatsapp_url,
      via_whatsapp: true,
    };
  }

  if (mailed || sheeted) {
    const messages = {
      inspection: 'Your inspection request has been received. Our team will contact you to confirm.',
      documents: 'Thank you! We will email the verification pack and arrange access for your lawyer.',
      alerts: 'You are on the list. We will tell you as soon as a matching property is released.',
      newsletter: 'Thank you for subscribing. Look out for our next investor update.',
      quote: 'Your payment schedule is ready to download. An advisor will be in touch to answer any questions.',
      partner: 'Thank you for applying. We will review your application and send your partner code and referral link within 2 business days.',
      career: 'Thank you for applying. We read every application and will contact you by phone or email if you are shortlisted.',
    };
    return { success: true, message: messages[type] || 'Thank you! Our team will be in touch shortly.', whatsapp_url, via_whatsapp: false };
  }
  // No lead destination configured (or it failed): hand the request to WhatsApp.
  return {
    success: true,
    message: type === 'career'
      ? 'Almost done: tap the button below to send your application to our team on WhatsApp.'
      : 'Almost done: tap the button below to send your request to our sales team on WhatsApp.',
    whatsapp_url,
    via_whatsapp: true,
  };
}

/** Payloads with a CV are sent to the PHP API as multipart form data; the rest as JSON. */
function toFormData(payload) {
  const data = new FormData();
  for (const [k, v] of Object.entries(payload)) {
    if (v === undefined || v === null) continue;
    if (k === 'cv_file') data.append('cv', v, v.name);
    else data.append(k, String(v));
  }
  return data;
}

export const submitLead = (payload) =>
  STATIC_MODE
    ? staticLead(payload)
    : request('leads.php', { method: 'POST', body: payload.cv_file ? toFormData(payload) : payload });

// ------------------------------------------------------------------ Initial (pre-rendered) data

const DataContext = createContext({});

export function DataProvider({ value, children }) {
  return createElement(DataContext.Provider, { value: value || {} }, children);
}

export const useInitialData = () => useContext(DataContext);

// ------------------------------------------------------------------ Site settings (WhatsApp, USD rate…)

export const DEFAULT_SETTINGS = {
  usd_rate: 1500,
  gbp_rate: 1950,
  eur_rate: 1700,
  cad_rate: 1080,
  booking_url: '',
  whatsapp_number: import.meta.env.VITE_WHATSAPP_NUMBER || '2349122650173',
  sales_phone: '+234 708 232 6409',
  phones: ['+234 708 232 6409', '+234 703 350 1954', '+234 912 265 0173'],
  sales_email: 'solapsignature@gmail.com',
};

const BOOKING_URL_ENV = import.meta.env.VITE_BOOKING_URL || '';
const SettingsContext = createContext(DEFAULT_SETTINGS);

export function SettingsProvider({ initial, children }) {
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS, ...(initial || {}), booking_url: initial?.booking_url || BOOKING_URL_ENV });
  useEffect(() => {
    const ctrl = new AbortController();
    getSettings(ctrl.signal)
      .then((r) => r?.data && setSettings((prev) => ({ ...prev, ...r.data, booking_url: r.data.booking_url || BOOKING_URL_ENV })))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return createElement(SettingsContext.Provider, { value: settings }, children);
}

export const useSettings = () => useContext(SettingsContext);

/**
 * Small data hook: seeds state from pre-rendered data, then refreshes from the API.
 * `loader(signal)` must resolve to the API JSON.
 */
export function useApiData(loader, deps, initial) {
  const [state, setState] = useState({ data: initial ?? null, loading: initial == null, error: null });
  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: s.data == null, error: null }));
    loader(ctrl.signal)
      .then((json) => !ctrl.signal.aborted && setState({ data: json, loading: false, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState((s) => ({ ...s, loading: false, error }));
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
