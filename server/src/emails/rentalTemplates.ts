import { env } from '../config/env.js';
import type { MailMessage } from '../lib/mailer.js';

/**
 * Rental booking email templates (customer, super admin, seller, status updates).
 * Amounts on the booking are stored in minor units (paise), same as the storefront.
 */

const escape = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

// Matches the storefront's current display currency (src/utils/currency.ts).
const money = (minor: number) => `₹${Math.round((minor || 0) / 100).toLocaleString('en-IN')}`;
const day = (d: Date | string) =>
  new Date(d).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title></head>
<body style="margin:0;background:#FAF6EE;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#252321">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF6EE;padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #EAE2D3;border-radius:18px;overflow:hidden">
        <tr><td style="background:#541B27;padding:22px 28px;border-bottom:3px solid #C5A15B">
          <span style="font-family:Georgia,serif;font-size:22px;font-weight:bold;color:#F7F2E9">${escape(env.APP_NAME)}</span>
          <div style="font-size:10px;letter-spacing:2px;color:#E6CA8A;margin-top:2px">CLASSICAL DANCE COSTUMES • RENT • BUY • SELL</div>
        </td></tr>
        <tr><td style="padding:28px">${bodyHtml}</td></tr>
        <tr><td style="padding:18px 28px;border-top:1px solid #EEEAE2;font-size:11px;color:#8A7F72">
          This is an automated message from ${escape(env.APP_NAME)}.${env.SUPPORT_EMAIL ? ` Questions? <a href="mailto:${escape(env.SUPPORT_EMAIL)}" style="color:#541B27">${escape(env.SUPPORT_EMAIL)}</a>` : ''}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function row(label: string, value: string, bold = false) {
  return `<tr><td style="padding:6px 0;font-size:13px;color:#6A635B">${escape(label)}</td><td style="padding:6px 0;font-size:13px;text-align:right;color:#252321;${bold ? 'font-weight:bold' : ''}">${value}</td></tr>`;
}

function summaryTable(r: any, opts: { showPayout?: boolean; showCommission?: boolean } = {}) {
  const addr = r.deliveryAddress || {};
  const rows = [
    row('Booking code', `<strong>${escape(r.bookingCode)}</strong>`),
    row('Costume', escape(r.product?.title || 'Classical Dance Costume')),
    row('Size', escape(r.size)),
    row('Rental period', `${escape(day(r.startDate))} → ${escape(day(r.endDate))} (${r.durationDays} days)`),
    row('Deliver to', escape([addr.street, addr.suburb, addr.state, addr.postcode].filter(Boolean).join(', '))),
    row('Rental fee', money(r.rentalFeePaise)),
    row('Refundable security bond', money(r.securityDepositPaise)),
    row('Shipping (tracked + return satchel)', money(r.shippingFeePaise)),
    row('Total', money(r.totalPaidPaise), true),
  ];
  if (opts.showCommission) rows.push(row(`Platform commission (${r.commissionPercent}%)`, money(r.commissionPaise)));
  if (opts.showPayout) rows.push(row('Seller payout', money(r.sellerPayoutPaise), true));
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;border-top:1px solid #EEEAE2;border-bottom:1px solid #EEEAE2">${rows.join('')}</table>`;
}

function button(href: string, label: string) {
  return `<p style="margin:22px 0 0"><a href="${escape(href)}" style="display:inline-block;background:#541B27;color:#F7F2E9;text-decoration:none;font-size:13px;font-weight:bold;letter-spacing:1px;padding:12px 22px;border-radius:999px">${escape(label)}</a></p>`;
}

function textSummary(r: any) {
  const addr = r.deliveryAddress || {};
  return [
    `Booking code: ${r.bookingCode}`,
    `Costume: ${r.product?.title || 'Classical Dance Costume'} (size ${r.size})`,
    `Rental period: ${day(r.startDate)} -> ${day(r.endDate)} (${r.durationDays} days)`,
    `Deliver to: ${[addr.street, addr.suburb, addr.state, addr.postcode].filter(Boolean).join(', ')}`,
    `Rental fee: ${money(r.rentalFeePaise)}`,
    `Security bond (refundable): ${money(r.securityDepositPaise)}`,
    `Shipping: ${money(r.shippingFeePaise)}`,
    `Total: ${money(r.totalPaidPaise)}`,
  ].join('\n');
}

export function rentalBookedCustomerTemplate(r: any): Omit<MailMessage, 'to'> {
  const subject = `Rental booking received — ${r.bookingCode}`;
  const html = layout(
    subject,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 10px;color:#541B27">Your costume is reserved</h1>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#4A4540">Hi ${escape(r.renterName)}, thank you for renting with ${escape(env.APP_NAME)}. The seller has been notified and will confirm and dispatch your costume before your start date.</p>
     ${summaryTable(r)}
     <p style="font-size:12px;line-height:1.6;color:#6A635B;margin:0">Your security bond is held safely and refunded in full once the costume is returned in good condition.</p>
     ${button(`${env.APP_URL}/account?tab=rentals`, 'View my rentals')}`
  );
  const text = `Hi ${r.renterName},\n\nYour ${env.APP_NAME} rental booking has been received.\n\n${textSummary(r)}\n\nYour security bond is refunded once the costume is returned in good condition.\nView your rentals: ${env.APP_URL}/account?tab=rentals`;
  return { subject, html, text };
}

export function rentalBookedAdminTemplate(r: any): Omit<MailMessage, 'to'> {
  const subject = `New rental booking ${r.bookingCode} — ${r.product?.title || 'Costume'}`;
  const html = layout(
    subject,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 10px;color:#541B27">New rental booking</h1>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#4A4540">
       <strong>${escape(r.renterName)}</strong> (${escape(r.renterEmail)}, ${escape(r.renterPhone)}) booked a rental from
       <strong>${escape(r.vendor?.storeName || `${env.APP_NAME} Curated`)}</strong>.
     </p>
     ${summaryTable(r, { showCommission: true, showPayout: true })}
     ${r.notes ? `<p style="font-size:13px;color:#4A4540"><strong>Customer notes:</strong> ${escape(r.notes)}</p>` : ''}
     ${button(`${env.APP_URL}/admin/rentals`, 'Open rental bookings')}`
  );
  const text = `New rental booking from ${r.renterName} (${r.renterEmail}, ${r.renterPhone}).\nSeller: ${r.vendor?.storeName || 'Curated'}\n\n${textSummary(r)}\nCommission (${r.commissionPercent}%): ${money(r.commissionPaise)}\nSeller payout: ${money(r.sellerPayoutPaise)}\n\n${env.APP_URL}/admin/rentals`;
  return { subject, html, text };
}

