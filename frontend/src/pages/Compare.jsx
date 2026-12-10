import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead.jsx';
import { useInspection } from '../components/InspectionModal.jsx';
import { STATUS_LABELS, assetUrl } from '../data/site.js';
import { getProperties, useApiData, useInitialData } from '../utils/api.js';
import { MAX_COMPARE, useShortlist } from '../utils/compare.js';
import { formatNumber, useCurrency } from '../utils/currency.js';
import { formatDate } from '../components/MilestoneTracker.jsx';
import IllustrativeTag from '../components/IllustrativeTag.jsx';
import Img from '../components/Img.jsx';

export default function Compare() {
  const initial = useInitialData();
  const [params] = useSearchParams();
  const { compare, toggleCompare } = useShortlist();
  const { format } = useCurrency();
  const { openLead } = useInspection();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { data, loading } = useApiData((s) => getProperties({}, s), [], initial.properties ? { data: initial.properties } : undefined);
  const all = data?.data || [];
  // A shared link (?ids=a,b) wins over this browser's own shortlist.
  const fromLink = mounted ? (params.get('ids') || '').split(',').filter(Boolean) : [];
  const slugs = (fromLink.length ? fromLink : mounted ? compare : []).slice(0, MAX_COMPARE);
  const items = slugs.map((s) => all.find((p) => p.slug === s)).filter(Boolean);

  const cheapestPlan = (p) =>
    (p.payment_plans || []).filter((pl) => pl.duration_months > 0).sort((a, b) => a.deposit_pct - b.deposit_pct)[0];

  const rows = [
    ['Price', (p) => format(p.price_ngn)],
    ['Location', (p) => `${p.area}, ${p.city}`],
    ['Type', (p) => p.property_type],
    ['Title document', (p) => p.title_document],
    ['Status', (p) => STATUS_LABELS[p.status] || p.status],
    ['Bedrooms', (p) => p.bedrooms || '—'],
    ['Bathrooms', (p) => p.bathrooms || '—'],
    ['Size', (p) => (p.size_sqm ? `${formatNumber(p.size_sqm)} sqm` : '—')],
    ['Price per sqm', (p) => (p.size_sqm ? format(p.price_ngn / p.size_sqm) : '—')],
    ['Lowest deposit plan', (p) => {
      const pl = cheapestPlan(p);
      return pl ? `${pl.deposit_pct}% deposit, ${pl.duration_months} months` : 'Outright only';
    }],
    ['Projected appreciation', (p) => (p.appreciation_pct ? `${p.appreciation_pct}% / yr` : '—')],
    ['Projected rental yield', (p) => (p.rental_yield_pct ? `${p.rental_yield_pct}%` : '—')],
    ['Completion', (p) => (p.status === 'ready' ? 'Ready' : p.completion_date ? formatDate(p.completion_date).replace(/^\d+ /, '') : '—')],
    ['Documents in pack', (p) => (p.documents?.length ? `${p.documents.length} documents` : '—')],
  ];

  return (
    <>
      <SeoHead title="Compare Properties" description="Compare Solap Signature properties side by side." path="/compare" noindex />
      <section className="border-b border-ink/10 bg-white">
        <div className="container-site py-10">
          <p className="eyebrow">Shortlist</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Compare properties</h1>
          <p className="mt-2 text-ink/70">Compare up to {MAX_COMPARE} properties side by side. Projections are illustrative.</p>
        </div>
      </section>

      <div className="container-site py-10">
        {!mounted || (loading && !all.length) ? (
          <p className="text-ink/60">Loading…</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
            <p className="font-serif text-xl font-semibold">No properties selected yet</p>
            <p className="mt-2 text-ink/70">Tick “Compare” on any property card to add it here.</p>
            <Link to="/properties" className="btn-primary mt-6">Browse properties</Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr>
                  <th className="w-44 p-4" scope="col"><span className="sr-only">Feature</span></th>
                  {items.map((p) => (
                    <th key={p.id} scope="col" className="p-4 align-top">
                      <div className="relative">
                        <Img src={p.featured_image} sizes="300px" alt="" className="aspect-[4/3] w-full rounded-lg object-cover" loading="lazy" />
                        <IllustrativeTag src={p.featured_image} />
                      </div>
                      <Link to={`/properties/${p.slug}`} className="mt-3 block font-serif text-lg font-semibold hover:text-gold-dark">{p.title}</Link>
                      {!fromLink.length ? (
                        <button type="button" onClick={() => toggleCompare(p.slug)} className="mt-1 text-xs font-normal text-ink/60 underline">Remove</button>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {rows.map(([label, get]) => (
                  <tr key={label}>
                    <th scope="row" className="bg-cream/50 p-4 font-medium text-ink/70">{label}</th>
                    {items.map((p) => <td key={p.id} className="p-4">{get(p)}</td>)}
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="p-4"><span className="sr-only">Actions</span></th>
                  {items.map((p) => (
                    <td key={p.id} className="p-4">
                      <button type="button" className="btn-primary w-full !px-3" onClick={() => openLead({ type: 'inspection', property: p })}>Book inspection</button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
