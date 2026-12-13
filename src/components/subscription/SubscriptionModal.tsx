import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  X,
  ShieldCheck,
  Zap,
  Loader2,
  Info,
} from 'lucide-react';
import { axiosClient } from '../../api/client';
import { useToast } from '../vendor/Toast';

export interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  planType: 'CUSTOMER_DETAILS' | 'VENDOR_ORDERS_BOOKINGS';
  customPrice?: number;
  onSubscribed?: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  planType,
  customPrice,
  onSubscribed,
}) => {
  const { showToast } = useToast();
  const [isActivating, setIsActivating] = useState(false);

  if (!isOpen) return null;

  const isCustomer = planType === 'CUSTOMER_DETAILS';
  const planName = isCustomer ? 'Unlimited Monthly Access' : 'Unlimited Orders & Bookings';
  const price = customPrice ?? (isCustomer ? 199 : 499);
  const description = isCustomer
    ? 'Unlock unlimited contact numbers, verified direct emails, and locations of local manufacturers and practitioners.'
    : 'Unlock unlimited customer orders, delivery shipping addresses, and community service bookings for your store.';

  const features = isCustomer
    ? [
        'Unlimited verified vendor phone & direct contact access',
        'Direct inquiry & priority booking with manufacturers',
        'Verified workshop & local service addresses',
        '30 days unlimited access across all categories',
      ]
    : [
        'Unlimited customer order detail views',
        'Unlimited client service booking schedules & notes',
        'Full customer phone, email & shipping addresses',
        'Priority order notifications & dispatch tools',
      ];

  const handleActivateDemoSubscription = async () => {
    setIsActivating(true);
    try {
      const res = await axiosClient.post('/api/v1/subscriptions/demo-activate/', {
        type: planType,
      });

      showToast(
        res.data?.message || 'Demo subscription activated! Unlimited access granted.',
        'success'
      );

      // Trigger custom events so all components refresh their entitlement & unlocked state
      window.dispatchEvent(new CustomEvent('cf_subscription_updated'));
      if (onSubscribed) {
        onSubscribed();
      }
      onClose();
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Could not activate demo subscription. Please try again.';
      showToast(errorMsg, 'error');
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#FAF7F2] rounded-3xl shadow-2xl border border-[#ECE7DD] text-[#252321] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header Decorative Strip */}
        <div className="bg-gradient-to-r from-[#252321] to-[#541B27] text-white p-5 sm:p-7 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30 text-[11px] font-bold tracking-wide uppercase mb-3">
            <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>Demo Subscription Mode</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
            {planName}
          </h2>
          <p className="text-xs sm:text-sm text-stone-200 mt-1 max-w-md leading-relaxed">
            {description}
          </p>

          <div className="mt-4 flex flex-wrap items-baseline gap-2">
            <span className="font-serif text-3xl sm:text-4xl font-extrabold text-white">
              ₹{price}
            </span>
            <span className="text-xs text-stone-300 font-medium">/ month</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/20 text-white">
              Billed Monthly
            </span>
          </div>
        </div>

        {/* Plan Features */}
        <div className="p-5 sm:p-7 space-y-4 sm:space-y-5 bg-white">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#541B27]">
              What&apos;s Included in this Plan
            </p>
            <div className="space-y-2.5">
              {features.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-[#405042]">
                  <CheckCircle2 className="w-4 h-4 text-[#541B27] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Demo Notice Callout */}
          <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE5DB] flex items-start gap-2.5 text-xs text-[#506052]">
            <Info className="w-4 h-4 text-[#541B27] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-[#252321]">Testing Notice:</strong> Real payment gateway integration is currently in progress. Clicking <strong>Subscribe Now</strong> activates a 30-day demo subscription immediately without charging any card or payment.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleActivateDemoSubscription}
              disabled={isActivating}
              className="w-full py-3.5 px-6 rounded-2xl bg-[#541B27] hover:bg-[#4A101E] disabled:opacity-60 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              {isActivating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Activating Subscription...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" />
                  <span>Subscribe Now (Demo ₹{price}/mo)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={isActivating}
              className="w-full py-2 text-xs font-semibold text-[#6A635B] hover:text-[#252321] transition-colors"
            >
              Maybe Later
            </button>
          </div>

          <p className="text-[11px] text-center text-[#8E9B90] flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#541B27]" />
            <span>Secure 256-bit encrypted • Cancel anytime</span>
          </p>
        </div>

      </div>
    </div>
  );
};
export default SubscriptionModal;

