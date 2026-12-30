import { createClient } from "@supabase/supabase-js";
import { getBlogPosts } from "@/lib/blog";
import { buildBlogDigestEmail } from "@/lib/emailTemplates";
import { sendEmail } from "@/lib/mailer";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://royalhaven.bezaleelgroup.ca";

function getMonthKey(date = new Date()) {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    return `digest:${year}-${month}`;
}

/**
 * Automated Monthly Digest (Trends, Featured Blog Posts & Site Offers)
 * Scheduled in vercel.json: 1st of every month at 15:00 UTC (`0 15 1 * *`).
 * Deduplicated per calendar month via `email_campaigns`.
 */
export async function GET(request) {
    try {
        const authHeader = request.headers.get("authorization");
        if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const campaignKey = getMonthKey();

        // Prevent sending duplicate digest for the same month
        const { data: existing } = await supabase
            .from("email_campaigns")
            .select("id")
            .eq("campaign_key", campaignKey)
            .maybeSingle();

        if (existing) {
            return Response.json({ ok: true, skipped: "already_sent_this_month", campaignKey });
        }

        const posts = await getBlogPosts({ limit: 4 });
        if (!posts || posts.length === 0) {
            return Response.json({ ok: true, skipped: "no_posts" });
        }

        const { data: subscribers, error: subErr } = await supabase
            .from("email_subscribers")
            .select("email, first_name")
            .eq("consent_marketing", true)
            .is("unsubscribed_at", null);

        if (subErr) throw subErr;

        const [featuredPost, ...secondaryPosts] = posts;
        const monthLabel = new Date().toLocaleString("en-CA", { month: "long", year: "numeric", timeZone: "UTC" });
        const headline = `${monthLabel} at Royal Haven ✨`;
        const subHeading = "Monthly style trends, featured Journal stories, and seasonal site offers.";
        const offerTitle = "10% Off First Orders + Free Shipping Over $150";
        const offerText = "Discover small-batch Àṣọ-Òkè, Ankara & Àdìrẹ silhouettes crafted in Canada.";

        let sentCount = 0;
        let lastSubject = "";

        for (const sub of subscribers || []) {
            const unsubscribeUrl = `${SITE_URL}/api/email/unsubscribe?email=${encodeURIComponent(sub.email)}`;
            const { subject, html } = buildBlogDigestEmail({
                firstName: sub.first_name || "Beautiful",
                headline,
                subHeading,
                featuredPost,
                secondaryPosts,
                offerTitle,
                offerText,
                promoCode: "FIRST10",
                unsubscribeUrl,
            });
            lastSubject = subject;
            const res = await sendEmail({ to: sub.email, subject, html });
            if (res.ok) sentCount++;
        }

        if (sentCount > 0) {
            await supabase.from("email_campaigns").insert({
                campaign_key: campaignKey,
                campaign_type: "blog_digest",
                subject: lastSubject || headline,
                recipients_count: sentCount,
            });
        }

        return Response.json({
            ok: true,
            campaignKey,
            totalSubscribers: (subscribers || []).length,
            sentCount,
        });
    } catch (err) {
        console.error("[cron/blog-digest]", err.message);
        return Response.json({ error: err.message }, { status: 500 });
    }
}
