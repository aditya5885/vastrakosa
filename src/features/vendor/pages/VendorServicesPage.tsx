import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Clock,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  Upload,
  Camera,
  MapPin,
  Eye,
  CheckCircle2,
  X,
  Phone,
  Mail,
  Calendar,
  User,
} from 'lucide-react';
import { uploadProductImage } from '../../../api/vendorProducts';
import { PageHeader } from '../../../components/vendor/PageHeader';
import { EmptyState } from '../../../components/vendor/EmptyState';
import { ErrorState } from '../../../components/vendor/ErrorState';
import { useToast } from '../../../components/vendor/Toast';
import { Button } from '../../../components/ui/Button';
import { formatRupees } from '../../../utils/currency';
import { getSubscriptionEntitlement, requestSubscription } from '../../../api/subscriptions';
import {
  getVendorServices,
  createVendorService,
  updateVendorService,
  deleteVendorService,
  getVendorServiceBookings,
  getVendorBookingDetail,
  updateVendorBookingStatus,
  getVendorServiceSubcategories,
  createVendorServiceSubcategory,
} from '../../../api/vendorPortalApi';
import type { VendorService, VendorServiceBooking } from '../../../types/vendorPortal';
import { SubscriptionModal } from '../../../components/subscription/SubscriptionModal';

