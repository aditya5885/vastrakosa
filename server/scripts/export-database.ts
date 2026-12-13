import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prisma } from '../src/lib/prisma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function exportDatabase() {
  console.log('📦 Exporting database state...');

  const data: Record<string, any> = {
    exportedAt: new Date().toISOString(),
    users: await prisma.user.findMany(),
    roles: await prisma.role.findMany(),
    staffProfiles: await prisma.staffProfile.findMany(),
    vendorProfiles: await prisma.vendorProfile.findMany(),
    sellerKycDocuments: await prisma.sellerKycDocument.findMany(),
    categories: await prisma.category.findMany(),
    products: await prisma.product.findMany(),
    productVariants: await prisma.productVariant.findMany(),
    orders: await prisma.order.findMany(),
    orderItems: await prisma.orderItem.findMany(),
    orderStatusHistories: await prisma.orderStatusHistory.findMany(),
    coupons: await prisma.coupon.findMany(),
    platformSettings: await prisma.platformSetting.findMany(),
    services: await prisma.service.findMany(),
    serviceBookings: await prisma.serviceBooking.findMany(),
    subscriptions: await prisma.subscription.findMany(),
    customerVendorViews: await prisma.customerVendorView.findMany(),
    vendorOrderBookingViews: await prisma.vendorOrderBookingView.findMany(),
    supportTickets: await prisma.supportTicket.findMany(),
    supportMessages: await prisma.supportMessage.findMany(),
    vendorLedgerEntries: await prisma.vendorLedgerEntry.findMany(),
  };

  const outputPath = path.resolve(__dirname, '../prisma/database_snapshot.json');
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`✅ Database successfully exported to ${outputPath}`);
  console.log(`   - Users: ${data.users.length}`);
  console.log(`   - Vendors: ${data.vendorProfiles.length}`);
  console.log(`   - Products: ${data.products.length}`);
  console.log(`   - Orders: ${data.orders.length}`);
  console.log(`   - Services: ${data.services.length}`);
  console.log(`   - Settings: ${data.platformSettings.length}`);
}

exportDatabase()
  .catch((err) => {
    console.error('❌ Failed to export database:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
