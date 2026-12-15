import { env } from '../config/env.js';
import type { MailMessage } from '../lib/mailer.js';

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title></head>
<body style="margin:0;background:#FAF6EE;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#252321">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF6EE;padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #EAE5DB;border-radius:20px;overflow:hidden">
        <tr><td style="background:#541B27;padding:22px 28px;border-bottom:3px solid #C5A15B">
          <span style="font-family:Georgia,serif;font-size:22px;font-weight:bold;color:#F7F2E9">${escape(env.APP_NAME)}</span>
          <div style="font-size:10px;letter-spacing:2px;color:#E6CA8A;margin-top:2px">CLASSICAL DANCE COSTUMES • RENT • BUY • SELL</div>
        </td></tr>
        <tr><td style="padding:28px">${bodyHtml}</td></tr>
        <tr><td style="padding:18px 28px;border-top:1px solid #EEEAE2;font-size:11px;color:#8A7F72">
          You received this email because of activity on your ${escape(env.APP_NAME)} account.
          If this wasn't you, you can safely ignore it${env.SUPPORT_EMAIL ? ` or contact <a href="mailto:${escape(env.SUPPORT_EMAIL)}" style="color:#541B27">${escape(env.SUPPORT_EMAIL)}</a>` : ''}.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function codeBlock(code: string): string {
  return `<div style="margin:22px 0;text-align:center">
    <span style="display:inline-block;font-family:Menlo,Consolas,monospace;font-size:30px;font-weight:bold;letter-spacing:10px;color:#223B28;background:#F4F1EA;border:1px solid #E3DDD1;border-radius:14px;padding:14px 22px">${code}</span>
  </div>`;
}

