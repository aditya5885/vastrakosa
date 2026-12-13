import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Star,
  ShieldCheck,
  X,
  Phone,
  Mail,
  MapPin,
  UserRound,
  Loader2,
  LockKeyhole,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { servicesData, type ServiceItem } from '../components/ServicesSection';
import { axiosClient } from '../api/client';
import { getSubscriptionEntitlement, type SubscriptionEntitlement } from '../api/subscriptions';
import { filterVisibleServices, TEMP_SERVICE_VENDORS } from '../config/servicesConfig';
import { SubscriptionModal } from '../components/subscription/SubscriptionModal';

interface ProviderEntry {
  key: string;
  name: string;
  contactPerson: string;
  email: string;
  phone?: string;
  location?: string;
}

const fallbackServices = filterVisibleServices(servicesData);

export const ServicesPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { showToast, user } = useStore();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [placeFilter, setPlaceFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [activeModalImage, setActiveModalImage] = useState<string | null>(null);
  const [liveServices, setLiveServices] = useState<ServiceItem[]>(fallbackServices);
  const [subscriptionEntitlement, setSubscriptionEntitlement] = useState<SubscriptionEntitlement | null>(null);
  const [showSubModal, setShowSubModal] = useState<boolean>(false);
  const [isUnlockingKey, setIsUnlockingKey] = useState<string | null>(null);
  const [unlockedEmails, setUnlockedEmails] = useState<Set<string>>(new Set());
  const [unlockedVendors, setUnlockedVendors] = useState<Record<string, { phone: string; email: string; location?: string }>>({});

  const loadLiveServices = async () => {
    try {
      const res = await axiosClient.get('/api/v1/services/');
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        const mapped: ServiceItem[] = res.data.map((item: any) => ({
          id: item.id,
          title: item.title,
          subtitle: item.subtitle || (item.category ? `${item.category} Care` : 'Professional Care'),
          category: (item.category as any) || 'Wellness',
          subcategory: item.subcategory || undefined,
          description: item.description,
          duration: item.duration || `${item.duration_min || 60} mins`,
          price: item.price_display || (typeof item.price === 'number' ? `From ₹${item.price.toLocaleString('en-IN')}` : String(item.price || 'From ₹499')),
          rating: item.rating ?? 5.0,
          reviewsCount: item.reviewsCount ?? 25,
          image: item.image || 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
          images: Array.isArray(item.images) && item.images.length > 0 ? item.images : (item.image ? [item.image] : []),
          phone: item.phone || null,
          state: item.state || null,
          district: item.district || null,
          place: item.place || null,
          location: item.location || [item.place, item.district, item.state].filter(Boolean).join(', ') || null,
          features: Array.isArray(item.features) ? item.features : [],
          hasVendor: Boolean(item.has_vendor),
          vendor: item.vendor || null,
        }));
        const visible = filterVisibleServices(mapped);
        setLiveServices(visible.length > 0 ? visible : fallbackServices);
      } else {
        setLiveServices(fallbackServices);
      }
    } catch (err) {
      console.warn('Error loading live services:', err);
      setLiveServices(fallbackServices);
    }
  };

  const loadViewedVendors = useCallback(async () => {
    if (!user?.isLoggedIn) return;
    try {
      const res = await axiosClient.get('/api/v1/services/my-vendor-views/');
      if (res.data) {
        const emails = new Set<string>((res.data.unlocked_vendor_emails || []).map((e: string) => e.toLowerCase()));
        setUnlockedEmails(emails);
        const map: Record<string, { phone: string; email: string; location?: string }> = {};
        if (Array.isArray(res.data.unlocked_vendors)) {
          for (const uv of res.data.unlocked_vendors) {
            map[uv.vendor_id] = {
              phone: uv.phone,
              email: uv.email,
              location: uv.location ? [uv.location.city, uv.location.state].filter(Boolean).join(', ') : undefined,
            };
            if (uv.email) {
              map[uv.email.toLowerCase()] = map[uv.vendor_id];
            }
          }
        }
        setUnlockedVendors(map);
        const freeLimit = res.data.free_limit ?? 3;
        const used = res.data.used ?? 0;
        const remaining = Math.max(0, freeLimit - used);
        const isSubActive = Boolean(res.data.subscription_active);
        setSubscriptionEntitlement((prev) => ({
          type: 'CUSTOMER_DETAILS',
          free_limit: freeLimit,
          used,
          remaining,
          plan: {
            name: 'Unlimited Monthly Access',
            price: res.data.customer_plan_price ?? prev?.plan?.price ?? 199,
            currency: 'INR',
            interval: 'month',
          },
          can_continue: Boolean(isSubActive || used < freeLimit),
          subscription: {
            status: isSubActive ? 'active' : 'none',
          },
        }));
      }
    } catch (err) {
      console.warn('Could not load viewed vendors:', err);
    }
  }, [user?.isLoggedIn]);

  useEffect(() => {
    loadLiveServices();
    const handleUpdate = () => loadLiveServices();
    window.addEventListener('cf_services_updated', handleUpdate);
    return () => window.removeEventListener('cf_services_updated', handleUpdate);
  }, []);

  useEffect(() => {
    if (!user?.isLoggedIn) {
      setSubscriptionEntitlement(null);
      setUnlockedEmails(new Set());
      setUnlockedVendors({});
      return;
    }
    void loadViewedVendors();
    getSubscriptionEntitlement()
      .then((ent) => {
        setSubscriptionEntitlement((prev) => (prev ? { ...prev, ...ent } : ent));
      })
      .catch((err) => {
        console.warn('Could not load subscription entitlement:', err);
      });

    const handleSubUpdate = () => {
      void loadViewedVendors();
      void getSubscriptionEntitlement().then((ent) => {
        setSubscriptionEntitlement((prev) => (prev ? { ...prev, ...ent } : ent));
      });
    };

    window.addEventListener('cf_subscription_updated', handleSubUpdate);
    window.addEventListener('focus', handleSubUpdate);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        handleSubUpdate();
      }
    };
    window.addEventListener('visibilitychange', handleVisibility);

    // Live continuous polling so changes across incognito/separate browser windows sync in real-time
    const pollTimer = window.setInterval(handleSubUpdate, 3000);

    return () => {
      window.removeEventListener('cf_subscription_updated', handleSubUpdate);
      window.removeEventListener('focus', handleSubUpdate);
      window.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(pollTimer);
    };
  }, [user?.isLoggedIn, loadViewedVendors]);

  const localizedServices = useMemo(() => {
    const isNonEnglish = Boolean(i18n?.language && i18n.language !== 'en');
    return liveServices.map((s) => {
      const hasKey = Boolean(s.id && s.id.startsWith('srv-'));
      return {
        ...s,
        title: isNonEnglish && hasKey ? t(`services.items.${s.id}.title`, s.title) : s.title,
        subtitle: isNonEnglish && hasKey ? t(`services.items.${s.id}.subtitle`, s.subtitle) : (s.subtitle || `${s.category || 'Professional'} Service`),
        description: isNonEnglish && hasKey ? t(`services.items.${s.id}.description`, s.description) : s.description,
        duration: s.duration,
        price: s.price,
        displayCategory: t(`services.tags.${s.category}`, s.category),
      };
    });
  }, [liveServices, t, i18n?.language]);

  // Preset popular states, Kerala districts & places merged with live DB locations
  const stateOptions = useMemo(() => {
    const set = new Set<string>(['Kerala', 'Tamil Nadu', 'Karnataka']);
    liveServices.forEach((s) => {
      if (s.state?.trim()) set.add(s.state.trim());
    });
    return Array.from(set);
  }, [liveServices]);

  const districtOptions = useMemo(() => {
    const keralaDefaults = [
      'Ernakulam',
      'Thiruvananthapuram',
      'Kozhikode',
      'Thrissur',
      'Kottayam',
      'Alappuzha',
      'Kannur',
      'Kollam',
      'Malappuram',
      'Palakkad',
    ];
    const set = new Set<string>(selectedState === 'All' || selectedState.toLowerCase() === 'kerala' ? keralaDefaults : []);
    liveServices.forEach((s) => {
      if (!s.district?.trim()) return;
      if (selectedState === 'All' || (s.state || '').toLowerCase() === selectedState.toLowerCase()) {
        set.add(s.district.trim());
      }
    });
    return Array.from(set);
  }, [liveServices, selectedState]);

  const placeChips = useMemo(() => {
    const set = new Set<string>(['Pallimukku']);
    liveServices.forEach((s) => {
      if (!s.place?.trim()) return;
      const matchState = selectedState === 'All' || (s.state || '').toLowerCase() === selectedState.toLowerCase();
      const matchDist = selectedDistrict === 'All' || (s.district || '').toLowerCase() === selectedDistrict.toLowerCase();
      if (matchState && matchDist) set.add(s.place.trim());
    });
    return Array.from(set).slice(0, 8);
  }, [liveServices, selectedState, selectedDistrict]);

  const dynamicCategories = useMemo(() => {
    const seen = new Map<string, string>();
    const labelMap: Record<string, string> = {
      Wellness: t('services.categories.wellness', 'Wellness & Massage'),
      Home: t('services.categories.home', 'Eco Home & Living'),
      'Home Care': t('services.categories.home', 'Home Eco-Care'),
      Crafts: t('services.categories.crafts', 'Manufacturer Workshops'),
      Education: t('services.categories.education', 'Tutoring & Skills'),
    };
    liveServices.forEach((s) => {
      if (s.category && !seen.has(s.category)) {
        seen.set(s.category, labelMap[s.category] || s.category);
      }
    });
    return [
      { id: 'All', label: t('services.categories.all', 'All Services') },
      ...Array.from(seen.entries()).map(([id, label]) => ({ id, label })),
    ];
  }, [liveServices, t]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedState !== 'All' ||
    selectedDistrict !== 'All' ||
    placeFilter.trim() !== '' ||
    searchTerm.trim() !== '';

  const clearAllFilters = () => {
    setSelectedCategory('All');
    setSelectedState('All');
    setSelectedDistrict('All');
    setPlaceFilter('');
    setSearchTerm('');
  };

  const filteredServices = useMemo(() => {
    return localizedServices.filter((s) => {
      const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
      const locBlob = [s.place, s.district, s.state, s.location].filter(Boolean).join(' ').toLowerCase();
      const matchesState =
        selectedState === 'All' ||
        (s.state || '').toLowerCase() === selectedState.toLowerCase() ||
        locBlob.includes(selectedState.toLowerCase());
      const matchesDistrict =
        selectedDistrict === 'All' ||
        (s.district || '').toLowerCase() === selectedDistrict.toLowerCase() ||
        locBlob.includes(selectedDistrict.toLowerCase());
      const placeQuery = placeFilter.trim().toLowerCase();
      const matchesPlace = placeQuery === '' || locBlob.includes(placeQuery);

      const query = searchTerm.toLowerCase();
      const matchesSearch =
        searchTerm.trim() === '' ||
        s.title.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query) ||
        s.category.toLowerCase().includes(query) ||
        locBlob.includes(query) ||
        (s.subcategory && s.subcategory.toLowerCase().includes(query)) ||
        s.displayCategory.toLowerCase().includes(query);
      return matchesCategory && matchesState && matchesDistrict && matchesPlace && matchesSearch;
    });
  }, [localizedServices, selectedCategory, selectedState, selectedDistrict, placeFilter, searchTerm]);

  const handleOpenServiceModal = (service: ServiceItem) => {
    setSelectedService(service);
    setActiveModalImage(service.images?.[0] || service.image);
  };

  const handleUnlockVendor = async (provider: ProviderEntry) => {
    if (!user?.isLoggedIn) {
      navigate(`/login?redirect=${encodeURIComponent('/services')}`);
      return;
    }

    if (!isCustomerSubActive && subscriptionEntitlement && subscriptionEntitlement.used >= subscriptionEntitlement.free_limit) {
      setShowSubModal(true);
      return;
    }

    setIsUnlockingKey(provider.key);
    try {
      const serviceId = selectedService?.id || 'service';
      const response = await axiosClient.post(`/api/v1/services/${encodeURIComponent(serviceId)}/details/`, {
        vendor_id: provider.key.replace(/^(db-|temp-)/, ''),
        vendor_email: provider.email,
      });

      const data = response.data;
      const emailLower = (data.email || provider.email).toLowerCase();

      setUnlockedEmails((prev) => new Set([...prev, emailLower, provider.email.toLowerCase()]));
      setUnlockedVendors((prev) => ({
        ...prev,
        [provider.key]: {
          phone: data.phone || provider.phone || '',
          email: data.email || provider.email,
          location: data.location ? [data.location.city, data.location.state].filter(Boolean).join(', ') : provider.location,
        },
        [emailLower]: {
          phone: data.phone || provider.phone || '',
          email: data.email || provider.email,
          location: data.location ? [data.location.city, data.location.state].filter(Boolean).join(', ') : provider.location,
        },
      }));

      const used = data.usage?.used ?? 1;
      const freeLimit = data.usage?.free_limit ?? (subscriptionEntitlement?.free_limit || 3);
      const remaining = Math.max(0, freeLimit - used);

      setSubscriptionEntitlement((current) =>
        current
          ? {
            ...current,
            used,
            remaining,
            can_continue: Boolean(data.usage?.subscription_active || used < freeLimit),
            subscription: {
              ...current.subscription,
              status: data.usage?.subscription_active ? 'active' : current.subscription?.status || 'none',
            },
          }
          : {
            type: 'CUSTOMER_DETAILS',
            free_limit: freeLimit,
            used,
            remaining,
            can_continue: Boolean(data.usage?.subscription_active || used < freeLimit),
            subscription: { status: data.usage?.subscription_active ? 'active' : 'none' },
          }
      );

      showToast(
        data.usage?.subscription_active
          ? `Vendor contact details unlocked for ${data.name || provider.name}!`
          : `Vendor contact details unlocked! (${remaining} of ${freeLimit} free views remaining)`,
        'success'
      );
    } catch (error: any) {
      const errorData = error?.response?.data || error;
      if (errorData?.code === 'subscription_required' || error?.response?.status === 403) {
        setShowSubModal(true);
      } else {
        showToast(errorData?.message || 'Could not unlock vendor details.', 'warning');
      }
    } finally {
      setIsUnlockingKey(null);
    }
  };

  // Service providers list derived exclusively from real database service vendor
  const providers = useMemo<ProviderEntry[]>(() => {
    if (!selectedService) return [];
    const list: ProviderEntry[] = [];
    const seen = new Set<string>();

    if (selectedService.vendor && selectedService.vendor.email) {
      const v = selectedService.vendor;
      seen.add(v.email.toLowerCase());
      list.push({
        key: `db-${v.id || v.email}`,
        name: v.name || 'Verified Practitioner',
        contactPerson: v.contactPerson || v.name || 'Verified Practitioner',
        email: v.email,
        phone: v.phone,
        location: v.location,
      });
    }

    if (Array.isArray(selectedService.providers)) {
      for (const p of selectedService.providers) {
        if (!p || !p.email || seen.has(p.email.toLowerCase())) continue;
        seen.add(p.email.toLowerCase());
        list.push({
          key: `db-${p.id || p.email}`,
          name: p.name || 'Verified Practitioner',
          contactPerson: p.contactPerson || p.name || 'Verified Practitioner',
          email: p.email,
          phone: p.phone,
          location: p.location,
        });
      }
    }

    // Temporary list fallback if configured (now empty to exclude all dummy vendors)
    for (const v of TEMP_SERVICE_VENDORS) {
      if (!v || !v.email || seen.has(v.email.toLowerCase())) continue;
      seen.add(v.email.toLowerCase());
      list.push({
        key: `temp-${v.email}`,
        name: v.name,
        contactPerson: v.contactPerson,
        email: v.email,
        phone: v.phone,
        location: [v.city, v.state].filter(Boolean).join(', ') || undefined,
      });
    }

    return list;
  }, [selectedService]);

  const isCustomerSubActive = subscriptionEntitlement?.subscription?.status === 'active';

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-8 sm:py-12 border-b border-[#ECE7DD]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6">

        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-[#6A635B] mb-4">
          <Link to="/" className="hover:text-[#541B27]">
            {t('nav.home', 'Home')}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#252321]">
            {t('services.breadcrumb', 'Community Services')}
          </span>
        </div>

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#ECE7DD] mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#541B27] mb-1">
              <ShieldCheck className="w-4 h-4 text-[#541B27]" />
              <span>{t('services.verifiedBadge', 'Verified Local Practitioners')}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252321] tracking-tight">
              {t('services.title', 'Professional Community Services')}
            </h1>
            <p className="text-xs sm:text-sm text-[#6A635B] mt-1 max-w-xl">
              {t(
                'services.subtitle',
                'From organic botanical facials and deep-tissue massage to chemical-free eco-cleaning and academic tutoring — vetted experts at your doorstep.'
              )}
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#8A7F73] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('services.searchPlaceholder', 'Search services...')}
              className="w-full pl-9 pr-4 py-2 bg-white rounded-full text-xs border border-[#D5C9B3] focus:outline-none focus:border-[#541B27]"
            />
          </div>
        </div>

        {subscriptionEntitlement && user?.isLoggedIn && (
          <div className="-mt-4 mb-8 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5DAC8] bg-white px-4 py-3 text-xs text-[#252321] shadow-2xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#541B27]" />
              <span>
                {isCustomerSubActive
                  ? `Unlimited Customer Access Active · Unlimited vendor details unlocked`
                  : `${subscriptionEntitlement.used} of ${subscriptionEntitlement.free_limit} free vendor details viewed (${subscriptionEntitlement.remaining} free remaining)`}
              </span>
            </div>
            {!isCustomerSubActive && (
              <button
                type="button"
                onClick={() => setShowSubModal(true)}
                className="px-3 py-1 bg-[#541B27] text-white font-semibold rounded-lg hover:bg-[#4A101E] transition-colors cursor-pointer text-xs"
              >
                Upgrade to Unlimited Access (₹{subscriptionEntitlement?.plan?.price ?? 199}/mo)
              </button>
            )}
          </div>
        )}

        {/* Location Filter Bar (State, District/City, Place/Locality) */}
        <div className="bg-white rounded-2xl border border-[#ECE7DD] p-4 mb-6 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#541B27]">
              <MapPin className="w-3.5 h-3.5 text-[#541B27]" />
              <span>Filter by Location</span>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-[#4A101E] hover:underline cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                setSelectedDistrict('All');
              }}
              aria-label="Filter by State"
              className="w-full px-3.5 py-2 rounded-xl border border-[#D5C9B3] bg-[#FAF7F2]/60 text-xs font-medium text-[#252321] focus:outline-none focus:border-[#541B27] focus:bg-white cursor-pointer"
            >
              <option value="All">All States</option>
              {stateOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              aria-label="Filter by District or City"
              className="w-full px-3.5 py-2 rounded-xl border border-[#D5C9B3] bg-[#FAF7F2]/60 text-xs font-medium text-[#252321] focus:outline-none focus:border-[#541B27] focus:bg-white cursor-pointer"
            >
              <option value="All">All Districts / Cities</option>
              {districtOptions.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>

            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-[#8A7F73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={placeFilter}
                onChange={(e) => setPlaceFilter(e.target.value)}
                placeholder="Search place / locality (e.g. Pallimukku)..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#D5C9B3] bg-[#FAF7F2]/60 text-xs text-[#252321] placeholder-[#8E9B90] focus:outline-none focus:border-[#541B27] focus:bg-white"
              />
            </div>
          </div>

          {placeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] font-medium text-[#6A635B] mr-1">Popular places:</span>
              {['Kerala', 'Ernakulam', ...placeChips].map((chip) => {
                const isSelected =
                  (chip === 'Kerala' && selectedState === 'Kerala') ||
                  (chip === 'Ernakulam' && selectedDistrict === 'Ernakulam') ||
                  placeFilter.toLowerCase() === chip.toLowerCase();
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      if (chip === 'Kerala') {
                        setSelectedState(selectedState === 'Kerala' ? 'All' : 'Kerala');
                      } else if (chip === 'Ernakulam') {
                        setSelectedState('Kerala');
                        setSelectedDistrict(selectedDistrict === 'Ernakulam' ? 'All' : 'Ernakulam');
                      } else {
                        setPlaceFilter(placeFilter.toLowerCase() === chip.toLowerCase() ? '' : chip);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${isSelected
                        ? 'bg-[#541B27] text-white border-[#541B27]'
                        : 'bg-[#FAF7F2] text-[#4A5749] border-[#E5DEC9] hover:border-[#541B27]'
                      }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-8">
          {dynamicCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${selectedCategory === cat.id
                  ? 'bg-[#541B27] text-white shadow-xs'
                  : 'bg-white text-[#4A5749] border border-[#D5C9B3] hover:border-[#541B27]'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredServices.length === 0 && (
            <p className="col-span-full py-12 text-center text-sm text-[#6A635B]">
              {t('services.empty', 'No service providers are available right now.')}
            </p>
          )}
          {filteredServices.map((service) => (
            <div
              key={service.id}
              onClick={() => handleOpenServiceModal(service)}
              className="group bg-white rounded-3xl overflow-hidden border border-[#ECE7DD] hover:border-[#541B27]/40 hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#FAF7F2] relative">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-[#541B27] text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                  {service.displayCategory}
                </span>
                <div className="absolute bottom-3 right-3 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                  <span>{service.rating.toFixed(1)}</span>
                  <Star className="w-2.5 h-2.5 fill-[#FBBF24] text-[#FBBF24]" />
                </div>
              </div>

              <div className="p-5 flex flex-col flex-grow justify-between">
                <div>
                  <h3 className="font-serif font-bold text-base text-[#252321] group-hover:text-[#541B27] transition-colors">
                    {service.title}
                  </h3>
                  {service.location && (
                    <p className="text-[11px] font-medium text-[#541B27] flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{service.location}</span>
                    </p>
                  )}
                  <p className="text-xs text-[#6A635B] mt-2 line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F2ECE1] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#541B27] block">
                      {service.price}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenServiceModal(service);
                    }}
                    className="px-3.5 py-1.5 bg-[#541B27] hover:bg-[#4A101E] text-white text-xs font-semibold rounded-lg shadow-2xs cursor-pointer"
                  >
                    {t('services.viewDetails', 'View Details')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Service & Available Providers Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setSelectedService(null)}
          />
          <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
            <div className="relative bg-white rounded-3xl max-w-lg w-full p-4 sm:p-8 shadow-2xl border border-[#ECE7DD] text-[#252321] max-h-[90vh] overflow-y-auto">

              <button
                onClick={() => setSelectedService(null)}
                className="absolute top-5 right-5 z-10 p-2 bg-white/90 text-[#252321] shadow-sm rounded-full hover:bg-white cursor-pointer"
                aria-label="Close service details"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <div className="aspect-video w-full rounded-2xl overflow-hidden mb-3 bg-[#FAF7F2]">
                <img
                  src={activeModalImage || selectedService.image}
                  alt={selectedService.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {selectedService.images && selectedService.images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
                  {selectedService.images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveModalImage(imgUrl)}
                      className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${(activeModalImage || selectedService.image) === imgUrl
                          ? 'border-[#541B27]'
                          : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                    >
                      <img src={imgUrl} alt={`${selectedService.title} ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#541B27] bg-[#F7F2E9] px-3 py-1 rounded-full">
                    {selectedService.price}
                  </span>
                  <span className="text-xs font-medium text-[#541B27] bg-[#F4EFE6] px-2.5 py-0.5 rounded-full border border-[#D5C9B3]">
                    {selectedService.category}
                  </span>
                </div>
                {selectedService.location && (
                  <span className="text-xs font-medium text-[#541B27] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {selectedService.location}
                  </span>
                )}
              </div>

              <h3 className="font-serif text-2xl font-bold text-[#252321] mt-1">{selectedService.title}</h3>
              <p className="text-xs text-[#6A635B] leading-relaxed mt-2 whitespace-pre-line">{selectedService.description}</p>

              {selectedService.phone && providers.length === 0 && (
                <div className="mt-4 p-3 rounded-xl bg-[#F7FAF7] border border-[#E5DAC8] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#252321] flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#541B27]" />
                    <span>Contact Number</span>
                  </span>
                  <a
                    href={`tel:${selectedService.phone}`}
                    className="text-xs font-bold text-[#541B27] hover:underline"
                  >
                    {selectedService.phone}
                  </a>
                </div>
              )}

              {selectedService.features && selectedService.features.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#ECE7DD]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#541B27] mb-2">
                    Included Highlights & Features
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedService.features.map((feat, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F2E9] text-[#252321] text-[11px] font-medium border border-[#E5DAC8]"
                      >
                        <ShieldCheck className="w-3 h-3 text-[#541B27] shrink-0" />
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Service Providers Section with Free Usage & Details Unlock */}
              <div className="mt-6 pt-4 border-t border-[#ECE7DD]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#541B27]">
                    Available Service Providers ({providers.length})
                  </p>
                  {subscriptionEntitlement && providers.length > 0 && (
                    <span className="text-[11px] font-medium text-[#6A635B]">
                      {isCustomerSubActive ? (
                        <span className="inline-flex items-center gap-1 text-[#541B27] font-semibold bg-[#F7F2E9] px-2.5 py-0.5 rounded-full border border-[#E5DAC8]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#541B27]" /> Unlimited Views Active
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${subscriptionEntitlement.remaining === 0
                              ? 'text-[#4A101E] bg-[#F7F2E9] border-[#E5DAC8] font-bold'
                              : 'text-[#4F5E51] bg-[#FAF7F2] border-[#ECE7DD]'
                            }`}
                        >
                          <strong className="text-[#541B27]">{subscriptionEntitlement.remaining}</strong> of {subscriptionEntitlement.free_limit} free views left
                        </span>
                      )}
                    </span>
                  )}
                </div>

                {providers.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-dashed border-[#D5DDD4] bg-[#F7FAF7] text-center my-2">
                    <UserRound className="w-8 h-8 text-[#6A635B] mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-semibold text-[#252321]">
                      No verified service providers available yet
                    </p>
                    <p className="text-xs text-[#6A635B] mt-1 max-w-sm mx-auto">
                      Verified practitioners for this service will be listed here once assigned.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {providers.map((p) => {
                      const isUnlocked =
                        isCustomerSubActive ||
                        unlockedEmails.has(p.email.toLowerCase()) ||
                        Boolean(unlockedVendors[p.key]) ||
                        Boolean(unlockedVendors[p.email.toLowerCase()]);

                      const details = unlockedVendors[p.key] || unlockedVendors[p.email.toLowerCase()];
                      const displayPhone = details?.phone || p.phone;
                      const displayEmail = details?.email || p.email;
                      const displayLocation = details?.location || p.location;

                      return (
                        <div
                          key={p.key}
                          className={`p-3.5 rounded-2xl border transition-all ${isUnlocked
                              ? 'border-[#C4D9C3] bg-[#F7FAF7]'
                              : 'border-[#ECE7DD] bg-[#FAF7F2]'
                            }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-[#252321]">{p.name}</p>
                              <p className="text-xs text-[#6A635B] flex items-center gap-1.5 mt-0.5">
                                <UserRound className="w-3.5 h-3.5 text-[#541B27]" /> {p.contactPerson}
                              </p>
                            </div>
                            {isUnlocked ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#541B27] bg-[#F7F2E9] px-2 py-0.5 rounded-full border border-[#E5DAC8]">
                                <CheckCircle2 className="w-3 h-3 text-[#541B27]" /> Unlocked
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8A642D] bg-[#FBF7EF] px-2 py-0.5 rounded-full border border-[#E8D6B2]">
                                <LockKeyhole className="w-3 h-3" /> Locked
                              </span>
                            )}
                          </div>

                          {isUnlocked ? (
                            <div className="mt-2.5 pt-2 border-t border-[#D9E6D8] grid gap-1.5 text-xs text-[#6A635B]">
                              {displayPhone && (
                                <a className="flex items-center gap-2 font-medium text-[#541B27] hover:underline" href={`tel:${displayPhone}`}>
                                  <Phone className="w-3.5 h-3.5 text-[#541B27]" /> {displayPhone}
                                </a>
                              )}
                              {displayEmail && (
                                <a className="flex items-center gap-2 hover:text-[#541B27] break-all" href={`mailto:${displayEmail}`}>
                                  <Mail className="w-3.5 h-3.5 text-[#541B27] shrink-0" /> {displayEmail}
                                </a>
                              )}
                              {displayLocation && (
                                <p className="flex items-center gap-2 text-[#6A635B]">
                                  <MapPin className="w-3.5 h-3.5 text-[#541B27]" /> {displayLocation}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="mt-2.5 pt-2 border-t border-[#ECE7DD] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="space-y-1 text-xs text-[#8E9B90]">
                                <p className="flex items-center gap-2">
                                  <Phone className="w-3.5 h-3.5 text-[#8E9B90]" /> +91 ••••• •••••
                                </p>
                                <p className="flex items-center gap-2">
                                  <Mail className="w-3.5 h-3.5 text-[#8E9B90]" /> ••••••••••••••••
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => void handleUnlockVendor(p)}
                                disabled={isUnlockingKey === p.key}
                                className="px-3.5 py-1.5 bg-[#541B27] hover:bg-[#4A101E] text-white text-xs font-semibold rounded-xl shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                              >
                                {isUnlockingKey === p.key ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Unlocking...
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-3.5 h-3.5" /> View Details
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Customer Demo Subscription Modal */}
      <SubscriptionModal
        isOpen={showSubModal}
        onClose={() => setShowSubModal(false)}
        planType="CUSTOMER_DETAILS"
        customPrice={subscriptionEntitlement?.plan?.price}
        onSubscribed={() => {
          setShowSubModal(false);
          setSubscriptionEntitlement((cur) =>
            cur
              ? { ...cur, can_continue: true, subscription: { ...cur.subscription, status: 'active' } }
              : { type: 'CUSTOMER_DETAILS', free_limit: 5, used: 5, remaining: 9999, can_continue: true, subscription: { status: 'active' } }
          );
          void loadViewedVendors();
          showToast('Unlimited Monthly Access activated! You can now view all vendor details without limits.', 'success');
        }}
      />

    </div>
  );
};

export default ServicesPage;
