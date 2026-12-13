import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../../../api/client';

export interface SubscriptionOverviewMetrics {
  total_vendors: number;
  active_subscribers_count: number;
  free_tier_vendors_count: number;
  limit_reached_vendors_count: number;
  total_customer_vendor_views: number;
  total_vendor_order_views: number;
}

export interface SubscriptionSettingsData {
  free_sales_count_limit: number;
  customer_free_views_limit: number;
  customer_plan_price: number;
  vendor_plan_price: number;
}

export interface VendorSubscriptionStat {
  id: string;
  user_id: string;
  store_name: string;
  legal_name: string;
  email?: string;
  phone?: string;
  status: string;
  created_at: string;
  total_sales_count: number;
  total_revenue: number;
  customer_views_count: number;
  free_sales_limit: number;
  is_custom_limit: boolean;
  remaining_free_sales: number;
  has_active_subscription: boolean;
  subscription_status: 'active' | 'free_tier' | 'limit_reached';
  subscription_details?: {
    id: string;
    starts_at: string | null;
    ends_at: string | null;
    payment_reference?: string;
  } | null;
}

export interface AdminSubscriptionOverviewResponse {
  metrics: SubscriptionOverviewMetrics;
  settings: SubscriptionSettingsData;
  vendors: VendorSubscriptionStat[];
}

export const ADMIN_SUBSCRIPTIONS_QUERY_KEY = ['admin', 'subscriptions', 'overview'] as const;

export function useAdminSubscriptions() {
  const queryClient = useQueryClient();

  const overviewQuery = useQuery<AdminSubscriptionOverviewResponse>({
    queryKey: ADMIN_SUBSCRIPTIONS_QUERY_KEY,
    queryFn: async () => {
      const res = await axiosClient.get<AdminSubscriptionOverviewResponse>('/api/v1/admin/subscriptions/overview/');
      return res.data;
    },
    staleTime: 2000,
    refetchInterval: 3000,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (payload: Partial<SubscriptionSettingsData>) => {
      const res = await axiosClient.put('/api/v1/admin/subscriptions/settings/', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SUBSCRIPTIONS_QUERY_KEY });
    },
  });

  const updateVendorQuotaMutation = useMutation({
    mutationFn: async ({
      vendorId,
      custom_free_sales_limit,
      grant_subscription,
      revoke_subscription,
      subscription_days,
    }: {
      vendorId: string;
      custom_free_sales_limit?: number | null;
      grant_subscription?: boolean;
      revoke_subscription?: boolean;
      subscription_days?: number;
    }) => {
      const res = await axiosClient.patch(`/api/v1/admin/subscriptions/vendors/${vendorId}/`, {
        custom_free_sales_limit,
        grant_subscription,
        revoke_subscription,
        subscription_days,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SUBSCRIPTIONS_QUERY_KEY });
    },
  });

  const resetCustomerTrialMutation = useMutation({
    mutationFn: async (customerId?: string) => {
      const res = await axiosClient.post('/api/v1/admin/subscriptions/reset-customer-trial/', {
        customer_id: customerId,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SUBSCRIPTIONS_QUERY_KEY });
      // Notify customer storefront to refresh views
      window.dispatchEvent(new CustomEvent('cf_subscription_updated'));
    },
  });

  const simulateVendorSaleMutation = useMutation({
    mutationFn: async (vendorId: string) => {
      const res = await axiosClient.post(`/api/v1/admin/subscriptions/vendors/${vendorId}/simulate-sale/`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SUBSCRIPTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
    },
  });

  const simulateQuotaReachedMutation = useMutation({
    mutationFn: async (vendorId: string) => {
      const res = await axiosClient.post(`/api/v1/admin/subscriptions/vendors/${vendorId}/simulate-quota-reached/`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SUBSCRIPTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
    },
  });

  const resetVendorSalesMutation = useMutation({
    mutationFn: async (vendorId: string) => {
      const res = await axiosClient.post(`/api/v1/admin/subscriptions/vendors/${vendorId}/reset-sales/`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SUBSCRIPTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['vendor-orders'] });
    },
  });

  return {
    ...overviewQuery,
    overview: overviewQuery.data,
    updateSettings: updateSettingsMutation.mutateAsync,
    isUpdatingSettings: updateSettingsMutation.isPending,
    updateVendorQuota: updateVendorQuotaMutation.mutateAsync,
    isUpdatingVendorQuota: updateVendorQuotaMutation.isPending,
    resetCustomerTrial: resetCustomerTrialMutation.mutateAsync,
    isResettingCustomerTrial: resetCustomerTrialMutation.isPending,
    simulateVendorSale: simulateVendorSaleMutation.mutateAsync,
    simulateQuotaReached: simulateQuotaReachedMutation.mutateAsync,
    resetVendorSales: resetVendorSalesMutation.mutateAsync,
  };
}

