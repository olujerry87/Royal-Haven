import {
    buildWelcomeEmail,
    buildAbandonedCartEmail,
    buildBrowseAbandonmentEmail,
    buildPostPurchaseEmail,
    buildRestockEmail,
    buildBlogDigestEmail,
} from "@/lib/emailTemplates";
import { STARTER_BLOG_POSTS } from "@/lib/blog";

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "post_purchase";

    let emailObj;
    switch (type) {
        case "digest":
            emailObj = buildBlogDigestEmail({
                firstName: "Amara",
                headline: "This Week in Royal Haven ✨",
                subHeading: "Style trends, featured Journal stories & 10% off your first Wura order.",
                featuredPost: STARTER_BLOG_POSTS[0],
                secondaryPosts: STARTER_BLOG_POSTS.slice(1, 3),
                offerTitle: "10% Off First Orders + Free Shipping Over $150",
                offerText: "Refresh your rotation with small-batch Àṣọ-Òkè, Ankara & Àdìrẹ pieces.",
                promoCode: "FIRST10",
            });
            break;
        case "welcome":
            emailObj = buildWelcomeEmail({ firstName: "Amara" });
            break;
        case "abandoned_cart":
            emailObj = buildAbandonedCartEmail({
                firstName: "Amara",
                cartItems: [
                    { name: "Afínjú: Origami Blouse", size: "M (Regular)", quantity: 1 },
                    { name: "Nku: Flutter Skirt", size: "M (Petite)", quantity: 1 },
                ],
                cartTotal: 120,
            });
            break;
        case "browse":
            emailObj = buildBrowseAbandonmentEmail({
                firstName: "Amara",
                product: { name: "Ṣadé: Janus Top", price: "70", slug: "sade-janus-top" },
            });
            break;
        case "restock":
            emailObj = buildRestockEmail({
                firstName: "Amara",
                product: { name: "Igheghe: Shadow Dress", size: "M (Regular)", slug: "igheghe-shadow-dress" },
            });
            break;
        case "post_purchase":
        default:
            emailObj = buildPostPurchaseEmail({
                firstName: "Amara",
                orderId: "12345",
                items: [{ name: "Huáyǔ Kimono: Armor Kaftan", quantity: 1 }],
            });
            break;
    }

    return new Response(emailObj.html, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
    });
}
