import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '../components/Logo';
import { DemoBanner } from '../components/DemoBanner';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#252321] flex flex-col font-sans selection:bg-[#541B27] selection:text-white">
      {import.meta.env.VITE_DEMO_MODE === 'true' && <DemoBanner />}
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#EAE5DB]">
        <div className="max-w-[1360px] mx-auto px-3.5 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2">
          {/* Logo linking to Home */}
          <Link
            to="/"
            className="flex items-center gap-2 group transition-opacity hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#541B27] rounded-lg p-1 min-w-0"
            aria-label="Vastrakosa Home"
          >
            <Logo
              variant="dark"
              size="md"
              showTagline={true}
              iconClassName="w-8 h-8 sm:w-10 sm:h-10"
              titleClassName="text-lg sm:text-2xl"
              taglineClassName="hidden sm:block"
            />
          </Link>

          {/* Right Header Actions: Back to Store */}
          <div className="flex items-center gap-2 sm:gap-5 shrink-0">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A635B] hover:text-[#541B27] transition-colors py-1.5 px-3 rounded-full hover:bg-white border border-transparent hover:border-[#EAE5DB]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('nav.backToStore')}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col items-center justify-center py-8 sm:py-12 px-4 sm:px-6">
        <div className="w-full max-w-[1200px] mx-auto flex-grow flex flex-col items-center justify-center">
          {children}
        </div>
      </main>

      {/* Minimal Auth Footer */}
      <footer className="border-t border-[#EAE5DB] bg-white py-6">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6A635B]">
          <p className="text-center sm:text-left">{t('footer.rights')}</p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2">
            <Link to="/terms" className="hover:text-[#541B27] transition-colors hover:underline">
              {t('footer.terms')}
            </Link>
            <span>•</span>
            <Link to="/privacy" className="hover:text-[#541B27] transition-colors hover:underline">
              {t('footer.privacy')}
            </Link>
            <span>•</span>
            <a
              href="mailto:sellers@vastrakosa.local"
              className="hover:text-[#541B27] transition-colors hover:underline"
            >
              {t('footer.help')}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default AuthLayout;
