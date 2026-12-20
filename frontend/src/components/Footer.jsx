import { Link } from 'react-router-dom';
import { SITE, CITIES, directionsUrl, telHref } from '../data/site.js';
import { useSettings } from '../utils/api.js';
import { trackCall, trackWhatsApp, whatsappUrl } from '../utils/tracking.js';
import { Logo } from './Navbar.jsx';
import LeadInlineForm from './LeadInlineForm.jsx';
import { SocialLinks } from './SocialIcons.jsx';
import { ANALYTICS_CONFIGURED } from '../utils/tracking.js';
import { areaSlug } from '../data/areas.js';

export default function Footer() {
  const settings = useSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink pb-24 pt-16 text-white/80 md:pb-10">
      <div className="container-site mb-12 grid gap-6 rounded-2xl border border-white/10 p-6 md:grid-cols-[1fr_minmax(0,420px)] md:items-center md:p-8">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-white">The Solap Signature investor update</h2>
          <p className="mt-2 text-sm text-white/70">New launches, construction progress and market notes, once a month. Unsubscribe any time.</p>
        </div>
        <LeadInlineForm type="newsletter" fields={['email']} dark cta="Subscribe" />
      </div>
      <div className="container-site grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="inline-block rounded-xl bg-cream px-4 py-3"><Logo className="h-12" /></span>
          <p className="mt-5 text-sm leading-relaxed text-white/70">
            Verified luxury homes and land in Abuja. Title documents open for inspection, flexible payment plans and
            dated construction updates on every development.
          </p>
          <SocialLinks dark className="mt-6" />
        </div>

        <div>
          <h2 className="footer-heading">Explore</h2>
          <ul className="space-y-2 text-sm">
            <li><Link className="footer-link" to="/properties">All properties</Link></li>
            <li><Link className="footer-link" to="/properties?status=off-plan">Off-plan deals</Link></li>
            <li><Link className="footer-link" to="/properties?type=Land">Land for sale</Link></li>
            <li><Link className="footer-link" to="/areas">Area guides</Link></li>
            <li><Link className="footer-link" to="/compare">Compare properties</Link></li>
            <li><Link className="footer-link" to="/inspection-days">Group inspection days</Link></li>
            <li><Link className="footer-link" to="/partners">Partner programme</Link></li>
            <li><Link className="footer-link" to="/diaspora-investors">Diaspora investors</Link></li>
            <li><Link className="footer-link" to="/insights">Insights & guides</Link></li>
            <li><Link className="footer-link" to="/about-solap-signature">About Solap Signature</Link></li>
            <li><Link className="footer-link" to="/careers">Careers</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Locations</h2>
          {Object.entries(CITIES).map(([city, areas]) => (
            <p key={city} className="mb-3 text-sm">
              <span className="font-semibold text-white">{city}: </span>
              {areas.map((area, i) => (
                <span key={area}>
                  <Link className="footer-link" to={`/areas/${areaSlug(area)}`}>{area}</Link>
                  {i < areas.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          ))}
        </div>

        <div>
          <h2 className="footer-heading">Talk to sales</h2>
          <ul className="space-y-2 text-sm">
            {(settings.phones || [settings.sales_phone]).map((ph) => (
              <li key={ph}>
                <a className="footer-link" href={telHref(ph)} onClick={() => trackCall('footer')}>{ph}</a>
              </li>
            ))}
            <li>
              <a className="footer-link" href={whatsappUrl(settings.whatsapp_number, 'Hello Solap Signature, I have an enquiry.')}
                target="_blank" rel="noopener" onClick={() => trackWhatsApp('footer')}>
                WhatsApp: +{settings.whatsapp_number.replace(/^(\d{3})(\d{3})(\d{3})(\d+)$/, '$1 $2 $3 $4')}
              </a>
            </li>
            <li><a className="footer-link" href={`mailto:${settings.sales_email}`}>{settings.sales_email}</a></li>
            <li className="text-white/60">{SITE.hours}</li>
            {SITE.offices.map((o) => (
              <li key={o.city}>
                <a className="footer-link text-white/70" href={directionsUrl(o.address)} target="_blank" rel="noopener">
                  {o.label}: {o.address}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-site mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/50">
        <p>
          © {year} {SITE.legalName}{SITE.rcNumber ? ` · RC ${SITE.rcNumber}` : ''}{SITE.scumlNumber ? ` · SCUML ${SITE.scumlNumber}` : ''}. All rights reserved.
          {' · '}<Link className="underline hover:text-white" to="/about-solap-signature#credentials">Company certificates</Link>
          {' · '}<Link className="underline hover:text-white" to="/privacy-policy">Privacy policy</Link>
          {' · '}<Link className="underline hover:text-white" to="/terms">Terms of use</Link>
          {ANALYTICS_CONFIGURED ? (
            <>{' · '}<button type="button" className="underline hover:text-white" onClick={() => window.dispatchEvent(new Event('solap:cookie-settings'))}>Cookie settings</button></>
          ) : null}
        </p>
        <p className="mt-2">
          Prices, payment plans and availability can change without notice. Projected appreciation and rental yields are
          estimates, not guarantees. Always verify title documents with your own lawyer before payment, and pay only into
          the company's corporate account.
        </p>
      </div>
    </footer>
  );
}
