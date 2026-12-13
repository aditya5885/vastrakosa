import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ShoppingBag,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Eye,
  MapPin,
  Phone,
  Mail,
  Loader2,
  LockKeyhole,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '../../../components/vendor/PageHeader';
import { StatCard } from '../../../components/vendor/StatCard';
import { StatusBadge } from '../../../components/vendor/StatusBadge';
import { Pagination } from '../../../components/vendor/Pagination';
import { EmptyState } from '../../../components/vendor/EmptyState';
import { ErrorState } from '../../../components/vendor/ErrorState';
import { useToast } from '../../../components/vendor/Toast';
import { Button } from '../../../components/ui/Button';
import { formatINR } from '../../../utils/currency';
import { getVendorOrders, getVendorOrder, updateVendorOrderStatus } from '../../../api/vendorPortalApi';
import type { VendorOrder } from '../../../types/vendorPortal';
import { SubscriptionModal } from '../../../components/subscription/SubscriptionModal';

export const VendorOrdersPage: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Selected order for view/status update modal
  const [selectedOrder, setSelectedOrder] = useState<VendorOrder | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [showVendorSubModal, setShowVendorSubModal] = useState(false);
  const [isLoadingOrder, setIsLoadingOrder] = useState(false);
  const [newStatus, setNewStatus] = useState<string>('IN_TRANSIT');
  const [courierPartner, setCourierPartner] = useState('Delhivery');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [cancelReason, setCancelReason] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['vendor-orders', statusFilter, search, page],
    queryFn: () => getVendorOrders({
      status: statusFilter,
      search: search || undefined,
      page,
      page_size: pageSize,
    }),
    refetchInterval: 3000,
  });

  useEffect(() => {
    const handleSubUpdate = () => {
      void refetch();
    };
    window.addEventListener('cf_subscription_updated', handleSubUpdate);
    window.addEventListener('focus', handleSubUpdate);
    return () => {
      window.removeEventListener('cf_subscription_updated', handleSubUpdate);
      window.removeEventListener('focus', handleSubUpdate);
    };
  }, [refetch]);

  const updateMutation = useMutation({
    mutationFn: (payload: { orderId: string; status: string; tracking_number?: string; courier_partner?: string; reason?: string }) =>
      updateVendorOrderStatus(payload.orderId, {
        status: payload.status,
        tracking_number: payload.tracking_number,
        courier_partner: payload.courier_partner,
        reason: payload.reason,
      }),
    onSuccess: (res) => {
      toast.showToast(res.message || 'Order status updated successfully.', 'success');
      setIsUpdateModalOpen(false);
      setSelectedOrder(null);
      void queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
      void queryClient.invalidateQueries({ queryKey: ['vendor-earnings'] });
    },
    onError: (err: any) => {
      toast.showToast(err?.message || 'Failed to update order status.', 'error');
    },
  });

  const orders = data?.results || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const pendingCount = orders.filter((o) => o.status === 'pending_dispatch').length;
  const inTransitCount = orders.filter((o) => o.status === 'in_transit').length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;

  const handleOpenDetails = async (order: VendorOrder) => {
    setIsLoadingOrder(true);
    try {
      const detail = await getVendorOrder(order.id);
      setSelectedOrder(detail);
      setIsDetailModalOpen(true);
      void queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
    } catch (err: any) {
      const errData = err?.response?.data || err;
      if (errData?.code === 'subscription_required' || err?.response?.status === 403) {
        setShowVendorSubModal(true);
      } else {
        toast.showToast(errData?.message || 'Could not view order details.', 'error');
      }
    } finally {
      setIsLoadingOrder(false);
    }
  };

  const handleOpenUpdateModal = async (order: VendorOrder) => {
    setIsLoadingOrder(true);
    try {
      const detail = await getVendorOrder(order.id);
      setSelectedOrder(detail);
      if (detail.status === 'pending_dispatch') {
        setNewStatus('IN_TRANSIT');
      } else if (detail.status === 'in_transit') {
        setNewStatus('DELIVERED');
      } else {
        setNewStatus('CANCELLED');
      }
      setCourierPartner(detail.courier_partner || 'Delhivery');
      setTrackingNumber(detail.tracking_number || '');
      setCancelReason('');
      setIsUpdateModalOpen(true);
      void queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
    } catch (err: any) {
      const errData = err?.response?.data || err;
      if (errData?.code === 'subscription_required' || err?.response?.status === 403) {
        setShowVendorSubModal(true);
      } else {
        toast.showToast(errData?.message || 'Could not view order details.', 'error');
      }
    } finally {
      setIsLoadingOrder(false);
    }
  };

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    updateMutation.mutate({
      orderId: selectedOrder.id,
      status: newStatus,
      tracking_number: newStatus === 'IN_TRANSIT' ? trackingNumber : undefined,
      courier_partner: newStatus === 'IN_TRANSIT' ? courierPartner : undefined,
      reason: newStatus === 'CANCELLED' ? cancelReason : undefined,
    });
  };

  return (
    <div className="py-2 sm:py-6 px-0 sm:px-2 lg:px-4 max-w-7xl mx-auto space-y-6">
      <PageHeader
        title={t('vendorOrders.title', 'Customer Orders')}
        description={t('vendorOrders.subtitle', 'Manage and fulfill customer orders containing items from your artisan store.')}
      />

      {/* Subscription & Free Sales Limit Banner */}
      {data && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border text-xs shadow-2xs ${
            data.has_subscription
              ? 'border-[#E5DAC8] bg-[#F7F2E9] text-[#252321]'
              : data.free_sales_limit_reached
              ? 'border-[#FAC7C3] bg-[#FFF8F7] text-[#991B1B]'
              : 'border-[#E5DAC8] bg-white text-[#252321]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {data.has_subscription ? (
              <CheckCircle2 className="w-4 h-4 text-[#541B27] flex-shrink-0" />
            ) : data.free_sales_limit_reached ? (
              <AlertTriangle className="w-4 h-4 text-[#DC2626] flex-shrink-0 animate-pulse" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#541B27] flex-shrink-0" />
            )}

            <div>
              {data.has_subscription ? (
                <span className="font-semibold">
                  {t('vendorOrders.subscriptionActive', 'Unlimited Orders & Sales Subscription Active · Direct customer contact & shipping details unlocked')}
                </span>
              ) : data.free_sales_limit_reached ? (
                <div>
                  <span className="font-bold text-sm block">
                    {t('vendorOrders.freeSalesReached', { used: data.total_sales_count || 0, limit: data.free_limit || 10, defaultValue: `Free Sales Quota Reached (${data.total_sales_count || 0} of ${data.free_limit || 10} sales used)` })}
                  </span>
                  <span className="text-[11px] text-[#B91C1C]">
                    {t('vendorOrders.freeSalesReachedDesc', 'You have completed your free sales limit. Please subscribe to continue processing orders and unlocking customer delivery addresses.')}
                  </span>
                </div>
              ) : (
                <span>
                  {t('vendorOrders.freeSalesQuota', { used: data.total_sales_count || 0, limit: data.free_limit || 10, remaining: data.remaining_free_sales ?? ((data.free_limit || 10) - (data.total_sales_count || 0)), defaultValue: `Free Sales Quota: ${data.total_sales_count || 0} of ${data.free_limit || 10} sales used (${data.remaining_free_sales ?? ((data.free_limit || 10) - (data.total_sales_count || 0))} free sales remaining before subscription required)` })}
                </span>
              )}
            </div>
          </div>

          {!data.has_subscription && (
            <Button
              variant={data.free_sales_limit_reached ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setShowVendorSubModal(true)}
              className={data.free_sales_limit_reached ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-xs' : ''}
            >
              {data.free_sales_limit_reached ? t('vendorOrders.subscribeNow', 'Subscribe Now') : t('vendorOrders.upgradeUnlimited', 'Upgrade to Unlimited')} (₹{data.vendor_plan_price || 499}/mo)
            </Button>
          )}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label={t('vendorOrders.totalOrders', 'Total Orders')}
          value={totalCount}
          icon={<ShoppingBag className="w-5 h-5 text-[#541B27]" />}
        />
        <StatCard
          label={t('vendorOrders.awaitingDispatch', 'Awaiting Dispatch')}
          value={pendingCount}
          icon={<Clock className="w-5 h-5 text-[#B87A00]" />}
          className={pendingCount > 0 ? 'border-amber-400 bg-amber-50/20' : ''}
        />
        <StatCard
          label={t('vendorOrders.inTransit', 'In Transit')}
          value={inTransitCount}
          icon={<Truck className="w-5 h-5 text-[#1D63B8]" />}
        />
        <StatCard
          label={t('vendorOrders.delivered', 'Delivered')}
          value={deliveredCount}
          icon={<CheckCircle className="w-5 h-5 text-[#541B27]" />}
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-[#EAE5DB] p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shadow-xs">
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0 flex-nowrap sm:flex-wrap">
          {[
            { label: t('vendorOrders.tabAll', 'All Orders'), value: 'all' },
            { label: t('vendorOrders.tabPending', 'Awaiting Dispatch'), value: 'pending_dispatch' },
            { label: t('vendorOrders.tabInTransit', 'In Transit'), value: 'in_transit' },
            { label: t('vendorOrders.tabDelivered', 'Delivered'), value: 'delivered' },
            { label: t('vendorOrders.tabCancelled', 'Cancelled'), value: 'cancelled' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === tab.value
                  ? 'bg-[#541B27] text-white shadow-xs'
                  : 'bg-[#FAF7F2] text-[#4F5E51] hover:bg-[#EAE5DB]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#8E9B90] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('vendorOrders.searchPlaceholder', 'Search order #, customer...')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-[#EAE5DB] bg-[#FAF7F2] text-xs text-[#252321] placeholder-[#8E9B90] focus:outline-none focus:ring-1 focus:ring-[#541B27]"
          />
        </div>
      </div>

      {/* Orders List */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-[#EAE5DB] p-12 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#541B27] mb-3" />
          <p className="text-xs font-medium text-[#6A635B]">{t('vendorOrders.loadingOrders', 'Loading your orders...')}</p>
        </div>
      ) : isError ? (
        <ErrorState message="Could not load orders." onRetry={refetch} />
      ) : orders.length === 0 ? (
        <EmptyState
          title={t('vendorOrders.noOrdersFound', 'No orders found')}
          description={
            statusFilter !== 'all' || search
              ? t('vendorOrders.noOrdersFiltered', 'No orders match your filter criteria.')
              : t('vendorOrders.noOrdersFoundDesc', 'When customers purchase items from your store, orders will appear here.')
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-[#EAE5DB] p-5 shadow-xs hover:border-[#541B27]/40 transition-all space-y-4"
            >
              {/* Top Bar: Order ID, Date, Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#FAF7F2]">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-[#252321]">
                    #{order.order_number}
                  </span>
                  <span className="text-xs text-[#8E9B90]">
                    {new Date(order.created_at || '').toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge
                    status={
                      order.status === 'delivered'
                        ? 'delivered'
                        : order.status === 'in_transit'
                        ? 'shipped'
                        : order.status === 'cancelled'
                        ? 'cancelled'
                        : 'pending'
                    }
                    label={order.status.replace('_', ' ')}
                  />
                  <span className="text-xs px-2 py-0.5 rounded bg-[#FAF7F2] text-[#6A635B] uppercase font-semibold">
                    {order.payment_method} • {order.payment_status}
                  </span>
                </div>
              </div>

              {/* Order Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Items in this order */}
                <div className="lg:col-span-2 space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8E9B90]">
                    {t('vendorOrders.yourItems', { count: order.items.length, defaultValue: `Your Items (${order.items.length})` })}
                  </span>
                  <div className="space-y-2">
                    {order.items.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-center gap-3 p-2 rounded-xl bg-[#FAF7F2]/80 border border-[#F0EBE1]"
                      >
                        <img
                          src={it.image || '/botanical-care-banner.jpg'}
                          alt={it.title}
                          className="w-12 h-12 rounded-lg object-cover bg-white"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[#252321] truncate">{it.title}</p>
                          <p className="text-[11px] text-[#6A635B]">
                            {t('vendorOrders.qty', 'Qty')}: <strong className="text-[#252321]">{it.quantity}</strong> × {formatINR(it.unit_price)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#541B27]">
                            {formatINR(it.total_price)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Customer Delivery & Actions */}
                <div className="flex flex-col justify-between p-3 rounded-xl bg-[#FAF7F2]/50 border border-[#F0EBE1] space-y-3">
                  <div className="space-y-1.5 text-xs text-[#4F5E51]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-xs uppercase tracking-wider text-[#8E9B90]">
                        {t('vendorOrders.deliveryDetails', 'Delivery Details')}
                      </span>
                      {order.is_unlocked ? (
                        <span className="text-[10px] font-bold text-[#541B27] bg-[#F7F2E9] px-2 py-0.5 rounded-full">
                          {t('vendorOrders.unlocked', 'Unlocked')}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-[#8A642D] bg-[#FBF7EF] px-2 py-0.5 rounded-full flex items-center gap-1">
                          <LockKeyhole className="w-3 h-3" /> {t('vendorOrders.locked', 'Locked')}
                        </span>
                      )}
                    </div>
                    <p className="font-medium text-[#252321] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#541B27]" />
                      {order.shipping_address?.name || order.customer_name}
                    </p>
                    <p className="text-[11px] text-[#6A635B] pl-5">
                      {[
                        order.shipping_address?.street,
                        order.shipping_address?.city,
                        order.shipping_address?.state,
                        order.shipping_address?.pincode,
                      ]
                        .filter(Boolean)
                        .join(', ') || 'Address on file'}
                    </p>
                    {order.customer_phone && (
                      <p className="text-[11px] text-[#6A635B] pl-5 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[#8E9B90]" />
                        {order.customer_phone}
                      </p>
                    )}
                    {order.tracking_number && (
                      <div className="mt-2 pt-2 border-t border-[#EAE5DB] text-[11px] text-[#541B27]">
                        <strong>{t('vendorOrders.trackingLabel', 'Tracking:')}</strong> {order.courier_partner} ({order.tracking_number})
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-[#EAE5DB] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase text-[#8E9B90] block">{t('vendorOrders.yourSubtotal', 'Your Subtotal')}</span>
                      <span className="font-serif text-base font-bold text-[#252321]">
                        {formatINR(order.total_amount)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => void handleOpenUpdateModal(order)}
                          disabled={isLoadingOrder}
                        >
                          {order.status === 'pending_dispatch' ? t('vendorOrders.dispatchOrder', 'Dispatch Order') : t('vendorOrders.markDelivered', 'Mark Delivered')}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleOpenDetails(order)}
                        disabled={isLoadingOrder}
                        leftIcon={<Eye className="w-3.5 h-3.5" />}
                      >
                        {t('vendorOrders.details', 'Details')}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalItems={totalCount}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {/* Order Details Modal */}
      {isDetailModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 sm:p-6 space-y-4 border border-[#E5DAC8] shadow-xl animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-[#FAF7F2] pb-3">
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-bold text-[#252321]">
                  {t('vendorOrders.orderDetails', { num: selectedOrder.order_number, defaultValue: `Order #${selectedOrder.order_number} Details` })}
                </h3>
                <p className="text-xs text-[#6A635B]">{t('vendorOrders.fullCustomerDetails', 'Full customer & fulfillment details')}</p>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-1.5 rounded-lg text-[#8E9B90] hover:text-[#252321] hover:bg-[#FAF7F2] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#EAE5DB] space-y-1.5">
                <span className="font-semibold text-xs uppercase tracking-wider text-[#8E9B90] block">
                  {t('vendorOrders.customerInformation', 'Customer Information')}
                </span>
                <p className="font-medium text-sm text-[#252321]">{selectedOrder.customer_name}</p>
                {selectedOrder.customer_email && (
                  <a className="flex items-center gap-2 text-[#541B27] hover:underline break-all" href={`mailto:${selectedOrder.customer_email}`}>
                    <Mail className="w-3.5 h-3.5 text-[#541B27] shrink-0" />
                    {selectedOrder.customer_email}
                  </a>
                )}
                {selectedOrder.customer_phone && (
                  <a className="flex items-center gap-2 text-[#541B27] hover:underline" href={`tel:${selectedOrder.customer_phone}`}>
                    <Phone className="w-3.5 h-3.5 text-[#541B27] shrink-0" />
                    {selectedOrder.customer_phone}
                  </a>
                )}
                <p className="flex items-start gap-2 text-[#6A635B] mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#541B27] shrink-0 mt-0.5" />
                  <span>
                    {[
                      selectedOrder.shipping_address?.street,
                      selectedOrder.shipping_address?.city,
                      selectedOrder.shipping_address?.state,
                      selectedOrder.shipping_address?.pincode,
                    ].filter(Boolean).join(', ') || 'Address on file'}
                  </span>
                </p>
              </div>

              <div>
                <span className="font-semibold text-[#8E9B90] uppercase block mb-1.5">
                  {t('vendorOrders.orderedProducts', 'Ordered Products')}
                </span>
                <div className="space-y-1.5">
                  {selectedOrder.items.map((it) => (
                    <div key={it.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-[#EAE5DB]">
                      <div className="flex items-center gap-2 min-w-0">
                        <img src={it.image || '/botanical-care-banner.jpg'} alt={it.title} className="w-10 h-10 rounded-lg object-cover bg-gray-50 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium text-[#252321] truncate">{it.title}</p>
                          <p className="text-[10px] text-[#6A635B]">{t('vendorOrders.qty', 'Qty')}: {it.quantity} × {formatINR(it.unit_price)}</p>
                        </div>
                      </div>
                      <span className="font-bold text-[#541B27] shrink-0">{formatINR(it.total_price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#FAF7F2]">
                <span className="font-semibold text-xs">{t('vendorOrders.totalAmount', 'Total Amount:')}</span>
                <span className="font-serif text-lg font-bold text-[#541B27]">{formatINR(selectedOrder.total_amount)}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
              {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setIsDetailModalOpen(false);
                    void handleOpenUpdateModal(selectedOrder);
                  }}
                >
                  {selectedOrder.status === 'pending_dispatch' ? t('vendorOrders.dispatchOrder', 'Dispatch Order') : t('vendorOrders.markDelivered', 'Mark Delivered')}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDetailModalOpen(false)}
              >
                {t('vendorOrders.close', 'Close')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Status Update / Dispatch Modal */}
      {isUpdateModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4 border border-[#E5DAC8] shadow-xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#FAF7F2] pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#252321]">
                  {t('vendorOrders.fulfillOrder', { num: selectedOrder.order_number, defaultValue: `Fulfill Order #${selectedOrder.order_number}` })}
                </h3>
                <p className="text-xs text-[#6A635B]">{t('vendorOrders.updateFulfillmentTracking', 'Update fulfillment & courier tracking')}</p>
              </div>
              <button
                onClick={() => setIsUpdateModalOpen(false)}
                className="p-1 rounded-lg text-[#8E9B90] hover:text-[#252321] hover:bg-[#FAF7F2]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStatusSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#4F5E51] block mb-1">
                  {t('vendorOrders.updateFulfillmentStatus', 'Update Fulfillment Status *')}
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                >
                  <option value="IN_TRANSIT">{t('vendorOrders.statusInTransit', 'In Transit (Dispatched with Courier)')}</option>
                  <option value="DELIVERED">{t('vendorOrders.statusDelivered', 'Delivered (Handed to Customer)')}</option>
                  <option value="CANCELLED">{t('vendorOrders.statusCancelled', 'Cancel Order / Stock Unavailable')}</option>
                </select>
              </div>

              {newStatus === 'IN_TRANSIT' && (
                <>
                  <div>
                    <label className="font-semibold text-[#4F5E51] block mb-1">
                      {t('vendorOrders.courierPartnerLabel', 'Courier Partner *')}
                    </label>
                    <select
                      value={courierPartner}
                      onChange={(e) => setCourierPartner(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                    >
                      <option value="Delhivery">Delhivery</option>
                      <option value="Blue Dart">Blue Dart</option>
                      <option value="India Post">India Post Speed Post</option>
                      <option value="DTDC">DTDC</option>
                      <option value="Shadowfax">Shadowfax</option>
                      <option value="Local Pickup">Local Pickup / Direct Delivery</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#4F5E51] block mb-1">
                      {t('vendorOrders.awbTrackingNumber', 'AWB / Tracking Number *')}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. DEL789123456"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      required={newStatus === 'IN_TRANSIT'}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                    />
                  </div>
                </>
              )}

              {newStatus === 'CANCELLED' && (
                <div>
                  <label className="font-semibold text-red-700 block mb-1">
                    {t('vendorOrders.cancellationReasonLabel', 'Cancellation Reason *')}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t('vendorOrders.cancellationReasonPlaceholder', 'Provide reason for order cancellation...')}
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    required
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsUpdateModalOpen(false)}
                >
                  {t('vendorOrders.cancel', 'Cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? t('vendorOrders.saving', 'Updating...') : t('vendorOrders.saveAndNotify', 'Save & Notify Customer')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Orders & Bookings Subscription Modal */}
      <SubscriptionModal
        isOpen={showVendorSubModal}
        onClose={() => setShowVendorSubModal(false)}
        planType="VENDOR_ORDERS_BOOKINGS"
        customPrice={data?.vendor_plan_price}
        onSubscribed={() => {
          setShowVendorSubModal(false);
          void queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
          toast.showToast('Unlimited Orders & Bookings Access activated!', 'success');
        }}
      />
    </div>
  );
};

export default VendorOrdersPage;
