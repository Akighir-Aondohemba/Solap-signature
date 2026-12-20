import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SeoHead, { breadcrumbSchema, faqSchema } from '../components/SeoHead.jsx';
import { CredentialBadges } from '../components/Credentials.jsx';
import { SITE, absoluteUrl, visible } from '../data/site.js';
import { JOBS, TEAMS } from '../data/careers.js';
import { CV_EXTENSIONS, cvError, submitLead, useSettings } from '../utils/api.js';
import { getUtm, trackLead } from '../utils/tracking.js';

const PERKS = [
  ['Build real homes', 'Work on live developments across Abuja, from Maitama to Lugbe, and see your work become homes people live in.', 'M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6'],
  ['Grow with us', 'We are a growing company, so people who take ownership get real responsibility and room to progress.', 'M3 17l6-6 4 4 8-8M15 7h6v6'],
  ['Work with integrity', 'A CAC- and SCUML-registered company that tells buyers the truth and puts it in writing. We expect the same from our team.', 'M9 12l2 2 4-4M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z'],
  ['Serve buyers worldwide', 'Help Nigerians at home and across the diaspora own property safely, with live inspections and clear documents.', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18'],
];

const STEPS = [
  ['Apply', 'Send the form below with a link to your CV. We read every application.'],
  ['Screening call', 'If your experience fits, we call you for a short conversation.'],
  ['Interview', 'Meet the team at our Wuse Zone 2 office. Some roles include a short practical task.'],
  ['Offer', 'Successful candidates receive a written offer from the company.'],
];

const FAQS = [
  { q: 'Do you charge any fee to apply or attend an interview?', a: `No. ${SITE.legalName} never asks candidates for money at any stage: not for forms, interviews, training, medicals or uniforms. Anyone asking you to pay is not acting for us.` },
  { q: 'Can I apply if there is no open role that fits me?', a: 'Yes. Choose "General application" in the form. We keep strong profiles on file and contact you when a suitable role opens.' },
  { q: 'Where are the jobs based?', a: 'Our head office is at No. 50 Mambolo Street, Wuse Zone 2, Abuja, and all our estates are in Abuja. Some roles allow hybrid working; each listing says so.' },
  { q: 'Do you offer internships or NYSC placements?', a: 'When we have places, we list them here. You can also send a general application and mention that you are looking for an internship or NYSC placement.' },
  { q: 'What format should my CV be in?', a: 'Upload a PDF or Word document (.pdf, .doc or .docx) of up to 5 MB. PDF is best because it looks the same on every device.' },
  { q: 'How will I hear back?', a: 'We contact shortlisted candidates by phone or email, usually within two weeks of the closing date.' },
];

const formatDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Google Jobs structured data for real (non-sample), still-open roles. */
const jobPostingSchema = (job) => ({
  '@context': 'https://schema.org',
  '@type': 'JobPosting',
  title: job.title,
  description: `<p>${job.summary}</p><h3>What you will do</h3><ul>${job.responsibilities.map((r) => `<li>${r}</li>`).join('')}</ul><h3>What we are looking for</h3><ul>${job.requirements.map((r) => `<li>${r}</li>`).join('')}</ul>`,
  identifier: { '@type': 'PropertyValue', name: SITE.legalName, value: job.id },
  datePosted: job.posted,
  validThrough: `${job.closes}T23:59:59+01:00`,
  employmentType: job.employmentType,
  hiringOrganization: { '@type': 'Organization', name: SITE.legalName, sameAs: `${SITE.url}/`, logo: absoluteUrl('/images/logo-solap-large.png') },
  jobLocation: {
    '@type': 'Place',
    address: { '@type': 'PostalAddress', streetAddress: SITE.address.street, addressLocality: 'Abuja', addressRegion: 'FCT', addressCountry: 'NG' },
  },
  directApply: true,
  url: absoluteUrl(`/careers#${job.id}`),
});

export default function Careers() {
  const settings = useSettings();
  // Expired roles are hidden once the page runs in the browser, so pre-rendered HTML and hydration always match.
  const [today, setToday] = useState('');
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  const jobs = visible(JOBS).filter((j) => !today || !j.closes || j.closes >= today);
  const [role, setRole] = useState('');

  const applyFor = (title) => {
    setRole(title);
    document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <SeoHead
        title="Careers at Solap Signature | Real Estate Jobs in Abuja"
        description={`Join ${SITE.legalName}, a CAC-registered real estate developer in Abuja. See open roles in sales, construction, documentation and marketing, and apply online.`}
        path="/careers"
        jsonLd={[
          breadcrumbSchema([['Home', '/'], ['Careers', '/careers']]),
          faqSchema(FAQS),
          ...jobs.filter((j) => !j.sample).map(jobPostingSchema),
        ]}
      />

      {/* HERO */}
      <section className="bg-ink text-white">
        <div className="container-site py-16 sm:py-24">
          <p className="eyebrow hero-in !text-gold-light">Careers</p>
          <h1 className="hero-in hero-in-2 mt-4 max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Help build Abuja's most <span className="text-gold-light">trusted</span> homes.
          </h1>
          <p className="hero-in hero-in-3 mt-6 max-w-2xl text-lg text-white/80">
            We develop and sell verified homes and land across Abuja. We're looking for honest, capable people in sales, construction,
            documentation and marketing who want to do real estate the right way.
          </p>
          <div className="hero-in hero-in-4 mt-8 flex flex-wrap gap-3">
            <a href="#open-roles" className="btn-gold">See open roles</a>
            <a href="#apply" className="btn-outline-light">Send a general application</a>
          </div>
        </div>
      </section>

      {/* WHY JOIN */}
      <section className="section" aria-labelledby="why-heading">
        <div className="container-site">
          <div data-reveal="up">
            <p className="eyebrow">Why join us</p>
            <h2 id="why-heading" className="section-title max-w-2xl">Work that people can trust</h2>
          </div>
          <div data-reveal="stagger" className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PERKS.map(([title, text, icon]) => (
              <div key={title} className="rounded-2xl bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#005200" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-ink/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OPEN ROLES */}
      <section id="open-roles" className="section scroll-mt-24 bg-white" aria-labelledby="roles-heading">
        <div className="container-site">
          <div data-reveal="up" className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Open roles</p>
              <h2 id="roles-heading" className="section-title">{jobs.length ? `${jobs.length} open ${jobs.length === 1 ? 'role' : 'roles'}` : 'No open roles right now'}</h2>
            </div>
            <p className="text-sm text-ink/60">All roles are based in Abuja.</p>
          </div>

          {jobs.length ? (
            <ul data-reveal="stagger" className="mt-10 space-y-4">
              {jobs.map((job) => (
                <li key={job.id} id={job.id} className="scroll-mt-24">
                  <details className="group rounded-2xl border border-ink/10 bg-cream/60 transition open:bg-white open:shadow-card">
                    <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4 p-6">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-leaf">{job.team}</p>
                        <h3 className="mt-1 flex flex-wrap items-center gap-2 font-serif text-xl font-semibold">
                          {job.title}
                          {job.sample ? <span className="badge bg-gold/15 text-gold-dark">Sample</span> : null}
                        </h3>
                        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
                          <span>{job.location}</span><span>{job.type}</span>{job.closes ? <span>Closes {formatDate(job.closes)}</span> : null}
                        </p>
                      </div>
                      <span className="flex items-center gap-2 text-sm font-semibold text-gold-dark">
                        <span className="group-open:hidden">View role</span><span className="hidden group-open:inline">Hide</span>
                        <span className="transition group-open:rotate-45" aria-hidden="true">+</span>
                      </span>
                    </summary>
                    <div className="grid gap-8 border-t border-ink/10 p-6 md:grid-cols-2">
                      <p className="md:col-span-2 text-ink/80">{job.summary}</p>
                      <div>
                        <h4 className="font-semibold">What you'll do</h4>
                        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink/75">{job.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
                      </div>
                      <div>
                        <h4 className="font-semibold">What we're looking for</h4>
                        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink/75">{job.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
                      </div>
                      <div className="md:col-span-2">
                        <button type="button" className="btn-gold" onClick={() => applyFor(job.title)}>Apply for this role</button>
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <div data-reveal="up" className="mt-8 rounded-2xl border border-dashed border-ink/20 p-8 text-ink/70">
              We don't have an advertised vacancy at the moment, but we're always glad to hear from good people.{' '}
              <a href="#apply" className="font-semibold text-gold-dark underline">Send a general application</a> and we'll contact you when a suitable role opens.
            </div>
          )}

          <div data-reveal="up" className="mt-14">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-ink/60">Teams we hire for</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {TEAMS.map(([t, d]) => (
                <li key={t} className="rounded-xl border border-ink/10 p-4">
                  <span className="block font-semibold">{t}</span>
                  <span className="mt-1 block text-sm text-ink/70">{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section" aria-labelledby="process-heading">
        <div className="container-site">
          <div data-reveal="up">
            <p className="eyebrow">How we hire</p>
            <h2 id="process-heading" className="section-title">A simple, fair process</h2>
          </div>
          <ol data-reveal="stagger" className="mt-8 grid gap-4 md:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-white p-5 shadow-card">
                <span className="font-serif text-3xl font-semibold text-gold-dark">{i + 1}</span>
                <h3 className="mt-2 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-ink/70">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* APPLY + FRAUD NOTICE */}
      <section id="apply" className="section scroll-mt-24 bg-ink text-white" aria-labelledby="apply-heading">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          <div data-reveal="up">
            <p className="eyebrow !text-gold-light">Apply</p>
            <h2 id="apply-heading" className="section-title !text-white">Tell us about yourself</h2>
            <p className="mt-4 text-white/75">
              Choose a role or send a general application, upload your CV and add your LinkedIn profile if you have one. Your CV is
              stored privately and seen only by the people reviewing applications.
            </p>

            <div className="mt-8 rounded-2xl border border-accent/40 bg-accent/10 p-6">
              <h3 className="flex items-center gap-2 font-semibold text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF7A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>
                Beware of recruitment scams
              </h3>
              <p className="mt-2 text-sm text-white/80">
                We never charge candidates for application forms, interviews, training, medicals or uniforms, and we only make offers in
                writing from the company. If anyone asks you to pay for a job with {SITE.name}, do not pay. Report it to us on {settings.sales_phone}.
              </p>
              <CredentialBadges light className="mt-4" />
            </div>
          </div>
          <ApplicationForm jobs={jobs} role={role} setRole={setRole} />
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-white" aria-labelledby="cfaq-heading">
        <div data-reveal="up" className="container-site max-w-3xl">
          <p className="eyebrow">Questions</p>
          <h2 id="cfaq-heading" className="section-title">Careers FAQs</h2>
          <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {FAQS.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{q}<span className="text-gold-dark transition group-open:rotate-45" aria-hidden="true">+</span></summary>
                <p className="mt-3 text-ink/70">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-sm text-ink/60">
            Want to know more about us first? Read <Link to="/about-solap-signature" className="font-semibold text-gold-dark underline">about Solap Signature</Link> and see{' '}
            <Link to="/about-solap-signature#credentials" className="font-semibold text-gold-dark underline">our company certificates</Link>.
          </p>
        </div>
      </section>
    </>
  );
}

const GENERAL = 'General application';
const LINKEDIN = /^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/\S+$/i;
const formatSize = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
/** "linkedin.com/in/ada" → "https://linkedin.com/in/ada" */
const normaliseUrl = (v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v);

/** Drag-and-drop CV picker built on a real file input, so it works with keyboard, screen readers and phones. */
function CvDropzone({ file, onChange, error }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);
  const pick = (f) => onChange(f || null);

  return (
    <div>
      <span id="ca-cv-label" className="label">Your CV</span>
      {file ? (
        <div className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 ${error ? 'border-red-400 bg-red-50' : 'border-emerald-700/25 bg-emerald-50'}`}>
          <span className="flex min-w-0 items-center gap-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#005200" strokeWidth="1.8" aria-hidden="true"><path d="M7 3h7l5 5v13H7zM14 3v5h5" /></svg>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="block text-xs text-ink/60">{formatSize(file.size)}</span>
            </span>
          </span>
          <span className="flex shrink-0 gap-3 text-sm font-semibold">
            <button type="button" className="text-gold-dark underline" onClick={() => input.current?.click()}>Change</button>
            <button type="button" className="text-ink/60 underline" onClick={() => { pick(null); if (input.current) input.current.value = ''; }}>Remove</button>
          </span>
        </div>
      ) : (
        <label
          htmlFor="ca-cv"
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files?.[0]); }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-7 text-center transition focus-within:ring-2 focus-within:ring-gold/40 ${
            dragging ? 'border-leaf bg-emerald-50' : error ? 'border-red-400 bg-red-50/50' : 'border-ink/20 hover:border-leaf hover:bg-cream'
          }`}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#005200" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
          <span className="text-sm"><span className="font-semibold text-gold-dark underline">Choose a file</span> or drag it here</span>
          <span className="text-xs text-ink/60">PDF or Word (.pdf, .doc, .docx), up to 5 MB</span>
        </label>
      )}
      <input
        ref={input}
        id="ca-cv"
        type="file"
        accept={CV_EXTENSIONS.map((x) => `.${x}`).join(',') + ',application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
        className="sr-only"
        aria-labelledby="ca-cv-label"
        aria-describedby={error ? 'ca-cv-error' : undefined}
        aria-invalid={error ? 'true' : undefined}
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {error ? <p id="ca-cv-error" className="mt-1 text-xs text-red-700">{error}</p> : null}
    </div>
  );
}

function ApplicationForm({ jobs, role, setRole }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', linkedin: '', message: '', consent: false, website: '' });
  const [cv, setCv] = useState(null);
  const [status, setStatus] = useState({ state: 'idle', message: '', errors: {} });
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const chosen = role || GENERAL;
  const chooseCv = (file) => {
    setCv(file);
    // Check the new file straight away so the applicant sees a size/format problem before submitting.
    setStatus((s) => ({ ...s, errors: { ...s.errors, cv: file ? cvError(file) : '' } }));
  };

  async function submit(e) {
    e.preventDefault();
    const linkedin = normaliseUrl(form.linkedin.trim());
    const errors = {};
    if (form.name.trim().length < 2) errors.name = 'Please enter your full name.';
    if (!/^\+?[0-9][0-9\s\-().]{6,24}$/.test(form.phone.trim())) errors.phone = 'Please enter a valid phone number, with country code if outside Nigeria.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Please enter a valid email address.';
    if (cvError(cv)) errors.cv = cvError(cv);
    if (linkedin && !LINKEDIN.test(linkedin)) errors.linkedin = 'Please paste your LinkedIn profile link, e.g. linkedin.com/in/your-name';
    if (!form.consent) errors.consent = 'Please agree so we can review your application.';
    if (Object.keys(errors).length) {
      setStatus({ state: 'error', message: 'Please correct the highlighted fields.', errors });
      return;
    }
    setStatus({ state: 'loading', message: '', errors: {} });
    const message = [
      `Role: ${chosen}`,
      `LinkedIn: ${linkedin || 'not provided'}`,
      form.city.trim() && `Lives in: ${form.city.trim()}`,
      form.message.trim() && `\n${form.message.trim()}`,
    ].filter(Boolean).join('\n');
    try {
      const res = await submitLead({
        lead_type: 'career', name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(),
        message, cv_file: cv, website: form.website, page_url: window.location.href, ...getUtm(),
      });
      trackLead({ leadType: 'career' });
      setStatus({ state: 'success', message: res.message, errors: {}, whatsapp: res.via_whatsapp ? res.whatsapp_url : null });
    } catch (err) {
      setStatus({ state: 'error', message: err.message, errors: err.details || {} });
    }
  }

  if (status.state === 'success') {
    return (
      <div className="rounded-2xl bg-white p-6 text-ink shadow-2xl sm:p-8" role="status">
        <h3 className="font-serif text-2xl font-semibold">{status.whatsapp ? 'One more step' : 'Application received'}</h3>
        <p className="mt-2 text-ink/70">{status.message}</p>
        {status.whatsapp ? <a href={status.whatsapp} target="_blank" rel="noopener" className="btn-whatsapp mt-4 w-full">Send my application on WhatsApp</a> : null}
      </div>
    );
  }

  const fieldErr = (k) => (status.errors[k] ? <p className="mt-1 text-xs text-red-700">{status.errors[k]}</p> : null);
  return (
    <form onSubmit={submit} noValidate className="relative space-y-4 rounded-2xl bg-white p-6 text-ink shadow-2xl sm:p-8" aria-label="Job application">
      <div>
        <label htmlFor="ca-role" className="label">Role</label>
        <select id="ca-role" className="input" value={chosen} onChange={(e) => setRole(e.target.value === GENERAL ? '' : e.target.value)}>
          {jobs.map((j) => <option key={j.id}>{j.title}</option>)}
          <option>{GENERAL}</option>
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="ca-name" className="label">Full name</label><input id="ca-name" className="input" autoComplete="name" value={form.name} onChange={update('name')} />{fieldErr('name')}</div>
        <div><label htmlFor="ca-city" className="label">Where you live <span className="font-normal text-ink/60">(optional)</span></label><input id="ca-city" className="input" autoComplete="address-level2" placeholder="e.g. Gwarinpa, Abuja" value={form.city} onChange={update('city')} /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="ca-phone" className="label">Phone / WhatsApp</label><input id="ca-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={update('phone')} />{fieldErr('phone')}</div>
        <div><label htmlFor="ca-email" className="label">Email</label><input id="ca-email" type="email" className="input" autoComplete="email" value={form.email} onChange={update('email')} />{fieldErr('email')}</div>
      </div>
      <CvDropzone file={cv} onChange={chooseCv} error={status.errors.cv} />
      <div>
        <label htmlFor="ca-linkedin" className="label">LinkedIn profile <span className="font-normal text-ink/60">(optional)</span></label>
        <div className="relative">
          <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" width="18" height="18" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>
          <input id="ca-linkedin" type="url" inputMode="url" autoComplete="url" className="input pl-10" placeholder="linkedin.com/in/your-name" value={form.linkedin} onChange={update('linkedin')} />
        </div>
        {fieldErr('linkedin')}
      </div>
      <div>
        <label htmlFor="ca-msg" className="label">Why you'd be great in this role <span className="font-normal text-ink/60">(optional)</span></label>
        <textarea id="ca-msg" className="input min-h-[110px]" maxLength={1500} value={form.message} onChange={update('message')} />
      </div>
      <div>
        <label className="flex items-start gap-3 text-sm text-ink/80">
          <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-leaf" checked={form.consent} onChange={update('consent')} />
          <span>I agree that {SITE.legalName} may use my details and CV to consider me for this and future roles, as described in the <Link to="/privacy-policy" className="underline">privacy policy</Link>.</span>
        </label>
        {fieldErr('consent')}
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} /></div>
      {status.state === 'error' ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{status.message}</p> : null}
      <button className="btn-gold w-full" disabled={status.state === 'loading'}>{status.state === 'loading' ? 'Uploading your application…' : 'Submit application'}</button>
    </form>
  );
}
