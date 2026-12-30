import { createClient } from "@supabase/supabase-js";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/blog";
import { buildBlogDigestEmail } from "@/lib/emailTemplates";
import { sendEmail } from "@/lib/mailer";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://royalhaven.bezaleelgroup.ca";

/**
 * Manual / On-Demand Campaign Dispatcher (Featured Post, Trends, or Site Offer)
 * Secured by `x-rh-secret` matching RH_EMAIL_SECRET or REVALIDATE_SECRET.
 *
 * Body JSON (all optional):
 * {
 *   "postSlug": "mixing-aso-oke-and-modern-tailoring",
 *   "headline": "New Drop Alert ✨",
 *   "subHeading": "Fresh styles & limited weekend offer.",
 *   "subject": "🔥 15% Off This Weekend + New Style Guide 👑",
 *   "offerTitle": "15% Off Site-Wide Weekend Sale",
 *   "offerText": "Limited time only — free Canada-wide shipping over $150.",
 *   "promoCode": "WEEKEND15",
 *   "testEmail": "you@example.com" // if provided, sends ONLY to this address for preview
 * }
 */
export async function POST(request) {
    try {
        const expectedSecret = process.env.RH_EMAIL_SECRET || process.env.REVALIDATE_SECRET;
        const providedSecret = request.headers.get("x-rh-secret");

        if (!expectedSecret || providedSecret !== expectedSecret) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json().catch(() => ({}));
        const {
            postSlug = null,
            headline = "New From Royal Haven Journal ✨",
            subHeading = "Style trends, featured stories & seasonal offers.",
            subject: customSubject = null,
            offerTitle = null,
            offerText = null,
            promoCode = null,
            offerUrl = null,
            testEmail = null,
            previewOnly = false,
            includeMorePosts = true,
        } = body;

        const allPosts = await getBlogPosts({ limit: 4 });
        const featuredPost = postSlug === "none"
            ? null
            : postSlug
                ? (await getBlogPostBySlug(postSlug)) || allPosts[0]
                : allPosts[0];
        const secondaryPosts = includeMorePosts
            ? allPosts.filter((p) => p.slug !== featuredPost?.slug).slice(0, 2)
            : [];

        if (previewOnly) {
            const { subject, html } = buildBlogDigestEmail({
                firstName: "Amara",
                headline,
                subHeading,
                featuredPost,
                secondaryPosts,
                offerTitle: offerTitle || null,
                offerText: offerText || null,
                promoCode: promoCode || null,
                offerUrl: offerUrl || `${SITE_URL}/shop`,
                subject: customSubject || null,
            });
            return Response.json({ ok: true, mode: "preview", subject, html });
        }

        let recipients = [];
        if (testEmail) {
            recipients = [{ email: testEmail.trim().toLowerCase(), first_name: "Preview" }];
        } else {
            const { data: subscribers, error } = await supabase
                .from("email_subscribers")
                .select("email, first_name")
                .eq("consent_marketing", true)
                .is("unsubscribed_at", null);
            if (error) throw error;
            recipients = subscribers || [];
        }

        let sentCount = 0;
        let lastSubject = "";

        for (const sub of recipients) {
            const unsubscribeUrl = `${SITE_URL}/api/email/unsubscribe?email=${encodeURIComponent(sub.email)}`;
            const { subject, html } = buildBlogDigestEmail({
                firstName: sub.first_name || "Beautiful",
                headline,
                subHeading,
                featuredPost,
                secondaryPosts,
                offerTitle: offerTitle || null,
                offerText: offerText || null,
                promoCode: promoCode || null,
                offerUrl: offerUrl || `${SITE_URL}/shop`,
                subject: customSubject || null,
                unsubscribeUrl,
            });
            lastSubject = subject;
            const res = await sendEmail({ to: sub.email, subject, html });
            if (res.ok) sentCount++;
        }

        if (!testEmail && sentCount > 0) {
            await supabase.from("email_campaigns").insert({
                campaign_key: `manual:${postSlug || "offer"}:${Date.now()}`,
                campaign_type: offerTitle ? "offer" : "featured_post",
                subject: lastSubject || headline,
                recipients_count: sentCount,
            });
        }

        return Response.json({
            ok: true,
            mode: testEmail ? "test" : "broadcast",
            totalRecipients: recipients.length,
            sentCount,
        });
    } catch (err) {
        console.error("[email/send-digest]", err.message);
        return Response.json({ error: err.message }, { status: 500 });
    }
}
