import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead.jsx';
import { SHOW_SAMPLES, SITE } from '../data/site.js';
import { useSettings } from '../utils/api.js';

const UPDATED = '10 December 2026';

function DraftNotice() {
  if (!SHOW_SAMPLES) return null;
  return (
    <p className="mb-8 rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm text-ink">
      <strong>Draft for review.</strong> This page is a starting template. Have it reviewed by your lawyer, complete the details in
      brackets, and confirm it matches how your business handles data, before relying on it.
    </p>
  );
}

function LegalPage({ title, path, description, children }) {
  return (
    <>
      <SeoHead title={title} description={description} path={path} />
      <section className="border-b border-ink/10 bg-white">
        <div className="container-site max-w-3xl py-10 sm:py-14">
          <p className="eyebrow">Legal</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-ink/60">Last updated {UPDATED}</p>
        </div>
      </section>
      <div className="container-site max-w-3xl py-10">
        <DraftNotice />
        <div className="prose-article">{children}</div>
      </div>
    </>
  );
}

export function PrivacyPolicy() {
  const s = useSettings();
  return (
    <LegalPage title="Privacy Policy" path="/privacy-policy"
      description={`How ${SITE.legalName} collects, uses and protects your personal data, and your rights under the Nigeria Data Protection Act 2023.`}>
      <p>{SITE.legalName} ("we", "us") respects your privacy. This policy explains what personal data we collect through this website, why, and the rights you have under the Nigeria Data Protection Act 2023 (NDPA) and, where it applies to you, other data protection laws such as the UK or EU GDPR.</p>

      <h2>Who is responsible for your data</h2>
      <p>{SITE.legalName}{SITE.rcNumber ? `, RC ${SITE.rcNumber}` : ' [RC number]'}, with its head office at {SITE.offices[0].address} [and registered office at …, if different], is the data controller. Contact us about privacy at <a href={`mailto:${s.sales_email}`}>{s.sales_email}</a> [or a dedicated privacy / data protection officer email].</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Details you give us in forms:</strong> name, phone or WhatsApp number, email, country or city, preferred inspection date, budget, the property you are interested in, and any message you write. Partner applicants also give their company name.</li>
        <li><strong>How you found us:</strong> campaign tags in the link you followed (UTM parameters) and, if you came through a partner's link, their referral code.</li>
        <li><strong>Technical data:</strong> your IP address and browser type, recorded with each enquiry to prevent spam and abuse.</li>
        <li><strong>Analytics (only if you agree):</strong> pages visited and actions taken, through Google Analytics and/or the Meta Pixel when enabled.</li>
        <li><strong>Saved in your own browser only:</strong> your currency choice, shortlist and recently viewed properties. These never leave your device.</li>
      </ul>

      <h2>Why we use it, and on what basis</h2>
      <ul>
        <li>To respond to your enquiry, arrange inspections, send brochures, payment schedules and documents, and follow up: <em>to take steps at your request before a contract</em>, and our <em>legitimate interest</em> in answering prospective buyers.</li>
        <li>To send property alerts and our newsletter: <em>your consent</em>, which you can withdraw at any time.</li>
        <li>To credit referral partners for introductions: our <em>legitimate interest</em> in running the partner programme.</li>
        <li>To consider job applications made through our careers page, including your CV, LinkedIn profile and the details you send: <em>your consent</em>, which you can withdraw at any time. CVs are stored privately (in a restricted Google Drive folder or on our own server) and seen only by the people reviewing applications. Unsuccessful applications are kept for up to [12 months] so we can contact you about future roles, then deleted.</li>
        <li>To measure and improve the website through analytics cookies: <em>your consent</em>.</li>
        <li>To keep records required by law, for example anti-money-laundering and tax rules on property sales: <em>legal obligation</em>.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>We do not sell your data. We share it only with service providers who help us run this website and our sales process, under appropriate agreements: our web host [hosting provider]; email and form services [e.g. Web3Forms, Google Workspace / Google Sheets]; WhatsApp (Meta) when you choose to message us there; analytics providers (Google, Meta) if you accept analytics cookies; and, where relevant, the referral partner who introduced you, our lawyers, and authorities when the law requires it.</p>

      <h2>International transfers</h2>
      <p>Some providers store data outside Nigeria (for example in the EU or United States). Where this happens we rely on the safeguards the NDPA allows, such as adequacy, contractual protections or your consent.</p>

      <h2>How long we keep it</h2>
      <p>Enquiries are kept for up to [24 months] after our last contact with you, unless you become a buyer, in which case transaction records are kept for as long as the law requires. Newsletter and alert details are kept until you unsubscribe.</p>

      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your data, object to or restrict how we use it, receive a copy in a portable format, and withdraw consent at any time (this does not affect earlier processing). Email <a href={`mailto:${s.sales_email}`}>{s.sales_email}</a> and we will respond within the time the law requires. If you are unhappy with our response you can complain to the Nigeria Data Protection Commission (NDPC).</p>

      <h2>Cookies</h2>
      <p>The website works without analytics cookies. If Google Analytics or the Meta Pixel is enabled, we ask for your consent first and you can change your choice using "Cookie settings" in the footer.</p>

      <h2>Security</h2>
      <p>We use encrypted connections (HTTPS), restrict access to enquiries to staff who need them, and protect our admin systems with passwords and access controls. No system is perfectly secure, so please never send passwords or bank details through our forms.</p>

      <h2>Changes</h2>
      <p>We will update this page if our practices change, and show the date of the latest version at the top.</p>
      <p><Link to="/terms">Website terms of use</Link></p>
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage title="Website Terms of Use" path="/terms" description={`The terms that apply when you use the ${SITE.name} website.`}>
      <p>These terms apply to your use of this website, operated by {SITE.legalName} ("we", "us"). By using the website you accept them.</p>

      <h2>Information, not an offer</h2>
      <p>Listings, prices, payment plans, specifications, completion dates and images are provided for information and can change without notice. Nothing on this website is a binding offer. A sale is only agreed through a signed contract of sale, and the contract prevails over anything shown here.</p>

      <h2>Images</h2>
      <p>Some images are illustrations, computer-generated or representative photos and are marked "Illustrative image". They may not show the actual property, finishes or surroundings.</p>

      <h2>Projections and calculators</h2>
      <p>Investment projections, rental yields, appreciation figures, affordability estimates and payment schedules are illustrative estimates based on assumptions. They are not guarantees or financial advice. Property values and rents can fall as well as rise.</p>

      <h2>Do your own checks</h2>
      <p>Guides and articles are general information, not legal or financial advice. We encourage every buyer to instruct their own lawyer to verify title documents and contracts before paying. Only ever pay into our corporate bank account named in your contract; we never ask for payment into a personal account. If anyone asks you to, report it to us immediately.</p>

      <h2>Referral partners</h2>
      <p>Independent partners who refer buyers are not our employees and cannot sign contracts, accept payments or make promises on our behalf.</p>

      <h2>Intellectual property</h2>
      <p>The website's content, logo and design belong to us or our licensors. You may share links and view pages for personal use, but may not copy or reuse content commercially without our written permission.</p>

      <h2>Links</h2>
      <p>Links to other websites (for example maps, social networks and video platforms) are provided for convenience. We are not responsible for their content.</p>

      <h2>Liability</h2>
      <p>We work to keep the website accurate and available but do not guarantee it is error-free or uninterrupted. To the extent the law allows, we are not liable for losses arising from reliance on website content. Nothing in these terms limits liability that cannot be limited by law.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria, and the courts of the Federal Capital Territory, Abuja have jurisdiction.</p>
      <p><Link to="/privacy-policy">Privacy policy</Link></p>
    </LegalPage>
  );
}
