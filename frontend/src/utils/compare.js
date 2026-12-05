/**
 * Visitor-side lists kept in localStorage: properties chosen for comparison (max 3)
 * and recently viewed properties. Both start empty on the first render so they never
 * disturb hydration of pre-rendered HTML.
 */
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { trackEvent } from './tracking.js';

const COMPARE_KEY = 'solap-compare';
const RECENT_KEY = 'solap-recent';
export const MAX_COMPARE = 3;
const MAX_RECENT = 6;

const read = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
};

const ShortlistContext = createContext(null);

export function ShortlistProvider({ children }) {
  const [compare, setCompare] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    setCompare(read(COMPARE_KEY).slice(0, MAX_COMPARE));
    setRecent(read(RECENT_KEY).slice(0, MAX_RECENT));
  }, []);

  const toggleCompare = useCallback((slug) => {
    setCompare((list) => {
      let next;
      if (list.includes(slug)) next = list.filter((s) => s !== slug);
      else {
        next = [...list, slug].slice(-MAX_COMPARE);
        trackEvent('compare_add', { property_slug: slug });
      }
      write(COMPARE_KEY, next);
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompare([]);
    write(COMPARE_KEY, []);
  }, []);

  const addRecent = useCallback((slug) => {
    setRecent((list) => {
      const next = [slug, ...list.filter((s) => s !== slug)].slice(0, MAX_RECENT);
      write(RECENT_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ compare, toggleCompare, clearCompare, isCompared: (slug) => compare.includes(slug), recent, addRecent }),
    [compare, toggleCompare, clearCompare, recent, addRecent]
  );
  return createElement(ShortlistContext.Provider, { value }, children);
}

export function useShortlist() {
  const ctx = useContext(ShortlistContext);
  if (!ctx) throw new Error('useShortlist must be used inside <ShortlistProvider>');
  return ctx;
}
