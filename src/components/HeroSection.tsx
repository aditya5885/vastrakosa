import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { DANCE_IMAGES } from './home/danceShowcaseData';

interface CostumeTheme {
  id: string;
  label: string;
  tradition: string;
  swatch: string;
  dayBg: string;
  stageBg: string;
  image: string;
  objectPosition: string;
}

const COSTUME_THEMES: CostumeTheme[] = [
  {
    id: 'maroon',
    label: 'Royal Maroon',
    tradition: 'Bharatanatyam',
    swatch: '#7B1E32',
    dayBg: 'radial-gradient(circle at 50% 48%, #E5B97E 0%, #C98E4B 52%, #9B5D2E 100%)',
    stageBg: 'radial-gradient(circle at 50% 45%, #7C2236 0%, #4A101E 58%, #22060D 100%)',
    image: DANCE_IMAGES.bharatanatyam,
    objectPosition: 'object-[65%_18%]',
  },
  {
    id: 'emerald',
    label: 'Temple Emerald',
    tradition: 'Bharatanatyam',
    swatch: '#1E6B4B',
    dayBg: 'radial-gradient(circle at 50% 48%, #D9C498 0%, #B89D6A 55%, #7B6741 100%)',
    stageBg: 'radial-gradient(circle at 50% 45%, #1E5640 0%, #103326 60%, #091B14 100%)',
    image: DANCE_IMAGES.bharatanatyamEmerald,
    objectPosition: 'object-top',
  },
  {
    id: 'peacock',
    label: 'Peacock Blue',
    tradition: 'Kanchipuram Silk',
    swatch: '#1E5282',
    dayBg: 'radial-gradient(circle at 50% 48%, #DFC39B 0%, #C09A6B 55%, #876340 100%)',
    stageBg: 'radial-gradient(circle at 50% 45%, #1C446B 0%, #112942 60%, #0A1726 100%)',
    image: DANCE_IMAGES.bharatanatyamPeacock,
    objectPosition: 'object-top',
  },
  {
    id: 'saffron',
    label: 'Temple Saffron',
    tradition: 'Kuchipudi',
    swatch: '#D46E2A',
    dayBg: 'radial-gradient(circle at 50% 48%, #F0C485 0%, #D9974F 55%, #A6622A 100%)',
    stageBg: 'radial-gradient(circle at 50% 45%, #8A3F1A 0%, #52200D 60%, #260E05 100%)',
    image: DANCE_IMAGES.kuchipudiSaffron,
    objectPosition: 'object-top',
  },
  {
    id: 'ivory',
    label: 'Kasavu Ivory',
    tradition: 'Kathak & Mohiniyattam',
    swatch: '#EFE3C6',
    dayBg: 'radial-gradient(circle at 50% 48%, #ECD1A2 0%, #CEA66B 55%, #9B7442 100%)',
    stageBg: 'radial-gradient(circle at 50% 45%, #6B4D2B 0%, #3E2A16 60%, #1F140A 100%)',
    image: DANCE_IMAGES.kathakIvory,
    objectPosition: 'object-top',
  },
];

