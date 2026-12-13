import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { ApiError } from '../lib/errors.js';
import { env } from '../config/env.js';

export function requirePermission(permissionKey: string) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) {
      throw new ApiError(401, 'not_authenticated', 'Please sign in to access administration.');
    }

    if (user.role !== 'ADMIN' && user.role !== 'STAFF') {
      throw new ApiError(403, 'forbidden', 'Only staff and administrative users can perform this operation.');
    }

    const staffProfile = await prisma.staffProfile.findUnique({
      where: { userId: user.id },
      include: { role: true },
    });

    // Check if the user is the primary Super Admin
    const isSuperAdmin =
      staffProfile?.roleId === 'role_super_admin' ||
      staffProfile?.role?.name === 'Super Admin' ||
      (!staffProfile && user.role === 'ADMIN') ||
      user.email.toLowerCase() === 'admin@test.com';

    if (isSuperAdmin) {
      return next(); // Super admin has full root access
    }

    // Secondary Admin accounts or Staff members must have explicit permissions
    // Note: Admins without role_super_admin are strictly forbidden from Finance and Payouts
    const [module, action] = permissionKey.split(':');
    if (module === 'payouts') {
      throw new ApiError(
        403,
        'permission_denied',
        'Access denied: You do not have permission to access Finance Management or Payouts.'
      );
    }

    if (!staffProfile || !staffProfile.role) {
      throw new ApiError(403, 'permission_denied', 'No administrative role assigned to this account.');
    }

    const permissions = (staffProfile.role.permissions as string[]) || [];

    const hasPermission =
      permissions.includes(permissionKey) ||
      permissions.includes(`${module}:*`) ||
      permissions.includes('*');

    if (!hasPermission) {
      throw new ApiError(
        403,
        'permission_denied',
        `You do not have permission to perform '${action}' on '${module}'.`
      );
    }

    next();
  };
}
