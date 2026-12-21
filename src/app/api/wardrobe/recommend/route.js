/**
 * POST /api/wardrobe/recommend
 * Body: { wardrobe_id, weather, event, vibe, gender, itemColors, anchorItemId }
 *
 * Royal Haven Styling Intelligence Engine:
 * 1. Matches closet items by category + silhouette + name keywords (fixes generic Supabase categories).
 * 2. Applies optimized Stylist Protocol:
 *    - Sandwich Rule, Third Piece Rule, 7-Point Balance (6–8 sweet spot),
 *    - Proportion Balance (Big-Small / Small-Big), 3-3-3 Capsule check,
 *    - 60-30-10 Color Rule + Elevated Pairings (Camel & Navy, Chocolate & Ice Blue,
 *      Chocolate & Green/Yellow, Red Accents on Grey),
 *    - Tucking & Belting (French Tuck, Full Tuck, Belt Break),
 *    - Practical Shoe Pairings (Midi+Boots/Sneakers, Wide-Leg+Pointed Toe, Straight+Loafers).
 * 3. Climate-based layering using temp, feels_like, diurnal swing, windspeed, humidity, precipitation.
 * 4. Cross-sells Royal Haven ecosystem: Complementary Wura piece, Ewa Makeup, Matching Gele, Accessories.
 */
import { createClient } from "@supabase/supabase-js";
import WooCommerceRestApi from "@woocommerce/woocommerce-rest-api";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const woo = new WooCommerceRestApi({
    url: process.env.NEXT_PUBLIC_WORDPRESS_URL,
    consumerKey: process.env.WC_CONSUMER_KEY,
    consumerSecret: process.env.WC_CONSUMER_SECRET,
    version: "wc/v3",
    queryStringAuth: true,
});

// ── Silhouette & Role Classification (handles both exact & generic Supabase categories) ──
function classifyItem(item) {
    const cat = (item.category || "").toLowerCase();
    const name = (item.name || "").toLowerCase();
    const text = `${cat} ${name}`;

    // Check Bottoms BEFORE Shoes so "Bootcut jeans" isn't matched by /boot/
    if (
        cat === "trousers" || cat === "jeans" || cat === "shorts" || cat === "skirt" ||
        /(jean|trouser|slack|chino|pant|jogger|legging|short|skirt|culotte|palazzo|wrapper)/.test(text)
    ) {
        let bottomType = "tailored_bottom";
        if (/midi skirt|maxi skirt|pleated skirt|skirt/.test(text)) bottomType = "midi_skirt";
        else if (/wide|palazzo|baggy|cargo|flare|bootcut|culotte/.test(text)) bottomType = "wide_bottom";
        else if (/straight|slim|skinny|jean|denim/.test(text)) bottomType = "straight_jeans";
        else if (/jogger|sweatpant|track|legging|short/.test(text)) bottomType = "casual_bottom";

        const isStatement = /wide|palazzo|cargo|pleated|leather|print|skirt/.test(text);
        return { role: "bottom", subType: bottomType, points: isStatement ? 2 : 1 };
    }

    // Shoes
    if (
        cat === "shoes" ||
        /(sneaker|trainer|loaf|oxford|brogue|boot|heel|pump|stiletto|mule|sandal|flat|footwear|shoe)/.test(text)
    ) {
        let shoeType = "shoe";
        if (/loafer|oxford|brogue|monk/.test(text)) shoeType = "loafer";
        else if (/knee|tall boot|riding boot/.test(text)) shoeType = "knee_boot";
        else if (/boot|chelsea/.test(text)) shoeType = "ankle_boot";
        else if (/sneaker|trainer|runner/.test(text)) shoeType = "sneaker";
        else if (/heel|pump|stiletto|pointed|mule/.test(text)) shoeType = "pointed_heel";

        const isStatement = /boot|heel|stiletto|loafer|oxford|gold|red|print/.test(text);
        return { role: "shoes", subType: shoeType, points: isStatement ? 2 : 1 };
    }

    // Outerwear / Third Piece
    if (
        cat === "blazer" || cat === "coat" || cat === "jacket" || cat === "sweater" ||
        /(blazer|trench|coat|jacket|cardigan|hoodie|kimono|agbada|vest|overcoat)/.test(text)
    ) {
        const isOversized = /oversized|hoodie|trench|cardigan|coat|agbada/.test(text);
        return { role: "layer", subType: isOversized ? "big_layer" : "tailored_layer", points: 2 };
    }

    // Dresses / Jumpsuits / Suits (Full Silhouette)
    if (cat === "dress" || cat === "jumpsuit" || cat === "suit" || /(dress|gown|jumpsuit|romper|suit|kaftan|bubba)/.test(text)) {
        return { role: "full", subType: /midi|maxi|gown/.test(text) ? "midi_dress" : "full_piece", points: 2 };
    }

    // Accessories / Headwear / Belts / Scarves
    if (
        cat === "accessory" || cat === "hat" || cat === "scarf" ||
        /(belt|scarf|hat|cap|beanie|fedora|tie|bag|gele|headwrap|jewelry|necklace)/.test(text)
    ) {
        return { role: "accessory", subType: "accent", points: 2 };
    }

    // Tops (default for shirt, blouse, crop_top, tee, turtleneck)
    const isOversizedTop = /oversized|boxy|sweater|knit|tunics|hoodie|sweatshirt/.test(text);
    const isStatementTop = /satin|silk|sequin|graphic|print|ruffle|off-shoulder|lace|bodysuit|crop/.test(text);
    return {
        role: "top",
        subType: isOversizedTop ? "big_top" : "fitted_top",
        points: isStatementTop || isOversizedTop ? 2 : 1,
    };
}

