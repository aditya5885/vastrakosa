import { prisma } from '../../lib/prisma.js';
import { sendMail } from '../../lib/mailer.js';
import { env } from '../../config/env.js';
import { serviceBookingCustomerTemplate, serviceBookingAdminTemplate, serviceBookingVendorTemplate, serviceBookingStatusUpdateCustomerTemplate, serviceBookingStatusUpdateVendorTemplate, serviceBookingStatusUpdateAdminTemplate, } from '../../emails/templates.js';
import { emitToAdmin, emitToVendor, emitBroadcast } from '../../socket.js';
/**
 * Robust email sender with automatic retry on transient failures.
 */
async function sendMailWithRetry(msg, maxRetries = 2) {
    let attempt = 0;
    while (attempt <= maxRetries) {
        try {
            await sendMail(msg);
            return true;
        }
        catch (err) {
            attempt++;
            const errMsg = err.message;
            if (attempt > maxRetries) {
                console.error(`[booking:email] Delivery failed after ${attempt} attempts to ${msg.to} ("${msg.subject}"): ${errMsg}`);
                return false;
            }
            console.warn(`[booking:email] Attempt ${attempt} failed to ${msg.to} (${errMsg}). Retrying in 1s...`);
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }
    return false;
}
/**
 * Dispatches all 3 booking creation emails: Customer, Vendor, and Super Admin.
 */
export async function notifyBookingCreated(bookingId) {
    try {
        const booking = await prisma.serviceBooking.findUnique({
            where: { id: bookingId },
            include: {
                service: {
                    include: {
                        vendor: {
                            include: { user: true },
                        },
                    },
                },
            },
        });
        if (!booking) {
            console.warn(`[booking:notifier] Booking #${bookingId} not found for creation notifications.`);
            return;
        }
        const formattedBooking = {
            id: booking.id,
            bookingRef: booking.bookingRef,
            serviceTitle: booking.serviceTitle,
            customerName: booking.customerName,
            customerEmail: booking.customerEmail,
            customerPhone: booking.customerPhone,
            preferredDate: booking.preferredDate,
            preferredTime: booking.preferredTime,
            notes: booking.notes,
            status: booking.status,
            createdAt: booking.createdAt.toISOString(),
        };
        const vendor = booking.service?.vendor;
        const adminEmail = env.ADMIN_EMAIL || env.SUPPORT_EMAIL;
        // Broadcast real-time socket events immediately
        emitToAdmin('admin:service_booked', formattedBooking);
        emitBroadcast('service:booking_status_updated', formattedBooking);
        emitBroadcast('catalog:services_updated', {});
        if (vendor?.id) {
            emitToVendor(vendor.id, 'vendor:service_booked', formattedBooking);
        }
        const tasks = [];
        // 1. Customer Booking Confirmation Email
        if (booking.customerEmail && booking.customerEmail.includes('@') && !booking.customerEmail.endsWith('.local')) {
            const customerTpl = serviceBookingCustomerTemplate(formattedBooking);
            tasks.push(sendMailWithRetry({ to: booking.customerEmail, ...customerTpl }).then((ok) => {
                if (ok)
                    console.log(`[service:email] Booking confirmation sent to customer ${booking.customerEmail} for #${booking.bookingRef}`);
            }));
        }
        // 2. Super Admin Booking Alert Email
        const adminTpl = serviceBookingAdminTemplate(formattedBooking);
        tasks.push(sendMailWithRetry({ to: adminEmail, ...adminTpl }).then((ok) => {
            if (ok)
                console.log(`[service:email] Super Admin notification sent to ${adminEmail} for service booking #${booking.bookingRef}`);
        }));
        // 3. Vendor Booking Notification Email
        if (vendor) {
            const vendorEmail = vendor.email || vendor.user?.email;
            if (vendorEmail && vendorEmail.includes('@') && !vendorEmail.endsWith('.local')) {
                const vendorTpl = serviceBookingVendorTemplate(formattedBooking, vendor);
                tasks.push(sendMailWithRetry({ to: vendorEmail, ...vendorTpl }).then((ok) => {
                    if (ok)
                        console.log(`[service:email] Vendor notification sent to ${vendorEmail} for booking #${booking.bookingRef}`);
                }));
            }
        }
        await Promise.allSettled(tasks);
    }
    catch (err) {
        console.error(`[booking:notifier] Error dispatching booking creation notifications:`, err.message);
    }
}
/**
 * Dispatches status-update emails to all 3 parties (Customer, Vendor, Super Admin)
 * on CONFIRMED, COMPLETED, or CANCELLED status changes.
 */
export async function notifyBookingStatusChanged(bookingId, newStatus, notes) {
    try {
        const booking = await prisma.serviceBooking.findUnique({
            where: { id: bookingId },
            include: {
                service: {
                    include: {
                        vendor: {
                            include: { user: true },
                        },
                    },
                },
            },
        });
        if (!booking) {
            console.warn(`[booking:notifier] Booking #${bookingId} not found for status update notifications.`);
            return;
        }
        const formattedBooking = {
            id: booking.id,
            bookingRef: booking.bookingRef,
            serviceTitle: booking.serviceTitle,
            customerName: booking.customerName,
            customerEmail: booking.customerEmail,
            customerPhone: booking.customerPhone,
            preferredDate: booking.preferredDate,
            preferredTime: booking.preferredTime,
            notes: notes || booking.notes,
            status: newStatus,
            updatedAt: booking.updatedAt.toISOString(),
        };
        const vendor = booking.service?.vendor;
        const adminEmail = env.ADMIN_EMAIL || env.SUPPORT_EMAIL;
        // Real-time socket broadcast
        emitToAdmin('admin:service_booking_updated', formattedBooking);
        emitBroadcast('service:booking_status_updated', formattedBooking);
        emitBroadcast('cf_buyer_bookings_updated', formattedBooking);
        emitBroadcast('catalog:services_updated', {});
        if (vendor?.id) {
            emitToVendor(vendor.id, 'vendor:service_booking_updated', formattedBooking);
        }
        const tasks = [];
        // 1. Customer Notification Email
        if (booking.customerEmail && booking.customerEmail.includes('@') && !booking.customerEmail.endsWith('.local')) {
            const customerTpl = serviceBookingStatusUpdateCustomerTemplate(formattedBooking, newStatus, notes);
            tasks.push(sendMailWithRetry({ to: booking.customerEmail, ...customerTpl }).then((ok) => {
                if (ok)
                    console.log(`[service:status_email] ${newStatus} notification sent to customer ${booking.customerEmail} for #${booking.bookingRef}`);
            }));
        }
        // 2. Vendor Notification Email
        if (vendor) {
            const vendorEmail = vendor.email || vendor.user?.email;
            if (vendorEmail && vendorEmail.includes('@') && !vendorEmail.endsWith('.local')) {
                const vendorTpl = serviceBookingStatusUpdateVendorTemplate(formattedBooking, newStatus, vendor, notes);
                tasks.push(sendMailWithRetry({ to: vendorEmail, ...vendorTpl }).then((ok) => {
                    if (ok)
                        console.log(`[service:status_email] ${newStatus} notification sent to vendor ${vendorEmail} for #${booking.bookingRef}`);
                }));
            }
        }
        // 3. Super Admin Notification Email
        const adminTpl = serviceBookingStatusUpdateAdminTemplate(formattedBooking, newStatus, vendor, notes);
        tasks.push(sendMailWithRetry({ to: adminEmail, ...adminTpl }).then((ok) => {
            if (ok)
                console.log(`[service:status_email] ${newStatus} notification sent to Super Admin ${adminEmail} for #${booking.bookingRef}`);
        }));
        await Promise.allSettled(tasks);
    }
    catch (err) {
        console.error(`[booking:notifier] Error dispatching status update notifications for #${bookingId}:`, err.message);
    }
}
//# sourceMappingURL=booking-notifier.js.map