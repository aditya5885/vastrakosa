ALTER TYPE "SubscriptionType" ADD VALUE IF NOT EXISTS 'VENDOR_ORDERS_BOOKINGS';

ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "subcategory" TEXT;

CREATE TABLE IF NOT EXISTS "VendorServiceSubcategory" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "VendorServiceSubcategory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "VendorOrderBookingView" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VendorOrderBookingView_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "VendorServiceSubcategory_vendorId_name_key" ON "VendorServiceSubcategory"("vendorId", "name");
CREATE INDEX IF NOT EXISTS "VendorServiceSubcategory_vendorId_idx" ON "VendorServiceSubcategory"("vendorId");

CREATE UNIQUE INDEX IF NOT EXISTS "VendorOrderBookingView_vendorId_targetType_targetId_key" ON "VendorOrderBookingView"("vendorId", "targetType", "targetId");
CREATE INDEX IF NOT EXISTS "VendorOrderBookingView_vendorId_idx" ON "VendorOrderBookingView"("vendorId");

DO $$ BEGIN
  ALTER TABLE "VendorServiceSubcategory" ADD CONSTRAINT "VendorServiceSubcategory_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "VendorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "VendorOrderBookingView" ADD CONSTRAINT "VendorOrderBookingView_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "VendorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