export const VendorServicesPage: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const queryClient = useQueryClient();
  const listingPlan = useQuery({
    queryKey: ['subscription-entitlement', 'vendor'],
    queryFn: getSubscriptionEntitlement,
  });
  const subscriptionMutation = useMutation({
    mutationFn: () => requestSubscription('VENDOR_LISTINGS'),
    onSuccess: () => {
      toast.showToast('Subscription request received. Access will start after payment is confirmed.', 'success');
      void queryClient.invalidateQueries({ queryKey: ['subscription-entitlement', 'vendor'] });
    },
    onError: (error: any) => toast.showToast(error?.message || 'Could not request a subscription.', 'error'),
  });
  const canAddListing = !listingPlan.data || listingPlan.data.subscription.status === 'active' || listingPlan.data.used < listingPlan.data.free_limit;

  const [activeTab, setActiveTab] = useState<'services' | 'bookings'>('services');
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<VendorService | null>(null);

  // Form state (only requested fields: title, description, category, phone, price, images, location)
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Crafts');
  const [subcategory, setSubcategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');
  const [isNewSubcategory, setIsNewSubcategory] = useState(false);
  const [newSubcategoryName, setNewSubcategoryName] = useState('');
  const [phone, setPhone] = useState('');
  const [price, setPrice] = useState('1499');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [stateName, setStateName] = useState('Kerala');
  const [district, setDistrict] = useState('');
  const [place, setPlace] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Vendor order/booking subscription modal & booking details modal
  const [showVendorSubModal, setShowVendorSubModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<VendorServiceBooking | null>(null);

  // Sync bookings on live events
  useEffect(() => {
    const handleSync = () => {
      void queryClient.invalidateQueries({ queryKey: ['vendor-service-bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['vendor-services'] });
    };
    window.addEventListener('cf_service_booked', handleSync);
    window.addEventListener('cf_buyer_bookings_updated', handleSync);
    return () => {
      window.removeEventListener('cf_service_booked', handleSync);
      window.removeEventListener('cf_buyer_bookings_updated', handleSync);
    };
  }, [queryClient]);

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await uploadProductImage(file);
        if (res.url) uploadedUrls.push(res.url);
      }
      if (uploadedUrls.length > 0) {
        setImages((prev) => [...prev, ...uploadedUrls]);
        toast.showToast(`${uploadedUrls.length} service image(s) uploaded successfully!`, 'success');
      }
    } catch (err: any) {
      toast.showToast(err?.response?.data?.message || err?.message || 'Failed to upload image.', 'error');
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const {
    data: servicesData,
    isLoading: isServicesLoading,
    isError: isServicesError,
    refetch: refetchServices,
  } = useQuery({
    queryKey: ['vendor-services'],
    queryFn: getVendorServices,
    refetchInterval: 10000,
  });

  const {
    data: subcategories = [],
    refetch: refetchSubcategories,
  } = useQuery({
    queryKey: ['vendor-service-subcategories'],
    queryFn: getVendorServiceSubcategories,
  });

  const {
    data: bookingsData,
    isLoading: isBookingsLoading,
  } = useQuery({
    queryKey: ['vendor-service-bookings'],
    queryFn: getVendorServiceBookings,
    refetchInterval: 5000,
  });

  const services = servicesData?.results || [];
  const bookings = bookingsData?.results || [];

  const serviceMutation = useMutation({
    mutationFn: (payload: any) =>
      editingService
        ? updateVendorService(editingService.id, payload)
        : createVendorService(payload),
    onSuccess: () => {
      toast.showToast(editingService ? 'Service updated successfully!' : 'Service created successfully!', 'success');
      setIsServiceModalOpen(false);
      setEditingService(null);
      void queryClient.invalidateQueries({ queryKey: ['vendor-services'] });
      void queryClient.invalidateQueries({ queryKey: ['subscription-entitlement', 'vendor'] });
    },
    onError: (err: any) => {
      toast.showToast(err?.message || 'Failed to save service.', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteVendorService(id),
    onSuccess: () => {
      toast.showToast('Service deleted successfully.', 'success');
      void queryClient.invalidateQueries({ queryKey: ['vendor-services'] });
    },
    onError: (err: any) => {
      toast.showToast(err?.message || 'Failed to delete service.', 'error');
    },
  });

  const bookingStatusMutation = useMutation({
    mutationFn: (params: { id: string; status: string }) =>
      updateVendorBookingStatus(params.id, params.status),
    onSuccess: (res) => {
      toast.showToast(`Booking marked as ${res.status}.`, 'success');
      if (selectedBooking && selectedBooking.id === res.id) {
        setSelectedBooking((cur) => cur ? { ...cur, status: res.status as any } : cur);
      }
      void queryClient.invalidateQueries({ queryKey: ['vendor-service-bookings'] });
    },
    onError: (err: any) => {
      toast.showToast(err?.message || 'Failed to update booking status.', 'error');
    },
  });

  const handleOpenCreate = () => {
    setEditingService(null);
    setTitle('');
    setCategory('Crafts');
    setSubcategory('');
    setIsCustomCategory(false);
    setCustomCategoryName('');
    setIsNewSubcategory(false);
    setNewSubcategoryName('');
    setPhone('');
    setPrice('1499');
    setDescription('');
    setImages([]);
    setStateName('Kerala');
    setDistrict('');
    setPlace('');
    setIsServiceModalOpen(true);
  };

  const handleOpenEdit = (s: VendorService) => {
    setEditingService(s);
    setTitle(s.title);
    setSubcategory(s.subcategory || '');
    setIsNewSubcategory(false);
    setNewSubcategoryName('');
    const standardCategories = ['Crafts', 'Wellness', 'Culinary', 'Art'];
    if (s.category && !standardCategories.includes(s.category)) {
      setIsCustomCategory(true);
      setCustomCategoryName(s.category);
      setCategory('__CUSTOM__');
    } else {
      setIsCustomCategory(false);
      setCustomCategoryName('');
      setCategory(s.category || 'Crafts');
    }
    setPhone(s.phone || '');
    setPrice(String(s.price));
    setDescription(s.description);
    const existingImages = Array.isArray(s.images) && s.images.length > 0
      ? s.images
      : (s.image ? [s.image] : []);
    setImages(existingImages);
    setStateName(s.state || '');
    setDistrict(s.district || '');
    setPlace(s.place || '');
    setIsServiceModalOpen(true);
  };

  const handleViewBooking = async (booking: VendorServiceBooking) => {
    try {
      const detail = await getVendorBookingDetail(booking.id);
      setSelectedBooking(detail);
      void queryClient.invalidateQueries({ queryKey: ['vendor-service-bookings'] });
    } catch (err: any) {
      const errData = err?.response?.data || err;
      if (errData?.code === 'subscription_required' || err?.response?.status === 403) {
        setShowVendorSubModal(true);
      } else {
        toast.showToast(errData?.message || 'Could not load booking details.', 'error');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = isCustomCategory && customCategoryName.trim()
      ? customCategoryName.trim()
      : category === '__CUSTOM__'
      ? (customCategoryName.trim() || 'Custom Service')
      : category;

    const finalSubcategory = isNewSubcategory && newSubcategoryName.trim()
      ? newSubcategoryName.trim()
      : subcategory && subcategory !== '__NEW__'
      ? subcategory
      : undefined;

    const cleanState = stateName.trim();
    const cleanDistrict = district.trim();
    const cleanPlace = place.trim();
    const computedLocation = [cleanPlace, cleanDistrict, cleanState].filter(Boolean).join(', ');

    serviceMutation.mutate({
      title: title.trim(),
      category: finalCategory,
      subcategory: finalSubcategory,
      phone: phone.trim() || undefined,
      price: Number(price),
      description: description.trim(),
      images,
      image: images[0] || '/botanical-care-banner.jpg',
      state: cleanState || undefined,
      district: cleanDistrict || undefined,
      place: cleanPlace || undefined,
      location: computedLocation || undefined,
    });
  };

  return (
    <div className="py-2 sm:py-6 px-0 sm:px-2 lg:px-4 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title={t('vendorServices.title', 'Services & Workshops')}
          description={t('vendorServices.subtitle', 'Host artisan craft sessions, farm masterclasses, and hands-on workshops.')}
        />

        {canAddListing ? (
          <Button
            variant="primary"
            size="md"
            onClick={handleOpenCreate}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            {t('vendorServices.addService', 'Add Service / Workshop')}
          </Button>
        ) : (
          <Button
            variant="primary"
            size="md"
            onClick={() => subscriptionMutation.mutate()}
            disabled={subscriptionMutation.isPending || listingPlan.data?.subscription.status === 'pending'}
          >
            {listingPlan.data?.subscription.status === 'pending' ? t('vendorServices.subscriptionPending', 'Subscription Pending') : t('vendorServices.requestSubscription', 'Request Subscription')}
          </Button>
        )}
      </div>

      {listingPlan.data && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5DAC8] bg-[#F3F7F1] px-4 py-3 text-xs text-[#252321]">
          <span>
            {listingPlan.data.subscription.status === 'active'
              ? t('vendorServices.subscriptionUsedActive', { used: listingPlan.data.used, defaultValue: `Subscription active · ${listingPlan.data.used} products and services added` })
              : t('vendorServices.subscriptionUsedFree', { used: listingPlan.data.used, limit: listingPlan.data.free_limit, defaultValue: `${listingPlan.data.used} of ${listingPlan.data.free_limit} free product and service listings used` })}
          </span>
          {listingPlan.data.subscription.status === 'pending' && <span className="font-semibold">{t('vendorServices.subscriptionRequestPending', 'Subscription request pending')}</span>}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-[#EAE5DB] flex items-center gap-6 text-xs font-semibold overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('services')}
          className={`pb-3 border-b-2 shrink-0 whitespace-nowrap transition-all ${
            activeTab === 'services'
              ? 'border-[#541B27] text-[#541B27]'
              : 'border-transparent text-[#8E9B90] hover:text-[#252321]'
          }`}
        >
          {t('vendorServices.myServices', { count: services.length, defaultValue: `My Services (${services.length})` })}
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 border-b-2 shrink-0 whitespace-nowrap transition-all ${
            activeTab === 'bookings'
              ? 'border-[#541B27] text-[#541B27]'
              : 'border-transparent text-[#8E9B90] hover:text-[#252321]'
          }`}
        >
          {t('vendorServices.customerBookings', { count: bookings.length, defaultValue: `Customer Bookings (${bookings.length})` })}
        </button>
      </div>

      {/* Services Grid */}
      {activeTab === 'services' && (
        <>
          {isServicesLoading ? (
            <div className="bg-white rounded-2xl border border-[#EAE5DB] p-12 flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#541B27] mb-3" />
              <p className="text-xs font-medium text-[#6A635B]">{t('vendorServices.loadingServices', 'Loading your workshops & services...')}</p>
            </div>
          ) : isServicesError ? (
            <ErrorState message="Failed to load services." onRetry={refetchServices} />
          ) : services.length === 0 ? (
            <EmptyState
              title={t('vendorServices.noServicesTitle', 'No services offered yet')}
              description={t('vendorServices.noServicesDesc', 'Offer hands-on artisan workshops, spice blending masterclasses, or consultations.')}
              action={{
                label: t('vendorServices.createWorkshop', 'Create Workshop'),
                onClick: handleOpenCreate,
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-3xl border border-[#EAE5DB] overflow-hidden shadow-xs hover:border-[#541B27]/50 transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-video w-full bg-[#FAF7F2]">
                    <img
                      src={s.image || '/botanical-care-banner.jpg'}
                      alt={s.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-white/90 text-[#541B27] backdrop-blur-xs">
                      {s.category || 'Workshop'}
                    </span>
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/90 text-[#6A635B] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#541B27]" />
                      {s.duration || `${s.duration_min} min`}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="font-serif text-base font-bold text-[#252321] line-clamp-1">
                        {s.title}
                      </h4>
                      {s.subtitle && (
                        <p className="text-xs text-[#8E9B90] line-clamp-1">{s.subtitle}</p>
                      )}
                      {s.subcategory && (
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F7F2E9] text-[#541B27] border border-[#E5DAC8]">
                          {s.subcategory}
                        </span>
                      )}
                      <p className="text-xs text-[#6A635B] line-clamp-2 mt-2 leading-relaxed">
                        {s.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#FAF7F2] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#8E9B90] uppercase block">{t('vendorServices.perPerson', 'Per Person')}</span>
                        <span className="font-serif text-base font-bold text-[#541B27]">
                          {formatRupees(s.price)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(s)}
                          className="p-2 rounded-xl text-[#6A635B] hover:text-[#541B27] hover:bg-[#FAF7F2] transition-colors"
                          title={t('vendorServices.editService', 'Edit Service')}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete service "${s.title}"?`)) {
                              deleteMutation.mutate(s.id);
                            }
                          }}
                          className="p-2 rounded-xl text-[#8E9B90] hover:text-red-600 hover:bg-red-50 transition-colors"
                          title={t('vendorServices.deleteService', 'Delete Service')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Bookings Table */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-[#EAE5DB] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-base font-bold text-[#252321]">
                {t('vendorServices.workshopRegistrations', 'Workshop Registrations')}
              </h3>
              <span className="text-xs text-[#8E9B90]">
                {t('vendorServices.attendeesEnrolled', 'Attendees enrolled for your artisan experiences')}
              </span>
            </div>
          </div>

          {bookingsData?.total_views !== undefined && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-xs text-[#252321]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#541B27]" />
                <span>
                  {bookingsData.has_subscription
                    ? t('vendorServices.subscriptionActive', 'Unlimited Orders & Bookings Subscription Active')
                    : t('vendorServices.freeLimitInfo', { used: bookingsData.total_views, limit: bookingsData.free_limit || 5, defaultValue: `Free Limit: ${bookingsData.total_views} of ${bookingsData.free_limit || 5} free customer orders/bookings viewed` })}
                </span>
              </div>
              {!bookingsData.has_subscription && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowVendorSubModal(true)}
                >
                  {t('vendorServices.upgradeUnlimited', 'Upgrade to Unlimited')} (₹499/mo)
                </Button>
              )}
            </div>
          )}

          {isBookingsLoading ? (
            <div className="p-8 text-center text-xs text-[#8E9B90]">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#541B27]" />
              {t('vendorServices.loadingBookings', 'Loading bookings...')}
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              title={t('vendorServices.noBookingsTitle', 'No workshop bookings yet')}
              description={t('vendorServices.noBookingsDesc', 'When customers reserve seats for your artisan sessions, they will be listed here.')}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#FAF7F2] text-[#8E9B90] uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">{t('vendorServices.bookingRef', 'Booking Ref')}</th>
                    <th className="py-2.5 px-3">{t('vendorServices.service', 'Service')}</th>
                    <th className="py-2.5 px-3">{t('vendorServices.customer', 'Customer')}</th>
                    <th className="py-2.5 px-3">{t('vendorServices.preferredDate', 'Preferred Date')}</th>
                    <th className="py-2.5 px-3">{t('vendorServices.preferredTime', 'Time')}</th>
                    <th className="py-2.5 px-3">{t('vendorServices.colStatus', 'Status')}</th>
                    <th className="py-2.5 px-3 text-right">{t('vendorServices.actions', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FAF7F2]">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="py-3 px-3 font-mono font-bold text-[#541B27]">
                        {b.booking_ref}
                      </td>
                      <td className="py-3 px-3 font-medium text-[#252321]">{b.service_title}</td>
                      <td className="py-3 px-3 text-[#6A635B]">
                        <p className="font-medium text-[#252321]">{b.customer_name}</p>
                        <p className="text-[10px]">{b.customer_email}</p>
                      </td>
                      <td className="py-3 px-3 text-[#252321]">{b.preferred_date}</td>
                      <td className="py-3 px-3 text-[#6A635B]">{b.preferred_time}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            b.status === 'confirmed'
                              ? 'bg-[#F7F2E9] text-[#541B27]'
                              : b.status === 'completed'
                              ? 'bg-blue-50 text-blue-800'
                              : b.status === 'cancelled'
                              ? 'bg-red-50 text-red-800'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleViewBooking(b)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          {t('vendorServices.viewBooking', 'View')}
                        </Button>
                        {b.status !== 'confirmed' && b.status !== 'completed' && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => bookingStatusMutation.mutate({ id: b.id, status: 'CONFIRMED' })}
                          >
                            {t('vendorServices.confirmBooking', 'Confirm')}
                          </Button>
                        )}
                        {b.status === 'confirmed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => bookingStatusMutation.mutate({ id: b.id, status: 'COMPLETED' })}
                          >
                            {t('vendorServices.markCompleted', 'Complete')}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Service Modal */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 sm:p-6 space-y-4 border border-[#E5DAC8] shadow-xl animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-lg font-bold text-[#252321]">
              {editingService ? t('vendorServices.editServiceTitle', 'Edit Service') : t('vendorServices.addServiceTitle', 'Add New Service / Workshop')}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#4F5E51] block mb-1">{t('vendorServices.serviceTitle', 'Service Title')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Traditional Terracotta Pottery Workshop"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                />
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-[#4F5E51] block">{t('vendorServices.categoryLabel', 'Category')} *</label>
                      {!isCustomCategory && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsCustomCategory(true);
                            setCategory('__CUSTOM__');
                          }}
                          className="text-[10px] font-semibold text-[#541B27] hover:underline cursor-pointer"
                        >
                          {t('vendorServices.newSubcategory', '+ Add New')}
                        </button>
                      )}
                    </div>
                    <select
                      value={isCustomCategory ? '__CUSTOM__' : category}
                      onChange={(e) => {
                        if (e.target.value === '__CUSTOM__') {
                          setIsCustomCategory(true);
                          setCategory('__CUSTOM__');
                        } else {
                          setIsCustomCategory(false);
                          setCategory(e.target.value);
                        }
                      }}
                      className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                    >
                      <option value="Crafts">Crafts & Pottery</option>
                      <option value="Wellness">Herbal & Wellness</option>
                      <option value="Culinary">Culinary & Spices</option>
                      <option value="Art">Textile & Handloom</option>
                      <option value="__CUSTOM__">{t('vendorServices.customCategory', 'Custom / Other')}...</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#4F5E51] block mb-1">{t('vendorServices.priceLabel', 'Price per Person (₹)')} *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                    />
                  </div>
                </div>

                {isCustomCategory && (
                  <div className="p-3 bg-[#F7F2E9]/40 rounded-xl border border-[#E5DAC8] space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-[#541B27] text-[11px] block">
                        {t('vendorServices.customCategoryLabel', 'Custom Category Name')} *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomCategory(false);
                          setCategory('Crafts');
                        }}
                        className="text-[10px] text-gray-500 hover:text-gray-700 cursor-pointer"
                      >
                        {t('vendorServices.close', 'Cancel')}
                      </button>
                    </div>
                    <input
                      type="text"
                      required={isCustomCategory}
                      placeholder="e.g. Woodcarving, Natural Dyeing, Bonsai..."
                      value={customCategoryName}
                      onChange={(e) => setCustomCategoryName(e.target.value)}
                      className="w-full p-2 rounded-lg border border-[#E5DAC8] bg-white text-[#252321] text-xs focus:ring-1 focus:ring-[#541B27]"
                    />
                  </div>
                )}

                {/* Subcategory Selection / Creation */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-[#4F5E51] block">{t('vendorServices.subcategoryLabel', 'Subcategory / Specialization')}</label>
                    {!isNewSubcategory && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewSubcategory(true);
                          setSubcategory('__NEW__');
                        }}
                        className="text-[10px] font-semibold text-[#541B27] hover:underline cursor-pointer"
                      >
                        {t('vendorServices.newSubcategory', '+ Add New Subcategory')}
                      </button>
                    )}
                  </div>
                  {!isNewSubcategory ? (
                    <select
                      value={subcategory}
                      onChange={(e) => {
                        if (e.target.value === '__NEW__') {
                          setIsNewSubcategory(true);
                        } else {
                          setSubcategory(e.target.value);
                        }
                      }}
                      className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                    >
                      <option value="">Select Subcategory (None)</option>
                      {subcategories.map((sc) => (
                        <option key={sc.id} value={sc.name}>
                          {sc.name}
                        </option>
                      ))}
                      <option value="__NEW__">+ Create New Subcategory...</option>
                    </select>
                  ) : (
                    <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E5DAC8] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="font-semibold text-[#541B27] text-[11px] block">
                          {t('vendorServices.newSubcategoryNameLabel', 'New Subcategory Name')}
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewSubcategory(false);
                            setSubcategory('');
                          }}
                          className="text-[10px] text-gray-500 hover:text-gray-700 cursor-pointer"
                        >
                          {t('vendorServices.close', 'Cancel')}
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Deep Tissue, Academic Coaching, Pottery Wheel..."
                          value={newSubcategoryName}
                          onChange={(e) => setNewSubcategoryName(e.target.value)}
                          className="min-w-0 flex-1 p-2 rounded-lg border border-[#E5DAC8] bg-white text-[#252321] text-xs focus:ring-1 focus:ring-[#541B27]"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            if (!newSubcategoryName.trim()) return;
                            try {
                              const res = await createVendorServiceSubcategory({
                                name: newSubcategoryName.trim(),
                                category: category === '__CUSTOM__' ? customCategoryName || 'Crafts' : category,
                              });
                              await refetchSubcategories();
                              setSubcategory(res.name);
                              setIsNewSubcategory(false);
                              setNewSubcategoryName('');
                              toast.showToast(`Subcategory "${res.name}" created!`, 'success');
                            } catch (err: any) {
                              toast.showToast(err?.message || 'Failed to create subcategory.', 'error');
                            }
                          }}
                          className="px-3 py-1.5 bg-[#541B27] text-white text-xs font-semibold rounded-lg hover:bg-[#4A101E] cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#4F5E51] block mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                />
              </div>

              {/* Service Location: State, District, Place */}
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DAC8] space-y-2">
                <label className="font-semibold text-[#252321] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#541B27]" />
                  <span>Service Location *</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-medium text-[#6A635B] block mb-1">State</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kerala"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full p-2 rounded-lg border border-[#E5DAC8] bg-white text-[#252321] text-xs focus:ring-1 focus:ring-[#541B27]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-[#6A635B] block mb-1">District / City</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ernakulam"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full p-2 rounded-lg border border-[#E5DAC8] bg-white text-[#252321] text-xs focus:ring-1 focus:ring-[#541B27]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-[#6A635B] block mb-1">Place / Locality</label>
                    <input
                      type="text"
                      placeholder="e.g. Pallimukku"
                      value={place}
                      onChange={(e) => setPlace(e.target.value)}
                      className="w-full p-2 rounded-lg border border-[#E5DAC8] bg-white text-[#252321] text-xs focus:ring-1 focus:ring-[#541B27]"
                    />
                  </div>
                </div>
              </div>

              {/* Service Images (Gallery + Mobile Camera) */}
              <div className="space-y-2">
                <label className="font-semibold text-[#4F5E51] block">Service Images</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center justify-center gap-1.5 w-full p-2.5 rounded-xl border border-dashed border-[#541B27] bg-[#FAF7F2] text-[#541B27] font-semibold hover:bg-emerald-50 cursor-pointer transition-colors">
                    {isUploadingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{isUploadingImage ? t('vendorServices.imageUploading', 'Uploading...') : 'Upload Images'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={isUploadingImage}
                      onChange={handleImageFileChange}
                    />
                  </label>
                  <label className="flex items-center justify-center gap-1.5 w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-white text-[#252321] font-semibold hover:bg-[#FAF7F2] cursor-pointer transition-colors">
                    <Camera className="w-4 h-4 text-[#541B27]" />
                    <span>Take Photo (Camera)</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      disabled={isUploadingImage}
                      onChange={handleImageFileChange}
                    />
                  </label>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                    {images.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative aspect-square rounded-xl overflow-hidden border border-[#E5DAC8] bg-[#FAF7F2]">
                        <img src={url} alt={`Service ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-red-600 transition-colors cursor-pointer"
                          title="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="font-semibold text-[#4F5E51] block mb-1">Description (Service Details & Pricing) *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe what kind of service you provide, packages, and pricing details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsServiceModalOpen(false)}
                >
                  {t('vendorServices.close', 'Cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={serviceMutation.isPending}
                >
                  {serviceMutation.isPending ? t('vendorServices.savingService', 'Saving...') : t('vendorServices.saveService', 'Save Service')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4 border border-[#E5DAC8] shadow-xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between gap-2 border-b border-[#FAF7F2] pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#252321]">
                  {t('vendorServices.bookingDetails', 'Booking Details')}
                </h3>
                <p className="font-mono text-xs text-[#541B27]">#{selectedBooking.booking_ref}</p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 rounded-lg text-[#8E9B90] hover:text-[#252321] hover:bg-[#FAF7F2] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#FAF7F2] rounded-xl space-y-2 border border-[#EAE5DB]">
                <p className="font-semibold text-[#252321] text-sm">{selectedBooking.service_title}</p>
                <div className="grid gap-1.5 text-[#506052]">
                  <p className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#541B27] shrink-0" />
                    <span className="font-medium text-[#252321]">{selectedBooking.customer_name}</span>
                  </p>
                  <a className="flex items-center gap-2 text-[#541B27] hover:underline break-all" href={`mailto:${selectedBooking.customer_email}`}>
                    <Mail className="w-3.5 h-3.5 text-[#541B27] shrink-0" />
                    {selectedBooking.customer_email}
                  </a>
                  {selectedBooking.customer_phone && (
                    <a className="flex items-center gap-2 text-[#541B27] hover:underline" href={`tel:${selectedBooking.customer_phone}`}>
                      <Phone className="w-3.5 h-3.5 text-[#541B27] shrink-0" />
                      {selectedBooking.customer_phone}
                    </a>
                  )}
                  <p className="flex items-center gap-2 text-[#6A635B]">
                    <Calendar className="w-3.5 h-3.5 text-[#8E9B90] shrink-0" />
                    {selectedBooking.preferred_date} at {selectedBooking.preferred_time}
                  </p>
                </div>
              </div>

              {selectedBooking.notes && (
                <div>
                  <span className="font-semibold text-[#4F5E51] block mb-1">{t('vendorServices.customerSpecialRequests', 'Customer Special Requests:')}</span>
                  <p className="p-2.5 bg-white border border-[#EAE5DB] rounded-xl text-[#6A635B]">
                    {selectedBooking.notes}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="font-semibold text-[#4F5E51]">{t('vendorServices.statusLabel', 'Status:')}</span>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase bg-[#F7F2E9] text-[#541B27]">
                  {selectedBooking.status}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
              {selectedBooking.status !== 'confirmed' && selectedBooking.status !== 'completed' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => bookingStatusMutation.mutate({ id: selectedBooking.id, status: 'CONFIRMED' })}
                >
                  {t('vendorServices.confirmBooking', 'Confirm Booking')}
                </Button>
              )}
              {selectedBooking.status === 'confirmed' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => bookingStatusMutation.mutate({ id: selectedBooking.id, status: 'COMPLETED' })}
                >
                  {t('vendorServices.markCompleted', 'Mark Completed')}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedBooking(null)}
              >
                {t('vendorServices.close', 'Close')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Vendor Orders & Bookings Subscription Modal */}
      <SubscriptionModal
        isOpen={showVendorSubModal}
        onClose={() => setShowVendorSubModal(false)}
        planType="VENDOR_ORDERS_BOOKINGS"
        onSubscribed={() => {
          setShowVendorSubModal(false);
          void queryClient.invalidateQueries({ queryKey: ['vendor-service-bookings'] });
          void queryClient.invalidateQueries({ queryKey: ['subscription-entitlement', 'vendor'] });
          toast.showToast('Unlimited Orders & Bookings Access activated!', 'success');
        }}
      />
    </div>
  );
};

export default VendorServicesPage;
