import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  ChevronDown,
  Menu,
  X,
  Heart,
  ArrowUpRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const DANCE_COLLECTIONS = [
  { label: 'Bharatanatyam Costumes', query: 'Bharatanatyam' },
  { label: 'Kuchipudi Costumes', query: 'Kuchipudi' },
  { label: 'Mohiniyattam Costumes', query: 'Mohiniyattam' },
  { label: 'Kathak Ensembles', query: 'Kathak' },
  { label: 'Cinematic Dance Costumes', query: 'Cinematic' },
  { label: 'Temple Jewellery & Ornaments', query: 'Jewelry & Accessories' },
  { label: 'All Dance Collections', query: '' },
];

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount, setIsCartOpen, wishlist, setSelectedCategory } = useStore();

  const [showCollections, setShowCollections] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHome = location.pathname === '/';
  const isRentActive = location.pathname === '/shop' && location.search.includes('mode=rent');
  const isBuyActive = location.pathname === '/shop' && location.search.includes('mode=buy');
  const isCollectionsActive = location.pathname === '/shop' && !isRentActive && !isBuyActive;
  const isAboutActive = location.pathname === '/about';
  const isContactActive = location.pathname === '/contact';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowCollections(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  const openDropdown = () => {
    if (dropdownTimer.current) clearTimeout(dropdownTimer.current);
    setShowCollections(true);
  };

  const closeDropdown = () => {
    dropdownTimer.current = setTimeout(() => setShowCollections(false), 160);
  };

  const handleCollectionNav = (query: string) => {
    setShowCollections(false);
    setMobileMenuOpen(false);
    if (!query) {
      setSelectedCategory('All');
      navigate('/shop');
    } else {
      setSelectedCategory(query);
      navigate(`/shop?q=${encodeURIComponent(query)}`);
    }
  };

  // On Home, navbar floats transparently over the dark cinematic hero.
  // On scrolled or inner pages, it transitions smoothly into a deep maroon glass pill.
  const pillClasses =
    isHome && !scrolled
      ? 'bg-[#18050A]/45 border-[#D4AF37]/30 text-[#FAF6EE] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.55)]'
      : 'bg-[#2A0710]/90 border-[#C8A45D]/35 text-[#FAF6EE] shadow-[0_14px_38px_-12px_rgba(24,5,10,0.55)]';

  const navLinkClass = (active: boolean) =>
    `text-[12.5px] tracking-[0.06em] font-medium transition-colors duration-200 whitespace-nowrap ${
      active
        ? 'text-[#E6CA8A]'
        : 'text-[#FAF6EE]/85 hover:text-[#E6CA8A]'
    }`;

  return (
    <>
      <header
        className={`${
          isHome ? 'fixed top-0 inset-x-0' : 'sticky top-0 bg-[#FAF6EE]/90 backdrop-blur-md border-b border-[#E5D9C5]/60'
        } z-50 px-3 sm:px-6 py-3 sm:py-4 transition-all duration-300`}
      >
        <div
          className={`max-w-[1360px] mx-auto rounded-full border backdrop-blur-xl px-4 sm:px-7 h-[68px] sm:h-[78px] flex items-center justify-between gap-3 transition-all duration-300 ${pillClasses}`}
        >
          {/* Left: VASTRAKOSA Brand Wordmark */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden -ml-1 p-1.5 text-[#E6CA8A] hover:bg-white/10 rounded-full transition-colors cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              to="/"
              onClick={() => {
                setSelectedCategory('All');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center group"
            >
              <img
                src="/vastrakosalogo.png"
                alt="Vastrakosa"
                className="h-12 sm:h-[60px] w-auto object-contain rounded-full transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          </div>

          {/* Center: Minimal Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-7">
            <Link to="/" className={navLinkClass(isHome)}>
              Home
            </Link>

            <Link to="/shop?mode=rent" className={navLinkClass(isRentActive)}>
              Rent Costumes
            </Link>

            <Link to="/shop?mode=buy" className={navLinkClass(isBuyActive)}>
              Buy Costumes
            </Link>

            {/* Dance Collections Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={openDropdown}
              onMouseLeave={closeDropdown}
            >
              <Link
                to="/shop"
                className={`inline-flex items-center gap-1 ${navLinkClass(isCollectionsActive)}`}
              >
                <span>Dance Collections</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#C8A45D]" />
              </Link>

              {showCollections && (
                <div
                  className="absolute left-0 top-full pt-3 w-64 z-50 animate-fadeIn"
                  onMouseEnter={openDropdown}
                  onMouseLeave={closeDropdown}
                >
                  <div className="rounded-2xl bg-[#22060D]/95 backdrop-blur-xl border border-[#C8A45D]/30 shadow-2xl py-2 overflow-hidden">
                    <div className="px-4 py-2 text-[10px] tracking-[0.2em] uppercase text-[#C8A45D] border-b border-white/10">
                      Classical Repertoire
                    </div>
                    {DANCE_COLLECTIONS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleCollectionNav(item.query)}
                        className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#FAF6EE]/90 hover:bg-[#6B1226]/70 hover:text-[#E6CA8A] transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link to="/about" className={navLinkClass(isAboutActive)}>
              About Us
            </Link>

            <Link to="/contact" className={navLinkClass(isContactActive)}>
              Contact
            </Link>
          </nav>

          {/* Right: Wishlist, Shopping Bag & Explore Collection CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            <Link
              to="/wishlist"
              className="relative p-2 rounded-full text-[#FAF6EE]/90 hover:text-[#E6CA8A] hover:bg-white/10 transition-colors"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${wishlist.length > 0 ? 'fill-[#C8A45D] text-[#C8A45D]' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 bg-[#C8A45D] text-[#1A050A] text-[9px] font-bold rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-full text-[#FAF6EE]/90 hover:text-[#E6CA8A] hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Shopping Bag"
              title="Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 bg-[#C8A45D] text-[#1A050A] text-[9px] font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              to="/shop"
              className="ml-1 inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full bg-[#C8A45D] hover:bg-[#D9B873] text-[#1B060B] text-[11px] sm:text-xs font-semibold tracking-[0.06em] transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <span>Explore Collection</span>
              <ArrowUpRight className="w-3.5 h-3.5 hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#22060D] text-[#FAF6EE] border-r border-[#C8A45D]/25 shadow-2xl p-6 flex flex-col justify-between z-[100] overflow-y-auto animate-slideInLeft">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-white/10">
                <span className="font-serif text-lg font-bold tracking-[0.16em] text-[#E6CA8A]">
                  VASTRAKOSA
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-full text-[#FAF6EE]/70 hover:text-white hover:bg-white/10"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-6 space-y-1 text-sm font-medium">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 border-b border-white/10 hover:text-[#E6CA8A]">
                  Home
                </Link>
                <Link to="/shop?mode=rent" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 border-b border-white/10 hover:text-[#E6CA8A]">
                  Rent Costumes
                </Link>
                <Link to="/shop?mode=buy" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 border-b border-white/10 hover:text-[#E6CA8A]">
                  Buy Costumes
                </Link>
                <div className="py-2 border-b border-white/10">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#C8A45D] mb-2">
                    Dance Collections
                  </p>
                  <div className="pl-2 space-y-1">
                    {DANCE_COLLECTIONS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleCollectionNav(item.query)}
                        className="block w-full text-left py-1.5 text-xs text-[#FAF6EE]/80 hover:text-[#E6CA8A]"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 border-b border-white/10 hover:text-[#E6CA8A]">
                  About Us
                </Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 border-b border-white/10 hover:text-[#E6CA8A]">
                  Contact
                </Link>
                <Link to="/account" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 text-xs text-[#E6CA8A]/90">
                  My Account &amp; Orders
                </Link>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#C8A45D] text-[#1B060B] text-xs font-semibold tracking-wider uppercase"
              >
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
