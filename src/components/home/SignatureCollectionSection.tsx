import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupees } from '../../utils/currency';
import { enrichCostumes } from './danceShowcaseData';
import { CostumeDetailPopup } from './CostumeDetailPopup';

export const SignatureCollectionSection: React.FC = () => {
  const { products } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [popupIndex, setPopupIndex] = useState<number | null>(null);

  const items = useMemo(() => {
    const enriched = enrichCostumes(products, 3);
    return enriched.slice(0, 6);
  }, [products]);

  const total = items.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  const handlePrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const getOffset = (idx: number) => {
    let diff = idx - safeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  if (total === 0) return null;

  return (
    <section
      id="signature-collection"
      className="relative bg-[#F7F2E9] py-20 sm:py-28 border-t border-[#C5A15B]/25 overflow-hidden"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-3 mb-3">
              <span className="h-[1px] w-7 bg-[#C5A15B]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#541B27]">
                Featured Stage Costumes
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#252321] tracking-tight leading-[1.12]">
              Popular Rentals &amp; Purchases
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold tracking-[0.2em] text-[#541B27] mr-2">
              {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous signature costume"
              className="w-11 h-11 rounded-full border border-[#C5A15B]/60 bg-white text-[#541B27] hover:bg-[#541B27] hover:text-[#FAF6EE] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next signature costume"
              className="w-11 h-11 rounded-full border border-[#C5A15B]/60 bg-white text-[#541B27] hover:bg-[#541B27] hover:text-[#FAF6EE] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Curved Golden Arch Carousel — Click any card to open luxury popup */}
        <div className="relative h-[450px] sm:h-[510px] flex items-center justify-center select-none">
          {items.map((item, idx) => {
            const offset = getOffset(idx);
            const abs = Math.abs(offset);
            if (abs > 2) return null;

            const isCenter = offset === 0;
            const translateX = offset * 260;
            const translateY = abs * abs * 22;
            const rotate = offset * 7;
            const scale = isCenter ? 1 : abs === 1 ? 0.85 : 0.72;
            const opacity = isCenter ? 1 : abs === 1 ? 0.68 : 0.34;
            const zIndex = 30 - abs * 10;

            const hasDiscount =
              typeof item.product.originalPrice === 'number' &&
              item.product.originalPrice > item.purchasePrice;
            const discountPct = hasDiscount
              ? Math.round(
                  ((item.product.originalPrice! - item.purchasePrice) /
                    item.product.originalPrice!) *
                    100
                )
              : 0;

            return (
              <div
                key={item.product.id}
                onClick={() => {
                  setActiveIndex(idx);
                  setPopupIndex(idx);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveIndex(idx);
                    setPopupIndex(idx);
                  }
                }}
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                className="group absolute w-[255px] sm:w-[305px] cursor-pointer transition-all duration-500 ease-out"
              >
                {/* Golden Temple Finial */}
                <div
                  className={`flex justify-center mb-2 transition-opacity duration-300 ${
                    isCenter ? 'opacity-100' : 'opacity-40'
                  }`}
                >
                  <svg width="26" height="14" viewBox="0 0 26 14" fill="none" aria-hidden="true">
                    <path d="M13 0L15.5 5.5L21 8L15.5 9.5L13 14L10.5 9.5L5 8L10.5 5.5L13 0Z" fill="#C5A15B" />
                  </svg>
                </div>

                {/* Arch Frame */}
                <div
                  className={`relative aspect-[3/4] rounded-t-[999px] rounded-b-2xl overflow-hidden bg-white transition-all duration-500 ${
                    isCenter
                      ? 'border-[3px] border-[#C5A15B] shadow-[0_28px_68px_-20px_rgba(84,27,39,0.45),0_0_0_6px_rgba(197,161,91,0.16)]'
                      : 'border border-[#C5A15B]/45 shadow-md hover:border-[#C5A15B]'
                  }`}
                >
                  <img
                    src={item.displayImage}
                    alt={item.product.name}
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#18050A]/90 via-[#18050A]/15 to-transparent" />

                  {hasDiscount && (
                    <span className="absolute top-6 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#541B27] border border-[#E6CA8A]/60 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6CA8A] shadow">
                      {discountPct}% Off
                    </span>
                  )}

                  {/* Bottom Editorial Caption + Quick View Cue */}
                  <div className="absolute inset-x-0 bottom-0 p-5 text-center text-white">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E6CA8A]">
                      {item.danceForm}
                    </p>
                    <h3 className="mt-1 font-serif text-base sm:text-lg font-semibold leading-snug line-clamp-1">
                      {item.product.name}
                    </h3>
                    <div className="mt-2 flex items-center justify-center gap-3 text-[11px] text-[#F7E7BE]/90">
                      <span>Rent {formatRupees(item.estimatedRentalPrice)}</span>
                      <span className="text-[#C5A15B]">&bull;</span>
                      <span>Buy {formatRupees(item.purchasePrice)}</span>
                    </div>
                    {isCenter && (
                      <span className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-[#E6CA8A]/50 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF6EE] group-hover:bg-[#541B27] transition-colors">
                        <Sparkles className="w-3 h-3 text-[#E6CA8A]" />
                        Tap to Inspect &amp; Book
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Subtle Bottom Hint */}
        <p className="mt-4 text-center text-xs text-[#6A635B]">
          Click any arch card to open sizing, rental duration, and instant booking options.
        </p>
      </div>

      {/* Interactive Costume Detail Popup */}
      <CostumeDetailPopup
        items={items}
        activeIndex={popupIndex}
        onChangeIndex={setPopupIndex}
      />
    </section>
  );
};

export default SignatureCollectionSection;
