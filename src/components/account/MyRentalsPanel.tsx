import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock, Truck, ShieldCheck, Sparkles } from 'lucide-react';
import { axiosClient } from '../../api/client';
import { formatRupees } from '../../utils/currency';

export interface BuyerRental {
  id: string;
  bookingCode: string;
  productId: string;
  productTitle: string;
  productImage: string;
  vendorName: string;
  size: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  rentalFee: number;
  securityDeposit: number;
  shippingFee: number;
  totalPaid: number;
  status: string;
  bondStatus: string;
  bondRefunded: number;
  trackingCode?: string | null;
  createdAt: string;
}

const STATUS_STYLE: Record<string, string> = {
  PENDING: 'bg-[#FFF8E6] text-[#8A5A00] border-[#F3E2B8]',
  CONFIRMED: 'bg-[#F7EDEF] text-[#541B27] border-[#E8CDD3]',
  DISPATCHED: 'bg-[#EBF3FF] text-[#1D4FB8] border-[#CFE0FB]',
  RETURNED: 'bg-[#F4F1EA] text-[#5E564C] border-[#E3DDD1]',
  COMPLETED: 'bg-[#EEF7EF] text-[#2F6B3A] border-[#CFE6D3]',
  DISPUTED: 'bg-[#FAF0ED] text-[#B4271D] border-[#F1CFC9]',
  CANCELLED: 'bg-[#FAF0ED] text-[#B4271D] border-[#F1CFC9]',
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Awaiting seller confirmation',
  CONFIRMED: 'Confirmed',
  DISPATCHED: 'On its way',
  RETURNED: 'Returned · inspecting',
  COMPLETED: 'Completed',
  DISPUTED: 'Under review',
  CANCELLED: 'Cancelled',
};

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });

export function useMyRentals(enabled = true) {
  return useQuery<{ results: BuyerRental[] }>({
    queryKey: ['buyer-rentals'],
    queryFn: async () => (await axiosClient.get('/api/v1/rentals/mine')).data,
    enabled,
    refetchInterval: 30000,
  });
}

export const MyRentalsPanel: React.FC = () => {
  const { data, isLoading, isError } = useMyRentals();
  const rentals = data?.results || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ECE7DD]">
        <h2 className="font-serif text-xl font-bold text-[#252321]">My Costume Rentals ({rentals.length})</h2>
        <Link to="/shop?mode=rent" className="text-xs text-[#541B27] font-semibold hover:underline">
          Rent another costume
        </Link>
      </div>

      {isLoading && (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#ECE7DD] text-xs text-[#6A635B]">
          Loading your rentals…
        </div>
      )}

      {isError && (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#ECE7DD] text-xs text-[#B4271D]">
          We couldn’t load your rentals right now. Please refresh in a moment.
        </div>
      )}

      {!isLoading && !isError && rentals.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#ECE7DD] space-y-4">
          <Sparkles className="w-12 h-12 text-[#C5A15B] mx-auto" />
          <h3 className="font-serif font-bold text-lg text-[#252321]">No rentals yet</h3>
          <p className="text-xs text-[#6A635B] max-w-sm mx-auto">
            Rent a Bharatanatyam, Kuchipudi, Mohiniyattam or Kathak costume for your next performance.
          </p>
          <Link
            to="/shop?mode=rent"
            className="inline-flex items-center justify-center px-6 py-2.5 bg-[#541B27] text-white text-xs font-semibold rounded-full"
          >
            Browse Rentals
          </Link>
        </div>
      )}

      {rentals.map((r) => (
        <div key={r.id} className="bg-white rounded-3xl p-4 sm:p-6 border border-[#ECE7DD] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <Link to={`/products/${r.productId}`} className="shrink-0">
              <img
                src={r.productImage}
                alt={r.productTitle}
                className="w-20 h-24 rounded-xl object-cover border border-[#ECE7DD]"
                loading="lazy"
              />
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#8A7F73]">{r.bookingCode}</span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${
                    STATUS_STYLE[r.status] || STATUS_STYLE.PENDING
                  }`}
                >
                  {STATUS_LABEL[r.status] || r.status}
                </span>
              </div>
              <h3 className="font-serif text-lg font-bold text-[#252321] mt-1 truncate">{r.productTitle}</h3>
              <p className="text-xs text-[#6A635B]">
                Size {r.size} · from {r.vendorName}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#ECE7DD]">
              <span className="text-[#6A635B] flex items-center gap-1 text-[10px]">
                <CalendarClock className="w-3 h-3" /> Rental period
              </span>
              <span className="font-semibold text-[#252321]">
                {fmtDate(r.startDate)} – {fmtDate(r.endDate)}
              </span>
            </div>
            <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#ECE7DD]">
              <span className="text-[#6A635B] block text-[10px]">{r.durationDays}-day rental fee</span>
              <span className="font-semibold text-[#252321]">{formatRupees(r.rentalFee)}</span>
            </div>
            <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#ECE7DD]">
              <span className="text-[#6A635B] flex items-center gap-1 text-[10px]">
                <ShieldCheck className="w-3 h-3" /> Security bond
              </span>
              <span className="font-semibold text-[#252321]">
                {formatRupees(r.securityDeposit)}{' '}
                <span className="text-[10px] font-medium text-[#6A635B]">
                  ({r.bondStatus === 'REFUNDED' ? `refunded ${formatRupees(r.bondRefunded)}` : r.bondStatus.toLowerCase()})
                </span>
              </span>
            </div>
            <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#ECE7DD]">
              <span className="text-[#6A635B] block text-[10px]">Total paid</span>
              <span className="font-semibold text-[#541B27]">{formatRupees(r.totalPaid)}</span>
            </div>
          </div>

          {r.trackingCode && (
            <p className="flex items-center gap-1.5 text-xs text-[#252321]">
              <Truck className="w-3.5 h-3.5 text-[#541B27]" /> Tracking: <span className="font-mono">{r.trackingCode}</span>
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

export default MyRentalsPanel;