export function verifyEmailTemplate(name: string, code: string, minutes: number): Omit<MailMessage, 'to'> {
  const subject = `${code} is your ${env.APP_NAME} verification code`;
  const html = layout(
    subject,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 10px">Verify your email</h1>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#4A5A4C">Hi ${escape(name)}, welcome to ${escape(env.APP_NAME)}! Enter this code to verify your email and finish creating your account.</p>
     ${codeBlock(code)}
     <p style="font-size:12px;color:#7E8F80;margin:0">This code expires in ${minutes} minutes. Never share it with anyone.</p>`
  );
  const text = `Hi ${name},\n\nYour ${env.APP_NAME} verification code is: ${code}\nIt expires in ${minutes} minutes.\n\nIf you didn't create an account, ignore this email.`;
  return { subject, html, text };
}

export function resetPasswordTemplate(name: string, code: string, minutes: number): Omit<MailMessage, 'to'> {
  const subject = `${code} is your ${env.APP_NAME} password reset code`;
  const html = layout(
    subject,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 10px">Reset your password</h1>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#4A5A4C">Hi ${escape(name)}, we received a request to reset your password. Use this code to continue:</p>
     ${codeBlock(code)}
     <p style="font-size:12px;color:#7E8F80;margin:0">This code expires in ${minutes} minutes. If you didn't request a reset, your password is still safe — no action needed.</p>`
  );
  const text = `Hi ${name},\n\nYour ${env.APP_NAME} password reset code is: ${code}\nIt expires in ${minutes} minutes.\n\nIf you didn't request this, ignore this email.`;
  return { subject, html, text };
}

export function passwordChangedTemplate(name: string): Omit<MailMessage, 'to'> {
  const subject = `Your ${env.APP_NAME} password was changed`;
  const html = layout(
    subject,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 10px">Password changed</h1>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#4A5A4C">Hi ${escape(name)}, your password was just changed and all other devices were signed out.</p>
     <p style="font-size:14px;line-height:1.6;color:#4A5A4C">If this wasn't you, reset your password immediately at <a href="${escape(env.APP_URL)}/forgot-password" style="color:#2E4D34">${escape(env.APP_URL)}/forgot-password</a>.</p>`
  );
  const text = `Hi ${name},\n\nYour ${env.APP_NAME} password was changed and other devices were signed out.\nIf this wasn't you, reset it now: ${env.APP_URL}/forgot-password`;
  return { subject, html, text };
}

export function orderConfirmationEmailTemplate(order: any): Omit<MailMessage, 'to'> {
  const subject = `Order Confirmation #${order.orderNumber} — ${env.APP_NAME}`;
  const address = typeof order.shippingAddress === 'object' && order.shippingAddress ? order.shippingAddress : {};
  const addrText = [
    address.name || order.customerName,
    address.street,
    address.landmark,
    `${address.city || ''} ${address.state || ''} ${address.pincode || ''}`.trim(),
    address.country || 'India',
  ].filter(Boolean).join(', ');

  const itemsHtml = (order.items || []).map((it: any) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #EEEAE2;font-size:13px;color:#223B28">
        <strong>${escape(it.title || it.name || 'Artisan Product')}</strong>
        <div style="font-size:11px;color:#7E8F80">Qty: ${it.quantity} × ₹${it.unitPrice || it.price}</div>
      </td>
      <td style="padding:10px 0;border-bottom:1px solid #EEEAE2;text-align:right;font-size:13px;font-weight:600;color:#223B28">
        ₹${(it.totalPrice || (it.price * it.quantity))}
      </td>
    </tr>
  `).join('');

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 12px;border-radius:20px;background:#EAF1EA;color:#2E4D34;font-size:11px;font-weight:bold;letter-spacing:1px">ORDER CONFIRMED</span>
       <h1 style="font-family:Georgia,serif;font-size:24px;margin:10px 0 4px;color:#223B28">Thank You For Your Order!</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Order Reference: <strong>#${escape(order.orderNumber)}</strong></p>
     </div>

     <div style="background:#FAF7F2;padding:16px;border-radius:12px;margin-bottom:20px;font-size:12px;line-height:1.6;color:#4A5A4C">
       <div><strong>Recipient:</strong> ${escape(order.customerName)} (${escape(order.customerEmail)})</div>
       <div><strong>Delivery Option:</strong> Standard Delivery (3-4 business days)</div>
       <div><strong>Shipping Address:</strong> ${escape(addrText)}</div>
       <div><strong>Payment:</strong> ${escape(String(order.paymentMethod || 'cod').toUpperCase())}</div>
     </div>

     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px">
       <thead>
         <tr>
           <th align="left" style="font-size:11px;text-transform:uppercase;color:#7E8F80;padding-bottom:8px;border-bottom:2px solid #EAE5DB">Items</th>
           <th align="right" style="font-size:11px;text-transform:uppercase;color:#7E8F80;padding-bottom:8px;border-bottom:2px solid #EAE5DB">Price</th>
         </tr>
       </thead>
       <tbody>
         ${itemsHtml}
       </tbody>
     </table>

     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;line-height:1.8;color:#506052">
       ${order.discountAmount > 0 ? `
         <tr>
           <td>Coupon Discount ${order.couponCode ? `(${escape(order.couponCode)})` : ''}</td>
           <td align="right" style="color:#D82C20;font-weight:600">- ₹${order.discountAmount}</td>
         </tr>
       ` : ''}
       <tr>
         <td>Delivery Charge</td>
         <td align="right" style="font-weight:600">${order.shippingFee === 0 ? '<span style="color:#2E4D34">FREE</span>' : `₹${order.shippingFee}`}</td>
       </tr>
       <tr style="border-top:2px solid #243F29;font-size:16px;font-weight:bold;color:#223B28">
         <td style="padding-top:8px">Total Payable</td>
         <td align="right" style="padding-top:8px;color:#243F29">₹${order.totalAmount}</td>
       </tr>
     </table>

     <p style="font-size:12px;color:#7E8F80;margin:24px 0 0;text-align:center">
       Our verified artisans are preparing your package. You will receive real-time updates as your shipment progresses.
     </p>`
  );

  const text = `Thank you for your order #${order.orderNumber}!\n` +
    `Total: ₹${order.totalAmount}\n` +
    `Delivery: Standard Delivery\n` +
    `Shipping Address: ${addrText}\n\n` +
    `We will notify you once dispatched.`;

  return { subject, html, text };
}

export function orderStatusChangedTemplate(order: any, newStatus: string, reason?: string): Omit<MailMessage, 'to'> {
  const statusLabels: Record<string, { label: string; desc: string }> = {
    PENDING_DISPATCH: { label: 'Pending Dispatch', desc: 'Your artisan order is currently being packed with care.' },
    IN_TRANSIT: { label: 'In Transit', desc: 'Your order has been dispatched and is on its way to your delivery address.' },
    DELIVERED: { label: 'Delivered', desc: 'Your package has been safely delivered. We hope you love your handmade finds!' },
    CANCELLED: { label: 'Cancelled', desc: 'Your order has been cancelled and any inventory has been released.' },
    RETURN_REQUESTED: { label: 'Return Requested', desc: 'Your return request has been submitted and is being reviewed by our team.' },
    REFUNDED: { label: 'Refund Processed', desc: 'Your refund has been approved and processed back to your original source.' },
  };

  const current = statusLabels[newStatus] || { label: newStatus, desc: `Your order status has been updated to ${newStatus}.` };
  const subject = `Update on Order #${order.orderNumber}: ${current.label} — ${env.APP_NAME}`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#243F29;color:#FAF7F2;font-size:11px;font-weight:bold;letter-spacing:1px">${escape(current.label.toUpperCase())}</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Shipment Status Updated</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Order Reference: <strong>#${escape(order.orderNumber)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Hi ${escape(order.customerName)}, ${current.desc}
     </p>

     ${order.trackingNumber ? `
       <div style="background:#FAF7F2;padding:16px;border-radius:12px;margin-bottom:20px;font-size:13px;color:#223B28;border:1px solid #EAE5DB">
         <div><strong>Courier Partner:</strong> ${escape(order.courierPartner || 'National Express Logistics')}</div>
         <div><strong>Tracking Number:</strong> <code style="font-weight:bold;background:#F4F1EA;padding:2px 6px;border-radius:4px">${escape(order.trackingNumber)}</code></div>
       </div>
     ` : ''}

     ${reason ? `<p style="font-size:12px;color:#7E8F80;font-style:italic">Note from operations: ${escape(reason)}</p>` : ''}

     <p style="font-size:12px;color:#7E8F80;margin:20px 0 0;text-align:center">
       Track your order anytime by visiting <a href="${escape(env.APP_URL)}/orders" style="color:#2E4D34;font-weight:bold">My Account</a>.
     </p>`
  );

  const text = `Order #${order.orderNumber} Status Update: ${current.label}\n\n${current.desc}\n` +
    (order.trackingNumber ? `Tracking: ${order.trackingNumber} (${order.courierPartner || 'Logistics'})\n` : '');

  return { subject, html, text };
}

export function serviceBookingCustomerTemplate(booking: any): Omit<MailMessage, 'to'> {
  const subject = `Service Booking Confirmed #${booking.bookingRef} — ${booking.serviceTitle}`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#EAF1EA;color:#2E4D34;font-size:11px;font-weight:bold;letter-spacing:1px">APPOINTMENT REQUESTED</span>
       <h1 style="font-family:Georgia,serif;font-size:24px;margin:10px 0 4px;color:#223B28">Your Booking is Registered!</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Reference ID: <strong>#${escape(booking.bookingRef)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Hi ${escape(booking.customerName)}, thank you for booking a community artisan service with ${escape(env.APP_NAME)}. Our specialist will review your request and reach out promptly.
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Service:</strong> ${escape(booking.serviceTitle)}</div>
       <div><strong>Scheduled Date:</strong> ${escape(booking.preferredDate)}</div>
       <div><strong>Preferred Slot:</strong> ${escape(booking.preferredTime)}</div>
       <div><strong>Client Name:</strong> ${escape(booking.customerName)}</div>
       <div><strong>Client Contact:</strong> ${escape(booking.customerEmail || booking.customerPhone || 'On File')}</div>
       ${booking.notes ? `<div><strong>Notes:</strong> ${escape(booking.notes)}</div>` : ''}
       <div><strong>Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#EAF1EA;color:#2E4D34;font-size:11px;font-weight:bold">Pending Confirmation</span></div>
     </div>

     <p style="font-size:12px;color:#7E8F80;margin:24px 0 0;text-align:center">
       If you need to reschedule or have questions, reply directly to this email${env.SUPPORT_EMAIL ? ` or reach us at <a href="mailto:${escape(env.SUPPORT_EMAIL)}" style="color:#2E4D34;font-weight:bold">${escape(env.SUPPORT_EMAIL)}</a>` : ''}.
     </p>`
  );

  const text = `Service Booking Confirmed #${booking.bookingRef}\n\n` +
    `Service: ${booking.serviceTitle}\n` +
    `Date: ${booking.preferredDate}\n` +
    `Time: ${booking.preferredTime}\n` +
    `Client: ${booking.customerName}\n\n` +
    `Our specialist artisan will reach out to finalize the appointment.`;

  return { subject, html, text };
}

export function serviceBookingAdminTemplate(booking: any): Omit<MailMessage, 'to'> {
  const subject = `🔔 New Service Booking: ${booking.serviceTitle} (#${booking.bookingRef})`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#243F29;color:#FAF7F2;font-size:11px;font-weight:bold;letter-spacing:1px">NEW APPOINTMENT ALERT</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">New Service Booking Received</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Reference ID: <strong>#${escape(booking.bookingRef)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       A client has submitted a new service appointment request on the platform:
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Requested Service:</strong> ${escape(booking.serviceTitle)}</div>
       <div><strong>Client Name:</strong> ${escape(booking.customerName)}</div>
       <div><strong>Client Email:</strong> <a href="mailto:${escape(booking.customerEmail)}" style="color:#2E4D34">${escape(booking.customerEmail)}</a></div>
       <div><strong>Client Phone:</strong> ${escape(booking.customerPhone || 'Not provided')}</div>
       <div><strong>Preferred Date:</strong> ${escape(booking.preferredDate)}</div>
       <div><strong>Preferred Time Slot:</strong> ${escape(booking.preferredTime)}</div>
       ${booking.notes ? `<div><strong>Client Notes:</strong> ${escape(booking.notes)}</div>` : ''}
       <div><strong>Submitted At:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</div>
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/admin/services" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:10px 24px;border-radius:8px;font-size:13px;font-weight:bold">View Bookings in Admin Console</a>
     </div>`
  );

  const text = `New Service Booking Received: #${booking.bookingRef}\n\n` +
    `Service: ${booking.serviceTitle}\n` +
    `Client: ${booking.customerName} (${booking.customerEmail})\n` +
    `Phone: ${booking.customerPhone || 'N/A'}\n` +
    `Date & Time: ${booking.preferredDate} at ${booking.preferredTime}\n\n` +
    `Manage at: ${env.APP_URL}/admin/services`;

  return { subject, html, text };
}

export function orderAdminNotificationTemplate(order: any): Omit<MailMessage, 'to'> {
  const subject = `🛒 New Customer Order: #${order.orderNumber} — ₹${order.totalAmount}`;
  const address = typeof order.shippingAddress === 'object' && order.shippingAddress ? order.shippingAddress : {};
  const addrText = [
    address.name || order.customerName,
    address.street,
    address.landmark,
    `${address.city || ''} ${address.state || ''} ${address.pincode || ''}`.trim(),
    address.country || 'India',
  ].filter(Boolean).join(', ');

  const itemsList = (order.items || []).map((it: any) => `
    <li style="margin-bottom:6px;font-size:13px;color:#223B28">
      <strong>${escape(it.title || 'Product')}</strong> × ${it.quantity} (₹${it.totalPrice || it.unitPrice * it.quantity})
    </li>
  `).join('');

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#243F29;color:#FAF7F2;font-size:11px;font-weight:bold;letter-spacing:1px">NEW ORDER ALERT</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Customer Order Placed</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Order Reference: <strong>#${escape(order.orderNumber)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       A new customer order has been placed on ${escape(env.APP_NAME)}:
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Customer:</strong> ${escape(order.customerName)} (<a href="mailto:${escape(order.customerEmail)}" style="color:#2E4D34">${escape(order.customerEmail)}</a>)</div>
       <div><strong>Phone:</strong> ${escape(order.customerPhone || 'Not provided')}</div>
       <div><strong>Delivery Address:</strong> ${escape(addrText)}</div>
       <div><strong>Payment Method:</strong> ${escape(String(order.paymentMethod || 'cod').toUpperCase())}</div>
       <div><strong>Total Amount:</strong> <strong style="color:#243F29">₹${order.totalAmount}</strong></div>
     </div>

     <h4 style="margin:16px 0 8px;font-size:13px;color:#223B28;text-transform:uppercase">Ordered Items</h4>
     <ul style="padding-left:20px;margin-top:0">${itemsList}</ul>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/admin/orders" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:10px 24px;border-radius:8px;font-size:13px;font-weight:bold">View Order in Admin Console</a>
     </div>`
  );

  const text = `New Customer Order #${order.orderNumber} placed!\n\n` +
    `Customer: ${order.customerName} (${order.customerEmail})\n` +
    `Amount: ₹${order.totalAmount}\n` +
    `Delivery: Standard Delivery\n` +
    `Shipping Address: ${addrText}\n\n` +
    `Manage at: ${env.APP_URL}/admin/orders`;

  return { subject, html, text };
}

export function contactInquiryAdminTemplate(inquiry: {
  ticketId: string;
  fullName: string;
  email: string;
  phone?: string;
  state?: string;
  inquiryType: string;
  categoryInterest?: string;
  preferredLanguage?: string;
  message: string;
}): Omit<MailMessage, 'to'> {
  const subject = `📩 New Support Inquiry #${inquiry.ticketId} from ${inquiry.fullName} — ${env.APP_NAME}`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#243F29;color:#FAF7F2;font-size:11px;font-weight:bold;letter-spacing:1px">NEW INQUIRY</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:10px 0 4px;color:#223B28">Customer Support Ticket</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Ticket ID: <strong>#${escape(inquiry.ticketId)}</strong></p>
     </div>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Sender Name:</strong> ${escape(inquiry.fullName)}</div>
       <div><strong>Email:</strong> <a href="mailto:${escape(inquiry.email)}" style="color:#2E4D34;font-weight:bold">${escape(inquiry.email)}</a></div>
       ${inquiry.phone ? `<div><strong>Phone:</strong> ${escape(inquiry.phone)}</div>` : ''}
       ${inquiry.state ? `<div><strong>State / Region:</strong> ${escape(inquiry.state)}</div>` : ''}
       <div><strong>Inquiry Type:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#EAF1EA;color:#2E4D34;font-size:11px;font-weight:bold">${escape(inquiry.inquiryType)}</span></div>
       ${inquiry.categoryInterest ? `<div><strong>Category of Interest:</strong> ${escape(inquiry.categoryInterest)}</div>` : ''}
       ${inquiry.preferredLanguage ? `<div><strong>Preferred Language:</strong> ${escape(inquiry.preferredLanguage)}</div>` : ''}
     </div>

     <div style="background:#FFFFFF;padding:16px;border-radius:12px;border:1px solid #EAE5DB;margin-bottom:20px">
       <div style="font-size:11px;text-transform:uppercase;color:#7E8F80;font-weight:bold;margin-bottom:8px">Customer Message:</div>
       <p style="font-size:13px;line-height:1.7;color:#223B28;margin:0;white-space:pre-wrap">${escape(inquiry.message)}</p>
     </div>

     <div style="text-align:center;margin:24px 0 0">
       <a href="mailto:${escape(inquiry.email)}?subject=Re:%20Inquiry%20%23${escape(inquiry.ticketId)}" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:10px 24px;border-radius:8px;font-size:13px;font-weight:bold">Reply Directly to Customer</a>
     </div>`
  );

  const text = `New Support Ticket #${inquiry.ticketId}\n\n` +
    `From: ${inquiry.fullName} (${inquiry.email})\n` +
    (inquiry.phone ? `Phone: ${inquiry.phone}\n` : '') +
    (inquiry.state ? `State: ${inquiry.state}\n` : '') +
    `Type: ${inquiry.inquiryType}\n\n` +
    `Message:\n${inquiry.message}`;

  return { subject, html, text };
}

export function contactInquiryCustomerTemplate(inquiry: {
  ticketId: string;
  fullName: string;
  message: string;
}): Omit<MailMessage, 'to'> {
  const subject = `We received your inquiry #${inquiry.ticketId} — ${env.APP_NAME}`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#EAF1EA;color:#2E4D34;font-size:11px;font-weight:bold;letter-spacing:1px">TICKET REGISTERED</span>
       <h1 style="font-family:Georgia,serif;font-size:24px;margin:10px 0 4px;color:#223B28">Thank You For Contacting Us!</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Ticket Reference: <strong>#${escape(inquiry.ticketId)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Hi ${escape(inquiry.fullName)}, thank you for reaching out to ${escape(env.APP_NAME)}. We have received your inquiry and our community care team is reviewing it. We aim to respond within 24 hours.
     </p>

     <div style="background:#FAF7F2;padding:16px;border-radius:12px;border:1px solid #EAE5DB;margin-bottom:20px">
       <div style="font-size:11px;text-transform:uppercase;color:#7E8F80;font-weight:bold;margin-bottom:8px">Your Message Summary:</div>
       <p style="font-size:13px;line-height:1.6;color:#506052;margin:0;white-space:pre-wrap">${escape(inquiry.message)}</p>
     </div>

     <p style="font-size:12px;color:#7E8F80;margin:20px 0 0;text-align:center">
       If you have any urgent details to add, simply reply directly to this email.
     </p>`
  );

  const text = `Hi ${inquiry.fullName},\n\nWe received your inquiry #${inquiry.ticketId}!\n\nOur team is reviewing your message and will respond promptly within 24 hours.\n\nYour message:\n${inquiry.message}\n\n— Team ${env.APP_NAME}`;
  return { subject, html, text };
}

export function serviceBookingStatusUpdateCustomerTemplate(
  booking: any,
  newStatus: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED',
  notes?: string
): Omit<MailMessage, 'to'> {
  const isConfirmed = newStatus === 'CONFIRMED';
  const isCancelled = newStatus === 'CANCELLED';
  const isCompleted = newStatus === 'COMPLETED';

  let subject = `Service Booking #${booking.bookingRef} Status Update — ${booking.serviceTitle}`;
  let badgeText = 'STATUS UPDATED';
  let badgeBg = '#EAF1EA';
  let badgeColor = '#2E4D34';
  let title = 'Appointment Status Updated';
  let introMessage = `Hi ${escape(booking.customerName)}, your service booking status has been updated to ${newStatus}.`;

  if (isConfirmed) {
    subject = `✅ Appointment Confirmed #${booking.bookingRef} — ${booking.serviceTitle}`;
    badgeText = 'APPOINTMENT CONFIRMED';
    badgeBg = '#EAF1EA';
    badgeColor = '#2E4D34';
    title = 'Your Appointment is Confirmed!';
    introMessage = `Great news, ${escape(booking.customerName)}! Your appointment request for <strong>${escape(booking.serviceTitle)}</strong> has been approved and confirmed.`;
  } else if (isCancelled) {
    subject = `❌ Appointment Cancelled #${booking.bookingRef} — ${booking.serviceTitle}`;
    badgeText = 'APPOINTMENT CANCELLED';
    badgeBg = '#FDF2F2';
    badgeColor = '#9E2A2B';
    title = 'Appointment Cancelled';
    introMessage = `Hi ${escape(booking.customerName)}, we regret to inform you that your appointment request for <strong>${escape(booking.serviceTitle)}</strong> has been cancelled.`;
  } else if (isCompleted) {
    subject = `🌟 Service Completed #${booking.bookingRef} — Thank You for Choosing ${env.APP_NAME}`;
    badgeText = 'SERVICE COMPLETED';
    badgeBg = '#EAF1EA';
    badgeColor = '#1F4E38';
    title = 'Service Session Completed';
    introMessage = `Hi ${escape(booking.customerName)}, your service session for <strong>${escape(booking.serviceTitle)}</strong> has been successfully completed. We hope you had a rejuvenating experience!`;
  }

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:${badgeBg};color:${badgeColor};font-size:11px;font-weight:bold;letter-spacing:1px">${badgeText}</span>
       <h1 style="font-family:Georgia,serif;font-size:24px;margin:10px 0 4px;color:#223B28">${title}</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Booking Reference: <strong>#${escape(booking.bookingRef)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       ${introMessage}
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Service:</strong> ${escape(booking.serviceTitle)}</div>
       <div><strong>Date:</strong> ${escape(booking.preferredDate)}</div>
       <div><strong>Time Slot:</strong> ${escape(booking.preferredTime)}</div>
       <div><strong>Client:</strong> ${escape(booking.customerName)}</div>
       <div><strong>Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:${badgeBg};color:${badgeColor};font-size:11px;font-weight:bold">${newStatus}</span></div>
       ${notes ? `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #D5C9B3"><strong>Administrator Note:</strong> ${escape(notes)}</div>` : ''}
     </div>

     <p style="font-size:12px;color:#7E8F80;margin:24px 0 0;text-align:center">
       If you have any questions or wish to reschedule, reply directly to this email${env.SUPPORT_EMAIL ? ` or contact us at <a href="mailto:${escape(env.SUPPORT_EMAIL)}" style="color:#2E4D34;font-weight:bold">${escape(env.SUPPORT_EMAIL)}</a>` : ''}.
     </p>`
  );

  const text = `${title} #${booking.bookingRef}\n\n` +
    `Service: ${booking.serviceTitle}\n` +
    `Date: ${booking.preferredDate}\n` +
    `Time: ${booking.preferredTime}\n` +
    `Status: ${newStatus}\n` +
    (notes ? `Note: ${notes}\n` : '') +
    `\nThank you for choosing ${env.APP_NAME}.`;

  return { subject, html, text };
}

export function orderVendorNotificationTemplate(order: any, vendor: any, vendorItems: any[]): Omit<MailMessage, 'to'> {
  const subject = `🛍️ New Order Received: #${order.orderNumber} for ${vendor.storeName || 'Your Store'}`;
  const address = typeof order.shippingAddress === 'object' && order.shippingAddress ? order.shippingAddress : {};
  const cityState = [address.city, address.state, address.pincode].filter(Boolean).join(', ') || 'India';

  const itemsList = vendorItems.map((it: any) => `
    <li style="margin-bottom:8px;font-size:13px;color:#223B28">
      <strong>${escape(it.title || 'Product')}</strong> × ${it.quantity} — <span style="color:#2E4D34;font-weight:600">₹${it.totalPrice || it.unitPrice * it.quantity}</span>
    </li>
  `).join('');

  const totalVendorAmount = vendorItems.reduce((acc: number, it: any) => acc + (it.totalPrice || it.unitPrice * it.quantity), 0);

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#2E4D34;color:#FAF7F2;font-size:11px;font-weight:bold;letter-spacing:1px">VENDOR DISPATCH ALERT</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">New Order Received!</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Order Reference: <strong>#${escape(order.orderNumber)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Hello <strong>${escape(vendor.storeName || vendor.contactPerson || 'Artisan Partner')}</strong>, an order containing items from your store has just been placed on ${escape(env.APP_NAME)}.
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Store:</strong> ${escape(vendor.storeName)}</div>
       <div><strong>Order #:</strong> ${escape(order.orderNumber)}</div>
       <div><strong>Ship To:</strong> ${escape(address.name || order.customerName)} (${escape(cityState)})</div>
       <div><strong>Delivery Speed:</strong> ${escape(order.deliverySpeed || 'Standard')} Delivery</div>
       <div><strong>Your Items Subtotal:</strong> <strong style="color:#243F29">₹${totalVendorAmount}</strong></div>
     </div>

     <h4 style="margin:16px 0 8px;font-size:13px;color:#223B28;text-transform:uppercase">Items to Pack</h4>
     <ul style="padding-left:20px;margin-top:0">${itemsList}</ul>

     <p style="font-size:13px;color:#506052;margin-top:16px">
       Please prepare and securely package these handcrafted products for courier handover.
     </p>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/vendor/orders" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:10px 24px;border-radius:8px;font-size:13px;font-weight:bold">View Order in Seller Hub</a>
     </div>`
  );

  const text = `New Order #${order.orderNumber} received for ${vendor.storeName}!\n\n` +
    `Items Total: ₹${totalVendorAmount}\n` +
    `Ship To: ${cityState}\n\n` +
    `Please log in to your Seller Hub to view consignment details: ${env.APP_URL}/vendor/orders`;

  return { subject, html, text };
}

export function orderCancellationAdminTemplate(order: any, reason?: string): Omit<MailMessage, 'to'> {
  const subject = `⚠️ Customer Order Cancelled: #${order.orderNumber} (₹${order.totalAmount})`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#FAF0ED;color:#D82C20;font-size:11px;font-weight:bold;letter-spacing:1px">ORDER CANCELLED</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Customer Cancelled Order</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Order Reference: <strong>#${escape(order.orderNumber)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Customer <strong>${escape(order.customerName)}</strong> (${escape(order.customerEmail)}) has cancelled order #${escape(order.orderNumber)}.
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Order #:</strong> ${escape(order.orderNumber)}</div>
       <div><strong>Amount:</strong> ₹${order.totalAmount}</div>
       <div><strong>Reason:</strong> ${escape(reason || 'Customer requested cancellation from account page')}</div>
       <div><strong>Inventory Status:</strong> Restocked automatically in database</div>
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/admin/orders" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:10px 24px;border-radius:8px;font-size:13px;font-weight:bold">Open Orders in Admin Console</a>
     </div>`
  );

  const text = `Order #${order.orderNumber} cancelled by customer ${order.customerName}.\n` +
    `Reason: ${reason || 'N/A'}\n` +
    `Inventory has been restocked automatically.\n` +
    `Admin Console: ${env.APP_URL}/admin/orders`;

  return { subject, html, text };
}

export function serviceBookingCancellationAdminTemplate(booking: any, reason?: string): Omit<MailMessage, 'to'> {
  const subject = `⚠️ Service Booking Cancelled: #${booking.bookingRef} — ${booking.serviceTitle}`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#FAF0ED;color:#D82C20;font-size:11px;font-weight:bold;letter-spacing:1px">BOOKING CANCELLED</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Service Appointment Cancelled</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Reference ID: <strong>#${escape(booking.bookingRef)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Client <strong>${escape(booking.customerName)}</strong> (${escape(booking.customerEmail)}) has cancelled their service booking.
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Service:</strong> ${escape(booking.serviceTitle)}</div>
       <div><strong>Scheduled Date:</strong> ${escape(booking.preferredDate)} at ${escape(booking.preferredTime)}</div>
       <div><strong>Reason:</strong> ${escape(reason || 'Client cancelled appointment from dashboard')}</div>
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/admin/services" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:10px 24px;border-radius:8px;font-size:13px;font-weight:bold">Open Services in Admin Console</a>
     </div>`
  );

  const text = `Service booking #${booking.bookingRef} (${booking.serviceTitle}) was cancelled by client ${booking.customerName}.\n` +
    `Scheduled: ${booking.preferredDate} at ${booking.preferredTime}\n` +
    `Reason: ${reason || 'N/A'}\n` +
    `Admin Console: ${env.APP_URL}/admin/services`;

  return { subject, html, text };
}

export function supportTicketAdminNotificationTemplate(ticket: {
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  vendorStoreName: string;
  vendorLegalName?: string;
  vendorEmail?: string;
  message: string;
}): Omit<MailMessage, 'to'> {
  const priorityUpper = (ticket.priority || 'medium').toUpperCase();
  const priorityColor =
    priorityUpper === 'URGENT' ? '#B3261E' :
    priorityUpper === 'HIGH' ? '#C25E00' :
    priorityUpper === 'MEDIUM' ? '#2E4D34' : '#5F6D61';
  const priorityBg =
    priorityUpper === 'URGENT' ? '#FEE2E2' :
    priorityUpper === 'HIGH' ? '#FEF3C7' :
    priorityUpper === 'MEDIUM' ? '#EAF1EA' : '#F3F4F6';

  const subject = `[${priorityUpper} PRIORITY] Support Ticket #${ticket.ticketNumber} from ${ticket.vendorStoreName}`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:${priorityBg};color:${priorityColor};font-size:11px;font-weight:bold;letter-spacing:1px">${priorityUpper} PRIORITY</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Artisan Seller Support Request</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Ticket: <strong>#${escape(ticket.ticketNumber)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       A seller has submitted a new support ticket that requires attention from the support desk:
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Store Name:</strong> ${escape(ticket.vendorStoreName)}</div>
       ${ticket.vendorLegalName ? `<div><strong>Legal Name:</strong> ${escape(ticket.vendorLegalName)}</div>` : ''}
       ${ticket.vendorEmail ? `<div><strong>Vendor Email:</strong> <a href="mailto:${escape(ticket.vendorEmail)}" style="color:#2E4D34">${escape(ticket.vendorEmail)}</a></div>` : ''}
       <div><strong>Category:</strong> <span style="text-transform:uppercase;font-weight:bold">${escape(ticket.category)}</span></div>
       <div><strong>Priority:</strong> <span style="color:${priorityColor};font-weight:bold">${priorityUpper}</span></div>
       <div><strong>Subject:</strong> <strong>${escape(ticket.subject)}</strong></div>
       <div><strong>Submitted At:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</div>
     </div>

     <div style="background:#FFFFFF;padding:16px;border-radius:12px;border:1px solid #EAE5DB;margin-bottom:20px">
       <div style="font-size:11px;text-transform:uppercase;color:#7E8F80;font-weight:bold;margin-bottom:8px">Artisan's Message:</div>
       <p style="font-size:13px;line-height:1.7;color:#223B28;margin:0;white-space:pre-wrap">${escape(ticket.message)}</p>
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/admin/support" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">Open Support Desk to Reply</a>
     </div>`
  );

  const text = `New [${priorityUpper}] Support Ticket #${ticket.ticketNumber} from ${ticket.vendorStoreName}\n\n` +
    `Subject: ${ticket.subject}\n` +
    `Category: ${ticket.category}\n` +
    `Priority: ${priorityUpper}\n\n` +
    `Message:\n${ticket.message}\n\n` +
    `Manage and reply at: ${env.APP_URL}/admin/support`;

  return { subject, html, text };
}

export function serviceBookingVendorTemplate(booking: any, vendor: any): Omit<MailMessage, 'to'> {
  const subject = `📅 New Workshop / Service Booking: #${booking.bookingRef} — ${booking.serviceTitle}`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#2E4D34;color:#FAF7F2;font-size:11px;font-weight:bold;letter-spacing:1px">NEW SERVICE BOOKING</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">New Appointment Received!</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Booking Reference: <strong>#${escape(booking.bookingRef)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Hello <strong>${escape(vendor.storeName || vendor.contactPerson || 'Artisan Partner')}</strong>, a customer has booked your workshop/service experience on ${escape(env.APP_NAME)}.
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Service / Workshop:</strong> ${escape(booking.serviceTitle)}</div>
       <div><strong>Scheduled Date:</strong> <strong style="color:#243F29">${escape(booking.preferredDate)}</strong></div>
       <div><strong>Time Slot:</strong> <strong style="color:#243F29">${escape(booking.preferredTime)}</strong></div>
       <div><strong>Customer Name:</strong> ${escape(booking.customerName)}</div>
       <div><strong>Customer Contact:</strong> ${escape(booking.customerEmail)} ${booking.customerPhone ? `(${escape(booking.customerPhone)})` : ''}</div>
       ${booking.notes ? `<div><strong>Customer Notes:</strong> ${escape(booking.notes)}</div>` : ''}
       <div><strong>Booking Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#FEF3C7;color:#92400E;font-size:11px;font-weight:bold">Pending Confirmation</span></div>
     </div>

     <p style="font-size:13px;color:#506052;margin-top:16px">
       Please review the appointment details in your seller portal and confirm the slot for the customer.
     </p>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/vendor/services" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">Manage Bookings in Seller Hub</a>
     </div>`
  );

  const text = `New Workshop/Service Booking #${booking.bookingRef} received for ${vendor.storeName}!\n\n` +
    `Service: ${booking.serviceTitle}\n` +
    `Date & Time: ${booking.preferredDate} at ${booking.preferredTime}\n` +
    `Customer: ${booking.customerName} (${booking.customerEmail})\n\n` +
    `Manage your bookings at: ${env.APP_URL}/vendor/services`;

  return { subject, html, text };
}

/* -------------------------------------------------------------------------- */
/* VENDOR APPLICATION & APPROVAL NOTIFICATION WORKFLOWS (A, B, C, D, E)       */
/* -------------------------------------------------------------------------- */

/** Workflow A: When a Vendor Submits a New Application → Sent to Super Admin */
export function vendorApplicationSubmittedAdminTemplate(data: {
  applicationId: string;
  storeName: string;
  legalName?: string;
  email: string;
  phone?: string;
  category?: string;
  submittedAt: string;
}): Omit<MailMessage, 'to'> {
  const subject = `New Vendor Application Received – ${data.storeName}`;
  const reviewLink = `${env.APP_URL}/admin/people/sellers/${data.applicationId}`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#C2410C;color:#FFFFFF;font-size:11px;font-weight:bold;letter-spacing:1px">NEW APPLICATION</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">New Vendor Application Received</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">A new artisan vendor has submitted an application requiring compliance review.</p>
     </div>

     <div style="background:#FAF7F2;padding:20px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.8;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Business / Store Name:</strong> ${escape(data.storeName)}</div>
       <div><strong>Vendor's Full Name:</strong> ${escape(data.legalName || 'N/A')}</div>
       <div><strong>Registered Email:</strong> <a href="mailto:${escape(data.email)}" style="color:#243F29;font-weight:600">${escape(data.email)}</a></div>
       <div><strong>Phone Number:</strong> ${escape(data.phone || 'N/A')}</div>
       <div><strong>Business Category:</strong> ${escape(data.category || 'Handmade & Natural')}</div>
       <div><strong>Submission Date & Time:</strong> ${escape(data.submittedAt)}</div>
       <div><strong>Application Reference ID:</strong> <span style="font-family:monospace;background:#EAE5DB;padding:2px 6px;border-radius:4px">${escape(data.applicationId)}</span></div>
       <div><strong>Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#FEF3C7;color:#92400E;font-size:11px;font-weight:bold">Pending Review</span></div>
     </div>

     <p style="font-size:13px;color:#506052;margin:16px 0;line-height:1.6">
       This application requires review of KYC documents, identity verification, PAN card, and payout credentials before the vendor can begin listing products.
     </p>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(reviewLink)}" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:bold">Open in Super Admin Dashboard</a>
     </div>`
  );

  const text = `New Vendor Application Received – ${data.storeName}\n\n` +
    `Business / Store Name: ${data.storeName}\n` +
    `Vendor's Full Name: ${data.legalName || 'N/A'}\n` +
    `Registered Email: ${data.email}\n` +
    `Phone Number: ${data.phone || 'N/A'}\n` +
    `Business Category: ${data.category || 'Handmade & Natural'}\n` +
    `Submission Date & Time: ${data.submittedAt}\n` +
    `Application Reference ID: ${data.applicationId}\n\n` +
    `This application requires review by the Super Admin compliance team.\n\n` +
    `Review in Dashboard: ${reviewLink}`;

  return { subject, html, text };
}

