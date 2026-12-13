import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Heart, Plus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupees } from '../../utils/currency';

export const AustralianBoutiqueCatalogSection: React.FC = () => {
  const { products, addToCart, toggleWishlist, isInWishlist, showToast } = useStore();
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [addedId, setAddedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique.slice(0, 5)];
  }, [products]);

  const visibleProducts = useMemo(() => {
    const list =
      selectedCat === 'All'
        ? products
        : products.filter((p) => p.category === selectedCat);
    return list.slice(0, 8);
  }, [products, selectedCat]);

  if (products.length === 0) return null;

  const handleQuickAdd = (e: React.MouseEvent, product: (typeof products)[number]) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAddedId(product.id);
    showToast(`Added "${product.name}" to your bag`, 'success');
    setTimeout(() => setAddedId(null), 1300);
  };

  return (
    <section
      id="au-marketplace-products"
      className="py-20 sm:py-28 bg-white border-t border-[#E8DEC8]"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Clean Full-Width Header Row (Never Crushes Into 4 Lines) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A15B]">
              More From Vastrakosa &bull; Australia
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-medium text-[#252321] tracking-tight leading-none">
              Indian Ethnic &amp; <span className="italic text-[#541B27]">Festive Store</span>
            </h2>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#541B27] hover:text-[#6A2231] pb-1 border-b border-[#C5A15B]"
          >
            <span>View All Products</span>
            <ArrowUpRight className="w-4 h-4 text-[#C5A15B]" />
          </Link>
        </div>

        {/* Minimal Editorial Underline Filter Bar */}
        <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar border-y border-[#EFE7DA] mb-10">
          {categories.map((cat) => {
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`relative py-3.5 text-xs font-medium uppercase tracking-[0.16em] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-[#541B27] font-semibold'
                    : 'text-[#6A635B] hover:text-[#252321]'
                }`}
              >
                {cat}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#541B27]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Refined 4-Column Luxury Editorial Product Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10 sm:gap-x-7 sm:gap-y-12">
          {visibleProducts.map((product) => {
            const wishlisted = isInWishlist(product.id);
            const justAdded = addedId === product.id;
            const hasDiscount =
              typeof product.originalPrice === 'number' && product.originalPrice > product.price;

            return (
              <article key={product.id} className="group flex flex-col">
                <Link
                  to={`/products/${product.id}`}
                  className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F7F2E9] block"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Subtle Wishlist Heart */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                      wishlisted
                        ? 'bg-[#541B27] text-white opacity-100'
                        : 'bg-white/85 backdrop-blur-sm text-[#252321] opacity-0 group-hover:opacity-100 hover:bg-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                  </button>

                  {/* Sleek Slide-Up Quick Add Bar on Hover */}
                  <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product)}
                      className={`w-full py-2.5 px-4 rounded-full text-[11px] font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-1.5 shadow-lg transition-colors cursor-pointer ${
                        justAdded
                          ? 'bg-[#1E6B4B] text-white'
                          : 'bg-[#251015]/90 hover:bg-[#541B27] text-[#FAF6EE] backdrop-blur-md'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added to Bag</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 text-[#E6CA8A]" />
                          <span>Quick Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </Link>

                {/* Clean Editorial Caption Underneath */}
                <div className="pt-3.5 flex flex-col">
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#8A7F73] truncate">
                    {product.category}
                  </span>

                  <Link to={`/products/${product.id}`} className="mt-1">
                    <h3 className="font-serif text-lg sm:text-[20px] font-medium text-[#252321] group-hover:text-[#541B27] line-clamp-1 transition-colors leading-snug">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-[#252321] tracking-wide">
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
      </div>
    </section>
  );
};

export default AustralianBoutiqueCatalogSection;
