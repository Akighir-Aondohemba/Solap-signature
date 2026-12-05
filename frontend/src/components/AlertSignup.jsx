import { useId, useState } from 'react';
import { CITIES } from '../data/site.js';
import LeadInlineForm from './LeadInlineForm.jsx';

const BUDGETS = ['Up to ₦50M', '₦50M – ₦150M', '₦150M – ₦500M', '₦500M – ₦1B', '₦1B+'];
const TYPES = ['Any type', 'Detached / semi-detached', 'Terrace', 'Apartment / penthouse', 'Land'];

/** "Tell me when a matching property is released." */
export default function AlertSignup({ area = '', city = '', compact = false }) {
  const id = useId();
  const [prefs, setPrefs] = useState({ area: area || '', budget: '', type: TYPES[0] });
  const areas = city ? CITIES[city] || [] : Object.values(CITIES).flat();

  return (
    <div className={`rounded-2xl bg-ink p-6 text-white ${compact ? '' : 'sm:p-8'}`}>
      <p className="eyebrow !text-gold-light">Property alerts</p>
      <h2 className="mt-1 font-serif text-2xl font-semibold">Be first to hear about new releases</h2>
      <p className="mt-2 text-sm text-white/70">Early buyers usually get the best units and launch prices. We only send matching properties.</p>
      <div className="mt-5">
        <LeadInlineForm type="alerts" fields={['email', 'phone']} dark cta="Alert me"
          extra={{ budget: prefs.budget, message: `Alert preferences: ${prefs.area || 'any area'} · ${prefs.type} · ${prefs.budget || 'any budget'}` }}>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor={`${id}-a`} className="sr-only">Area</label>
              <select id={`${id}-a`} className="input !border-white/20 !bg-white/10 !text-white" value={prefs.area} onChange={(e) => setPrefs({ ...prefs, area: e.target.value })}>
                <option value="" className="text-ink">Any area</option>
                {areas.map((a) => <option key={a} className="text-ink">{a}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-t`} className="sr-only">Type</label>
              <select id={`${id}-t`} className="input !border-white/20 !bg-white/10 !text-white" value={prefs.type} onChange={(e) => setPrefs({ ...prefs, type: e.target.value })}>
                {TYPES.map((t) => <option key={t} className="text-ink">{t}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-b`} className="sr-only">Budget</label>
              <select id={`${id}-b`} className="input !border-white/20 !bg-white/10 !text-white" value={prefs.budget} onChange={(e) => setPrefs({ ...prefs, budget: e.target.value })}>
                <option value="" className="text-ink">Any budget</option>
                {BUDGETS.map((b) => <option key={b} className="text-ink">{b}</option>)}
              </select>
            </div>
          </div>
        </LeadInlineForm>
      </div>
    </div>
  );
}
