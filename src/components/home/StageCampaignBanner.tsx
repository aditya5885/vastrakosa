import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const StageCampaignBanner: React.FC = () => {
  return (
    <section
      id="stage-campaign-banner"
      aria-label="Grace Worthy of the Stage — Vastrakosa Campaign"
      className="relative w-full min-h-[520px] sm:min-h-[600px] lg:min-h-[660px] overflow-hidden bg-[#140A08] flex items-center"
    >
      {/* Full-Bleed Left-Subject / Right-Shadow Editorial Photography */}
      <div className="absolute inset-0 z-0">
        <img
          src="/vastrakosa-campaign-banner.jpg"
          alt="Classical Indian dancers framed by jasmine garlands and glowing brass lamps"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-left sm:object-center"
        />
        {/* Smooth Right-Side Dark Scrim so Editorial Typography Pops Effortlessly */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,8,6,0.12) 0%, rgba(16,8,6,0.22) 42%, rgba(15,8,6,0.78) 68%, rgba(12,6,5,0.92) 100%)',
          }}
        />
        {/* Mobile bottom readability gradient */}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(to top, rgba(14,6,5,0.9) 0%, rgba(14,6,5,0.45) 55%, transparent 100%)',
          }}
        />
      </div>

      {/* Right-Aligned Sculptural Editorial Typography Block */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-16 flex justify-end">
        <div className="w-full max-w-[520px] text-center lg:text-center flex flex-col items-center">
          {/* Sculptural Display Headline */}
          <h2 className="font-serif font-normal text-white leading-[0.88] tracking-[-0.02em] select-none">
            <span className="block text-[54px] sm:text-[74px] lg:text-[88px] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
              Grace
            </span>
            <span className="relative inline-block text-[54px] sm:text-[74px] lg:text-[88px] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
              Worthy
              {/* Delicate Four-Point Gold Star Sparkle (Mirrors Reference Accent) */}
              <svg
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="w-6 h-6 sm:w-8 sm:h-8 absolute -right-7 sm:-right-10 top-1/2 -translate-y-1/2 text-[#F4E2B6]"
              >
                <path
                  d="M14 0C14.7 8.5 19.5 13.3 28 14C19.5 14.7 14.7 19.5 14 28C13.3 19.5 8.5 14.7 0 14C8.5 13.3 13.3 8.5 14 0Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className="mt-1 flex items-baseline justify-center gap-3 sm:gap-4">
              <span className="italic font-light text-[34px] sm:text-[44px] lg:text-[52px] text-[#F7F2E9]/90">
                of the
              </span>
              <span className="text-[58px] sm:text-[78px] lg:text-[94px] font-medium text-[#E6CA8A] drop-shadow-[0_6px_28px_rgba(0,0,0,0.5)]">
                Stage
              </span>
            </span>
          </h2>

          {/* Supporting Editorial Copy */}
          <p className="mt-6 text-sm sm:text-base text-[#F7F2E9]/90 font-light leading-relaxed max-w-[400px]">
            Authentic <span className="italic font-serif text-[#E6CA8A] text-base sm:text-lg">classical silk costumes</span>{' '}
            to rent or own — curated to make every Arangetram and recital truly unforgettable.
          </p>

          {/* Subtle Action Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/shop?mode=rent"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-[#FAF6EE] text-[11px] font-semibold uppercase tracking-[0.18em] border border-[#E6CA8A]/50 shadow-lg transition-all hover:-translate-y-0.5"
            >
              <span>Rent a Costume</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E6CA8A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-[11px] font-semibold uppercase tracking-[0.18em] border border-white/30 transition-all hover:-translate-y-0.5"
            >
              <span>Explore Collection</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E6CA8A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StageCampaignBanner;

