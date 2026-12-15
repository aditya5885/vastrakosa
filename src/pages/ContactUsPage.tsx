import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  ChevronDown,
  Clock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { axiosClient } from '../api/client';
import { useLivePlatformSettings } from '../utils/platformSync';

const AU_STATES = [
  'Victoria (VIC)',
  'New South Wales (NSW)',
  'Queensland (QLD)',
  'Western Australia (WA)',
  'South Australia (SA)',
  'Australian Capital Territory (ACT)',
  'Tasmania (TAS)',
  'Northern Territory (NT)',
];

const FAQS = [
  {
    q: 'How do classical dance costume rentals work across Australia?',
    a: 'Choose your costume, size, and 3, 5, or 7-day rental window. Your costume arrives pressed and stage-ready via express parcel post, and you simply return it using the prepaid label after your recital.',
  },
  {
    q: 'How can I list my own costume to earn commission?',
    a: 'Click "Become a Seller" or select "Become a Seller / List Costume" in the form here. There is $0 upfront fee — once approved, dancers across Australia can rent or buy your costume and you earn on every booking.',
  },
  {
    q: 'Are rental costumes cleaned and sanitised between performances?',
    a: 'Yes. Every silk costume and temple jewellery set undergoes gentle specialist care, steaming, and quality inspection before dispatch.',
  },
  {
    q: 'Do you support dance schools and Arangetram group bookings?',
    a: 'Absolutely. Select "Dance Academy / Group Booking" in the enquiry form with your recital date, dance form, and group size for coordinated sets.',
  },
];

