import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, X, ShieldCheck, Sparkles, Search, Star } from 'lucide-react';
import { servicesApi } from '../api';
import { filterVisibleServices } from '../config/servicesConfig';

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  duration: string;
  price: string;
  rating: number;
  reviewsCount: number;
  image: string;
  images?: string[];
  phone?: string | null;
  state?: string | null;
  district?: string | null;
  place?: string | null;
  location?: string | null;
  duration_min?: number;
  price_display?: string;
  price_num?: number;
  features?: string[];
  hasVendor?: boolean;
  subcategory?: string;
  vendor?: {
    id: string;
    name: string;
    contactPerson: string;
    email: string;
    phone?: string;
    location?: string;
  } | null;
  providers?: Array<{
    id?: string;
    name: string;
    contactPerson: string;
    email: string;
    phone?: string;
    location?: string;
  }>;
}

export const servicesData: ServiceItem[] = [
  {
    id: 'srv-bridal-blouse',
    title: 'Custom Bridal Blouse Tailoring',
    subtitle: 'Bespoke Pattern & Hand Embroidery',
    category: 'Tailoring',
    description: 'Master tailor measurement, custom neckline drafting, and zardozi or aari embroidery tailored to match your silk saree.',
    duration: '60 mins consultation',
    price: 'From ₹1,999',
    rating: 5.0,
    reviewsCount: 48,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'srv-saree-draping',
    title: 'Bridal Saree Draping & Styling',
    subtitle: 'Pre-Pleating & Regional Drapes',
    category: 'Styling',
    description: 'Flawless box folding, steam pre-pleating, and ceremonial draping in traditional and contemporary bridal styles.',
    duration: '45 - 60 mins',
    price: 'From ₹1,499',
    rating: 4.9,
    reviewsCount: 64,
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'srv-silk-care',
    title: 'Heritage Silk Restoration & Care',
    subtitle: 'Zari Polishing & Archival Care',
    category: 'Textile Care',
    description: 'Gentle pure-zari revival, tassel knotting, fall-pico finishing, and breathable organic muslin packaging for heirloom sarees.',
    duration: '2 - 3 days turnaround',
    price: 'From ₹1,299',
    rating: 5.0,
    reviewsCount: 37,
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'srv-trousseau-styling',
    title: 'Personal Trousseau Consultation',
    subtitle: 'Wedding Wardrobe Curation',
    category: 'Styling',
    description: 'One-on-one session with our couture stylists to coordinate sarees, lehengas, jewelry, and groom ensembles.',
    duration: '90 mins',
    price: 'From ₹2,499',
    rating: 4.9,
    reviewsCount: 29,
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=600&q=80',
  },
];