export function rentalBookedVendorTemplate(r: any): Omit<MailMessage, 'to'> {
  const subject = `New rental request ${r.bookingCode} — please confirm`;
  const html = layout(
    subject,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 10px;color:#541B27">You have a new rental</h1>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#4A4540">Hi ${escape(r.vendor?.storeName || 'there')}, <strong>${escape(r.renterName)}</strong> has booked your costume. Please confirm the booking and dispatch it before the start date.</p>
     ${summaryTable(r, { showCommission: true, showPayout: true })}
     ${r.notes ? `<p style="font-size:13px;color:#4A4540"><strong>Customer notes:</strong> ${escape(r.notes)}</p>` : ''}
     ${button(`${env.APP_URL}/vendor/rentals`, 'Manage rental')}`
  );
  const text = `New rental request from ${r.renterName}.\n\n${textSummary(r)}\nYour payout: ${money(r.sellerPayoutPaise)}\n\nConfirm and dispatch: ${env.APP_URL}/vendor/rentals`;
  return { subject, html, text };
}

const STATUS_COPY: Record<string, { heading: string; line: string }> = {
  CONFIRMED: { heading: 'Your rental is confirmed', line: 'The seller has confirmed your booking and is preparing your costume.' },
  DISPATCHED: { heading: 'Your costume is on its way', line: 'Your costume has been dispatched with tracked express delivery.' },
  RETURNED: { heading: 'Return received', line: 'We have received your returned costume. It is now being inspected before your bond is released.' },
  COMPLETED: { heading: 'Rental completed — bond refunded', line: 'Thank you for returning the costume in great condition. Your security bond has been released.' },
  DISPUTED: { heading: 'Your rental needs attention', line: 'An issue was raised on your rental. Our team will contact you shortly.' },
  CANCELLED: { heading: 'Your rental was cancelled', line: 'This rental booking has been cancelled. Any amount paid will be refunded.' },
};

export function rentalStatusCustomerTemplate(r: any): Omit<MailMessage, 'to'> {
  const copy = STATUS_COPY[r.status] || { heading: `Rental update: ${r.status}`, line: 'Your rental booking status has changed.' };
  const subject = `${copy.heading} — ${r.bookingCode}`;
  const extra = [
    r.trackingCode ? `<p style="font-size:13px;color:#4A4540"><strong>Tracking code:</strong> ${escape(r.trackingCode)}</p>` : '',
    r.status === 'COMPLETED' ? `<p style="font-size:13px;color:#4A4540"><strong>Bond refunded:</strong> ${money(r.bondRefundedPaise)}</p>` : '',
    r.disputeReason ? `<p style="font-size:13px;color:#4A4540"><strong>Details:</strong> ${escape(r.disputeReason)}</p>` : '',
  ].join('');
  const html = layout(
    subject,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 10px;color:#541B27">${escape(copy.heading)}</h1>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#4A4540">Hi ${escape(r.renterName)}, ${escape(copy.line)}</p>
     ${extra}
     ${summaryTable(r)}
     ${button(`${env.APP_URL}/account?tab=rentals`, 'View my rentals')}`
  );
  const text = `Hi ${r.renterName},\n\n${copy.heading}. ${copy.line}\n${r.trackingCode ? `Tracking: ${r.trackingCode}\n` : ''}\n${textSummary(r)}`;
  return { subject, html, text };
}

export function rentalStatusStaffTemplate(r: any, audience: 'admin' | 'vendor'): Omit<MailMessage, 'to'> {
  const subject = `Rental ${r.bookingCode} is now ${String(r.status).toLowerCase()}`;
  const link = audience === 'admin' ? `${env.APP_URL}/admin/rentals` : `${env.APP_URL}/vendor/rentals`;
  const html = layout(
    subject,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 10px;color:#541B27">Rental status updated</h1>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#4A4540">Booking <strong>${escape(r.bookingCode)}</strong> for ${escape(r.renterName)} is now <strong>${escape(r.status)}</strong> (bond: ${escape(r.bondStatus)}).</p>
     ${summaryTable(r, { showCommission: true, showPayout: true })}
     ${button(link, 'Open rentals')}`
  );
  const text = `Rental ${r.bookingCode} for ${r.renterName} is now ${r.status} (bond ${r.bondStatus}).\n\n${textSummary(r)}\n\n${link}`;
  return { subject, html, text };
}
