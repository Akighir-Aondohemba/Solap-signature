import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import StickyMobileBar from './components/StickyMobileBar.jsx';
import { InspectionProvider } from './components/InspectionModal.jsx';
import Home from './pages/Home.jsx';
import AllProperties from './pages/AllProperties.jsx';
import PropertyDetail from './pages/PropertyDetail.jsx';
import InsightsList from './pages/InsightsList.jsx';
import InsightDetail from './pages/InsightDetail.jsx';
import DiasporaHub from './pages/DiasporaHub.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';
import Compare from './pages/Compare.jsx';
import AreasIndex from './pages/AreasIndex.jsx';
import AreaPage from './pages/AreaPage.jsx';
import CompareTray from './components/CompareTray.jsx';
import CookieConsent from './components/CookieConsent.jsx';
import Partners from './pages/Partners.jsx';
import Careers from './pages/Careers.jsx';
import InspectionDays from './pages/InspectionDays.jsx';
import { PrivacyPolicy, Terms } from './pages/Legal.jsx';
import FloatingWhatsApp from './components/FloatingWhatsApp.jsx';
import { ShortlistProvider } from './utils/compare.js';
import { AREAS } from './data/areas.js';
import { DataProvider, SettingsProvider } from './utils/api.js';
import { CurrencyProvider } from './utils/currency.js';
import { trackPageView } from './utils/tracking.js';
import { ALLOW_INDEXING, STATIC_MODE } from './data/site.js';

/** Static routes pre-rendered to HTML at build time (see prerender.js). */
export const PRERENDER_ROUTES = [
  { path: '/', file: 'index.html' },
  { path: '/properties', file: 'properties.html' },
  { path: '/insights', file: 'insights.html' },
  { path: '/diaspora-investors', file: 'diaspora-investors.html' },
  { path: '/about-solap-signature', file: 'about-solap-signature.html' },
  { path: '/areas', file: 'areas.html' },
  { path: '/compare', file: 'compare.html' },
  { path: '/partners', file: 'partners.html' },
  { path: '/careers', file: 'careers.html' },
  { path: '/inspection-days', file: 'inspection-days.html' },
  { path: '/privacy-policy', file: 'privacy-policy.html' },
  { path: '/terms', file: 'terms.html' },
  // Flat names on cPanel (.htaccess maps /areas/x → area-x.html); folders on GitHub Pages.
  ...AREAS.map((a) => ({ path: `/areas/${a.slug}`, file: `area-${a.slug}.html` })),
];

function RouteEffects() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // Let Helmet update the title first.
    const t = setTimeout(() => trackPageView(pathname, document.title), 0);
    return () => clearTimeout(t);
  }, [pathname]);
  useEffect(() => {
    // Links such as /about-solap-signature#credentials scroll to that section; other navigations start at the top.
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App({ initialData = {} }) {
  return (
    <DataProvider value={initialData}>
      <SettingsProvider initial={initialData.settings}>
        <CurrencyProvider>
          <ShortlistProvider>
          <InspectionProvider>
            <RouteEffects />
            <div className="flex min-h-screen flex-col">
              {STATIC_MODE && !ALLOW_INDEXING ? (
                <p className="bg-leaf px-4 py-2 text-center text-xs font-medium text-white">
                  Preview site: listings, prices and progress updates are samples. Enquiries are sent through WhatsApp.
                </p>
              ) : null}
              <Navbar />
              <main id="main" className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/properties" element={<AllProperties />} />
                  <Route path="/properties/:slug" element={<PropertyDetail />} />
                  <Route path="/insights" element={<InsightsList />} />
                  <Route path="/insights/:slug" element={<InsightDetail />} />
                  <Route path="/diaspora-investors" element={<DiasporaHub />} />
                  <Route path="/about-solap-signature" element={<About />} />
                  <Route path="/areas" element={<AreasIndex />} />
                  <Route path="/areas/:slug" element={<AreaPage />} />
                  <Route path="/compare" element={<Compare />} />
                  <Route path="/partners" element={<Partners />} />
                  <Route path="/careers" element={<Careers />} />
                  <Route path="/inspection-days" element={<InspectionDays />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
              <StickyMobileBar />
              <FloatingWhatsApp />
              <CompareTray />
              <CookieConsent />
            </div>
          </InspectionProvider>
          </ShortlistProvider>
        </CurrencyProvider>
      </SettingsProvider>
    </DataProvider>
  );
}
