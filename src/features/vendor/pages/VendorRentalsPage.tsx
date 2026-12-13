import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Coins, RefreshCw } from 'lucide-react';
import { axiosClient } from '../../../api/client';
import { formatRupees } from '../../../utils/currency';

interface VendorRentalItem {
  id: string;
  bookingCode: string;
  productTitle: string;
  productImage: string;
  renterName: string;
  renterPhone: string;
  size: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  rentalFee: number;
  securityDeposit: number;
  commissionPercent: number;
  commissionAmount: number;
  sellerPayout: number;
  status: string;
  bondStatus: string;
}

export const VendorRentalsPage: React.FC = () => {
  const [rentals, setRentals] = useState<VendorRentalItem[]>([]);
  const [summary, setSummary] = useState({ totalRentals: 0, totalPayout: 0, totalCommission: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadRentals = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/api/v1/vendor/rentals/');
      setRentals(res.data?.results || []);
      if (res.data?.summary) setSummary(res.data.summary);
    } catch (err) {
      console.warn('Failed to load vendor rentals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRentals();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setBusyId(id);
    try {
      await axiosClient.patch(`/api/v1/vendor/rentals/${id}/status`, { status });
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
            Seller Rental Hub
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#252321]">
            My Costume Rentals
          </h1>
          <p className="text-xs sm:text-sm text-[#6A635B] mt-1">
            Approve stage bookings, mark costumes dispatched, and confirm safe returns to release your payouts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRentals}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E5DAC8] text-xs font-semibold text-[#252321] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5DAC8] p-5">
          <div className="flex items-center justify-between text-xs text-[#6A635B]">
            <span>Total Bookings</span>
            <Calendar className="w-4 h-4 text-[#C5A15B]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#252321]">{summary.totalRentals}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DAC8] p-5">
          <div className="flex items-center justify-between text-xs text-[#6A635B]">
            <span>Your Net Earnings</span>
            <Coins className="w-4 h-4 text-[#541B27]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#541B27]">
            {formatRupees(summary.totalPayout)}
          </p>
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
      </div>

      <div className="bg-white rounded-2xl border border-[#E5DAC8] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#6A635B]">Loading your costume rentals...</div>
        ) : rentals.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6A635B]">
            No rental bookings yet. List your classical dance costumes for rent and earn commission-backed payouts!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF6EE] border-b border-[#E5DAC8] text-[10.5px] uppercase tracking-[0.14em] text-[#6A635B]">
                <tr>
                  <th className="py-3.5 px-4">Booking</th>
                  <th className="py-3.5 px-4">Costume &amp; Dancer</th>
                  <th className="py-3.5 px-4">Dates</th>
                  <th className="py-3.5 px-4">Your Payout</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DA]">
                {rentals.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#541B27] whitespace-nowrap">
                      {r.bookingCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#252321]">{r.productTitle}</p>
                      <p className="text-[#6A635B]">
                        {r.renterName} &bull; Size {r.size} &bull; {r.renterPhone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {new Date(r.startDate).toLocaleDateString('en-AU')} –{' '}
                      {new Date(r.endDate).toLocaleDateString('en-AU')} ({r.durationDays}d)
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <strong className="text-[#541B27]">{formatRupees(r.sellerPayout)}</strong>
                      <div className="text-[11px] text-[#6A635B]">
                        Fee {formatRupees(r.rentalFee)} (−{r.commissionPercent}% platform fee)
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6EE] border border-[#C5A15B]/50 text-[#541B27] font-semibold">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                      {r.status === 'PENDING' && (
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => updateStatus(r.id, 'CONFIRMED')}
                          className="px-3 py-1.5 rounded-lg bg-[#541B27] text-white font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {r.status === 'CONFIRMED' && (
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => updateStatus(r.id, 'DISPATCHED')}
                          className="px-3 py-1.5 rounded-lg bg-[#541B27] text-white font-semibold cursor-pointer"
                        >
                          Dispatched
                        </button>
                      )}
                      {(r.status === 'DISPATCHED' || r.status === 'RETURNED') && (
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => updateStatus(r.id, 'COMPLETED')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirm Safe Return</span>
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

export default VendorRentalsPage;