/** Workflow B: When Super Admin Requests a New Submission → Sent to Vendor */
export function vendorResubmissionRequestedVendorTemplate(data: {
  applicationId: string;
  storeName: string;
  legalName?: string;
  remarks: string;
  flaggedSections?: string[];
}): Omit<MailMessage, 'to'> {
  const subject = `Action Required – Vendor Application Update`;
  const updateLink = `${env.APP_URL}/vendor/onboarding`;
  const statusLink = `${env.APP_URL}/vendor/status`;

  const sectionsHtml = data.flaggedSections && data.flaggedSections.length > 0
    ? `<div style="margin-top:12px"><strong>Sections Requiring Update:</strong>
         <ul style="margin:6px 0 0 16px;padding:0;color:#92400E">
           ${data.flaggedSections.map((s) => `<li>${escape(s)}</li>`).join('')}
         </ul>
       </div>`
    : '';

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#C2410C;color:#FFFFFF;font-size:11px;font-weight:bold;letter-spacing:1px">ACTION REQUIRED</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Application Update Requested</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Store: <strong>${escape(data.storeName)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Dear <strong>${escape(data.legalName || data.storeName)}</strong>,
     </p>
     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Our Super Admin compliance team has reviewed your vendor application for <strong>${escape(data.storeName)}</strong> (Ref ID: <span style="font-family:monospace;background:#F4F1EA;padding:1px 5px;border-radius:3px">${escape(data.applicationId)}</span>).
       Before we can approve your store, some additional information or document corrections are required.
     </p>

     <div style="background:#FFFBEB;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#92400E;border:1px solid #FCD34D">
       <div><strong>Reviewer Remarks:</strong></div>
       <div style="margin-top:6px;font-style:italic;color:#78350F;white-space:pre-wrap">${escape(data.remarks)}</div>
       ${sectionsHtml}
     </div>

     <p style="font-size:13px;color:#506052;line-height:1.6;margin-bottom:20px">
       You can update the requested information directly in your onboarding wizard and resubmit for priority review:
     </p>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(updateLink)}" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:bold">Update My Application</a>
     </div>

     <p style="font-size:12px;color:#7E8F80;text-align:center;margin:0">
       You can also track your application status anytime at <a href="${escape(statusLink)}" style="color:#243F29">${escape(statusLink)}</a>.
     </p>`
  );

  const text = `Action Required – Vendor Application Update\n\n` +
    `Dear ${data.legalName || data.storeName},\n\n` +
    `Our compliance team reviewed your vendor application for ${data.storeName} (Ref ID: ${data.applicationId}).\n` +
    `Additional information or corrections are required before approval.\n\n` +
    `Super Admin Remarks:\n${data.remarks}\n\n` +
    (data.flaggedSections && data.flaggedSections.length > 0 ? `Sections to Update: ${data.flaggedSections.join(', ')}\n\n` : '') +
    `Please update your application and resubmit here: ${updateLink}\n\n` +
    `Application Status: ${statusLink}`;

  return { subject, html, text };
}

/** Workflow C: When Super Admin Rejects an Application → Sent to Vendor */
export function vendorApplicationRejectedVendorTemplate(data: {
  applicationId: string;
  storeName: string;
  legalName?: string;
  reason: string;
}): Omit<MailMessage, 'to'> {
  const subject = `Update Regarding Your Vendor Application – ${env.APP_NAME}`;
  const supportEmail = env.SUPPORT_EMAIL || '';
  const statusLink = `${env.APP_URL}/vendor/status`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#991B1B;color:#FFFFFF;font-size:11px;font-weight:bold;letter-spacing:1px">APPLICATION STATUS</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Vendor Application Update</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Store: <strong>${escape(data.storeName)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Dear <strong>${escape(data.legalName || data.storeName)}</strong>,
     </p>
     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Thank you for your interest in joining the ${escape(env.APP_NAME)} artisan marketplace and for taking the time to submit your application (Ref ID: <span style="font-family:monospace;background:#F4F1EA;padding:1px 5px;border-radius:3px">${escape(data.applicationId)}</span>).
     </p>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       After careful review against our current marketplace criteria and vendor guidelines, we regret to inform you that we are unable to approve your application at this time.
     </p>

     <div style="background:#FEF2F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#991B1B;border:1px solid #FECACA">
       <div><strong>Reviewer Feedback:</strong></div>
       <div style="margin-top:6px;font-style:italic;color:#7F1D1D;white-space:pre-wrap">${escape(data.reason)}</div>
     </div>

     <p style="font-size:13px;color:#506052;line-height:1.6;margin-bottom:16px">
       We genuinely appreciate your craft and dedication. If you believe there has been a misunderstanding or if you have questions regarding this decision, please reach out to our support team at <a href="mailto:${escape(supportEmail)}" style="color:#243F29;font-weight:bold">${escape(supportEmail)}</a>.
     </p>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(statusLink)}" style="display:inline-block;background:#4A5A4C;color:#FAF7F2;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">View Application Details</a>
     </div>`
  );

  const text = `Update Regarding Your Vendor Application – ${env.APP_NAME}\n\n` +
    `Dear ${data.legalName || data.storeName},\n\n` +
    `Thank you for taking the time to submit your vendor application for ${data.storeName} (Ref ID: ${data.applicationId}).\n\n` +
    `After careful review, we regret to inform you that we are unable to approve your application at this time.\n\n` +
    `Reviewer Feedback:\n${data.reason}\n\n` +
    `If you have any questions or require clarification, please contact our support team at ${supportEmail}.\n\n` +
    `Application Details: ${statusLink}`;

  return { subject, html, text };
}

