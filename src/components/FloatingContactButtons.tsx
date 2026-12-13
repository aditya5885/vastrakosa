import React from 'react';
import { Phone } from 'lucide-react';
import { useLivePlatformSettings } from '../utils/platformSync';

const DEMO_PHONE = '+61400000000';

export const FloatingContactButtons: React.FC = () => {
  const { settings } = useLivePlatformSettings();
  const rawPhone = settings.compliance?.support_phone || DEMO_PHONE;
  const cleanDigits = rawPhone.replace(/[^\d]/g, '') || '61400000000';
  const telHref = `tel:+${cleanDigits}`;
  const whatsappHref = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
    'Hi Vastrakosa, I would like to enquire about classical dance costumes.'
  )}`;

  return (
    <div
      aria-label="Quick Contact Actions"
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3"
    >
      {/* WhatsApp Floating Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="group relative flex items-center justify-center w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#25D366] hover:bg-[#1FB857] text-white shadow-[0_10px_28px_-6px_rgba(37,211,102,0.65)] transition-all duration-300 hover:scale-110 active:scale-95"
      >
        <span className="pointer-events-none absolute right-14 px-3 py-1.5 rounded-full bg-[#1C060B]/90 text-[#FAF6EE] text-[11px] font-medium whitespace-nowrap opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-md">
          WhatsApp Us
        </span>
        <svg className="w-6 h-6 fill-current" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.2 28.8l6.58-1.69a12.75 12.75 0 0 0 6.22 1.61h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.06A12.73 12.73 0 0 0 16.004 3.2zm0 23.36h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.9 1 1.04-3.8-.25-.39a10.58 10.58 0 0 1-1.63-5.66c0-5.85 4.76-10.61 10.62-10.61 2.84 0 5.5 1.11 7.5 3.11a10.55 10.55 0 0 1 3.11 7.5c0 5.86-4.76 10.56-10.67 10.56zm5.82-7.95c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.66s1.14 3.08 1.3 3.29c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.15-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37z" />
        </svg>
      </a>

      {/* Direct Phone Call Floating Button */}
      <a
        href={telHref}
        aria-label="Call Vastrakosa"
        title="Call Vastrakosa"
        className="group relative flex items-center justify-center w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-[#E6CA8A] border border-[#E6CA8A]/65 shadow-[0_12px_30px_-6px_rgba(84,27,39,0.65)] transition-all duration-300 hover:scale-110 active:scale-95"
      >
        <span className="pointer-events-none absolute right-14 px-3 py-1.5 rounded-full bg-[#1C060B]/90 text-[#FAF6EE] text-[11px] font-medium whitespace-nowrap opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-md">
          Call Us
        </span>
        <Phone className="w-5 h-5" />
      </a>
    </div>
  );
};

export default FloatingContactButtons;

