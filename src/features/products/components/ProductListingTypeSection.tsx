import React from 'react';
import { ShoppingBag, CalendarClock, Repeat } from 'lucide-react';
import { FormField } from '../../../components/ui/FormField';

export type ListingType = 'BUY' | 'RENT' | 'BOTH';

export interface RentalPricing {
  rental_price_3day: number | null;
  rental_price_5day: number | null;
  rental_price_7day: number | null;
  security_deposit: number | null;
}

interface Props {
  listingType: ListingType;
  rental: RentalPricing;
  onListingTypeChange: (val: ListingType) => void;
  onRentalChange: (val: RentalPricing) => void;
  fieldErrors: Record<string, string>;
  readOnly?: boolean;
}

const OPTIONS: { id: ListingType; label: string; desc: string; icon: React.ElementType }[] = [
  { id: 'BUY', label: 'Sell only', desc: 'Customers buy and keep it.', icon: ShoppingBag },
  { id: 'RENT', label: 'Rent only', desc: 'Customers rent for 3, 5 or 7 days.', icon: CalendarClock },
  { id: 'BOTH', label: 'Rent & sell', desc: 'Offer both options.', icon: Repeat },
];

export const ProductListingTypeSection: React.FC<Props> = ({
  listingType,
  rental,
  onListingTypeChange,
  onRentalChange,
  fieldErrors,
  readOnly = false,
}) => {
  const isRental = listingType === 'RENT' || listingType === 'BOTH';
  const toVal = (n: number | null) => (n === null || n === undefined ? '' : String(n));
  const set = (key: keyof RentalPricing) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = parseFloat(e.target.value);
    onRentalChange({ ...rental, [key]: isNaN(num) ? null : Math.round(num) });
  };

  return (
    <div id="section-listing-type" className="bg-white rounded-2xl border border-[#EAE5DB] p-5 sm:p-6 space-y-5 shadow-xs">
      <div className="border-b border-[#EAE5DB] pb-3.5">
        <h3 className="text-sm sm:text-base font-bold text-[#252321]">Sell or Rent?</h3>
        <p className="text-xs text-[#6A635B]">
          Choose how customers can get this costume. Rentals include a refundable security bond held by Vastrakosa.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Listing type">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = listingType === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={readOnly}
              onClick={() => onListingTypeChange(opt.id)}
              className={`text-left rounded-xl border px-4 py-3 transition-colors disabled:opacity-60 ${
                active ? 'border-[#541B27] bg-[#F7EDEF]' : 'border-[#EAE5DB] hover:border-[#C5A15B] bg-white'
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-[#252321]">
                <Icon className={`w-4 h-4 ${active ? 'text-[#541B27]' : 'text-[#8A7F73]'}`} />
                {opt.label}
              </span>
              <span className="block text-[11px] text-[#6A635B] mt-1">{opt.desc}</span>
            </button>
          );
        })}
      </div>

      {isRental && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField
            id="rental-3day"
            label="3-day rental (₹)"
            type="number"
            min={1}
            required
            disabled={readOnly}
            prefixText="₹"
            value={toVal(rental.rental_price_3day)}
            onChange={set('rental_price_3day')}
            placeholder="2500"
            error={fieldErrors['rental_price_3day']}
          />
          <FormField
            id="rental-5day"
            label="5-day rental (₹)"
            type="number"
            min={1}
            disabled={readOnly}
            prefixText="₹"
            value={toVal(rental.rental_price_5day)}
            onChange={set('rental_price_5day')}
            placeholder="Optional"
            hint="Leave blank to auto-calculate."
          />
          <FormField
            id="rental-7day"
            label="7-day rental (₹)"
            type="number"
            min={1}
            disabled={readOnly}
            prefixText="₹"
            value={toVal(rental.rental_price_7day)}
            onChange={set('rental_price_7day')}
            placeholder="Optional"
            hint="Leave blank to auto-calculate."
          />
          <FormField
            id="rental-bond"
            label="Security bond (₹)"
            type="number"
            min={0}
            disabled={readOnly}
            prefixText="₹"
            value={toVal(rental.security_deposit)}
            onChange={set('security_deposit')}
            placeholder="Optional"
            hint="Refunded after safe return."
          />
        </div>
      )}
    </div>
  );
};

export default ProductListingTypeSection;