/** Workflow D: When Super Admin Accepts an Application → Sent to Vendor */
export function vendorApplicationApprovedVendorTemplate(data: {
  applicationId: string;
  storeName: string;
  legalName?: string;
}): Omit<MailMessage, 'to'> {
  const subject = `Congratulations! Your Vendor Application Has Been Approved – ${env.APP_NAME}`;
  const dashboardLink = `${env.APP_URL}/vendor/dashboard`;
  const loginLink = `${env.APP_URL}/vendor/login`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#15803D;color:#FFFFFF;font-size:11px;font-weight:bold;letter-spacing:1px">APPLICATION APPROVED</span>
       <h1 style="font-family:Georgia,serif;font-size:24px;margin:12px 0 4px;color:#223B28">Welcome to ${env.APP_NAME}!</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Store: <strong>${escape(data.storeName)}</strong> • Ref ID: ${escape(data.applicationId)}</p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Dear <strong>${escape(data.legalName || data.storeName)}</strong>,
     </p>
     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Congratulations! Your artisan seller application for <strong>${escape(data.storeName)}</strong> has been formally approved by our compliance and curation team.
       We are thrilled to welcome you to the ${escape(env.APP_NAME)} family!
     </p>

     <div style="background:#F0FDF4;padding:20px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.8;color:#166534;border:1px solid #BBF7D0">
       <div style="font-weight:bold;margin-bottom:8px;font-size:14px">Next steps to get started:</div>
       <ol style="margin:0;padding-left:20px">
         <li><strong>Sign in to your Seller Hub:</strong> Access your merchant dashboard using your registered credentials.</li>
         <li><strong>List Your Products:</strong> Add your handmade, organic, or artisanal products with high-resolution imagery and descriptions.</li>
         <li><strong>Set Pricing & Inventory:</strong> Configure available stock levels and dispatch timelines.</li>
         <li><strong>Receive & Fulfill Orders:</strong> Track incoming orders, print consignment labels, and enjoy automated payouts.</li>
       </ol>
     </div>

     <div style="text-align:center;margin:28px 0">
       <a href="${escape(dashboardLink)}" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:13px 32px;border-radius:10px;font-size:15px;font-weight:bold">Go to Seller Dashboard</a>
     </div>

     <p style="font-size:12px;color:#7E8F80;text-align:center;margin:0">
       You can sign in anytime at <a href="${escape(loginLink)}" style="color:#243F29;font-weight:600">${escape(loginLink)}</a>.
     </p>`
  );

  const text = `Congratulations! Your Vendor Application Has Been Approved – ${env.APP_NAME}\n\n` +
    `Dear ${data.legalName || data.storeName},\n\n` +
    `Your vendor application for ${data.storeName} (Ref ID: ${data.applicationId}) has been approved!\n\n` +
    `Welcome to the ${env.APP_NAME} community. You can now access your Seller Dashboard to add products, manage inventory, and receive customer orders.\n\n` +
    `Seller Dashboard: ${dashboardLink}\n` +
    `Seller Login: ${loginLink}`;

  return { subject, html, text };
}

/** Workflow E1: When Vendor Resubmits an Application → Sent to Super Admin */
export function vendorApplicationResubmittedAdminTemplate(data: {
  applicationId: string;
  storeName: string;
  legalName?: string;
  email: string;
  phone?: string;
  resubmittedAt: string;
  previousStatus?: string;
  updatedSummary?: string;
}): Omit<MailMessage, 'to'> {
  const subject = `Vendor Application Resubmitted – ${data.storeName}`;
  const reviewLink = `${env.APP_URL}/admin/people/sellers/${data.applicationId}`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#0369A1;color:#FFFFFF;font-size:11px;font-weight:bold;letter-spacing:1px">RESUBMISSION RECEIVED</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Vendor Application Resubmitted</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Store: <strong>${escape(data.storeName)}</strong> • Awaiting re-review</p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       The vendor has addressed the requested corrections and resubmitted their application for review. This is an existing application update, not a new registration.
     </p>

     <div style="background:#FAF7F2;padding:20px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.8;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Store / Business Name:</strong> ${escape(data.storeName)}</div>
       <div><strong>Vendor Full Name:</strong> ${escape(data.legalName || 'N/A')}</div>
       <div><strong>Vendor Email:</strong> <a href="mailto:${escape(data.email)}" style="color:#243F29;font-weight:600">${escape(data.email)}</a></div>
       <div><strong>Phone:</strong> ${escape(data.phone || 'N/A')}</div>
       <div><strong>Resubmission Date & Time:</strong> ${escape(data.resubmittedAt)}</div>
       <div><strong>Application Reference ID:</strong> <span style="font-family:monospace;background:#EAE5DB;padding:2px 6px;border-radius:4px">${escape(data.applicationId)}</span></div>
       <div><strong>Previous Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#FEE2E2;color:#991B1B;font-size:11px;font-weight:bold">${escape(data.previousStatus || 'Corrections Requested')}</span></div>
       ${data.updatedSummary ? `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #D6CFBF"><strong>Updated Summary:</strong> ${escape(data.updatedSummary)}</div>` : ''}
     </div>

     <p style="font-size:13px;color:#506052;line-height:1.6;margin-bottom:20px">
       Please review the updated KYC documents and details in the Super Admin dashboard:
     </p>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(reviewLink)}" style="display:inline-block;background:#0369A1;color:#FAF7F2;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:bold">Review Updated Application</a>
     </div>`
  );

  const text = `Vendor Application Resubmitted – ${data.storeName}\n\n` +
    `Business: ${data.storeName}\n` +
    `Vendor Full Name: ${data.legalName || 'N/A'}\n` +
    `Vendor Email: ${data.email}\n` +
    `Phone: ${data.phone || 'N/A'}\n` +
    `Resubmission Date & Time: ${data.resubmittedAt}\n` +
    `Application Reference ID: ${data.applicationId}\n` +
    `Previous Status: ${data.previousStatus || 'Corrections Requested'}\n\n` +
    (data.updatedSummary ? `Updated Summary: ${data.updatedSummary}\n\n` : '') +
    `This is a resubmission awaiting compliance re-review.\n\n` +
    `Review in Dashboard: ${reviewLink}`;

  return { subject, html, text };
}

/** Workflow E2: When Vendor Resubmits an Application → Confirmation to Vendor */
export function vendorApplicationResubmittedVendorTemplate(data: {
  applicationId: string;
  storeName: string;
  legalName?: string;
}): Omit<MailMessage, 'to'> {
  const subject = `Your Updated Vendor Application Has Been Submitted`;
  const statusLink = `${env.APP_URL}/vendor/status`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#0369A1;color:#FFFFFF;font-size:11px;font-weight:bold;letter-spacing:1px">RESUBMISSION RECEIVED</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Updated Application Received</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Store: <strong>${escape(data.storeName)}</strong> • Ref ID: ${escape(data.applicationId)}</p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Dear <strong>${escape(data.legalName || data.storeName)}</strong>,
     </p>
     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       We have received your updated application and corrected documents for <strong>${escape(data.storeName)}</strong> on ${escape(env.APP_NAME)}.
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>What to expect:</strong></div>
       <ul style="margin:8px 0 0 16px;padding:0;color:#4A5A4C">
         <li>Your resubmitted details have been placed in priority review.</li>
         <li>Our compliance team typically completes re-evaluations within <strong>1–2 business days</strong>.</li>
         <li>You will receive an email confirmation as soon as your store is approved.</li>
       </ul>
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(statusLink)}" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:bold">View Application Status</a>
     </div>`
  );

  const text = `Your Updated Vendor Application Has Been Submitted\n\n` +
    `Dear ${data.legalName || data.storeName},\n\n` +
    `We have received your updated application and corrected documents for ${data.storeName} (Ref ID: ${data.applicationId}).\n\n` +
    `Your updated details are under priority review (1-2 business days).\n\n` +
    `Check your live status at: ${statusLink}`;

  return { subject, html, text };
}

