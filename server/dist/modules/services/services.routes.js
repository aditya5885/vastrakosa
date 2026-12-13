import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../lib/errors.js';
import { requireAuth, optionalAuth } from '../../middleware/auth.js';
import { requirePermission } from '../../middleware/rbac.js';
import { recordAuditLog } from '../../lib/audit.js';
import { param } from '../../lib/params.js';
import { emitBroadcast, emitToAdmin } from '../../socket.js';
import { BookingStatus, SubscriptionType } from '@prisma/client';
import { notifyBookingCreated, notifyBookingStatusChanged } from './booking-notifier.js';
import { activeSubscriptionWhere, getSubscriptionSettings } from '../subscriptions/subscriptions.routes.js';
export const publicServicesRouter = Router();
export const adminServicesRouter = Router();
function formatService(s) {
    const priceNum = s.pricePaise > 0 ? Math.round(s.pricePaise / 100) : 0;
    const priceDisplay = priceNum > 0 ? `From ₹${priceNum.toLocaleString('en-IN')}` : 'On Request';
    const durationDisplay = s.durationMin ? `${s.durationMin} mins` : (s.duration || '60 mins');
    const imagesArr = Array.isArray(s.images) && s.images.length > 0
        ? s.images.filter((img) => typeof img === 'string' && img.trim().length > 0)
        : (s.image ? [s.image] : []);
    const primaryImage = imagesArr[0] || s.image || 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80';
    const formattedLocation = s.location ||
        [s.place, s.district, s.state].filter(Boolean).join(', ') ||
        null;
    return {
        id: s.id,
        title: s.title,
        subtitle: s.subtitle || (s.category ? `${s.category} Care` : 'Professional Service'),
        slug: s.slug,
        description: s.description,
        category: s.category || 'Wellness',
        subcategory: s.subcategory || null,
        price: priceNum,
        price_display: priceDisplay,
        price_num: priceNum,
        price_paise: s.pricePaise,
        duration: durationDisplay,
        duration_min: s.durationMin || 60,
        rating: typeof s.rating === 'number' ? s.rating : 5.0,
        reviewsCount: typeof s.reviewsCount === 'number' ? s.reviewsCount : 25,
        image: primaryImage,
        images: imagesArr.length > 0 ? imagesArr : [primaryImage],
        phone: s.phone || s.vendor?.phone || null,
        state: s.state || null,
        district: s.district || null,
        place: s.place || null,
        location: formattedLocation,
        is_active: s.isActive,
        features: s.features || [],
        has_vendor: Boolean(s.vendorId),
        vendor_id: s.vendorId || null,
        vendor_name: s.vendor ? (s.vendor.storeName || s.vendor.legalName) : null,
        is_vendor_created: Boolean(s.vendorId),
        created_at: s.createdAt.toISOString(),
        updated_at: s.updatedAt.toISOString(),
        vendor: s.vendor
            ? {
                id: s.vendor.id,
                name: s.vendor.storeName || s.vendor.legalName,
                contactPerson: s.vendor.contactPerson || s.vendor.legalName,
                email: s.vendor.email,
                phone: s.vendor.phone,
                location: s.vendor.pickupAddress
                    ? [
                        s.vendor.pickupAddress.city,
                        s.vendor.pickupAddress.state,
                    ]
                        .filter(Boolean)
                        .join(', ')
                    : undefined,
            }
            : null,
    };
}
/* ----------------------------- PUBLIC SERVICES ----------------------------- */
publicServicesRouter.get('/', async (req, res) => {
    const { category, search, state, district, place } = req.query;
    const where = { isActive: true };
    if (category && typeof category === 'string' && category !== 'All') {
        where.category = { equals: category, mode: 'insensitive' };
    }
    if (state && typeof state === 'string' && state.trim() && state !== 'All') {
        where.state = { equals: state.trim(), mode: 'insensitive' };
    }
    if (district && typeof district === 'string' && district.trim() && district !== 'All') {
        where.district = { equals: district.trim(), mode: 'insensitive' };
    }
    if (place && typeof place === 'string' && place.trim()) {
        const p = place.trim();
        where.AND = [
            ...(where.AND || []),
            {
                OR: [
                    { place: { contains: p, mode: 'insensitive' } },
                    { district: { contains: p, mode: 'insensitive' } },
                    { state: { contains: p, mode: 'insensitive' } },
                    { location: { contains: p, mode: 'insensitive' } },
                ],
            },
        ];
    }
    if (search && typeof search === 'string' && search.trim()) {
        const q = search.trim();
        where.OR = [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { category: { contains: q, mode: 'insensitive' } },
            { place: { contains: q, mode: 'insensitive' } },
            { district: { contains: q, mode: 'insensitive' } },
            { state: { contains: q, mode: 'insensitive' } },
            { location: { contains: q, mode: 'insensitive' } },
        ];
    }
    const services = await prisma.service.findMany({
        where,
        orderBy: { createdAt: 'asc' },
        include: {
            vendor: {
                select: {
                    id: true,
                    storeName: true,
                    legalName: true,
                    contactPerson: true,
                    email: true,
                    phone: true,
                    pickupAddress: true,
                },
            },
        },
    });
    res.json(services.map(formatService));
});
publicServicesRouter.get('/my-vendor-views/', requireAuth('CUSTOMER'), async (req, res) => {
    const views = await prisma.customerVendorView.findMany({
        where: { customerId: req.user.id },
        include: {
            vendor: {
                select: {
                    id: true,
                    storeName: true,
                    legalName: true,
                    contactPerson: true,
                    email: true,
                    phone: true,
                    pickupAddress: true,
                },
            },
        },
    });
    const [activeSubscription, settings] = await Promise.all([
        prisma.subscription.findFirst({
            where: activeSubscriptionWhere(req.user.id, SubscriptionType.CUSTOMER_DETAILS),
            select: { id: true, endsAt: true },
        }),
        getSubscriptionSettings(),
    ]);
    res.json({
        used: views.length,
        free_limit: settings.customer_free_views_limit,
        customer_plan_price: settings.customer_plan_price,
        subscription_active: Boolean(activeSubscription),
        unlocked_vendor_ids: views.map((v) => v.vendorId),
        unlocked_vendor_emails: views.map((v) => v.vendor.email.toLowerCase()),
        unlocked_vendors: views.map((v) => {
            const addr = v.vendor.pickupAddress;
            return {
                vendor_id: v.vendor.id,
                name: v.vendor.storeName || v.vendor.legalName,
                contact_person: v.vendor.contactPerson || v.vendor.legalName,
                phone: v.vendor.phone,
                email: v.vendor.email,
                location: addr ? { city: addr.city || null, state: addr.state || null } : null,
            };
        }),
    });
});
publicServicesRouter.post('/:id/details/', requireAuth('CUSTOMER'), async (req, res) => {
    if (req.user.role !== 'CUSTOMER') {
        throw new ApiError(403, 'customer_account_required', 'Sign in with a customer account to view vendor details.');
    }
    const identifier = param(req.params.id);
    const vendorIdBody = req.body?.vendor_id;
    const vendorEmailBody = req.body?.vendor_email;
    let vendor = null;
    if (vendorIdBody) {
        vendor = await prisma.vendorProfile.findUnique({
            where: { id: String(vendorIdBody).replace(/^(db-|temp-)/, '') },
            select: {
                id: true,
                legalName: true,
                storeName: true,
                contactPerson: true,
                email: true,
                phone: true,
                pickupAddress: true,
            },
        });
    }
    if (!vendor && vendorEmailBody) {
        vendor = await prisma.vendorProfile.findFirst({
            where: { email: { equals: String(vendorEmailBody).trim(), mode: 'insensitive' } },
            select: {
                id: true,
                legalName: true,
                storeName: true,
                contactPerson: true,
                email: true,
                phone: true,
                pickupAddress: true,
            },
        });
    }
    if (!vendor && identifier) {
        // Try finding vendor by ID
        vendor = await prisma.vendorProfile.findUnique({
            where: { id: identifier.replace(/^(db-|temp-)/, '') },
            select: {
                id: true,
                legalName: true,
                storeName: true,
                contactPerson: true,
                email: true,
                phone: true,
                pickupAddress: true,
            },
        });
        // Try finding by service
        if (!vendor) {
            const service = await prisma.service.findFirst({
                where: { OR: [{ id: identifier }, { slug: identifier }], isActive: true },
                include: {
                    vendor: {
                        select: {
                            id: true,
                            legalName: true,
                            storeName: true,
                            contactPerson: true,
                            email: true,
                            phone: true,
                            pickupAddress: true,
                        },
                    },
                },
            });
            vendor = service?.vendor || null;
        }
    }
    if (!vendor) {
        throw new ApiError(404, 'vendor_not_found', 'Vendor details are not available for this service.');
    }
    const result = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw `SELECT "id" FROM "User" WHERE "id" = ${req.user.id} FOR UPDATE`;
        const settings = await getSubscriptionSettings();
        const existingView = await tx.customerVendorView.findUnique({
            where: { customerId_vendorId: { customerId: req.user.id, vendorId: vendor.id } },
        });
        const used = await tx.customerVendorView.count({ where: { customerId: req.user.id } });
        const activeSubscription = await tx.subscription.findFirst({
            where: activeSubscriptionWhere(req.user.id, SubscriptionType.CUSTOMER_DETAILS),
            select: { id: true },
        });
        if (!existingView && !activeSubscription && used >= settings.customer_free_views_limit) {
            throw new ApiError(403, 'subscription_required', `You have used your ${settings.customer_free_views_limit} free vendor detail views. Subscribe to view more.`, undefined, {
                subscription_required: true,
                subscription_type: SubscriptionType.CUSTOMER_DETAILS,
                used,
                free_limit: settings.customer_free_views_limit,
                plan: {
                    name: 'Unlimited Monthly Access',
                    price: settings.customer_plan_price,
                    currency: 'INR',
                    interval: 'month',
                },
            });
        }
        if (!existingView) {
            await tx.customerVendorView.create({ data: { customerId: req.user.id, vendorId: vendor.id } });
        }
        return {
            used: existingView ? used : used + 1,
            free_limit: settings.customer_free_views_limit,
            subscriptionActive: Boolean(activeSubscription),
        };
    });
    const address = vendor.pickupAddress;
    res.json({
        vendor_id: vendor.id,
        name: vendor.storeName || vendor.legalName,
        contact_person: vendor.contactPerson || vendor.legalName,
        phone: vendor.phone,
        email: vendor.email,
        location: address ? { city: address.city || null, state: address.state || null } : null,
        usage: { used: result.used, free_limit: result.free_limit, subscription_active: result.subscriptionActive },
    });
});
publicServicesRouter.get('/bookings/', optionalAuth, async (req, res) => {
    // If authenticated as a customer, restrict to customer's own bookings
    if (req.user && req.user.role === 'CUSTOMER') {
        const requestedEmail = req.query.email?.toLowerCase();
        if (requestedEmail && requestedEmail !== req.user.email.toLowerCase()) {
            throw new ApiError(403, 'forbidden', 'You cannot view bookings belonging to other customers.');
        }
        const targetEmail = req.user.email.toLowerCase();
        const bookings = await prisma.serviceBooking.findMany({
            where: {
                customerEmail: { equals: targetEmail, mode: 'insensitive' },
            },
            orderBy: { createdAt: 'desc' },
            include: {
                service: {
                    select: { id: true, title: true, pricePaise: true, image: true },
                },
            },
        });
        const statusMap = {
            PENDING: 'Requested',
            CONFIRMED: 'Confirmed',
            COMPLETED: 'Completed',
            CANCELLED: 'Cancelled',
        };
        res.json(bookings.map((b) => ({
            id: b.bookingRef || b.id,
            serverBookingId: b.id,
            bookingRef: b.bookingRef,
            serviceId: b.serviceId || '',
            serviceTitle: b.serviceTitle,
            userName: b.customerName,
            userContact: b.customerEmail,
            customerEmail: b.customerEmail,
            userPhone: b.customerPhone || undefined,
            preferredDate: b.preferredDate,
            preferredTime: b.preferredTime,
            status: statusMap[b.status] || 'Requested',
            createdAt: b.createdAt.toISOString(),
            price: b.service?.pricePaise ? `From ₹${Math.round(b.service.pricePaise / 100)}` : 'On Request',
            notes: b.notes,
        })));
        return;
    }
    const email = req.query.email?.toLowerCase() || req.user?.email?.toLowerCase();
    if (!email) {
        res.json([]);
        return;
    }
    const bookings = await prisma.serviceBooking.findMany({
        where: {
            customerEmail: { equals: email, mode: 'insensitive' },
        },
        orderBy: { createdAt: 'desc' },
        include: {
            service: {
                select: { id: true, title: true, pricePaise: true, image: true },
            },
        },
    });
    const statusMap = {
        PENDING: 'Requested',
        CONFIRMED: 'Confirmed',
        COMPLETED: 'Completed',
        CANCELLED: 'Cancelled',
    };
    res.json(bookings.map((b) => ({
        id: b.bookingRef || b.id,
        serverBookingId: b.id,
        bookingRef: b.bookingRef,
        serviceId: b.serviceId || '',
        serviceTitle: b.serviceTitle,
        userName: b.customerName,
        userContact: b.customerEmail,
        customerEmail: b.customerEmail,
        userPhone: b.customerPhone || undefined,
        preferredDate: b.preferredDate,
        preferredTime: b.preferredTime,
        status: statusMap[b.status] || 'Requested',
        createdAt: b.createdAt.toISOString(),
        price: b.service?.pricePaise ? `From ₹${Math.round(b.service.pricePaise / 100)}` : 'On Request',
        notes: b.notes,
    })));
});
publicServicesRouter.get('/:slug/', async (req, res) => {
    const { slug } = req.params;
    const service = await prisma.service.findFirst({
        where: {
            OR: [{ slug }, { id: slug }],
            isActive: true,
        },
        include: {
            vendor: {
                select: {
                    id: true,
                    storeName: true,
                    legalName: true,
                    contactPerson: true,
                    email: true,
                    phone: true,
                    pickupAddress: true,
                },
            },
        },
    });
    if (!service) {
        throw new ApiError(404, 'not_found', 'Service not found.');
    }
    res.json(formatService(service));
});
const createBookingSchema = z.object({
    serviceId: z.string().optional(),
    serviceTitle: z.string().min(2),
    userName: z.string().min(2),
    userContact: z.string().min(3),
    customerEmail: z.string().optional(),
    customerPhone: z.string().optional(),
    preferredDate: z.string().min(1),
    preferredTime: z.string().min(1),
    notes: z.string().optional(),
});
publicServicesRouter.post('/bookings/', async (req, res) => {
    const data = createBookingSchema.parse(req.body);
    // Determine customer email
    let customerEmail = data.customerEmail?.trim();
    if (!customerEmail && data.userContact.includes('@')) {
        customerEmail = data.userContact.trim();
    }
    if (!customerEmail && req.user?.email) {
        customerEmail = req.user.email;
    }
    // Determine customer phone
    let customerPhone = data.customerPhone?.trim();
    if (!customerPhone && !data.userContact.includes('@')) {
        customerPhone = data.userContact.trim();
    }
    const bookingRef = `CF-SRV-${Math.floor(100000 + Math.random() * 900000)}`;
    // Safely resolve foreign key serviceId (may be a slug, cuid, or title from catalogue)
    let validServiceId = null;
    let serviceOwnerVendor = null;
    const whereOr = [];
    if (data.serviceId) {
        whereOr.push({ id: data.serviceId }, { slug: data.serviceId });
    }
    if (data.serviceTitle) {
        whereOr.push({ title: { equals: data.serviceTitle.trim(), mode: 'insensitive' } });
    }
    if (whereOr.length > 0) {
        const existing = await prisma.service.findFirst({
            where: { OR: whereOr },
            include: {
                vendor: {
                    include: { user: true },
                },
            },
        });
        if (existing) {
            validServiceId = existing.id;
            serviceOwnerVendor = existing.vendor;
        }
    }
    const booking = await prisma.serviceBooking.create({
        data: {
            bookingRef,
            serviceId: validServiceId,
            serviceTitle: data.serviceTitle,
            customerName: data.userName,
            customerEmail: customerEmail || 'guest@vastrakosa.local',
            customerPhone: customerPhone || null,
            preferredDate: data.preferredDate,
            preferredTime: data.preferredTime,
            notes: data.notes || null,
            status: BookingStatus.PENDING,
        },
    });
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
    // Broadcast to Admin real-time
    emitToAdmin('admin:service_booked', formattedBooking);
    emitBroadcast('catalog:services_updated', {});
    // Dispatch emails across Customer, Vendor, and Super Admin
    await notifyBookingCreated(booking.id);
    res.status(201).json({
        id: booking.id,
        bookingRef: booking.bookingRef,
        status: 'confirmed',
        message: 'Booking request registered successfully! A confirmation email has been dispatched.',
    });
});
publicServicesRouter.post('/bookings/:id/cancel/', optionalAuth, async (req, res) => {
    const id = param(req.params.id);
    const reason = req.body?.reason || 'Client requested cancellation from account dashboard';
    const confirmationEmail = req.body?.email?.toLowerCase()?.trim();
    const booking = await prisma.serviceBooking.findFirst({
        where: {
            OR: [{ id }, { bookingRef: id }],
        },
    });
    if (!booking) {
        throw new ApiError(404, 'not_found', 'Service booking appointment not found.');
    }
    // Authorization check
    if (req.user && req.user.role === 'CUSTOMER') {
        const isOwner = booking.customerEmail.toLowerCase() === req.user.email.toLowerCase();
        if (!isOwner) {
            throw new ApiError(403, 'forbidden', 'You do not have permission to cancel this service booking.');
        }
    }
    else if (!req.user && confirmationEmail) {
        if (confirmationEmail !== booking.customerEmail.toLowerCase()) {
            throw new ApiError(403, 'forbidden', 'Email does not match this booking appointment.');
        }
    }
    if (booking.status === BookingStatus.CANCELLED) {
        res.json({
            success: true,
            message: 'Service booking is already cancelled.',
            bookingRef: booking.bookingRef,
            status: 'CANCELLED',
        });
        return;
    }
    if (booking.status === BookingStatus.COMPLETED) {
        throw new ApiError(400, 'cannot_cancel', 'Completed service appointments cannot be cancelled.');
    }
    const updated = await prisma.serviceBooking.update({
        where: { id: booking.id },
        data: {
            status: BookingStatus.CANCELLED,
            notes: booking.notes ? `${booking.notes} | Cancelled by client: ${reason}` : `Cancelled by client: ${reason}`,
        },
    });
    const formattedBooking = {
        id: updated.id,
        bookingRef: updated.bookingRef,
        serviceTitle: updated.serviceTitle,
        customerName: updated.customerName,
        customerEmail: updated.customerEmail,
        customerPhone: updated.customerPhone,
        preferredDate: updated.preferredDate,
        preferredTime: updated.preferredTime,
        notes: updated.notes,
        status: updated.status,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
    };
    // Real-time notification for Admin and Clients
    emitToAdmin('admin:service_booked', formattedBooking);
    emitToAdmin('admin:service_booking_updated', formattedBooking);
    emitBroadcast('service:booking_status_updated', formattedBooking);
    emitBroadcast('cf_service_booked', formattedBooking);
    emitBroadcast('catalog:services_updated', {});
    // Send cancellation emails across Customer, Vendor, and Super Admin
    await notifyBookingStatusChanged(updated.id, BookingStatus.CANCELLED, reason);
    res.json({
        success: true,
        message: 'Service appointment has been successfully cancelled.',
        bookingRef: updated.bookingRef,
        status: 'CANCELLED',
    });
});
/* ------------------------------ ADMIN SERVICES ----------------------------- */
const serviceSchema = z.object({
    title: z.string().min(2),
    subtitle: z.string().optional(),
    slug: z.string().optional(),
    description: z.string().min(3),
    category: z.string().optional(),
    phone: z.string().optional().nullable(),
    price: z.union([z.number().nonnegative(), z.string()]).optional(),
    price_paise: z.number().int().nonnegative().optional(),
    duration: z.string().optional(),
    duration_min: z.number().int().positive().optional(),
    rating: z.number().optional(),
    reviewsCount: z.number().int().optional(),
    image: z.string().optional(),
    images: z.array(z.string()).optional(),
    state: z.string().optional().nullable(),
    district: z.string().optional().nullable(),
    place: z.string().optional().nullable(),
    location: z.string().optional().nullable(),
    is_active: z.boolean().default(true),
    features: z.array(z.string()).optional(),
});
adminServicesRouter.get('/', requireAuth('ADMIN', 'STAFF'), requirePermission('products:view'), async (req, res) => {
    const { search, category, status, page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;
    const where = {};
    if (status === 'active')
        where.isActive = true;
    if (status === 'inactive')
        where.isActive = false;
    if (category && category !== 'all')
        where.category = String(category);
    if (search && typeof search === 'string' && search.trim()) {
        const q = search.trim();
        where.OR = [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { subtitle: { contains: q, mode: 'insensitive' } },
        ];
    }
    const [total, services] = await Promise.all([
        prisma.service.count({ where }),
        prisma.service.findMany({
            where,
            skip,
            take: limitNum,
            orderBy: { createdAt: 'asc' },
            include: {
                vendor: {
                    select: { id: true, storeName: true, legalName: true, email: true },
                },
            },
        }),
    ]);
    res.json({
        count: total,
        total,
        results: services.map(formatService),
        page: pageNum,
        limit: limitNum,
        total_pages: Math.ceil(total / limitNum) || 1,
    });
});
adminServicesRouter.post('/', requireAuth('ADMIN', 'STAFF'), requirePermission('products:create'), async (req, res) => {
    const data = serviceSchema.parse(req.body);
    const slug = (data.slug || data.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `service-${Date.now().toString(36)}`;
    let pricePaise = 0;
    if (data.price_paise !== undefined) {
        pricePaise = data.price_paise;
    }
    else if (typeof data.price === 'number') {
        pricePaise = Math.round(data.price * 100);
    }
    else if (typeof data.price === 'string') {
        const parsed = parseInt(data.price.replace(/[^\d]/g, ''), 10);
        pricePaise = isNaN(parsed) ? 0 : parsed * 100;
    }
    const imagesArr = (data.images || []).filter((u) => typeof u === 'string' && u.trim().length > 0);
    const coverImage = imagesArr[0] || data.image || 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80';
    const cleanState = data.state?.trim() || null;
    const cleanDistrict = data.district?.trim() || null;
    const cleanPlace = data.place?.trim() || null;
    const computedLocation = data.location?.trim() ||
        [cleanPlace, cleanDistrict, cleanState].filter(Boolean).join(', ') ||
        null;
    const service = await prisma.service.create({
        data: {
            title: data.title,
            subtitle: data.subtitle || null,
            slug: `${slug}-${Math.floor(100 + Math.random() * 900)}`,
            description: data.description,
            category: data.category || 'Wellness',
            phone: data.phone?.trim() || null,
            pricePaise,
            duration: data.duration || null,
            durationMin: data.duration_min || 60,
            rating: data.rating ?? 5.0,
            reviewsCount: data.reviewsCount ?? 25,
            image: coverImage,
            images: imagesArr.length > 0 ? imagesArr : [coverImage],
            state: cleanState,
            district: cleanDistrict,
            place: cleanPlace,
            location: computedLocation,
            isActive: data.is_active,
            features: data.features || [],
        },
    });
    await recordAuditLog({
        actorId: req.user.id,
        actorName: req.user.name,
        actorEmail: req.user.email,
        actorRole: req.user.role.toLowerCase(),
        action: 'CREATE_SERVICE',
        module: 'services',
        targetId: service.id,
        targetName: service.title,
        ipAddress: req.ip || '127.0.0.1',
        reason: 'Created new marketplace service listing',
    });
    emitBroadcast('catalog:services_updated', { id: service.id });
    res.status(201).json(formatService(service));
});
adminServicesRouter.patch('/:id/', requireAuth('ADMIN', 'STAFF'), requirePermission('products:edit'), async (req, res) => {
    const id = param(req.params.id);
    const data = serviceSchema.partial().parse(req.body);
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiError(404, 'not_found', 'Service not found.');
    }
    const updateData = {};
    if (data.title !== undefined)
        updateData.title = data.title;
    if (data.subtitle !== undefined)
        updateData.subtitle = data.subtitle;
    if (data.slug !== undefined)
        updateData.slug = data.slug;
    if (data.description !== undefined)
        updateData.description = data.description;
    if (data.category !== undefined)
        updateData.category = data.category;
    if (data.duration_min !== undefined) {
        updateData.durationMin = data.duration_min;
        updateData.duration = `${data.duration_min} mins`;
    }
    if (data.duration !== undefined)
        updateData.duration = data.duration;
    if (data.rating !== undefined)
        updateData.rating = data.rating;
    if (data.reviewsCount !== undefined)
        updateData.reviewsCount = data.reviewsCount;
    if (data.phone !== undefined)
        updateData.phone = data.phone?.trim() || null;
    if (data.images !== undefined) {
        const imgs = data.images.filter((u) => typeof u === 'string' && u.trim().length > 0);
        updateData.images = imgs;
        if (imgs.length > 0)
            updateData.image = imgs[0];
    }
    else if (data.image !== undefined) {
        updateData.image = data.image;
    }
    if (data.state !== undefined)
        updateData.state = data.state?.trim() || null;
    if (data.district !== undefined)
        updateData.district = data.district?.trim() || null;
    if (data.place !== undefined)
        updateData.place = data.place?.trim() || null;
    if (data.location !== undefined || data.state !== undefined || data.district !== undefined || data.place !== undefined) {
        const nextPlace = data.place !== undefined ? data.place?.trim() : existing.place;
        const nextDistrict = data.district !== undefined ? data.district?.trim() : existing.district;
        const nextState = data.state !== undefined ? data.state?.trim() : existing.state;
        updateData.location =
            data.location?.trim() ||
                [nextPlace, nextDistrict, nextState].filter(Boolean).join(', ') ||
                null;
    }
    if (data.is_active !== undefined)
        updateData.isActive = data.is_active;
    if (data.features !== undefined)
        updateData.features = data.features;
    if (data.price_paise !== undefined) {
        updateData.pricePaise = data.price_paise;
    }
    else if (typeof data.price === 'number') {
        updateData.pricePaise = Math.round(data.price * 100);
    }
    else if (typeof data.price === 'string') {
        const parsed = parseInt(data.price.replace(/[^\d]/g, ''), 10);
        if (!isNaN(parsed))
            updateData.pricePaise = parsed * 100;
    }
    const updated = await prisma.service.update({
        where: { id },
        data: updateData,
    });
    await recordAuditLog({
        actorId: req.user.id,
        actorName: req.user.name,
        actorEmail: req.user.email,
        actorRole: req.user.role.toLowerCase(),
        action: 'UPDATE_SERVICE',
        module: 'services',
        targetId: updated.id,
        targetName: updated.title,
        ipAddress: req.ip || '127.0.0.1',
        reason: 'Updated marketplace service',
    });
    emitBroadcast('catalog:services_updated', { id: updated.id });
    res.json(formatService(updated));
});
adminServicesRouter.delete('/:id/', requireAuth('ADMIN'), requirePermission('products:delete'), async (req, res) => {
    const id = param(req.params.id);
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiError(404, 'not_found', 'Service not found.');
    }
    await prisma.service.delete({ where: { id } });
    await recordAuditLog({
        actorId: req.user.id,
        actorName: req.user.name,
        actorEmail: req.user.email,
        actorRole: req.user.role.toLowerCase(),
        action: 'DELETE_SERVICE',
        module: 'services',
        targetId: existing.id,
        targetName: existing.title,
        ipAddress: req.ip || '127.0.0.1',
        reason: 'Deleted marketplace service',
    });
    emitBroadcast('catalog:services_updated', { id });
    res.json({ message: 'Service deleted successfully.' });
});
/* ------------------------------ ADMIN SERVICE BOOKINGS ----------------------------- */
adminServicesRouter.get('/bookings/', requireAuth('ADMIN', 'STAFF'), requirePermission('products:view'), async (req, res) => {
    const { status, search, page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;
    const where = {};
    if (status && status !== 'all') {
        where.status = status;
    }
    if (search && typeof search === 'string' && search.trim()) {
        const q = search.trim();
        where.OR = [
            { bookingRef: { contains: q, mode: 'insensitive' } },
            { customerName: { contains: q, mode: 'insensitive' } },
            { customerEmail: { contains: q, mode: 'insensitive' } },
            { serviceTitle: { contains: q, mode: 'insensitive' } },
        ];
    }
    const [total, pendingCount, confirmedCount, completedCount, cancelledCount, bookings] = await Promise.all([
        prisma.serviceBooking.count({ where }),
        prisma.serviceBooking.count({ where: { status: BookingStatus.PENDING } }),
        prisma.serviceBooking.count({ where: { status: BookingStatus.CONFIRMED } }),
        prisma.serviceBooking.count({ where: { status: BookingStatus.COMPLETED } }),
        prisma.serviceBooking.count({ where: { status: BookingStatus.CANCELLED } }),
        prisma.serviceBooking.findMany({
            where,
            skip,
            take: limitNum,
            orderBy: { createdAt: 'desc' },
            include: {
                service: {
                    select: {
                        id: true,
                        title: true,
                        image: true,
                        pricePaise: true,
                        vendorId: true,
                        vendor: {
                            select: { id: true, storeName: true, legalName: true },
                        },
                    },
                },
            },
        }),
    ]);
    res.json({
        count: total,
        total,
        page: pageNum,
        limit: limitNum,
        total_pages: Math.ceil(total / limitNum) || 1,
        tab_counts: {
            all: total,
            pending: pendingCount,
            confirmed: confirmedCount,
            completed: completedCount,
            cancelled: cancelledCount,
        },
        results: bookings.map((b) => ({
            id: b.id,
            bookingRef: b.bookingRef,
            serviceId: b.serviceId,
            serviceTitle: b.serviceTitle,
            customerName: b.customerName,
            customerEmail: b.customerEmail,
            customerPhone: b.customerPhone,
            preferredDate: b.preferredDate,
            preferredTime: b.preferredTime,
            notes: b.notes,
            status: b.status,
            is_vendor_service: Boolean(b.service?.vendorId || b.service?.vendor),
            vendor_name: b.service?.vendor?.storeName || b.service?.vendor?.legalName || null,
            createdAt: b.createdAt.toISOString(),
            updatedAt: b.updatedAt.toISOString(),
            service: b.service,
        })),
    });
});
adminServicesRouter.patch('/bookings/:id/status/', requireAuth('ADMIN', 'STAFF'), requirePermission('products:edit'), async (req, res) => {
    const id = param(req.params.id);
    const statusSchema = z.object({
        status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
        notes: z.string().optional(),
    });
    const { status, notes } = statusSchema.parse(req.body);
    const existing = await prisma.serviceBooking.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiError(404, 'not_found', 'Service booking not found.');
    }
    const updated = await prisma.serviceBooking.update({
        where: { id },
        data: {
            status,
            notes: notes !== undefined ? notes : existing.notes,
        },
    });
    emitToAdmin('admin:service_booked', updated);
    emitToAdmin('admin:service_booking_updated', updated);
    emitBroadcast('service:booking_status_updated', updated);
    emitBroadcast('cf_service_booked', updated);
    emitBroadcast('catalog:services_updated', {});
    // Dispatch status update notifications across Customer, Vendor, and Super Admin
    await notifyBookingStatusChanged(updated.id, status, notes);
    res.json({
        id: updated.id,
        bookingRef: updated.bookingRef,
        status: updated.status,
        notes: updated.notes,
        updatedAt: updated.updatedAt.toISOString(),
    });
});
//# sourceMappingURL=services.routes.js.map