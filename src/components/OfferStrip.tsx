import React from 'react';
import { ShieldCheck, Truck, RefreshCw, CreditCard } from 'lucide-react';
import { useLivePlatformSettings } from '../utils/platformSync';
import { formatRupees } from '../utils/currency';

export const OfferStrip: React.FC = () => {
  const { freeShippingThreshold } = useLivePlatformSettings();

  return (
    <section className="max-w-[1360px] mx-auto px-3 sm:px-6 py-2">
      <div className="bg-white rounded-2xl border border-[#E2E7DF] p-4 sm:p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-[#252321] shadow-soft">
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#F7F2E9] border border-[#E5DAC8] text-[#541B27] flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#252321] leading-none">Vastrakosa Assured</p>
            <p className="text-[11px] text-[#6A635B] mt-1">100% Sanitized & Tested</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#F7F2E9] border border-[#E5DAC8] text-[#541B27] flex items-center justify-center flex-shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#252321] leading-none">Free Delivery</p>
            <p className="text-[11px] text-[#6A635B] mt-1">On orders above {formatRupees(freeShippingThreshold)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#F7F2E9] border border-[#E5DAC8] text-[#541B27] flex items-center justify-center flex-shrink-0">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#252321] leading-none">7 Days Replacement</p>
            <p className="text-[11px] text-[#6A635B] mt-1">Hassle-free doorstep pickup</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#F7F2E9] border border-[#E5DAC8] text-[#541B27] flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#252321] leading-none">Special Savings</p>
            <p className="text-[11px] text-[#6A635B] mt-1">10% off with EARTHY10</p>
          </div>
        </div>

      </div>
    </section>
  );
};
