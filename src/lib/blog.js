/**
 * Royal Haven — Blog & Journal Data Layer
 * ----------------------------------------
 * Pulls live published posts from WordPress (/wp-json/wp/v2/posts?_embed)
 * so the owner can write, edit, and publish articles directly in WordPress.
 * Falls back gracefully to curated Royal Haven editorial starter posts if
 * WordPress currently has no published posts (or is unreachable during build).
 */

const WP_URL = (process.env.NEXT_PUBLIC_WORDPRESS_URL || "").replace(/\/+$/, "");

export const STARTER_BLOG_POSTS = [
    {
        id: "starter-1",
        slug: "mixing-aso-oke-and-modern-tailoring",
        title: "How to Pair Hand-Loomed Àṣọ-Òkè With Modern Wardrobe Staples",
        category: "Trends",
        excerpt: "From tailored trousers to crisp white denim, discover three effortless ways to wear structured West African heritage textiles every day.",
        image: "/images/spotlight-effortless-wide.jpg",
        author: "Royal Haven Editorial",
        date: "2026-12-15T12:00:00Z",
        readTime: "4 min read",
        featured: true,
        source: "starter",
        content: `
            <p>Heritage textiles were never meant to sit in the back of your closet waiting for a single wedding a year. When you pair the structured sheen of hand-loomed <strong>Àṣọ-Òkè</strong> with clean, contemporary staples, you get an unmistakably modern luxury silhouette.</p>
            <h2>1. Anchor Texture With Clean Solids</h2>
            <p>Pieces like the <em>Ṣadé: Janus Top</em> already carry architectural texture on the bodice. Balance that visual richness with high-waisted wide-leg trousers in onyx black, ivory, or soft camel.</p>
            <h2>2. Contrast Structure With Fluid Movement</h2>
            <p>If your top has crisp origami folds or structured shoulders, pair it with soft movement below — like the asymmetric hemline of the <em>Nku: Flutter Skirt</em> — so the outfit breathes as you move.</p>
            <h2>3. Let One Hero Piece Lead</h2>
            <p>Keep accessories minimal and intentional: brushed gold hoops, a clean leather loafer or pointed-toe mule, and a luminous satin skin finish from Ewa Artistry.</p>
        `,
    },
    {
        id: "starter-2",
        slug: "winter-layering-trends-for-heritage-fashion",
        title: "Cold-Weather Layering: Styling Ankara & Àdìrẹ Through Canadian Winters",
        category: "Style Guide",
        excerpt: "Stay warm without hiding your personality. Here is our blueprint for layering vibrant indigenous prints under tailored winter coats.",
        image: "/images/ai-stylist-bg-wide.jpg",
        author: "Royal Haven Editorial",
        date: "2026-12-08T12:00:00Z",
        readTime: "3 min read",
        featured: false,
        source: "starter",
        content: `
            <p>Freezing temperatures don't have to mean an all-black uniform for five months. In fact, dark winter outerwear creates the perfect frame for vibrant <strong>Ankara</strong> and hand-dyed <strong>Àdìrẹ</strong>.</p>
            <h2>Layer Thermal Basics Discreetly</h2>
            <p>Slip a slim, heat-trapping turtleneck or thermal top underneath open-front robes like the <em>Hanfu Kimono</em> or <em>Huáyǔ Armor-Kaftan</em> for warmth with zero extra bulk.</p>
            <h2>Use Color Theory</h2>
            <p>Rich chocolate brown paired with ice blue or botanical gold brings effortless warmth to overcast winter days. Finish with weather-ready leather boots or structured loafers.</p>
        `,
    },
    {
        id: "starter-3",
        slug: "launch-season-offers-and-ewa-glam-bookings",
        title: "Seasonal Offer: 10% Off Your First Wura Order + Ewa Event Styling",
        category: "Offers",
        excerpt: "Celebrating our newest small-batch release — enjoy 10% off your first Wura order with code FIRST10 and free Canada-wide shipping over $150.",
        image: "/images/traditional-elegance.jpg",
        author: "Royal Haven Studio",
        date: "2026-12-01T12:00:00Z",
        readTime: "2 min read",
        featured: false,
        source: "starter",
        content: `
            <p>Welcome to our latest season at <strong>Royal Haven</strong> — where every Wura piece is produced in small, numbered batches and paired with bespoke beauty services from Ewa Artistry.</p>
            <ul>
                <li><strong>First Order Gift:</strong> Take <strong>10% off</strong> your first online order with code <code>FIRST10</code> at checkout.</li>
                <li><strong>Free Canada-Wide Shipping:</strong> Automatically applied on orders of $150 CAD or more.</li>
                <li><strong>Complete Event Looks:</strong> Reserve makeup, sculpted Gele tying, or hair artistry directly on our booking page.</li>
            </ul>
            <p>Join our journal newsletter below to receive early access to drops, styling trends, and subscriber-only offers.</p>
        `,
    },
    {
        id: "starter-4",
        slug: "story-behind-gele-tying-and-bridal-radiance",
        title: "The Crown You Wear: Modern Sculpted Gele & Luminous Bridal Skin",
        category: "Beauty & Gele",
        excerpt: "How modern pleating techniques and skin-first makeup artistry turn traditional Gele styling into effortless, camera-ready elegance.",
        image: "/images/faq-spotlight-mobile.jpg",
        author: "Ewa Artistry Team",
        date: "2026-11-22T12:00:00Z",
        readTime: "4 min read",
        featured: false,
        source: "starter",
        content: `
            <p>A well-tied <strong>Gele</strong> does more than finish an outfit — it frames your posture, honors lineage, and commands every room you enter.</p>
            <h2>Choosing Your Silhouette</h2>
            <p>Structured architectural fans shine at traditional weddings and galas, while sleek pleated auto-gele styles offer comfort and modern poise for dinners and receptions.</p>
            <h2>Prep Skin First</h2>
            <p>Ewa's signature finish starts with deep hydration and luminous skin prep so your makeup looks fresh from morning photos to the final dance.</p>
        `,
    },
];