export const ServicesSection: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [allServices, setAllServices] = useState<ServiceItem[]>(() => filterVisibleServices(servicesData));
  const [isAllServicesOpen, setIsAllServicesOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<string>('All');
  const [modalSearch, setModalSearch] = useState<string>('');

  useEffect(() => {
    const fetchServices = () => {
      servicesApi.getServices().then((res) => {
        if (res.data && res.data.length > 0) {
          const mapped: ServiceItem[] = (res.data as any[]).map((item) => ({
            id: item.id,
            title: item.title,
            subtitle: item.subtitle || (item.category ? `${item.category} Service` : 'Professional Care'),
            category: item.category || 'Styling',
            description: item.description,
            duration: item.duration || `${item.duration_min || 60} mins`,
            price:
              item.price_display ||
              (typeof item.price === 'number'
                ? `From ₹${item.price.toLocaleString('en-IN')}`
                : String(item.price || 'From ₹999')),
            rating: item.rating ?? 5.0,
            reviewsCount: item.reviewsCount ?? 25,
            image: item.image || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80',
            duration_min: item.duration_min,
            price_display: item.price_display,
            price_num: typeof item.price === 'number' ? item.price : undefined,
            features: Array.isArray(item.features) ? item.features : [],
          }));
          const visible = filterVisibleServices(mapped);
          setAllServices(visible.length > 0 ? visible : filterVisibleServices(servicesData));
        }
      });
    };

    fetchServices();
    window.addEventListener('cf_services_updated', fetchServices);
    return () => {
      window.removeEventListener('cf_services_updated', fetchServices);
    };
  }, []);

  const displayedServices = allServices.slice(0, 8);

  const modalFilteredServices = useMemo(() => {
    return allServices.filter((s) => {
      const matchesCategory = modalCategory === 'All' || s.category === modalCategory;
      const query = modalSearch.toLowerCase();
      const matchesSearch =
        modalSearch.trim() === '' ||
        s.title.toLowerCase().includes(query) ||
        s.subtitle.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [allServices, modalCategory, modalSearch]);

  return (
    <section id="services-section" className="py-12 sm:py-16 bg-[#FAF7F2] border-b border-[#ECE7DD]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#252321] tracking-tight">
              {t('services.homeTitle', 'Services')}
            </h2>
            <p className="font-medium text-sm sm:text-base text-[#2D3A2F]">
              {t('services.homeSubtitle', 'Skilled tailors & stylists, at your service')}
            </p>
            <p className="text-xs sm:text-sm text-[#506052] leading-relaxed max-w-sm font-normal">
              From bridal blouse tailoring to heritage silk care, book verified specialists in our community.
            </p>

            <div className="pt-2 space-y-2 text-xs text-[#556956]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#541B27]" />
                <span>{t('services.badgeVerified', 'Verified & Vetted Community Experts')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#541B27]" />
                <span>{t('services.badgePricing', '100% Transparent Pricing')}</span>
              </div>
            </div>

            <div className="pt-3">
              <button
                onClick={() => setIsAllServicesOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#541B27] hover:bg-[#4A101E] text-white text-xs sm:text-sm font-medium rounded-full shadow-xs hover:shadow-md transition-all duration-300 group active:scale-98 cursor-pointer"
              >
                <span>{t('services.browseServices', 'Browse Services')}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex justify-end pb-3">
              <button
                onClick={() => navigate('/services')}
                className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2D3A2F] hover:text-[#541B27] transition-colors cursor-pointer"
              >
                <span>{t('services.viewAll', 'View All Services')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#541B27]" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
              {displayedServices.map((service) => (
                <div
                  key={service.id}
                  className="group bg-white rounded-2xl overflow-hidden border border-[#ECE7DD] hover:border-[#C4D5C2] transition-all duration-300 hover:shadow-lg flex flex-col justify-between"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F6F3EC] relative">
                    <img
                      src={service.image}
                      alt={service.title}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80';
                      }}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                    />
                    <span className="absolute top-2 left-2 bg-white/95 text-[#541B27] text-[9px] font-bold px-2 py-0.5 rounded-full shadow-2xs">
                      {service.category}
                    </span>
                  </div>

                  <div className="p-3 sm:p-3.5 text-center flex-grow flex flex-col justify-center">
                    <h3 className="font-semibold text-xs sm:text-sm text-[#252321] group-hover:text-[#541B27] transition-colors line-clamp-1">
                      {service.title}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#6A635B] mt-0.5 line-clamp-1">
                      {service.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/services')}
                      className="mt-2 text-[10px] font-semibold text-[#541B27] hover:underline"
                    >
                      {t('services.viewDetails', 'View Details')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isAllServicesOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsAllServicesOpen(false)}
          />
          <div className="flex min-h-full items-center justify-center p-3 sm:p-6">
            <div className="relative bg-[#FAF7F2] rounded-3xl max-w-4xl w-full p-5 sm:p-8 shadow-2xl border border-[#ECE7DD] text-[#252321] my-8 max-h-[90vh] flex flex-col">
              <div className="flex items-start justify-between pb-4 border-b border-[#ECE7DD]">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#252321]">
                    All Vastrakosa Services
                  </h2>
                  <p className="text-xs sm:text-sm text-[#556956] mt-1">
                    Connect with verified tailors, bridal drapers, and silk care experts.
                  </p>
                </div>
                <button
                  onClick={() => setIsAllServicesOpen(false)}
                  className="p-2 text-[#8A7F73] hover:text-[#252321] rounded-full hover:bg-white cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#8A7F73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={modalSearch}
                    onChange={(e) => setModalSearch(e.target.value)}
                    placeholder="Search services..."
                    className="w-full pl-10 pr-4 py-2 bg-white rounded-xl text-xs sm:text-sm border border-[#ECE7DD] focus:outline-none focus:border-[#541B27]"
                  />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
                  {['All', 'Tailoring', 'Styling', 'Textile Care'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setModalCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                        modalCategory === cat
                          ? 'bg-[#541B27] text-white'
                          : 'bg-white text-[#506052] border border-[#ECE7DD]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-y-auto pr-1 flex-grow">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {modalFilteredServices.map((service) => (
                    <div
                      key={service.id}
                      className="group bg-white rounded-2xl overflow-hidden border border-[#ECE7DD] flex flex-col justify-between"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-[#F6F3EC] relative">
                        <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-3.5 flex flex-col flex-grow justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <h4 className="font-semibold text-sm text-[#252321]">{service.title}</h4>
                            <div className="flex items-center gap-0.5 text-[#E5A024] text-[11px] font-semibold">
                              <Star className="w-3 h-3 fill-current" />
                              <span>{service.rating}</span>
                            </div>
                          </div>
                          <p className="text-xs text-[#506052] mt-2 line-clamp-2">{service.description}</p>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-[#F2ECE1] flex items-center justify-between">
                          <span className="text-xs font-bold text-[#541B27]">{service.price}</span>
                          <button
                            onClick={() => {
                              setIsAllServicesOpen(false);
                              navigate('/services');
                            }}
                            className="px-3 py-1 bg-[#541B27] hover:bg-[#223E27] text-white text-xs font-medium rounded-lg cursor-pointer"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ServicesSection;
