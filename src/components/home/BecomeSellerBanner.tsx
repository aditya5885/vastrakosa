import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const BecomeSellerBanner: React.FC = () => {
  return (
    <section
      id="become-seller-banner"
      aria-label="Become a Seller on Vastrakosa"
      className="relative w-full min-h-[500px] sm:min-h-[560px] overflow-hidden bg-[#18050A] flex items-center border-t border-[#C5A15B]/30"
    >
      {/* Full-Bleed Atmospheric Silk Wardrobe Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/vastrakosa-seller-banner.jpg"
          alt="Luxury silk classical dance costumes and Kemp temple jewellery ready to list on Vastrakosa"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        {/* Left-Heavy Moody Velvet Scrim (Opposite Composition to Grace Worthy of the Stage) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(22,5,10,0.92) 0%, rgba(34,7,14,0.8) 46%, rgba(34,7,14,0.34) 76%, rgba(22,5,10,0.22) 100%)',
          }}
        />
      </div>

      {/* Distinct Left-Anchored Architectural Editorial Layout */}
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16 sm:py-20">
        <div className="max-w-[580px]">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#E6CA8A]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E6CA8A]">
              Become a Seller &bull; Australia-Wide
            </span>
          </div>

          {/* Editorial Headline */}
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-[62px] font-medium text-white leading-[1.02] tracking-[-0.02em]">
            Let Your Costumes{' '}
            <span className="italic text-[#E6CA8A]">Earn</span>{' '}
            on Every Stage.
          </h2>

          {/* Crisp 1-Line Copy */}
          <p className="mt-4 text-sm sm:text-base text-[#F7E7BE]/85 font-light leading-relaxed max-w-[460px]">
            List classical dance costumes or curated boutique pieces for rent or sale across Australia — zero upfront fees.
          </p>

          {/* Minimal 3-Metric Hairline Strip */}
          <div className="mt-7 pt-6 border-t border-[#E6CA8A]/25 grid grid-cols-3 gap-4 max-w-[440px]">
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-medium text-[#E6CA8A] leading-none">
                $0
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/75">
                To List
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-medium text-white leading-none">
                Rent / Sell
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/75">
                Your Choice
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-medium text-[#E6CA8A] leading-none">
                AU-Wide
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/75">
                Dancer Reach
              </p>
            </div>
          </div>

          {/* Primary Antique-Gold Pill CTA */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/vendor/register"
              className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#E6CA8A] hover:bg-[#F3DCA2] text-[#251015] text-xs font-bold uppercase tracking-[0.18em] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.55)] transition-all hover:-translate-y-0.5"
            >
              <span>Become a Seller</span>
              <ArrowUpRight className="w-4 h-4 text-[#541B27] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-xs font-semibold uppercase tracking-[0.18em] border border-white/25 transition-colors"
            >
              <span>Talk to Us</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BecomeSellerBanner;

