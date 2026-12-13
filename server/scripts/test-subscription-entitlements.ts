import 'dotenv/config';
import { createHash, randomUUID } from 'node:crypto';
import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();
const runId = randomUUID();
const fixturePrefix = `subscription-test-${runId}`;
const apiBase = process.env.API || 'http://localhost:4000/api/v1';
const fixtureUserIds: string[] = [];
const fixtureVendorIds: string[] = [];
const fixtureServiceIds: string[] = [];

if (!/localhost:5433/.test(process.env.DATABASE_URL || '')) {
  throw new Error('This smoke test only runs against the embedded local database on port 5433.');
}

async function createSession(userId: string) {
  const token = randomUUID();
  await prisma.session.create({
    data: {
      userId,
      tokenHash: createHash('sha256').update(token).digest('hex'),
      expiresAt: new Date(Date.now() + 60 * 60_000),
    },
  });
  return token;
}

async function createUser(role: UserRole, index: number) {
  const user = await prisma.user.create({
    data: {
      role,
      name: `${fixturePrefix}-${index}`,
      email: `${fixturePrefix}-${index}@example.test`,
      passwordHash: 'smoke-test-only',
    },
  });
  fixtureUserIds.push(user.id);
  return user;
}

async function api(path: string, token: string, method = 'GET', body?: unknown) {
  const response = await fetch(`${apiBase}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');

  const customer = await createUser(UserRole.CUSTOMER, 0);
  const customerToken = await createSession(customer.id);
  const vendorUsers = [];

  for (let index = 1; index <= 7; index += 1) {
    const user = await createUser(UserRole.VENDOR, index);
    const vendor = await prisma.vendorProfile.create({
      data: {
        userId: user.id,
        legalName: user.name,
        storeName: user.name,
        storeSlug: `${fixturePrefix}-${index}`,
        email: user.email,
        phone: `900${String(Date.now()).slice(-7)}${index}`,
      },
    });
    fixtureVendorIds.push(vendor.id);
    vendorUsers.push({ user, vendor });
  }

  const customerServices = [];
  for (let index = 0; index < 6; index += 1) {
    const service = await prisma.service.create({
      data: {
        vendorId: vendorUsers[index].vendor.id,
        title: `${fixturePrefix} customer service ${index}`,
        slug: `${fixturePrefix}-customer-service-${index}`,
        description: 'Subscription entitlement smoke test fixture.',
      },
    });
    fixtureServiceIds.push(service.id);
    customerServices.push(service);
  }

  const detailResults = [];
  for (const service of customerServices) {
    detailResults.push(await api(`/services/${service.id}/details/`, customerToken, 'POST'));
  }
  if (detailResults.slice(0, 5).some((result) => result.status !== 200)) {
    throw new Error(`Expected first 5 customer detail views to succeed: ${JSON.stringify(detailResults)}`);
  }
  if (detailResults[5].status !== 403 || detailResults[5].data?.code !== 'subscription_required') {
    throw new Error(`Expected sixth customer detail view to require subscription: ${JSON.stringify(detailResults[5])}`);
  }

  const repeatedView = await api(`/services/${customerServices[0].id}/details/`, customerToken, 'POST');
  const viewCount = await prisma.customerVendorView.count({ where: { customerId: customer.id } });
  if (repeatedView.status !== 200 || viewCount !== 5) {
    throw new Error(`Repeated views should remain free and unique; response=${repeatedView.status}, count=${viewCount}`);
  }

  const request = await api('/subscriptions/request/', customerToken, 'POST', { type: 'CUSTOMER_DETAILS' });
  if (request.status !== 201 || request.data?.status !== 'pending') {
    throw new Error(`Expected a persisted pending customer subscription request: ${JSON.stringify(request)}`);
  }

  const admin = await createUser(UserRole.ADMIN, 8);
  const adminToken = await createSession(admin.id);
  const activation = await api(`/admin/subscriptions/${request.data.id}/status/`, adminToken, 'PATCH', { status: 'ACTIVE' });
  if (activation.status !== 200 || activation.data?.status !== 'ACTIVE') {
    throw new Error(`Expected admin activation to succeed: ${JSON.stringify(activation)}`);
  }
  const subscribedView = await api(`/services/${customerServices[5].id}/details/`, customerToken, 'POST');
  if (subscribedView.status !== 200) {
    throw new Error(`Active subscription should unlock details: ${JSON.stringify(subscribedView)}`);
  }

  const vendor = vendorUsers[6];
  const vendorToken = await createSession(vendor.user.id);
  const vendorResults = [];
  for (let index = 0; index < 3; index += 1) {
    vendorResults.push(await api('/vendor/services/', vendorToken, 'POST', {
      title: `${fixturePrefix} vendor service ${index}`,
      description: 'Subscription entitlement smoke test fixture.',
    }));
  }
  const category = await prisma.category.findFirst();
  if (!category) throw new Error('A product category is required for the vendor quota smoke test.');
  for (let index = 0; index < 2; index += 1) {
    vendorResults.push(await api('/vendor/products/', vendorToken, 'POST', {
      title: `${fixturePrefix} vendor product ${index}`,
      sku: `${fixturePrefix}-${index}`,
      category_id: category.id,
      price: 10,
      mrp: 12,
    }));
  }
  vendorResults.push(await api('/vendor/services/', vendorToken, 'POST', {
    title: `${fixturePrefix} vendor service sixth`,
    description: 'This listing must be blocked by the shared product and service quota.',
  }));
  if (vendorResults.slice(0, 5).some((result) => result.status !== 201)) {
    throw new Error(`Expected first 5 shared vendor listings to succeed: ${JSON.stringify(vendorResults)}`);
  }
  if (vendorResults[5].status !== 403 || vendorResults[5].data?.code !== 'subscription_required') {
    throw new Error(`Expected sixth vendor listing to require subscription: ${JSON.stringify(vendorResults[5])}`);
  }

  const listingCount = await prisma.vendorProfile.findUniqueOrThrow({
    where: { id: vendor.vendor.id },
    select: { listingCount: true },
  });
  if (listingCount.listingCount !== 5) throw new Error(`Expected vendor listing count 5, got ${listingCount.listingCount}`);

  console.log('Customer: five free vendors, repeated view, subscription request, activation, and unlocked sixth vendor passed.');
  console.log('Vendor: three services and two products used the five shared slots; the sixth listing was blocked by the backend.');
}

main()
  .catch((error) => {
    console.error('Subscription entitlement smoke test failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (fixtureServiceIds.length) await prisma.service.deleteMany({ where: { id: { in: fixtureServiceIds } } });
    if (fixtureVendorIds.length) await prisma.service.deleteMany({ where: { vendorId: { in: fixtureVendorIds } } });
    if (fixtureVendorIds.length) await prisma.product.deleteMany({ where: { vendorId: { in: fixtureVendorIds } } });
    if (fixtureUserIds.length) await prisma.user.deleteMany({ where: { id: { in: fixtureUserIds } } });
    await prisma.$disconnect();
  });