// ── Outfit Formula Engine (aligned with VibeCheck: minimalist | street | formal) ──
const OUTFIT_FORMULAS = {
    // CLEAN & MINIMAL
    "minimalist+work": {
        name: "The Corporate Minimalist",
        preferredTop: ["button", "shirt", "blouse", "turtleneck", "tee"],
        preferredBottom: ["slack", "trouser", "chino", "midi", "skirt"],
        preferredLayer: ["blazer", "trench", "cardigan"],
        preferredShoe: ["loafer", "heel", "pump", "oxford", "ankle"],
        advice: "Clean lines, intentional proportions, and a quiet-luxury palette convey effortless authority.",
    },
    "minimalist+event": {
        name: "Modern Regal Minimal",
        preferredTop: ["satin", "silk", "blouse", "turtleneck", "dress"],
        preferredBottom: ["trouser", "palazzo", "midi", "skirt", "slack"],
        preferredLayer: ["blazer", "coat", "jacket"],
        preferredShoe: ["heel", "pump", "stiletto", "loafer", "boot"],
        advice: "Let refined silhouettes and one curated Royal Haven focal piece carry the room.",
    },
    "minimalist+casual": {
        name: "Elevated Daily Uniform",
        preferredTop: ["tee", "shirt", "knit", "sweater"],
        preferredBottom: ["jean", "chino", "skirt", "trouser"],
        preferredLayer: ["cardigan", "blazer", "jacket", "trench"],
        preferredShoe: ["loafer", "sneaker", "flat"],
        advice: "Normal, but elevated: crisp basics anchored by intentional shoes and a French tuck.",
    },
    "minimalist+date": {
        name: "The Soft Silhouette",
        preferredTop: ["linen", "blouse", "satin", "knit", "shirt"],
        preferredBottom: ["skirt", "jean", "chino", "trouser"],
        preferredLayer: ["blazer", "cardigan", "coat"],
        preferredShoe: ["heel", "loafer", "boot", "mule"],
        advice: "Tactile fabrics and balanced proportions feel warm, polished, and approachable.",
    },

    // STREET & EDGE
    "street+work": {
        name: "The Creative Director",
        preferredTop: ["tee", "turtleneck", "shirt"],
        preferredBottom: ["wide", "trouser", "cargo", "jean"],
        preferredLayer: ["blazer", "jacket", "oversized"],
        preferredShoe: ["sneaker", "loafer", "boot"],
        advice: "High-low tension: structured outerwear sharpens relaxed, expressive staples.",
    },
    "street+event": {
        name: "Avant-Garde Heritage",
        preferredTop: ["crop", "graphic", "blouse", "bodysuit"],
        preferredBottom: ["wide", "cargo", "skirt", "palazzo"],
        preferredLayer: ["jacket", "blazer", "coat"],
        preferredShoe: ["boot", "heel", "sneaker"],
        advice: "Play with Big-Small volume contrast and anchor the look with statement accessories.",
    },
    "street+casual": {
        name: "Street Heritage",
        preferredTop: ["tee", "hoodie", "crop", "sweatshirt"],
        preferredBottom: ["cargo", "baggy", "jean", "jogger", "skirt"],
        preferredLayer: ["jacket", "hoodie", "oversized"],
        preferredShoe: ["sneaker", "boot"],
        advice: "Intentional volume and contrast — ground relaxed silhouettes with crisp footwear.",
    },
    "street+date": {
        name: "Midnight Maven",
        preferredTop: ["satin", "crop", "bodysuit", "tee"],
        preferredBottom: ["jean", "skirt", "trouser", "cargo"],
        preferredLayer: ["jacket", "blazer"],
        preferredShoe: ["boot", "heel", "sneaker"],
        advice: "Edgy textures meet effortless confidence — use a statement belt or bold lip as your 10% pop.",
    },

    // SHARP & FORMAL
    "formal+work": {
        name: "The Executive",
        preferredTop: ["button", "dress shirt", "blouse", "turtleneck"],
        preferredBottom: ["slack", "trouser", "skirt", "chino"],
        preferredLayer: ["blazer", "suit", "trench", "coat"],
        preferredShoe: ["oxford", "loafer", "heel", "pump", "boot"],
        advice: "Crisp tailoring, a full tuck, and polished footwear command every boardroom.",
    },
    "formal+event": {
        name: "Sovereign Couture",
        preferredTop: ["silk", "satin", "blouse", "button"],
        preferredBottom: ["trouser", "skirt", "palazzo", "slack"],
        preferredLayer: ["blazer", "coat", "jacket"],
        preferredShoe: ["heel", "pump", "oxford", "loafer"],
        advice: "Regal poise: pair tailored structure with luminous Ewa glam and sculpted Gele.",
    },
    "formal+casual": {
        name: "Weekend Tailored",
        preferredTop: ["linen", "button", "polo", "knit"],
        preferredBottom: ["chino", "jean", "skirt", "trouser"],
        preferredLayer: ["blazer", "cardigan"],
        preferredShoe: ["loafer", "mule", "sneaker"],
        advice: "Off-duty polish — structured shoulders or loafers elevate even simple denim.",
    },
    "formal+date": {
        name: "Tailored Allure",
        preferredTop: ["button", "satin", "blouse", "turtleneck"],
        preferredBottom: ["jean", "trouser", "skirt"],
        preferredLayer: ["blazer", "coat"],
        preferredShoe: ["heel", "loafer", "boot", "oxford"],
        advice: "Classic high-low elegance: sharp tailoring softened for an unforgettable evening.",
    },
};

