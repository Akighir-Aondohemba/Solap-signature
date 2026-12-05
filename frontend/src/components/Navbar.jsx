import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CURRENCIES, formatNGN, useCurrency } from '../utils/currency.js';
import { useSettings } from '../utils/api.js';
import { useInspection } from './InspectionModal.jsx';

const LINKS = [
  ['/properties', 'Properties'],
  ['/areas', 'Areas'],
  ['/diaspora-investors', 'Diaspora Investors'],
  ['/insights', 'Insights'],
  ['/about-solap-signature', 'About'],
];

export function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="8" fill={light ? '#C8A45D' : '#0E1B2C'} />
        <path d="M12 26c1.6 1.6 3.9 2.4 6.3 2.4 3.3 0 5.5-1.6 5.5-4.1 0-5.4-11.2-3.4-11.2-9.3 0-2.6 2.4-4.6 5.8-4.6 2.1 0 4 .6 5.4 1.8"
          fill="none" stroke={light ? '#0E1B2C' : '#C8A45D'} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M27 13.5v13" stroke={light ? '#0E1B2C' : '#C8A45D'} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className={`block font-serif text-lg font-semibold tracking-wide ${light ? 'text-white' : 'text-ink'}`}>Solap Signature</span>
        <span className={`hidden text-[10px] uppercase sm:block tracking-[0.28em] ${light ? 'text-gold-light' : 'text-gold-dark'}`}>Properties Limited</span>
      </span>
    </span>
  );
}

export function CurrencyToggle({ className = '' }) {
  const { currency, setCurrency } = useCurrency();
  const settings = useSettings();
  return (
    <div className={`relative ${className}`}>
      <label htmlFor="currency-select" className="sr-only">Show prices in</label>
      <select
        id="currency-select"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        title={currency === 'NGN' ? 'Show prices in another currency' : `Rate used: ${formatNGN(settings[CURRENCIES[currency].rateKey])} = 1 ${currency}`}
        className="cursor-pointer appearance-none rounded-full border border-ink/15 bg-white py-1.5 pl-3 pr-7 text-xs font-semibold text-ink focus:border-gold focus:outline-none"
      >
        {Object.entries(CURRENCIES).map(([code, c]) => (
          <option key={code} value={code}>{c.symbol} {code}</option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openLead } = useInspection();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition ${
        scrolled ? 'border-ink/10 bg-cream/95 shadow-sm backdrop-blur' : 'border-transparent bg-cream'
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <nav className="container-site flex h-16 items-center justify-between gap-4 lg:h-20" aria-label="Main">
        <Link to="/" aria-label="Solap Signature home">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {LINKS.map(([to, label]) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `text-sm font-medium transition hover:text-gold-dark ${isActive ? 'text-gold-dark' : 'text-ink/80'}`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <CurrencyToggle />
          <button type="button" className="btn-primary !py-2.5" onClick={() => openLead({ type: 'inspection' })}>
            Book Inspection
          </button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <CurrencyToggle />
          <button
            type="button"
            className="rounded-lg p-2 text-ink"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {open ? (
        <div id="mobile-menu" className="border-t border-ink/10 bg-cream lg:hidden">
          <ul className="container-site space-y-1 py-4">
            {LINKS.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to} className="block rounded-lg px-3 py-3 text-base font-medium text-ink hover:bg-white">
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
