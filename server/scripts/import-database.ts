import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prisma } from '../src/lib/prisma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function importDatabase() {
  const snapshotPath = path.resolve(__dirname, '../prisma/database_snapshot.json');
  if (!fs.existsSync(snapshotPath)) {
    throw new Error(`Snapshot file not found at: ${snapshotPath}`);
  }

  console.log(`📥 Restoring database from snapshot: ${snapshotPath}...`);
  const raw = fs.readFileSync(snapshotPath, 'utf-8');
  const data = JSON.parse(raw);

  // 1. Platform Settings
  for (const s of data.platformSettings || []) {
    await prisma.platformSetting.upsert({
      where: { id: s.id },
      create: s,
      update: s,
    });
  }

  // 2. Roles
  for (const r of data.roles || []) {
    try {
      await prisma.role.upsert({
        where: { id: r.id },
        create: r,
        update: r,
      });
    } catch {
      // ignore if role name already exists
    }
  }

  // 3. Users
  for (const u of data.users || []) {
    try {
      const existingByEmail = await prisma.user.findUnique({ where: { email: u.email } });
      if (existingByEmail) {
        continue;
      }
      await prisma.user.upsert({
        where: { id: u.id },
        create: u,
        update: u,
      });
    } catch {
      // ignore duplicate email/phone
    }
  }

  // 4. Staff Profiles
  for (const sp of data.staffProfiles || []) {
    try {
      await prisma.staffProfile.upsert({
        where: { id: sp.id },
        create: sp,
        update: sp,
      });
    } catch {
      // ignore
    }
  }

  // 5. Vendor Profiles
  for (const vp of data.vendorProfiles || []) {
    try {
      await prisma.vendorProfile.upsert({
        where: { id: vp.id },
        create: vp,
        update: vp,
      });
    } catch {
      // ignore
    }
  }

  // 6. Categories
  for (const c of data.categories || []) {
    try {
      await prisma.category.upsert({
        where: { id: c.id },
        create: c,
        update: c,
      });
    } catch {
      // ignore
    }
  }

  // 7. Products
  for (const p of data.products || []) {
    try {
      await prisma.product.upsert({
        where: { id: p.id },
        create: p,
        update: p,
      });
    } catch {
      // ignore
    }
  }

  // 8. Product Variants
  for (const pv of data.productVariants || []) {
    try {
      await prisma.productVariant.upsert({
        where: { id: pv.id },
        create: pv,
        update: pv,
      });
    } catch {
      // ignore
    }
  }

  // 9. Orders
  for (const o of data.orders || []) {
    try {
      await prisma.order.upsert({
        where: { id: o.id },
        create: o,
        update: o,
      });
    } catch {
      // ignore
    }
  }

  // 10. Order Items
  for (const oi of data.orderItems || []) {
    try {
      await prisma.orderItem.upsert({
        where: { id: oi.id },
        create: oi,
        update: oi,
      });
    } catch {
      // ignore
    }
  }

  // 11. Services
  for (const srv of data.services || []) {
    try {
      await prisma.service.upsert({
        where: { id: srv.id },
        create: srv,
        update: srv,
      });
    } catch {
      // ignore
    }
  }

  console.log('✅ Database restore complete!');
}

importDatabase()
  .catch((err) => {
    console.error('❌ Database restore failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