const GYM_FORMULA = {
    name: "Performance First",
    preferredTop: ["athletic", "tank", "tee", "crop"],
    preferredBottom: ["legging", "short", "jogger", "track", "sweatpant"],
    preferredLayer: ["hoodie", "sweatshirt", "jacket"],
    preferredShoe: ["sneaker", "runner", "trainer"],
    advice: "Breathable, movement-ready pieces layered cleanly for your commute to and from training.",
};

function pickBestByKeywords(candidates, keywords = []) {
    if (!candidates.length) return null;
    for (const kw of keywords) {
        const hit = candidates.find((c) => `${c.name} ${c.category}`.toLowerCase().includes(kw));
        if (hit) return hit;
    }
    return candidates[0];
}

// ── Color Harmony Engine (60-30-10 + Elevated Pairings) ──────────────────
function analyzeColors(items, itemColors) {
    const counts = {
        black: 0, white: 0, grey: 0, earth: 0, navy: 0,
        red: 0, blue: 0, yellow: 0, green: 0, orange: 0, purple: 0,
    };

    items.forEach((i) => {
        (itemColors[i.id] || []).forEach((c) => {
            if (counts[c] !== undefined) counts[c]++;
        });
    });

    const totalColors = Object.values(counts).reduce((a, b) => a + b, 0);

    // 1. Chocolate Brown + Ice Blue
    if (counts.earth > 0 && counts.blue > 0) {
        return {
            name: "Chocolate Brown & Ice Blue",
            primary: "#4A3222",
            secondary: "#B8D8EB",
            accent: "#FAF9F6",
            tip: "The 'it' pairing for a modern, expensive look. Keep 60% rich brown/earth, 30% crisp ice blue, and 10% metallic gold or cream accents.",
            accentSuggestion: "ice blue or champagne gold",
        };
    }

    // 2. Camel + Navy
    if (counts.earth > 0 && counts.navy > 0) {
        return {
            name: "Camel & Navy",
            primary: "#C19A6B",
            secondary: "#1B2A4A",
            accent: "#D4AF37",
            tip: "The gold standard for classic, Vogue-style elevation. Apply 60% navy or camel base, 30% contrast, and 10% gold hardware.",
            accentSuggestion: "warm gold & cognac",
        };
    }

    // 3. Chocolate Brown + Green or Yellow
    if (counts.earth > 0 && (counts.green > 0 || counts.yellow > 0)) {
        return {
            name: "Chocolate & Botanical Gold",
            primary: "#4A3222",
            secondary: counts.green > 0 ? "#4F6D45" : "#E3B23C",
            accent: "#F5EFE6",
            tip: "Earthy yet fresh. Ground your look in deep brown (60%) and let green or ochre yellow (30%) bring warmth.",
            accentSuggestion: "olive, ochre, or antique gold",
        };
    }

    // 4. Red Accents on Grey / Monochrome
    if (counts.grey > 0 || (counts.black > 0 && counts.white > 0 && totalColors <= 3)) {
        return {
            name: counts.grey > 0 ? "Monochrome Grey & Red Accent" : "Noir Monochrome & Scarlet Pop",
            primary: counts.grey > 0 ? "#7D8085" : "#1A1A1A",
            secondary: "#E6E4E0",
            accent: "#C81E2B",
            tip: "Use a single bold red item (lip, bag, or shoe — your 10% pop) to instantly ground and sharpen a monochrome grey or black/white look.",
            accentSuggestion: "bold crimson red (lip, bag, or heel)",
        };
    }

    // 5. Royal Haven Signature (Purple / Gold / Neutrals)
    if (counts.purple > 0 || counts.yellow > 0) {
        return {
            name: "Royal Lilac & Obsidian Gold",
            primary: "#1A1A1A",
            secondary: "#6E3B8A",
            accent: "#D4AF37",
            tip: "Apply the 60-30-10 Rule: 60% obsidian or cream base, 30% royal plum/lilac, and 10% brushed gold.",
            accentSuggestion: "brushed gold",
        };
    }

    // Default elevated neutral pairing
    return {
        name: "Camel & Navy (60-30-10)",
        primary: "#C19A6B",
        secondary: "#1B2A4A",
        accent: "#D4AF37",
        tip: "Apply the 60-30-10 Rule: 60% dominant neutral (white/beige/black), 30% secondary tone, and 10% intentional pop.",
        accentSuggestion: "gold or scarlet",
    };
}