export const ContactUsPage: React.FC = () => {
  const { showToast } = useStore();
  const { settings } = useLivePlatformSettings();
  const [searchParams] = useSearchParams();

  const displayPhone = settings.compliance?.support_phone || '+61 400 000 000';
  const displayEmail = settings.compliance?.support_email || 'hello@vastrakosa.com.au';
  const displayAddress =
    settings.compliance?.registered_office_address ||
    'Melbourne, VIC 3000, Australia (Online Dispatch Nationwide)';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState('Victoria (VIC)');
  const [inquiryType, setInquiryType] = useState(
    searchParams.get('inquiry') || 'costume-rental'
  );
  const [categoryInterest, setCategoryInterest] = useState('Bharatanatyam');

  useEffect(() => {
    const q = searchParams.get('inquiry');
    if (q) setInquiryType(q);
  }, [searchParams]);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) {
      showToast('Please fill in your name, email, and message.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await axiosClient.post('/api/v1/contact/', {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        state,
        inquiryType,
        categoryInterest,
        preferredLanguage: 'English',
        message: message.trim(),
      });
      const ticketId =
        res.data?.ticketId || `VK-TKT-${Math.floor(100000 + Math.random() * 900000)}`;
      setSubmittedTicket(ticketId);
      showToast(`Enquiry #${ticketId} received! We will get back to you shortly.`, 'success');
    } catch (err: any) {
      const errMsg =
        err.message || err.response?.data?.message || 'Failed to submit enquiry. Please try again.';
      showToast(errMsg, 'warning');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedTicket(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="bg-[#FAF6EE] min-h-screen text-[#252321] pb-20">
      {/* Editorial Deep-Maroon Header Banner */}
      <section className="relative bg-[#26070F] text-white py-16 sm:py-24 overflow-hidden border-b border-[#C5A15B]/30">
        <img
          src="/vastrakosa-seller-banner.jpg"
          alt="Contact Vastrakosa"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(32,6,13,0.85) 0%, rgba(44,10,19,0.78) 60%, rgba(28,5,11,0.94) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1100px] mx-auto px-5 sm:px-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E6CA8A]">
            Contact Vastrakosa &bull; Australia
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-[58px] font-medium text-white leading-tight">
            Here for Every <span className="italic text-[#E6CA8A]">Recital &amp; Enquiry.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#F7E7BE]/85 font-light max-w-xl mx-auto">
            Questions about costume rentals, sizing, group academy bookings, or listing your own costumes? Reach out anytime.
          </p>
        </div>
      </section>

      {/* Main Content: Contact Details + Form */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 -mt-8 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Direct Contact Info Cards */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-[#E5DAC8] p-6 shadow-sm space-y-5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#C5A15B]">
                Direct Channels
              </p>

              <a
                href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                className="flex items-start gap-3.5 group"
              >
                <span className="w-10 h-10 rounded-full bg-[#541B27] text-[#E6CA8A] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#6A635B]">Phone &amp; WhatsApp</p>
                  <p className="text-sm font-semibold text-[#252321] group-hover:text-[#541B27] transition-colors">
                    {displayPhone}
                  </p>
                </div>
              </a>

              <a href={`mailto:${displayEmail}`} className="flex items-start gap-3.5 group">
                <span className="w-10 h-10 rounded-full bg-[#541B27] text-[#E6CA8A] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#6A635B]">Email</p>
                  <p className="text-sm font-semibold text-[#252321] group-hover:text-[#541B27] break-all transition-colors">
                    {displayEmail}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-full bg-[#541B27] text-[#E6CA8A] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#6A635B]">Dispatch Hub</p>
                  <p className="text-sm text-[#252321] leading-relaxed">{displayAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-3 border-t border-[#EFE7DA]">
                <span className="w-10 h-10 rounded-full bg-[#FAF6EE] border border-[#C5A15B]/40 text-[#541B27] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#6A635B]">Support Hours</p>
                  <p className="text-xs text-[#252321]">Mon – Sat · 9:00 AM – 7:00 PM AEST</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Enquiry Form */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5DAC8] p-7 sm:p-10 shadow-sm">
            {submittedTicket ? (
              <div className="py-10 text-center space-y-4">
                <span className="w-14 h-14 rounded-full bg-[#541B27] text-[#E6CA8A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </span>
                <h2 className="font-serif text-3xl font-medium text-[#252321]">Enquiry Received</h2>
                <p className="text-sm text-[#6A635B] max-w-md mx-auto">
                  Reference <strong className="text-[#541B27]">#{submittedTicket}</strong> has been logged. Our Australian support team will reply to <strong>{email}</strong> shortly.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-4 px-7 py-3 rounded-full bg-[#541B27] hover:bg-[#6A2231] text-white text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#C5A15B]">
                    Send a Message
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-medium text-[#252321]">
                    How Can We Help?
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#252321] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      placeholder="Your name"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm focus:outline-none focus:border-[#541B27]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252321] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm focus:outline-none focus:border-[#541B27]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#252321] mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+61 4XX XXX XXX"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm focus:outline-none focus:border-[#541B27]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252321] mb-1.5">
                      Australian State
                    </label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm focus:outline-none focus:border-[#541B27]"
                    >
                      {AU_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#252321] mb-1.5">
                      Enquiry Type
                    </label>
                    <select
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm focus:outline-none focus:border-[#541B27]"
                    >
                      <option value="costume-rental">Costume Rental Enquiry</option>
                      <option value="costume-purchase">Buy Costume / Sizing Help</option>
                      <option value="stitching-measurements">Custom Stitching &amp; Measurements</option>
                      <option value="become-seller">Become a Seller / List Costume</option>
                      <option value="academy-group">Dance Academy / Group Booking</option>
                      <option value="customer-support">General Support</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252321] mb-1.5">
                      Dance Form / Interest
                    </label>
                    <select
                      value={categoryInterest}
                      onChange={(e) => setCategoryInterest(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm focus:outline-none focus:border-[#541B27]"
                    >
                      <option value="Bharatanatyam">Bharatanatyam</option>
                      <option value="Mohiniyattam">Mohiniyattam</option>
                      <option value="Kuchipudi">Kuchipudi</option>
                      <option value="Kathak">Kathak</option>
                      <option value="Cinematic">Cinematic</option>
                      <option value="Lehengas, Shararas & Sarees">Lehengas, Shararas &amp; Sarees</option>
                      <option value="Temple Jewellery">Temple Jewellery</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252321] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    placeholder="Tell us your recital dates, preferred sizes, or details of the costume you'd like to list..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF6EE] border border-[#E5DAC8] text-sm focus:outline-none focus:border-[#541B27]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#541B27] hover:bg-[#6A2231] disabled:opacity-60 text-[#FAF6EE] text-xs font-semibold uppercase tracking-[0.18em] border border-[#C5A15B]/45 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#E6CA8A]" />
                  <span>{isSubmitting ? 'Sending...' : 'Send Enquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Clean FAQ Accordion */}
        <section className="mt-16 max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A15B]">
              Common Questions
            </p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium text-[#252321]">
              Frequently Asked <span className="italic text-[#541B27]">Questions</span>
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-2xl border border-[#E5DAC8] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-serif text-lg font-medium text-[#252321]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#541B27] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#6A635B] font-light leading-relaxed border-t border-[#EFE7DA] pt-3.5">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ContactUsPage;
