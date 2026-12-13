import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { ARCHIVE_TRADITIONS } from './danceShowcaseData';

const TempleFinial: React.FC = () => (
  <svg
    width="26"
    height="18"
    viewBox="0 0 26 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="mx-auto mb-2 text-[#C5A15B] transition-transform duration-500 group-hover:-translate-y-0.5"
    aria-hidden="true"
  >
    <path d="M13 1L14.6 5.2L13 7.4L11.4 5.2L13 1Z" fill="currentColor" />
    <path d="M8.5 11.5C9.8 8.8 11.4 7.6 13 7.6C14.6 7.6 16.2 8.8 17.5 11.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M4 15.5C7 13 10 12 13 12C16 12 19 13 22 15.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="13" cy="15.5" r="1.3" fill="currentColor" />
  </svg>
);

export const DanceArchiveSection: React.FC = () => {
  const navigate = useNavigate();
  const { setSelectedCategory } = useStore();

  const handleSelect = (item: (typeof ARCHIVE_TRADITIONS)[number]) => {
    setSelectedCategory(item.categoryQuery);
    navigate(item.href);
  };

  return (
    <section
      id="dance-archive-section"
      className="py-20 sm:py-28 bg-[#FFFFFF] border-b border-[#EAE1D2]"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Editorial Split Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 sm:mb-16">
          <div>
            <div className="inline-flex items-center gap-3 mb-3">
              <span className="h-[1px] w-8 bg-[#C5A15B]" />
              <span className="text-[10.5px] font-semibold tracking-[0.26em] uppercase text-[#C5A15B]">
                Classical Dance Categories
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#252321] tracking-[-0.015em] leading-[1.1]">
              Rent or Buy by <span className="italic text-[#541B27]">Dance Form</span>
            </h2>
          </div>

          <p className="text-sm sm:text-[15px] text-[#6A635B] md:text-right max-w-xs font-light leading-relaxed">
            Classical dance costumes &amp; temple jewellery delivered across Australia.
          </p>
        </div>

        {/* Six Golden Temple-Arch Frames */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 sm:gap-6 lg:gap-7">
          {ARCHIVE_TRADITIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              className="group flex flex-col items-center text-center focus:outline-none cursor-pointer transition-transform duration-500 ease-out hover:-translate-y-2"
            >
              {/* Golden Temple Finial */}
              <TempleFinial />

              {/* Golden Temple Arch Frame */}
              <div className="relative w-full aspect-[3/4.6] rounded-t-[999px] rounded-b-[10px] p-[5px] border border-[#C5A15B]/75 bg-[#F7F2E9] transition-all duration-500 group-hover:border-[#C5A15B] group-hover:shadow-[0_20px_42px_-14px_rgba(197,161,91,0.5)]">
                {/* Inner hairline gold border */}
                <div className="relative w-full h-full rounded-t-[999px] rounded-b-[7px] overflow-hidden border border-[#C5A15B]/35 bg-[#252321]">
                  <img
                    src={item.image}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.src = '/vastrakosa-dance-hero.jpg';
                    }}
                    className={`w-full h-full object-cover ${item.objectPosition} transition-transform duration-700 ease-out group-hover:scale-108`}
                  />
                  {/* Subtle warm archival glaze */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#252321]/35 via-transparent to-transparent opacity-60 group-hover:opacity-25 transition-opacity duration-500" />
                </div>
              </div>

              {/* Spaced Uppercase Category Name */}
              <span className="mt-4 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase text-[#252321] group-hover:text-[#541B27] transition-colors leading-snug">
                {item.title}
              </span>
              <span className="mt-1 h-[1px] w-0 bg-[#C5A15B] transition-all duration-300 group-hover:w-8" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DanceArchiveSection;

