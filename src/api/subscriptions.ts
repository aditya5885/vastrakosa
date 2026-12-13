import { axiosClient } from './client';

export type SubscriptionEntitlement = {
  type: 'CUSTOMER_DETAILS' | 'VENDOR_ORDERS_BOOKINGS' | 'VENDOR_LISTINGS';
  free_limit: number;
  used: number;
  remaining: number;
  plan?: {
    name: string;
    price: number;
    currency: string;
    interval: string;
    description?: string;
    features?: string[];
  };
  subscription: {
    status: 'none' | 'pending' | 'active';
    starts_at?: string | null;
    ends_at?: string | null;
    requested_at?: string;
  };
  can_continue: boolean;
};

export async function getSubscriptionEntitlement(): Promise<SubscriptionEntitlement> {
  const response = await axiosClient.get<SubscriptionEntitlement>('/api/v1/subscriptions/me/');
  return response.data;
}

export async function requestSubscription(type: SubscriptionEntitlement['type']): Promise<{ id?: string; status: string; message: string }> {
  const response = await axiosClient.post('/api/v1/subscriptions/request/', { type });
  return response.data;
}
