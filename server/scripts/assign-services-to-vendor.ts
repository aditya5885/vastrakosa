/**
 * Keep only 5 services visible and assign them to one vendor.
 *
 * Usage (from /server):
 *   npx tsx scripts/assign-services-to-vendor.ts                       # uses DATABASE_URL from .env
 *   DATABASE_URL="postgresql://..." npx tsx scripts/assign-services-to-vendor.ts
 *   VENDOR_EMAIL=someone@example.com npx tsx scripts/assign-services-to-vendor.ts
 *
 * - Services NOT in VISIBLE_SERVICE_IDS are set isActive=false (hidden, not deleted).
 * - Services in the list are set isActive=true and linked to the vendor whose
 *   account / vendor-profile email matches VENDOR_EMAIL (if that vendor exists).
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const VISIBLE_SERVICE_IDS = ['srv-massage', 'srv-beauty', 'srv-cleaning', 'srv-tutoring', 'srv-yoga'];
const VENDOR_EMAIL = (process.env.VENDOR_EMAIL || 'adityanextline@gmail.com').toLowerCase().trim();

const prisma = new PrismaClient();

async function main() {
  const hidden = await prisma.service.updateMany({
    where: { id: { notIn: VISIBLE_SERVICE_IDS } },
    data: { isActive: false },
  });
  console.log(`Hidden ${hidden.count} other service(s).`);

  const vendor = await prisma.vendorProfile.findFirst({
    where: {
      OR: [
        { email: { equals: VENDOR_EMAIL, mode: 'insensitive' } },
        { user: { email: { equals: VENDOR_EMAIL, mode: 'insensitive' } } },
      ],
    },
    select: { id: true, storeName: true, legalName: true },
  });

  const shown = await prisma.service.updateMany({
    where: { id: { in: VISIBLE_SERVICE_IDS } },
    data: { isActive: true, ...(vendor ? { vendorId: vendor.id } : {}) },
  });
  console.log(`Visible services: ${shown.count} of ${VISIBLE_SERVICE_IDS.length} found.`);

  if (vendor) {
    console.log(`Assigned them to vendor "${vendor.storeName || vendor.legalName}" (${vendor.id}).`);
  } else {
    console.log(`No vendor found with email ${VENDOR_EMAIL} in this database — services were NOT assigned.`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

