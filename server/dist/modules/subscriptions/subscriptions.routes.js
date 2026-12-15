import { Router } from 'express';
import { SubscriptionStatus, SubscriptionType, UserRole } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../lib/errors.js';
import { requireAuth } from '../../middleware/auth.js';
import { broadcastEvent } from '../../socket.js';
const FREE_LIMIT = 5;
const CUSTOMER_PLAN = {
    name: 'Unlimited Monthly Access',
    price: 199,
    currency: 'INR',
    interval: 'month',
    description: 'Unlimited access to all verified local artisan & practitioner contact details.',
    features: [
        'Unlimited vendor phone & email contacts',
        'Verified local artisan & practitioner details',
        'Direct booking & priority enquiry access',
        'Valid for 30 days · Cancel anytime',
    ],
};
const VENDOR_PLAN = {
    name: 'Unlimited Orders & Bookings',
    price: 499,
    currency: 'INR',
    interval: 'month',
    description: 'Unlimited access to customer orders, shipping addresses, and community service bookings.',
    features: [
        'Unlimited customer order detail views',
        'Unlimited service booking requests & schedules',
        'Direct customer contact info & shipping addresses',
        'Priority notification & customer support',
        'Valid for 30 days · Cancel anytime',
    ],
};
const subscriptionRequestSchema = z.object({
    type: z.nativeEnum(SubscriptionType).optional(),
});
function subscriptionTypeForRole(role) {
    if (role === UserRole.CUSTOMER)
        return SubscriptionType.CUSTOMER_DETAILS;
    if (role === UserRole.VENDOR)
        return SubscriptionType.VENDOR_ORDERS_BOOKINGS;
    throw new ApiError(403, 'subscription_unavailable', 'Subscriptions are not available for this account.');
}
function activeSubscriptionWhere(userId, type) {
    const now = new Date();
    return {
        userId,
        type,
        status: SubscriptionStatus.ACTIVE,
        AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
        ],
    };
}
export const subscriptionRouter = Router();
export const adminSubscriptionRouter = Router();
// 1. Get current subscription status and usage
subscriptionRouter.get('/me/', requireAuth(), async (req, res) => {
    const type = subscriptionTypeForRole(req.user.role);
    const settings = await getSubscriptionSettings();
    const basePlan = type === SubscriptionType.CUSTOMER_DETAILS ? CUSTOMER_PLAN : VENDOR_PLAN;
    const plan = {
        ...basePlan,
        price: type === SubscriptionType.CUSTOMER_DETAILS ? settings.customer_plan_price : settings.vendor_plan_price,
    };
    const [active, pending] = await Promise.all([
        prisma.subscription.findFirst({
            where: activeSubscriptionWhere(req.user.id, type),
            orderBy: { createdAt: 'desc' },
        }),
        prisma.subscription.findFirst({
            where: { userId: req.user.id, type, status: SubscriptionStatus.PENDING },
            orderBy: { createdAt: 'desc' },
        }),
    ]);
    let used = 0;
    let freeLimit = settings.customer_free_views_limit;
    if (type === SubscriptionType.CUSTOMER_DETAILS) {
        used = await prisma.customerVendorView.count({ where: { customerId: req.user.id } });
        freeLimit = settings.customer_free_views_limit;
    }
    else {
        const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.user.id } });
        if (vendor) {
            const vendorOverride = settings.vendor_overrides[vendor.id];
            freeLimit = typeof vendorOverride?.custom_free_sales_limit === 'number'
                ? vendorOverride.custom_free_sales_limit
                : settings.free_sales_count_limit;
            used = await prisma.orderItem.count({ where: { sellerId: vendor.id } });
        }
        else {
            freeLimit = settings.free_sales_count_limit;
        }
    }
    res.json({
        type,
        free_limit: freeLimit,
        used,
        remaining: Math.max(0, freeLimit - used),
        plan,
        subscription: active
            ? {
                status: 'active',
                starts_at: active.startsAt?.toISOString() || null,
                ends_at: active.endsAt?.toISOString() || null,
                is_demo: Boolean(active.paymentReference?.startsWith('DEMO_')),
            }
            : pending
                ? { status: 'pending', requested_at: pending.createdAt.toISOString() }
                : { status: 'none' },
        can_continue: Boolean(active) || used < freeLimit,
    });
});
// 2. Demo Subscription Activation (Instant Demo Activation)
subscriptionRouter.post('/demo-activate/', requireAuth(), async (req, res) => {
    const type = subscriptionTypeForRole(req.user.role);
    const plan = type === SubscriptionType.CUSTOMER_DETAILS ? CUSTOMER_PLAN : VENDOR_PLAN;
    const now = new Date();
    const endsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
    const demoRef = `DEMO_${type}_${Date.now()}`;
    const subscription = await prisma.subscription.create({
        data: {
            userId: req.user.id,
            type,
            status: SubscriptionStatus.ACTIVE,
            startsAt: now,
            endsAt,
            paymentReference: demoRef,
        },
    });
    res.status(201).json({
        id: subscription.id,
        type: subscription.type,
        status: 'active',
        is_demo: true,
        starts_at: subscription.startsAt?.toISOString(),
        ends_at: subscription.endsAt?.toISOString(),
        plan,
        message: `Demo subscription activated! You now have unlimited access under the ${plan.name} plan.`,
    });
});
// 3. Request Subscription (supports demo instant activation or pending)
subscriptionRouter.post('/request/', requireAuth(), async (req, res) => {
    const data = subscriptionRequestSchema.parse(req.body);
    const expectedType = subscriptionTypeForRole(req.user.role);
    if (data.type && data.type !== expectedType) {
        throw new ApiError(403, 'subscription_unavailable', 'This subscription is not available for your account.');
    }
    // Activate demo subscription automatically since real payment gateway is not integrated yet
    const now = new Date();
    const endsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const demoRef = `DEMO_${expectedType}_${Date.now()}`;
    const subscription = await prisma.subscription.create({
        data: {
            userId: req.user.id,
            type: expectedType,
            status: SubscriptionStatus.ACTIVE,
            startsAt: now,
            endsAt,
            paymentReference: demoRef,
        },
    });
    const plan = expectedType === SubscriptionType.CUSTOMER_DETAILS ? CUSTOMER_PLAN : VENDOR_PLAN;
    res.status(201).json({
        id: subscription.id,
        status: 'active',
        is_demo: true,
        starts_at: subscription.startsAt?.toISOString(),
        ends_at: subscription.endsAt?.toISOString(),
        plan,
        message: `Demo subscription activated! Unlimited access granted for ${plan.name}.`,
    });
});
export async function getSubscriptionSettings() {
    const row = await prisma.platformSetting.findUnique({ where: { id: 'default' } });
    const json = row?.settingsJson || {};
    const sub = json.subscription || {};
    return {
        free_sales_count_limit: typeof sub.free_sales_count_limit === 'number' ? sub.free_sales_count_limit : 10,
        customer_free_views_limit: typeof sub.customer_free_views_limit === 'number' ? sub.customer_free_views_limit : 5,
        customer_plan_price: typeof sub.customer_plan_price === 'number' ? sub.customer_plan_price : 199,
        vendor_plan_price: typeof sub.vendor_plan_price === 'number' ? sub.vendor_plan_price : 499,
        vendor_overrides: sub.vendor_overrides || {},
    };
}
adminSubscriptionRouter.get('/overview/', requireAuth('ADMIN', 'STAFF'), async (_req, res) => {
    const settings = await getSubscriptionSettings();
    const [allVendors, allOrders, allCustomerViews, allVendorOrderViews, allActiveSubs,] = await Promise.all([
        prisma.vendorProfile.findMany({
            include: {
                user: { select: { id: true, name: true, email: true, phone: true } },
            },
            orderBy: { createdAt: 'desc' },
        }),
        prisma.orderItem.findMany({
            select: { sellerId: true, totalPrice: true, orderId: true },
        }),
        prisma.customerVendorView.findMany({
            select: { vendorId: true },
        }),
        prisma.vendorOrderBookingView.count(),
        prisma.subscription.findMany({
            where: {
                status: SubscriptionStatus.ACTIVE,
                AND: [
                    { OR: [{ startsAt: null }, { startsAt: { lte: new Date() } }] },
                    { OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] },
                ],
            },
        }),
    ]);
    // Aggregate stats per vendor
    const salesCountByVendor = new Map();
    const revenueByVendor = new Map();
    const customerViewsByVendor = new Map();
    const activeSubByUser = new Map();
    for (const sub of allActiveSubs) {
        activeSubByUser.set(sub.userId, sub);
    }
    for (const item of allOrders) {
        if (item.sellerId) {
            salesCountByVendor.set(item.sellerId, (salesCountByVendor.get(item.sellerId) || 0) + 1);
            revenueByVendor.set(item.sellerId, (revenueByVendor.get(item.sellerId) || 0) + item.totalPrice);
        }
    }
    for (const view of allCustomerViews) {
        customerViewsByVendor.set(view.vendorId, (customerViewsByVendor.get(view.vendorId) || 0) + 1);
    }
    let activeSubscribersCount = 0;
    let freeTierVendorsCount = 0;
    let limitReachedVendorsCount = 0;
    const vendorStats = allVendors.map((v) => {
        const totalSalesCount = salesCountByVendor.get(v.id) || 0;
        const totalRevenue = revenueByVendor.get(v.id) || 0;
        const totalViews = customerViewsByVendor.get(v.id) || 0;
        const activeSub = activeSubByUser.get(v.userId);
        const hasActiveSubscription = Boolean(activeSub);
        const vendorOverride = settings.vendor_overrides[v.id];
        const freeSalesLimit = typeof vendorOverride?.custom_free_sales_limit === 'number'
            ? vendorOverride.custom_free_sales_limit
            : settings.free_sales_count_limit;
        const remainingFreeSales = Math.max(0, freeSalesLimit - totalSalesCount);
        const isLimitReached = !hasActiveSubscription && totalSalesCount >= freeSalesLimit;
        if (hasActiveSubscription) {
            activeSubscribersCount++;
        }
        else if (isLimitReached) {
            limitReachedVendorsCount++;
        }
        else {
            freeTierVendorsCount++;
        }
        return {
            id: v.id,
            user_id: v.userId,
            store_name: v.storeName,
            legal_name: v.legalName,
            email: v.email || v.user?.email,
            phone: v.phone || v.user?.phone,
            status: v.status,
            created_at: v.createdAt.toISOString(),
            total_sales_count: totalSalesCount,
            total_revenue: totalRevenue,
            customer_views_count: totalViews,
            free_sales_limit: freeSalesLimit,
            is_custom_limit: typeof vendorOverride?.custom_free_sales_limit === 'number',
            remaining_free_sales: remainingFreeSales,
            has_active_subscription: hasActiveSubscription,
            subscription_status: hasActiveSubscription ? 'active' : isLimitReached ? 'limit_reached' : 'free_tier',
            subscription_details: activeSub ? {
                id: activeSub.id,
                starts_at: activeSub.startsAt?.toISOString() || null,
                ends_at: activeSub.endsAt?.toISOString() || null,
                payment_reference: activeSub.paymentReference,
            } : null,
        };
    });
    res.json({
        metrics: {
            total_vendors: allVendors.length,
            active_subscribers_count: activeSubscribersCount,
            free_tier_vendors_count: freeTierVendorsCount,
            limit_reached_vendors_count: limitReachedVendorsCount,
            total_customer_vendor_views: allCustomerViews.length,
            total_vendor_order_views: allVendorOrderViews,
        },
        settings: {
            free_sales_count_limit: settings.free_sales_count_limit,
            customer_free_views_limit: settings.customer_free_views_limit,
            customer_plan_price: settings.customer_plan_price,
            vendor_plan_price: settings.vendor_plan_price,
        },
        vendors: vendorStats,
    });
});
adminSubscriptionRouter.put('/settings/', requireAuth('ADMIN'), async (req, res) => {
    const schema = z.object({
        free_sales_count_limit: z.number().int().min(0),
        customer_free_views_limit: z.number().int().min(0).optional(),
        customer_plan_price: z.number().int().min(0).optional(),
        vendor_plan_price: z.number().int().min(0).optional(),
    });
    const data = schema.parse(req.body);
    const existing = await prisma.platformSetting.findUnique({ where: { id: 'default' } });
    const current = existing?.settingsJson || {};
    const currentSub = current.subscription || {};
    const mergedSub = {
        ...currentSub,
        ...data,
    };
    await prisma.platformSetting.upsert({
        where: { id: 'default' },
        update: {
            settingsJson: {
                ...current,
                subscription: mergedSub,
            },
        },
        create: {
            id: 'default',
            settingsJson: {
                ...current,
                subscription: mergedSub,
            },
        },
    });
    broadcastEvent('platform:subscription_settings_updated', {
        type: 'settings',
        settings: mergedSub,
    });
    res.json({
        message: 'Subscription settings updated successfully.',
        settings: mergedSub,
    });
});
adminSubscriptionRouter.patch('/vendors/:vendorId/', requireAuth('ADMIN'), async (req, res) => {
    const vendorId = String(req.params.vendorId || '');
    const schema = z.object({
        custom_free_sales_limit: z.number().int().min(0).nullable().optional(),
        grant_subscription: z.boolean().optional(),
        revoke_subscription: z.boolean().optional(),
        subscription_days: z.number().int().min(1).default(30),
    });
    const data = schema.parse(req.body);
    const vendor = await prisma.vendorProfile.findUnique({ where: { id: vendorId } });
    if (!vendor) {
        throw new ApiError(404, 'not_found', 'Vendor not found.');
    }
    // Update vendor override in PlatformSetting
    const existing = await prisma.platformSetting.findUnique({ where: { id: 'default' } });
    const current = existing?.settingsJson || {};
    const currentSub = current.subscription || {};
    const overrides = { ...(currentSub.vendor_overrides || {}) };
    if (data.custom_free_sales_limit !== undefined) {
        if (data.custom_free_sales_limit === null) {
            delete overrides[vendorId];
        }
        else {
            overrides[vendorId] = {
                ...(overrides[vendorId] || {}),
                custom_free_sales_limit: data.custom_free_sales_limit,
            };
        }
        await prisma.platformSetting.upsert({
            where: { id: 'default' },
            update: {
                settingsJson: {
                    ...current,
                    subscription: {
                        ...currentSub,
                        vendor_overrides: overrides,
                    },
                },
            },
            create: {
                id: 'default',
                settingsJson: {
                    ...current,
                    subscription: {
                        ...currentSub,
                        vendor_overrides: overrides,
                    },
                },
            },
        });
    }
    // Grant or revoke subscription
    if (data.grant_subscription) {
        const now = new Date();
        const endsAt = new Date(now.getTime() + (data.subscription_days || 30) * 24 * 60 * 60 * 1000);
        await prisma.subscription.create({
            data: {
                userId: vendor.userId,
                type: SubscriptionType.VENDOR_ORDERS_BOOKINGS,
                status: SubscriptionStatus.ACTIVE,
                startsAt: now,
                endsAt,
                paymentReference: `ADMIN_GRANT_${Date.now()}`,
            },
        });
    }
    else if (data.revoke_subscription) {
        await prisma.subscription.updateMany({
            where: {
                userId: vendor.userId,
                type: SubscriptionType.VENDOR_ORDERS_BOOKINGS,
                status: SubscriptionStatus.ACTIVE,
            },
            data: {
                status: SubscriptionStatus.CANCELED,
                endsAt: new Date(),
            },
        });
    }
    broadcastEvent('platform:subscription_settings_updated', {
        type: 'vendor_quota_updated',
        vendorId,
    });
    res.json({
        message: 'Vendor quota and subscription updated successfully.',
        vendor_id: vendorId,
        custom_free_sales_limit: data.custom_free_sales_limit,
    });
});
adminSubscriptionRouter.post('/reset-customer-trial/', requireAuth('ADMIN'), async (req, res) => {
    const customerId = req.body?.customer_id;
    if (customerId) {
        await prisma.customerVendorView.deleteMany({ where: { customerId } });
        await prisma.subscription.updateMany({
            where: { userId: customerId, type: SubscriptionType.CUSTOMER_DETAILS },
            data: { status: SubscriptionStatus.CANCELED, endsAt: new Date() },
        });
    }
    else {
        await prisma.customerVendorView.deleteMany({});
        await prisma.subscription.updateMany({
            where: { type: SubscriptionType.CUSTOMER_DETAILS },
            data: { status: SubscriptionStatus.CANCELED, endsAt: new Date() },
        });
    }
    broadcastEvent('platform:subscription_settings_updated', {
        type: 'customer_trial_reset',
    });
    res.json({ success: true, message: 'Customer free trial views & demo subscriptions reset successfully.' });
});
// Vendor Sales Simulation & Testing Endpoints
adminSubscriptionRouter.post('/vendors/:vendorId/simulate-sale/', requireAuth('ADMIN'), async (req, res) => {
    const vendorId = String(req.params.vendorId || '');
    const vendor = await prisma.vendorProfile.findUnique({
        where: { id: vendorId },
        include: { user: true },
    });
    if (!vendor)
        throw new ApiError(404, 'vendor_not_found', 'Vendor not found.');
    const orderNum = `VK-SIM-${Math.floor(100000 + Math.random() * 900000)}`;
    const [customer, anyProduct] = await Promise.all([
        prisma.user.findFirst({ where: { role: UserRole.CUSTOMER } }),
        prisma.product.findFirst(),
    ]);
    if (!anyProduct)
        throw new ApiError(400, 'no_product', 'No catalog product found to attach to test order.');
    const createdOrder = await prisma.order.create({
        data: {
            orderNumber: orderNum,
            customerId: customer?.id || null,
            customerName: customer?.name || 'Aarav Patel',
            customerEmail: customer?.email || 'customer.sim@vastrakosa.local',
            customerPhone: customer?.phone || '+91 98765 43210',
            totalAmount: 1299,
            orderStatus: 'PENDING_DISPATCH',
            paymentMethod: 'ONLINE_UPI',
            paymentStatus: 'PAID',
            shippingAddress: {
                name: customer?.name || 'Aarav Patel',
                street: 'Flat 402, Lotus Orchid, Palm Beach Road',
                city: 'Mumbai',
                state: 'Maharashtra',
                pincode: '400705',
            },
            items: {
                create: {
                    productId: anyProduct.id,
                    sellerId: vendor.id,
                    sellerName: vendor.storeName || vendor.legalName,
                    title: `Artisan Handcrafted Batch item (${orderNum})`,
                    quantity: 1,
                    unitPrice: 1299,
                    totalPrice: 1299,
                    image: '/botanical-care-banner.jpg',
                },
            },
        },
    });
    const totalSalesCount = await prisma.orderItem.count({ where: { sellerId: vendor.id } });
    res.json({
        success: true,
        order_id: createdOrder.id,
        total_sales_count: totalSalesCount,
        message: `Simulated sale recorded for ${vendor.storeName || vendor.legalName}! Total sales: ${totalSalesCount}`,
    });
});
adminSubscriptionRouter.post('/vendors/:vendorId/simulate-quota-reached/', requireAuth('ADMIN'), async (req, res) => {
    const vendorId = String(req.params.vendorId || '');
    const vendor = await prisma.vendorProfile.findUnique({
        where: { id: vendorId },
        include: { user: true },
    });
    if (!vendor)
        throw new ApiError(404, 'vendor_not_found', 'Vendor not found.');
    const settings = await getSubscriptionSettings();
    const vendorOverride = settings.vendor_overrides[vendor.id];
    const limit = typeof vendorOverride?.custom_free_sales_limit === 'number'
        ? vendorOverride.custom_free_sales_limit
        : settings.free_sales_count_limit;
    let currentCount = await prisma.orderItem.count({ where: { sellerId: vendor.id } });
    const needed = Math.max(0, limit - currentCount);
    const [customer, anyProduct] = await Promise.all([
        prisma.user.findFirst({ where: { role: UserRole.CUSTOMER } }),
        prisma.product.findFirst(),
    ]);
    if (!anyProduct)
        throw new ApiError(400, 'no_product', 'No catalog product found to attach to test order.');
    for (let i = 0; i < needed; i++) {
        const orderNum = `VK-SIM-${Math.floor(100000 + Math.random() * 900000)}`;
        await prisma.order.create({
            data: {
                orderNumber: orderNum,
                customerId: customer?.id || null,
                customerName: customer?.name || 'Aarav Patel',
                customerEmail: customer?.email || 'customer.sim@vastrakosa.local',
                customerPhone: customer?.phone || '+91 98765 43210',
                totalAmount: 1299,
                orderStatus: 'PENDING_DISPATCH',
                paymentMethod: 'ONLINE_UPI',
                paymentStatus: 'PAID',
                shippingAddress: {
                    name: customer?.name || 'Aarav Patel',
                    street: 'Flat 402, Lotus Orchid, Palm Beach Road',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    pincode: '400705',
                },
                items: {
                    create: {
                        productId: anyProduct.id,
                        sellerId: vendor.id,
                        sellerName: vendor.storeName || vendor.legalName,
                        title: `Simulated Sale Item #${currentCount + i + 1} (${orderNum})`,
                        quantity: 1,
                        unitPrice: 1299,
                        totalPrice: 1299,
                        image: '/botanical-care-banner.jpg',
                    },
                },
            },
        });
    }
    currentCount = await prisma.orderItem.count({ where: { sellerId: vendor.id } });
    res.json({
        success: true,
        total_sales_count: currentCount,
        free_sales_limit: limit,
        message: `Simulated quota reached for ${vendor.storeName || vendor.legalName}! Total sales: ${currentCount} of ${limit}`,
    });
});
adminSubscriptionRouter.post('/vendors/:vendorId/reset-sales/', requireAuth('ADMIN'), async (req, res) => {
    const vendorId = String(req.params.vendorId || '');
    const vendor = await prisma.vendorProfile.findUnique({ where: { id: vendorId } });
    if (!vendor)
        throw new ApiError(404, 'vendor_not_found', 'Vendor not found.');
    // Find simulated orders
    const simOrders = await prisma.order.findMany({
        where: { orderNumber: { startsWith: 'VK-SIM-' }, items: { some: { sellerId: vendor.id } } },
        select: { id: true },
    });
    const simIds = simOrders.map((o) => o.id);
    if (simIds.length > 0) {
        await prisma.orderItem.deleteMany({ where: { orderId: { in: simIds }, sellerId: vendor.id } });
        // If order has no more items, delete the order
        const remainingItems = await prisma.orderItem.findMany({ where: { orderId: { in: simIds } } });
        const remainingOrderIds = new Set(remainingItems.map((it) => it.orderId));
        const emptyOrderIds = simIds.filter((id) => !remainingOrderIds.has(id));
        if (emptyOrderIds.length > 0) {
            await prisma.order.deleteMany({ where: { id: { in: emptyOrderIds } } });
        }
    }
    // Clear views
    await prisma.vendorOrderBookingView.deleteMany({ where: { vendorId: vendor.id } });
    const currentCount = await prisma.orderItem.count({ where: { sellerId: vendor.id } });
    res.json({
        success: true,
        total_sales_count: currentCount,
        message: `Sales count for ${vendor.storeName || vendor.legalName} reset. Current sales: ${currentCount}`,
    });
});
adminSubscriptionRouter.delete('/:id/', requireAuth('ADMIN'), async (req, res) => {
    const id = String(req.params.id || '');
    await prisma.subscription.delete({ where: { id } });
    res.json({ message: 'Subscription removed successfully.' });
});
adminSubscriptionRouter.get('/', requireAuth('ADMIN'), async (_req, res) => {
    const subscriptions = await prisma.subscription.findMany({
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
        orderBy: { createdAt: 'desc' },
    });
    res.json(subscriptions);
});
adminSubscriptionRouter.patch('/:id/status/', requireAuth('ADMIN'), async (req, res) => {
    const id = String(req.params.id || '');
    const schema = z.object({
        status: z.enum(['ACTIVE', 'CANCELED', 'EXPIRED']),
        ends_at: z.string().datetime().nullable().optional(),
        payment_reference: z.string().max(200).optional(),
    });
    const data = schema.parse(req.body);
    const updated = await prisma.subscription.update({
        where: { id },
        data: {
            status: data.status,
            startsAt: data.status === 'ACTIVE' ? new Date() : undefined,
            endsAt: data.ends_at === undefined ? undefined : data.ends_at ? new Date(data.ends_at) : null,
            paymentReference: data.payment_reference,
        },
    });
    res.json({ id: updated.id, type: updated.type, status: updated.status, starts_at: updated.startsAt, ends_at: updated.endsAt });
});
export { activeSubscriptionWhere, FREE_LIMIT, CUSTOMER_PLAN, VENDOR_PLAN, subscriptionTypeForRole };
//# sourceMappingURL=subscriptions.routes.js.map