/** Helper: When Vendor Registers (Initial Step) → Sent to Super Admin */
export function sellerRegisteredAdminTemplate(data: {
  storeName: string;
  legalName?: string;
  email: string;
  phone?: string;
}): Omit<MailMessage, 'to'> {
  const subject = `🔔 New Seller Registered — ${data.storeName}`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#2E4D34;color:#FAF7F2;font-size:11px;font-weight:bold;letter-spacing:1px">NEW SELLER SIGNUP</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">New Artisan Partner Registered</h1>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       A new artisan has registered an account and is starting their onboarding process:
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Store Name:</strong> ${escape(data.storeName)}</div>
       <div><strong>Name:</strong> ${escape(data.legalName || 'N/A')}</div>
       <div><strong>Email:</strong> <a href="mailto:${escape(data.email)}" style="color:#243F29;font-weight:600">${escape(data.email)}</a></div>
       <div><strong>Phone:</strong> ${escape(data.phone || 'N/A')}</div>
       <div><strong>Stage:</strong> Onboarding Wizard in progress</div>
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/admin/people/sellers" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">View All Sellers in Admin Hub</a>
     </div>`
  );

  const text = `New Seller Registered — ${data.storeName}\n\n` +
    `Store: ${data.storeName}\n` +
    `Name: ${data.legalName || 'N/A'}\n` +
    `Email: ${data.email}\n` +
    `Phone: ${data.phone || 'N/A'}\n\n` +
    `Admin Hub: ${env.APP_URL}/admin/people/sellers`;

  return { subject, html, text };
}

/* -------------------------------------------------------------------------- */
/* VENDOR SERVICE CREATION EMAIL TEMPLATES (SUPER ADMIN & VENDOR)            */
/* -------------------------------------------------------------------------- */

export function vendorServiceCreatedAdminTemplate(data: {
  service: {
    id: string;
    title: string;
    description: string;
    category?: string | null;
    price: number;
    duration?: string | null;
    features?: string[] | null;
    createdAt?: string | Date;
  };
  vendor: {
    storeName: string;
    legalName?: string | null;
    contactPerson?: string | null;
    email: string;
    phone?: string | null;
  };
}): Omit<MailMessage, 'to'> {
  const vendorName = data.vendor.legalName || data.vendor.contactPerson || data.vendor.storeName;
  const vendorPhone = data.vendor.phone || 'Not provided';
  const submissionDate = data.service.createdAt
    ? new Date(data.service.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST'
    : new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
  const featuresList = (data.service.features && data.service.features.length > 0)
    ? data.service.features.map((f) => `<li style="margin-bottom:4px">${escape(f)}</li>`).join('')
    : '<li>Expert artisan instruction</li>';

  const subject = `✨ New Workshop / Service Submitted by ${data.vendor.storeName}: "${data.service.title}"`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#2E4D34;color:#FAF7F2;font-size:11px;font-weight:bold;letter-spacing:1px">NEW SERVICE SUBMISSION</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Artisan Workshop / Service Submitted</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Submitted on: <strong>${escape(submissionDate)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       An artisan partner has added a new workshop/service offering to the marketplace. Full vendor and service specifications are detailed below:
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:16px;font-size:13px;line-height:1.8;color:#223B28;border:1px solid #EAE5DB">
       <div style="font-size:14px;font-weight:bold;color:#2E4D34;border-bottom:1px solid #EAE5DB;padding-bottom:6px;margin-bottom:10px">
         🏪 Vendor Information
       </div>
       <div><strong>Business / Store Name:</strong> ${escape(data.vendor.storeName)}</div>
       <div><strong>Vendor Contact Name:</strong> ${escape(vendorName)}</div>
       <div><strong>Vendor Email:</strong> <a href="mailto:${escape(data.vendor.email)}" style="color:#2E4D34;font-weight:600">${escape(data.vendor.email)}</a></div>
       <div><strong>Vendor Contact Number:</strong> <a href="tel:${escape(vendorPhone)}" style="color:#2E4D34;font-weight:600">${escape(vendorPhone)}</a></div>
     </div>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.8;color:#223B28;border:1px solid #EAE5DB">
       <div style="font-size:14px;font-weight:bold;color:#2E4D34;border-bottom:1px solid #EAE5DB;padding-bottom:6px;margin-bottom:10px">
         📋 Service Specifications
       </div>
       <div><strong>Service Name:</strong> ${escape(data.service.title)}</div>
       <div><strong>Category:</strong> ${escape(data.service.category || 'Crafts')}</div>
       <div><strong>Price Per Person:</strong> ₹${data.service.price.toLocaleString('en-IN')}</div>
       <div><strong>Duration:</strong> ${escape(data.service.duration || '60 mins')}</div>
       <div style="margin-top:8px"><strong>Description:</strong></div>
       <div style="padding:10px 14px;background:#FFFFFF;border-radius:8px;border:1px solid #ECE7DD;color:#4A5A4C;font-size:12px;line-height:1.6;margin-top:4px">
         ${escape(data.service.description)}
       </div>
       <div style="margin-top:10px"><strong>Features & Highlights:</strong></div>
       <ul style="margin:4px 0 0;padding-left:20px;color:#4A5A4C;font-size:12px">
         ${featuresList}
       </ul>
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/admin/services" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:13px;font-weight:bold">View Services in Admin Console</a>
     </div>`
  );

  const text = `New Workshop/Service Submitted by ${data.vendor.storeName}\n\n` +
    `Vendor Business Name: ${data.vendor.storeName}\n` +
    `Vendor Name: ${vendorName}\n` +
    `Vendor Email: ${data.vendor.email}\n` +
    `Vendor Phone: ${vendorPhone}\n\n` +
    `Service Name: ${data.service.title}\n` +
    `Category: ${data.service.category || 'Crafts'}\n` +
    `Price: ₹${data.service.price}\n` +
    `Duration: ${data.service.duration || '60 mins'}\n` +
    `Submitted Date: ${submissionDate}\n` +
    `Description: ${data.service.description}\n\n` +
    `Manage at: ${env.APP_URL}/admin/services`;

  return { subject, html, text };
}

