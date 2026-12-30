import { createClient } from "@supabase/supabase-js";
import { getBlogPosts } from "@/lib/blog";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

function getNextMonthlyRunUtc() {
    const now = new Date();
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();
    const candidate = new Date(Date.UTC(year, month, 1, 15, 0, 0));
    if (candidate <= now) {
        return new Date(Date.UTC(year, month + 1, 1, 15, 0, 0)).toISOString();
    }
    return candidate.toISOString();
}

export async function GET(request) {
    const expectedSecret = process.env.RH_EMAIL_SECRET || process.env.REVALIDATE_SECRET;
    const providedSecret = request.headers.get("x-rh-secret");

    if (!expectedSecret || providedSecret !== expectedSecret) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const posts = await getBlogPosts({ limit: 12 });

        let subscriberCount = 0;
        let recentCampaigns = [];
        let pendingAutomations = [];
        let schemaReady = true;
        let schemaNote = "";

        try {
            const { count, error: subErr } = await supabase
                .from("email_subscribers")
                .select("id", { count: "exact", head: true })
                .eq("consent_marketing", true)
                .is("unsubscribed_at", null);
            if (subErr) throw subErr;
            subscriberCount = count || 0;

            const { data: campaigns, error: campErr } = await supabase
                .from("email_campaigns")
                .select("*")
                .order("sent_at", { ascending: false })
                .limit(15);
            if (campErr) throw campErr;
            recentCampaigns = campaigns || [];

            const { data: pending, error: pendErr } = await supabase
                .from("email_automations")
                .select("id, email, event_type, scheduled_for, status")
                .eq("status", "pending")
                .order("scheduled_for", { ascending: true })
                .limit(20);
            if (pendErr) throw pendErr;
            pendingAutomations = pending || [];
        } catch (dbErr) {
            schemaReady = false;
            schemaNote = dbErr.message || "Run docs/supabase-email-schema.sql in Supabase SQL Editor.";
        }

        const provider = process.env.BREVO_API_KEY
            ? "Brevo (Free Forever)"
            : process.env.RESEND_API_KEY
                ? "Resend (Free Tier)"
                : (process.env.RH_EMAIL_SECRET && process.env.NEXT_PUBLIC_WORDPRESS_URL)
                    ? "WordPress wp_mail() Relay"
                    : "Not Configured";

        return Response.json({
            ok: true,
            provider,
            schemaReady,
            schemaNote,
            nextMonthlyDigest: getNextMonthlyRunUtc(),
            scheduleDescription: "1st of every month at 15:00 UTC (plus on-demand below)",
            subscriberCount,
            recentCampaigns,
            pendingAutomations,
            posts: posts.map((p) => ({
                id: p.id,
                slug: p.slug,
                title: p.title,
                category: p.category,
                date: p.date,
                source: p.source,
            })),
        });
    } catch (err) {
        console.error("[email/admin-status]", err.message);
        return Response.json({ error: err.message }, { status: 500 });
    }
}
