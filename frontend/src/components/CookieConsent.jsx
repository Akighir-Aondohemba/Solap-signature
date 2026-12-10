import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ANALYTICS_CONFIGURED, getConsent, setConsent } from '../utils/tracking.js';

/**
 * Asks before loading Google Analytics / Meta Pixel. Hidden entirely when neither is configured.
 * Reopen from the footer's "Cookie settings" link (dispatches 'solap:cookie-settings').
 * Placed top (phones) / bottom-left (desktop) so it never covers the contact bar, compare tray or WhatsApp button.
 */
export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!ANALYTICS_CONFIGURED) return undefined;
    if (!getConsent()) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener('solap:cookie-settings', reopen);
    return () => window.removeEventListener('solap:cookie-settings', reopen);
  }, []);
  if (!open) return null;
  const choose = (granted) => {
    setConsent(granted);
    setOpen(false);
  };
  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie preferences"
      className="fixed inset-x-3 top-3 z-50 rounded-2xl bg-ink p-5 text-sm text-white shadow-2xl md:inset-x-auto md:bottom-6 md:left-6 md:top-auto md:max-w-md">
      <p>
        We use analytics cookies to understand which pages help buyers, and only if you agree. Forms work either way.{' '}
        <Link to="/privacy-policy" className="font-semibold text-gold underline">Privacy policy</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-gold !px-5 !py-2" onClick={() => choose(true)}>Accept analytics</button>
        <button type="button" className="btn-outline-light !px-5 !py-2" onClick={() => choose(false)}>Decline</button>
      </div>
    </div>
  );
}
