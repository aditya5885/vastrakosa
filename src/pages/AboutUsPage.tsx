import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarCheck2,
  Coins,
  MapPin,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';

const PILLARS = [
  {
    num: '01',
    icon: CalendarCheck2,
    title: 'Affordable Stage & Festive Rentals',
    desc: 'Rent Bharatanatyam, Mohiniyattam, Kuchipudi, Kathak, and Cinematic dance costumes alongside lehengas, shararas, sarees, and traditional temple jewellery.',
  },
  {
    num: '02',
    icon: ShoppingBag,
    title: 'Buy & Pre-Loved Cultural Attire',
    desc: 'Shop new and pre-loved Indian traditional wear — lehengas, shararas, handloom sarees, classical dance costumes, and cultural ornaments.',
  },
  {
    num: '03',
    icon: Coins,
    title: 'Give Outfits a Second Life',
    desc: 'List your treasured dance costumes, sarees, lehengas, or shararas on Vastrakosa to rent or sell across Australia while earning effortlessly.',
  },
] as const;

const ATTIRE_HIGHLIGHTS = [
  {
    title: 'Lehengas',
    subtitle: 'Buy & Rent',
    desc: 'Bridal, sangeet, and festive embroidered lehengas curated for effortless celebrations.',
  },
  {
    title: 'Shararas',
    subtitle: 'Buy & Rent',
    desc: 'Graceful flared sharara sets for weddings, cultural nights, and family gatherings.',
  },
  {
    title: 'Sarees',
    subtitle: 'Buy & Rent',
    desc: 'Authentic Kanchipuram, Banarasi, and Kerala Kasavu silk sarees with timeless zari borders.',
  },
  {
    title: 'Dance Costumes & Ornaments',
    subtitle: 'Buy & Rent',
    desc: 'Bharatanatyam, Mohiniyattam, Kuchipudi, Kathak & Cinematic costumes with Kemp jewellery.',
  },
] as const;

const STITCHING_STYLES = ['Bharatanatyam', 'Mohiniyattam', 'Kuchipudi', 'Cinematic'] as const;

