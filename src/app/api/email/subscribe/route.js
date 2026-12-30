import { createClient } from "@supabase/supabase-js";
import { buildWelcomeEmail } from "@/lib/emailTemplates";
import { sendEmail } from "@/lib/mailer";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://royalhaven.bezaleelgroup.ca";

export async function POST(request) {
    try {
        const { email, firstName = "", consent = false, source = "footer_newsletter" } = await request.json();
        const normalized = String(email || "").trim().toLowerCase();

        if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
            return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
        }
        if (!consent) {
            return Response.json({ error: "Marketing consent is required to subscribe." }, { status: 400 });
        }

        const now = new Date().toISOString();

        // Check if already subscribed & welcome already sent
        const { data: existing } = await supabase
            .from("email_subscribers")
            .select("id, welcome_sent_at")
            .eq("email", normalized)
            .maybeSingle();

        const { error: upsertErr } = await supabase
            .from("email_subscribers")
            .upsert(
                {
                    email: normalized,
                    first_name: firstName.trim() || null,
                    consent_marketing: true,
                    consent_source: source,
                    consent_at: now,
                    unsubscribed_at: null,
                    updated_at: now,
                },
                { onConflict: "email" }
            );

        if (upsertErr) throw upsertErr;

        // Send Welcome email if not already sent
        let welcomeSent = false;
        if (!existing?.welcome_sent_at) {
            const unsubscribeUrl = `${SITE_URL}/api/email/unsubscribe?email=${encodeURIComponent(normalized)}`;
            const { subject, html } = buildWelcomeEmail({
                firstName: firstName.trim() || "Beautiful",
                unsubscribeUrl,
            });
            const result = await sendEmail({ to: normalized, subject, html });
            if (result.ok) {
                welcomeSent = true;
                await supabase
                    .from("email_subscribers")
                    .update({ welcome_sent_at: now })
                    .eq("email", normalized);
            }
        }

        return Response.json({ success: true, welcomeSent });
    } catch (err) {
        console.error("[email/subscribe]", err.message);
        return Response.json({ error: "Could not complete subscription." }, { status: 500 });
    }
}
