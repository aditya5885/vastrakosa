import 'dotenv/config';
import { PrismaClient, UserRole, UserStatus, ProductStatusEnum, DiscountType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const ALL_PERMISSIONS = [
  'overview:view', 'overview:export',
  'customers:view', 'customers:edit', 'customers:decide', 'customers:delete', 'customers:export',
  'sellers:view', 'sellers:edit', 'sellers:decide', 'sellers:delete', 'sellers:export',
  'products:view', 'products:create', 'products:edit', 'products:decide', 'products:delete', 'products:export',
  'categories:view', 'categories:create', 'categories:edit', 'categories:delete',
  'orders:view', 'orders:edit', 'orders:decide', 'orders:export',
  'refunds:view', 'refunds:decide', 'refunds:export',
  'payouts:view', 'payouts:decide', 'payouts:export',
  'content:view', 'content:edit',
  'settings:view', 'settings:edit',
  'audit_log:view', 'audit_log:export',
  'staff_roles:view', 'staff_roles:create', 'staff_roles:edit', 'staff_roles:delete',
];

const ROLES_TO_SEED = [
  {
    id: 'role_super_admin',
    name: 'Super Admin',
    description: 'Unrestricted root access to all marketplace administration, governance, and financial operations.',
    isSystem: true,
    permissions: ALL_PERMISSIONS,
  },
  {
    id: 'role_ops_manager',
    name: 'Operations Manager',
    description: 'Manages catalog, orders, inventory fulfillment, returns, and merchant operations.',
    isSystem: true,
    permissions: [
      'overview:view',
      'products:view', 'products:create', 'products:edit', 'products:decide',
      'categories:view', 'categories:create', 'categories:edit',
      'orders:view', 'orders:edit', 'orders:decide', 'orders:export',
      'refunds:view', 'refunds:decide',
      'sellers:view',
      'customers:view',
    ],
  },
  {
    id: 'role_compliance',
    name: 'Compliance & KYC Officer',
    description: 'Verifies merchant KYC documents, PAN/GST legal checks, and handles merchant onboarding approval.',
    isSystem: true,
    permissions: [
      'overview:view',
      'sellers:view', 'sellers:edit', 'sellers:decide', 'sellers:export',
      'audit_log:view',
    ],
  },
  {
    id: 'role_catalog_lead',
    name: 'Catalog Lead',
    description: 'Reviews seller product submissions, categorizes catalog inventory, and manages tags and taxonomy.',
    isSystem: true,
    permissions: [
      'overview:view',
      'products:view', 'products:create', 'products:edit', 'products:decide',
      'categories:view', 'categories:create', 'categories:edit',
    ],
  },
  {
    id: 'role_support_agent',
    name: 'Support Agent',
    description: 'Handles buyer inquiries, order tracking, address corrections, and refund escalations.',
    isSystem: true,
    permissions: [
      'overview:view',
      'orders:view', 'orders:edit',
      'customers:view',
      'refunds:view',
    ],
  },
];

const CATEGORIES_TO_SEED = [
  {
    id: 'handloom-sarees',
    name: 'Handloom Sarees',
    slug: 'handloom-sarees',
    iconName: 'Sparkles',
    productCount: 164,
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80',
    description: 'Authentic Kanjeevaram, Banarasi, Chanderi, Kasavu & pure handloom silk sarees',
    subcategories: ['Kanjeevaram Silk', 'Banarasi Brocade', 'Chanderi Tissue', 'Kerala Kasavu', 'Linen & Cotton Sarees'],
  },
  {
    id: 'bridal-festive',
    name: 'Bridal & Festive',
    slug: 'bridal-festive',
    iconName: 'Crown',
    productCount: 118,
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=400&q=80',
    description: 'Heirloom bridal lehengas, embroidered anarkalis & celebratory ensembles',
    subcategories: ['Bridal Lehengas', 'Anarkali Suits', 'Festive Gowns', 'Reception Ensembles', 'Zardozi Dupattas'],
  },
  {
    id: 'ethnic-wear',
    name: 'Ethnic Wear',
    slug: 'ethnic-wear',
    iconName: 'Shirt',
    productCount: 210,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=400&q=80',
    description: 'Breathable Chikankari kurtas, block-print sets, salwar suits & everyday ethnic silhouettes',
    subcategories: ['Kurta Sets', 'Salwar Suits', 'Chikankari Kurtas', 'Co-ord Sets', 'Ethnic Skirts'],
  },
  {
    id: 'mens-traditional',
    name: "Men's Traditional",
    slug: 'mens-traditional',
    iconName: 'User',
    productCount: 96,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=400&q=80',
    description: 'Tailored raw silk kurtas, Nehru jackets, bandhgala suits & ceremonial sherwanis',
    subcategories: ['Silk Kurtas', 'Nehru Jackets', 'Sherwanis', 'Bandhgala Suits', 'Dhoti & Mundu Sets'],
  },
  {
    id: 'fabrics-textiles',
    name: 'Fabrics & Textiles',
    slug: 'fabrics-textiles',
    iconName: 'Layers',
    productCount: 138,
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=400&q=80',
    description: 'Unstitched Mulberry silk, handblock Ajrakh cotton, pure khadi & organza yardage',
    subcategories: ['Mulberry Silk', 'Handblock Cotton', 'Pure Khadi', 'Organza & Tissue', 'Ikat & Kalamkari'],
  },
  {
    id: 'jewelry-accessories',
    name: 'Jewelry & Accessories',
    slug: 'jewelry-accessories',
    iconName: 'Gem',
    productCount: 124,
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80',
    description: 'Handcrafted temple jewelry, Kundan sets, embroidered potli bags & silk stoles',
    subcategories: ['Temple Jewelry', 'Kundan & Polki', 'Potli Bags', 'Silk Stoles & Dupattas', 'Bangles & Jhumkas'],
  },
  {
    id: 'styling-tailoring',
    name: 'Styling & Tailoring',
    slug: 'styling-tailoring',
    iconName: 'Scissors',
    productCount: 42,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80',
    description: 'Bespoke blouse tailoring, bridal saree draping, alterations & textile preservation',
    subcategories: ['Custom Blouse Tailoring', 'Saree Draping', 'Bridal Styling', 'Garment Alterations', 'Textile Care'],
  },
  {
    id: 'designer-curations',
    name: 'Designer Curations',
    slug: 'designer-curations',
    iconName: 'Star',
    productCount: 68,
    image: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=400&q=80',
    description: 'Limited-edition studio capsules, heritage revival weaves & Indo-Western drapes',
    subcategories: ['Heritage Revivals', 'Indo-Western', 'Studio Capsules', 'Hand-Painted Silks', 'Archival Editions'],
  },
];

const INITIAL_COUPONS = [
  {
    code: 'VASTRA10',
    description: 'Get 10% off your order up to ₹500',
    discountType: DiscountType.PERCENTAGE,
    discountValue: 10,
    minOrderAmount: 999,
    maxDiscountAmount: 500,
    usageLimit: 1000,
    perUserLimit: 2,
    isActive: true,
  },
  {
    code: 'HANDLOOM15',
    description: 'Special 15% off on handloom sarees and textiles up to ₹750',
    discountType: DiscountType.PERCENTAGE,
    discountValue: 15,
    minOrderAmount: 1999,
    maxDiscountAmount: 750,
    usageLimit: 500,
    perUserLimit: 1,
    isActive: true,
  },
  {
    code: 'FESTIVE50',
    description: 'Flat ₹50 instant rebate on orders above ₹699',
    discountType: DiscountType.FIXED,
    discountValue: 50,
    minOrderAmount: 699,
    maxDiscountAmount: 50,
    usageLimit: 2000,
    perUserLimit: 1,
    isActive: true,
  },
];

const INITIAL_SERVICES = [
  {
    title: 'Custom Bridal Blouse Tailoring',
    slug: 'custom-bridal-blouse-tailoring',
    description: 'Bespoke blouse measurement, pattern drafting, and hand-finished embroidery tailored to pair with your silk saree.',
    category: 'Tailoring',
    pricePaise: 199900,
    durationMin: 60,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    features: ['Master tailor fitting', 'Custom neckline & sleeve styling', 'Pure cotton inner lining'],
  },
  {
    title: 'Bridal Saree Draping & Styling Session',
    slug: 'bridal-saree-draping-styling',
    description: 'Professional pre-pleating, regional saree draping (Kanjeevaram, Bengali, Gujarati, Nauvari), and jewelry pairing.',
    category: 'Styling',
    pricePaise: 149900,
    durationMin: 45,
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    features: ['Steam-pressed box folding', 'Custom regional drape styles', 'On-location or studio appointment'],
  },
  {
    title: 'Heritage Silk Restoration & Textile Care',
    slug: 'heritage-silk-restoration-care',
    description: 'Gentle zari polishing, edge re-edging, and archival muslin storage preparation for heirloom sarees and garments.',
    category: 'Textile Care',
    pricePaise: 129900,
    durationMin: 90,
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
    isActive: true,
    features: ['Non-abrasive zari revival', 'Silk-safe stain assessment', 'Breathable muslin storage wrap'],
  },
];

const DEFAULT_SETTINGS = {
  marketplace: {
    platform_fee_percent: 8.5,
    tcs_tax_percent: 1.0,
    payout_frequency: 'weekly',
    minimum_payout_amount: 500,
  },
  shipping: {
    free_shipping_threshold: 999,
    standard_delivery_fee: 49,
    eco_packaging_fee: 15,
    estimated_delivery_days: 4,
  },
  compliance: {
    gstin: '32AAAAA0000A1Z5',
    legal_entity_name: 'Vastrakosa Marketplace Private Limited',
    registered_office_address: 'Kochi, Kerala 682001',
    support_email: process.env.SUPPORT_EMAIL || '',
    support_phone: '+91 98765 43210',
  },
  system_flags: {
    maintenance_mode: false,
    seller_registration_open: true,
    eco_delivery_enabled: true,
  },
};

async function main() {
  console.info('🌱 Starting Vastrakosa database seed...');

  // 1. Seed Roles
  console.info('👉 Seeding RBAC Roles...');
  for (const r of ROLES_TO_SEED) {
    await prisma.role.upsert({
      where: { id: r.id },
      update: {
        name: r.name,
        description: r.description,
        isSystem: r.isSystem,
        permissions: r.permissions,
      },
      create: {
        id: r.id,
        name: r.name,
        description: r.description,
        isSystem: r.isSystem,
        permissions: r.permissions,
      },
    });
  }

  // 2. Super Admin User (local dev bootstrap — configurable via SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@vastrakosa.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Vastrakosa@123';
  console.info(`👉 Seeding Super Admin Account (${adminEmail})...`);
  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      name: 'Super Administrator',
      phone: '+91 98000 00001',
      emailVerifiedAt: new Date(),
      passwordHash: adminPasswordHash,
    },
    create: {
      email: adminEmail,
      name: 'Super Administrator',
      phone: '+91 98000 00001',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.staffProfile.upsert({
    where: { userId: adminUser.id },
    update: { roleId: 'role_super_admin' },
    create: {
      userId: adminUser.id,
      roleId: 'role_super_admin',
    },
  });

  // 3. Seed Categories
  console.info('👉 Seeding Vastrakosa Categories...');
  for (const c of CATEGORIES_TO_SEED) {
    await prisma.category.upsert({
      where: { id: c.id },
      update: {
        name: c.name,
        slug: c.slug,
        iconName: c.iconName,
        productCount: c.productCount,
        image: c.image,
        description: c.description,
        subcategories: c.subcategories,
        isActive: true,
      },
      create: {
        id: c.id,
        name: c.name,
        slug: c.slug,
        iconName: c.iconName,
        productCount: c.productCount,
        image: c.image,
        description: c.description,
        subcategories: c.subcategories,
        isActive: true,
      },
    });
  }

  // 4. Seed Platform Settings
  console.info('👉 Seeding Platform Settings...');
  await prisma.platformSetting.upsert({
    where: { id: 'default' },
    update: { settingsJson: DEFAULT_SETTINGS },
    create: { id: 'default', settingsJson: DEFAULT_SETTINGS },
  });

  // 5. Seed Coupons
  console.info('👉 Seeding Active Promotional Coupons...');
  for (const cp of INITIAL_COUPONS) {
    await prisma.coupon.upsert({
      where: { code: cp.code },
      update: {
        description: cp.description,
        discountType: cp.discountType,
        discountValue: cp.discountValue,
        minOrderAmount: cp.minOrderAmount,
        maxDiscountAmount: cp.maxDiscountAmount,
        usageLimit: cp.usageLimit,
        perUserLimit: cp.perUserLimit,
        isActive: cp.isActive,
      },
      create: cp,
    });
  }

  // 6. Seed Services
  console.info('👉 Seeding Vastrakosa Styling & Tailoring Services...');
  for (const srv of INITIAL_SERVICES) {
    await prisma.service.upsert({
      where: { slug: srv.slug },
      update: {
        title: srv.title,
        description: srv.description,
        category: srv.category,
        pricePaise: srv.pricePaise,
        durationMin: srv.durationMin,
        image: srv.image,
        isActive: srv.isActive,
        features: srv.features,
      },
      create: srv,
    });
  }

  // 7. Seed Products from Vastrakosa catalog
  console.info('👉 Importing Vastrakosa Products from catalog...');
  const productsModule = await import('../../src/data/products.ts');
  const catalogProducts = productsModule.products || [];

  for (const p of catalogProducts) {
    const categoryMatch =
      CATEGORIES_TO_SEED.find((c) => c.name.toLowerCase() === (p.category || '').toLowerCase()) ||
      CATEGORIES_TO_SEED[0];

    const sku = `VK-${p.id.replace('prod-', '').toUpperCase()}`;
    const pricePaise = Math.round((p.price || 999) * 100);
    const mrpPaise = Math.round((p.originalPrice || p.price || 1299) * 100);
    const isRent =
      p.name.toLowerCase().includes('(rent)') ||
      (p.condition || '').toLowerCase().includes('rent');
    const listingType = isRent ? 'RENT' : 'BUY';
    const rentalPrice3DayPaise = isRent ? pricePaise : null;
    const rentalPrice5DayPaise = isRent ? Math.round((pricePaise * 1.35) / 5000) * 5000 : null;
    const rentalPrice7DayPaise = isRent ? Math.round((pricePaise * 1.65) / 5000) * 5000 : null;
    const securityDepositPaise = isRent ? Math.round((pricePaise * 0.5) / 5000) * 5000 : 0;

    const productRecord = await prisma.product.upsert({
      where: { sku },
      update: {
        title: p.name,
        slug: p.id,
        pricePaise,
        mrpPaise,
        listingType,
        rentalPrice3DayPaise,
        rentalPrice5DayPaise,
        rentalPrice7DayPaise,
        securityDepositPaise,
        totalStock: p.stock || 10,
        status: ProductStatusEnum.APPROVED,
        categoryId: categoryMatch.id,
        mainImageUrl: p.image,
        images: p.additionalImages || [p.image],
        description: p.description || p.conditionDetails || 'Curated Vastrakosa textile & apparel craft',
        tags: [p.category, p.condition || 'New'].filter(Boolean),
        attributes: {
          material: p.material || 'Handloom / Heritage Textile',
          condition: p.condition || 'New',
          isFeatured: p.isFeatured ? 'true' : 'false',
        },
      },
      create: {
        title: p.name,
        slug: p.id,
        sku,
        pricePaise,
        mrpPaise,
        listingType,
        rentalPrice3DayPaise,
        rentalPrice5DayPaise,
        rentalPrice7DayPaise,
        securityDepositPaise,
        totalStock: p.stock || 10,
        status: ProductStatusEnum.APPROVED,
        categoryId: categoryMatch.id,
        mainImageUrl: p.image,
        images: p.additionalImages || [p.image],
        description: p.description || p.conditionDetails || 'Curated Vastrakosa textile & apparel craft',
        tags: [p.category, p.condition || 'New'].filter(Boolean),
        attributes: {
          material: p.material || 'Handloom / Heritage Textile',
          condition: p.condition || 'New',
          isFeatured: p.isFeatured ? 'true' : 'false',
        },
      },
    });

    const variantSku = `${sku}-STD`;
    await prisma.productVariant.upsert({
      where: { sku: variantSku },
      update: {
        stock: productRecord.totalStock,
        pricePaise: productRecord.pricePaise,
        mrpPaise: productRecord.mrpPaise,
      },
      create: {
        productId: productRecord.id,
        sku: variantSku,
        colorName: 'Standard',
        colorHex: '#541B27',
        size: 'Standard',
        stock: productRecord.totalStock,
        pricePaise: productRecord.pricePaise,
        mrpPaise: productRecord.mrpPaise,
      },
    });
  }

  // 8. Initial Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: adminUser.id,
      actorName: 'System Bootstrap',
      actorEmail: adminEmail,
      actorRole: 'admin',
      action: 'SYSTEM_BOOTSTRAP',
      module: 'overview',
      targetId: 'system',
      targetName: 'Vastrakosa DB Initialization',
      ipAddress: '127.0.0.1',
      reason: 'Bootstrapped Vastrakosa catalog, services, RBAC roles, platform settings, and Super Admin user.',
    },
  });

  console.info('✅ Vastrakosa database seed completed successfully!');
}

main()
  .catch((err) => {
    console.error('❌ Database seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
