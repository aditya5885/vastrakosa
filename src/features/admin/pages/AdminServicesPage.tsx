import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Sparkles,
  Plus,
  Search,
  Edit2,
  Trash2,
  Power,
  Upload,
  Camera,
  Loader2,
  MapPin,
  Phone,
  Store,
  X,
} from 'lucide-react';
import { axiosClient } from '../../../api/client';
import { useToast } from '../../../components/vendor/Toast';
import { PageHeader } from '../../../components/vendor/PageHeader';
import { ConfirmDialog } from '../../../components/vendor/ConfirmDialog';
import { formatRupees } from '../../../utils/currency';

interface ServiceItem {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  description: string;
  category: string;
  phone?: string | null;
  price: number;
  price_num?: number;
  price_display?: string;
  price_paise: number;
  duration_min?: number;
  image: string;
  images?: string[];
  state?: string | null;
  district?: string | null;
  place?: string | null;
  location?: string | null;
  is_active: boolean;
  features?: string[];
  vendor_id?: string | null;
  vendor_name?: string | null;
  is_vendor_created?: boolean;
  created_at: string;
  updated_at: string;
}

export const AdminServicesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form State (only requested fields: title, description, category, phone, price, images, location)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Wellness',
    phone: '',
    price: 999,
    images: [] as string[],
    state: 'Kerala',
    district: '',
    place: '',
    is_active: true,
  });

  const DEFAULT_SERVICE_CATEGORIES = [
    { value: 'Wellness', label: 'Wellness & Spa' },
    { value: 'Home Care', label: 'Home Eco-Care' },
    { value: 'Crafts', label: 'Curated Crafts' },
    { value: 'Education', label: 'Education & Tutoring' },
    { value: 'Personal Care', label: 'Personal Care' },
  ];

  const [serviceCategories, setServiceCategories] = useState<Array<{ value: string; label: string }>>(() => {
    try {
      const saved = localStorage.getItem('cf_service_categories');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_SERVICE_CATEGORIES;
  });

  const [isAddingServiceCat, setIsAddingServiceCat] = useState(false);
  const [newServiceCatName, setNewServiceCatName] = useState('');

  const handleAddServiceCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newServiceCatName.trim();
    if (!trimmed) return;
    const exists = serviceCategories.some(
      (c) => c.value.toLowerCase() === trimmed.toLowerCase() || c.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setFormData((prev) => ({ ...prev, category: trimmed }));
      setIsAddingServiceCat(false);
      setNewServiceCatName('');
      return;
    }
    const updated = [...serviceCategories, { value: trimmed, label: trimmed }];
    setServiceCategories(updated);
    try {
      localStorage.setItem('cf_service_categories', JSON.stringify(updated));
    } catch {}
    setFormData((prev) => ({ ...prev, category: trimmed }));
    showToast(`Category "${trimmed}" added!`, 'success');
    setIsAddingServiceCat(false);
    setNewServiceCatName('');
  };

  // Fetch Services
  const { data, isLoading } = useQuery<{ results: ServiceItem[]; total: number }>({
    queryKey: ['admin-services', statusFilter, categoryFilter, searchTerm],
    queryFn: async () => {
      const res = await axiosClient.get('/api/v1/admin/services/', {
        params: {
          status: statusFilter !== 'all' ? statusFilter : undefined,
          category: categoryFilter !== 'all' ? categoryFilter : undefined,
          search: searchTerm.trim() || undefined,
        },
      });
      return res.data;
    },
  });

  const services = useMemo(() => data?.results || [], [data]);

  const categoriesList = useMemo(() => {
    const set = new Set<string>(['Wellness', 'Home Care', 'Crafts', 'Education', 'Care']);
    services.forEach((s) => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [services]);

  const handleOpenCreate = () => {
    setEditingService(null);
    setFormData({
      title: '',
      description: '',
      category: 'Wellness',
      phone: '',
      price: 999,
      images: [],
      state: 'Kerala',
      district: '',
      place: '',
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: ServiceItem) => {
    setEditingService(s);
    const parsedPrice = typeof s.price === 'number' && !isNaN(s.price)
      ? s.price
      : (s.price_num || Number(String(s.price).replace(/[^\d.]/g, '')) || 499);
    const existingImages = Array.isArray(s.images) && s.images.length > 0
      ? s.images
      : (s.image ? [s.image] : []);
    setFormData({
      title: s.title,
      description: s.description,
      category: s.category || 'Wellness',
      phone: s.phone || '',
      price: parsedPrice,
      images: existingImages,
      state: s.state || '',
      district: s.district || '',
      place: s.place || '',
      is_active: s.is_active,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const form = new FormData();
        form.append('file', file);
        const res = await axiosClient.post('/api/v1/upload/', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data?.url) uploadedUrls.push(res.data.url);
      }
      if (uploadedUrls.length > 0) {
        setFormData((prev) => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
        showToast(`${uploadedUrls.length} image(s) uploaded successfully!`, 'success');
      }
    } catch {
      showToast('Failed to upload image. Please try again.', 'error');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  // Mutation: Save Service (Create or Update)
  const saveMutation = useMutation({
    mutationFn: async () => {
      const numericPrice = Number(formData.price) || 0;
      const cleanState = formData.state.trim();
      const cleanDistrict = formData.district.trim();
      const cleanPlace = formData.place.trim();
      const computedLocation = [cleanPlace, cleanDistrict, cleanState].filter(Boolean).join(', ');

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        phone: formData.phone.trim() || undefined,
        price: numericPrice,
        price_paise: Math.round(numericPrice * 100),
        images: formData.images,
        image: formData.images[0] || undefined,
        state: cleanState || undefined,
        district: cleanDistrict || undefined,
        place: cleanPlace || undefined,
        location: computedLocation || undefined,
        is_active: formData.is_active,
      };

      if (editingService) {
        return axiosClient.patch(`/api/v1/admin/services/${editingService.id}/`, payload);
      } else {
        return axiosClient.post('/api/v1/admin/services/', payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
      window.dispatchEvent(new CustomEvent('cf_services_updated'));
      setIsModalOpen(false);
      showToast(editingService ? 'Service updated successfully!' : 'Service created successfully!', 'success');
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Error saving service.', 'error');
    },
  });

  // Mutation: Toggle Active Status
  const toggleMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      return axiosClient.patch(`/api/v1/admin/services/${id}/`, { is_active });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
      window.dispatchEvent(new CustomEvent('cf_services_updated'));
      showToast('Service status updated.', 'success');
    },
  });

  // Mutation: Delete Service
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return axiosClient.delete(`/api/v1/admin/services/${id}/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
      window.dispatchEvent(new CustomEvent('cf_services_updated'));
      setDeleteTarget(null);
      showToast('Service deleted successfully.', 'info');
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Error deleting service.', 'error');
    },
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Services Management"
        description="Dedicated catalog for professional artisan, wellness, therapy, and cleaning services. Completely separated from physical product categories."
        actions={
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#541B27] hover:bg-[#4A101E] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Service</span>
          </button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-[#EAE5DB] p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#8E9B90] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search services by title, category..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAE5DB] bg-[#FAF7F2]/60 text-xs sm:text-sm text-[#252321] placeholder-[#8E9B90] focus:outline-none focus:ring-2 focus:ring-[#541B27] focus:bg-white transition-all"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-[#EAE5DB] bg-white text-xs sm:text-sm text-[#252321] focus:outline-none focus:ring-2 focus:ring-[#541B27] cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#EAE5DB] bg-white text-xs sm:text-sm text-[#252321] focus:outline-none focus:ring-2 focus:ring-[#541B27] cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categoriesList.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Services List / Table */}
      <div className="bg-white rounded-2xl border border-[#EAE5DB] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-[#6A635B] text-xs">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#541B27]" />
            Loading services catalog...
          </div>
        ) : services.length === 0 ? (
          <div className="py-16 text-center text-[#6A635B] space-y-2">
            <Sparkles className="w-8 h-8 text-[#8E9B90] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#252321]">No services found</p>
            <p className="text-xs text-[#8E9B90]">
              {searchTerm || statusFilter !== 'all' ? 'Try adjusting your search or filters.' : 'Click "Add New Service" to create your first service.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
              <thead className="bg-[#FAF7F2] text-[#6A635B] font-semibold uppercase tracking-wider text-[11px] border-b border-[#EAE5DB]">
                <tr>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Provider</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Location & Phone</th>
                  <th className="px-4 py-3.5">Pricing</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5DB]">
                {services.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAF7F2]/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={s.image}
                          alt={s.title}
                          className="w-12 h-12 rounded-xl object-cover bg-gray-100 border border-[#EAE5DB] shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80';
                          }}
                        />
                        <div>
                          <p className="font-semibold text-[#252321]">{s.title}</p>
                          <p className="text-[11px] text-[#8E9B90] line-clamp-1">{s.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[#6A635B] whitespace-nowrap">
                      {s.vendor_name ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-[#541B27] border border-emerald-200">
                          <Store className="w-3.5 h-3.5 text-[#541B27]" />
                          <span>{s.vendor_name}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600">
                          Platform Direct
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-[#6A635B]">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F7F2E9] text-[#541B27]">
                        {s.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-[#6A635B]">
                      <div className="space-y-0.5 text-xs">
                        {s.location ? (
                          <div className="flex items-center gap-1 text-[#252321]">
                            <MapPin className="w-3.5 h-3.5 text-[#541B27] shrink-0" />
                            <span className="line-clamp-1">{s.location}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#8E9B90]">—</span>
                        )}
                        {s.phone && (
                          <div className="flex items-center gap-1 text-[11px] text-[#6A635B]">
                            <Phone className="w-3 h-3 text-[#8E9B90] shrink-0" />
                            <span>{s.phone}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-bold text-[#252321] whitespace-nowrap">
                      {formatRupees(
                        typeof s.price === 'number' && !isNaN(s.price)
                          ? s.price
                          : (s.price_num || Number(String(s.price).replace(/[^\d.]/g, '')) || 0)
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleMutation.mutate({ id: s.id, is_active: !s.is_active })}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          s.is_active
                            ? 'bg-[#F7F2E9] text-[#541B27] hover:bg-[#d8e6d8]'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{s.is_active ? 'Active' : 'Inactive'}</span>
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(s)}
                          className="p-1.5 hover:bg-[#EAE5DB] text-[#541B27] rounded-lg transition-colors cursor-pointer"
                          title="Edit Service"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition-colors cursor-pointer"
                          title="Delete Service"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-4 sm:p-6 shadow-2xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE5DB]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#541B27]" />
                <h3 className="font-serif font-bold text-lg text-[#252321]">
                  {editingService ? 'Edit Service' : 'Create New Service'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-[#8E9B90] hover:text-[#252321] rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="space-y-4 text-xs sm:text-sm"
            >
              <div>
                <label className="block font-semibold text-[#252321] mb-1">Service Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Therapeutic Herbal Scalp Massage"
                  className="w-full px-3.5 py-2 border border-[#EAE5DB] rounded-xl focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-[#252321]">Category *</label>
                  <button
                    type="button"
                    onClick={() => setIsAddingServiceCat((v) => !v)}
                    className="text-xs font-semibold text-[#541B27] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    {isAddingServiceCat ? 'Cancel' : 'New Category'}
                  </button>
                </div>

                {isAddingServiceCat && (
                  <div className="flex items-center gap-1.5 mb-2 p-1.5 bg-[#FAF7F2] border border-[#EAE5DB] rounded-lg animate-fadeIn">
                    <input
                      type="text"
                      autoFocus
                      value={newServiceCatName}
                      onChange={(e) => setNewServiceCatName(e.target.value)}
                      placeholder="e.g. Ayurvedic Care"
                      className="min-w-0 flex-1 px-2.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-[#541B27] focus:outline-none bg-white"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddServiceCategory(e);
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleAddServiceCategory}
                      disabled={!newServiceCatName.trim()}
                      className="px-2.5 py-1 bg-[#541B27] text-white text-xs font-semibold rounded hover:bg-[#233B28] disabled:opacity-50 whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                )}

                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2 border border-[#EAE5DB] rounded-xl focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                >
                  {serviceCategories.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#252321] mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 border border-[#EAE5DB] rounded-xl focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#252321] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3.5 py-2 border border-[#EAE5DB] rounded-xl focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                  />
                </div>
              </div>

              {/* Location: State, District, Place */}
              <div className="space-y-2 p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE5DB]">
                <label className="block font-semibold text-[#252321] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#541B27]" />
                  <span>Service Location *</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#6A635B] mb-1">State</label>
                    <input
                      type="text"
                      required
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="e.g. Kerala"
                      className="w-full px-3 py-2 border border-[#EAE5DB] rounded-xl bg-white text-xs focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#6A635B] mb-1">District / City</label>
                    <input
                      type="text"
                      required
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      placeholder="e.g. Ernakulam"
                      className="w-full px-3 py-2 border border-[#EAE5DB] rounded-xl bg-white text-xs focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#6A635B] mb-1">Place / Locality</label>
                    <input
                      type="text"
                      value={formData.place}
                      onChange={(e) => setFormData({ ...formData, place: e.target.value })}
                      placeholder="e.g. Pallimukku"
                      className="w-full px-3 py-2 border border-[#EAE5DB] rounded-xl bg-white text-xs focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Service Images (Gallery Upload + Mobile Camera) */}
              <div className="space-y-2">
                <label className="block font-semibold text-[#252321]">Service Images</label>
                <div className="flex flex-wrap gap-2">
                  <label className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-[#F7F2E9] hover:bg-[#d8e6d8] text-[#541B27] rounded-xl text-xs font-semibold cursor-pointer transition-colors border border-[#E5DAC8]">
                    {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Images'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingImage}
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <label className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white hover:bg-[#FAF7F2] text-[#252321] rounded-xl text-xs font-semibold cursor-pointer transition-colors border border-[#E5DAC8]">
                    <Camera className="w-4 h-4 text-[#541B27]" />
                    <span>Take Photo (Camera)</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      disabled={uploadingImage}
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {formData.images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                    {formData.images.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative group aspect-square rounded-xl overflow-hidden border border-[#EAE5DB] bg-[#FAF7F2]">
                        <img src={url} alt={`Service ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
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
                <label className="block font-semibold text-[#252321] mb-1">Description (Service Details & Pricing) *</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what kind of service you provide, packages, and pricing details..."
                  className="w-full px-3.5 py-2 border border-[#EAE5DB] rounded-xl focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="service-is-active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded border-[#EAE5DB] text-[#541B27] focus:ring-[#541B27] h-4 w-4"
                />
                <label htmlFor="service-is-active" className="text-xs font-semibold text-[#252321] cursor-pointer">
                  Service is Active and visible on the customer storefront
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EAE5DB]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#EAE5DB] text-[#6A635B] rounded-xl hover:bg-[#FAF7F2] font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="px-5 py-2 bg-[#541B27] hover:bg-[#4A101E] disabled:bg-[#8F9E8F] text-white rounded-xl font-semibold transition-colors cursor-pointer inline-flex items-center gap-2"
                >
                  {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingService ? 'Update Service' : 'Save Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <ConfirmDialog
          isOpen={true}
          title="Delete Service"
          message={`Are you sure you want to delete "${deleteTarget.title}"? This will permanently remove the service from the database and storefront.`}
          confirmText="Delete Service"
          isDanger={true}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default AdminServicesPage;
