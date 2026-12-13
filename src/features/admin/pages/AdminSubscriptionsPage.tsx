import React, { useState, useEffect } from 'react';
import {
  Zap,
  Store,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Search,
  RefreshCw,
  Save,
  ShieldCheck,
  Edit3,
  XCircle,
  Sparkles,
  ShoppingBag,
  Info,
  RotateCcw,
  PlusCircle,
  UserCheck,
} from 'lucide-react';
import { useAdminSubscriptions, type VendorSubscriptionStat } from '../hooks/useAdminSubscriptions';
import { formatRupees } from '../../../utils/currency';
import { useToast } from '../../../components/vendor/Toast';
import { Button } from '../../../components/ui/Button';

export const AdminSubscriptionsPage: React.FC = () => {
  const { showToast } = useToast();
  const {
    overview,
    isLoading,
    isError,
    refetch,
    isRefetching,
    updateSettings,
    isUpdatingSettings,
    updateVendorQuota,
    isUpdatingVendorQuota,
    resetCustomerTrial,
    isResettingCustomerTrial,
    simulateVendorSale,
    simulateQuotaReached,
    resetVendorSales,
  } = useAdminSubscriptions();

  // Settings Form State
  const [freeSalesLimit, setFreeSalesLimit] = useState<number>(3);
  const [customerViewsLimit, setCustomerViewsLimit] = useState<number>(3);
  const [customerPlanPrice, setCustomerPlanPrice] = useState<number>(199);
  const [vendorPlanPrice, setVendorPlanPrice] = useState<number>(499);

  // Table filter & search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'free_tier' | 'limit_reached' | 'active'>('all');

  // Custom Quota Modal state
  const [selectedVendorForQuota, setSelectedVendorForQuota] = useState<VendorSubscriptionStat | null>(null);
  const [customQuotaInput, setCustomQuotaInput] = useState<number>(3);
  const [actionInProgressVendorId, setActionInProgressVendorId] = useState<string | null>(null);

  // Populate local form state when backend settings arrive
  useEffect(() => {
    if (overview?.settings) {
      setFreeSalesLimit(overview.settings.free_sales_count_limit);
      setCustomerViewsLimit(overview.settings.customer_free_views_limit);
      setCustomerPlanPrice(overview.settings.customer_plan_price);
      setVendorPlanPrice(overview.settings.vendor_plan_price);
    }
  }, [overview?.settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings({
        free_sales_count_limit: Number(freeSalesLimit),
        customer_free_views_limit: Number(customerViewsLimit),
        customer_plan_price: Number(customerPlanPrice),
        vendor_plan_price: Number(vendorPlanPrice),
      });
      showToast('Subscription settings & limits saved successfully. Quota is now live!', 'success');
      window.dispatchEvent(new CustomEvent('cf_subscription_updated'));
      try {
        localStorage.setItem('cf_subscription_last_updated', Date.now().toString());
      } catch {}
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save settings.', 'error');
    }
  };

  const handleResetCustomerTrial = async () => {
    if (!window.confirm('Reset all customer demo subscriptions and free contact views? This clears active customer trials and sets view count to 0 so you can test the free views limit again.')) {
      return;
    }
    try {
      const res = await resetCustomerTrial();
      showToast(res?.message || 'All customer views reset to 0 and demo subscriptions cleared.', 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to reset customer trials.', 'error');
    }
  };

  const handleSimulateSale = async (vendor: VendorSubscriptionStat) => {
    setActionInProgressVendorId(vendor.id);
    try {
      const res = await simulateVendorSale(vendor.id);
      showToast(res.message || `+1 demo sale added for ${vendor.store_name}. Total sales: ${res.total_sales_count}`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to simulate sale.', 'error');
    } finally {
      setActionInProgressVendorId(null);
    }
  };

  const handleSimulateQuotaReached = async (vendor: VendorSubscriptionStat) => {
    setActionInProgressVendorId(vendor.id);
    try {
      const res = await simulateQuotaReached(vendor.id);
      showToast(res.message || `Sales quota reached (${res.total_sales_count} of ${res.free_sales_limit}) for ${vendor.store_name}.`, 'warning');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to simulate quota reached.', 'error');
    } finally {
      setActionInProgressVendorId(null);
    }
  };

  const handleResetVendorSales = async (vendor: VendorSubscriptionStat) => {
    setActionInProgressVendorId(vendor.id);
    try {
      const res = await resetVendorSales(vendor.id);
      showToast(res.message || `Sales count for ${vendor.store_name} reset to 0.`, 'info');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to reset sales.', 'error');
    } finally {
      setActionInProgressVendorId(null);
    }
  };

  const handleOpenQuotaModal = (vendor: VendorSubscriptionStat) => {
    setSelectedVendorForQuota(vendor);
    setCustomQuotaInput(vendor.free_sales_limit);
  };

  const handleSaveCustomQuota = async () => {
    if (!selectedVendorForQuota) return;
    try {
      await updateVendorQuota({
        vendorId: selectedVendorForQuota.id,
        custom_free_sales_limit: Number(customQuotaInput),
      });
      showToast(`Custom free sales quota of ${customQuotaInput} set for ${selectedVendorForQuota.store_name}.`, 'success');
      setSelectedVendorForQuota(null);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update vendor quota.', 'error');
    }
  };

  const handleResetToDefaultQuota = async () => {
    if (!selectedVendorForQuota) return;
    try {
      await updateVendorQuota({
        vendorId: selectedVendorForQuota.id,
        custom_free_sales_limit: null,
      });
      showToast(`Reset ${selectedVendorForQuota.store_name} to global default quota (${freeSalesLimit} sales).`, 'success');
      setSelectedVendorForQuota(null);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to reset quota.', 'error');
    }
  };

  const handleGrantSubscription = async (vendor: VendorSubscriptionStat) => {
    try {
      await updateVendorQuota({
        vendorId: vendor.id,
        grant_subscription: true,
        subscription_days: 30,
      });
      showToast(`30-day active subscription granted to ${vendor.store_name}!`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to grant subscription.', 'error');
    }
  };

  const handleRevokeSubscription = async (vendor: VendorSubscriptionStat) => {
    if (!window.confirm(`Revoke active subscription for ${vendor.store_name}? They will return to the free sales quota.`)) {
      return;
    }
    try {
      await updateVendorQuota({
        vendorId: vendor.id,
        revoke_subscription: true,
      });
      showToast(`Subscription revoked for ${vendor.store_name}.`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to revoke subscription.', 'error');
    }
  };

  // Filter vendors
  const filteredVendors = (overview?.vendors || []).filter((v) => {
    const matchesSearch =
      v.store_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.legal_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.email && v.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (v.phone && v.phone.includes(searchQuery));

    if (!matchesSearch) return false;

    if (statusFilter === 'active') return v.has_active_subscription;
    if (statusFilter === 'limit_reached') return v.subscription_status === 'limit_reached';
    if (statusFilter === 'free_tier') return v.subscription_status === 'free_tier';

    return true;
  });

  const metrics = overview?.metrics || {
    total_vendors: 0,
    active_subscribers_count: 0,
    free_tier_vendors_count: 0,
    limit_reached_vendors_count: 0,
    total_customer_vendor_views: 0,
    total_vendor_order_views: 0,
  };

  return (
    <div className="space-y-8 max-w-[1440px] mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7F2E9] text-[#541B27] text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Super Admin Monetization & Governance</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#252321] tracking-tight">
            Vendor Subscriptions & Quota Management
          </h1>
          <p className="text-xs sm:text-sm text-[#6A635B] mt-1">
            Configure free vendor sales allowances, view count quotas, and monitor artisan subscription conversions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? 'animate-spin' : ''}`} />}
            className="border-[#E5DAC8] text-[#4F6151] hover:bg-[#FAF7F2]"
          >
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Top KPI Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Total Vendors */}
        <div className="bg-white rounded-3xl p-5 border border-[#EAE5DB] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#8E9B90]">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Vendors</span>
            <div className="w-8 h-8 rounded-xl bg-[#FAF7F2] border border-[#EAE5DB] flex items-center justify-center text-[#541B27]">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-serif font-bold text-[#252321]">
            {metrics.total_vendors}
          </div>
          <p className="text-[11px] text-[#6A635B]">
            Registered & onboarded manufacturer sellers
          </p>
        </div>

        {/* Customer Detail Views Count */}
        <div className="bg-white rounded-3xl p-5 border border-[#EAE5DB] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#8E9B90]">
            <span className="text-xs font-semibold uppercase tracking-wider">Detail Views Count</span>
            <div className="w-8 h-8 rounded-xl bg-[#EBF5FB] border border-[#D4E6F1] flex items-center justify-center text-[#2980B9]">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-serif font-bold text-[#252321]">
            {metrics.total_customer_vendor_views}
          </div>
          <p className="text-[11px] text-[#6A635B]">
            Customer views of vendor contact details
          </p>
        </div>

        {/* Active Paid Subscribers */}
        <div className="bg-white rounded-3xl p-5 border border-[#EAE5DB] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#8E9B90]">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Subscribers</span>
            <div className="w-8 h-8 rounded-xl bg-[#F7F2E9] border border-[#E5DAC8] flex items-center justify-center text-[#541B27]">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-serif font-bold text-[#541B27]">
            {metrics.active_subscribers_count}
          </div>
          <p className="text-[11px] text-[#6A635B]">
            Unlimited orders plan ({formatRupees(metrics.active_subscribers_count * vendorPlanPrice)}/mo MRR)
          </p>
        </div>

        {/* Quota Reached / Needs Subscription */}
        <div className="bg-white rounded-3xl p-5 border border-[#EAE5DB] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#8E9B90]">
            <span className="text-xs font-semibold uppercase tracking-wider">Free Quota Reached</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFF8EB] border border-[#FDE68A] flex items-center justify-center text-[#B45309]">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-serif font-bold text-[#B45309]">
            {metrics.limit_reached_vendors_count}
          </div>
          <p className="text-[11px] text-[#6A635B]">
            Exhausted free sales · Prompted to subscribe
          </p>
        </div>

      </div>

      {/* ===================================================================== */}
      {/* SECTION 1: GLOBAL SUBSCRIPTION PRICING & FREE SALES QUOTA CONFIG      */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE5DB] shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#FAF7F2] pb-4">
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[#252321]">
              Platform Subscription Pricing & Global Sales Quota
            </h2>
            <p className="text-xs text-[#6A635B] mt-0.5">
              Set the number of free sales allowed for vendors before subscription is enforced, plus retail subscription prices.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Global Free Sales Count for Vendor */}
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE5DB] space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#252321] uppercase tracking-wider block">
                  Free Sales Quota
                </label>
                <span className="text-[10px] font-semibold bg-[#541B27] text-white px-2 py-0.5 rounded-full">
                  Vendor Free Tier
                </span>
              </div>
              <p className="text-[11px] text-[#6A635B]">
                Total sales/orders allowed for free before vendor must subscribe.
              </p>
              <div className="relative mt-2">
                <input
                  type="number"
                  min="0"
                  max="10000"
                  value={freeSalesLimit}
                  onChange={(e) => setFreeSalesLimit(Math.max(0, parseInt(e.target.value) || 0))}
                  required
                  className="w-full text-base font-bold text-[#252321] px-3.5 py-2 rounded-xl border border-[#E5DAC8] bg-white focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-[#8E9B90] font-medium pointer-events-none">
                  orders
                </span>
              </div>
            </div>

            {/* Vendor Monthly Subscription Price */}
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE5DB] space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#252321] uppercase tracking-wider block">
                  Vendor Plan Price
                </label>
                <span className="text-[10px] font-semibold bg-[#582BE8] text-white px-2 py-0.5 rounded-full">
                  Monthly
                </span>
              </div>
              <p className="text-[11px] text-[#6A635B]">
                Monthly charge for unlimited orders, bookings, and customer delivery details.
              </p>
              <div className="relative mt-2">
                <span className="absolute left-3.5 top-2.5 text-sm font-bold text-[#8E9B90] pointer-events-none">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  max="100000"
                  value={vendorPlanPrice}
                  onChange={(e) => setVendorPlanPrice(Math.max(0, parseInt(e.target.value) || 0))}
                  required
                  className="w-full text-base font-bold text-[#252321] pl-8 pr-16 py-2 rounded-xl border border-[#E5DAC8] bg-white focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-[#8E9B90] font-medium pointer-events-none">
                  / month
                </span>
              </div>
            </div>

            {/* Customer Detail Views Price */}
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE5DB] space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#252321] uppercase tracking-wider block">
                  Customer Plan Price
                </label>
                <span className="text-[10px] font-semibold bg-[#2980B9] text-white px-2 py-0.5 rounded-full">
                  Buyer Access
                </span>
              </div>
              <p className="text-[11px] text-[#6A635B]">
                Price for customers to view unlimited vendor phone & email details.
              </p>
              <div className="relative mt-2">
                <span className="absolute left-3.5 top-2.5 text-sm font-bold text-[#8E9B90] pointer-events-none">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  max="50000"
                  value={customerPlanPrice}
                  onChange={(e) => setCustomerPlanPrice(Math.max(0, parseInt(e.target.value) || 0))}
                  required
                  className="w-full text-base font-bold text-[#252321] pl-8 pr-16 py-2 rounded-xl border border-[#E5DAC8] bg-white focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-[#8E9B90] font-medium pointer-events-none">
                  / month
                </span>
              </div>
            </div>

            {/* Customer Free Detail Views Quota */}
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE5DB] space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#252321] uppercase tracking-wider block">
                  Customer Free Views
                </label>
                <span className="text-[10px] font-semibold bg-[#6A635B] text-white px-2 py-0.5 rounded-full">
                  Trial Quota
                </span>
              </div>
              <p className="text-[11px] text-[#6A635B]">
                Free artisan contact views before customer is prompted to subscribe.
              </p>
              <div className="relative mt-2">
                <input
                  type="number"
                  min="0"
                  max="1000"
                  value={customerViewsLimit}
                  onChange={(e) => setCustomerViewsLimit(Math.max(0, parseInt(e.target.value) || 0))}
                  required
                  className="w-full text-base font-bold text-[#252321] px-3.5 py-2 rounded-xl border border-[#E5DAC8] bg-white focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-[#8E9B90] font-medium pointer-events-none">
                  views
                </span>
              </div>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#6A635B]">
              <Info className="w-4 h-4 text-[#541B27] flex-shrink-0" />
              <span>
                Changes take effect instantly across all seller portals and buyer storefront modals.
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isUpdatingSettings}
              loadingText="Saving..."
              leftIcon={<Save className="w-4 h-4" />}
              className="px-6 shadow-xs"
            >
              Save Configuration
            </Button>
          </div>
        </form>
      </div>

      {/* ===================================================================== */}
      {/* CUSTOMER TRIAL & FREE VIEWS RESET CARD                                */}
      {/* ===================================================================== */}
      <div className="bg-[#FAF7F2] rounded-3xl p-5 sm:p-6 border border-[#EAE5DB] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#541B27] uppercase tracking-wider">
            <UserCheck className="w-4 h-4" />
            <span>Customer Free Trial & Contact Views Testing</span>
          </div>
          <h3 className="font-serif text-base font-bold text-[#252321]">
            Customer Free Views Quota: {customerViewsLimit} Views Allowed
          </h3>
          <p className="text-xs text-[#6A635B] max-w-2xl">
            Buyers get <strong>{customerViewsLimit} free vendor contact views</strong>. After viewing {customerViewsLimit} manufacturer contacts, subsequent contacts are locked and prompt the ₹{customerPlanPrice}/mo subscription modal.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetCustomerTrial}
            isLoading={isResettingCustomerTrial}
            loadingText="Resetting..."
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            className="bg-white border-[#E5DAC8] hover:bg-[#F3ECE0] text-[#252321] text-xs font-semibold shadow-2xs"
          >
            Reset Customer Views & Demo Subs
          </Button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 2: VENDOR SALES COUNT & SUBSCRIPTION QUOTA DIRECTORY          */}
      {/* (New section in superadmin to enter vendor count & enforce subscription) */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE5DB] shadow-xs space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FAF7F2] pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#541B27] uppercase tracking-wider mb-1">
              <ShoppingBag className="w-4 h-4" />
              <span>Vendor Quota Enforcement & Directory</span>
            </div>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[#252321]">
              Vendor Sales Count & Subscription Quotas
            </h2>
            <p className="text-xs text-[#6A635B] mt-0.5">
              Review each vendor's total sales count, customize their free sales limit, and grant or revoke subscription access.
            </p>
          </div>

          {/* Quick Count Badge */}
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#EAE5DB] text-xs font-semibold text-[#252321]">
              Showing <strong className="text-[#541B27]">{filteredVendors.length}</strong> of {overview?.vendors.length || 0} vendors
            </span>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Search Bar */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#8E9B90]" />
            <input
              type="text"
              placeholder="Search store name, legal name, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:bg-white focus:ring-1 focus:ring-[#541B27] focus:outline-none transition-colors"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex-shrink-0 ${
                statusFilter === 'all'
                  ? 'bg-[#541B27] text-white shadow-xs'
                  : 'bg-[#FAF7F2] text-[#6A635B] hover:bg-[#EAE5DB]'
              }`}
            >
              All Vendors ({overview?.vendors.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('free_tier')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex-shrink-0 ${
                statusFilter === 'free_tier'
                  ? 'bg-[#541B27] text-white shadow-xs'
                  : 'bg-[#FAF7F2] text-[#6A635B] hover:bg-[#EAE5DB]'
              }`}
            >
              Within Free Quota ({metrics.free_tier_vendors_count})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('limit_reached')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex-shrink-0 ${
                statusFilter === 'limit_reached'
                  ? 'bg-[#B45309] text-white shadow-xs'
                  : 'bg-[#FAF7F2] text-[#B45309] hover:bg-[#FFF8EB]'
              }`}
            >
              Quota Reached ({metrics.limit_reached_vendors_count})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex-shrink-0 ${
                statusFilter === 'active'
                  ? 'bg-[#541B27] text-white shadow-xs'
                  : 'bg-[#FAF7F2] text-[#541B27] hover:bg-[#F7F2E9]'
              }`}
            >
              Subscribed ({metrics.active_subscribers_count})
            </button>
          </div>

        </div>

        {/* Vendors Quota Table */}
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#8E9B90] space-y-2">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#541B27]" />
            <p>Loading vendor subscription data...</p>
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-xs text-[#DC2626] bg-[#FFF8F7] border border-[#FAC7C3] rounded-2xl">
            Failed to load subscription data. Please click "Refresh Data" above to retry.
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#8E9B90] bg-[#FAF7F2] rounded-2xl border border-[#EAE5DB]">
            No vendors found matching your filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#EAE5DB]">
            <table className="w-full text-left text-xs text-[#252321]">
              <thead className="bg-[#FAF7F2] text-[11px] font-bold text-[#6A635B] uppercase tracking-wider border-b border-[#EAE5DB]">
                <tr>
                  <th className="py-3 px-4">Vendor & Store</th>
                  <th className="py-3 px-4 text-center">Total Sales</th>
                  <th className="py-3 px-4 text-center">Free Sales Quota</th>
                  <th className="py-3 px-4">Quota & Subscription Status</th>
                  <th className="py-3 px-4 text-center">Detail Views</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5DB] bg-white">
                {filteredVendors.map((v) => {
                  const percentUsed = Math.min(100, Math.round((v.total_sales_count / v.free_sales_limit) * 100));

                  return (
                    <tr key={v.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                      {/* Vendor Store & Legal Name */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-sm text-[#252321]">{v.store_name}</div>
                        <div className="text-[11px] text-[#6A635B]">{v.legal_name}</div>
                        <div className="text-[10px] text-[#8E9B90] mt-0.5">
                          {v.email} • {v.phone}
                        </div>
                      </td>

                      {/* Total Sales Count */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="font-mono text-sm font-bold text-[#252321]">
                          {v.total_sales_count}
                        </span>
                        <div className="text-[10px] text-[#8E9B90]">
                          {formatRupees(v.total_revenue)} GMV
                        </div>
                      </td>

                      {/* Free Sales Quota with Custom indicator */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="font-mono font-bold text-xs bg-[#FAF7F2] px-2.5 py-1 rounded-lg border border-[#EAE5DB]">
                            {v.free_sales_limit} sales
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenQuotaModal(v)}
                            title="Set custom free sales count for this vendor"
                            className="p-1 rounded-md text-[#541B27] hover:bg-[#F7F2E9] transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {v.is_custom_limit && (
                          <div className="text-[9px] font-bold text-[#541B27] mt-0.5">
                            Custom override
                          </div>
                        )}
                      </td>

                      {/* Quota Progress / Subscription Status */}
                      <td className="py-3.5 px-4 min-w-[200px]">
                        {v.has_active_subscription ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F2E9] text-[#541B27] border border-[#E5DAC8]">
                              <CheckCircle2 className="w-3 h-3 text-[#541B27]" />
                              Subscription Active (Unlimited)
                            </span>
                            <p className="text-[10px] text-[#8E9B90]">
                              Direct order processing unlocked
                            </p>
                          </div>
                        ) : v.subscription_status === 'limit_reached' ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3]">
                              <AlertTriangle className="w-3 h-3 text-[#BE123C]" />
                              Quota Reached · Subscription Required
                            </span>
                            <div className="w-full bg-[#FFE4E6] rounded-full h-1.5 overflow-hidden">
                              <div className="bg-[#BE123C] h-1.5 rounded-full w-full" />
                            </div>
                            <p className="text-[10px] text-[#BE123C] font-semibold">
                              {v.total_sales_count} of {v.free_sales_limit} sales used (0 remaining)
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="font-semibold text-[#4F5E51]">
                                {v.remaining_free_sales} free sales left
                              </span>
                              <span className="text-[#8E9B90]">
                                {v.total_sales_count}/{v.free_sales_limit}
                              </span>
                            </div>
                            <div className="w-full bg-[#EAE5DB] rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-[#541B27] h-1.5 rounded-full transition-all duration-300"
                                style={{ width: `${percentUsed}%` }}
                              />
                            </div>
                            <p className="text-[10px] text-[#6A635B]">
                              Free tier active
                            </p>
                          </div>
                        )}
                      </td>

                      {/* Detail Views Count */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="font-mono text-xs font-bold text-[#2980B9] bg-[#EBF5FB] px-2 py-0.5 rounded border border-[#D4E6F1]">
                          {v.customer_views_count} views
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {/* Simulation & Test Controls */}
                          <button
                            type="button"
                            disabled={actionInProgressVendorId === v.id}
                            onClick={() => handleSimulateSale(v)}
                            title="Add 1 simulated sale for testing"
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-[#541B27] bg-[#F7F2E9] hover:bg-[#D7E5D6] border border-[#E5DAC8] rounded-md transition-colors disabled:opacity-50"
                          >
                            <PlusCircle className="w-3 h-3" />
                            <span>+1 Sale</span>
                          </button>

                          <button
                            type="button"
                            disabled={actionInProgressVendorId === v.id || v.total_sales_count >= v.free_sales_limit}
                            onClick={() => handleSimulateQuotaReached(v)}
                            title={`Simulate quota reached (${v.free_sales_limit} sales)`}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-[#B45309] bg-[#FFF8EB] hover:bg-[#FDE68A] border border-[#FDE68A] rounded-md transition-colors disabled:opacity-50"
                          >
                            <span>Fill Quota ({v.free_sales_limit})</span>
                          </button>

                          {v.total_sales_count > 0 && (
                            <button
                              type="button"
                              disabled={actionInProgressVendorId === v.id}
                              onClick={() => handleResetVendorSales(v)}
                              title="Reset sales back to 0"
                              className="px-2 py-1 text-[10px] font-semibold text-[#8E9B90] bg-[#FAF7F2] hover:bg-[#EAE5DB] border border-[#E5DAC8] rounded-md transition-colors disabled:opacity-50"
                            >
                              Reset (0)
                            </button>
                          )}

                          {/* Quota & Plan Buttons */}
                          <button
                            type="button"
                            onClick={() => handleOpenQuotaModal(v)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-[#4F5E51] bg-[#FAF7F2] hover:bg-[#EAE5DB] border border-[#E5DAC8] rounded-lg transition-colors"
                          >
                            Set Quota
                          </button>

                          {v.has_active_subscription ? (
                            <button
                              type="button"
                              onClick={() => handleRevokeSubscription(v)}
                              className="px-2.5 py-1 text-[11px] font-semibold text-[#BE123C] hover:bg-[#FFF1F2] border border-[#FECDD3] rounded-lg transition-colors"
                            >
                              Revoke Plan
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleGrantSubscription(v)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#541B27] hover:bg-[#252321] rounded-lg shadow-xs transition-colors"
                            >
                              <ShieldCheck className="w-3 h-3" />
                              <span>Grant Plan</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* ===================================================================== */}
      {/* MODAL: CUSTOM VENDOR FREE SALES COUNT                                 */}
      {/* ===================================================================== */}
      {selectedVendorForQuota && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 border border-[#E5DAC8] shadow-xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#FAF7F2] pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#252321]">
                  Set Free Sales Quota
                </h3>
                <p className="text-xs text-[#6A635B]">
                  {selectedVendorForQuota.store_name} ({selectedVendorForQuota.legal_name})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVendorForQuota(null)}
                className="p-1 rounded-lg text-[#8E9B90] hover:text-[#252321] hover:bg-[#FAF7F2]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#EAE5DB] space-y-1">
                <span className="text-[11px] text-[#6A635B] block">Current Sales Count:</span>
                <strong className="text-sm font-mono text-[#252321]">
                  {selectedVendorForQuota.total_sales_count} sales completed
                </strong>
                <p className="text-[10px] text-[#8E9B90] mt-1">
                  Global default allowance is {freeSalesLimit} sales. You can grant this vendor a custom sales allowance.
                </p>
              </div>

              <div>
                <label className="font-bold text-[#4F5E51] block mb-1.5 uppercase tracking-wider text-[11px]">
                  Custom Free Sales Count for this Vendor
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    value={customQuotaInput}
                    onChange={(e) => setCustomQuotaInput(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-base font-bold text-[#252321] px-3.5 py-2.5 rounded-xl border border-[#E5DAC8] bg-white focus:ring-2 focus:ring-[#541B27] focus:outline-none"
                  />
                  <span className="absolute right-3.5 top-3 text-xs text-[#8E9B90] font-medium pointer-events-none">
                    orders
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#FAF7F2]">
              {selectedVendorForQuota.is_custom_limit ? (
                <button
                  type="button"
                  onClick={handleResetToDefaultQuota}
                  disabled={isUpdatingVendorQuota}
                  className="text-xs font-semibold text-[#BE123C] hover:underline"
                >
                  Reset to Default ({freeSalesLimit})
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedVendorForQuota(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isUpdatingVendorQuota}
                  onClick={handleSaveCustomQuota}
                >
                  Apply Quota
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminSubscriptionsPage;