export function vendorServiceCreatedVendorTemplate(data: {
  service: {
    title: string;
    description: string;
    category?: string | null;
    price: number;
    duration?: string | null;
  };
  vendor: {
    storeName: string;
    legalName?: string | null;
  };
}): Omit<MailMessage, 'to'> {
  const recipientName = data.vendor.legalName || data.vendor.storeName;
  const subject = `🎉 Workshop / Service Registered: "${data.service.title}" — ${env.APP_NAME}`;
  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:#EAF1EA;color:#2E4D34;font-size:11px;font-weight:bold;letter-spacing:1px">SERVICE LIVE</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">Your Workshop / Service is Live!</h1>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       Hello <strong>${escape(recipientName)}</strong>, congratulations! Your new workshop <strong>${escape(data.service.title)}</strong> has been registered and is now discoverable by ${env.APP_NAME} customers.
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.8;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Workshop Title:</strong> ${escape(data.service.title)}</div>
       <div><strong>Category:</strong> ${escape(data.service.category || 'Crafts')}</div>
       <div><strong>Price Per Person:</strong> ₹${data.service.price.toLocaleString('en-IN')}</div>
       <div><strong>Duration:</strong> ${escape(data.service.duration || '60 mins')}</div>
     </div>

     <p style="font-size:13px;line-height:1.6;color:#4A5A4C;margin-bottom:20px">
       When customers schedule an appointment, you will receive an instant email notification and can manage all bookings from your Seller Portal.
     </p>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/vendor/services" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:13px;font-weight:bold">Open Seller Hub Services</a>
     </div>`
  );

  const text = `Your Workshop/Service is Registered: ${data.service.title}\n\n` +
    `Hello ${recipientName},\n\n` +
    `Your workshop "${data.service.title}" has been registered successfully.\n` +
    `Category: ${data.service.category || 'Crafts'}\n` +
    `Price: ₹${data.service.price}\n` +
    `Duration: ${data.service.duration || '60 mins'}\n\n` +
    `Manage bookings at: ${env.APP_URL}/vendor/services`;

  return { subject, html, text };
}

/* -------------------------------------------------------------------------- */
/* SERVICE BOOKING STATUS UPDATE TEMPLATES (VENDOR & SUPER ADMIN)             */
/* -------------------------------------------------------------------------- */

export function serviceBookingStatusUpdateVendorTemplate(
  booking: any,
  newStatus: string,
  vendor: any,
  notes?: string
): Omit<MailMessage, 'to'> {
  const isConfirmed = newStatus === 'CONFIRMED';
  const isCompleted = newStatus === 'COMPLETED';
  const isCancelled = newStatus === 'CANCELLED';

  let subject = `Booking #${booking.bookingRef} Status: ${newStatus} — ${booking.serviceTitle}`;
  let badgeText = `STATUS: ${newStatus}`;
  let badgeBg = '#EAF1EA';
  let badgeColor = '#2E4D34';
  let title = 'Booking Status Updated';
  let intro = `The status of appointment #${booking.bookingRef} has been updated to ${newStatus}.`;

  if (isConfirmed) {
    subject = `✅ Booking Confirmed: #${booking.bookingRef} — ${booking.serviceTitle}`;
    badgeText = 'BOOKING CONFIRMED';
    title = 'Booking Confirmed';
    intro = `You have successfully confirmed the booking for <strong>${escape(booking.customerName)}</strong> for <strong>${escape(booking.serviceTitle)}</strong>.`;
  } else if (isCompleted) {
    subject = `🌟 Booking Completed: #${booking.bookingRef} — ${booking.serviceTitle}`;
    badgeText = 'BOOKING COMPLETED';
    badgeBg = '#EAF1EA';
    badgeColor = '#1F4E38';
    title = 'Workshop / Service Completed';
    intro = `Booking #${booking.bookingRef} for <strong>${escape(booking.customerName)}</strong> has been marked as completed. Thank you for delivering an exceptional artisan experience!`;
  } else if (isCancelled) {
    subject = `❌ Booking Cancelled: #${booking.bookingRef} — ${booking.serviceTitle}`;
    badgeText = 'BOOKING CANCELLED';
    badgeBg = '#FDF2F2';
    badgeColor = '#9E2A2B';
    title = 'Booking Cancelled';
    intro = `Booking #${booking.bookingRef} for <strong>${escape(booking.customerName)}</strong> has been cancelled.`;
  }

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:${badgeBg};color:${badgeColor};font-size:11px;font-weight:bold;letter-spacing:1px">${badgeText}</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">${title}</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Booking Ref: <strong>#${escape(booking.bookingRef)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       ${intro}
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div><strong>Service / Workshop:</strong> ${escape(booking.serviceTitle)}</div>
       <div><strong>Client Name:</strong> ${escape(booking.customerName)}</div>
       <div><strong>Client Email:</strong> ${escape(booking.customerEmail)}</div>
       <div><strong>Client Phone:</strong> ${escape(booking.customerPhone || 'N/A')}</div>
       <div><strong>Scheduled Date:</strong> ${escape(booking.preferredDate)}</div>
       <div><strong>Scheduled Time:</strong> ${escape(booking.preferredTime)}</div>
       <div><strong>Current Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:${badgeBg};color:${badgeColor};font-size:11px;font-weight:bold">${newStatus}</span></div>
       ${notes ? `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #D5C9B3"><strong>Notes:</strong> ${escape(notes)}</div>` : ''}
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/vendor/services" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">Manage Bookings in Seller Hub</a>
     </div>`
  );

  const text = `${title}: #${booking.bookingRef}\n\n` +
    `Service: ${booking.serviceTitle}\n` +
    `Client: ${booking.customerName} (${booking.customerEmail})\n` +
    `Date: ${booking.preferredDate}\n` +
    `Time: ${booking.preferredTime}\n` +
    `Status: ${newStatus}\n\n` +
    `Seller Hub: ${env.APP_URL}/vendor/services`;

  return { subject, html, text };
}

