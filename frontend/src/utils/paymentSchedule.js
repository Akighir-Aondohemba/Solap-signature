/**
 * Payment schedule maths, shared by the quote modal and the PDF.
 * Deposit is due on the start date; instalments monthly on the same day after that.
 * The last instalment absorbs rounding so the total is exact.
 */
export function buildSchedule(plan, fallbackPrice, startISO) {
  const total = Math.round(plan?.total_price_ngn || fallbackPrice || 0);
  const months = Math.max(0, Number(plan?.duration_months) || 0);
  const [y, m, d] = startISO.split('-').map(Number);
  const due = (k) => {
    // Same day-of-month k months later, clamped to the month's last day (31 Jan → 28/29 Feb).
    const last = new Date(Date.UTC(y, m - 1 + k + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m - 1 + k, Math.min(d, last))).toISOString().slice(0, 10);
  };
  if (months === 0) {
    return { total, rows: [{ n: 1, date: due(0), label: 'Full payment', amount: total, balance: 0 }] };
  }
  const deposit = Math.round((total * (Number(plan.deposit_pct) || 0)) / 100);
  const each = Math.floor((total - deposit) / months);
  const rows = [{ n: 1, date: due(0), label: `Initial deposit (${plan.deposit_pct}%)`, amount: deposit, balance: total - deposit }];
  let balance = total - deposit;
  for (let k = 1; k <= months; k++) {
    const amount = k === months ? balance : each;
    balance -= amount;
    rows.push({ n: k + 1, date: due(k), label: `Instalment ${k} of ${months}`, amount, balance });
  }
  return { total, rows };
}
