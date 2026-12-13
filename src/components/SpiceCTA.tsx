import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_CONTACT } from '../config/site';

export const SpiceCTA: React.FC = () => {
  return (
    <section id="vastrakosa-cta-section" aria-labelledby="vastrakosa-cta-heading" className="bg-[#FAF7F2] px-3 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="group relative mx-auto max-w-[1400px] overflow-hidden rounded-[32px] sm:rounded-[44px] min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] flex items-center justify-center isolate">
        <img
          src="/indian-artisan-craft.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 -z-20 h-full w-full object-cover scale-[1.04] transition-transform duration-[2500ms] ease-out group-hover:scale-100"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(70% 65% at 50% 50%, rgba(34,59,40,0.68) 0%, rgba(46,77,52,0.42) 55%, rgba(27,50,32,0.58) 100%), linear-gradient(180deg, rgba(46,77,52,0.25), rgba(27,50,32,0.45))',
          }}
        />

        <div className="relative px-6 py-16 text-center text-[#FBF5EC]">
          <h2
            id="vastrakosa-cta-heading"
            className="font-marquee font-black leading-[0.9] tracking-[-0.03em] text-[52px] sm:text-[96px] lg:text-[132px] drop-shadow-[0_6px_30px_rgba(0,0,0,0.25)]"
          >
            Weave your story
            <br />
            with Vastrakosa
          </h2>

          <p className="mx-auto mt-6 sm:mt-8 max-w-[300px] sm:max-w-[380px] font-condensed text-[12px] sm:text-[13px] uppercase leading-[1.7] tracking-[0.2em] text-[#FBF5EC]/95">
            Boutique onboarding, bulk &amp; wholesale orders, or styling inquiries.
          </p>

          <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              id="vastrakosa-cta-become-seller"
              to="/vendor/register"
              className="rounded-full bg-[#FBF5EC] px-7 py-3 font-condensed text-[12.5px] uppercase tracking-[0.18em] text-[#252321] shadow-[0_8px_24px_-10px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
            >
              Become a seller
            </Link>
            <a
              id="vastrakosa-cta-email"
              href={`mailto:${SITE_CONTACT.supportEmail}`}
              className="rounded-full border border-[#FBF5EC]/90 px-7 py-3 font-condensed text-[12.5px] uppercase tracking-[0.18em] text-[#FBF5EC] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#FBF5EC] hover:text-[#252321]"
            >
              Email us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SpiceCTA;
