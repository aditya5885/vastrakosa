import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../lib/errors.js';
export const publicCatalogRouter = Router();
function formatStorefrontProduct(p) {
    const price = Math.round(p.pricePaise / 100);
    const originalPrice = Math.round(p.mrpPaise / 100);
    const discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
    const attrs = p.attributes || {};
    const approvedReviews = Array.isArray(p.reviews) ? p.reviews : [];
    const reviewsCount = approvedReviews.length;
    const rating = reviewsCount > 0
        ? Number((approvedReviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount).toFixed(1))
        : 0;
    const rawImages = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.mainImageUrl ? [p.mainImageUrl] : []);
    const listingType = (p.listingType || 'BUY');
    const rentalPrice3Day = p.rentalPrice3DayPaise ? Math.round(p.rentalPrice3DayPaise / 100) : (listingType !== 'BUY' ? price : undefined);
    const rentalPrice5Day = p.rentalPrice5DayPaise ? Math.round(p.rentalPrice5DayPaise / 100) : (rentalPrice3Day ? Math.round((rentalPrice3Day * 1.35) / 50) * 50 : undefined);
    const rentalPrice7Day = p.rentalPrice7DayPaise ? Math.round(p.rentalPrice7DayPaise / 100) : (rentalPrice3Day ? Math.round((rentalPrice3Day * 1.65) / 50) * 50 : undefined);
    const securityDeposit = p.securityDepositPaise ? Math.round(p.securityDepositPaise / 100) : (listingType !== 'BUY' ? Math.round((price * 0.5) / 50) * 50 : 0);
    return {
        id: p.slug || p.id,
        name: p.title,
        category: p.category?.name || 'Uncategorized',
        listingType,
        rentalPrice3Day,
        rentalPrice5Day,
        rentalPrice7Day,
        securityDeposit,
        condition: attrs.condition || (listingType === 'RENT' ? 'Rental · 3–7 Days' : 'New'),
        conditionDetails: p.description,
        price,
        originalPrice,
        discount,
        rating,
        reviewsCount,
        image: p.mainImageUrl,
        additionalImages: rawImages,
        description: p.description,
        material: attrs.material || 'Pure Kanchipuram Silk & Tested Zari',
        features: listingType === 'RENT'
            ? ['3, 5 & 7-Day Flexible Stage Hire', 'Sanitised & Steam-Pressed', 'Refundable Security Bond', 'Express Australia-Wide Parcel']
            : ['100% Authentic Stage Quality', 'Verified Seller Curation', 'Tracked Australia-Wide Delivery'],
        isFeatured: attrs.isFeatured === 'true',
        isPreOwned: false,
        stock: p.totalStock,
        isAssured: true,
    };
}
/* -------------------------------- PRODUCTS -------------------------------- */
publicCatalogRouter.get('/products/', async (req, res) => {
    const { category, search, ordering, is_featured } = req.query;
    const where = {
        status: 'APPROVED',
    };
    if (category && category !== 'All') {
        where.category = {
            OR: [
                { name: { equals: category, mode: 'insensitive' } },
                { slug: { equals: category, mode: 'insensitive' } },
            ],
        };
    }
    if (search && typeof search === 'string' && search.trim()) {
        const q = search.trim();
        where.OR = [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
        ];
    }
    const orderBy = {};
    if (ordering === 'price')
        orderBy.pricePaise = 'asc';
    else if (ordering === '-price')
        orderBy.pricePaise = 'desc';
    else
        orderBy.createdAt = 'desc';
    const products = await prisma.product.findMany({
        where,
        orderBy,
        include: {
            category: true,
            variants: true,
            reviews: { where: { status: 'APPROVED' }, select: { rating: true } },
        },
    });
    res.json(products.map(formatStorefrontProduct));
});
publicCatalogRouter.get('/products/featured/', async (_req, res) => {
    const products = await prisma.product.findMany({
        where: { status: 'APPROVED' },
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
            category: true,
            reviews: { where: { status: 'APPROVED' }, select: { rating: true } },
        },
    });
    res.json(products.map(formatStorefrontProduct));
});
publicCatalogRouter.get('/products/trending/', async (_req, res) => {
    const products = await prisma.product.findMany({
        where: { status: 'APPROVED' },
        take: 8,
        orderBy: { totalStock: 'desc' },
        include: {
            category: true,
            reviews: { where: { status: 'APPROVED' }, select: { rating: true } },
        },
    });
    res.json(products.map(formatStorefrontProduct));
});
publicCatalogRouter.get('/products/:id/', async (req, res) => {
    const { id } = req.params;
    const product = await prisma.product.findFirst({
        where: {
            OR: [{ id }, { slug: id }],
            status: 'APPROVED',
        },
        include: {
            category: true,
            variants: true,
            reviews: { where: { status: 'APPROVED' }, select: { rating: true } },
        },
    });
    if (!product) {
        throw new ApiError(404, 'not_found', 'Product not found.');
    }
    res.json(formatStorefrontProduct(product));
});
/* ------------------------------- CATEGORIES ------------------------------- */
publicCatalogRouter.get('/categories/', async (_req, res) => {
    const categories = await prisma.category.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
            _count: { select: { products: true } },
        },
    });
    const formatted = categories.map((c) => ({
        id: c.slug,
        name: c.name,
        i18nKey: `categories.${c.slug.replace(/-([a-z])/g, (_, g) => g.toUpperCase())}`,
        iconName: c.iconName || 'PackageOpen',
        productCount: c._count.products || c.productCount,
        image: c.image || '/botanical-care-banner.jpg',
        description: c.description || '',
        subcategories: c.subcategories || [],
    }));
    res.json(formatted);
});
publicCatalogRouter.get('/categories/:id/', async (req, res) => {
    const { id } = req.params;
    const category = await prisma.category.findFirst({
        where: {
            OR: [{ id }, { slug: id }],
            isActive: true,
        },
    });
    if (!category) {
        throw new ApiError(404, 'not_found', 'Category not found.');
    }
    res.json({
        id: category.slug,
        name: category.name,
        iconName: category.iconName || 'PackageOpen',
        productCount: category.productCount,
        image: category.image || '/botanical-care-banner.jpg',
        description: category.description || '',
        subcategories: category.subcategories || [],
    });
});
//# sourceMappingURL=public.routes.js.map