function stripHtml(html = "") {
    return String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function estimateReadTime(html = "") {
    const words = stripHtml(html).split(" ").filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 200));
    return `${mins} min read`;
}

function normalizeWpPost(post, idx = 0) {
    const media = post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "/images/spotlight-effortless-wide.jpg";
    const author = post?._embedded?.author?.[0]?.name || "Royal Haven Editorial";
    const terms = post?._embedded?.["wp:term"]?.flat() || [];
    const primaryCat = terms.find((t) => t.taxonomy === "category")?.name || "Journal";
    const contentHtml = post?.content?.rendered || "";
    const excerptRaw = post?.excerpt?.rendered ? stripHtml(post.excerpt.rendered) : stripHtml(contentHtml).slice(0, 170) + "…";

    return {
        id: String(post.id),
        slug: post.slug,
        title: stripHtml(post?.title?.rendered || "Untitled"),
        category: primaryCat === "Uncategorized" ? "Journal" : primaryCat,
        excerpt: excerptRaw,
        image: media,
        author,
        date: post.date || new Date().toISOString(),
        readTime: estimateReadTime(contentHtml),
        featured: idx === 0,
        source: "wordpress",
        content: contentHtml,
    };
}

/**
 * Fetch published blog posts from WordPress, with starter editorial fallback.
 */
export async function getBlogPosts({ limit = 20 } = {}) {
    if (!WP_URL) {
        return STARTER_BLOG_POSTS.slice(0, limit);
    }

    try {
        const res = await fetch(
            `${WP_URL}/wp-json/wp/v2/posts?_embed=1&status=publish&per_page=${limit}&orderby=date&order=desc`,
            { next: { revalidate: 300 } }
        );
        if (!res.ok) {
            return STARTER_BLOG_POSTS.slice(0, limit);
        }
        const raw = await res.json();
        if (!Array.isArray(raw) || raw.length === 0) {
            return STARTER_BLOG_POSTS.slice(0, limit);
        }
        return raw.map((post, idx) => normalizeWpPost(post, idx));
    } catch (err) {
        console.warn("[blog] Falling back to starter posts:", err.message);
        return STARTER_BLOG_POSTS.slice(0, limit);
    }
}

/**
 * Fetch a single blog post by slug from WordPress or starter posts.
 */
export async function getBlogPostBySlug(slug) {
    const starter = STARTER_BLOG_POSTS.find((p) => p.slug === slug);

    if (WP_URL) {
        try {
            const res = await fetch(
                `${WP_URL}/wp-json/wp/v2/posts?_embed=1&slug=${encodeURIComponent(slug)}`,
                { next: { revalidate: 300 } }
            );
            if (res.ok) {
                const raw = await res.json();
                if (Array.isArray(raw) && raw.length > 0) {
                    return normalizeWpPost(raw[0], 0);
                }
            }
        } catch (err) {
            console.warn("[blog] Single post fetch fallback:", err.message);
        }
    }

    return starter || null;
}

export function formatPostDate(dateStr) {
    try {
        return new Date(dateStr).toLocaleDateString("en-CA", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    } catch {
        return "";
    }
}
