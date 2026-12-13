import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Star, ArrowRight, Eye, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDailyProducts } from '../utils/dailyRotation';
import type { Product } from '../types';
import { formatRupees } from '../utils/currency';

export const FeaturedProducts: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    openProductPage,
    showToast,
    selectedCategory,
    setSelectedCategory,
  } = useStore();

  const { featured: featuredRowProducts, trending: trendingRowProducts } = useDailyProducts(
    products,
    selectedCategory
  );

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    addToCart(product, 1);
    showToast(`Added ${product.name} to your cart!`, 'success');
  };

  const getSubLabel = (product: Product) => {
    if (product.features && product.features.length > 0) {
      return product.features[0];
    }
    return product.material || 'Handloom • Heritage Craft';
  };

  const renderProductCard = (product: Product) => {
    const subLabel = getSubLabel(product);
    const isWishlisted = isInWishlist(product.id);

    return (
      <div
        key={product.id}
        onClick={() => {
          openProductPage(product);
          navigate(`/products/${product.id}`);
        }}
        className="group bg-white rounded-2xl overflow-hidden border border-[#ECE7DD] hover:border-[#C6D5C5] transition-all duration-300 hover:shadow-lg flex flex-col justify-between cursor-pointer"
      >
        <div className="relative aspect-square overflow-hidden bg-[#F6F3EC] p-2">
          <img
            src={product.image}
            alt={product.name}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              if (product.additionalImages && product.additionalImages.length > 1 && target.src !== product.additionalImages[1]) {
                target.src = product.additionalImages[1];
              } else {
                target.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80';
              }
            }}
            className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-500"
          />

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 hover:bg-white text-[#252321] shadow-xs hover:shadow-md transition-all z-10 hover:scale-110 active:scale-95 cursor-pointer"
            title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
            aria-label="Wishlist"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                isWishlisted ? 'fill-[#D82C20] text-[#D82C20]' : 'text-[#8C6D65] hover:text-[#D82C20]'
              }`}
            />
          </button>

          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
            <span className="bg-white/95 text-[#541B27] text-xs font-semibold py-1.5 px-3 rounded-full shadow-sm flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> {t('home.viewDetails', 'View Details')}
            </span>
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col flex-grow justify-between">
          <div>
            <h3 className="font-medium text-xs sm:text-sm text-[#252321] group-hover:text-[#541B27] transition-colors line-clamp-1">
              {product.name}
            </h3>

            <p className="text-[10px] sm:text-[11px] text-[#6A635B] mt-0.5 line-clamp-1">
              {subLabel}
            </p>

            <div className="mt-2 text-xs sm:text-sm font-bold text-[#252321]">
              {formatRupees(product.price)}
            </div>

            {Boolean(product.rating && product.rating > 0 && product.reviewsCount && product.reviewsCount > 0) && (
              <div className="flex items-center gap-1 mt-1.5">
                <div className="flex items-center text-[#E5A024]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current text-[#E5A024]" />
                  ))}
                </div>
                <span className="text-[10px] text-[#8A7F73]">({product.reviewsCount})</span>
              </div>
            )}
          </div>

          <div className="mt-3.5 sm:mt-4 pt-1">
            <button
              onClick={(e) => handleAddToCart(e, product)}
              className="w-full py-2 bg-[#541B27] hover:bg-[#4A101E] text-white text-xs font-medium rounded-lg transition-colors duration-200 active:scale-98 shadow-2xs"
            >
              {t('home.addToCart', 'Add to Cart')}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      <section id="featured-products-section" className="pt-12 sm:pt-16 pb-2 bg-[#FAF7F2]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#252321] tracking-tight">
                {t('home.featuredTitle', 'Featured Products')}
              </h2>
              {selectedCategory !== 'All' && selectedCategory !== 'Services' ? (
                <p className="text-xs text-[#556956] mt-1">
                  {t('home.showingItemsIn', 'Showing items in')}{' '}
                  <span className="font-semibold text-[#541B27]">{selectedCategory}</span> &bull;{' '}
                  <button onClick={() => setSelectedCategory('All')} className="underline hover:text-[#541B27]">
                    {t('home.viewAll', 'View all')}
                  </button>
                </p>
              ) : (
                <p className="text-xs text-[#6A635B] mt-0.5">
                  {t('home.featuredSubtitle', "Today's curated handpicked selection")}
                </p>
              )}
            </div>

            <button
              onClick={() => navigate('/shop')}
              className="group flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2D3A2F] hover:text-[#541B27] transition-colors"
            >
              <span>{t('home.viewAll', 'View All')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#541B27]" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5 md:gap-6">
            {featuredRowProducts.map(renderProductCard)}
          </div>
        </div>
      </section>

      {trendingRowProducts.length > 0 && (
        <section id="trending-products-section" className="pb-12 sm:pb-16 bg-[#FAF7F2] border-b border-[#ECE7DD]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#252321] tracking-tight">
                  {t('home.trendingTitle', 'Trending Handcrafted Finds')}
                </h2>
                <p className="text-xs text-[#556956] mt-0.5">
                  {t('home.trendingSubtitle', "Today's spotlight • Handcrafted discoveries from master weavers")}
                </p>
              </div>

              <button
                onClick={() => navigate('/shop')}
                className="group flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2D3A2F] hover:text-[#541B27] transition-colors"
              >
                <span>{t('home.viewAll', 'View All')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#541B27]" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5 md:gap-6">
              {trendingRowProducts.map(renderProductCard)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default FeaturedProducts;
