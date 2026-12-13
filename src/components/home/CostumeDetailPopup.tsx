import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  RotateCw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupees } from '../../utils/currency';
import type { EnrichedCostumeItem } from './danceShowcaseData';

const RENTAL_DURATIONS = [
  { label: '3 Days', multiplier: 1 },
  { label: '5 Days', multiplier: 1.35 },
  { label: '7 Days', multiplier: 1.65 },
];

interface CostumeDetailPopupProps {
  items: EnrichedCostumeItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number | null) => void;
}

export const CostumeDetailPopup: React.FC<CostumeDetailPopupProps> = ({
  items,
  activeIndex,
  onChangeIndex,
}) => {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, showToast } = useStore();

  const [showBackImage, setShowBackImage] = useState(false);
  const [selectedSize, setSelectedSize] = useState('M');
  const [mode, setMode] = useState<'rental' | 'purchase'>('rental');
  const [durationIdx, setDurationIdx] = useState(0);

  const item = activeIndex !== null ? items[activeIndex] || null : null;

  useEffect(() => {
    if (!item) return;
    setShowBackImage(false);
    setSelectedSize(item.availableSizes[0] || 'M');
    setDurationIdx(0);
  }, [activeIndex, item?.product.id]);

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChangeIndex(null);
      if (e.key === 'ArrowRight' && items.length > 1) {
        onChangeIndex((activeIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIndex, items.length, onChangeIndex]);

  if (!item || activeIndex === null) return null;

  const isWishlisted = isInWishlist(item.product.id);
  const rentalPrice =
    Math.round((item.estimatedRentalPrice * RENTAL_DURATIONS[durationIdx].multiplier) / 50) * 50;
  const hasDiscount =
    typeof item.product.originalPrice === 'number' &&
    item.product.originalPrice > item.purchasePrice;

  const handlePrev = () => {
    if (items.length <= 1) return;
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (items.length <= 1) return;
    onChangeIndex((activeIndex + 1) % items.length);
  };

  const handlePrimaryAction = () => {
    addToCart(item.product, 1);
    if (mode === 'rental') {
      showToast(
        `Added "${item.product.name}" (${RENTAL_DURATIONS[durationIdx].label} rental · Size ${selectedSize}) to bag`,
        'success'
      );
      onChangeIndex(null);
    } else {
      onChangeIndex(null);
      navigate('/checkout');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#160509]/78 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={() => onChangeIndex(null)}
      role="dialog"
      aria-modal="true"
      aria-label={item.product.name}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FAF6EE] rounded-3xl border border-[#C5A15B]/55 shadow-[0_36px_95px_rgba(0,0,0,0.65)] grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top-Right Close Button */}
        <button
          type="button"
          onClick={() => onChangeIndex(null)}
          aria-label="Close costume popup"
          className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-white/90 hover:bg-[#541B27] text-[#252321] hover:text-white border border-[#C5A15B]/45 flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Portrait Column */}
        <div className="md:col-span-5 relative bg-[#1E070D] min-h-[340px] md:min-h-[540px] overflow-hidden md:rounded-l-3xl">
          <img
            src={showBackImage ? item.backImage : item.displayImage}
            alt={item.product.name}
            className="w-full h-full object-cover object-top transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#18050A]/75 via-transparent to-[#18050A]/25 pointer-events-none" />

          {/* Top-Left Tradition Tag */}
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18050A]/80 backdrop-blur-md border border-[#C5A15B]/50 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E6CA8A]">
            <Sparkles className="w-3 h-3" />
            {item.danceForm}
          </span>

          {/* Bottom Controls on Image: Front/Back Toggle + Prev/Next */}
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowBackImage((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-[#252321] text-[10.5px] font-semibold uppercase tracking-[0.14em] shadow-sm transition-colors cursor-pointer"
            >
              <RotateCw className="w-3 h-3 text-[#541B27]" />
              <span>{showBackImage ? 'Front View' : 'Alternate View'}</span>
            </button>

            {items.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous costume"
                  className="w-8 h-8 rounded-full bg-[#18050A]/80 hover:bg-[#541B27] text-white border border-[#C5A15B]/45 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next costume"
                  className="w-8 h-8 rounded-full bg-[#18050A]/80 hover:bg-[#541B27] text-white border border-[#C5A15B]/45 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Details Studio Column */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-white md:rounded-r-3xl">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#C5A15B]">
              {item.collectionName} &bull; {item.isAvailable ? 'Ready to Dispatch' : 'By Request'}
            </p>
            <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#252321] leading-snug pr-8">
              {item.product.name}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-[#6A635B] font-light">
              Fabric: <span className="text-[#252321] font-medium">{item.fabric}</span>
            </p>

            {/* Rent vs Buy Segmented Switch */}
            <div className="mt-5 grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F7F2E9] border border-[#E5DAC8]">
              <button
                type="button"
                onClick={() => setMode('rental')}
                className={`py-2.5 px-3 rounded-xl text-left transition-all cursor-pointer ${
                  mode === 'rental'
                    ? 'bg-[#541B27] text-[#FAF6EE] shadow-md'
                    : 'text-[#541B27] hover:bg-white/70'
                }`}
              >
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.18em] opacity-80">
                  Rent for Stage
                </span>
                <span className="block font-serif text-lg font-semibold mt-0.5">
                  {formatRupees(rentalPrice)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMode('purchase')}
                className={`py-2.5 px-3 rounded-xl text-left transition-all cursor-pointer ${
                  mode === 'purchase'
                    ? 'bg-[#541B27] text-[#FAF6EE] shadow-md'
                    : 'text-[#252321] hover:bg-white/70'
                }`}
              >
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.18em] opacity-80">
                  Buy to Own
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-serif text-lg font-semibold">
                    {formatRupees(item.purchasePrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-[11px] line-through opacity-60">
                      {formatRupees(item.product.originalPrice!)}
                    </span>
                  )}
                </div>
              </button>
            </div>

            {/* Rental Duration Selector (only when Rent mode active) */}
            {mode === 'rental' && (
              <div className="mt-4">
                <label className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#6A635B] mb-2">
                  <Calendar className="w-3.5 h-3.5 text-[#C5A15B]" />
                  Rental Duration
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {RENTAL_DURATIONS.map((dur, idx) => (
                    <button
                      key={dur.label}
                      type="button"
                      onClick={() => setDurationIdx(idx)}
                      className={`py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        durationIdx === idx
                          ? 'bg-[#FAF6EE] border-[#541B27] text-[#541B27]'
                          : 'bg-white border-[#E5DAC8] text-[#6A635B] hover:border-[#C5A15B]'
                      }`}
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="mt-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#6A635B] mb-2">
                Select Size
              </p>
              <div className="flex flex-wrap gap-2">
                {item.availableSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#252321] border-[#252321] text-white'
                        : 'bg-[#FAF6EE] border-[#E5DAC8] text-[#252321] hover:border-[#541B27]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Action Row */}
          <div className="mt-6 pt-5 border-t border-[#EFE7DA] space-y-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-[#FAF6EE] text-xs font-semibold uppercase tracking-[0.18em] border border-[#C5A15B]/40 shadow-md transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#E6CA8A]" />
                <span>{mode === 'rental' ? 'Rent Now' : 'Buy Now'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(item.product)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#541B27] border-[#541B27] text-white'
                    : 'bg-[#FAF6EE] border-[#C5A15B]/50 text-[#541B27] hover:bg-[#F7F2E9]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#6A635B]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#C5A15B]" />
                Express AU delivery &amp; sanitised care
              </span>
              <Link
                to={`/products/${item.product.id}`}
                onClick={() => onChangeIndex(null)}
                className="inline-flex items-center gap-1 font-semibold text-[#541B27] hover:underline"
              >
                <span>Full Page</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostumeDetailPopup;
