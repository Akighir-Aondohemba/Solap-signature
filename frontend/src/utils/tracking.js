/**
 * Conversion tracking: UTM capture, GA4 (gtag), Meta Pixel and a GTM-style dataLayer.
 * Everything is optional — with no IDs configured, events go to window.dataLayer only.
 */

const UTM_KEY = 'solap-utm';
const REF_KEY = 'solap-ref';
const REF_DAYS = 90; // a partner's referral is credited for 90 days after the visitor first opens their link
const GA_ID = import.meta.env.VITE_GA_ID;
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID;
const isBrowser = typeof window !== 'undefined';
const CONSENT_KEY = 'solap-consent'; // 'granted' | 'denied'
let analyticsLoaded = false;

/** True when Google Analytics or the Meta Pixel is configured (only then is a cookie banner needed). */
export const ANALYTICS_CONFIGURED = Boolean(GA_ID || PIXEL_ID);

export function getConsent() {
  if (!isBrowser) return null;
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

/** Record the visitor's choice; analytics scripts load only after 'granted'. */
export function setConsent(granted) {
  try {
    localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
  } catch {
    /* ignore */
  }
  if (granted) loadAnalytics();
}

function loadAnalytics() {
  if (analyticsLoaded || !isBrowser) return;
  analyticsLoaded = true;
  if (GA_ID) {
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
    window.gtag = function gtag() {
      window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: false, anonymize_ip: true });
  }
  if (PIXEL_ID && !window.fbq) {
    /* Meta Pixel base code (condensed) */
    const fbq = function () {
      fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); // eslint-disable-line prefer-rest-params
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = window._fbq = fbq;
    loadScript('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
  }
}

function loadScript(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/** Call once on app start (client only). */
export function initTracking() {
  if (!isBrowser) return;
  window.dataLayer = window.dataLayer || [];

  // Partner referral (?ref=CODE): first partner wins, kept for REF_DAYS.
  try {
    const ref = (new URLSearchParams(window.location.search).get('ref') || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
    const saved = JSON.parse(localStorage.getItem(REF_KEY) || 'null');
    const valid = saved && Date.now() - saved.at < REF_DAYS * 864e5;
    if (ref && !valid) {
      localStorage.setItem(REF_KEY, JSON.stringify({ code: ref, at: Date.now() }));
      trackEvent('referral_visit', { referral_code: ref });
    } else if (!valid && saved) {
      localStorage.removeItem(REF_KEY);
    }
  } catch {
    /* ignore */
  }

  // First-touch UTM attribution for the session.
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = {
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
    };
    if (!utm.utm_source && params.get('gclid')) Object.assign(utm, { utm_source: 'google', utm_medium: 'cpc' });
    if (!utm.utm_source && params.get('fbclid')) Object.assign(utm, { utm_source: 'facebook', utm_medium: 'paid_social' });
    if (!utm.utm_source && document.referrer && !document.referrer.includes(window.location.host)) {
      utm.utm_source = new URL(document.referrer).hostname.replace(/^www\./, '');
      utm.utm_medium = 'referral';
    }
    if (utm.utm_source && !sessionStorage.getItem(UTM_KEY)) {
      sessionStorage.setItem(UTM_KEY, JSON.stringify(utm));
    }
  } catch {
    /* ignore */
  }

  // Analytics cookies load only with the visitor's consent (Nigeria Data Protection Act 2023).
  if (getConsent() === 'granted') loadAnalytics();
}

/** Attribution sent with every lead: first-touch UTM tags plus the partner referral code, if any. */
export function getUtm() {
  if (!isBrowser) return {};
  let out = {};
  try {
    out = JSON.parse(sessionStorage.getItem(UTM_KEY) || '{}');
  } catch {
    /* ignore */
  }
  try {
    const ref = JSON.parse(localStorage.getItem(REF_KEY) || 'null');
    if (ref && Date.now() - ref.at < REF_DAYS * 864e5) out.referral_code = ref.code;
  } catch {
    /* ignore */
  }
  return out;
}

export function trackEvent(name, params = {}) {
  if (!isBrowser) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...params });
  if (window.gtag) window.gtag('event', name, params);
}

export function trackPageView(path, title) {
  if (!isBrowser) return;
  trackEvent('page_view', { page_path: path, page_title: title, page_location: window.location.href });
  if (window.fbq) window.fbq('track', 'PageView');
}

/** A captured lead — the conversion that matters. */
export function trackLead({ leadType, propertyTitle, propertyId, value }) {
  trackEvent('generate_lead', {
    lead_type: leadType,
    property_id: propertyId,
    property_title: propertyTitle,
    currency: 'NGN',
    value,
  });
  if (isBrowser && window.fbq) {
    window.fbq(
      'track',
      leadType === 'inspection' ? 'Schedule' : 'Lead',
      { content_name: propertyTitle, content_category: leadType, currency: 'NGN', value }
    );
  }
}

export function whatsappUrl(number, text) {
  return `https://wa.me/${String(number).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

export function trackWhatsApp(context) {
  trackEvent('whatsapp_click', { context });
  if (isBrowser && window.fbq) window.fbq('track', 'Contact', { content_name: context });
}

export function trackCall(context) {
  trackEvent('phone_click', { context });
  if (isBrowser && window.fbq) window.fbq('track', 'Contact', { content_name: context });
}
