/**
 * Services configuration.
 *
 * - VISIBLE_SERVICE_IDS: services shown on the storefront.
 * - TEMP_SERVICE_VENDORS: empty array so only real vendors from the database are shown.
 */

export const VISIBLE_SERVICE_IDS: string[] = [];

export function filterVisibleServices<T extends { id: string }>(services: T[]): T[] {
  if (VISIBLE_SERVICE_IDS.length === 0) return services;
  return VISIBLE_SERVICE_IDS
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is T => Boolean(s));
}

export interface TempServiceVendor {
  name: string;
  contactPerson: string;
  email: string;
  phone?: string;
  city?: string;
  state?: string;
}

// All dummy vendors removed; only real database vendors are shown.
export const TEMP_SERVICE_VENDORS: TempServiceVendor[] = [];


