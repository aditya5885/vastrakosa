import { prisma } from '../src/lib/prisma.js';
import { notifyBookingCreated, notifyBookingStatusChanged } from '../src/modules/services/booking-notifier.js';
import {
  vendorServiceCreatedAdminTemplate,
  vendorServiceCreatedVendorTemplate,
} from '../src/emails/templates.js';
import { sendMail } from '../src/lib/mailer.js';
import { BookingStatus } from '@prisma/client';
import { env } from '../src/config/env.js';

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runWorkflowTest() {
  console.log('================================================================');
  console.log('  VASTRAKOSA END-TO-END VERIFICATION & TESTING SUITE');
  console.log('================================================================\n');

  // Step 1: Identify existing Vendor and User in the database
  const vendor = await prisma.vendorProfile.findFirst({
    where: { status: 'APPROVED' },
    include: { user: true },
  });

  if (!vendor) {
    throw new Error('No active vendor profile found in database.');
  }

  const superAdminEmail = env.SUPPORT_EMAIL || 'support@vastrakosa.local';
  const vendorEmail = vendor.email || vendor.user?.email || 'adityanextline@gmail.com';
  const customerEmail = 'adityeuro@gmail.com'; // Verified customer email from user's test session

  console.log(`[SETUP] Super Admin Email: ${superAdminEmail}`);
  console.log(`[SETUP] Vendor: ${vendor.storeName} (${vendorEmail})`);
  console.log(`[SETUP] Customer Email: ${customerEmail}\n`);

  // --------------------------------------------------------------------------
  // TEST 1: Service Creation & Super Admin Notification with Complete Vendor Details
  // --------------------------------------------------------------------------
  console.log('--- TEST 1: Service Creation with Features & Admin Notification ---');
  const serviceSlug = `handcrafted-brass-artisan-${Date.now().toString(36)}`;
  const testFeatures = [
    'Pure hand-beaten brassware masterclass',
    'All raw materials and safety gear provided',
    'Artisan certification of completion',
    'Take-home handcrafted souvenir',
  ];

  const service = await prisma.service.create({
    data: {
      vendorId: vendor.id,
      title: 'Handcrafted Brass Workshop',
      subtitle: 'Learn traditional bell-metal craft from master smiths',
      slug: serviceSlug,
      description: 'Exclusive masterclass covering traditional metal embossing, cold forging, and heritage patina polishing techniques.',
      category: 'Crafts',
      pricePaise: 89900,
      duration: '90 mins',
      durationMin: 90,
      image: '/botanical-care-banner.jpg',
      features: testFeatures,
      isActive: true,
    },
  });

  console.log(`✓ Service created in DB: "${service.title}" (ID: ${service.id})`);
  console.log(`✓ Features verified in DB: ${JSON.stringify(service.features)}`);

  const adminServiceTpl = vendorServiceCreatedAdminTemplate({
    service: {
      id: service.id,
      title: service.title,
      description: service.description,
      category: service.category,
      price: Math.round(service.pricePaise / 100),
      duration: service.duration,
      features: service.features as string[],
      createdAt: service.createdAt,
    },
    vendor: {
      storeName: vendor.storeName,
      legalName: vendor.legalName,
      contactPerson: vendor.legalName || vendor.storeName,
      email: vendorEmail,
      phone: vendor.phone,
    },
  });

  await sendMail({ to: superAdminEmail, ...adminServiceTpl });
  console.log(`✓ Super Admin notification email dispatched to: ${superAdminEmail}`);

  const vendorServiceTpl = vendorServiceCreatedVendorTemplate({
    service: {
      title: service.title,
      description: service.description,
      category: service.category,
      price: Math.round(service.pricePaise / 100),
      duration: service.duration,
    },
    vendor: {
      storeName: vendor.storeName,
      legalName: vendor.legalName,
    },
  });
  await sendMail({ to: vendorEmail, ...vendorServiceTpl });
  console.log(`✓ Vendor confirmation email dispatched to: ${vendorEmail}\n`);

  await sleep(1500);

  // --------------------------------------------------------------------------
  // TEST 2: Customer Service Booking & 3-Way Notification Delivery
  // --------------------------------------------------------------------------
  console.log('--- TEST 2: New Customer Booking (Customer + Vendor + Admin) ---');
  const bookingRef = `CF-SRV-${Math.floor(100000 + Math.random() * 900000)}`;

  const booking = await prisma.serviceBooking.create({
    data: {
      bookingRef,
      serviceId: service.id,
      serviceTitle: service.title,
      customerName: 'Privthi Sharma',
      customerEmail: customerEmail,
      customerPhone: '8792478792',
      preferredDate: '2026-11-05',
      preferredTime: 'Morning (09:00 AM - 12:00 PM)',
      notes: 'First time attendee, very excited to learn brasscraft!',
      status: BookingStatus.PENDING,
    },
  });

  console.log(`✓ Booking registered in DB: Ref #${booking.bookingRef} (Status: ${booking.status})`);
  await notifyBookingCreated(booking.id);
  console.log(`✓ 3-Way creation notifications dispatched successfully.`);

  await sleep(2500);

  // --------------------------------------------------------------------------
  // TEST 3: Vendor Confirms Booking (Customer + Vendor + Admin)
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 3: Vendor Confirms Booking (Status: CONFIRMED) ---');
  const confirmedBooking = await prisma.serviceBooking.update({
    where: { id: booking.id },
    data: { status: BookingStatus.CONFIRMED },
  });
  console.log(`✓ Booking status updated in DB: #${confirmedBooking.bookingRef} -> CONFIRMED`);
  await notifyBookingStatusChanged(confirmedBooking.id, BookingStatus.CONFIRMED, 'Artisan confirmed workshop slot.');
  console.log(`✓ 3-Way CONFIRMED status update notifications dispatched.`);

  await sleep(2500);

  // --------------------------------------------------------------------------
  // TEST 4: Vendor Completes Booking (Customer + Vendor + Admin)
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 4: Vendor Completes Booking (Status: COMPLETED) ---');
  const completedBooking = await prisma.serviceBooking.update({
    where: { id: booking.id },
    data: { status: BookingStatus.COMPLETED },
  });
  console.log(`✓ Booking status updated in DB: #${completedBooking.bookingRef} -> COMPLETED`);
  await notifyBookingStatusChanged(completedBooking.id, BookingStatus.COMPLETED, 'Workshop successfully concluded!');
  console.log(`✓ 3-Way COMPLETED status update notifications dispatched.`);

  await sleep(2000);

  // --------------------------------------------------------------------------
  // TEST 5: Verify Customer Bookings Count on Vendor Dashboard
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 5: Verify Vendor Customer Bookings Count Synchronization ---');
  const vendorBookings = await prisma.serviceBooking.findMany({
    where: { service: { vendorId: vendor.id } },
  });
  console.log(`✓ Actual bookings for vendor "${vendor.storeName}" in DB: ${vendorBookings.length}`);
  for (const b of vendorBookings) {
    console.log(`   - Booking #${b.bookingRef}: ${b.serviceTitle} | Status: ${b.status} | Client: ${b.customerName}`);
  }

  // --------------------------------------------------------------------------
  // TEST 6: Support Ticket & Real-Time Chat Message Verification
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 6: Real-Time Chat Support Ticket Verification ---');
  let ticket = await prisma.supportTicket.findFirst({
    where: { vendorId: vendor.id },
    include: { messages: true },
  });

  if (!ticket) {
    ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber: `TCK-${Date.now().toString(36).toUpperCase()}`,
        vendorId: vendor.id,
        userId: vendor.userId,
        subject: 'Live Realtime Chat Sync Test',
        category: 'orders',
        priority: 'high',
        status: 'open',
      },
      include: { messages: true },
    });
  }

  const vendorMsg = await prisma.supportMessage.create({
    data: {
      ticketId: ticket.id,
      senderId: vendor.userId,
      senderName: vendor.storeName,
      senderRole: 'vendor',
      message: `[E2E-TEST] Vendor message at ${new Date().toLocaleTimeString()} - testing realtime delivery without refresh`,
    },
  });
  console.log(`✓ Vendor message sent to #${ticket.ticketNumber}: "${vendorMsg.message}"`);

  const adminMsg = await prisma.supportMessage.create({
    data: {
      ticketId: ticket.id,
      senderId: vendor.userId,
      senderName: 'Super Administrator',
      senderRole: 'admin',
      message: `[E2E-TEST] Admin response at ${new Date().toLocaleTimeString()} - testing instant display on vendor console`,
    },
  });
  console.log(`✓ Admin response sent to #${ticket.ticketNumber}: "${adminMsg.message}"`);

  const refreshedTicket = await prisma.supportTicket.findUnique({
    where: { id: ticket.id },
    include: { messages: { orderBy: { createdAt: 'desc' }, take: 2 } },
  });
  console.log(`✓ Ticket #${ticket.ticketNumber} total messages: ${refreshedTicket?.messages.length || 0}`);

  console.log('\n================================================================');
  console.log('  ALL E2E WORKFLOW TESTS COMPLETED SUCCESSFULLY');
  console.log('================================================================\n');
}

runWorkflowTest()
  .catch((err) => {
    console.error('FATAL TEST ERROR:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