export function serviceBookingStatusUpdateAdminTemplate(
  booking: any,
  newStatus: string,
  vendor?: any,
  notes?: string
): Omit<MailMessage, 'to'> {
  const isConfirmed = newStatus === 'CONFIRMED';
  const isCompleted = newStatus === 'COMPLETED';
  const isCancelled = newStatus === 'CANCELLED';

  let subject = `📢 Service Booking #${booking.bookingRef} Status: ${newStatus} — ${booking.serviceTitle}`;
  let badgeText = `STATUS: ${newStatus}`;
  let badgeBg = '#EAF1EA';
  let badgeColor = '#2E4D34';
  let title = 'Service Booking Status Update';

  if (isConfirmed) {
    subject = `✅ Service Booking Confirmed: #${booking.bookingRef} — ${booking.serviceTitle}`;
    badgeText = 'BOOKING CONFIRMED';
    title = 'Booking Confirmed by Artisan';
  } else if (isCompleted) {
    subject = `🌟 Service Booking Completed: #${booking.bookingRef} — ${booking.serviceTitle}`;
    badgeText = 'BOOKING COMPLETED';
    badgeBg = '#EAF1EA';
    badgeColor = '#1F4E38';
    title = 'Service Session Completed';
  } else if (isCancelled) {
    subject = `⚠️ Service Booking Cancelled: #${booking.bookingRef} — ${booking.serviceTitle}`;
    badgeText = 'BOOKING CANCELLED';
    badgeBg = '#FDF2F2';
    badgeColor = '#9E2A2B';
    title = 'Service Booking Cancelled';
  }

  const vendorName = vendor?.storeName || vendor?.legalName || 'Artisan Partner';
  const vendorEmail = vendor?.email || vendor?.user?.email || 'N/A';
  const vendorPhone = vendor?.phone || 'N/A';

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:4px 14px;border-radius:20px;background:${badgeBg};color:${badgeColor};font-size:11px;font-weight:bold;letter-spacing:1px">${badgeText}</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 4px;color:#223B28">${title}</h1>
       <p style="font-size:13px;color:#6C7B6D;margin:0">Reference ID: <strong>#${escape(booking.bookingRef)}</strong></p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#4A5A4C;margin-bottom:16px">
       The appointment status for service booking <strong>#${escape(booking.bookingRef)}</strong> has transitioned to <strong>${newStatus}</strong>.
     </p>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:16px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div style="font-size:13px;font-weight:bold;color:#2E4D34;border-bottom:1px solid #EAE5DB;padding-bottom:4px;margin-bottom:8px">
         Service & Client Details
       </div>
       <div><strong>Service Title:</strong> ${escape(booking.serviceTitle)}</div>
       <div><strong>Client Name:</strong> ${escape(booking.customerName)}</div>
       <div><strong>Client Email:</strong> <a href="mailto:${escape(booking.customerEmail)}" style="color:#2E4D34;font-weight:600">${escape(booking.customerEmail)}</a></div>
       <div><strong>Client Phone:</strong> ${escape(booking.customerPhone || 'N/A')}</div>
       <div><strong>Scheduled Date:</strong> ${escape(booking.preferredDate)}</div>
       <div><strong>Time Slot:</strong> ${escape(booking.preferredTime)}</div>
       <div><strong>Current Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:${badgeBg};color:${badgeColor};font-size:11px;font-weight:bold">${newStatus}</span></div>
       ${notes ? `<div style="margin-top:6px"><strong>Notes:</strong> ${escape(notes)}</div>` : ''}
     </div>

     <div style="background:#FAF7F2;padding:18px;border-radius:14px;margin-bottom:20px;font-size:13px;line-height:1.7;color:#223B28;border:1px solid #EAE5DB">
       <div style="font-size:13px;font-weight:bold;color:#2E4D34;border-bottom:1px solid #EAE5DB;padding-bottom:4px;margin-bottom:8px">
         Vendor Details
       </div>
       <div><strong>Artisan Business:</strong> ${escape(vendorName)}</div>
       <div><strong>Vendor Email:</strong> <a href="mailto:${escape(vendorEmail)}" style="color:#2E4D34;font-weight:600">${escape(vendorEmail)}</a></div>
       <div><strong>Vendor Phone:</strong> ${escape(vendorPhone)}</div>
     </div>

     <div style="text-align:center;margin:24px 0">
       <a href="${escape(env.APP_URL)}/admin/services" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">View in Admin Console</a>
     </div>`
  );

  const text = `${title}: #${booking.bookingRef}\n\n` +
    `Service: ${booking.serviceTitle}\n` +
    `Status: ${newStatus}\n` +
    `Client: ${booking.customerName} (${booking.customerEmail})\n` +
    `Vendor: ${vendorName} (${vendorEmail})\n` +
    `Date: ${booking.preferredDate} (${booking.preferredTime})\n\n` +
    `Admin Console: ${env.APP_URL}/admin/services`;

  return { subject, html, text };
}

export interface ProductEmailData {
  id: string;
  title: string;
  sku: string;
  pricePaise: number;
  mrpPaise?: number | null;
  totalStock: number;
  mainImageUrl?: string | null;
  categoryName?: string;
}

export interface VendorEmailData {
  id: string;
  storeName: string;
  legalName?: string | null;
  email: string;
  phone?: string | null;
}

/**
 * Workflow 1A: Super Admin notification when a vendor submits a product for review.
 */
