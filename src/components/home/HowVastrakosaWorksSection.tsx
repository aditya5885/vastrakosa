import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { DANCE_IMAGES } from './danceShowcaseData';

const PILLARS = [
  {
    num: '01',
    title: 'Rent',
    line: '3–7 day stage hire, delivered pressed.',
    cta: 'Browse Rentals',
    href: '/shop?mode=rent',
  },
  {
    num: '02',
    title: 'Buy',
    line: 'Authentic silk costumes & Kemp sets.',
    cta: 'Shop Collection',
    href: '/shop',
  },
  {
    num: '03',
    title: 'Sell & Earn',
    line: 'List your costumes. Earn every booking.',
    cta: 'Become a Seller',
    href: '/vendor/register',
  },
] as const;

export const HowVastrakosaWorksSection: React.FC = () => {
  return (
    <section
      id="how-vastrakosa-works"
      className="relative bg-[#1E050B] text-[#FAF6EE] min-h-[600px] sm:min-h-[650px] py-14 sm:py-16 border-t border-[#C5A15B]/35 overflow-hidden flex flex-col justify-between"
    >
      {/* Vivid Full-Bleed Classical Stage Background (Unobstructed Center) */}
      <div className="absolute inset-0 z-0">
        <img
          src={DANCE_IMAGES.arangetramStage}
          alt="Classical Indian dancers illuminated on a golden-lit recital stage"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center opacity-90"
        />
        {/* Light Top & Bottom Scrims Only — Center Dancers Stay Bright & Clear */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(24,5,10,0.72) 0%, rgba(24,5,10,0.14) 36%, rgba(24,5,10,0.18) 62%, rgba(20,4,9,0.88) 100%)',
          }}
        />
      </div>

      {/* Top Minimal Title */}
      <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-12 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E6CA8A]">
          Across Australia
        </p>
        <h2 className="mt-1.5 font-serif text-4xl sm:text-5xl lg:text-[56px] font-medium text-white tracking-tight leading-none drop-shadow-[0_6px_24px_rgba(0,0,0,0.6)]">
          Rent. Buy. <span className="italic text-[#E6CA8A]">Sell.</span>
        </h2>
      </div>

      {/* Bottom Compact Glass Bar (Leaves Center Photo Open & Visible) */}
      <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-12 mt-44 sm:mt-56">
        <div className="grid grid-cols-1 md:grid-cols-3 rounded-2xl overflow-hidden border border-[#E6CA8A]/40 bg-[#1B050A]/65 backdrop-blur-md divide-y md:divide-y-0 md:divide-x divide-[#E6CA8A]/25 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
          {PILLARS.map((p) => (
            <Link
              key={p.num}
              to={p.href}
              className="group px-6 py-5 sm:px-7 sm:py-6 flex items-center justify-between gap-4 transition-all duration-300 hover:bg-[#541B27]/70"
            >
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-serif text-xs tracking-[0.24em] text-[#E6CA8A]">
                    {p.num}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-[26px] font-medium text-white group-hover:text-[#E6CA8A] transition-colors">
                    {p.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#F7E7BE]/85 font-light">
                  {p.line}
                </p>
              </div>

              <span className="w-9 h-9 rounded-full border border-[#E6CA8A]/45 text-[#E6CA8A] group-hover:bg-[#E6CA8A] group-hover:text-[#251015] flex items-center justify-center shrink-0 transition-colors">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>

        {/* Sleek 1-Line Australia Delivery Strip */}
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#F7E7BE]/90">
            Sydney &bull; Melbourne &bull; Brisbane &bull; Perth &bull; Adelaide
          </p>
          <span className="text-[11px] tracking-[0.2em] uppercase text-[#E6CA8A]/90">
            100% Online &bull; Sanitised Care
          </span>
        </div>
      </div>
    </section>
  );
};

export default HowVastrakosaWorksSection;
