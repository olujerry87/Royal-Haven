/**
 * POST /api/wardrobe/recommend
 * Body: { wardrobe_id, weather, event, vibe, itemColors }
 *
 * Generates 2–3 distinct, weather-safe, ready-to-wear outfit combinations
 * strictly from the user's selected closet items & multi-select color tone families.
 * Every "Why This Works" note and "How to Wear It" tip is 100% locked to the exact
 * items rendered in that outfit's cards.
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

const TONE_LABELS = {
    black_charcoal: "Black & Charcoal",
    white_cream: "White & Cream",
    earth_neutrals: "Earth & Neutrals",
    blues_denim: "Blues & Denim",
    warm_bold: "Warm & Bold",
    cool_jewel: "Cool & Jewel",
};

function isSummerItem(item) {
    const text = `${item.category || ""} ${item.name || ""}`.toLowerCase();
    return /(muscle tank|tank top|singlet|camisole|bralette|bustier|crop top|cycling short|short|sandal|slide|flip|espadrille)/.test(text);
}

function isWarmWinterItem(item) {
    const text = `${item.category || ""} ${item.name || ""}`.toLowerCase();
    return /(overcoat|trench|parka|puffer|coat|wool|flannel|denim shirt|turtleneck|sweater|knit|hoodie|sweatshirt|boot|loafer|oxford)/.test(text);
}

function classifyItem(item) {
    const cat = (item.category || "").toLowerCase();
    const name = (item.name || "").toLowerCase();
    const text = `${cat} ${name}`;

    // Check Dress/Oxford Shirts BEFORE Shoes
    if (/oxford shirt|dress shirt|button-down|button down|denim shirt|flannel/.test(text)) {
        return { role: "top", subType: "structured_top" };
    }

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

    const isOversizedTop = /oversized|boxy|sweater|knit|tunic|sweatshirt/.test(text);
    return { role: "top", subType: isOversizedTop ? "big_top" : "fitted_top" };
}

const OUTFIT_FORMULAS = {
    "minimalist+work": {
        name: "Sharp Office Edit",
        preferredTop: ["button", "oxford", "blouse", "turtleneck", "tee"],
        preferredBottom: ["slack", "trouser", "chino", "midi", "skirt"],
        preferredLayer: ["blazer", "overcoat", "trench", "cardigan"],
        preferredShoe: ["loafer", "heel", "pump", "oxford", "ankle"],
    },
    "minimalist+event": {
        name: "Modern Evening Edit",
        preferredTop: ["satin", "silk", "blouse", "turtleneck", "denim shirt", "button"],
        preferredBottom: ["trouser", "chino", "palazzo", "midi", "skirt", "slack"],
        preferredLayer: ["overcoat", "blazer", "coat", "jacket"],
        preferredShoe: ["heel", "pump", "stiletto", "loafer", "boot"],
    },
    "minimalist+casual": {
        name: "Effortless Everyday",
        preferredTop: ["tee", "shirt", "knit", "sweater", "flannel"],
        preferredBottom: ["jean", "chino", "skirt", "trouser"],
        preferredLayer: ["cardigan", "jacket", "overcoat", "blazer"],
        preferredShoe: ["loafer", "sneaker", "flat", "boot"],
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
        preferredTop: ["tee", "turtleneck", "shirt", "denim"],
        preferredBottom: ["wide", "trouser", "chino", "cargo", "jean"],
        preferredLayer: ["blazer", "jacket", "overcoat"],
        preferredShoe: ["sneaker", "loafer", "boot"],
    },
    "street+event": {
        name: "Modern Heritage",
        preferredTop: ["blouse", "denim shirt", "button", "turtleneck", "shirt"],
        preferredBottom: ["chino", "wide", "cargo", "skirt", "palazzo"],
        preferredLayer: ["overcoat", "jacket", "blazer", "coat"],
        preferredShoe: ["loafer", "boot", "heel", "sneaker"],
    },
    "street+casual": {
        name: "Elevated Street",
        preferredTop: ["tee", "hoodie", "flannel", "denim", "sweatshirt"],
        preferredBottom: ["cargo", "baggy", "jean", "jogger", "chino"],
        preferredLayer: ["jacket", "hoodie", "overcoat"],
        preferredShoe: ["sneaker", "boot", "loafer"],
    },
    "street+date": {
        name: "After-Hours Edge",
        preferredTop: ["satin", "denim", "button", "tee"],
        preferredBottom: ["jean", "skirt", "trouser", "chino", "cargo"],
        preferredLayer: ["jacket", "blazer", "overcoat"],
        preferredShoe: ["boot", "heel", "loafer", "sneaker"],
    },
    "formal+work": {
        name: "Executive Tailoring",
        preferredTop: ["button", "oxford", "dress shirt", "blouse", "turtleneck"],
        preferredBottom: ["slack", "trouser", "skirt", "chino"],
        preferredLayer: ["blazer", "suit", "overcoat", "trench"],
        preferredShoe: ["oxford", "loafer", "heel", "pump", "boot"],
    },
    "formal+event": {
        name: "Royal Occasion",
        preferredTop: ["silk", "satin", "blouse", "button", "oxford"],
        preferredBottom: ["trouser", "skirt", "palazzo", "slack", "chino"],
        preferredLayer: ["overcoat", "blazer", "coat", "jacket"],
        preferredShoe: ["heel", "pump", "oxford", "loafer"],
    },
    "formal+casual": {
        name: "Weekend Tailored",
        preferredTop: ["linen", "button", "oxford", "polo", "knit"],
        preferredBottom: ["chino", "jean", "skirt", "trouser"],
        preferredLayer: ["blazer", "cardigan", "overcoat"],
        preferredShoe: ["loafer", "mule", "sneaker"],
    },
    "formal+date": {
        name: "Classic Evening",
        preferredTop: ["button", "oxford", "satin", "blouse", "turtleneck"],
        preferredBottom: ["jean", "trouser", "chino", "skirt"],
        preferredLayer: ["blazer", "overcoat", "coat"],
        preferredShoe: ["heel", "loafer", "boot", "oxford"],
    },
};

const GYM_FORMULA = {
    name: "Active & Ready",
    preferredTop: ["athletic", "moisture", "compression", "tee", "tank"],
    preferredBottom: ["legging", "jogger", "track", "sweatpant", "short"],
    preferredLayer: ["hoodie", "sweatshirt", "jacket"],
    preferredShoe: ["sneaker", "runner", "trainer"],
};

function expandWithColors(items, itemColors) {
    const expanded = [];
    items.forEach((item) => {
        const cols = itemColors[item.id] || [];
        if (cols.length === 0) {
            expanded.push({ ...item, variantKey: `${item.id}`, colorId: null, colorLabel: null });
        } else {
            cols.forEach((cId) => {
                expanded.push({
                    ...item,
                    variantKey: `${item.id}:${cId}`,
                    colorId: cId,
                    colorLabel: TONE_LABELS[cId] || cId,
                });
            });
        }
    });
    return expanded;
}

function pickCandidate(pool, keywords = [], usedVariantKeys = new Set(), preferWarm = false) {
    if (!pool.length) return null;

    // Sort pool: unused variants first, then warm items if cold
    const sorted = [...pool].sort((a, b) => {
        const aUsed = usedVariantKeys.has(a.variantKey) ? 1 : 0;
        const bUsed = usedVariantKeys.has(b.variantKey) ? 1 : 0;
        if (aUsed !== bUsed) return aUsed - bUsed;

        if (preferWarm) {
            const aWarm = isWarmWinterItem(a) ? 0 : 1;
            const bWarm = isWarmWinterItem(b) ? 0 : 1;
            if (aWarm !== bWarm) return aWarm - bWarm;
        }
        return 0;
    });

    // Prefer keyword match among unused items first
    const unused = sorted.filter((c) => !usedVariantKeys.has(c.variantKey));
    const searchPool = unused.length > 0 ? unused : sorted;

    for (const kw of keywords) {
        const hit = searchPool.find((c) => `${c.name} ${c.category}`.toLowerCase().includes(kw));
        if (hit) return hit;
    }
    return searchPool[0];
}

function formatPieceName(item) {
    const name = item.name.toLowerCase();
    return item.colorLabel ? `${item.colorLabel.toLowerCase()} ${name}` : name;
}

// Strictly locked to the exact items in THIS outfit — never mentions anything not in `items`
function buildItemLockedCopy(items, weather, event, vibe) {
    const temp = weather.feels_like ?? weather.temp ?? 18;
    const occasionWord = event === "event" ? "special event" : event === "gym" ? "active session" : event;
    const vibeLabel = vibe === "street" ? "street-heritage" : vibe === "formal" ? "tailored" : "clean minimal";

    const top = items.find((i) => i._meta.role === "top");
    const bottom = items.find((i) => i._meta.role === "bottom");
    const shoe = items.find((i) => i._meta.role === "shoes");
    const layer = items.find((i) => i._meta.role === "layer");
    const acc = items.find((i) => i._meta.role === "accessory");
    const full = items.find((i) => i._meta.role === "full");

    // 1. "Why This Works" 1-2 sentence punchy summary
    let whyItWorks = "";
    if (full && layer && shoe) {
        whyItWorks = `Your ${formatPieceName(full)} layered under the ${formatPieceName(layer)} keeps you comfortable for ${temp}°C weather, while the ${formatPieceName(shoe)} ground the ${vibeLabel} look for your ${occasionWord}.`;
    } else if (top && bottom && layer && shoe) {
        whyItWorks = `The ${formatPieceName(top)} and ${formatPieceName(layer)} lock in comfort for ${temp}°C weather, while the ${formatPieceName(bottom)} and ${formatPieceName(shoe)} keep your silhouette sharp for a ${occasionWord}.`;
    } else if (top && bottom && shoe) {
        whyItWorks = `Pairing your ${formatPieceName(top)} with ${formatPieceName(bottom)} and ${formatPieceName(shoe)} delivers an effortless ${vibeLabel} look calibrated for ${temp}°C ${occasionWord} plans.`;
    } else {
        const names = items.map(formatPieceName).join(", ");
        whyItWorks = `This ${names} combination is tailored to your ${temp}°C forecast and ${occasionWord} plans.`;
    }

    // 2. 100% item-locked "How to Wear It" bullets
    const howToWear = [];
    if (top && bottom) {
        if (top._meta.subType === "big_top" && bottom._meta.subType !== "wide_bottom") {
            howToWear.push(`Tuck just the front center of your ${formatPieceName(top)} into your ${formatPieceName(bottom)} to define your waist without adding bulk.`);
        } else if (event === "work" || event === "event") {
            howToWear.push(`Wear your ${formatPieceName(top)} tucked cleanly into your ${formatPieceName(bottom)} for a sharp, intentional line.`);
        } else {
            howToWear.push(`Pair your ${formatPieceName(top)} with your ${formatPieceName(bottom)} for clean, balanced proportions.`);
        }
    }
    if (top && shoe) {
        howToWear.push(`Tie the outfit together by matching the mood of your ${formatPieceName(top)} with your ${formatPieceName(shoe)}.`);
    } else if (bottom && shoe) {
        howToWear.push(`Anchor your ${formatPieceName(bottom)} cleanly with your ${formatPieceName(shoe)}.`);
    }
    if (layer) {
        howToWear.push(`Finish with your ${formatPieceName(layer)} on top${temp < 10 ? " to lock in warmth" : " for effortless structure"}.`);
    }
    if (acc) {
        howToWear.push(`Complete the look with your ${formatPieceName(acc)} as the signature finishing detail.`);
    }

    return { whyItWorks, howToWear };
}

function buildWeatherGuidance(weather) {
    const temp = weather.temp ?? 18;
    const feels = weather.feels_like ?? temp;
    const cond = weather.condition || "clear";
    const swing = weather.temp_max != null && weather.temp_min != null ? weather.temp_max - weather.temp_min : 0;

    if (cond === "snow" || feels < 5) {
        return {
            badge: "Winter Layering",
            text: `It feels like ${feels}°C (${weather.conditionLabel?.toLowerCase() || "cold"}). Summer tanks and shorts are filtered out — wear closed-toe shoes, a warm coat or knit layer, and a light thermal base underneath.`,
        };
    }
    if (cond === "rain") {
        return {
            badge: "Rain-Ready",
            text: `Wet weather in the forecast (${temp}°C). Stick to closed leather footwear, top with a coat or jacket, and pack an umbrella.`,
        };
    }
    if (feels < 14) {
        return {
            badge: "Cool Weather Layer",
            text: `At ${temp}°C (feels like ${feels}°C), add a blazer, cardigan, or light coat you can easily layer indoors and out.`,
        };
    }
    if (swing >= 8) {
        return {
            badge: "Day-to-Night Layer",
            text: `Temperatures swing from ${weather.temp_min}°C to ${weather.temp_max}°C today — bring a removable jacket or blazer for the cooler hours.`,
        };
    }
    if (temp >= 23 && cond === "clear") {
        return {
            badge: "Warm & Sunny",
            text: `It's ${temp}°C and sunny — keep layers light, choose breathable fabrics, and pack sunglasses.`,
        };
    }
    return {
        badge: "Comfortable Climate",
        text: `Mild ${temp}°C weather (${weather.conditionLabel?.toLowerCase() || "clear"}) — light layering keeps you comfortable all day.`,
    };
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
        const isFreezingOrCold = effectiveTemp < 5;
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

        // Weather guardrail: in freezing/cold weather (< 5°C), filter out summer items per role if non-summer items exist
        const filterForWeather = (arr) => {
            if (!isFreezingOrCold) return arr;
            const coldSafe = arr.filter((i) => !isSummerItem(i));
            return coldSafe.length > 0 ? coldSafe : arr;
        };

        const tops = expandWithColors(filterForWeather(classified.filter((i) => i._meta.role === "top")), itemColors);
        const bottoms = expandWithColors(filterForWeather(classified.filter((i) => i._meta.role === "bottom")), itemColors);
        const shoes = expandWithColors(filterForWeather(classified.filter((i) => i._meta.role === "shoes")), itemColors);
        const layers = expandWithColors(classified.filter((i) => i._meta.role === "layer"), itemColors);
        const fullPieces = expandWithColors(filterForWeather(classified.filter((i) => i._meta.role === "full")), itemColors);
        const accessories = expandWithColors(classified.filter((i) => i._meta.role === "accessory"), itemColors);

        const usedVariantKeys = new Set();
        const outfits = [];
        const headerTags = [
            isFreezingOrCold ? "BEST FOR COLD WEATHER" : "BEST FOR THE WEATHER",
            `${event.toUpperCase()} READY`,
            "EFFORTLESS ROTATION",
        ];

        const layerKeywords = effectiveTemp < 8
            ? ["overcoat", "coat", "trench", "puffer", ...formula.preferredLayer]
            : formula.preferredLayer;

        // Build up to 3 distinct outfit combinations
        for (let idx = 0; idx < 3; idx++) {
            const combo = [];
            const t = pickCandidate(tops, formula.preferredTop, usedVariantKeys, isFreezingOrCold);
            const b = pickCandidate(bottoms, formula.preferredBottom, usedVariantKeys, isFreezingOrCold);
            const s = pickCandidate(shoes, formula.preferredShoe, usedVariantKeys, isFreezingOrCold);
            const l = (needsLayer || event === "work" || event === "event")
                ? pickCandidate(layers, layerKeywords, usedVariantKeys, isFreezingOrCold)
                : null;
            const a = idx === 0 && accessories.length > 0 ? accessories[0] : pickCandidate(accessories, [], usedVariantKeys);

            if (t) combo.push(t);
            else if (fullPieces.length > 0) combo.push(pickCandidate(fullPieces, [], usedVariantKeys, isFreezingOrCold));
            if (b && !combo.some((i) => i._meta.role === "full")) combo.push(b);
            if (s) combo.push(s);
            if (l) combo.push(l);
            if (a && idx !== 1) combo.push(a);

            if (combo.length === 0) break;

            const sig = combo.map((c) => c.variantKey).sort().join("|");
            const isDuplicate = outfits.some((o) => o._sig === sig);

            if (!isDuplicate) {
                combo.forEach((c) => usedVariantKeys.add(c.variantKey));
                const { whyItWorks, howToWear } = buildItemLockedCopy(combo, weather, event, vibe);
                outfits.push({
                    _sig: sig,
                    tag: headerTags[idx] || "STYLED OPTION",
                    items: combo.map(({ _meta, variantKey, ...rest }) => rest),
                    whyItWorks,
                    howToWear,
                });
            }
        }

        // Format numbered headers now that we know total count (2–3)
        const formattedOutfits = outfits.map(({ _sig, tag, ...rest }, idx) => ({
            header: `OUTFIT ${idx + 1} OF ${outfits.length} • ${tag}`,
            ...rest,
        }));

        const primaryCombo = outfits[0]?.items || [];
        const requiredRoles = needsLayer ? ["top", "bottom", "shoes", "layer"] : ["top", "bottom", "shoes"];
        const primaryClassified = primaryCombo.map((i) => ({ ...i, _meta: classifyItem(i) }));
        const missingRole = requiredRoles.find((r) => !primaryClassified.some((i) => i._meta.role === r)) || null;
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

        return Response.json({
            formulaName: formula.name,
            outfits: formattedOutfits,
            matchedItems: primaryCombo,
            weatherGuidance: buildWeatherGuidance(weather),
            missingCategory,
            nudgeProduct,
            ecosystemCurations: buildEcosystemCurations({ event, weather, missingRole }),
        });
    } catch (err) {
        console.error("[recommend]", err.message);
        return Response.json({ error: "Recommendation failed" }, { status: 500 });
    }
}
