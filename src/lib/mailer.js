/**
 * Royal Haven — Free-Forever Email Transport
 * ------------------------------------------
 * Sends transactional & automated marketing emails using whichever free-forever
 * provider is configured in environment variables (zero paid SaaS needed):
 *
 * 1. BREVO_API_KEY      (Brevo Free Forever: 300 emails/day = 9,000/mo)
 * 2. RESEND_API_KEY     (Resend Free Forever: 100 emails/day = 3,000/mo)
 * 3. WP_EMAIL_RELAY_URL + RH_EMAIL_SECRET (Existing WordPress wp_mail() on royalhavencms.bezaleelgroup.ca — $0 forever)
 */

const DEFAULT_FROM_NAME = process.env.EMAIL_FROM_NAME || "Royal Haven";
const DEFAULT_FROM_EMAIL = process.env.EMAIL_FROM_ADDRESS || "royalhaven@bezaleelgroup.ca";

export async function sendEmail({ to, subject, html, replyTo = DEFAULT_FROM_EMAIL }) {
    if (!to || !subject || !html) {
        throw new Error("sendEmail requires to, subject, and html");
    }

    // 1. Brevo Free Forever REST API
    if (process.env.BREVO_API_KEY) {
        const res = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "accept": "application/json",
                "content-type": "application/json",
                "api-key": process.env.BREVO_API_KEY,
            },
            body: JSON.stringify({
                sender: { name: DEFAULT_FROM_NAME, email: DEFAULT_FROM_EMAIL },
                to: [{ email: to }],
                replyTo: { email: replyTo },
                subject,
                htmlContent: html,
            }),
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Brevo send failed (${res.status}): ${errText}`);
        }
        return { provider: "brevo", ok: true };
    }

    // 2. Resend Free Tier REST API
    if (process.env.RESEND_API_KEY) {
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: `${DEFAULT_FROM_NAME} <${DEFAULT_FROM_EMAIL}>`,
                to: [to],
                reply_to: replyTo,
                subject,
                html,
            }),
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Resend send failed (${res.status}): ${errText}`);
        }
        return { provider: "resend", ok: true };
    }

    // 3. WordPress wp_mail() Relay (100% Free using royalhaven@bezaleelgroup.ca)
    const wpBase = (process.env.NEXT_PUBLIC_WORDPRESS_URL || "").replace(/\/+$/, "");
    const relayUrl = process.env.WP_EMAIL_RELAY_URL || (wpBase ? `${wpBase}/wp-json/royalhaven/v1/send-email` : "");
    const relaySecret = process.env.RH_EMAIL_SECRET || process.env.REVALIDATE_SECRET || "";

    if (relayUrl && relaySecret) {
        const res = await fetch(relayUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-rh-secret": relaySecret,
            },
            body: JSON.stringify({ to, subject, html, replyTo }),
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`WordPress relay failed (${res.status}): ${errText}`);
        }
        return { provider: "wordpress-wp-mail", ok: true };
    }

    // Safe dev/unconfigured mode — logs instead of crashing
    console.warn(`[mailer] No email provider configured. Skipped sending "${subject}" to ${to}`);
    return { provider: "none", ok: false, skipped: true };
}
