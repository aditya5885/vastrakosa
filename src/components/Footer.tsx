import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLivePlatformSettings } from '../utils/platformSync';

const DEMO_PHONE = '+61 400 000 000';
const DEMO_EMAIL = 'hello@vastrakosa.com.au';
const DEMO_ADDRESS = 'Melbourne, VIC 3000, Australia (Online Dispatch Nationwide)';

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  const { setSelectedCategory } = useStore();
  const { settings } = useLivePlatformSettings();

  const c = settings.compliance;
  const displayPhone = c?.support_phone || DEMO_PHONE;
  const displayEmail = c?.support_email || DEMO_EMAIL;
  const displayAddress = c?.registered_office_address || DEMO_ADDRESS;
  const complianceLine = [
    c?.legal_entity_name,
    c?.gstin ? `GSTIN: ${c.gstin}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const telHref = `tel:${displayPhone.replace(/\s+/g, '')}`;

  return (
    <footer
      id="footer-section"
      className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] overflow-hidden bg-[#3B0C17] text-white flex flex-col justify-between select-none"
    >
      {/* Full-Bleed Editorial Studio Backdrop */}
      <div className="absolute inset-0 z-0">
        <img
          src="/vastrakosa-footer-dancer.jpg"
          alt="Classical Indian dancer in deep maroon and antique gold silk"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(46,9,18,0.88) 0%, rgba(74,17,30,0.45) 36%, rgba(84,27,39,0.22) 54%, rgba(46,9,18,0.82) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-56"
          style={{
            background:
              'linear-gradient(to top, rgba(35,7,14,0.74) 0%, rgba(35,7,14,0.18) 55%, transparent 100%)',
          }}
        />
      </div>

      {/* Top Editorial Content Row (Left Brand Block + Right Contact Block) */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-10 sm:pt-14 flex flex-col md:flex-row items-start justify-between gap-10">
        {/* Top-Left Brand Identity & Navigation */}
        <div className="max-w-md space-y-5">
          <Link
            to="/"
            onClick={() => {
              setSelectedCategory('All');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-start gap-1 group"
          >
            <span className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-white leading-none">
              Vastrakosa
            </span>
            <span className="text-xs sm:text-sm font-semibold text-[#E6CA8A] mt-1">&reg;</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#251015] hover:bg-[#FAF6EE] text-xs font-semibold tracking-tight shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <svg className="w-3.5 h-3.5 fill-[#541B27]" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
              <span>@vastrakosa.au</span>
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#251015] hover:bg-[#FAF6EE] text-xs font-semibold tracking-tight shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <Mail className="w-3.5 h-3.5 text-[#541B27]" />
              <span>Contact us</span>
            </Link>
          </div>

          <p className="text-xs sm:text-[13.5px] text-white/90 leading-relaxed font-normal max-w-[360px]">
            Vastrakosa is Australia&apos;s classical Indian dance costume rental and purchase platform — serving dancers, gurus, and academies nationwide.
          </p>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11.5px] text-[#F7E7BE]/85 font-medium"
          >
            <Link to="/shop?mode=rent" className="hover:text-white transition-colors">
              Rent Costumes
            </Link>
            <Link to="/shop" className="hover:text-white transition-colors">
              Buy Costumes
            </Link>
            <Link to="/vendor/register" className="hover:text-white transition-colors">
              Become a Seller
            </Link>
            <Link to="/about" className="hover:text-white transition-colors">
              {t('nav.about', 'About')}
            </Link>
            <Link to="/account" className="hover:text-white transition-colors">
              {t('footer.myAccount', 'Account')}
            </Link>
            <Link to="/privacy" className="hover:text-white transition-colors">
              {t('footer.privacyPolicy', 'Privacy')}
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              {t('footer.termsConditions', 'Terms')}
            </Link>
            <Link to="/admin/login" className="hover:text-white transition-colors text-[#E6CA8A]/70">
              Admin
            </Link>
          </nav>

          <div className="text-[10.5px] text-white/60 space-y-0.5 pt-0.5">
            <p>{t('footer.rights', '© 2026 Vastrakosa. All rights reserved.')}</p>
            {complianceLine && <p>{complianceLine}</p>}
          </div>
        </div>

        {/* Top-Right Contact Details (Phone, Email, Address — Demo placeholders until updated) */}
        <div className="w-full md:w-auto md:max-w-[340px] rounded-2xl bg-[#1E060C]/65 backdrop-blur-md border border-[#E6CA8A]/30 p-5 sm:p-6 space-y-4 shadow-[0_18px_45px_-16px_rgba(0,0,0,0.5)]">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#E6CA8A]">
            Get in Touch
          </p>

          <div className="space-y-3.5 text-xs sm:text-[13px] text-white/90">
            <a
              href={telHref}
              className="flex items-start gap-3 hover:text-[#E6CA8A] transition-colors group"
            >
              <span className="w-8 h-8 rounded-full bg-[#541B27] border border-[#E6CA8A]/40 flex items-center justify-center shrink-0 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-[#E6CA8A]" />
              </span>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E6CA8A]/80">
                  Phone
                </span>
                <span className="font-medium tracking-wide">{displayPhone}</span>
              </div>
            </a>

            <a
              href={`mailto:${displayEmail}`}
              className="flex items-start gap-3 hover:text-[#E6CA8A] transition-colors group"
            >
              <span className="w-8 h-8 rounded-full bg-[#541B27] border border-[#E6CA8A]/40 flex items-center justify-center shrink-0 mt-0.5">
                <Mail className="w-3.5 h-3.5 text-[#E6CA8A]" />
              </span>
              <div className="min-w-0">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E6CA8A]/80">
                  Email
                </span>
                <span className="font-medium break-all">{displayEmail}</span>
              </div>
            </a>

            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-full bg-[#541B27] border border-[#E6CA8A]/40 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#E6CA8A]" />
              </span>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E6CA8A]/80">
                  Address
                </span>
                <span className="font-normal text-white/85 leading-relaxed">
                  {displayAddress}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Massive Edge-to-Edge Bottom Display Typography */}
      <div className="relative z-10 w-full px-3 sm:px-6 pt-12 sm:pt-16 pb-2 sm:pb-3 pointer-events-none">
        <p
          className="w-full text-center font-serif font-bold text-white leading-[0.86] tracking-[-0.025em] whitespace-nowrap"
          style={{ fontSize: 'clamp(2.8rem, 10.6vw, 10.8rem)' }}
        >
          Rent. Wear. Shine.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
