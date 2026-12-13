import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Coins, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { axiosClient } from '../../../api/client';
import { formatRupees } from '../../../utils/currency';

interface RentalItem {
  id: string;
  bookingCode: string;
  productTitle: string;
  productImage: string;
  vendorName: string;
  renterName: string;
  renterEmail: string;
  renterPhone: string;
  size: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  rentalFee: number;
  securityDeposit: number;
  shippingFee: number;
  totalPaid: number;
  commissionPercent: number;
  commissionAmount: number;
  sellerPayout: number;
  status: string;
  bondStatus: string;
  bondRefunded: number;
  createdAt: string;
}

export const AdminRentalsPage: React.FC = () => {
  const [rentals, setRentals] = useState<RentalItem[]>([]);
  const [summary, setSummary] = useState({
    totalRentals: 0,
    activeRentals: 0,
    totalCommission: 0,
    heldBonds: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadRentals = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/api/v1/admin/rentals/');
      setRentals(res.data?.results || []);
      if (res.data?.summary) setSummary(res.data.summary);
    } catch (err) {
      console.warn('Failed to load admin rentals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRentals();
  }, []);

  const updateRental = async (id: string, payload: Record<string, any>) => {
    setBusyId(id);
    try {
      await axiosClient.patch(`/api/v1/admin/rentals/${id}`, payload);
      await loadRentals();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A15B]">
            Vastrakosa Rental Control
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#252321]">
            Rental Bookings &amp; Commission
          </h1>
          <p className="text-xs sm:text-sm text-[#6A635B] mt-1">
            Track costume rentals, held security bonds, seller payouts, and platform commission across Australia.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRentals}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E5DAC8] text-xs font-semibold text-[#252321] hover:border-[#541B27] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5DAC8] p-5">
          <div className="flex items-center justify-between text-xs text-[#6A635B]">
            <span>Total Rentals</span>
            <Calendar className="w-4 h-4 text-[#C5A15B]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#252321]">{summary.totalRentals}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DAC8] p-5">
          <div className="flex items-center justify-between text-xs text-[#6A635B]">
            <span>Active Rentals</span>
            <Truck className="w-4 h-4 text-[#541B27]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#541B27]">{summary.activeRentals}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DAC8] p-5">
          <div className="flex items-center justify-between text-xs text-[#6A635B]">
            <span>Platform Commission</span>
            <Coins className="w-4 h-4 text-[#C5A15B]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#252321]">
            {formatRupees(summary.totalCommission)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DAC8] p-5">
          <div className="flex items-center justify-between text-xs text-[#6A635B]">
            <span>Security Bonds Held</span>
            <ShieldCheck className="w-4 h-4 text-[#541B27]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#252321]">
            {formatRupees(summary.heldBonds)}
          </p>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-[#E5DAC8] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#6A635B]">Loading rental bookings...</div>
        ) : rentals.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6A635B]">
            No rental bookings yet. When a dancer books a rental costume, it will appear here with automatic commission and bond tracking.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF6EE] border-b border-[#E5DAC8] text-[10.5px] uppercase tracking-[0.14em] text-[#6A635B]">
                <tr>
                  <th className="py-3.5 px-4">Booking</th>
                  <th className="py-3.5 px-4">Costume &amp; Renter</th>
                  <th className="py-3.5 px-4">Dates</th>
                  <th className="py-3.5 px-4">Financial Split</th>
                  <th className="py-3.5 px-4">Status &amp; Bond</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DA]">
                {rentals.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAF6EE]/50">
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#541B27] whitespace-nowrap">
                      {r.bookingCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={r.productImage}
                          alt=""
                          className="w-10 h-12 rounded-lg object-cover object-top shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-[#252321] line-clamp-1">{r.productTitle}</p>
                          <p className="text-[#6A635B]">
                            {r.renterName} &bull; Size {r.size} &bull; {r.renterPhone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-[#252321]">
                      <div>{new Date(r.startDate).toLocaleDateString('en-AU')}</div>
                      <div className="text-[#6A635B]">
                        to {new Date(r.endDate).toLocaleDateString('en-AU')} ({r.durationDays}d)
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div>Fee: <strong>{formatRupees(r.rentalFee)}</strong></div>
                      <div className="text-[#541B27]">
                        Commission ({r.commissionPercent}%): <strong>{formatRupees(r.commissionAmount)}</strong>
                      </div>
                      <div className="text-[#6A635B]">
                        Seller Payout: {formatRupees(r.sellerPayout)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap space-y-1">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#FAF6EE] border border-[#C5A15B]/50 text-[#541B27] font-semibold">
                        {r.status}
                      </span>
                      <div className="text-[11px] text-[#6A635B]">
                        Bond {formatRupees(r.securityDeposit)} ({r.bondStatus})
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                      {r.status === 'PENDING' && (
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => updateRental(r.id, { status: 'CONFIRMED' })}
                          className="px-3 py-1.5 rounded-lg bg-[#541B27] text-white font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                      )}
                      {r.status === 'CONFIRMED' && (
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => updateRental(r.id, { status: 'DISPATCHED' })}
                          className="px-3 py-1.5 rounded-lg bg-[#541B27] text-white font-semibold cursor-pointer"
                        >
                          Mark Dispatched
                        </button>
                      )}
                      {(r.status === 'DISPATCHED' || r.status === 'RETURNED') && (
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() =>
                            updateRental(r.id, {
                              status: 'COMPLETED',
                              bondStatus: 'REFUNDED',
                              bondRefunded: r.securityDeposit,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Complete &amp; Refund Bond</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminRentalsPage;

