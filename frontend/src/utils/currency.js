/**
 * ₦ / $ formatting and the site-wide currency toggle.
 * Prices are stored in NGN; USD is derived from the admin-editable rate (₦ per $1).
 * Formatting is hand-rolled (not Intl compact) so server and client output match exactly.
 */
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSettings } from './api.js';

const STORAGE_KEY = 'solap-currency';

function groupThousands(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function compact(n) {
  const abs = Math.abs(n);
  const units = [
    [1e12, 'T'],
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (abs >= size) {
      const value = n / size;
      const digits = Math.abs(value) >= 100 ? 0 : Math.abs(value) >= 10 ? 1 : 2;
      let text = value.toFixed(digits);
      if (text.includes('.')) text = text.replace(/0+$/, '').replace(/\.$/, '');
      return text + suffix;
    }
  }
  return groupThousands(n);
}

/** 1234567.8 → "1,234,568" (deterministic on server and client). */
export const formatNumber = (n) => groupThousands(Number(n) || 0);

export function formatNGN(amount, { compact: isCompact = false } = {}) {
  const n = Number(amount) || 0;
  return '₦' + (isCompact ? compact(n) : groupThousands(n));
}

export function formatUSD(amount, { compact: isCompact = false } = {}) {
  const n = Number(amount) || 0;
  return '$' + (isCompact ? compact(n) : groupThousands(n));
}

export const toUSD = (ngn, rate) => (rate > 0 ? (Number(ngn) || 0) / rate : 0);

/** Parse "₦285,000,000" / "285m" / "1.2b" into a number of naira. */
export function parseAmount(input) {
  const s = String(input).trim().toLowerCase().replace(/[₦$,\s]/g, '');
  const match = s.match(/^(\d+(?:\.\d+)?)([kmb])?$/);
  if (!match) return 0;
  const mult = { k: 1e3, m: 1e6, b: 1e9 }[match[2]] || 1;
  return Math.round(parseFloat(match[1]) * mult);
}

/** Display currencies. Rates come from settings as ₦ per 1 unit (usd_rate, gbp_rate, …). */
export const CURRENCIES = {
  NGN: { symbol: '₦', label: 'Naira', rateKey: null },
  USD: { symbol: '$', label: 'US dollar', rateKey: 'usd_rate' },
  GBP: { symbol: '£', label: 'British pound', rateKey: 'gbp_rate' },
  EUR: { symbol: '€', label: 'Euro', rateKey: 'eur_rate' },
  CAD: { symbol: 'C$', label: 'Canadian dollar', rateKey: 'cad_rate' },
};

export function formatIn(code, ngn, settings, opts = {}) {
  const cur = CURRENCIES[code] || CURRENCIES.NGN;
  const rate = cur.rateKey ? Number(settings[cur.rateKey]) || 0 : 1;
  const value = cur.rateKey ? (rate > 0 ? (Number(ngn) || 0) / rate : 0) : Number(ngn) || 0;
  return cur.symbol + (opts.compact ? compact(value) : groupThousands(value));
}

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const settings = useSettings();
  const [currency, setCurrencyState] = useState('NGN'); // NGN on first render = matches pre-rendered HTML

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && CURRENCIES[saved]) setCurrencyState(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const setCurrency = useCallback((next) => {
    if (!CURRENCIES[next]) return;
    setCurrencyState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => {
    const format = (ngn, opts = {}) => formatIn(currency, ngn, settings, opts);
    const cur = CURRENCIES[currency];
    return {
      currency,
      rate: cur.rateKey ? Number(settings[cur.rateKey]) || 0 : 1,
      usdRate: Number(settings.usd_rate) || 0,
      setCurrency,
      format,
      /** Primary price in the chosen currency plus a hint in another one. */
      formatBoth: (ngn, opts = {}) =>
        currency === 'NGN'
          ? { primary: formatIn('NGN', ngn, settings, opts), secondary: '≈ ' + formatIn('USD', ngn, settings, opts) }
          : { primary: format(ngn, opts), secondary: formatIn('NGN', ngn, settings, opts) },
    };
  }, [currency, settings, setCurrency]);

  return createElement(CurrencyContext.Provider, { value }, children);
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used inside <CurrencyProvider>');
  return ctx;
}
