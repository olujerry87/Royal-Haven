import { createClient } from "@supabase/supabase-js";
import { buildAbandonedCartEmail, buildBrowseAbandonmentEmail } from "@/lib/emailTemplates";
import { sendEmail } from "@/lib/mailer";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://royalhaven.bezaleelgroup.ca";

export async function GET(request) {
    try {
        const authHeader = request.headers.get("authorization");
        if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const now = new Date().toISOString();

        const { data: dueJobs, error } = await supabase
            .from("email_automations")
            .select("*")
            .eq("status", "pending")
            .in("event_type", ["abandoned_cart", "browse_abandonment"])
            .lte("scheduled_for", now)
            .limit(25);

        if (error) throw error;

        let sentCount = 0;
        let cancelledCount = 0;

        for (const job of dueJobs || []) {
            // Re-verify consent / unsubscribed status before sending
            const { data: sub } = await supabase
                .from("email_subscribers")
                .select("consent_marketing, unsubscribed_at")
                .eq("email", job.email)
                .maybeSingle();

            if (sub?.unsubscribed_at) {
                await supabase.from("email_automations").update({ status: "cancelled", updated_at: now }).eq("id", job.id);
                cancelledCount++;
                continue;
            }

            if (job.event_type === "browse_abandonment" && !sub?.consent_marketing) {
                await supabase.from("email_automations").update({ status: "cancelled", updated_at: now }).eq("id", job.id);
                cancelledCount++;
                continue;
            }

            const unsubscribeUrl = `${SITE_URL}/api/email/unsubscribe?email=${encodeURIComponent(job.email)}`;
            const payload = job.payload || {};

            const emailContent =
                job.event_type === "abandoned_cart"
                    ? buildAbandonedCartEmail({
                          firstName: payload.firstName || "There",
                          cartItems: payload.cartItems || [],
                          cartTotal: payload.cartTotal || 0,
                          unsubscribeUrl,
                      })
                    : buildBrowseAbandonmentEmail({
                          firstName: payload.firstName || "There",
                          product: payload.product || {},
                          unsubscribeUrl,
                      });

            const res = await sendEmail({ to: job.email, ...emailContent });
            if (res.ok) {
                await supabase
                    .from("email_automations")
                    .update({ status: "sent", sent_at: now, updated_at: now })
                    .eq("id", job.id);
                sentCount++;
            }
        }

        return Response.json({ ok: true, processed: (dueJobs || []).length, sentCount, cancelledCount });
    } catch (err) {
        console.error("[cron/email-automations]", err.message);
        return Response.json({ error: err.message }, { status: 500 });
    }
}
