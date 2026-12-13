import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

const SECTIONS = [
  {
    title: '1. About Vastrakosa',
    body: 'Vastrakosa operates an online platform serving customers, classical dancers, dance academies, and independent costume owners across Australia. Through Vastrakosa, users may rent classical Indian dance costumes, purchase authentic dance attire and ethnic boutique products, or list their own costumes for rent or sale on a commission basis.',
  },
  {
    title: '2. Costume Rentals Across Australia',
    body: 'Rental bookings cover the selected duration (typically 3, 5, or 7 days) from delivery date. Costumes and temple jewellery must be returned using the provided return instructions in clean, unaltered condition. Normal wear from stage performance is expected; permanent stains, cuts, or missing jewellery pieces may incur a repair or replacement charge.',
  },
  {
    title: '3. Purchases & Boutique Orders',
    body: 'All listed prices are displayed clearly prior to checkout. Orders are dispatched via tracked courier across Australia. If an item arrives damaged or materially different from its listing, please contact us within 7 days of delivery for a replacement or refund.',
  },
  {
    title: '4. Listing Your Costumes (Sellers & Lenders)',
    body: 'Sellers and costume owners may register via Become a Seller with zero upfront listing fees. By listing an item on Vastrakosa, you confirm you own the item and that its photos, measurements, and condition are accurately represented. Vastrakosa retains an agreed platform commission upon each completed rental or sale and remits the net payout to your verified account.',
  },
  {
    title: '5. Account Responsibility & Conduct',
    body: 'You are responsible for keeping your account credentials secure and providing accurate delivery and contact information. Vastrakosa reserves the right to suspend accounts involved in fraudulent bookings, counterfeit listings, or misuse of rental attire.',
  },
  {
    title: '6. Contact & Support',
    body: 'For any questions regarding these Terms & Conditions, rental care, or seller payouts, please contact our Australian support team at hello@vastrakosa.com.au.',
  },
];

export const TermsPage: React.FC = () => {
  return (
    <div className="bg-[#FAF6EE] min-h-screen text-[#252321] pb-20">
      <section className="bg-[#26070F] text-white py-14 sm:py-20 border-b border-[#C5A15B]/30">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#E6CA8A] hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Vastrakosa</span>
          </Link>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E6CA8A]">
            Legal &bull; Australia
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-white">
            Terms &amp; <span className="italic text-[#E6CA8A]">Conditions</span>
          </h1>
          <p className="mt-3 text-xs text-[#F7E7BE]/75">
            Last updated: December 2026 &bull; Applies to all Vastrakosa rentals, purchases, and seller listings.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-10">
        <div className="bg-white rounded-2xl border border-[#E5DAC8] p-7 sm:p-10 space-y-8 shadow-sm">
          {SECTIONS.map((sec) => (
            <section key={sec.title} className="space-y-2.5">
              <h2 className="font-serif text-2xl font-medium text-[#541B27]">{sec.title}</h2>
              <p className="text-sm text-[#6A635B] font-light leading-relaxed">{sec.body}</p>
            </section>
          ))}

          <div className="pt-6 border-t border-[#EFE7DA] flex items-center gap-2.5 text-xs text-[#541B27]">
            <ShieldCheck className="w-4 h-4 text-[#C5A15B]" />
            <span>Vastrakosa Australia &bull; Classical Indian Dance Costumes &amp; Boutique Store</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsPage;