// ── Ecosystem Cross-Sell Builder (Wura + Ewa Makeup + Gele + Accessories) ──
function buildEcosystemCurations({ event, vibe, weather, colorPalette, missingRole }) {
    const isWarm = weather.temp >= 22;
    const isCold = (weather.feels_like ?? weather.temp) < 12;

    // 1. Ewa Makeup Recommendation
    const makeupMap = {
        work: {
            title: "Soft Sculpt & Satin Skin",
            detail: colorPalette.name.includes("Red")
                ? "Velvet neutral eye with a signature Ewa crimson lip (your 10% pop)."
                : "Luminous skin finish, brushed brows, and warm caramel-nude lip.",
            href: "/services/details#makeup",
            cta: "Book Ewa Work Glam",
        },
        event: {
            title: "Royal Haven Full Editorial Glam",
            detail: "Soft-cut crease, gold-kissed inner corner, and long-wear radiant skin built for flash photography.",
            href: "/services/details#makeup",
            cta: "Book Event Glam",
        },
        date: {
            title: "Candlelit Soft Glam",
            detail: "Dewy bronze highlight, winged liner, and rosewood or berry lip to complement your palette.",
            href: "/services/details#makeup",
            cta: "Book Date Glam",
        },
        casual: {
            title: "No-Makeup Dewy Glow",
            detail: isWarm
                ? "Breathable SPF skin tint, cream blush, and glossed lip for effortless polish."
                : "Hydrating satin tint, groomed brow, and warm lip balm.",
            href: "/services/details#makeup",
            cta: "Explore Ewa Looks",
        },
        gym: {
            title: "Fresh Hydrated Prep",
            detail: "Sweat-resistant brow gel and SPF lip balm — post-workout Ewa refresh ready.",
            href: "/services/details#makeup",
            cta: "Explore Ewa Care",
        },
    };

    // 2. Matching Gele Recommendation
    const geleMap = {
        event: {
            title: "Sculpted Àṣọ-Òkè / Metallic Gele",
            detail: `Tie a structured architectural fan in ${colorPalette.accentSuggestion} to frame your face and anchor the Sandwich Rule.`,
            href: "/services/details#gele",
            cta: "Book Gele Tying",
        },
        date: {
            title: "Modern Pleated Auto-Gele",
            detail: "Sleek, low-profile pleated wrap that elevates evening tailoring without overwhelming your silhouette.",
            href: "/services/details#gele",
            cta: "Book Gele Styling",
        },
        work: {
            title: "Minimalist Crown Headwrap",
            detail: "For cultural Fridays or executive heritage days, choose a clean tonal wrap matching your shoe color.",
            href: "/services/details#gele",
            cta: "See Gele Styles",
        },
        casual: {
            title: "Effortless Silk Scarf Wrap",
            detail: "Lightweight twisted wrap echoing your top or shoe tone for an instant Third Piece lift.",
            href: "/services/details#gele",
            cta: "See Headwrap Artistry",
        },
    };

    // 3. Accessories & Complementary Piece
    let accessoryTitle = "Statement Belt & Sculptural Earrings";
    let accessoryDetail = "Use a textured leather belt for a 'Belt Break' at the waist and gold hoops to bring light to the face.";
    if (missingRole === "layer") {
        accessoryTitle = isCold ? "Tailored Wool Coat or Structured Blazer" : "Lightweight Third-Piece Blazer";
        accessoryDetail = "A sharp outer layer adds +2 Balance Points and turns separates into an intentional outfit.";
    } else if (missingRole === "shoes") {
        accessoryTitle = event === "work" || event === "event" ? "Pointed-Toe Heels or Leather Loafers" : "Clean Minimalist Sneakers or Loafers";
        accessoryDetail = "Anchor the Sandwich Rule by matching your shoe tone to your top, bag, or hair/Gele.";
    } else if (vibe === "street") {
        accessoryTitle = "Structured Crossbody & Layered Chains";
        accessoryDetail = "Breaks up oversized proportions and hits the 6–8 point visual balance sweet spot.";
    }

    return {
        makeup: makeupMap[event] || makeupMap.casual,
        gele: geleMap[event] || null,
        accessory: {
            title: accessoryTitle,
            detail: accessoryDetail,
            href: "/shop",
            cta: "Shop Wura Pieces",
        },
    };
}

