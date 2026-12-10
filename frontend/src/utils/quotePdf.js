/**
 * Branded payment-schedule PDF (loaded on demand: jsPDF is only downloaded when a visitor asks for one).
 * Standard PDF fonts have no ₦ glyph, so amounts are written "NGN 1,000,000".
 */
import { jsPDF } from 'jspdf';
import { SITE, absoluteUrl, assetUrl } from '../data/site.js';
import { formatNumber } from './currency.js';
import { buildSchedule } from './paymentSchedule.js';

const GREEN = [0, 82, 0];
const ORANGE = [248, 82, 0];
const INK = [17, 17, 17];
const GREY = [110, 110, 110];
const NGN = (n) => `NGN ${formatNumber(n)}`;
const fmtDate = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

async function loadLogo() {
  try {
    const res = await fetch(assetUrl('/images/logo-solap-large.png'));
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => resolve(null);
      r.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadQuotePdf({ property, plan, startDate, buyer, settings, reference }) {
  const { total, rows } = buildSchedule(plan, property.price_ngn, startDate);
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const W = 210;
  const M = 16;
  let y = 16;

  const logo = await loadLogo();
  if (logo) doc.addImage(logo, 'PNG', M, y - 2, 54, 17.4);
  doc.setFont('helvetica', 'bold').setFontSize(18).setTextColor(...INK);
  doc.text('Payment schedule', W - M, y + 5, { align: 'right' });
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...GREY);
  const issued = new Date().toISOString().slice(0, 10);
  doc.text(`Ref ${reference} · Issued ${fmtDate(issued)} · Valid 7 days`, W - M, y + 11, { align: 'right' });
  y += 22;
  doc.setFillColor(...GREEN).rect(M, y, W - 2 * M, 1.2, 'F');
  doc.setFillColor(...ORANGE).rect(M + (W - 2 * M) * 0.75, y, (W - 2 * M) * 0.25, 1.2, 'F');
  y += 9;

  // Two columns: buyer / property
  const col = (x, title, lines) => {
    doc.setFont('helvetica', 'bold').setFontSize(8).setTextColor(...GREEN).text(title.toUpperCase(), x, y);
    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...INK);
    lines.filter(Boolean).forEach((l, i) => doc.text(doc.splitTextToSize(String(l), 80)[0], x, y + 6 + i * 5));
  };
  col(M, 'Prepared for', [buyer.name, buyer.phone, buyer.email]);
  col(W / 2 + 4, 'Property', [property.title, `${property.area}, ${property.city}`, `${property.property_type} · ${property.title_document}`]);
  y += 26;

  // Plan summary box
  doc.setFillColor(244, 248, 244).roundedRect(M, y, W - 2 * M, 22, 2, 2, 'F');
  const cell = (x, label, value) => {
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...GREY).text(label, x, y + 7);
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...INK).text(value, x, y + 14);
  };
  const months = Number(plan.duration_months) || 0;
  cell(M + 5, 'Plan', plan.name);
  cell(M + 52, 'Total price', NGN(total));
  cell(M + 96, months ? `Deposit (${plan.deposit_pct}%)` : 'Payment', months ? NGN(rows[0].amount) : 'One-off');
  if (months) cell(M + 145, 'Duration', `${months} months`);
  y += 30;

  // Table
  const cols = [M, M + 12, M + 44, M + 112, W - M];
  const header = () => {
    doc.setFillColor(...INK).rect(M, y, W - 2 * M, 8, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(9).setTextColor(255, 255, 255);
    doc.text('#', cols[0] + 2, y + 5.5);
    doc.text('Due date', cols[1], y + 5.5);
    doc.text('Description', cols[2], y + 5.5);
    doc.text('Amount', cols[3] + 30, y + 5.5, { align: 'right' });
    doc.text('Balance after', cols[4] - 2, y + 5.5, { align: 'right' });
    y += 8;
  };
  header();
  rows.forEach((r, i) => {
    if (y > 266) {
      doc.addPage();
      y = 18;
      header();
    }
    if (i % 2) doc.setFillColor(247, 247, 243).rect(M, y, W - 2 * M, 7, 'F');
    doc.setFont('helvetica', i === 0 ? 'bold' : 'normal').setFontSize(9).setTextColor(...INK);
    doc.text(String(r.n), cols[0] + 2, y + 4.8);
    doc.text(fmtDate(r.date), cols[1], y + 4.8);
    doc.text(r.label, cols[2], y + 4.8);
    doc.text(NGN(r.amount), cols[3] + 30, y + 4.8, { align: 'right' });
    doc.setTextColor(...GREY).text(NGN(r.balance), cols[4] - 2, y + 4.8, { align: 'right' });
    y += 7;
  });
  doc.setDrawColor(...GREEN).setLineWidth(0.5).line(M, y + 1, W - M, y + 1);
  doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...INK);
  doc.text('Total', cols[2], y + 7);
  doc.text(NGN(total), cols[3] + 30, y + 7, { align: 'right' });
  y += 16;

  // Notes
  if (y > 236) {
    doc.addPage();
    y = 20;
  }
  const notes = [
    plan.note ? `Plan note: ${plan.note}.` : '',
    'This schedule is indicative and subject to contract. Prices and plans can change; it is valid for 7 days from the issue date.',
    "Pay only into the company's corporate bank account named in your contract of sale. We never ask for payment into a personal account.",
    'Your lawyer is welcome to inspect the title and survey documents before you make any payment.',
  ].filter(Boolean);
  doc.setFont('helvetica', 'bold').setFontSize(9).setTextColor(...GREEN).text('IMPORTANT', M, y);
  doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(...INK);
  let ny = y + 5;
  notes.forEach((n) => {
    const lines = doc.splitTextToSize(`• ${n}`, W - 2 * M);
    doc.text(lines, M, ny);
    ny += lines.length * 4.2 + 1;
  });

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFillColor(...GREEN).rect(0, 283, W, 14, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(8).setTextColor(255, 255, 255);
    doc.text(`${SITE.legalName}`, M, 288.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`${settings.sales_phone} · ${settings.sales_email} · ${absoluteUrl('/').replace(/^https?:\/\//, '').replace(/\/$/, '')}`, M, 293.5);
    doc.text(`Page ${p} of ${pages}`, W - M, 291, { align: 'right' });
  }

  doc.save(`Payment-schedule-${property.slug}-${reference}.pdf`);
}
