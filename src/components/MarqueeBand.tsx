import React from 'react';

const TICKER_ITEMS = [
  'BHARATANATYAM',
  'KUCHIPUDI',
  'MOHINIYATTAM',
  'KATHAK',
  'RENT',
  'BUY',
  'TRADITIONAL DANCE COSTUMES',
  'TEMPLE JEWELLERY',
  'PERFORMANCE COLLECTIONS',
];

const TickerRun: React.FC<{ hidden?: boolean }> = ({ hidden }) => (
  <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
    {TICKER_ITEMS.map((item) => (
      <span key={item} className="flex items-center whitespace-nowrap">
        <span className="px-5 sm:px-6 text-[11px] sm:text-xs font-medium tracking-[0.26em] text-[#E6CA8A]">
          {item}
        </span>
        <span className="text-[#C8A45D]/70 text-xs">&bull;</span>
      </span>
    ))}
  </div>
);

export const MarqueeBand: React.FC = () => {
  return (
    <section
      id="marquee-band-section"
      aria-label="Classical Indian dance collections ticker"
      className="w-full overflow-hidden bg-[#4A0B18] border-y border-[#C8A45D]/35"
    >
      <div className="marquee-band relative py-3.5 sm:py-4">
        <div
          className="marquee-track flex w-max"
          style={{ ['--marquee-duration' as string]: '36s' }}
        >
          <TickerRun />
          <TickerRun hidden />
        </div>
      </div>
    </section>
  );
};

export default MarqueeBand;
