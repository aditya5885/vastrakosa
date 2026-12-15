import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  X,
  Star,
  Heart,
  Eye,
  Search,
  RotateCcw,
  SlidersHorizontal,
  Plus,
  Check,
  Scissors,
  ArrowUpRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { categories as initialCategories } from '../data/categories';
import { categoriesApi } from '../api';
import type { Category } from '../types';
import { formatRupees } from '../utils/currency';

export const ShopPage: React.FC = () => {
  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setQuickViewProduct,
    showToast,
  } = useStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [shopMode, setShopMode] = useState<'all' | 'rent' | 'buy'>(
    searchParams.get('mode') === 'rent' ? 'rent' : searchParams.get('mode') === 'buy' ? 'buy' : 'all'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'All'
  );
  const [priceRange, setPriceRange] = useState<string>(
    searchParams.get('price') || 'all'
  );
  const [minRating, setMinRating] = useState<number>(
    Number(searchParams.get('rating')) || 0
  );
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>(
    searchParams.get('q') || ''
  );
  const [sortBy, setSortBy] = useState<string>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [apiCategories, setApiCategories] = useState<Category[]>(initialCategories);

  // Fetch live categories from the backend
  useEffect(() => {
    let active = true;
    const loadCategories = () => {
      categoriesApi.getCategories().then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setApiCategories(res.data);
        }
      });
    };
    loadCategories();
    window.addEventListener('cf_categories_updated', loadCategories);
    return () => {
      active = false;
      window.removeEventListener('cf_categories_updated', loadCategories);
    };
  }, []);

  const categories = useMemo<Category[]>(() => {
    const list: Category[] = [];
    const seen = new Set<string>();
    for (const c of apiCategories) {
      const key = (c.name || '').trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      list.push(c);
    }
    for (const p of products) {
      const name = (p.category || '').trim();
      const key = name.toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      list.push({
        id: key.replace(/[^a-z0-9]+/g, '-'),
        name,
        iconName: 'Tag',
        productCount: 0,
        image: p.image || '/vastrakosa-dance-hero.jpg',
        description: '',
      });
    }
    return list;
  }, [apiCategories, products]);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFilterOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFilterOpen]);

  // Sync URL query params
  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
    const q = searchParams.get('q');
    setSearchTerm(q || '');
    const mode = searchParams.get('mode');
    setShopMode(mode === 'rent' ? 'rent' : mode === 'buy' ? 'buy' : 'all');
  }, [searchParams]);

  const updateUrlParams = (cat: string, q: string, mode: 'all' | 'rent' | 'buy' = shopMode) => {
    const params = new URLSearchParams();
    if (mode !== 'all') params.set('mode', mode);
    if (cat && cat !== 'All') params.set('category', cat);
    if (q) params.set('q', q);
    setSearchParams(params, { replace: true });
  };

  const priceOptions = [
    { id: 'all', label: 'All Prices' },
    { id: 'under-500', label: 'Under ₹500' },
    { id: '500-1000', label: '₹500 – ₹1,000' },
    { id: '1000-2000', label: '₹1,000 – ₹2,000' },
    { id: 'above-2000', label: 'Above ₹2,000' },
  ];

  const ratingOptions = [
    { value: 4.5, label: '4.5 ★ & above' },
    { value: 4.0, label: '4.0 ★ & above' },
    { value: 3.5, label: '3.5 ★ & above' },
  ];

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const isRentItem =
          p.name.toLowerCase().includes('(rent)') ||
          (p.condition || '').toLowerCase().includes('rent') ||
          (p.description || '').toLowerCase().includes('available for rental');
        if (shopMode === 'rent' && !isRentItem) return false;
        if (shopMode === 'buy' && isRentItem) return false;
        if (selectedCategory !== 'All' && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          const match =
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.description || '').toLowerCase().includes(q);
          if (!match) return false;
        }
        if (priceRange === 'under-500' && p.price >= 500) return false;
        if (priceRange === '500-1000' && (p.price < 500 || p.price > 1000)) return false;
        if (priceRange === '1000-2000' && (p.price < 1000 || p.price > 2000)) return false;
        if (priceRange === 'above-2000' && p.price <= 2000) return false;
        if (minRating > 0 && (p.rating || 0) < minRating) return false;
        if (inStockOnly && (p.stock ?? 1) <= 0) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        return 0;
      });
  }, [products, selectedCategory, searchTerm, priceRange, minRating, inStockOnly, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setPriceRange('all');
    setMinRating(0);
    setInStockOnly(false);
    setSearchTerm('');
    setShopMode('all');
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const handleQuickAdd = (e: React.MouseEvent, product: (typeof products)[number]) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAddedId(product.id);
    showToast(
      shopMode === 'rent'
        ? `Added "${product.name}" for rental enquiry`
        : `Added "${product.name}" to your bag`,
      'success'
    );
    setTimeout(() => setAddedId(null), 1300);
  };

  const activeFiltersCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (searchTerm.trim() ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-7">
      {/* Categories */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#541B27] mb-3">
          Categories
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              updateUrlParams('All', searchTerm);
              setMobileFilterOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#541B27] text-[#FAF6EE]'
                : 'text-[#252321] hover:bg-[#F7F2E9]'
            }`}
          >
            <span>All Collections</span>
            <span className="opacity-75 text-[11px]">{products.length}</span>
          </button>

          {categories.map((cat) => {
            const count = products.filter(
              (p) => p.category.toLowerCase() === cat.name.toLowerCase()
            ).length;
            const active = selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.name);
                  updateUrlParams(cat.name, searchTerm);
                  setMobileFilterOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#541B27] text-[#FAF6EE]'
                    : 'text-[#252321] hover:bg-[#F7F2E9]'
                }`}
              >
                <span className="truncate pr-2">{cat.name}</span>
                <span className="opacity-75 text-[11px]">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-5 border-t border-[#EFE7DA]">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#541B27] mb-3">
          Price Range
        </h3>
        <div className="space-y-1.5">
          {priceOptions.map((opt) => (
            <label
              key={opt.id}
              className="flex items-center gap-2.5 text-xs text-[#252321] py-1 cursor-pointer"
            >
              <input
                type="radio"
                name="priceRange"
                checked={priceRange === opt.id}
                onChange={() => setPriceRange(opt.id)}
                className="accent-[#541B27]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="pt-5 border-t border-[#EFE7DA]">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#541B27] mb-3">
          Customer Rating
        </h3>
        <div className="space-y-1.5">
          {ratingOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setMinRating(minRating === opt.value ? 0 : opt.value)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                minRating === opt.value
                  ? 'bg-[#F7F2E9] text-[#541B27] font-semibold border border-[#C5A15B]/60'
                  : 'text-[#6A635B] hover:bg-[#FAF6EE]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="pt-5 border-t border-[#EFE7DA]">
        <label className="flex items-center gap-2.5 text-xs font-medium text-[#252321] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#541B27] rounded"
          />
          <span>In Stock Only</span>
        </label>
      </div>

      {activeFiltersCount > 0 && (
        <button
          type="button"
          onClick={handleResetFilters}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-[#541B27]/35 text-[#541B27] hover:bg-[#541B27] hover:text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Filters</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-[#FAF6EE] min-h-screen text-[#252321] pb-20">
      {/* Editorial Deep-Maroon Header Banner */}
      <section className="relative bg-[#26070F] text-white py-12 sm:py-16 overflow-hidden border-b border-[#C5A15B]/30">
        <img
          src="/vastrakosa-arangetram-stage.jpg"
          alt="Vastrakosa Catalog"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(38,7,15,0.92) 0%, rgba(56,12,24,0.8) 60%, rgba(38,7,15,0.9) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#E6CA8A]/85 mb-3">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">
              {shopMode === 'rent' ? 'Rent Costumes' : shopMode === 'buy' ? 'Buy Costumes' : 'Catalog'}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-medium text-white leading-tight">
                {shopMode === 'rent' ? (
                  <>
                    Rent Classical <span className="italic text-[#E6CA8A]">Dance Costumes</span>
                  </>
                ) : shopMode === 'buy' ? (
                  <>
                    Buy Heritage <span className="italic text-[#E6CA8A]">Silk &amp; Attire</span>
                  </>
                ) : (
                  <>
                    Vastrakosa <span className="italic text-[#E6CA8A]">Collection</span>
                  </>
                )}
              </h1>
              <p className="mt-2 text-sm text-[#F7E7BE]/85 font-light max-w-xl">
                Classical Indian dance costumes, Kemp temple jewellery, and festive ethnic wear delivered across Australia.
              </p>
            </div>

            {/* Mode Switcher + Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="inline-flex p-1 rounded-full bg-white/10 backdrop-blur-md border border-[#E6CA8A]/35">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'rent', label: 'Rent' },
                    { id: 'buy', label: 'Buy' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setShopMode(m.id);
                      updateUrlParams(selectedCategory, searchTerm, m.id);
                    }}
                    className={`px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                      shopMode === m.id
                        ? 'bg-[#E6CA8A] text-[#251015]'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 text-[#541B27] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    updateUrlParams(selectedCategory, e.target.value);
                  }}
                  placeholder="Search costumes, jewellery..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#E6CA8A]/60 text-xs text-[#252321] placeholder-[#6A635B] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E6CA8A]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Workspace */}
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-[#E8DEC8] p-6 sticky top-24">
            {FilterPanel}
          </aside>

          {/* Right Results Column */}
          <div className="lg:col-span-9">
            {/* Top Results Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-7 border-b border-[#E5DAC8]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#C5A15B]/50 text-xs font-semibold text-[#541B27] cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}</span>
                </button>
                <p className="text-xs sm:text-sm text-[#6A635B]">
                  Showing <strong className="text-[#252321]">{filteredProducts.length}</strong>{' '}
                  {filteredProducts.length === 1 ? 'item' : 'items'}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-xs text-[#6A635B]">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3.5 py-2 rounded-full bg-white border border-[#E5DAC8] text-xs font-medium text-[#252321] focus:outline-none focus:border-[#541B27]"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {/* Product Grid (or Custom Stitching & Measurements panel when Styling & Tailoring is selected) */}
            {selectedCategory.toLowerCase().includes('styling') ||
            selectedCategory.toLowerCase().includes('tailoring') ? (
              <div className="bg-white rounded-3xl border border-[#C5A15B]/40 p-8 sm:p-12 shadow-sm space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF6EE] border border-[#C5A15B]/45 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#541B27]">
                  <Scissors className="w-3.5 h-3.5 text-[#C5A15B]" />
                  <span>Styling &amp; Tailoring</span>
                </div>

                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#252321] leading-tight">
                  Contact Us for{' '}
                  <span className="italic text-[#541B27]">Stitching &amp; Measurements</span>
                </h2>

                <p className="text-sm text-[#6A635B] font-light leading-relaxed max-w-2xl">
                  We offer custom classical dance costume stitching, pre-pleated fan tailoring, and personalised measurement consultations across Australia for:
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  {['Bharatanatyam', 'Mohiniyattam', 'Kuchipudi', 'Cinematic'].map((style) => (
                    <div
                      key={style}
                      className="p-4 rounded-2xl bg-[#FAF6EE] border border-[#E5DAC8] text-center"
                    >
                      <p className="font-serif text-xl font-medium text-[#541B27]">{style}</p>
                      <p className="mt-1 text-[11px] text-[#6A635B]">Custom Stitching</p>
                    </div>
                  ))}
                </div>

                <div className="pt-3 flex flex-wrap items-center gap-3">
                  <Link
                    to="/contact?inquiry=stitching-measurements"
                    className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-[#FAF6EE] text-xs font-semibold uppercase tracking-[0.18em] border border-[#C5A15B]/45 transition-colors"
                  >
                    <span>Contact Us for Stitching &amp; Measurements</span>
                    <ArrowUpRight className="w-4 h-4 text-[#E6CA8A]" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-5 py-3.5 rounded-full bg-[#FAF6EE] text-[#541B27] border border-[#E5DAC8] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                  >
                    View All Costumes
                  </button>
                </div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E8DEC8] p-14 text-center">
                <p className="font-serif text-2xl text-[#252321]">No items match your filters.</p>
                <p className="mt-2 text-sm text-[#6A635B]">
                  Try clearing a filter or searching for another dance form or category.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-6 px-6 py-3 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-white text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                >
                  View All Items
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-10 sm:gap-x-6">
                {filteredProducts.map((product) => {
                  const wishlisted = isInWishlist(product.id);
                  const justAdded = addedId === product.id;
                  const estimatedRent = Math.max(250, Math.round((product.price * 0.22) / 50) * 50);
                  const hasDiscount =
                    typeof product.originalPrice === 'number' &&
                    product.originalPrice > product.price;

                  return (
                    <article key={product.id} className="group flex flex-col">
                      <div
                        onClick={() => navigate(`/products/${product.id}`)}
                        className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#EFE7DA] cursor-pointer"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                        />

                        {/* Wishlist + Quick View on Hover */}
                        <div className="absolute top-3 right-3 flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(product);
                            }}
                            aria-label="Toggle wishlist"
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                              wishlisted
                                ? 'bg-[#541B27] text-white'
                                : 'bg-white/90 text-[#252321] opacity-0 group-hover:opacity-100 hover:bg-white'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setQuickViewProduct(product);
                            }}
                            aria-label="Quick view"
                            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#252321] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Slide-up Quick Add */}
                        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                          <button
                            type="button"
                            onClick={(e) => handleQuickAdd(e, product)}
                            className={`w-full py-2.5 px-4 rounded-full text-[11px] font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-1.5 shadow-lg transition-colors cursor-pointer ${
                              justAdded
                                ? 'bg-[#1E6B4B] text-white'
                                : 'bg-[#251015]/90 hover:bg-[#541B27] text-[#FAF6EE] backdrop-blur-md'
                            }`}
                          >
                            {justAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 text-[#E6CA8A]" />
                                <span>{shopMode === 'rent' ? 'Rent Now' : 'Quick Add'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Editorial Caption */}
                      <div className="pt-3.5">
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#8A7F73]">
                          <span className="truncate">{product.category}</span>
                          {product.rating > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[#541B27] font-semibold">
                              <Star className="w-3 h-3 fill-[#C5A15B] text-[#C5A15B]" />
                              {product.rating.toFixed(1)}
                            </span>
                          )}
                        </div>

                        <Link to={`/products/${product.id}`} className="block mt-1">
                          <h3 className="font-serif text-lg sm:text-[20px] font-medium text-[#252321] group-hover:text-[#541B27] line-clamp-1 transition-colors">
                            {product.name}
                          </h3>
                        </Link>

                        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          {shopMode !== 'buy' && (
                            <span className="text-xs font-semibold text-[#541B27]">
                              Rent {formatRupees(estimatedRent)}
                            </span>
                          )}
                          {shopMode === 'all' && <span className="text-[#C5A15B]">&bull;</span>}
                          <span className="text-sm font-semibold text-[#252321]">
                            {shopMode === 'all' ? 'Buy ' : ''}
                            {formatRupees(product.price)}
                          </span>
                          {hasDiscount && (
                            <span className="text-xs text-[#9C9184] line-through">
                              {formatRupees(product.originalPrice!)}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#18050A]/70 backdrop-blur-sm flex justify-end"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-full max-w-xs bg-white h-full p-6 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#EFE7DA]">
              <h2 className="font-serif text-xl font-semibold text-[#252321]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F7F2E9] text-[#541B27] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopPage;
