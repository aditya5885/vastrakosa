import { Router } from 'express';
import { z } from 'zod';
import { BondStatusEnum, RentalStatusEnum } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../lib/errors.js';
import { bearerToken, requireAuth } from '../../middleware/auth.js';
import { sha256 } from '../../lib/crypto.js';
import { emitToAdmin, emitToVendor, emitToUser } from '../../socket.js';
import { sendMail } from '../../lib/mailer.js';
import { env } from '../../config/env.js';
import { rentalBookedAdminTemplate, rentalBookedCustomerTemplate, rentalBookedVendorTemplate, rentalStatusCustomerTemplate, rentalStatusStaffTemplate, } from '../../emails/rentalTemplates.js';
export const rentalsRouter = Router();
export const vendorRentalsRouter = Router();
export const adminRentalsRouter = Router();
/** Sends an email without ever failing the request; logs the outcome. */
async function safeSend(label, to, tpl) {
    if (!to) {
        console.warn(`[rental:email] ${label} skipped — no recipient configured`);
        return;
    }
    try {
        await sendMail({ to, ...tpl });
        console.log(`[rental:email] ${label} sent → ${to}`);
    }
    catch (err) {
        console.error(`[rental:email] ${label} failed → ${to}:`, err.message);
    }
}
async function vendorEmailFor(vendorId) {
    if (!vendorId)
        return null;
    const v = await prisma.vendorProfile.findUnique({ where: { id: vendorId }, include: { user: true } });
    return v?.email || v?.user?.email || null;
}
const adminEmail = () => env.ADMIN_EMAIL || env.SUPPORT_EMAIL || null;
/** Notifies customer, super admin and seller about a new booking. Awaited so serverless hosts deliver before the response ends. */
async function notifyRentalCreated(booking) {
    const vendorEmail = await vendorEmailFor(booking.vendorId);
    await Promise.allSettled([
        safeSend(`customer confirmation ${booking.bookingCode}`, booking.renterEmail, rentalBookedCustomerTemplate(booking)),
        safeSend(`admin alert ${booking.bookingCode}`, adminEmail(), rentalBookedAdminTemplate(booking)),
        vendorEmail ? safeSend(`seller alert ${booking.bookingCode}`, vendorEmail, rentalBookedVendorTemplate(booking)) : Promise.resolve(),
    ]);
}
/** Notifies customer + the other party when a rental status changes. */
async function notifyRentalStatus(booking, changedBy) {
    const jobs = [
        safeSend(`customer status ${booking.bookingCode}`, booking.renterEmail, rentalStatusCustomerTemplate(booking)),
    ];
    if (changedBy === 'vendor') {
        jobs.push(safeSend(`admin status ${booking.bookingCode}`, adminEmail(), rentalStatusStaffTemplate(booking, 'admin')));
    }
    else {
        const vendorEmail = await vendorEmailFor(booking.vendorId);
        if (vendorEmail)
            jobs.push(safeSend(`seller status ${booking.bookingCode}`, vendorEmail, rentalStatusStaffTemplate(booking, 'vendor')));
    }
    await Promise.allSettled(jobs);
}
const createRentalSchema = z.object({
    productId: z.string().min(1),
    startDate: z.string().min(8), // ISO date YYYY-MM-DD
    durationDays: z.union([z.literal(3), z.literal(5), z.literal(7)]).default(3),
    size: z.string().min(1).max(20).default('M'),
    renterName: z.string().min(2).max(120),
    renterEmail: z.string().email(),
    renterPhone: z.string().min(6).max(30),
    deliveryAddress: z.object({
        street: z.string().min(2),
        suburb: z.string().min(2),
        state: z.string().min(2),
        postcode: z.string().min(3).max(10),
    }),
    notes: z.string().max(600).optional(),
});
async function getPlatformCommissionPercent() {
    try {
        const setting = await prisma.platformSetting.findUnique({ where: { id: 'default' } });
        const json = setting?.settingsJson || {};
        const fee = Number(json?.marketplace?.platform_fee_percent);
        if (Number.isFinite(fee) && fee >= 0 && fee <= 50)
            return fee;
    }
    catch {
        // Fallback
    }
    return 15.0;
}
async function resolveOptionalBuyerId(req) {
    const token = bearerToken(req);
    if (!token)
        return null;
    try {
        const session = await prisma.session.findUnique({
            where: { tokenHash: sha256(token) },
            select: { userId: true, expiresAt: true },
        });
        if (session && session.expiresAt > new Date())
            return session.userId;
    }
    catch {
        // Ignore
    }
    return null;
}
function formatRental(r) {
    return {
        id: r.id,
        bookingCode: r.bookingCode,
        productId: r.product?.slug || r.productId,
        productTitle: r.product?.title || 'Classical Dance Costume',
        productImage: r.product?.mainImageUrl || '/vastrakosa-dance-hero.jpg',
        vendorId: r.vendorId,
        vendorName: r.vendor?.storeName || 'Vastrakosa Curated',
        renterName: r.renterName,
        renterEmail: r.renterEmail,
        renterPhone: r.renterPhone,
        deliveryAddress: r.deliveryAddress,
        size: r.size,
        startDate: r.startDate,
        endDate: r.endDate,
        durationDays: r.durationDays,
        rentalFee: Math.round(r.rentalFeePaise / 100),
        securityDeposit: Math.round(r.securityDepositPaise / 100),
        shippingFee: Math.round(r.shippingFeePaise / 100),
        totalPaid: Math.round(r.totalPaidPaise / 100),
        commissionPercent: r.commissionPercent,
        commissionAmount: Math.round(r.commissionPaise / 100),
        sellerPayout: Math.round(r.sellerPayoutPaise / 100),
        status: r.status,
        bondStatus: r.bondStatus,
        bondRefunded: Math.round(r.bondRefundedPaise / 100),
        trackingCode: r.trackingCode,
        notes: r.notes,
        disputeReason: r.disputeReason,
        createdAt: r.createdAt,
    };
}
/* -------------------------------------------------------------------------- */
/* PUBLIC & BUYER RENTAL ENDPOINTS (/api/v1/rentals)                          */
/* -------------------------------------------------------------------------- */
/** Get booked date windows for a product so double-booking is prevented. */
rentalsRouter.get('/availability/:productId', async (req, res) => {
    const pid = req.params.productId;
    const product = await prisma.product.findFirst({
        where: { OR: [{ id: pid }, { slug: pid }] },
        select: { id: true, listingType: true, totalStock: true },
    });
    if (!product)
        throw new ApiError(404, 'not_found', 'Costume not found.');
    const activeBookings = await prisma.rentalBooking.findMany({
        where: {
            productId: product.id,
            status: { in: ['PENDING', 'CONFIRMED', 'DISPATCHED'] },
            endDate: { gte: new Date() },
        },
        select: { startDate: true, endDate: true, size: true, status: true },
        orderBy: { startDate: 'asc' },
    });
    res.json({
        productId: product.id,
        listingType: product.listingType,
        totalStock: product.totalStock,
        bookedWindows: activeBookings,
    });
});
/** Create a rental booking with server-side fee, bond, and commission calculation. */
rentalsRouter.post('/', async (req, res) => {
    const parsed = createRentalSchema.safeParse(req.body);
    if (!parsed.success) {
        throw new ApiError(400, 'validation_error', 'Please complete all required rental details.', parsed.error.flatten().fieldErrors);
    }
    const data = parsed.data;
    const product = await prisma.product.findFirst({
        where: { OR: [{ id: data.productId }, { slug: data.productId }] },
        include: { vendor: true },
    });
    if (!product)
        throw new ApiError(404, 'product_not_found', 'Costume not found.');
    if (product.listingType === 'BUY') {
        throw new ApiError(400, 'not_for_rent', 'This item is listed for purchase only, not rental.');
    }
    const startDate = new Date(data.startDate);
    if (Number.isNaN(startDate.getTime())) {
        throw new ApiError(400, 'invalid_date', 'Please choose a valid start date.');
    }
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + data.durationDays);
    // Check overlapping active bookings against available stock
    const overlappingCount = await prisma.rentalBooking.count({
        where: {
            productId: product.id,
            status: { in: ['PENDING', 'CONFIRMED', 'DISPATCHED'] },
            AND: [{ startDate: { lt: endDate } }, { endDate: { gt: startDate } }],
        },
    });
    if (overlappingCount >= Math.max(1, product.totalStock)) {
        throw new ApiError(409, 'dates_unavailable', 'This costume is already booked for your selected dates. Please choose different dates.');
    }
    // Server-side authoritative pricing
    const base3DayPaise = product.rentalPrice3DayPaise || product.pricePaise;
    const rentalFeePaise = data.durationDays === 3
        ? base3DayPaise
        : data.durationDays === 5
            ? product.rentalPrice5DayPaise || Math.round(base3DayPaise * 1.35)
            : product.rentalPrice7DayPaise || Math.round(base3DayPaise * 1.65);
    const securityDepositPaise = product.securityDepositPaise || Math.round(base3DayPaise * 0.5);
    const shippingFeePaise = 2000; // Flat tracked express + prepaid return satchel
    const totalPaidPaise = rentalFeePaise + securityDepositPaise + shippingFeePaise;
    const commissionPercent = await getPlatformCommissionPercent();
    const commissionPaise = Math.round((rentalFeePaise * commissionPercent) / 100);
    const sellerPayoutPaise = Math.max(0, rentalFeePaise - commissionPaise);
    const buyerId = await resolveOptionalBuyerId(req);
    const bookingCode = `VK-RNT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const booking = await prisma.rentalBooking.create({
        data: {
            bookingCode,
            productId: product.id,
            vendorId: product.vendorId,
            buyerId,
            renterName: data.renterName,
            renterEmail: data.renterEmail,
            renterPhone: data.renterPhone,
            deliveryAddress: data.deliveryAddress,
            size: data.size,
            startDate,
            endDate,
            durationDays: data.durationDays,
            rentalFeePaise,
            securityDepositPaise,
            shippingFeePaise,
            totalPaidPaise,
            commissionPercent,
            commissionPaise,
            sellerPayoutPaise,
            status: RentalStatusEnum.PENDING,
            bondStatus: BondStatusEnum.HELD,
            notes: data.notes,
        },
        include: { product: true, vendor: true },
    });
    emitToAdmin('rental_created', { bookingCode: booking.bookingCode, productTitle: product.title });
    if (product.vendorId) {
        emitToVendor(product.vendorId, 'rental_created', { bookingCode: booking.bookingCode, productTitle: product.title });
    }
    if (buyerId)
        emitToUser(buyerId, 'rental_created', { bookingCode: booking.bookingCode });
    await notifyRentalCreated(booking);
    res.status(201).json({
        message: 'Rental booking confirmed and bond held safely.',
        rental: formatRental(booking),
    });
});
/** Logged-in buyer's rental bookings */
rentalsRouter.get('/mine', requireAuth(), async (req, res) => {
    const user = req.user;
    const bookings = await prisma.rentalBooking.findMany({
        where: { OR: [{ buyerId: user.id }, { renterEmail: user.email }] },
        include: { product: true, vendor: true },
        orderBy: { createdAt: 'desc' },
    });
    res.json({ results: bookings.map(formatRental) });
});
/* -------------------------------------------------------------------------- */
/* VENDOR / SELLER RENTAL MANAGEMENT (/api/v1/vendor/rentals)                 */
/* -------------------------------------------------------------------------- */
vendorRentalsRouter.get('/', requireAuth('VENDOR'), async (req, res) => {
    const user = req.user;
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId: user.id } });
    if (!vendor && user.role !== 'ADMIN') {
        return res.json({ results: [], summary: { totalRentals: 0, totalPayout: 0, totalCommission: 0 } });
    }
    const bookings = await prisma.rentalBooking.findMany({
        where: vendor ? { vendorId: vendor.id } : {},
        include: { product: true, vendor: true },
        orderBy: { createdAt: 'desc' },
    });
    const formatted = bookings.map(formatRental);
    const totalPayout = formatted.reduce((sum, r) => sum + r.sellerPayout, 0);
    const totalCommission = formatted.reduce((sum, r) => sum + r.commissionAmount, 0);
    res.json({
        results: formatted,
        summary: {
            totalRentals: formatted.length,
            totalPayout,
            totalCommission,
        },
    });
});
vendorRentalsRouter.patch('/:id/status', requireAuth('VENDOR'), async (req, res) => {
    const { status, trackingCode, disputeReason } = req.body || {};
    const allowedStatuses = ['CONFIRMED', 'DISPATCHED', 'RETURNED', 'COMPLETED', 'DISPUTED', 'CANCELLED'];
    if (!allowedStatuses.includes(status)) {
        throw new ApiError(400, 'invalid_status', 'Invalid rental status.');
    }
    const existing = await prisma.rentalBooking.findUnique({ where: { id: String(req.params.id) } });
    if (!existing)
        throw new ApiError(404, 'not_found', 'Rental booking not found.');
    // Sellers may only manage rentals of their own costumes
    if (req.user.role !== 'ADMIN') {
        const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.user.id } });
        if (!vendor || existing.vendorId !== vendor.id) {
            throw new ApiError(403, 'forbidden', 'You can only manage rentals of your own costumes.');
        }
    }
    const updateData = { status };
    if (trackingCode)
        updateData.trackingCode = String(trackingCode);
    if (disputeReason)
        updateData.disputeReason = String(disputeReason);
    // When seller confirms safe return & completion, release full security bond back to renter
    if (status === 'COMPLETED') {
        updateData.bondStatus = BondStatusEnum.REFUNDED;
        updateData.bondRefundedPaise = existing.securityDepositPaise;
    }
    const updated = await prisma.rentalBooking.update({
        where: { id: existing.id },
        data: updateData,
        include: { product: true, vendor: true },
    });
    emitToAdmin('rental_updated', { bookingCode: updated.bookingCode, status: updated.status });
    if (existing.status !== updated.status)
        await notifyRentalStatus(updated, 'vendor');
    res.json({ rental: formatRental(updated) });
});
/* -------------------------------------------------------------------------- */
/* SUPER ADMIN RENTAL & COMMISSION OVERSIGHT (/api/v1/admin/rentals)          */
/* -------------------------------------------------------------------------- */
adminRentalsRouter.get('/', requireAuth('ADMIN'), async (_req, res) => {
    const bookings = await prisma.rentalBooking.findMany({
        include: { product: true, vendor: true },
        orderBy: { createdAt: 'desc' },
    });
    const formatted = bookings.map(formatRental);
    const totalCommission = formatted
        .filter((r) => r.status !== 'CANCELLED')
        .reduce((sum, r) => sum + r.commissionAmount, 0);
    const heldBonds = formatted
        .filter((r) => r.bondStatus === 'HELD')
        .reduce((sum, r) => sum + r.securityDeposit, 0);
    res.json({
        results: formatted,
        summary: {
            totalRentals: formatted.length,
            activeRentals: formatted.filter((r) => ['PENDING', 'CONFIRMED', 'DISPATCHED'].includes(r.status)).length,
            totalCommission,
            heldBonds,
        },
    });
});
adminRentalsRouter.patch('/:id', requireAuth('ADMIN'), async (req, res) => {
    const { status, bondStatus, bondRefunded, disputeReason } = req.body || {};
    const existing = await prisma.rentalBooking.findUnique({ where: { id: String(req.params.id) } });
    if (!existing)
        throw new ApiError(404, 'not_found', 'Rental booking not found.');
    const updateData = {};
    if (status)
        updateData.status = status;
    if (bondStatus)
        updateData.bondStatus = bondStatus;
    if (typeof bondRefunded === 'number')
        updateData.bondRefundedPaise = Math.round(bondRefunded * 100);
    if (disputeReason !== undefined)
        updateData.disputeReason = disputeReason;
    const updated = await prisma.rentalBooking.update({
        where: { id: existing.id },
        data: updateData,
        include: { product: true, vendor: true },
    });
    if (updated.vendorId)
        emitToVendor(updated.vendorId, 'rental_updated', { bookingCode: updated.bookingCode, status: updated.status });
    if (existing.status !== updated.status)
        await notifyRentalStatus(updated, 'admin');
    res.json({ rental: formatRental(updated) });
});
//# sourceMappingURL=rentals.routes.js.map