CREATE TYPE "SubscriptionType" AS ENUM ('CUSTOMER_DETAILS', 'VENDOR_LISTINGS');
CREATE TYPE "SubscriptionStatus" AS ENUM ('PENDING', 'ACTIVE', 'CANCELED', 'EXPIRED');

ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "vendorId" TEXT;
ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "subtitle" TEXT;
ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "duration" TEXT;
ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "rating" DOUBLE PRECISION NOT NULL DEFAULT 5.0;
ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "reviewsCount" INTEGER NOT NULL DEFAULT 25;

ALTER TABLE "VendorProfile" ADD COLUMN IF NOT EXISTS "listingCount" INTEGER NOT NULL DEFAULT 0;

UPDATE "VendorProfile" AS vendor
SET "listingCount" = (
  SELECT COUNT(*) FROM "Product" AS product WHERE product."vendorId" = vendor."id"
) + (
  SELECT COUNT(*) FROM "Service" AS service WHERE service."vendorId" = vendor."id"
);

CREATE TABLE "Subscription" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" "SubscriptionType" NOT NULL,
  "status" "SubscriptionStatus" NOT NULL DEFAULT 'PENDING',
  "startsAt" TIMESTAMP(3),
  "endsAt" TIMESTAMP(3),
  "paymentReference" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CustomerVendorView" (
  "id" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "vendorId" TEXT NOT NULL,
  "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CustomerVendorView_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Subscription_userId_type_status_endsAt_idx"
  ON "Subscription"("userId", "type", "status", "endsAt");
CREATE UNIQUE INDEX "CustomerVendorView_customerId_vendorId_key"
  ON "CustomerVendorView"("customerId", "vendorId");
CREATE INDEX "CustomerVendorView_vendorId_idx" ON "CustomerVendorView"("vendorId");

ALTER TABLE "Subscription"
  ADD CONSTRAINT "Subscription_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CustomerVendorView"
  ADD CONSTRAINT "CustomerVendorView_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CustomerVendorView"
  ADD CONSTRAINT "CustomerVendorView_vendorId_fkey"
  FOREIGN KEY ("vendorId") REFERENCES "VendorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
