import { useId, useMemo, useState } from 'react';
import { formatNumber, parseAmount, useCurrency } from '../utils/currency.js';

/**
 * "What can I afford?": turns a monthly budget and savings into a property budget,
 * either on an interest-free developer instalment plan or with a mortgage.
 * All amounts are entered in naira; results show in the visitor's chosen currency.
 */
export default function AffordabilityCalculator({ onCta }) {
  const id = useId();
  const { format } = useCurrency();
  const [mode, setMode] = useState('plan');
  const [monthly, setMonthly] = useState('2,000,000');
  const [savings, setSavings] = useState('30,000,000');
  const [months, setMonths] = useState(24);
  const [rate, setRate] = useState(18);
  const [years, setYears] = useState(15);

  const result = useMemo(() => {
    const m = parseAmount(monthly);
    const deposit = parseAmount(savings);
    if (mode === 'plan') {
      return { price: deposit + m * months, financed: m * months, deposit };
    }
    const r = rate / 100 / 12;
    const n = years * 12;
    const loan = r > 0 ? (m * (1 - Math.pow(1 + r, -n))) / r : m * n;
    return { price: deposit + loan, financed: loan, deposit, totalRepaid: m * n };
  }, [mode, monthly, savings, months, rate, years]);

  const money = (inputId, setter, value) => (
    <input id={inputId} className="input" inputMode="numeric" value={value} onChange={(e) => setter(e.target.value)}
      onBlur={() => setter(formatNumber(parseAmount(value)))} />
  );

  return (
    <section aria-labelledby={`${id}-h`} className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
      <p className="eyebrow">Affordability</p>
      <h2 id={`${id}-h`} className="mt-1 font-serif text-2xl font-semibold">What can I afford?</h2>

      <div className="mt-5 inline-flex rounded-full bg-cream p-1 text-sm font-semibold" role="group" aria-label="Payment method">
        {[['plan', 'Developer instalments'], ['mortgage', 'Mortgage']].map(([k, label]) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}
            className={`rounded-full px-4 py-2 transition ${mode === k ? 'bg-ink text-white' : 'text-ink/70'}`}>{label}</button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div><label className="label" htmlFor={`${id}-m`}>Monthly amount you can commit (₦)</label>
            {money(`${id}-m`, setMonthly, monthly)}</div>
          <div><label className="label" htmlFor={`${id}-s`}>Savings available for the deposit (₦)</label>
            {money(`${id}-s`, setSavings, savings)}</div>
          {mode === 'plan' ? (
            <div>
              <label className="label" htmlFor={`${id}-mo`}>Plan length: {months} months</label>
              <input id={`${id}-mo`} type="range" min={6} max={36} step={6} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full accent-[#F85200]" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label" htmlFor={`${id}-r`}>Interest rate (% a year)</label>
                <input id={`${id}-r`} className="input" type="number" min={0} max={40} step={0.5} value={rate} onChange={(e) => setRate(Number(e.target.value))} /></div>
              <div><label className="label" htmlFor={`${id}-y`}>Term (years)</label>
                <input id={`${id}-y`} className="input" type="number" min={1} max={30} value={years} onChange={(e) => setYears(Number(e.target.value))} /></div>
            </div>
          )}
        </form>

        <div className="flex flex-col rounded-xl bg-cream p-6" aria-live="polite">
          <p className="text-sm text-ink/70">You could look at properties up to about</p>
          <p className="mt-1 font-serif text-4xl font-semibold">{format(result.price, { compact: true })}</p>
          <dl className="mt-4 space-y-1 text-sm text-ink/70">
            <div className="flex justify-between"><dt>Deposit from savings</dt><dd className="font-semibold text-ink">{format(result.deposit, { compact: true })}</dd></div>
            <div className="flex justify-between"><dt>{mode === 'plan' ? `Paid over ${months} months` : 'Mortgage amount'}</dt><dd className="font-semibold text-ink">{format(result.financed, { compact: true })}</dd></div>
            {mode === 'mortgage' ? (
              <div className="flex justify-between"><dt>Total repaid to lender</dt><dd className="font-semibold text-ink">{format(result.totalRepaid, { compact: true })}</dd></div>
            ) : null}
          </dl>
          {onCta ? <button type="button" className="btn-primary mt-6" onClick={() => onCta(result.price)}>Show properties in my budget</button> : null}
          <p className="mt-4 text-[11px] leading-relaxed text-ink/50">
            Estimate only. {mode === 'mortgage' ? 'Enter the rate and term your lender actually offers; lenders also apply their own eligibility rules and fees. ' : ''}
            Excludes legal, registration and other buying costs.
          </p>
        </div>
      </div>
    </section>
  );
}
