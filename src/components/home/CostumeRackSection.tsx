import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  X,
  Check,
  ShoppingBag,
  RotateCw,
  Calendar,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupees } from '../../utils/currency';
import { enrichCostumes, type DanceTradition } from './danceShowcaseData';

const CATEGORY_CHIPS: Array<'All Costumes' | DanceTradition> = [
  'All Costumes',
  'Bharatanatyam',
  'Kuchipudi',
  'Mohiniyattam',
  'Kathak',
  'Cinematic',
  'Jewellery',
  'Accessories',
];

const SIZES = ['All Sizes', 'XS', 'S', 'M', 'L', 'XL', 'Free Size'];
const RENTAL_DURATIONS = [
  { label: '3 Days', multiplier: 1 },
  { label: '5 Days', multiplier: 1.35 },
  { label: '7 Days', multiplier: 1.65 },
];

const WoodenHangerSVG: React.FC = () => (
  <svg
    viewBox="0 0 132 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-32 h-11 mx-auto -mb-1.5 relative z-10 drop-shadow-[0_4px_6px_rgba(84,27,39,0.18)]"
    aria-hidden="true"
  >
    {/* Antique Brass Hook resting cleanly over the gilded boutique rod */}
    <path
      d="M66 17V10C66 5.8 69.3 2.8 73.2 2.8C76.8 2.8 79.4 5.4 79.4 8.6C79.4 11.1 77.6 12.8 75.3 13.2"
      stroke="url(#brassHook)"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    {/* Brass Neck Collar */}
    <rect x="61.5" y="14.5" width="9" height="4" rx="2" fill="url(#brassHook)" />
    {/* Sculpted Rosewood Wooden Shoulders */}
    <path
      d="M66 17L12 39C9.4 40.1 10.2 44 13.2 44H118.8C121.8 44 122.6 40.1 120 39L66 17Z"
      fill="url(#rosewoodGrad)"
      stroke="#3F1E14"
      strokeWidth="1.2"
    />
    {/* Subtle Gold Filigree Accent Line & Center Motif on Hanger */}
    <path d="M25 39.5H107" stroke="#E6CA8A" strokeOpacity="0.45" strokeWidth="0.9" strokeLinecap="round" />
    <path d="M66 25L69.5 30L66 35L62.5 30L66 25Z" fill="#E6CA8A" fillOpacity="0.85" />
    <defs>
      <linearGradient id="brassHook" x1="60" y1="2" x2="80" y2="18" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F1DCAA" />
        <stop offset="50%" stopColor="#C5A15B" />
        <stop offset="100%" stopColor="#7A5A24" />
      </linearGradient>
      <linearGradient id="rosewoodGrad" x1="12" y1="24" x2="120" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#5A2A20" />
        <stop offset="50%" stopColor="#7D3E2E" />
        <stop offset="100%" stopColor="#471F18" />
      </linearGradient>
    </defs>
  </svg>
);

