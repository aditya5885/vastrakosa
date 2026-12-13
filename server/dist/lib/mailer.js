import dnsPromises from 'node:dns/promises';
import dns from 'node:dns';
import net from 'node:net';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
// Ensure all Node networking prioritizes IPv4 over IPv6 to prevent "No route to host" hangs
try {
    dns.setDefaultResultOrder('ipv4first');
}
catch {
    // Ignore in older node versions
}
/**
 * SMTP delivery with network failover.
 *
 * Mail providers publish several IPs for their SMTP host. Some networks/ISPs cannot
 * reach every one of them (and IPv6 routes are often broken), which shows up as random
 * "Connection timeout" errors. We therefore resolve IPv4 addresses, connect to them
 * with realistic timeouts (12-15s), and fail over across IPs and ports (465 <-> 587).
 */
const BAD_IP_TTL_MS = 10 * 60_000;
const badIps = new Map();
const transports = new Map();
async function candidateAddresses() {
    const host = env.SMTP_HOST;
    if (net.isIP(host))
        return [host];
    let ips = [];
    try {
        ips = await dnsPromises.resolve4(host);
    }
    catch {
        try {
            ips = [(await dnsPromises.lookup(host, { family: 4 })).address];
        }
        catch {
            return [host]; // let nodemailer resolve it
        }
    }
    const now = Date.now();
    const good = ips.filter((ip) => (badIps.get(ip) ?? 0) < now);
    // Prioritize host first (now with ipv4first guarantee) followed by direct resolved IPs
    return good.length ? [host, ...good] : [host, ...ips];
}
let smtpNetworkReachable = null;
function transportFor(address, port = env.SMTP_PORT, secure = env.SMTP_SECURE || env.SMTP_PORT === 465) {
    const cacheKey = `${address}:${port}:${secure}`;
    let t = transports.get(cacheKey);
    if (!t) {
        const isHost = !net.isIP(address);
        t = nodemailer.createTransport({
            host: address,
            port,
            secure,
            auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
            tls: isHost ? { rejectUnauthorized: false } : { servername: env.SMTP_HOST },
            name: 'vastrakosa-api',
            connectionTimeout: 15_000,
            greetingTimeout: 15_000,
            socketTimeout: 20_000,
        });
        transports.set(cacheKey, t);
    }
    return t;
}
const NETWORK_ERROR = /timeout|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|EAI_AGAIN|ESOCKET|ECONNECTION|socket/i;
/** Runs `fn` against candidate addresses and alternate ports (465 <-> 587) until one succeeds. */
async function withFailover(label, fn) {
    const addresses = await candidateAddresses();
    // Build configuration attempts: primary port first, alternate port second
    const primaryPort = env.SMTP_PORT;
    const primarySecure = env.SMTP_SECURE || primaryPort === 465;
    const alternatePort = primaryPort === 465 ? 587 : 465;
    const alternateSecure = alternatePort === 465;
    const portConfigs = [
        { port: primaryPort, secure: primarySecure },
        { port: alternatePort, secure: alternateSecure },
    ];
    let lastErr;
    for (const config of portConfigs) {
        for (const address of addresses) {
            try {
                const result = await fn(transportFor(address, config.port, config.secure));
                smtpNetworkReachable = true;
                return result;
            }
            catch (err) {
                lastErr = err;
                const e = err;
                if (!NETWORK_ERROR.test(`${e.code || ''} ${e.message}`))
                    throw err; // auth/content error — don't retry
                console.warn(`[mail] ${label}: ${address}:${config.port} unreachable (${e.code || e.message})`);
                badIps.set(address, Date.now() + BAD_IP_TTL_MS);
                const cacheKey = `${address}:${config.port}:${config.secure}`;
                transports.get(cacheKey)?.close();
                transports.delete(cacheKey);
            }
        }
    }
    throw lastErr;
}
/** Verifies SMTP credentials at boot so misconfiguration is caught immediately. */
export async function verifyMailer() {
    if (env.emailMode === 'console') {
        console.info('✉️  Email mode is CONSOLE-ONLY (EMAIL_MODE=console) — emails & verification codes will be logged to this console.');
        return;
    }
    if (env.RESEND_API_KEY) {
        console.info(`✉️  Resend HTTP API enabled for email delivery.`);
        return;
    }
    if (env.BREVO_API_KEY && !(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS)) {
        console.info(`✉️  Brevo HTTP API enabled for email delivery.`);
        return;
    }
    if (!env.smtpConfigured) {
        console.warn('⚠️  SMTP not configured (SMTP_HOST / SMTP_USER / SMTP_PASS) — emails & verification codes will be logged to this console.');
        return;
    }
    try {
        await withFailover('verify', (t) => t.verify());
        smtpNetworkReachable = true;
        console.info(`✉️  SMTP ready (${env.SMTP_HOST}:${env.SMTP_PORT} as ${env.SMTP_USER})`);
    }
    catch (err) {
        smtpNetworkReachable = false;
        const msg = `SMTP check failed — ${err.message}`;
        console.warn(`⚠️  ${msg} — initial verification check failed. Will attempt on delivery.`);
    }
}
/**
 * Fake / reserved / test recipient domains. Mail to these can never be delivered and Gmail
 * bounces every attempt back to the SMTP account as "Delivery incomplete" notices.
 */