export function productSubmittedSuperAdminTemplate(
  product: ProductEmailData,
  vendor: VendorEmailData
): Omit<MailMessage, 'to'> {
  const subject = `[Product Review] New Submission: "${product.title}" by ${vendor.storeName}`;
  const priceFormatted = `₹${(product.pricePaise / 100).toLocaleString('en-IN')}`;
  const mrpFormatted = product.mrpPaise ? `₹${(product.mrpPaise / 100).toLocaleString('en-IN')}` : null;
  const adminUrl = `${env.APP_URL}/admin/products?status=pending_review`;
  const imgUrl = product.mainImageUrl?.startsWith('http')
    ? product.mainImageUrl
    : product.mainImageUrl ? `${env.APP_URL}${product.mainImageUrl}` : null;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:5px 14px;border-radius:20px;background:#FAF3E0;color:#8A5A00;font-size:11px;font-weight:bold;letter-spacing:1px;border:1px solid #F3E2B8">PRODUCT MODERATION QUEUE</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 6px;color:#223B28">New Product Submitted for Review</h1>
       <p style="font-size:13px;color:#5F6D61;margin:0">A seller has submitted a new handcrafted product awaiting catalogue approval.</p>
     </div>

     <div style="background:#FAF7F2;border:1px solid #EAE5DB;border-radius:16px;padding:20px;margin-bottom:20px">
       <div style="display:flex;align-items:center;gap:16px;margin-bottom:14px">
         ${imgUrl ? `<img src="${escape(imgUrl)}" alt="${escape(product.title)}" width="64" height="64" style="border-radius:12px;object-fit:cover;border:1px solid #EAE5DB;background:#fff;margin-right:12px" />` : ''}
         <div>
           <div style="font-family:Georgia,serif;font-size:16px;font-weight:bold;color:#223B28">${escape(product.title)}</div>
           <div style="font-size:12px;color:#8E9B90;margin-top:2px">SKU: <code style="background:#fff;padding:2px 6px;border-radius:4px;border:1px solid #EAE5DB">${escape(product.sku)}</code> • Category: <strong>${escape(product.categoryName || 'General')}</strong></div>
         </div>
       </div>

       <table role="presentation" width="100%" cellpadding="6" cellspacing="0" style="font-size:12px;color:#4A5A4C;border-top:1px solid #EAE5DB;padding-top:10px">
         <tr>
           <td style="color:#7E8F80;width:35%">Selling Price</td>
           <td><strong style="color:#2E4D34;font-size:14px">${priceFormatted}</strong> ${mrpFormatted ? `<span style="color:#8E9B90;text-decoration:line-through;margin-left:6px">(MRP ${mrpFormatted})</span>` : ''}</td>
         </tr>
         <tr>
           <td style="color:#7E8F80">Initial Inventory</td>
           <td><strong>${product.totalStock} unit(s)</strong></td>
         </tr>
         <tr>
           <td style="color:#7E8F80">Artisan / Store</td>
           <td><strong>${escape(vendor.storeName)}</strong> ${vendor.legalName ? `(${escape(vendor.legalName)})` : ''}</td>
         </tr>
         <tr>
           <td style="color:#7E8F80">Seller Contact</td>
           <td><a href="mailto:${escape(vendor.email)}" style="color:#2E4D34">${escape(vendor.email)}</a> ${vendor.phone ? `• ${escape(vendor.phone)}` : ''}</td>
         </tr>
       </table>
     </div>

     <div style="text-align:center;margin:26px 0 10px">
       <a href="${escape(adminUrl)}" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:12px 28px;border-radius:12px;font-size:13px;font-weight:bold;letter-spacing:0.5px">
         Review & Decide in Admin Console →
       </a>
     </div>`
  );

  const text = `NEW PRODUCT SUBMISSION FOR REVIEW\n\n` +
    `Product: ${product.title} (SKU: ${product.sku})\n` +
    `Category: ${product.categoryName || 'General'}\n` +
    `Price: ${priceFormatted}${mrpFormatted ? ` (MRP: ${mrpFormatted})` : ''}\n` +
    `Stock: ${product.totalStock}\n` +
    `Seller: ${vendor.storeName} (${vendor.email})\n\n` +
    `Review in Admin: ${adminUrl}`;

  return { subject, html, text };
}

/**
 * Workflow 1B: Confirmation email to Vendor when their product has been submitted for review.
 */
export function productSubmittedVendorConfirmationTemplate(
  product: ProductEmailData,
  vendor: VendorEmailData
): Omit<MailMessage, 'to'> {
  const subject = `Submission Received: "${product.title}" is under review — ${env.APP_NAME}`;
  const priceFormatted = `₹${(product.pricePaise / 100).toLocaleString('en-IN')}`;
  const vendorProductsUrl = `${env.APP_URL}/vendor/products`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:5px 14px;border-radius:20px;background:#FAF3E0;color:#8A5A00;font-size:11px;font-weight:bold;letter-spacing:1px;border:1px solid #F3E2B8">SUBMISSION RECEIVED</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 6px;color:#223B28">Your Product is Under Review</h1>
       <p style="font-size:13px;color:#5F6D61;margin:0">Thank you for submitting your handcrafted creation to ${env.APP_NAME}.</p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#3C4A3E">Hi ${escape(vendor.storeName)},</p>
     <p style="font-size:14px;line-height:1.6;color:#3C4A3E">
       We've received your product submission for <strong>${escape(product.title)}</strong>. Our curation team is reviewing the listing details, photography standards, and craftsmanship specifications to ensure it meets our marketplace guidelines.
     </p>

     <div style="background:#FAF7F2;border:1px solid #EAE5DB;border-radius:16px;padding:18px;margin:18px 0;font-size:13px;line-height:1.7;color:#223B28">
       <div><strong>Product:</strong> ${escape(product.title)}</div>
       <div><strong>SKU:</strong> ${escape(product.sku)}</div>
       <div><strong>Category:</strong> ${escape(product.categoryName || 'General')}</div>
       <div><strong>Price:</strong> ${priceFormatted}</div>
       <div><strong>Review Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#FAF3E0;color:#8A5A00;font-size:11px;font-weight:bold">Pending Review</span></div>
     </div>

     <div style="background:#F0F4EE;border-left:4px solid #2E4D34;padding:12px 16px;border-radius:4px;margin:18px 0;font-size:12px;color:#2E4D34;line-height:1.6">
       <strong>What happens next?</strong><br/>
       Our moderation team typically finishes reviews within 1–2 working days. You'll receive an instant email notification the moment your product is approved and published live.
     </div>

     <div style="text-align:center;margin:24px 0 10px">
       <a href="${escape(vendorProductsUrl)}" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">
         Manage Products in Seller Portal →
       </a>
     </div>`
  );

  const text = `Hi ${vendor.storeName},\n\n` +
    `Your product "${product.title}" has been received and is now in our review queue.\n` +
    `SKU: ${product.sku}\n` +
    `Price: ${priceFormatted}\n` +
    `Review typical duration: 1-2 working days.\n\n` +
    `Track status: ${vendorProductsUrl}`;

  return { subject, html, text };
}

/**
 * Workflow 2: Vendor notification when their product is APPROVED & LIVE.
 */
export function productApprovedVendorTemplate(
  product: ProductEmailData,
  vendor: VendorEmailData
): Omit<MailMessage, 'to'> {
  const subject = `🎉 Approved & Live: "${product.title}" is now published on ${env.APP_NAME}!`;
  const priceFormatted = `₹${(product.pricePaise / 100).toLocaleString('en-IN')}`;
  const vendorProductsUrl = `${env.APP_URL}/vendor/products`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:5px 14px;border-radius:20px;background:#EAF1EA;color:#2E4D34;font-size:11px;font-weight:bold;letter-spacing:1px;border:1px solid #C4D5C5">LISTING APPROVED</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 6px;color:#223B28">Congratulations! Your Product is Live</h1>
       <p style="font-size:13px;color:#5F6D61;margin:0">Buyers on ${env.APP_NAME} can now discover and purchase your handcrafted item.</p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#3C4A3E">Hi ${escape(vendor.storeName)},</p>
     <p style="font-size:14px;line-height:1.6;color:#3C4A3E">
       Great news! Your product <strong>${escape(product.title)}</strong> has successfully passed our curation review and is now published live on the ${escape(env.APP_NAME)} marketplace.
     </p>

     <div style="background:#FAF7F2;border:1px solid #EAE5DB;border-radius:16px;padding:18px;margin:18px 0;font-size:13px;line-height:1.7;color:#223B28">
       <div><strong>Product:</strong> ${escape(product.title)}</div>
       <div><strong>SKU:</strong> ${escape(product.sku)}</div>
       <div><strong>Category:</strong> ${escape(product.categoryName || 'General')}</div>
       <div><strong>Live Price:</strong> <span style="font-size:15px;font-weight:bold;color:#2E4D34">${priceFormatted}</span></div>
       <div><strong>Status:</strong> <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#EAF1EA;color:#2E4D34;font-size:11px;font-weight:bold">Live in Catalog</span></div>
     </div>

     <div style="background:#FAF7F2;border-radius:12px;padding:14px 16px;margin:18px 0;font-size:12px;color:#5F6D61;line-height:1.6">
       <strong style="color:#223B28">Quick Tips for Sales Success:</strong>
       <ul style="margin:6px 0 0;padding-left:18px">
         <li>Keep inventory numbers synchronized to prevent stockouts.</li>
         <li>Prepare packaging materials so courier pickup is smooth once orders arrive.</li>
         <li>Share your store link on social media to drive initial artisan sales.</li>
       </ul>
     </div>

     <div style="text-align:center;margin:24px 0 10px">
       <a href="${escape(vendorProductsUrl)}" style="display:inline-block;background:#243F29;color:#FAF7F2;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">
         View Product in Seller Portal →
       </a>
     </div>`
  );

  const text = `Congratulations ${vendor.storeName}!\n\n` +
    `Your product "${product.title}" has been approved and is now LIVE on ${env.APP_NAME}.\n` +
    `SKU: ${product.sku}\n` +
    `Price: ${priceFormatted}\n\n` +
    `Manage your products: ${vendorProductsUrl}`;

  return { subject, html, text };
}

/**
 * Workflow 3: Vendor notification when product is REJECTED or CHANGES REQUESTED.
 */
export function productRejectedVendorTemplate(
  product: ProductEmailData,
  vendor: VendorEmailData,
  reason: string,
  reasonCode?: string
): Omit<MailMessage, 'to'> {
  const subject = `Action Required: Updates needed for "${product.title}" — ${env.APP_NAME}`;
  const editUrl = `${env.APP_URL}/vendor/products/${product.id}/edit`;

  const html = layout(
    subject,
    `<div style="text-align:center;margin-bottom:20px">
       <span style="display:inline-block;padding:5px 14px;border-radius:20px;background:#FFF0F0;color:#C53030;font-size:11px;font-weight:bold;letter-spacing:1px;border:1px solid #FED7D7">ACTION REQUIRED</span>
       <h1 style="font-family:Georgia,serif;font-size:22px;margin:12px 0 6px;color:#223B28">Updates Needed for Your Listing</h1>
       <p style="font-size:13px;color:#5F6D61;margin:0">Our moderation team requested adjustments before publishing.</p>
     </div>

     <p style="font-size:14px;line-height:1.6;color:#3C4A3E">Hi ${escape(vendor.storeName)},</p>
     <p style="font-size:14px;line-height:1.6;color:#3C4A3E">
       Thank you for submitting <strong>${escape(product.title)}</strong>. Our curation team reviewed your submission, but we need a few details updated before it can be published on ${escape(env.APP_NAME)}.
     </p>

     <div style="background:#FFF5F5;border-left:4px solid #C53030;border-radius:8px;padding:16px;margin:18px 0;font-size:13px;line-height:1.6;color:#782424">
       <div style="font-weight:bold;font-size:13px;margin-bottom:4px;color:#9B2C2C">
         Reviewer Feedback ${reasonCode ? `(${escape(reasonCode)})` : ''}:
       </div>
       <div style="color:#C53030">${escape(reason)}</div>
     </div>

     <p style="font-size:13px;line-height:1.6;color:#4A5A4C">
       <strong>How to resubmit:</strong> Simply click the button below to edit your product, resolve the feedback provided above, and click <em>Fix & Resubmit</em>. Your updated listing will be reviewed promptly.
     </p>

     <div style="text-align:center;margin:24px 0 10px">
       <a href="${escape(editUrl)}" style="display:inline-block;background:#C53030;color:#ffffff;text-decoration:none;padding:11px 26px;border-radius:10px;font-size:13px;font-weight:bold">
         Fix & Resubmit Listing →
       </a>
     </div>`
  );

  const text = `Hi ${vendor.storeName},\n\n` +
    `Your product "${product.title}" requires updates before it can go live.\n\n` +
    `Reviewer Feedback: ${reason}\n\n` +
    `Please fix and resubmit here: ${editUrl}`;

  return { subject, html, text };
}



