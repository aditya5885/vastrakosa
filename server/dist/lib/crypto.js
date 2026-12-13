import crypto from 'node:crypto';
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
export const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
/** Cryptographically secure 6-digit code. */
export const sixDigitCode = () => crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
/** Constant-time string comparison. */
export function safeEqual(a, b) {
    const ab = Buffer.from(a);
    const bb = Buffer.from(b);
    return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}
//# sourceMappingURL=crypto.js.map