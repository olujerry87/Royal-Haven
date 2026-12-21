/**
 * POST /api/wardrobe/recommend
 * Body: { wardrobe_id, weather, event, vibe, gender, itemColors, anchorItemId }
 *
 * Uses silent stylist logic behind the scenes (color harmony, proportion balance,
 * shoe pairing, climate layering) and outputs clean, jargon-free, ready-to-wear
 * outfit combinations + plain-English weather & styling guidance + Royal Haven CTAs.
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

function classifyItem(item) {
    const cat = (item.category || "").toLowerCase();
    const name = (item.name || "").toLowerCase();
    const text = `${cat} ${name}`;

    // Check Bottoms BEFORE Shoes so "Bootcut jeans" never matches /boot/
    if (
        cat === "trousers" || cat === "jeans" || cat === "shorts" || cat === "skirt" ||
        /(jean|trouser|slack|chino|pant|jogger|legging|short|skirt|culotte|palazzo|wrapper)/.test(text)
    ) {
        let bottomType = "tailored_bottom";
        if (/midi skirt|maxi skirt|pleated skirt|skirt/.test(text)) bottomType = "midi_skirt";
        else if (/wide|palazzo|baggy|cargo|flare|bootcut|culotte/.test(text)) bottomType = "wide_bottom";
        else if (/straight|slim|skinny|jean|denim/.test(text)) bottomType = "straight_jeans";
        else if (/jogger|sweatpant|track|legging|short/.test(text)) bottomType = "casual_bottom";

        return { role: "bottom", subType: bottomType };
    }

    // Check Dress/Oxford Shirts BEFORE Shoes so "Oxford shirt" isn't matched by /oxford/
    if (/oxford shirt|dress shirt|button-down/.test(text)) {
        return { role: "top", subType: "fitted_top" };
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

        return { role: "shoes", subType: shoeType };
    }

    // Outerwear & Layers
    if (
        cat === "blazer" || cat === "coat" || cat === "jacket" || cat === "sweater" ||
        /(blazer|trench|coat|jacket|cardigan|hoodie|kimono|agbada|vest|overcoat)/.test(text)
    ) {
        const isWarmCoat = /overcoat|trench|parka|puffer|coat|wool/.test(text);
        return { role: "layer", subType: isWarmCoat ? "warm_coat" : "light_layer" };
    }

    // Full Silhouettes
    if (cat === "dress" || cat === "jumpsuit" || cat === "suit" || /(dress|gown|jumpsuit|romper|suit|kaftan|bubba)/.test(text)) {
        return { role: "full", subType: /midi|maxi|gown/.test(text) ? "midi_dress" : "full_piece" };
    }

    // Accessories & Headwear
    if (
        cat === "accessory" || cat === "hat" || cat === "scarf" ||
        /(belt|scarf|hat|cap|beanie|fedora|tie|bag|gele|headwrap|jewelry|necklace|durag)/.test(text)
    ) {
        return { role: "accessory", subType: "accent" };
    }

    // Tops
    const isOversizedTop = /oversized|boxy|sweater|knit|tunic|sweatshirt/.test(text);
    return { role: "top", subType: isOversizedTop ? "big_top" : "fitted_top" };
}

const OUTFIT_FORMULAS = {
    "minimalist+work": {
        name: "Sharp Office Edit",
        preferredTop: ["button", "shirt", "blouse", "turtleneck", "tee"],
        preferredBottom: ["slack", "trouser", "chino", "midi", "skirt"],
        preferredLayer: ["blazer", "overcoat", "trench", "cardigan"],
        preferredShoe: ["loafer", "heel", "pump", "oxford", "ankle"],
    },
    "minimalist+event": {
        name: "Modern Evening Edit",
        preferredTop: ["satin", "silk", "blouse", "turtleneck", "dress"],
        preferredBottom: ["trouser", "palazzo", "midi", "skirt", "slack"],
        preferredLayer: ["overcoat", "blazer", "coat", "jacket"],
        preferredShoe: ["heel", "pump", "stiletto", "loafer", "boot"],
    },
    "minimalist+casual": {
        name: "Effortless Everyday",
        preferredTop: ["tee", "shirt", "knit", "sweater"],
        preferredBottom: ["jean", "chino", "skirt", "trouser"],
        preferredLayer: ["cardigan", "jacket", "overcoat", "blazer"],
        preferredShoe: ["loafer", "sneaker", "flat"],
    },
    "minimalist+date": {
        name: "Soft & Polished",
        preferredTop: ["linen", "blouse", "satin", "knit", "shirt"],
        preferredBottom: ["skirt", "jean", "chino", "trouser"],
        preferredLayer: ["blazer", "overcoat", "cardigan", "coat"],
        preferredShoe: ["heel", "loafer", "boot", "mule"],
    },
    "street+work": {
        name: "Creative Studio",
        preferredTop: ["tee", "turtleneck", "shirt"],
        preferredBottom: ["wide", "trouser", "cargo", "jean"],
        preferredLayer: ["blazer", "jacket", "overcoat"],
        preferredShoe: ["sneaker", "loafer", "boot"],
    },
    "street+event": {
        name: "Modern Heritage",
        preferredTop: ["crop", "graphic", "blouse", "bodysuit", "shirt"],
        preferredBottom: ["wide", "cargo", "skirt", "palazzo", "chino"],
        preferredLayer: ["overcoat", "jacket", "blazer", "coat"],
        preferredShoe: ["boot", "heel", "loafer", "sneaker"],
    },
    "street+casual": {
        name: "Elevated Street",
        preferredTop: ["tee", "hoodie", "crop", "sweatshirt"],
        preferredBottom: ["cargo", "baggy", "jean", "jogger", "skirt"],
        preferredLayer: ["jacket", "hoodie", "overcoat"],
        preferredShoe: ["sneaker", "boot"],
    },
    "street+date": {
        name: "After-Hours Edge",
        preferredTop: ["satin", "crop", "bodysuit", "tee"],
        preferredBottom: ["jean", "skirt", "trouser", "cargo"],
        preferredLayer: ["jacket", "blazer", "overcoat"],
        preferredShoe: ["boot", "heel", "sneaker"],
    },
    "formal+work": {
        name: "Executive Tailoring",
        preferredTop: ["button", "dress shirt", "blouse", "turtleneck"],
        preferredBottom: ["slack", "trouser", "skirt", "chino"],
        preferredLayer: ["blazer", "suit", "overcoat", "trench"],
        preferredShoe: ["oxford", "loafer", "heel", "pump", "boot"],
    },
    "formal+event": {
        name: "Royal Occasion",
        preferredTop: ["silk", "satin", "blouse", "button"],
        preferredBottom: ["trouser", "skirt", "palazzo", "slack"],
        preferredLayer: ["overcoat", "blazer", "coat", "jacket"],
        preferredShoe: ["heel", "pump", "oxford", "loafer"],
    },
    "formal+casual": {
        name: "Weekend Tailored",
        preferredTop: ["linen", "button", "polo", "knit"],
        preferredBottom: ["chino", "jean", "skirt", "trouser"],
        preferredLayer: ["blazer", "cardigan", "overcoat"],
        preferredShoe: ["loafer", "mule", "sneaker"],
    },
    "formal+date": {
        name: "Classic Evening",
        preferredTop: ["button", "satin", "blouse", "turtleneck"],
        preferredBottom: ["jean", "trouser", "skirt"],
        preferredLayer: ["blazer", "overcoat", "coat"],
        preferredShoe: ["heel", "loafer", "boot", "oxford"],
    },
};

const GYM_FORMULA = {
    name: "Active & Ready",
    preferredTop: ["athletic", "tank", "tee", "crop"],
    preferredBottom: ["legging", "short", "jogger", "track", "sweatpant"],
    preferredLayer: ["hoodie", "sweatshirt", "jacket"],
    preferredShoe: ["sneaker", "runner", "trainer"],
};

function pickBestByKeywords(candidates, keywords = [], excludeIds = new Set()) {
    const pool = candidates.filter((c) => !excludeIds.has(c.id));
    if (!pool.length) return null;
    for (const kw of keywords) {
        const hit = pool.find((c) => `${c.name} ${c.category}`.toLowerCase().includes(kw));
        if (hit) return hit;
    }
    return pool[0];
}

function buildWeatherGuidance(weather) {
    const temp = weather.temp ?? 18;
    const feels = weather.feels_like ?? temp;
    const cond = weather.condition || "clear";
    const swing = weather.temp_max != null && weather.temp_min != null ? weather.temp_max - weather.temp_min : 0;

    if (cond === "snow" || feels <= 4) {
        return {
            badge: "Winter Layering",
            text: `It feels like ${feels}°C (${weather.conditionLabel?.toLowerCase() || "cold"}). Top your look with a warm overcoat or puffer, wear closed-toe boots or loafers, and add a light thermal layer underneath.`,
        };
    }
    if (cond === "rain") {
        return {
            badge: "Rain-Ready",
            text: `Wet weather in the forecast (${temp}°C). Swap delicate shoes for leather boots or loafers, add a trench or water-resistant jacket, and pack an umbrella.`,
        };
    }
    if (feels < 14) {
        return {
            badge: "Cool Weather Layer",
            text: `At ${temp}°C (feels like ${feels}°C), add a structured blazer, cardigan, or light coat you can easily take off indoors.`,
        };
    }
    if (swing >= 8) {
        return {
            badge: "Day-to-Night Layer",
            text: `Temperatures swing from ${weather.temp_min}°C to ${weather.temp_max}°C today — bring a light blazer or jacket for the cooler hours.`,
        };
    }
    if (temp >= 23 && cond === "clear") {
        return {
            badge: "Warm & Sunny",
            text: `It's ${temp}°C and sunny — keep layers minimal, choose breathable cotton or linen, and don't forget your sunglasses.`,
        };
    }
    return {
        badge: "Comfortable Climate",
        text: `Mild ${temp}°C weather (${weather.conditionLabel?.toLowerCase() || "clear"}) — light layering keeps you comfortable all day.`,
    };
}

function buildPlainHowToWear(items, weather, event) {
    const tips = [];
    const top = items.find((i) => i._meta.role === "top");
    const bottom = items.find((i) => i._meta.role === "bottom");
    const shoe = items.find((i) => i._meta.role === "shoes");
    const layer = items.find((i) => i._meta.role === "layer");

    if (top && bottom) {
        if (top._meta.subType === "big_top" && bottom._meta.subType !== "wide_bottom") {
            tips.push(`Tuck just the front center of your ${top.name.toLowerCase()} into your ${bottom.name.toLowerCase()} for an effortless, tailored waistline.`);
        } else if (event === "work" || event === "event") {
            tips.push(`Wear your ${top.name.toLowerCase()} tucked cleanly into your ${bottom.name.toLowerCase()} and finish with a slim belt.`);
        } else {
            tips.push(`Pair your ${top.name.toLowerCase()} with your ${bottom.name.toLowerCase()} for clean, balanced proportions.`);
        }
    }

    if (bottom?._meta.subType === "wide_bottom" && shoe) {
        tips.push(`Your ${shoe.name.toLowerCase()} keeps the wide-leg hem looking long and sharp.`);
    } else if (bottom?._meta.subType === "midi_skirt" && shoe) {
        tips.push(`Pairing a skirt with ${shoe.name.toLowerCase()} creates a clean, elongated line.`);
    } else if (top && shoe) {
        tips.push(`Tie the look together by echoing the tone of your ${top.name.toLowerCase()} in your ${shoe.name.toLowerCase()} or bag.`);
    }

    if (layer) {
        tips.push(`Throw on your ${layer.name.toLowerCase()} as your finishing layer to pull the whole outfit together.`);
    } else if ((weather.feels_like ?? weather.temp ?? 18) < 15) {
        tips.push(`Add a blazer, cardigan, or overcoat to stay warm and give the outfit extra polish.`);
    }

    return tips;
}

function buildEcosystemCurations({ event, weather, missingRole }) {
    const isCold = (weather.feels_like ?? weather.temp ?? 18) < 12;

    const makeupMap = {
        work: {
            title: "Soft Sculpt & Satin Skin",
            detail: "Natural luminous skin, brushed brows, and a warm neutral or classic red lip.",
            href: "/services/details#makeup",
            cta: "Book Work Glam",
        },
        event: {
            title: "Royal Haven Editorial Glam",
            detail: "Radiant long-wear finish with soft gold accents made for evening lighting.",
            href: "/services/details#makeup",
            cta: "Book Event Glam",
        },
        date: {
            title: "Candlelit Soft Glam",
            detail: "Dewy bronze glow, clean winged liner, and a rich rosewood lip.",
            href: "/services/details#makeup",
            cta: "Book Date Glam",
        },
        casual: {
            title: "Fresh Everyday Glow",
            detail: "Breathable skin tint, cream blush, and a hydrated gloss finish.",
            href: "/services/details#makeup",
            cta: "Explore Ewa Makeup",
        },
        gym: {
            title: "Fresh Skin Prep",
            detail: "Sweat-resistant brow gel and hydrating SPF lip care.",
            href: "/services/details#makeup",
            cta: "Explore Ewa Care",
        },
    };

    const geleMap = {
        event: {
            title: "Sculpted Àṣọ-Òkè Gele",
            detail: "Pair your outfit with a structured metallic or tonal Gele for instant regal presence.",
            href: "/services/details#gele",
            cta: "Book Gele Tying",
        },
        date: {
            title: "Modern Pleated Auto-Gele",
            detail: "A sleek, low-profile pleated wrap that elevates evening attire.",
            href: "/services/details#gele",
            cta: "Book Gele Styling",
        },
        work: {
            title: "Minimalist Crown Headwrap",
            detail: "A clean tonal wrap that matches your shoes or blazer for heritage workdays.",
            href: "/services/details#gele",
            cta: "Explore Gele Styles",
        },
        casual: {
            title: "Silk Scarf Wrap",
            detail: "Lightweight twisted wrap to tie your top and accessories together.",
            href: "/services/details#gele",
            cta: "Explore Headwraps",
        },
    };

    let missingUpgradeTitle = "Wura Statement Layer or Belt";
    let missingUpgradeDetail = "Elevate your daily rotation with a tailored Royal Haven outer piece or accessory.";
    if (missingRole === "layer") {
        missingUpgradeTitle = isCold ? "Tailored Overcoat or Trench" : "Structured Wura Blazer";
        missingUpgradeDetail = "Your outfit is missing an outer layer — add a sharp coat or blazer to complete the look.";
    } else if (missingRole === "shoes") {
        missingUpgradeTitle = event === "work" || event === "event" ? "Leather Loafers or Pointed Heels" : "Clean Everyday Sneakers";
        missingUpgradeDetail = "Finish this outfit with crisp footwear that anchors your silhouette.";
    }

    return {
        accessory: {
            title: missingUpgradeTitle,
            detail: missingUpgradeDetail,
            href: "/shop",
            cta: "Shop Wura Collection",
        },
        makeup: makeupMap[event] || makeupMap.casual,
        gele: geleMap[event] || null,
    };
}

export async function POST(request) {
    try {
        const {
            wardrobe_id,
            weather,
            event = "casual",
            vibe = "minimalist",
            itemColors = {},
        } = await request.json();

        if (!wardrobe_id || !weather || !event) {
            return Response.json({ error: "Missing required fields" }, { status: 400 });
        }

        const effectiveTemp = weather.feels_like ?? weather.temp ?? 18;
        const tempSwing = weather.temp_max != null && weather.temp_min != null ? weather.temp_max - weather.temp_min : 0;
        const needsLayer = effectiveTemp < 16 || weather.condition === "rain" || weather.condition === "snow" || tempSwing >= 8;

        const formulaKey = event === "gym" ? "gym" : `${vibe}+${event}`;
        const formula = event === "gym" ? GYM_FORMULA : (OUTFIT_FORMULAS[formulaKey] || OUTFIT_FORMULAS["minimalist+casual"]);

        const { data, error: cErr } = await supabase
            .from("user_closets")
            .select("item_templates(id, name, category, image_url)")
            .eq("wardrobe_id", wardrobe_id);

        if (cErr) throw cErr;

        const userItems = (data || []).map((r) => r.item_templates).filter(Boolean);
        const classified = userItems.map((item) => ({ ...item, _meta: classifyItem(item) }));

        const tops = classified.filter((i) => i._meta.role === "top");
        const bottoms = classified.filter((i) => i._meta.role === "bottom");
        const shoes = classified.filter((i) => i._meta.role === "shoes");
        const layers = classified.filter((i) => i._meta.role === "layer");
        const fullPieces = classified.filter((i) => i._meta.role === "full");
        const accessories = classified.filter((i) => i._meta.role === "accessory");

        // Primary Outfit
        const primaryItems = [];
        const top1 = pickBestByKeywords(tops, formula.preferredTop);
        const bot1 = pickBestByKeywords(bottoms, formula.preferredBottom);
        const shoe1 = pickBestByKeywords(shoes, formula.preferredShoe);
        const layer1 = (needsLayer || event === "work" || event === "event")
            ? pickBestByKeywords(layers, effectiveTemp < 8 ? ["overcoat", "coat", "trench", "puffer", ...formula.preferredLayer] : formula.preferredLayer)
            : null;

        if (top1) primaryItems.push(top1);
        else if (fullPieces[0]) primaryItems.push(fullPieces[0]);
        if (bot1 && !primaryItems.some((i) => i._meta.role === "full")) primaryItems.push(bot1);
        if (shoe1) primaryItems.push(shoe1);
        if (layer1) primaryItems.push(layer1);
        if (accessories[0]) primaryItems.push(accessories[0]);

        if (primaryItems.length === 0 && classified.length > 0) {
            primaryItems.push(...classified.slice(0, 3));
        }

        // Alternate Outfit Combo (if user owns extra pieces!)
        const usedIds = new Set(primaryItems.map((i) => i.id));
        const altTop = pickBestByKeywords(tops, formula.preferredTop, usedIds) || top1;
        const altBot = pickBestByKeywords(bottoms, formula.preferredBottom, usedIds) || bot1;
        const altShoe = pickBestByKeywords(shoes, formula.preferredShoe, usedIds) || shoe1;
        const altCandidate = [altTop, altBot, altShoe, layer1].filter(Boolean);
        const hasDifferentAlt = altCandidate.some((i) => !usedIds.has(i.id)) && altCandidate.length >= 2;

        const requiredRoles = needsLayer ? ["top", "bottom", "shoes", "layer"] : ["top", "bottom", "shoes"];
        const missingRole = requiredRoles.find((r) => !primaryItems.some((i) => i._meta.role === r)) || null;
        const missingCategoryMap = {
            layer: effectiveTemp < 10 ? "trenchcoat" : "blazer",
            shoes: event === "work" || event === "event" ? "loafers" : "sneakers",
            bottom: event === "work" ? "trousers" : "slim_jeans",
            top: event === "work" ? "dress_shirt" : "linen_shirt",
        };
        const missingCategory = missingRole ? missingCategoryMap[missingRole] : null;

        let nudgeProduct = null;
        if (missingCategory) {
            try {
                const { data: products } = await woo.get("products", {
                    search: missingCategory.replace(/_/g, " "),
                    status: "publish",
                    stock_status: "instock",
                    per_page: 1,
                });
                nudgeProduct = products?.[0] || null;
            } catch {
                // Silent fallback
            }
        }

        const attachColor = (item) => {
            const { _meta, ...rest } = item;
            const cols = itemColors[item.id] || [];
            return { ...rest, colorLabel: cols[0] ? cols[0].charAt(0).toUpperCase() + cols[0].slice(1) : null };
        };

        return Response.json({
            formulaName: formula.name,
            matchedItems: primaryItems.map(attachColor),
            alternateItems: hasDifferentAlt ? altCandidate.map(attachColor) : [],
            weatherGuidance: buildWeatherGuidance(weather),
            howToWear: buildPlainHowToWear(primaryItems, weather, event),
            missingCategory,
            nudgeProduct,
            ecosystemCurations: buildEcosystemCurations({ event, weather, missingRole }),
        });
    } catch (err) {
        console.error("[recommend]", err.message);
        return Response.json({ error: "Recommendation failed" }, { status: 500 });
    }
}