export const AboutUsPage: React.FC = () => {
  return (
    <div className="bg-[#FAF6EE] min-h-screen text-[#252321]">
      {/* Editorial Full-Bleed Hero Banner */}
      <section className="relative bg-[#26070F] text-white py-20 sm:py-28 overflow-hidden border-b border-[#C5A15B]/30">
        <img
          src="/vastrakosa-campaign-banner.jpg"
          alt="Classical Indian dancers in Kanchipuram silk"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(34,7,14,0.84) 0%, rgba(42,8,16,0.72) 55%, rgba(28,5,11,0.94) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1100px] mx-auto px-5 sm:px-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E6CA8A]">
            About Vastrakosa &bull; Sustainable Indian Boutique
          </p>
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[62px] font-medium text-white leading-[1.06] tracking-tight">
            Celebrate tradition, reuse beauty and{' '}
            <span className="italic text-[#E6CA8A]">share the culture.</span>
          </h1>
          <p className="mt-5 text-sm sm:text-base text-[#F7E7BE]/90 font-light max-w-2xl mx-auto leading-relaxed">
            Rent, reuse and rediscover the beauty of Indian traditional attire, classical dance costumes and exquisite ornaments.
          </p>
        </div>
      </section>

      {/* Our Story Split Section */}
      <section className="py-20 sm:py-24 max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/4.6] rounded-t-[200px] rounded-b-2xl overflow-hidden border-2 border-[#C5A15B] shadow-[0_26px_60px_-24px_rgba(84,27,39,0.4)]">
              <img
                src="/vastrakosa-silk-folds.jpg"
                alt="Folded classical silk dance costumes in a Vastrakosa keepsake parcel box"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-3">
              <span className="h-[1px] w-7 bg-[#C5A15B]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#541B27]">
                Our Story &amp; Sustainability Mission
              </span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-medium text-[#252321] leading-[1.12]">
              Giving Beautiful Traditional Outfits a{' '}
              <span className="italic text-[#541B27]">Second Life.</span>
            </h2>

            <p className="text-sm sm:text-[15.5px] text-[#252321]/90 font-normal leading-relaxed">
              A sustainable fashion boutique specialising in Indian traditional clothing, classical dance costumes, jewellery and cultural ornaments. We offer affordable rental and pre-loved sales, giving beautiful traditional outfits and accessories a second life while preserving and celebrating Indian cultural heritage.
            </p>

            <p className="text-sm sm:text-[15px] text-[#6A635B] font-light leading-relaxed">
              Whether you are looking to buy or rent stunning lehengas, shararas, and handloom sarees for a wedding or festive celebration, or need an authentic Bharatanatyam, Mohiniyattam, Kuchipudi, Kathak, or Cinematic dance costume for your next performance, Vastrakosa connects you across Australia completely online.
            </p>

            <div className="pt-3 flex flex-wrap items-center gap-6 text-xs text-[#541B27] font-medium">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#C5A15B]" />
                Sydney · Melbourne · Brisbane · Perth · Adelaide
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C5A15B]" />
                Sanitised, Pressed &amp; Stage-Ready
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Buy & Rent Traditional Attire: Lehengas, Shararas, Sarees & Dance Costumes */}
      <section className="py-16 sm:py-20 bg-white border-y border-[#E8DEC8]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A15B]">
                Buy &amp; Rent Across Australia
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[44px] font-medium text-[#252321]">
                Lehengas, Shararas, Sarees &amp;{' '}
                <span className="italic text-[#541B27]">Dance Costumes</span>
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#541B27] border-b border-[#C5A15B] pb-1 self-start md:self-auto"
            >
              <span>Browse Full Collection</span>
              <ArrowUpRight className="w-4 h-4 text-[#C5A15B]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ATTIRE_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-[#FAF6EE] border border-[#E5DAC8] flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#C5A15B]/45 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#541B27]">
                    <Sparkles className="w-3 h-3 text-[#C5A15B]" />
                    {item.subtitle}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl font-medium text-[#252321]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#6A635B] font-light leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Pillars Section */}
      <section className="py-20 bg-[#FAF6EE]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A15B]">
              How Vastrakosa Works
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-medium text-[#252321]">
              One Boutique. <span className="italic text-[#541B27]">Three Ways.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map(({ num, icon: Icon, title, desc }) => (
              <div
                key={num}
                className="p-8 rounded-2xl bg-white border border-[#E5DAC8] flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="w-11 h-11 rounded-full bg-[#541B27] text-[#E6CA8A] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-serif text-2xl text-[#C5A15B]">{num}</span>
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-[#252321]">{title}</h3>
                  <p className="mt-2.5 text-sm text-[#6A635B] font-light leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Styling & Tailoring — Custom Stitching & Measurements */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#E8DEC8]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="rounded-3xl bg-[#2A0810] text-white p-8 sm:p-12 border border-[#C5A15B]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E6CA8A]">
                <Scissors className="w-4 h-4" />
                <span>Styling &amp; Tailoring</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-white leading-tight">
                Contact Us for Custom{' '}
                <span className="italic text-[#E6CA8A]">Stitching &amp; Measurements</span>
              </h2>
              <p className="text-sm text-[#F7E7BE]/85 font-light leading-relaxed">
                Need bespoke costume stitching, pleated fan tailoring, or exact dancer measurements? Reach out to our tailoring specialists for made-to-measure stage costumes.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {STITCHING_STYLES.map((style) => (
                  <span
                    key={style}
                    className="px-3.5 py-1.5 rounded-full bg-white/10 border border-[#E6CA8A]/45 text-xs font-medium text-[#FAF6EE]"
                  >
                    {style}
                  </span>
                ))}
              </div>
            </div>

            <div className="shrink-0">
              <Link
                to="/contact?inquiry=stitching-measurements"
                className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#E6CA8A] hover:bg-[#F3DCA2] text-[#251015] text-xs font-bold uppercase tracking-[0.18em] shadow-lg transition-all hover:-translate-y-0.5"
              >
                <span>Contact for Stitching</span>
                <ArrowUpRight className="w-4 h-4 text-[#541B27] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Full-Bleed Editorial Banner */}
      <section className="relative w-full min-h-[500px] sm:min-h-[580px] overflow-hidden bg-[#140A08] flex items-center border-t border-[#C5A15B]/30">
        <div className="absolute inset-0 z-0">
          <img
            src="/vastrakosa-about-banner.jpg"
            alt="Classical Indian dancer in emerald and crimson-gold Kanchipuram silk beside a glowing brass lamp"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-left sm:object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,8,6,0.12) 0%, rgba(16,8,6,0.28) 42%, rgba(15,8,6,0.82) 68%, rgba(12,6,5,0.94) 100%)',
            }}
          />
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                'linear-gradient(to top, rgba(14,6,5,0.92) 0%, rgba(14,6,5,0.5) 55%, transparent 100%)',
            }}
          />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-16 flex justify-end">
          <div className="w-full max-w-[520px] text-center flex flex-col items-center">
            <h2 className="font-serif font-normal text-white leading-[0.88] tracking-[-0.02em] select-none">
              <span className="block text-[48px] sm:text-[66px] lg:text-[78px] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
                Ready for
              </span>
              <span className="relative inline-block text-[48px] sm:text-[66px] lg:text-[78px] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
                Your Next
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
              <span className="mt-1 block italic text-[54px] sm:text-[72px] lg:text-[86px] font-medium text-[#E6CA8A] drop-shadow-[0_6px_28px_rgba(0,0,0,0.5)]">
                Performance?
              </span>
            </h2>

            <p className="mt-6 text-sm sm:text-base text-[#F7F2E9]/90 font-light leading-relaxed max-w-[400px]">
              Rent pressed <span className="italic font-serif text-[#E6CA8A] text-base sm:text-lg">classical silk costumes</span>,
              buy heirloom attire, or list yours to earn across Australia.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/shop?mode=rent"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-[#FAF6EE] text-[11px] font-semibold uppercase tracking-[0.18em] border border-[#E6CA8A]/50 shadow-lg transition-all hover:-translate-y-0.5"
              >
                <span>Rent a Costume</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#E6CA8A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                to="/vendor/register"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-[11px] font-semibold uppercase tracking-[0.18em] border border-white/30 transition-all hover:-translate-y-0.5"
              >
                <span>Become a Seller</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#E6CA8A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUsPage;
