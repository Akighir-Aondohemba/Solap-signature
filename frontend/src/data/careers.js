/**
 * Open roles shown on /careers. Add a role by copying an entry and removing `sample: true`.
 * Real roles (without `sample`) are published as Google Jobs structured data, so keep
 * `posted` and `closes` accurate (YYYY-MM-DD) and delete a role once it is filled.
 *
 * Entries marked `sample: true` show only on the preview site, labelled "Sample".
 */
export const JOBS = [
  {
    sample: true,
    id: 'sales-executive',
    title: 'Real Estate Sales Executive',
    team: 'Sales & client relations',
    type: 'Full-time',
    employmentType: 'FULL_TIME', // schema.org: FULL_TIME, PART_TIME, CONTRACTOR, INTERN, TEMPORARY
    location: 'Wuse Zone 2, Abuja (on-site)',
    posted: '2026-12-15',
    closes: '2027-01-31',
    summary: 'Guide buyers from first enquiry to allocation: inspections, title explanations, payment plans and follow-up.',
    responsibilities: [
      'Respond quickly to enquiries from the website, WhatsApp and calls',
      'Lead on-site and live video inspections across our Abuja estates',
      'Explain titles, payment plans and documentation clearly and honestly',
      'Keep accurate records of every lead and follow-up',
    ],
    requirements: [
      'At least 2 years in real estate or high-value sales',
      'Excellent spoken and written English; confident on calls and video',
      'Good knowledge of Abuja districts',
      'Integrity: you never over-promise to close a sale',
    ],
  },
  {
    sample: true,
    id: 'site-engineer',
    title: 'Site Engineer (Civil)',
    team: 'Construction & projects',
    type: 'Full-time',
    employmentType: 'FULL_TIME',
    location: 'Abuja project sites',
    posted: '2026-12-15',
    closes: '2027-01-31',
    summary: 'Supervise construction on our Abuja developments to drawings, specification, schedule and safety standards.',
    responsibilities: [
      'Supervise contractors and daily site activities',
      'Check work against approved drawings and specifications',
      'Prepare dated progress reports and photos for our milestone tracker',
      'Enforce health and safety on site',
    ],
    requirements: [
      'B.Eng/B.Sc in Civil Engineering; COREN registration is an advantage',
      'At least 3 years supervising residential construction',
      'Able to read structural and architectural drawings',
    ],
  },
  {
    sample: true,
    id: 'digital-marketing',
    title: 'Digital Marketing Executive',
    team: 'Marketing & digital',
    type: 'Full-time',
    employmentType: 'FULL_TIME',
    location: 'Wuse Zone 2, Abuja (hybrid)',
    posted: '2026-12-15',
    closes: '2027-01-31',
    summary: 'Grow enquiries from Nigeria and the diaspora through social media, content, ads and the website.',
    responsibilities: [
      'Plan and publish content for Instagram, Facebook, TikTok, YouTube and X',
      'Run and report on paid campaigns',
      'Keep listings, photos and construction updates on the website current',
    ],
    requirements: [
      'At least 2 years in digital marketing, ideally property or financial services',
      'Strong writing, photo and short-video skills',
      'Comfortable with Meta Ads, Google Analytics and basic website editing',
    ],
  },
];

/** Teams we recruit into, shown even when no roles are open. */
export const TEAMS = [
  ['Sales & client relations', 'Advisors who guide buyers through inspections, titles and payment plans.'],
  ['Construction & projects', 'Engineers, site supervisors and project managers who build and deliver.'],
  ['Legal & documentation', 'Specialists who prepare and track titles, contracts and allocation letters.'],
  ['Marketing & digital', 'Content, social, ads and web people who tell our story to buyers at home and abroad.'],
  ['Finance & administration', 'Accounts, HR and office teams who keep the company running properly.'],
];
