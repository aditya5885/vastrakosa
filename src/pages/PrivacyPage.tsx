import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'When you rent a costume, place an order, register as a seller, or submit an enquiry on Vastrakosa, we collect only the details necessary to fulfil your request — such as your name, email address, Australian delivery address, phone number, and sizing or recital dates.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'We use your information strictly to process rental and purchase orders, coordinate express parcel delivery across Australia, verify seller listings and payouts, send order notifications, and provide customer support. We never sell your personal information to third parties.',
  },
  {
    title: '3. Seller Verification & Payout Data',
    body: 'For dancers and boutique partners who register to rent or sell costumes on Vastrakosa, identity and bank details submitted during onboarding are used solely for seller verification and commission payouts, and are stored securely with restricted administrative access.',
  },
  {
    title: '4. Security & Data Protection',
    body: 'Vastrakosa uses encrypted sessions, hashed passwords, and role-based access controls to safeguard your account and order history. Payment processing is handled through secure, compliant payment channels.',
  },
  {
    title: '5. Your Rights & Contact',
    body: 'You may request access to, correction of, or deletion of your personal data at any time by contacting our Australian privacy support at hello@vastrakosa.com.au.',
  },
];

export const PrivacyPage: React.FC = () => {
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
            Privacy &bull; Australia
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-white">
            Privacy <span className="italic text-[#E6CA8A]">Policy</span>
          </h1>
          <p className="mt-3 text-xs text-[#F7E7BE]/75">
            Last updated: December 2026 &bull; How Vastrakosa protects your personal information.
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
            <Lock className="w-4 h-4 text-[#C5A15B]" />
            <span>Vastrakosa Australia &bull; Your privacy and trust come first.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
