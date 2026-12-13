import { prisma } from './prisma.js';
export async function recordAuditLog(params) {
    try {
        await prisma.auditLog.create({
            data: {
                actorId: params.actorId,
                actorName: params.actorName,
                actorEmail: params.actorEmail,
                actorRole: params.actorRole,
                action: params.action,
                module: params.module,
                targetId: params.targetId,
                targetName: params.targetName,
                ipAddress: params.ipAddress || '127.0.0.1',
                reason: params.reason,
                metadata: (params.metadata || {}),
            },
        });
    }
    catch (err) {
        console.error('[audit_log] Failed to write audit record:', err);
    }
}
//# sourceMappingURL=audit.js.map