const UNDELIVERABLE_DOMAIN = /@(?:[^@]+\.)?(example\.(com|org|net)|test|invalid|localhost|local|testcraft\.in|mailinator\.com|test\.com)$/i;
const TEST_LOCALPART = /^(e2e\.|test\d|temp\.buyer|testbuyer_|artisan2?_audit_|buyer_audit_|kyctest)/i;
export function isUndeliverableTestAddress(to) {
    const addr = to.trim().toLowerCase();
    return UNDELIVERABLE_DOMAIN.test(addr) || TEST_LOCALPART.test(addr);
}
export async function sendMail(msg) {
    if (!msg.to || !msg.to.trim()) {
        console.warn(`[mail] skipped (missing recipient) "${msg.subject}"`);
        return;
    }
    if (isUndeliverableTestAddress(msg.to)) {
        console.info(`[mail] skipped (test/fake address) "${msg.subject}" → ${msg.to}`);
        return;
    }
    if (env.emailMode === 'console') {
        console.info(`\n──── ✉️  SIMULATED EMAIL (EMAIL_MODE=console) ────\nTo: ${msg.to}\nSubject: ${msg.subject}\n\n${msg.text}\n──────────────────────────────────────────────────\n`);
        return;
    }
    let lastMailError = null;
    // 1. Primary: Direct SMTP Delivery (Gmail App Password / Custom SMTP — delivers to ANY recipient)
    if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
        const mail = {
            from: env.MAIL_FROM || `${env.APP_NAME} <${env.SMTP_USER}>`,
            replyTo: msg.replyTo || env.SUPPORT_EMAIL || undefined,
            to: msg.to,
            subject: msg.subject,
            html: msg.html,
            text: msg.text,
        };
        try {
            const info = await withFailover('send', (t) => t.sendMail(mail));
            smtpNetworkReachable = true;
            console.info(`[mail:smtp] sent "${msg.subject}" → ${msg.to} (${info.messageId})`);
            return;
        }
        catch (err) {
            lastMailError = err;
            const e = err;
            if (NETWORK_ERROR.test(`${e.code || ''} ${e.message}`)) {
                smtpNetworkReachable = false;
            }
            console.warn(`[mail:smtp] direct SMTP delivery failed (${e.code || ''} ${e.message}), trying configured HTTP fallbacks...`);
        }
    }
    // 2. Optional Fallback: Brevo (Sendinblue) HTTPS API (Port 443) when explicitly configured
    if (env.BREVO_API_KEY) {
        const senderEmail = env.SMTP_USER || env.SUPPORT_EMAIL;
        if (senderEmail) {
            try {
                const res = await fetch('https://api.brevo.com/v3/smtp/email', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'api-key': env.BREVO_API_KEY,
                    },
                    body: JSON.stringify({
                        sender: { name: env.APP_NAME, email: senderEmail },
                        to: [{ email: msg.to }],
                        subject: msg.subject,
                        htmlContent: msg.html,
                        textContent: msg.text,
                    }),
                });
                if (res.ok) {
                    const data = (await res.json());
                    console.info(`[mail:brevo] sent "${msg.subject}" → ${msg.to} (${data.messageId})`);
                    return;
                }
                const errText = await res.text();
                console.warn(`[mail:brevo] API error: ${errText}`);
            }
            catch (httpErr) {
                console.warn(`[mail:brevo] HTTP fetch error: ${httpErr.message}`);
            }
        }
    }
    // 3. Optional Fallback: Resend HTTPS API (Port 443) when explicitly configured
    if (env.RESEND_API_KEY) {
        try {
            const fromAddress = env.MAIL_FROM && !env.MAIL_FROM.toLowerCase().includes('@gmail.com')
                ? env.MAIL_FROM
                : `${env.APP_NAME} <onboarding@resend.dev>`;
            const res = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${env.RESEND_API_KEY}`,
                },
                body: JSON.stringify({
                    from: fromAddress,
                    to: [msg.to],
                    subject: msg.subject,
                    html: msg.html,
                    text: msg.text,
                }),
            });
            if (res.ok) {
                const data = (await res.json());
                console.info(`[mail:resend] sent "${msg.subject}" → ${msg.to} (${data.id})`);
                return;
            }
            const errText = await res.text();
            console.warn(`[mail:resend] API error: ${errText}`);
        }
        catch (httpErr) {
            console.warn(`[mail:resend] HTTP fetch error: ${httpErr.message}`);
        }
    }
    if (!env.smtpConfigured) {
        console.info(`\n──── ✉️  SIMULATED EMAIL (NO SMTP CONFIGURED) ────\nTo: ${msg.to}\nSubject: ${msg.subject}\n\n${msg.text}\n────────────────────────────────────────────────\n`);
        return;
    }
    if (!env.isProd) {
        console.info(`\n──── ✉️  FALLBACK LOCAL LOG (DELIVERY FAILED) ────\nTo: ${msg.to}\nSubject: ${msg.subject}\n\n${msg.text}\n────────────────────────────────────────────────\n`);
        return;
    }
    throw lastMailError || new Error('All email delivery channels failed.');
}
export function getMailDiagnostics() {
    return {
        emailMode: env.emailMode,
        resendConfigured: Boolean(env.RESEND_API_KEY),
        brevoConfigured: Boolean(env.BREVO_API_KEY),
        smtpConfigured: Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS),
        smtpHost: env.SMTP_HOST || null,
        smtpPort: env.SMTP_PORT,
        smtpUser: env.SMTP_USER ? env.SMTP_USER.slice(0, 3) + '***' : null,
        smtpNetworkReachable,
    };
}
//# sourceMappingURL=mailer.js.map