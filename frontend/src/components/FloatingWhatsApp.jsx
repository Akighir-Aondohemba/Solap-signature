import { useSettings } from '../utils/api.js';
import { trackWhatsApp, whatsappUrl } from '../utils/tracking.js';
import { useInspection } from './InspectionModal.jsx';
import { WhatsAppIcon } from './StickyMobileBar.jsx';

/** Desktop floating WhatsApp button (phones use the sticky bottom bar instead). */
export default function FloatingWhatsApp() {
  const settings = useSettings();
  const { pageProperty } = useInspection();
  const text = pageProperty
    ? `Hello Solap Signature, I'm interested in ${pageProperty.title} (${pageProperty.area}, ${pageProperty.city}).`
    : 'Hello Solap Signature, I would like to know more about your properties.';
  return (
    <a
      href={whatsappUrl(settings.whatsapp_number, text)}
      target="_blank"
      rel="noopener"
      onClick={() => trackWhatsApp('floating-button')}
      className="fixed bottom-6 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105 md:flex"
      aria-label="Chat with Solap Signature on WhatsApp"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
