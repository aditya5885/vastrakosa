import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Check,
  Share2,
  MapPin,
  ChevronRight,
  Calendar,
  Plus,
  Minus,
  MessageSquare,
  Maximize2,
  X,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatRupees } from '../utils/currency';
import { axiosClient } from '../api/client';

interface ProductReviewItem {
  id: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

interface BookedWindow {
  startDate: string;
  endDate: string;
  size: string;
  status: string;
}

interface ConfirmedRental {
  bookingCode: string;
  productTitle: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  size: string;
  rentalFee: number;
  securityDeposit: number;
  shippingFee: number;
  totalPaid: number;
  status: string;
  bondStatus: string;
}

const AU_STATES = ['VIC', 'NSW', 'QLD', 'WA', 'SA', 'ACT', 'TAS', 'NT'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().split('T')[0];
}

function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setIsCartOpen,
    user,
    showToast,
  } = useStore();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);

  const listingType: 'RENT' | 'BUY' | 'BOTH' = useMemo(() => {
    if (!product) return 'BUY';
    if (product.listingType === 'RENT' || product.listingType === 'BUY' || product.listingType === 'BOTH') {
      return product.listingType;
    }
    const isRent =
      product.name.toLowerCase().includes('(rent)') ||
      (product.condition || '').toLowerCase().includes('rent');
    return isRent ? 'RENT' : 'BUY';
  }, [product]);

  const [activeMode, setActiveMode] = useState<'RENT' | 'BUY'>(listingType === 'BUY' ? 'BUY' : 'RENT');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [auPostcode, setAuPostcode] = useState<string>('3000');
  const [postcodeVerified, setPostcodeVerified] = useState<boolean>(true);
  const [isZoomOpen, setIsZoomOpen] = useState<boolean>(false);

  // Rental booking state
  const [startDate, setStartDate] = useState<string>(getTomorrowIso());
  const [durationDays, setDurationDays] = useState<3 | 5 | 7>(3);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [bookedWindows, setBookedWindows] = useState<BookedWindow[]>([]);
  const [isRentalModalOpen, setIsRentalModalOpen] = useState<boolean>(false);
  const [isSubmittingRental, setIsSubmittingRental] = useState<boolean>(false);
  const [confirmedRental, setConfirmedRental] = useState<ConfirmedRental | null>(null);

  // Renter details form
  const [renterName, setRenterName] = useState<string>(user?.name || '');
  const [renterEmail, setRenterEmail] = useState<string>(user?.email || '');
  const [renterPhone, setRenterPhone] = useState<string>('');
  const [street, setStreet] = useState<string>('');
  const [suburb, setSuburb] = useState<string>('Melbourne');
  const [auState, setAuState] = useState<string>('VIC');
  const [postcode, setPostcode] = useState<string>('3000');
  const [rentalNotes, setRentalNotes] = useState<string>('');

  // Reviews state
  const [reviews, setReviews] = useState<ProductReviewItem[]>([]);
  const [reviewsCount, setReviewsCount] = useState<number>(0);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [isReviewFormOpen, setIsReviewFormOpen] = useState<boolean>(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewerName, setReviewerName] = useState<string>('');
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);

  useEffect(() => {
    setActiveMode(listingType === 'BUY' ? 'BUY' : 'RENT');
  }, [listingType]);

  const fetchReviews = async (productId: string) => {
    try {
      const res = await axiosClient.get(`/api/v1/products/${productId}/reviews/`);
      if (res.data) {
        setReviews(res.data.results || []);
        setReviewsCount(res.data.totalCount ?? 0);
        setAverageRating(res.data.averageRating ?? 0);
      }
    } catch {
      // Ignore
    }
  };

  const fetchAvailability = async (productId: string) => {
    try {
      const res = await axiosClient.get(`/api/v1/rentals/availability/${productId}`);
      if (res.data?.bookedWindows) {
        setBookedWindows(res.data.bookedWindows);
      }
    } catch {
      setBookedWindows([]);
    }
  };

  useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setQuantity(1);
      setConfirmedRental(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      fetchReviews(product.id);
      if (listingType !== 'BUY') {
        fetchAvailability(product.id);
      }
    }
  }, [product?.id, listingType]);

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-[#FAF6EE] flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4">
          <h2 className="font-serif text-3xl font-medium text-[#252321]">Costume Not Found</h2>
          <p className="text-sm text-[#6A635B]">
            This listing may have been archived or updated.
          </p>
          <button
            onClick={() => navigate('/shop')}
            className="px-6 py-3 bg-[#541B27] hover:bg-[#6A2231] text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-full cursor-pointer"
          >
            Browse Vastrakosa Catalog
          </button>
        </div>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const galleryImages = Array.from(
    new Set([product.image, ...(product.additionalImages || [])].filter(Boolean))
  );
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  // Rental pricing calculation
  const base3Day = product.rentalPrice3Day || product.price;
  const rentalFee =
    durationDays === 3
      ? base3Day
      : durationDays === 5
      ? product.rentalPrice5Day || Math.round((base3Day * 1.35) / 50) * 50
      : product.rentalPrice7Day || Math.round((base3Day * 1.65) / 50) * 50;
  const securityDeposit = product.securityDeposit ?? Math.round((base3Day * 0.5) / 50) * 50;
  const expressShipping = 20;
  const totalRentalDue = rentalFee + securityDeposit + expressShipping;

  const isJewelleryOrAccessory = product.category.toLowerCase().includes('jewel');
  const sizeOptions = isJewelleryOrAccessory ? ['Free Size'] : SIZES;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Listing link copied to clipboard!', 'success');
    }
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/checkout');
  };

  const handleRentalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renterName.trim() || !renterEmail.trim() || !renterPhone.trim() || !street.trim()) {
      showToast('Please fill in all required delivery and contact details.', 'warning');
      return;
    }

    setIsSubmittingRental(true);
    try {
      const res = await axiosClient.post('/api/v1/rentals/', {
        productId: product.id,
        startDate,
        durationDays,
        size: isJewelleryOrAccessory ? 'Free Size' : selectedSize,
        renterName: renterName.trim(),
        renterEmail: renterEmail.trim(),
        renterPhone: renterPhone.trim(),
        deliveryAddress: {
          street: street.trim(),
          suburb: suburb.trim(),
          state: auState,
          postcode: postcode.trim(),
        },
        notes: rentalNotes.trim() || undefined,
      });

      if (res.data?.rental) {
        setConfirmedRental(res.data.rental);
        showToast(`Rental ${res.data.rental.bookingCode} confirmed!`, 'success');
        fetchAvailability(product.id);
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || 'Unable to complete rental booking.';
      showToast(msg, 'warning');
    } finally {
      setIsSubmittingRental(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setIsSubmittingReview(true);
    try {
      await axiosClient.post(`/api/v1/products/${product.id}/reviews/`, {
        rating: reviewRating,
        userName: reviewerName.trim() || user?.name || 'Dancer',
        title: reviewTitle.trim() || 'Stage Review',
        comment: reviewComment.trim(),
      });
      showToast('Thank you! Your review has been submitted.', 'success');
      setReviewTitle('');
      setReviewComment('');
      setIsReviewFormOpen(false);
      fetchReviews(product.id);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Could not submit review.', 'warning');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const displayRating = averageRating > 0 ? averageRating : product.rating;
  const displayReviewCount = reviewsCount > 0 ? reviewsCount : product.reviewsCount;

  return (
    <div className="bg-[#FAF6EE] min-h-screen text-[#252321] pb-20">
      {/* Breadcrumb */}
      <div className="max-w-[1340px] mx-auto px-5 sm:px-8 pt-6 pb-4">
        <nav className="flex items-center gap-2 text-xs text-[#6A635B]">
          <Link to="/" className="hover:text-[#541B27]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            to={listingType === 'RENT' ? '/shop?mode=rent' : '/shop'}
            className="hover:text-[#541B27]"
          >
            {listingType === 'RENT' ? 'Rent Costumes' : 'Buy Costumes'}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#252321] font-medium truncate">{product.name}</span>
        </nav>
      </div>

      {/* Main Product Stage */}
      <div className="max-w-[1340px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* LEFT: Portrait Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/4.6] rounded-2xl overflow-hidden bg-[#1E070D] border border-[#C5A15B]/35 shadow-sm group">
            <img
              src={selectedImage || product.image}
              alt={product.name}
              className="w-full h-full object-cover object-top"
            />
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#18050A]/80 backdrop-blur-md border border-[#E6CA8A]/50 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E6CA8A]">
              <Sparkles className="w-3 h-3" />
              {listingType === 'RENT'
                ? 'Available for Stage Rental'
                : listingType === 'BOTH'
                ? 'Rent or Buy'
                : 'Authentic Piece to Own'}
            </span>
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              aria-label="Zoom image"
              className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#252321] flex items-center justify-center shadow-md cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {galleryImages.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                    selectedImage === img
                      ? 'border-[#541B27] shadow-sm'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}

          {/* Vastrakosa Care Assurance */}
          <div className="p-4 rounded-2xl bg-white border border-[#E8DEC8] flex items-center gap-3 text-xs text-[#6A635B]">
            <ShieldCheck className="w-5 h-5 text-[#C5A15B] shrink-0" />
            <span>
              {activeMode === 'RENT'
                ? 'Sanitised, steam-pressed & inspected before dispatch. Your security bond is 100% refunded upon safe return.'
                : 'Verified classical dance craftsmanship & tracked Australia-wide parcel delivery.'}
            </span>
          </div>
        </div>

        {/* RIGHT: Rental Booking Studio OR Purchase Panel */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E5DAC8] p-6 sm:p-9 shadow-sm space-y-6">
          {/* Header Row */}
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A15B]">
                {product.category}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Toggle wishlist"
                  className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'bg-[#541B27] border-[#541B27] text-white'
                      : 'border-[#E5DAC8] text-[#541B27] hover:bg-[#FAF6EE]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share listing"
                  className="w-9 h-9 rounded-full border border-[#E5DAC8] text-[#541B27] hover:bg-[#FAF6EE] flex items-center justify-center cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#252321] leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6EE] border border-[#E5DAC8] font-semibold text-[#541B27]">
                <Star className="w-3.5 h-3.5 fill-[#C5A15B] text-[#C5A15B]" />
                {displayRating.toFixed(1)}
              </span>
              <span className="text-[#6A635B]">{displayReviewCount} reviews</span>
              <span className="text-[#C5A15B]">&bull;</span>
              <span className="text-[#541B27] font-medium">
                {product.stock > 0 ? `${product.stock} available` : 'Currently booked'}
              </span>
            </div>
          </div>

          {/* Toggle ONLY when product supports BOTH Rent & Buy */}
          {listingType === 'BOTH' && (
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#FAF6EE] border border-[#E5DAC8]">
              <button
                type="button"
                onClick={() => setActiveMode('RENT')}
                className={`py-2.5 rounded-xl text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  activeMode === 'RENT' ? 'bg-[#541B27] text-[#FAF6EE]' : 'text-[#541B27]'
                }`}
              >
                Rent for Stage
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('BUY')}
                className={`py-2.5 rounded-xl text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  activeMode === 'BUY' ? 'bg-[#541B27] text-[#FAF6EE]' : 'text-[#541B27]'
                }`}
              >
                Buy to Own
              </button>
            </div>
          )}

          {/* Description */}
          <p className="text-sm text-[#6A635B] font-light leading-relaxed">
            {product.description}
          </p>

          {/* ========================================================== */}
          {/* RENTAL FLOW (NO BUY NOW BUTTON!)                           */}
          {/* ========================================================== */}
          {activeMode === 'RENT' ? (
            <div className="space-y-5 pt-2 border-t border-[#EFE7DA]">
              {/* Duration Selector */}
              <div>
                <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#541B27] mb-2.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C5A15B]" />
                  <span>Select Rental Duration</span>
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {([3, 5, 7] as const).map((days) => {
                    const priceForDays =
                      days === 3
                        ? base3Day
                        : days === 5
                        ? product.rentalPrice5Day || Math.round((base3Day * 1.35) / 50) * 50
                        : product.rentalPrice7Day || Math.round((base3Day * 1.65) / 50) * 50;
                    const active = durationDays === days;
                    return (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setDurationDays(days)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#541B27] border-[#541B27] text-[#FAF6EE] shadow-sm'
                            : 'bg-[#FAF6EE] border-[#E5DAC8] text-[#252321] hover:border-[#C5A15B]'
                        }`}
                      >
                        <span className="block text-[10px] uppercase tracking-[0.16em] opacity-80">
                          {days} Days
                        </span>
                        <span className="block font-serif text-lg font-semibold mt-0.5">
                          {formatRupees(priceForDays)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Start Date + Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#541B27] mb-1.5">
                    Start / Delivery Date
                  </label>
                  <input
                    type="date"
                    min={getTomorrowIso()}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm text-[#252321] focus:outline-none focus:border-[#541B27]"
                  />
                  <p className="mt-1 text-[11px] text-[#6A635B]">
                    Return by: <strong className="text-[#252321]">{addDaysIso(startDate, durationDays)}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#541B27] mb-1.5">
                    Select Size
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          selectedSize === sz
                            ? 'bg-[#252321] border-[#252321] text-white'
                            : 'bg-[#FAF6EE] border-[#E5DAC8] text-[#252321] hover:border-[#541B27]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Booked Dates Notice if any */}
              {bookedWindows.length > 0 && (
                <div className="p-3.5 rounded-xl bg-[#FFF8EB] border border-[#F0D399] text-xs text-[#8A5A00]">
                  <strong className="block mb-1">Currently reserved windows:</strong>
                  {bookedWindows.slice(0, 3).map((w, i) => (
                    <span key={i} className="inline-block mr-3">
                      {new Date(w.startDate).toLocaleDateString('en-AU')} –{' '}
                      {new Date(w.endDate).toLocaleDateString('en-AU')}
                    </span>
                  ))}
                </div>
              )}

              {/* Transparent Rental & Refundable Bond Breakdown */}
              <div className="rounded-2xl bg-[#FAF6EE] border border-[#E5DAC8] p-5 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6A635B]">{durationDays}-Day Rental Fee</span>
                  <span className="font-semibold text-[#252321]">{formatRupees(rentalFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6A635B]">
                    Refundable Security Bond{' '}
                    <span className="text-[11px] text-[#541B27]">(refunded on safe return)</span>
                  </span>
                  <span className="font-semibold text-[#252321]">{formatRupees(securityDeposit)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6A635B]">Express AU Post + Prepaid Return Satchel</span>
                  <span className="font-semibold text-[#252321]">{formatRupees(expressShipping)}</span>
                </div>
                <div className="pt-2.5 border-t border-[#E5DAC8] flex justify-between items-baseline">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#541B27]">
                    Total Payable Now
                  </span>
                  <span className="font-serif text-2xl font-semibold text-[#252321]">
                    {formatRupees(totalRentalDue)}
                  </span>
                </div>
              </div>

              {/* Primary Book Rental CTA (Zero Buy Now Button!) */}
              <button
                type="button"
                onClick={() => {
                  setConfirmedRental(null);
                  setIsRentalModalOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-[#FAF6EE] text-xs font-semibold uppercase tracking-[0.18em] border border-[#C5A15B]/50 shadow-md transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#E6CA8A]" />
                <span>Book Rental for {durationDays} Days</span>
              </button>
            </div>
          ) : (
            /* ========================================================== */
            /* PURCHASE FLOW (BUY ITEMS ONLY)                             */
            /* ========================================================== */
            <div className="space-y-5 pt-2 border-t border-[#EFE7DA]">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-4xl font-semibold text-[#252321]">
                  {formatRupees(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-sm text-[#9C9184] line-through">
                    {formatRupees(product.originalPrice)}
                  </span>
                )}
              </div>

              {/* Australian Postcode Check */}
              <div className="p-4 rounded-2xl bg-[#FAF6EE] border border-[#E5DAC8] space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#252321]">
                  <MapPin className="w-3.5 h-3.5 text-[#541B27]" />
                  <span>Check Australia Post Delivery</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={auPostcode}
                    onChange={(e) => {
                      setAuPostcode(e.target.value.replace(/\D/g, ''));
                      setPostcodeVerified(false);
                    }}
                    placeholder="e.g. 3000"
                    className="w-32 px-3 py-2 rounded-xl bg-white border border-[#E5DAC8] text-xs focus:outline-none focus:border-[#541B27]"
                  />
                  <button
                    type="button"
                    onClick={() => setPostcodeVerified(auPostcode.length === 4)}
                    className="px-4 py-2 rounded-xl bg-[#541B27] text-white text-xs font-semibold cursor-pointer"
                  >
                    Check
                  </button>
                </div>
                {postcodeVerified && (
                  <p className="text-xs text-[#541B27] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C5A15B]" />
                    Express dispatch to postcode {auPostcode} in 2–4 business days across Australia.
                  </p>
                )}
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6A635B]">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-full border border-[#E5DAC8] bg-[#FAF6EE]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-[#541B27] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                    className="w-9 h-9 flex items-center justify-center text-[#541B27] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Add to Bag + Buy Now */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product, quantity);
                    setIsCartOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-white hover:bg-[#FAF6EE] text-[#541B27] border border-[#541B27] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-[#FAF6EE] text-xs font-semibold uppercase tracking-[0.18em] border border-[#C5A15B]/45 transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-[#E6CA8A]" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          )}

          {/* Fabric & Highlights */}
          <div className="pt-5 border-t border-[#EFE7DA] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#FAF6EE]/70 border border-[#EFE7DA]">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C5A15B] font-semibold">
                Material &amp; Craft
              </p>
              <p className="mt-1 font-medium text-[#252321]">{product.material}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF6EE]/70 border border-[#EFE7DA]">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C5A15B] font-semibold">
                Listing Type
              </p>
              <p className="mt-1 font-medium text-[#252321]">
                {listingType === 'RENT' ? 'Stage Rental (3–7 Days)' : listingType === 'BOTH' ? 'Rent or Purchase' : 'Heirloom Purchase'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="max-w-[1340px] mx-auto px-5 sm:px-8 mt-16">
        <div className="bg-white rounded-3xl border border-[#E5DAC8] p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EFE7DA]">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#C5A15B]">
                Dancer Reviews
              </p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-[#252321]">
                Verified Feedback ({reviews.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsReviewFormOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FAF6EE] hover:bg-[#EFE7DA] text-[#541B27] border border-[#C5A15B]/45 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Write a Review</span>
            </button>
          </div>

          {isReviewFormOpen && (
            <form onSubmit={handleReviewSubmit} className="my-6 p-5 rounded-2xl bg-[#FAF6EE] border border-[#E5DAC8] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Your name"
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#E5DAC8] text-sm"
                />
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#E5DAC8] text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Review headline"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E5DAC8] text-sm"
              />
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share how the costume fit and performed on stage..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E5DAC8] text-sm"
              />
              <button
                type="submit"
                disabled={isSubmittingReview}
                className="px-6 py-2.5 rounded-full bg-[#541B27] text-white text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {reviews.length === 0 ? (
            <p className="py-8 text-sm text-[#6A635B] text-center">
              No written reviews yet — be the first dancer to share your experience.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-5 rounded-2xl bg-[#FAF6EE]/70 border border-[#EFE7DA] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#252321]">{rev.userName}</span>
                    <span className="text-xs font-semibold text-[#541B27]">{rev.rating} ★</span>
                  </div>
                  <p className="font-serif text-lg font-medium text-[#252321]">{rev.title}</p>
                  <p className="text-xs text-[#6A635B] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Costumes */}
      {relatedProducts.length > 0 && (
        <section className="max-w-[1340px] mx-auto px-5 sm:px-8 mt-16">
          <h2 className="font-serif text-3xl font-medium text-[#252321] mb-6">
            More in <span className="italic text-[#541B27]">{product.category}</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => (
              <Link key={rel.id} to={`/products/${rel.id}`} className="group block">
                <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#EFE7DA]">
                  <img
                    src={rel.image}
                    alt={rel.name}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-2.5 font-serif text-lg font-medium text-[#252321] group-hover:text-[#541B27] line-clamp-1">
                  {rel.name}
                </h3>
                <p className="text-xs font-semibold text-[#541B27] mt-0.5">
                  {formatRupees(rel.price)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Rental Booking Checkout Modal */}
      {isRentalModalOpen && (
        <div
          className="fixed inset-0 z-[100] bg-[#160509]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsRentalModalOpen(false)}
        >
          <div
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl border border-[#C5A15B]/50 p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsRentalModalOpen(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FAF6EE] text-[#541B27] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {confirmedRental ? (
              <div className="py-6 text-center space-y-4">
                <span className="w-14 h-14 rounded-full bg-[#541B27] text-[#E6CA8A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C5A15B]">
                  Rental Confirmed
                </p>
                <h3 className="font-serif text-3xl font-medium text-[#252321]">
                  Booking #{confirmedRental.bookingCode}
                </h3>
                <p className="text-sm text-[#6A635B] max-w-md mx-auto">
                  Your <strong>{confirmedRental.durationDays}-day rental</strong> for{' '}
                  <strong>{confirmedRental.productTitle}</strong> (Size {confirmedRental.size}) is locked in.
                  Your security bond of <strong>{formatRupees(confirmedRental.securityDeposit)}</strong> is held safely and refunded on return.
                </p>
                <div className="p-4 rounded-2xl bg-[#FAF6EE] border border-[#E5DAC8] text-xs space-y-1.5 text-left max-w-sm mx-auto">
                  <div className="flex justify-between">
                    <span className="text-[#6A635B]">Rental Fee:</span>
                    <span className="font-semibold">{formatRupees(confirmedRental.rentalFee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6A635B]">Refundable Bond:</span>
                    <span className="font-semibold">{formatRupees(confirmedRental.securityDeposit)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6A635B]">Express AU Post:</span>
                    <span className="font-semibold">{formatRupees(confirmedRental.shippingFee)}</span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-[#E5DAC8] font-bold text-[#541B27]">
                    <span>Total Held:</span>
                    <span>{formatRupees(confirmedRental.totalPaid)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRentalModalOpen(false)}
                  className="mt-4 px-8 py-3 rounded-full bg-[#541B27] text-white text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleRentalSubmit} className="space-y-4">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#C5A15B]">
                    Complete Rental Reservation
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-medium text-[#252321]">
                    {product.name}
                  </h3>
                  <p className="text-xs text-[#6A635B] mt-1">
                    {durationDays} Days &bull; Starts {startDate} &bull; Size{' '}
                    {isJewelleryOrAccessory ? 'Free Size' : selectedSize} &bull; Total{' '}
                    <strong className="text-[#541B27]">{formatRupees(totalRentalDue)}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={renterName}
                      onChange={(e) => setRenterName(e.target.value)}
                      placeholder="Dancer / Parent name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={renterEmail}
                      onChange={(e) => setRenterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Australian Mobile / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={renterPhone}
                    onChange={(e) => setRenterPhone(e.target.value)}
                    placeholder="+61 4XX XXX XXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Street Address *</label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Street address for express AU parcel"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Suburb *</label>
                    <input
                      type="text"
                      required
                      value={suburb}
                      onChange={(e) => setSuburb(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">State *</label>
                    <select
                      value={auState}
                      onChange={(e) => setAuState(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm"
                    >
                      {AU_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Postcode *</label>
                    <input
                      type="text"
                      required
                      maxLength={4}
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Notes (Recital date / Measurements)</label>
                  <textarea
                    rows={2}
                    value={rentalNotes}
                    onChange={(e) => setRentalNotes(e.target.value)}
                    placeholder="Optional height, blouse fit, or recital timing..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingRental}
                  className="w-full py-3.5 rounded-full bg-[#541B27] hover:bg-[#6A2231] disabled:opacity-60 text-[#FAF6EE] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                >
                  {isSubmittingRental
                    ? 'Confirming Reservation...'
                    : `Confirm Rental · ${formatRupees(totalRentalDue)}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setIsZoomOpen(false)}
        >
          <img
            src={selectedImage || product.image}
            alt={product.name}
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-xl"
          />
        </div>
      )}
    </div>
  );
};

export default ProductDetailsPage;