export async function POST(request) {
    try {
        const {
            wardrobe_id,
            weather,
            event = "casual",
            vibe = "minimalist",
            gender = "unisex",
            itemColors = {},
            anchorItemId = null,
        } = await request.json();

        if (!wardrobe_id || !weather || !event) {
            return Response.json({ error: "Missing required fields" }, { status: 400 });
        }

        const effectiveTemp = weather.feels_like ?? weather.temp ?? 18;
        const tempSwing =
            weather.temp_max != null && weather.temp_min != null
                ? weather.temp_max - weather.temp_min
                : 0;
        const needsLayer =
            effectiveTemp < 16 ||
            weather.condition === "rain" ||
            weather.condition === "snow" ||
            tempSwing >= 8;

        const formulaKey = event === "gym" ? "gym" : `${vibe}+${event}`;
        const formula = event === "gym" ? GYM_FORMULA : (OUTFIT_FORMULAS[formulaKey] || OUTFIT_FORMULAS["minimalist+casual"]);

        // Fetch user's closet
        const { data, error: cErr } = await supabase
            .from("user_closets")
            .select("item_templates(id, name, category, image_url)")
            .eq("wardrobe_id", wardrobe_id);

        if (cErr) throw cErr;

        const userItems = (data || []).map((r) => r.item_templates).filter(Boolean);
        const classified = userItems.map((item) => ({ ...item, _meta: classifyItem(item) }));

        // Group closet items by styling role
        const tops = classified.filter((i) => i._meta.role === "top");
        const bottoms = classified.filter((i) => i._meta.role === "bottom");
        const shoes = classified.filter((i) => i._meta.role === "shoes");
        const layers = classified.filter((i) => i._meta.role === "layer");
        const fullPieces = classified.filter((i) => i._meta.role === "full");
        const accessories = classified.filter((i) => i._meta.role === "accessory");

        const matchedItems = [];
        const anchorItem = anchorItemId ? classified.find((i) => i.id === anchorItemId) : null;

        if (anchorItem) {
            matchedItems.push(anchorItem);
        }

        const hasRole = (role) => matchedItems.some((i) => i._meta.role === role);

        // If user anchored a dress/suit/jumpsuit, only add layer + shoes + accessory
        if (hasRole("full")) {
            if (needsLayer && !hasRole("layer")) {
                const l = pickBestByKeywords(layers, formula.preferredLayer);
                if (l) matchedItems.push(l);
            }
            if (!hasRole("shoes")) {
                const s = pickBestByKeywords(shoes, formula.preferredShoe);
                if (s) matchedItems.push(s);
            }
        } else {
            // Standard 3-piece + optional layer build
            if (!hasRole("top")) {
                const t = pickBestByKeywords(tops, formula.preferredTop);
                if (t) matchedItems.push(t);
                else if (fullPieces.length > 0) matchedItems.push(fullPieces[0]);
            }
            if (!hasRole("bottom") && !hasRole("full")) {
                const b = pickBestByKeywords(bottoms, formula.preferredBottom);
                if (b) matchedItems.push(b);
            }
            if (!hasRole("shoes")) {
                const s = pickBestByKeywords(shoes, formula.preferredShoe);
                if (s) matchedItems.push(s);
            }
            if ((needsLayer || event === "work" || event === "event") && !hasRole("layer")) {
                const l = pickBestByKeywords(layers, formula.preferredLayer);
                if (l) matchedItems.push(l);
            }
        }

        // Optional finishing accessory from closet if user has one
        if (accessories.length > 0 && !hasRole("accessory")) {
            matchedItems.push(accessories[0]);
        }

        // Failsafe if closet was sparse
        if (matchedItems.length === 0 && classified.length > 0) {
            matchedItems.push(...classified.slice(0, 3));
        }

        // Compute missing piece & capacity
        const requiredRoles = hasRole("full")
            ? (needsLayer ? ["full", "layer", "shoes"] : ["full", "shoes"])
            : (needsLayer ? ["top", "bottom", "shoes", "layer"] : ["top", "bottom", "shoes"]);

        const filledRoles = requiredRoles.filter((r) => matchedItems.some((i) => i._meta.role === r));
        const matchRate = Math.min(100, Math.round((filledRoles.length / requiredRoles.length) * 100));
        const missingRole = requiredRoles.find((r) => !matchedItems.some((i) => i._meta.role === r)) || null;

        const missingCategoryMap = {
            layer: effectiveTemp < 10 ? "trenchcoat" : "blazer",
            shoes: event === "work" || event === "event" ? "loafers" : "sneakers",
            bottom: event === "work" ? "trousers" : "slim_jeans",
            top: event === "work" ? "dress_shirt" : "linen_shirt",
            full: "dress",
        };
        const missingCategory = missingRole ? missingCategoryMap[missingRole] : null;

        // 3-3-3 Capsule Readiness check
        const capsuleStats = {
            tops: tops.length,
            bottoms: bottoms.length,
            shoes: shoes.length,
            possibleOutfits: Math.max(matchedItems.length > 0 ? 1 : 0, tops.length * bottoms.length * Math.max(1, shoes.length)),
            isReady: tops.length >= 3 && bottoms.length >= 3 && shoes.length >= 3,
        };

        // WooCommerce product lookup (best effort — never blocks response)
        let nudgeProduct = null;
        if (missingCategory) {
            const searchTerm = missingCategory.replace(/_/g, " ");
            try {
                const { data: products } = await woo.get("products", {
                    search: searchTerm,
                    status: "publish",
                    stock_status: "instock",
                    per_page: 1,
                });
                nudgeProduct = products?.[0] || null;
            } catch {
                // Silent fallback — ecosystem curations handle Wura/Ewa recommendations reliably
            }
        }

        const colorPalette = analyzeColors(matchedItems, itemColors);
        const { stylingTips, balanceScore } = buildProtocolChecklist({
            vibe,
            event,
            gender,
            matchedItems,
            weather,
            effectiveTemp,
            tempSwing,
            itemColors,
            colorPalette,
            capsuleStats,
        });

        const ecosystemCurations = buildEcosystemCurations({
            event,
            vibe,
            weather,
            colorPalette,
            missingRole,
        });

        // Strip internal _meta before returning
        const cleanItems = matchedItems.map(({ _meta, ...rest }) => rest);

        return Response.json({
            formulaName: formula.name,
            matchRate: isNaN(matchRate) ? 50 : matchRate,
            balanceScore,
            capsuleStats,
            matchedItems: cleanItems,
            missingCategory,
            missingRole,
            nudgeProduct,
            ecosystemCurations,
            stylistAdvice: formula.advice,
            stylingTips,
            colorPalette,
            reasoning: buildStrategicBreakdown(weather, event, cleanItems, missingCategory, formula, matchRate, balanceScore),
        });
    } catch (err) {
        console.error("[recommend]", err.message);
        return Response.json({ error: "Recommendation failed" }, { status: 500 });
    }
}