export const HeroSection: React.FC = () => {
  const [activeThemeIndex, setActiveThemeIndex] = useState(0);
  const [lightingMode, setLightingMode] = useState<'day' | 'stage'>('day');

  const activeTheme = COSTUME_THEMES[activeThemeIndex];

  return (
    <section
      id="hero-section"
      aria-label="Vastrakosa — Australia's Classical Indian Dance Costume Platform"
      className="relative w-full min-h-[92vh] lg:min-h-[98vh] overflow-hidden flex flex-col justify-between transition-all duration-700"
      style={{
        background: lightingMode === 'day' ? activeTheme.dayBg : activeTheme.stageBg,
      }}
    >
      {/* Giant Edge-to-Edge Brand Wordmark Across the Upper Canvas */}
      <div className="relative z-10 w-full pt-24 sm:pt-26 lg:pt-24 px-2 sm:px-4 pointer-events-none select-none">
        <h1
          className="w-full text-center font-serif font-bold text-white leading-[0.84] tracking-[-0.03em] whitespace-nowrap drop-shadow-[0_10px_30px_rgba(37,16,21,0.16)]"
          style={{ fontSize: 'clamp(3.6rem, 15.2vw, 15rem)' }}
        >
          Vastrakosa
        </h1>
      </div>

      {/* Main 3-Column Above-the-Fold Composition */}
      <div className="relative z-20 flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 -mt-4 sm:-mt-12 lg:-mt-16 pb-10 sm:pb-12 grid grid-cols-1 lg:grid-cols-12 items-end gap-7 lg:gap-6">
        {/* LEFT COLUMN: Highlighted 3 Core Business Actions (RENT · BUY · BECOME A SELLER) */}
        <div className="lg:col-span-4 order-2 lg:order-1 flex flex-col justify-end pb-2 lg:pb-4 space-y-3">
          {/* Active Tradition Pill */}
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
              <span
                className="w-2 h-2 rounded-full border border-white/80"
                style={{ backgroundColor: activeTheme.swatch }}
              />
              {activeTheme.tradition}
            </span>
          </div>

          {/* 3 Clean, Solid Luxury Pill Buttons */}
          <div className="flex flex-wrap lg:flex-col items-start gap-2.5">
            <Link
              to="/shop?mode=rent"
              className="group inline-flex items-center justify-between gap-4 min-w-[205px] px-6 py-3.5 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-[#FAF6EE] text-xs font-semibold uppercase tracking-[0.18em] border border-[#E6CA8A]/40 shadow-[0_12px_28px_-8px_rgba(24,5,10,0.45)] transition-all duration-300 hover:-translate-y-0.5"
            >
              <span>Rent Costumes</span>
              <ArrowUpRight className="w-4 h-4 text-[#E6CA8A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              to="/shop"
              className="group inline-flex items-center justify-between gap-4 min-w-[205px] px-6 py-3.5 rounded-full bg-white hover:bg-[#FAF6EE] text-[#251015] text-xs font-semibold uppercase tracking-[0.18em] shadow-[0_12px_28px_-8px_rgba(24,5,10,0.28)] transition-all duration-300 hover:-translate-y-0.5"
            >
              <span>Buy Costumes</span>
              <ArrowUpRight className="w-4 h-4 text-[#541B27] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              to="/vendor/register"
              className="group inline-flex items-center justify-between gap-4 min-w-[205px] px-6 py-3.5 rounded-full bg-[#E6CA8A] hover:bg-[#F3DCA2] text-[#251015] text-xs font-bold uppercase tracking-[0.18em] shadow-[0_12px_28px_-8px_rgba(24,5,10,0.32)] transition-all duration-300 hover:-translate-y-0.5"
            >
              <span>Become a Seller</span>
              <ArrowUpRight className="w-4 h-4 text-[#541B27] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* CENTER COLUMN: Sculpted Arch Portrait Overlapping the Giant Wordmark */}
        <div className="lg:col-span-4 order-1 lg:order-2 flex flex-col items-center justify-end relative">
          <div className="relative w-[280px] sm:w-[340px] lg:w-[375px] aspect-[3/3.9] rounded-t-[999px] rounded-b-2xl overflow-hidden border-[3px] border-[#F7E7BE]/75 shadow-[0_34px_80px_-20px_rgba(24,5,10,0.58)] bg-[#2A0A12]">
            <img
              key={activeTheme.id}
              src={activeTheme.image}
              alt={`${activeTheme.tradition} — ${activeTheme.label} classical dance costume`}
              className={`w-full h-full object-cover ${activeTheme.objectPosition} transition-all duration-700`}
            />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1A050A]/70 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Floating Glassmorphic Interactive Controls (Day/Stage Lighting + 5 Silk Swatches) */}
          <div className="mt-[-32px] relative z-30 flex items-center gap-2.5">
            <div className="inline-flex items-center gap-1 p-1.5 rounded-full bg-white/25 backdrop-blur-xl border border-white/45 shadow-[0_12px_30px_rgba(0,0,0,0.22)]">
              <button
                type="button"
                onClick={() => setLightingMode('day')}
                aria-label="Warm daylight studio mood"
                title="Warm Daylight"
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  lightingMode === 'day'
                    ? 'bg-[#E6CA8A] text-[#251015] shadow-sm'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLightingMode('stage')}
                aria-label="Evening recital stage mood"
                title="Evening Stage"
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  lightingMode === 'stage'
                    ? 'bg-[#541B27] text-[#E6CA8A] shadow-sm'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 p-1.5 px-2.5 rounded-full bg-white/25 backdrop-blur-xl border border-white/45 shadow-[0_12px_30px_rgba(0,0,0,0.22)]">
              {COSTUME_THEMES.map((theme, idx) => {
                const isActive = idx === activeThemeIndex;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setActiveThemeIndex(idx)}
                    aria-label={`Preview ${theme.label} (${theme.tradition})`}
                    title={`${theme.label} · ${theme.tradition}`}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-300 cursor-pointer border-2 ${
                      isActive
                        ? 'scale-110 border-white shadow-[0_0_0_2px_rgba(84,27,39,0.5)]'
                        : 'border-white/55 hover:scale-105 opacity-90 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: theme.swatch }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Editorial Business Statement + Australia-Wide Trust Note */}
        <div className="lg:col-span-4 order-3 flex flex-col items-start justify-end pb-2 lg:pb-6 lg:pl-4">
          <p className="font-sans text-base sm:text-lg lg:text-[19px] font-normal text-white/95 leading-[1.52] tracking-[-0.005em] drop-shadow-[0_2px_14px_rgba(24,5,10,0.3)]">
            Vastrakosa brings the beauty of classical Indian dance costumes to dancers across Australia. Discover exquisite traditional attire, rent the perfect costume for your next performance, purchase timeless pieces, or list your own collection for others to cherish.
          </p>

          <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-[#F7E7BE]/90 font-medium">
            Sydney &bull; Melbourne &bull; Brisbane &bull; Perth &bull; Adelaide
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
