import React from 'react';
import { X, Printer, Sparkles } from 'lucide-react';
import { formatRupees } from '../../utils/currency';

export interface InvoiceItem {
  id?: string | number;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  total?: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  issueDate?: string;
  dueDate?: string;
  terms?: string;

  // Seller / Practice details
  fromName?: string;
  fromStreet?: string;
  fromCity?: string;
  fromEmail?: string;

  // Buyer / Client details
  clientContact?: string;
  clientCompany?: string;
  clientAddress?: string;
  clientEmail?: string;

  // Items
  items: InvoiceItem[];

  // Totals
  subtotal: number;
  discount?: number;
  shipping?: number;
  total: number;
  balanceDue?: number;
  isPaid?: boolean;
  paymentMethod?: string;
  notes?: string;
}

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: InvoiceData;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  if (!isOpen) return null;

  // Hard limit to max 3 items as requested by user ("many products then only show 2 or 3, maximum")
  const MAX_DISPLAY_ITEMS = 3;
  const displayedItems = data.items.slice(0, MAX_DISPLAY_ITEMS);
  const remainingCount = data.items.length - displayedItems.length;

  const handlePrint = () => {
    window.print();
  };

  const invoiceNum = data.invoiceNumber || '2026-001';
  const displayInvoiceTag = invoiceNum.startsWith('#') ? invoiceNum : `#${invoiceNum}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:overflow-visible">
      
      {/* Print-specific Stylesheet to force single 1-page output and exact colors */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 6mm 8mm;
          }
          body {
            background: #FAF7F2 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-full-page {
            max-width: 100% !important;
            width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .scallop-print {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Floating Action Controls (Hidden when printing) */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2 no-print">
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#582BE8] hover:bg-[#4820CA] text-white text-xs font-semibold rounded-full shadow-lg transition-transform hover:scale-105"
        >
          <Printer className="w-4 h-4" />
          <span>Print / PDF</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="p-2 bg-white hover:bg-stone-100 text-stone-700 rounded-full shadow-lg border border-stone-200 transition-colors"
          aria-label="Close invoice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Single-Page Invoice Document */}
      <div className="print-full-page relative w-full max-w-2xl sm:max-w-3xl bg-[#FAF7F2] text-[#252321] rounded-3xl sm:rounded-[36px] shadow-2xl border border-[#ECE7DD] p-4 sm:p-10 mt-14 mb-6 sm:my-6 print:my-0 print:rounded-none">
        
        {/* Top Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-4 mb-4 sm:mb-6">
          <div className="font-bold text-sm sm:text-base text-[#252321] tracking-tight">
            {data.fromName || 'Vastrakosa Curated Marketplace'}
          </div>
          <div className="font-mono font-bold text-sm sm:text-base text-[#582BE8]">
            {displayInvoiceTag}
          </div>
        </div>

        {/* Massive Bold Title */}
        <h1 className="font-extrabold text-4xl sm:text-7xl text-[#582BE8] tracking-tight uppercase leading-none mb-6 sm:mb-8 font-sans">
          INVOICE
        </h1>

        {/* 3-Column Meta Details */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 mb-7 sm:mb-8 items-start">
          
          {/* FROM */}
          <div className="sm:col-span-4 space-y-1 text-xs">
            <span className="block text-[10px] font-bold text-[#8E9B90] uppercase tracking-wider mb-1">
              FROM
            </span>
            <p className="font-bold text-[#252321] text-xs sm:text-sm">
              {data.fromName || 'Vastrakosa Natural Products'}
            </p>
            <p className="text-[#6A635B] leading-relaxed text-[11px] sm:text-xs">
              {data.fromStreet || '12 Artisan Lane, Indiranagar'}
              <br />
              {data.fromCity || 'Bengaluru, Karnataka 560038'}
              <br />
              {data.fromEmail || 'billing@vastrakosa.local'}
            </p>
          </div>

          {/* BILL TO */}
          <div className="sm:col-span-4 space-y-1 text-xs">
            <span className="block text-[10px] font-bold text-[#8E9B90] uppercase tracking-wider mb-1">
              BILL TO
            </span>
            <p className="font-bold text-[#252321] text-xs sm:text-sm">
              {data.clientContact || 'Valued Customer'}
            </p>
            <p className="text-[#6A635B] leading-relaxed text-[11px] sm:text-xs">
              {data.clientCompany && (
                <>
                  <span className="text-[#3B4A3D] font-medium">{data.clientCompany}</span>
                  <br />
                </>
              )}
              {data.clientAddress || 'Delivery Address on File'}
              <br />
              {data.clientEmail || 'customer@vastrakosa.local'}
            </p>
          </div>

          {/* RIGHT BADGE: Invoice No, Dates, Terms */}
          <div className="sm:col-span-4 bg-[#FAF7F2] border border-[#FBCFE8] rounded-2xl p-3.5 relative text-xs shadow-xs">
            {/* Cute Sparkle Star */}
            <div className="absolute -top-2 right-6 text-[#582BE8] bg-[#FAF7F2] px-1">
              <Sparkles className="w-3.5 h-3.5 fill-[#582BE8]" />
            </div>

            <div className="space-y-1.5 text-[11px] sm:text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#6A635B]">Invoice no.</span>
                <span className="font-bold font-mono text-[#252321]">{data.invoiceNumber || '2026-001'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#6A635B]">Issue date</span>
                <span className="font-semibold text-[#252321]">{data.issueDate || '6 Nov 2026'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#6A635B]">Due date</span>
                <span className="font-semibold text-[#252321]">{data.dueDate || 'Immediate'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#6A635B]">Terms</span>
                <span className="font-bold text-[#582BE8]">{data.terms || 'Paid in Full'}</span>
              </div>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* CENTERPIECE: VIBRANT PINK SCALLOPED TICKET TABLE                          */}
        {/* ========================================================================= */}
        <div className="relative mb-6 sm:mb-8 overflow-hidden rounded-xl shadow-md">
          
          {/* Top Scallop Repeating Wave */}
          <div className="w-full h-3 overflow-hidden leading-none bg-[#FAF7F2] -mb-[1px]">
            <svg
              className="w-full h-3 text-[#EE4966] scallop-print"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              viewBox="0 0 1000 12"
            >
              <defs>
                <pattern id="scallop-top-pattern" x="0" y="0" width="24" height="12" patternUnits="userSpaceOnUse">
                  <path d="M 0 12 A 12 12 0 0 1 24 12 Z" fill="#EE4966" />
                </pattern>
              </defs>
              <rect width="1000" height="12" fill="url(#scallop-top-pattern)" />
            </svg>
          </div>

          {/* Main Pink Table Body */}
          <div className="bg-[#EE4966] text-white px-3.5 sm:px-7 py-4 scallop-print overflow-x-auto">
            <div className="min-w-[360px] space-y-3">
            {/* Table Column Headers */}
            <div className="grid grid-cols-12 gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-white/90 border-b border-white/30 pb-2.5">
              <div className="col-span-1">#</div>
              <div className="col-span-6">DESCRIPTION</div>
              <div className="col-span-1 text-center">QTY</div>
              <div className="col-span-2 text-right">PRICE</div>
              <div className="col-span-2 text-right">AMOUNT</div>
            </div>

            {/* Product Rows (Max 3 items as strictly specified) */}
            <div className="space-y-3">
              {displayedItems.map((item, index) => {
                const lineTotal = item.total ?? item.price * item.quantity;
                return (
                  <div
                    key={item.id || index}
                    className="grid grid-cols-12 gap-2 items-center text-xs sm:text-sm border-b border-dashed border-white/25 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div className="col-span-1 font-mono text-white/90 text-xs sm:text-sm font-semibold">
                      {index + 1}
                    </div>
                    <div className="col-span-6 pr-2 min-w-0">
                      <p className="font-bold text-white text-xs sm:text-sm leading-snug">
                        {item.name}
                      </p>
                      {item.description && (
                        <p className="text-[10px] sm:text-[11px] text-white/80 line-clamp-1 mt-0.5">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="col-span-1 text-center font-semibold text-white text-xs sm:text-sm">
                      {item.quantity}
                    </div>
                    <div className="col-span-2 text-right font-medium text-white/95 text-xs sm:text-sm whitespace-nowrap">
                      {formatRupees(item.price)}
                    </div>
                    <div className="col-span-2 text-right font-extrabold text-white text-xs sm:text-sm whitespace-nowrap">
                      {formatRupees(lineTotal)}
                    </div>
                  </div>
                );
              })}

              {/* Overflow notice if order has many items */}
              {remainingCount > 0 && (
                <div className="pt-1 text-[11px] text-white/85 italic border-t border-white/20">
                  + {remainingCount} more product{remainingCount > 1 ? 's' : ''} in shipment (see packing slip for complete itemization)
                </div>
              )}
            </div>
            </div>
          </div>

          {/* Bottom Scallop Repeating Wave */}
          <div className="w-full h-3 overflow-hidden leading-none bg-[#FAF7F2] -mt-[1px]">
            <svg
              className="w-full h-3 text-[#EE4966] scallop-print"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              viewBox="0 0 1000 12"
            >
              <defs>
                <pattern id="scallop-bottom-pattern" x="0" y="0" width="24" height="12" patternUnits="userSpaceOnUse">
                  <path d="M 0 0 A 12 12 0 0 0 24 0 Z" fill="#EE4966" />
                </pattern>
              </defs>
              <rect width="1000" height="12" fill="url(#scallop-bottom-pattern)" />
            </svg>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* BOTTOM SECTION: NOTES (LEFT) & TOTALS + PURPLE CARD (RIGHT)                */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
          
          {/* Notes (Left) */}
          <div className="sm:col-span-6 space-y-1.5 text-xs">
            <span className="font-extrabold text-[10px] sm:text-xs text-[#582BE8] uppercase tracking-wider block">
              NOTES
            </span>
            <p className="text-[11px] sm:text-xs text-[#6A635B] leading-relaxed">
              {data.notes ||
                'Tax invoice issued under GST regulations. Standard 7-day return policy for eligible curated goods. Thank you for supporting authentic curated craftsmanship.'}
            </p>
            {data.paymentMethod && (
              <p className="text-[10px] text-[#8E9B90]">
                Payment Reference: <strong className="text-[#252321] uppercase">{data.paymentMethod}</strong>
              </p>
            )}
          </div>

          {/* Subtotals & Electric Purple Balance Due Card (Right) */}
          <div className="sm:col-span-6 space-y-3">
            <div className="space-y-1.5 text-xs text-[#6A635B]">
              <div className="flex justify-between items-center">
                <span>Subtotal</span>
                <span className="font-semibold text-[#252321]">{formatRupees(data.subtotal)}</span>
              </div>
              {Boolean(data.discount && data.discount > 0) && (
                <div className="flex justify-between items-center text-[#DC2626]">
                  <span>Discount</span>
                  <span>- {formatRupees(data.discount!)}</span>
                </div>
              )}
              {Boolean(data.shipping && data.shipping > 0) && (
                <div className="flex justify-between items-center">
                  <span>Shipping Fee</span>
                  <span className="font-semibold text-[#252321]">{formatRupees(data.shipping!)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-1 border-t border-[#ECE7DD] text-xs font-bold text-[#252321]">
                <span>Total</span>
                <span>{formatRupees(data.total)}</span>
              </div>
            </div>

            {/* Electric Purple Hero Card */}
            <div className="bg-[#582BE8] text-white rounded-2xl p-3.5 sm:p-4 flex items-center justify-between shadow-md scallop-print">
              <span className="text-xs sm:text-sm font-semibold tracking-wide">
                {data.isPaid !== false ? 'Amount Paid' : 'Balance due'}
              </span>
              <span className="text-xl sm:text-3xl font-extrabold tracking-tight font-sans">
                {formatRupees(data.balanceDue ?? data.total)}
              </span>
            </div>

            {/* Due Date or Payment Status Subtitle */}
            <div className="text-right text-[10px] sm:text-[11px] text-[#6A635B] font-medium">
              {data.isPaid !== false
                ? `Paid in full on ${data.issueDate || '6 Nov 2026'}`
                : `Due by ${data.dueDate || '20 Nov 2026'}`}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default InvoiceModal;