const BrassFinialSVG: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    viewBox="0 0 42 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-10 h-8 shrink-0 drop-shadow-[0_3px_6px_rgba(84,27,39,0.28)] ${
      side === 'right' ? 'scale-x-[-1]' : ''
    }`}
    aria-hidden="true"
  >
    {/* Temple Lotus Finial Tip */}
    <path
      d="M2 16C7 12.5 11 9.5 14 7.5C15.5 11.2 15.5 20.8 14 24.5C11 22.5 7 19.5 2 16Z"
      fill="url(#finialGold)"
      stroke="#6E4E1B"
      strokeWidth="0.9"
    />
    {/* Maroon Enamel Bead */}
    <ellipse cx="19" cy="16" rx="4.2" ry="6.8" fill="#541B27" stroke="#E6CA8A" strokeWidth="1" />
    {/* Stepped Brass Collar */}
    <rect x="24" y="6" width="5" height="20" rx="2.5" fill="url(#finialGold)" stroke="#6E4E1B" strokeWidth="0.8" />
    <rect x="30" y="9" width="11" height="14" rx="2" fill="url(#finialGold)" stroke="#6E4E1B" strokeWidth="0.8" />
    <defs>
      <linearGradient id="finialGold" x1="2" y1="6" x2="40" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F4E2B6" />
        <stop offset="48%" stopColor="#C5A15B" />
        <stop offset="100%" stopColor="#7A5A24" />
      </linearGradient>
    </defs>
  </svg>
);

export const CostumeRackSection: React.FC = () => {
  const { products, addToCart, toggleWishlist, isInWishlist, showToast } = useStore();

  // Rack Filters (Section 05)
  const [activeCategory, setActiveCategory] = useState<'All Costumes' | DanceTradition>('All Costumes');
  const [modeFilter, setModeFilter] = useState<'all' | 'rental' | 'purchase'>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('All Sizes');
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);

  // Detail View Modal State (Section 06)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showBackImage, setShowBackImage] = useState(false);
  const [selectedSize, setSelectedSize] = useState('M');
  const [purchaseMode, setPurchaseMode] = useState<'rental' | 'purchase'>('rental');
  const [durationIdx, setDurationIdx] = useState(0);

  const enriched = useMemo(() => enrichCostumes(products, 5), [products]);

  const filteredItems = useMemo(() => {
    return enriched.filter((item) => {
      if (activeCategory !== 'All Costumes' && item.danceForm !== activeCategory) return false;
      if (modeFilter === 'rental' && !item.supportsRental) return false;
      if (modeFilter === 'purchase' && !item.supportsPurchase) return false;
      if (sizeFilter !== 'All Sizes' && !item.availableSizes.includes(sizeFilter)) return false;
      if (onlyAvailable && !item.isAvailable) return false;
      return true;
    });
  }, [enriched, activeCategory, modeFilter, sizeFilter, onlyAvailable]);

  const selectedItem = selectedIndex !== null ? filteredItems[selectedIndex] || null : null;

  // Reset detail toggles when changing selected item
  useEffect(() => {
    if (!selectedItem) return;
    setShowBackImage(false);
    setSelectedSize(selectedItem.availableSizes[0] || 'M');
    setDurationIdx(0);
  }, [selectedIndex, selectedItem?.product.id]);

  // Keyboard navigation & Escape close for Section 06 Detail View
  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((idx) => (idx === null ? null : (idx + 1) % filteredItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((idx) =>
          idx === null ? null : (idx - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [selectedIndex, filteredItems.length]);

  const activeRentalPrice = selectedItem
    ? Math.round((selectedItem.estimatedRentalPrice * RENTAL_DURATIONS[durationIdx].multiplier) / 50) * 50
    : 0;

  return (
    <section
      id="costume-rack-section"
      className="py-20 sm:py-28 bg-[#FFFFFF] border-b border-[#EAE1D2] relative"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-3 mb-3">
              <span className="h-[1px] w-8 bg-[#C5A15B]" />
              <span className="text-[10.5px] font-semibold tracking-[0.26em] uppercase text-[#C5A15B]">
                Rent &amp; Buy Catalog
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#252321] tracking-[-0.015em]">
              Explore Classical <span className="italic text-[#541B27]">Dance Costumes</span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#6A635B] max-w-md font-light">
            Filter by dance form, rental or purchase, and size — click any costume to book.
          </p>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3">
          {CATEGORY_CHIPS.map((chip) => {
            const active = activeCategory === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setActiveCategory(chip);
                  setSelectedIndex(null);
                }}
                className={`px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#541B27] text-[#FAF6EE] border border-[#C5A15B]/60'
                    : 'bg-[#F7F2E9] text-[#252321] border border-[#E5DAC8] hover:border-[#C5A15B]'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Secondary Filters: Rental / Purchase / Size / Availability */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 mb-10 border-y border-[#EFE7DA] text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'rental', 'purchase'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`px-3.5 py-1.5 rounded-md text-[11px] font-medium tracking-wider uppercase transition-colors cursor-pointer ${
                  modeFilter === m
                    ? 'bg-[#252321] text-[#FAF6EE]'
                    : 'bg-white border border-[#E2D6C3] text-[#6A635B] hover:border-[#252321]'
                }`}
              >
                {m === 'all' ? 'Rent & Buy' : m === 'rental' ? 'Rental' : 'Purchase'}
              </button>
            ))}

            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              aria-label="Filter by size"
              className="px-3 py-1.5 rounded-md bg-white border border-[#E2D6C3] text-[11px] font-medium text-[#252321] focus:outline-none focus:border-[#541B27]"
            >
              {SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F7F2E9] border border-[#E5DAC8] text-[11px] font-medium text-[#252321] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[#541B27]"
              />
              <span>In Stock Only</span>
            </label>
          </div>

          <span className="text-[11px] tracking-[0.14em] uppercase text-[#6A635B]">
            Showing <strong className="text-[#541B27]">{filteredItems.length}</strong>{' '}
            {filteredItems.length === 1 ? 'costume' : 'costumes'}
          </span>
        </div>

        {/* REALISTIC HORIZONTAL BOUTIQUE CLOTHES RAIL */}
        <div
          className={`relative pt-4 pb-8 transition-all duration-300 ${
            selectedItem ? 'blur-sm opacity-40 pointer-events-none' : ''
          }`}
        >
          {/* Ornate Antique-Brass Temple Boutique Rail Bar + Sculpted Finials */}
          <div className="relative mb-[-16px] flex items-center">
            <BrassFinialSVG side="left" />

            <div className="relative flex-1 -mx-1">
              {/* Main Burnished Antique-Gold Brass Rod */}
              <div className="h-3.5 w-full rounded-full bg-gradient-to-b from-[#F4E2B6] via-[#C5A15B] to-[#6E4E1B] shadow-[0_8px_18px_rgba(84,27,39,0.22)] border border-[#E6CA8A]/60 relative overflow-hidden">
                <div className="absolute inset-x-0 top-[2px] h-[2px] bg-white/55 blur-[0.5px]" />
              </div>

              {/* Subtle Decorative Brass Collar Rings along the rod */}
              <div className="pointer-events-none absolute inset-y-0 inset-x-10 flex items-center justify-between">
                {[0, 1, 2, 3, 4].map((ring) => (
                  <span
                    key={ring}
                    className="w-2.5 h-5 rounded-full bg-gradient-to-b from-[#F4E2B6] via-[#C5A15B] to-[#541B27] border border-[#E6CA8A]/70 shadow-sm"
                  />
                ))}
              </div>
            </div>

            <BrassFinialSVG side="right" />
          </div>

          {/* Hanging Costumes Scroll Row */}
          {filteredItems.length === 0 ? (
            <div className="py-20 text-center bg-[#F7F2E9] rounded-xl mt-8 border border-[#E5DAC8]">
              <p className="font-serif text-lg text-[#252321]">No costumes match the selected filters.</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All Costumes');
                  setModeFilter('all');
                  setSizeFilter('All Sizes');
                  setOnlyAvailable(false);
                }}
                className="mt-3 text-xs tracking-[0.16em] uppercase text-[#541B27] underline font-semibold cursor-pointer"
              >
                Reset Rack Filters
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-5 sm:gap-7 overflow-x-auto no-scrollbar px-4 pt-1 pb-6">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.product.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="group relative flex-shrink-0 w-[185px] sm:w-[210px] text-left focus:outline-none transition-all duration-500 ease-out hover:-translate-y-2 hover:scale-[1.04] hover:z-20 cursor-pointer"
                >
                  {/* Wooden Hanger Suspended on the Chrome Rod */}
                  <WoodenHangerSVG />

                  {/* Suspended Costume Frame */}
                  <div className="relative aspect-[3/4.2] rounded-b-lg rounded-t-sm overflow-hidden bg-[#F7F2E9] border border-[#E5DAC8] shadow-[0_12px_24px_-12px_rgba(37,35,33,0.25)] transition-all duration-500 group-hover:border-[#C5A15B] group-hover:shadow-[0_26px_48px_-16px_rgba(84,27,39,0.35)]">
                    <img
                      src={item.displayImage}
                      alt={item.product.name}
                      onError={(e) => {
                        e.currentTarget.src = '/vastrakosa-dance-hero.jpg';
                      }}
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-106"
                    />

                    {/* Subtle Reveal Overlay on Hover */}
                    <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#1B060B]/95 via-[#1B060B]/70 to-transparent translate-y-2 opacity-90 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="block text-[9px] tracking-[0.2em] uppercase text-[#E2C78E] font-semibold">
                        {item.danceForm}
                      </span>
                      <h3 className="font-serif text-xs sm:text-sm text-[#FAF6EE] line-clamp-1 mt-0.5">
                        {item.product.name}
                      </h3>
                      <div className="mt-1.5 flex items-center justify-between text-[11px]">
                        <span className="text-[#E2C78E] font-medium">
                          Rent {formatRupees(item.estimatedRentalPrice)}
                        </span>
                        <span className="text-white font-semibold">
                          Buy {formatRupees(item.purchasePrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 06: INTERACTIVE COSTUME DETAIL VIEW OVERLAY */}
      {selectedItem && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#18060A]/70 backdrop-blur-md animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.product.name}
          onClick={() => setSelectedIndex(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl bg-[#FAF6EE] border border-[#C5A15B]/50 rounded-xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col lg:flex-row"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-white/90 hover:bg-[#541B27] text-[#252321] hover:text-[#FAF6EE] border border-[#DFD3BF] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close detail view"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left: Enlarged Costume Image + Front/Back Toggle + Prev/Next */}
            <div className="lg:w-1/2 relative bg-[#1D090E] min-h-[320px] lg:min-h-[560px] flex items-center justify-center overflow-hidden">
              <img
                src={showBackImage ? selectedItem.backImage : selectedItem.displayImage}
                alt={selectedItem.product.name}
                className="w-full h-full object-cover object-top"
              />

              {/* Front / Back Image Toggle */}
              <button
                type="button"
                onClick={() => setShowBackImage((b) => !b)}
                className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#18060A]/80 hover:bg-[#541B27] text-[#FAF6EE] border border-[#C5A15B]/45 text-[11px] font-medium tracking-wider uppercase backdrop-blur-sm cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#E2C78E]" />
                <span>{showBackImage ? 'Front View' : 'Alternate View'}</span>
              </button>

              {/* Prev / Next Navigation */}
              {filteredItems.length > 1 && (
                <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex - 1 + filteredItems.length) % filteredItems.length)
                    }
                    className="w-9 h-9 rounded-full bg-white/90 hover:bg-[#541B27] text-[#252321] hover:text-white flex items-center justify-center shadow-md cursor-pointer"
                    aria-label="Previous costume"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((selectedIndex + 1) % filteredItems.length)}
                    className="w-9 h-9 rounded-full bg-white/90 hover:bg-[#541B27] text-[#252321] hover:text-white flex items-center justify-center shadow-md cursor-pointer"
                    aria-label="Next costume"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Right: Real Product Details, Size, Rental/Buy, Duration, Cart */}
            <div className="lg:w-1/2 p-6 sm:p-8 overflow-y-auto space-y-5">
              <div>
                <div className="flex items-center gap-2.5 text-[10.5px] tracking-[0.2em] uppercase text-[#C5A15B] font-semibold">
                  <span>{selectedItem.danceForm}</span>
                  <span>&bull;</span>
                  <span className={selectedItem.isAvailable ? 'text-[#541B27]' : 'text-red-700'}>
                    {selectedItem.isAvailable
                      ? `Available (${selectedItem.product.stock} in stock)`
                      : 'Currently Out of Stock'}
                  </span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#252321] mt-1.5">
                  {selectedItem.product.name}
                </h3>
                <p className="text-xs text-[#6A635B] mt-1">{selectedItem.fabric}</p>
              </div>

              <p className="text-xs sm:text-sm text-[#4B453F] leading-relaxed font-light">
                {selectedItem.product.description}
              </p>

              {/* Rental vs Purchase Toggle */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPurchaseMode('rental')}
                  className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    purchaseMode === 'rental'
                      ? 'bg-[#541B27] text-[#FAF6EE] border-[#541B27]'
                      : 'bg-white text-[#252321] border-[#DFD3BF] hover:border-[#C5A15B]'
                  }`}
                >
                  <span className={`block text-[10px] tracking-[0.18em] uppercase font-semibold ${purchaseMode === 'rental' ? 'text-[#E2C78E]' : 'text-[#8E7340]'}`}>
                    Rent Costume
                  </span>
                  <span className="font-serif text-lg font-semibold mt-0.5 block">
                    {formatRupees(activeRentalPrice)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPurchaseMode('purchase')}
                  className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    purchaseMode === 'purchase'
                      ? 'bg-[#541B27] text-[#FAF6EE] border-[#541B27]'
                      : 'bg-white text-[#252321] border-[#DFD3BF] hover:border-[#C5A15B]'
                  }`}
                >
                  <span className={`block text-[10px] tracking-[0.18em] uppercase font-semibold ${purchaseMode === 'purchase' ? 'text-[#E2C78E]' : 'text-[#8E7340]'}`}>
                    Buy to Own
                  </span>
                  <span className="font-serif text-lg font-semibold mt-0.5 block">
                    {formatRupees(selectedItem.purchasePrice)}
                  </span>
                </button>
              </div>

              {/* Rental Duration Selector (when Rental is active) */}
              {purchaseMode === 'rental' && (
                <div>
                  <label className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#6A635B] mb-2">
                    <Calendar className="w-3.5 h-3.5 text-[#C5A15B]" />
                    Rental Duration
                  </label>
                  <div className="flex items-center gap-2">
                    {RENTAL_DURATIONS.map((dur, idx) => (
                      <button
                        key={dur.label}
                        type="button"
                        onClick={() => setDurationIdx(idx)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          durationIdx === idx
                            ? 'bg-[#252321] text-[#FAF6EE]'
                            : 'bg-white border border-[#DFD3BF] text-[#252321] hover:border-[#541B27]'
                        }`}
                      >
                        {dur.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#6A635B] mb-2">
                  Select Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedItem.availableSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[44px] px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-[#541B27] text-[#FAF6EE] border border-[#C5A15B]'
                          : 'bg-white border border-[#DFD3BF] text-[#252321] hover:border-[#541B27]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wishlist & Add to Cart Actions */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleWishlist(selectedItem.product)}
                  className="w-12 h-12 rounded-full bg-white border border-[#D8CBB7] hover:border-[#541B27] flex items-center justify-center flex-shrink-0 cursor-pointer"
                  aria-label="Save to wishlist"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isInWishlist(selectedItem.product.id)
                        ? 'fill-[#541B27] text-[#541B27]'
                        : 'text-[#252321]'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  disabled={!selectedItem.isAvailable}
                  onClick={() => {
                    addToCart(selectedItem.product, 1);
                    showToast(
                      `Added "${selectedItem.product.name}" (${purchaseMode === 'rental' ? `Rental • ${RENTAL_DURATIONS[durationIdx].label}` : 'Purchase'}, Size ${selectedSize}) to your bag`,
                      'success'
                    );
                    setSelectedIndex(null);
                  }}
                  className="flex-1 py-3.5 px-6 rounded-full bg-[#541B27] hover:bg-[#6A2231] disabled:opacity-50 text-[#FAF6EE] border border-[#C5A15B]/45 text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {selectedItem.isAvailable ? (
                    <>
                      <ShoppingBag className="w-4 h-4 text-[#E2C78E]" />
                      <span>
                        {purchaseMode === 'rental' ? 'Reserve Rental' : 'Add to Bag'} &bull;{' '}
                        {formatRupees(
                          purchaseMode === 'rental' ? activeRentalPrice : selectedItem.purchasePrice
                        )}
                      </span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Unavailable</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default CostumeRackSection;