function buildProtocolChecklist({
    event,
    matchedItems,
    weather,
    effectiveTemp,
    tempSwing,
    itemColors,
    colorPalette,
    capsuleStats,
}) {
    const tips = [];

    // 0. Outfit Blueprint using exact user item colors
    const blueprintLines = matchedItems.map((item) => {
        const cols = itemColors[item.id] || [];
        const colorPrefix = cols.length > 0 ? `${cols[0].charAt(0).toUpperCase() + cols[0].slice(1)} ` : "";
        return `Wear your ${colorPrefix}<b>${item.name}</b>`;
    });
    if (blueprintLines.length > 0) {
        tips.push(`**Outfit Blueprint**: ${blueprintLines.join(" · ")}`);
    }

    const top = matchedItems.find((i) => i._meta.role === "top");
    const bottom = matchedItems.find((i) => i._meta.role === "bottom");
    const shoe = matchedItems.find((i) => i._meta.role === "shoes");
    const layer = matchedItems.find((i) => i._meta.role === "layer");
    const acc = matchedItems.find((i) => i._meta.role === "accessory");

    // 1. The Sandwich Rule
    if (top && shoe) {
        tips.push(
            `**The Sandwich Rule**: Echo the tone or vibe of your **${top.name}** in your **${shoe.name}** (or bag/Gele). That top-and-bottom bookend creates instant visual harmony.`
        );
    }

    // 2. The Third Piece Rule
    if (layer || acc) {
        const thirdPiece = layer || acc;
        tips.push(
            `**The Third Piece Rule**: Your **${thirdPiece.name}** elevates this from simply 'clothed' into an intentionally styled Royal Haven look.`
        );
    } else {
        tips.push(
            `**The Third Piece Rule**: Add a structured blazer, statement belt, or sculpted Gele to turn this two-piece base into a styled look.`
        );
    }

    // 3. Proportion Balance + Tucking & Belting
    const topSub = top?._meta.subType;
    const botSub = bottom?._meta.subType;
    if (topSub === "big_top" && (botSub === "straight_jeans" || botSub === "tailored_bottom")) {
        tips.push(
            `**Big-Small Proportion & French Tuck**: Balance your relaxed **${top.name}** with slim bottoms, using a **French Tuck** (front center only) to define your waist without bulk.`
        );
    } else if (topSub === "fitted_top" && (botSub === "wide_bottom" || botSub === "midi_skirt")) {
        tips.push(
            `**Small-Big Proportion & Full Tuck**: Do a **Full Tuck** with your fitted **${top.name}** into your **${bottom.name}** to elongate your legs and highlight the waistline.`
        );
    } else if (event === "work" || event === "event") {
        tips.push(
            `**Tucking & Belt Break**: Use a clean **Full Tuck** for sharp structure, and add a **Belt Break** at the waist if your top and bottom share the same color family.`
        );
    } else {
        tips.push(
            `**Tucking Technique**: Try a casual **French Tuck** at the front center to define your waistline effortlessly, or add a statement belt to break up monochrome tones.`
        );
    }

    // 4. Practical Shoe Pairings
    const shoeSub = shoe?._meta.subType;
    if (botSub === "midi_skirt") {
        tips.push(
            shoeSub === "sneaker"
                ? `**Midi + Sneakers Formula**: Your midi skirt with crisp sneakers hits the ultimate 'Elevated Casual' sweet spot.`
                : `**Midi Shoe Rule**: Pair midi skirts with **knee-high boots** (disappearing under the hem for a seamless vertical line) or crisp sneakers for Elevated Casual.`
        );
    } else if (botSub === "wide_bottom") {
        tips.push(
            `**Wide-Leg Shoe Rule**: Pair wide-leg silhouettes with a **pointed or elongated toe** (or sleek platform) so the hem drapes cleanly without looking stumpy.`
        );
    } else if (botSub === "straight_jeans") {
        tips.push(
            `**Denim Uniform**: Straight or slim-leg jeans with **loafers** is the most reliable formula for a 'Normal but Elevated' daily uniform.`
        );
    }

    // 5. Optimized 7-Point Balance Rule (target 6–8 visual points; exclude thermal base clutter)
    const rawPoints = matchedItems.reduce((sum, item) => sum + (item._meta.points || 1), 0);
    // Add +1 implicit polish point if Ewa lip/Gele accent is planned
    const balanceScore = Math.min(10, rawPoints);

    if (balanceScore < 6) {
        tips.push(
            `**7-Point Balance (${balanceScore}/7 pts — Sweet Spot 6–8)**: Clean foundation! Add 1 statement piece (+2 pts — bold Wura cuff, structured belt, Gele, or Ewa lip) to reach the 6–8 point sweet spot.`
        );
    } else if (balanceScore <= 8) {
        tips.push(
            `**7-Point Balance (${balanceScore}/7 pts — Sweet Spot 6–8)**: Balanced to perfection — neither under-styled nor visually overwhelming.`
        );
    } else {
        tips.push(
            `**7-Point Balance (${balanceScore}/7 pts)**: High-impact editorial energy. Keep jewelry minimal so one hero piece leads the outfit.`
        );
    }

    // 6. Color Protocol (60-30-10)
    tips.push(`**Color Protocol (${colorPalette.name})**: ${colorPalette.tip}`);

    // 7. 3-3-3 Capsule Progress
    if (!capsuleStats.isReady) {
        tips.push(
            `**The 3-3-3 Capsule Rule**: You currently unlock **${capsuleStats.possibleOutfits} look(s)**. Add at least **3 tops, 3 bottoms, and 3 shoes** to generate **27+ paralysis-free outfits**.`
        );
    } else {
        tips.push(
            `**3-3-3 Capsule Unlocked**: Your closet generates **${capsuleStats.possibleOutfits}+ intentional outfits** — zero closet paralysis.`
        );
    }

    // 8. Climate-Based Layering Intelligence
    if (effectiveTemp < 5) {
        tips.push(
            `**Cold-Weather Layering (${effectiveTemp}°C feels like)**: Layer discreet thermal basewear beneath your outfit so your tailored silhouette stays sharp without bulky layers.`
        );
    } else if (tempSwing >= 8) {
        tips.push(
            `**Temperature Swing (${weather.temp_min}°C → ${weather.temp_max}°C)**: A ${tempSwing}°C daily shift calls for a removable **Third Piece** (blazer or cardigan) you can drape or wear as temperatures move.`
        );
    }
    if (weather.condition === "rain" || weather.condition === "snow") {
        tips.push(
            `**Precipitation Protocol**: Expect ${weather.conditionLabel?.toLowerCase() || "wet conditions"} — prioritize weather-resistant boots or leather loafers over canvas, and carry a sleek trench or umbrella.`
        );
    } else if ((weather.windspeed ?? 0) >= 25) {
        tips.push(
            `**Wind Advisory (${weather.windspeed} km/h)**: Opt for structured tailoring and secure hair/Gele pinning to hold your silhouette in brisk winds.`
        );
    } else if (effectiveTemp >= 25 && (weather.humidity ?? 0) >= 65) {
        tips.push(
            `**Warm & Humid (${effectiveTemp}°C, ${weather.humidity}% humidity)**: Stick to breathable cotton, linen, or silk weaves and lighter 60% neutral tones.`
        );
    }

    return { stylingTips: tips, balanceScore };
}

function buildStrategicBreakdown(weather, event, matchedItems, missingCategory, formula, matchRate, balanceScore) {
    const temp = weather.temp;
    const condLabel = (weather.conditionLabel || weather.condition || "clear").toLowerCase();
    const occasionLabel = event === "event" ? "special event" : event;

    let summary = `Your **${formula.name}** blueprint is calibrated for **${temp}°C (${condLabel})** and a **${occasionLabel}** setting — scoring **${balanceScore}/7** on the Balance Scale. `;
    if (matchRate === 100 && matchedItems.length >= 3) {
        summary += `Your closet already covers every core layer (100% Match).`;
    } else if (missingCategory) {
        summary += `You're at **${matchRate}%** outfit readiness; adding a **${missingCategory.replace(/_/g, " ")}** completes the Third Piece architecture.`;
    }
    return summary;
}
