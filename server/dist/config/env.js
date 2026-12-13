import 'dotenv/config';
import { z } from 'zod';
const bool = z
    .string()
    .optional()
    .transform((v) => v === 'true' || v === '1');
const isVercel = Boolean(process.env.VERCEL);
const schema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default(isVercel ? 'production' : 'development'),
    PORT: z.coerce.number().default(4000),
    DATABASE_URL: z
        .string()
        .trim()
        .min(1, 'DATABASE_URL must be configured (no default database fallback)'),
    /** Comma-separated list of allowed browser origins, e.g. https://yourdomain.com,https://www.yourdomain.com */
    CORS_ORIGINS: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
    /** Public storefront URL used in emails. */
    APP_URL: z.string().default('http://localhost:5173'),
    APP_NAME: z.string().default('Vastrakosa'),
    SESSION_TTL_DAYS: z.coerce.number().default(30),
    TRUST_PROXY: bool,
    /** Explicit email delivery mode: 'console' logs emails locally, 'smtp' uses configured mail providers. */
    EMAIL_MODE: z.enum(['smtp', 'console']).optional(),
    // SMTP (Gmail app password, Zoho, Hostinger, SES, Brevo, Resend SMTP …)
    SMTP_HOST: z.string().optional().default(''),
    SMTP_PORT: z.coerce.number().default(587),
    SMTP_SECURE: bool,
    SMTP_USER: z.string().optional().default(''),
    SMTP_PASS: z.string().optional().default(''),
    MAIL_FROM: z.string().optional().default(''),
    SUPPORT_EMAIL: z.string().optional().default(''),
    ADMIN_EMAIL: z.string().optional().default(''),
    /** Resend API Key for HTTP-based email delivery */
    RESEND_API_KEY: z.string().optional(),
    /** Brevo (Sendinblue) API Key for HTTP-based email delivery (Port 443) */
    BREVO_API_KEY: z.string().optional(),
    /** Return one-time codes in API responses (local testing only). Ignored in production. */
    EXPOSE_DEV_CODES: bool,
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
    console.error('❌ Invalid environment configuration:\n', parsed.error.flatten().fieldErrors);
    process.exit(1);
}
const isProductionEnv = parsed.data.NODE_ENV === 'production' || isVercel;
// Ensure Prisma and downstream libraries always see DATABASE_URL in process.env
if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = parsed.data.DATABASE_URL;
}
const hasMailProvider = Boolean(parsed.data.RESEND_API_KEY ||
    parsed.data.BREVO_API_KEY ||
    (parsed.data.SMTP_HOST && parsed.data.SMTP_USER && parsed.data.SMTP_PASS));
const emailMode = parsed.data.EMAIL_MODE ?? (hasMailProvider ? 'smtp' : 'console');
const smtpConfigured = emailMode === 'smtp' && hasMailProvider;
export const env = {
    ...parsed.data,
    TRUST_PROXY: parsed.data.TRUST_PROXY || isVercel,
    isProd: isProductionEnv,
    corsOrigins: parsed.data.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean),
    emailMode,
    smtpConfigured,
    exposeDevCodes: !isProductionEnv && (Boolean(parsed.data.EXPOSE_DEV_CODES) || !smtpConfigured),
};
//# sourceMappingURL=env.js.map