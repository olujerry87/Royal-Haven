"use client";

/**
 * Custom Fashion-Editorial SVG Icon Library for Royal Haven Styling Intelligence.
 * Replaces ambiguous Unicode emojis with instant-recognition silhouettes across
 * streetwear (durag, hoodie, joggers, sneakers), corporate (dress shirt, tie, blazer, loafers),
 * and cultural/editorial attire (gele, overcoat, midi skirt, heels).
 */

function resolveIconType(category = "", name = "") {
    const text = `${category} ${name}`.toLowerCase();

    // Headwear & Cultural (check specific types first)
    if (/durag|do-rag|wave cap/.test(text)) return "durag";
    if (/gele|headwrap|turban/.test(text)) return "gele";
    if (/beanie|toque|trapper/.test(text)) return "beanie";
    if (/fedora|homburg|top hat|cowboy|panama/.test(text)) return "fedora";
    if (/sun hat|visor|bucket/.test(text)) return "sun_hat";
    if (/cap|snapback|baseball|hat/.test(text) || category === "hat") return "cap";

    // Bottoms (BEFORE boots so "bootcut jeans" renders as jeans!)
    if (/jogger|sweatpant|track pant|tracksuit/.test(text)) return "joggers";
    if (/legging|yoga|tights/.test(text)) return "leggings";
    if (/short|cycling/.test(text) || category === "shorts") return "shorts";
    if (/skirt/.test(text) || category === "skirt") return "skirt";
    if (/jean|denim/.test(text) && !/shirt|jacket/.test(text)) return "jeans";
    if (/chino|slack|trouser|pant|culotte|palazzo|cargo/.test(text) || ["trousers", "jeans"].includes(category)) return "trousers";

    // Tops with specific multi-word terms checked before Footwear (so "Oxford shirt" != oxford shoe)
    if (/oxford shirt|dress shirt|button|denim shirt|flannel/.test(text)) return "dress_shirt";

    // Footwear
    if (/sneaker|trainer|runner/.test(text)) return "sneakers";
    if (/stiletto|pump|heel|mule/.test(text)) return "heels";
    if (/sandal|slide|espadrille|flip/.test(text)) return "sandals";
    if (/loafer|oxford|brogue|monk|dress shoe|derby/.test(text)) return "loafers";
    if (/boot|chelsea/.test(text)) return "boots";
    if (category === "shoes") return "sneakers";

    // Outerwear & Layers
    if (/hoodie|sweatshirt/.test(text)) return "hoodie";
    if (/overcoat|trench|parka|puffer|coat/.test(text) || category === "coat") return "overcoat";
    if (/blazer|suit jacket/.test(text) || category === "blazer") return "blazer";
    if (/cardigan|jacket|kimono|vest|agbada/.test(text) || category === "jacket") return "jacket";
    if (/sweater|knit|pullover/.test(text) || category === "sweater") return "sweater";

    // Full Silhouettes
    if (/suit|tuxedo/.test(text) || category === "suit") return "suit";
    if (/jumpsuit|romper|dungaree|overall/.test(text) || category === "jumpsuit") return "jumpsuit";
    if (/dress|gown|kaftan/.test(text) || category === "dress") return "dress";

    // Accessories
    if (/tie|cravat|ascot|bowtie/.test(text)) return "tie";
    if (/scarf|shawl/.test(text) || category === "scarf") return "scarf";
    if (/belt/.test(text)) return "belt";
    if (/bag|tote|clutch|purse|crossbody|backpack/.test(text)) return "bag";
    if (/sock/.test(text) || category === "socks") return "socks";
    if (category === "accessory") return "bag";

    // Tops
    if (/turtleneck|mock neck/.test(text)) return "turtleneck";
    if (/polo/.test(text)) return "polo";
    if (/button|dress shirt|oxford shirt|denim shirt|flannel/.test(text)) return "dress_shirt";
    if (/crop|camisole|bralette|bustier/.test(text)) return "crop_top";
    if (/blouse|satin|silk/.test(text) || category === "blouse") return "blouse";
    if (/tank|athletic|jersey|singlet/.test(text) || category === "athletic") return "tank";

    return "tee";
}

export default function WardrobeIcon({ category, name, size = 30, color = "#FAF9F6" }) {
    const type = resolveIconType(category, name);

    const common = {
        width: size,
        height: size,
        viewBox: "0 0 36 36",
        fill: "none",
        stroke: color,
        strokeWidth: 1.75,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
    };

    switch (type) {
        case "durag":
            return (
                <svg {...common}>
                    {/* Skull-hugging wave cap */}
                    <path d="M9 19c0-6.5 4.2-11 10-11 5.2 0 8.5 3.6 8.5 9.2v2.3H9v-.5Z" fill="rgba(212,175,55,0.16)" />
                    {/* Forehead seam */}
                    <path d="M9 19.5h18.5" />
                    {/* Trailing back ties */}
                    <path d="M9 19.5c-2.5 1.5-3.5 5-3 9.5l3.5-2 1.8 2.5c.3-3.5.7-6.5 1.7-10" />
                    <path d="M12.5 19.5c-.3 3.5-.1 6.5.8 9" strokeOpacity="0.6" />
                </svg>
            );

        case "gele":
            return (
                <svg {...common}>
                    <path d="M7 22c0-7 4-13 11-13s11 6 11 13c0 2-1.5 3.5-3.5 3.5h-15C8.5 25.5 7 24 7 22Z" fill="rgba(212,175,55,0.16)" />
                    <path d="M8.5 17c3.5-2 6.5-2.5 9.5-2.5s6 .5 9.5 2.5" />
                    <path d="M8 21c3.5-1.5 6.8-2 10-2s6.5.5 10 2" />
                    <path d="M14 9.5c1.5 2.5 2.5 5.5 3 9.5" strokeOpacity="0.65" />
                </svg>
            );

        case "beanie":
            return (
                <svg {...common}>
                    <circle cx="18" cy="7.5" r="2" />
                    <path d="M9 21c0-6 4-11 9-11s9 5 9 11" fill="rgba(212,175,55,0.14)" />
                    <rect x="7.5" y="21" width="21" height="5" rx="2" />
                    <path d="M13 21v5M18 21v5M23 21v5" strokeOpacity="0.5" />
                </svg>
            );

        case "fedora":
            return (
                <svg {...common}>
                    <path d="M11 21l2-10.5c.3-1.2 1.2-2 2.5-1.7L18 9.5l2.5-.7c1.3-.3 2.2.5 2.5 1.7L25 21" fill="rgba(212,175,55,0.14)" />
                    <path d="M11.5 18.5h13" stroke="#D4AF37" />
                    <path d="M5 22.5c4.5 1.5 21.5 1.5 26 0" />
                </svg>
            );

        case "sun_hat":
            return (
                <svg {...common}>
                    <path d="M12 19c0-4.5 2.5-8 6-8s6 3.5 6 8" fill="rgba(212,175,55,0.14)" />
                    <path d="M4 21.5c4 2.5 24 2.5 28 0-4-2-9-2.5-14-2.5s-10 .5-14 2.5Z" />
                </svg>
            );

        case "cap":
            return (
                <svg {...common}>
                    <path d="M9 20c0-5.5 4-10 9.5-10 5 0 8.5 4.2 8.5 10H9Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M9 20h18l4.5 2.2c-4.5.8-9.5.8-13.5 0" />
                    <circle cx="18" cy="9.5" r="1" />
                </svg>
            );

        case "hoodie":
            return (
                <svg {...common}>
                    <path d="M13 8c0-2.2 2.2-3.5 5-3.5s5 1.3 5 3.5c0 1.8-1.5 3-5 3s-5-1.2-5-3Z" />
                    <path d="M13 10L7 13.5 5 24l4 1.5 1.5-7V30h15V18.5l1.5 7L31 24l-2-10.5L23 10" fill="rgba(212,175,55,0.12)" />
                    <path d="M16 11v4.5M20 11v4.5" />
                    <path d="M13 24h10l1.2 4.5H11.8L13 24Z" strokeOpacity="0.65" />
                </svg>
            );

        case "overcoat":
            return (
                <svg {...common}>
                    <path d="M13 6l5 4 5-4 6 4 2 14-4 1-1-8v14H10V17l-1 8-4-1 2-14 6-4Z" fill="rgba(212,175,55,0.12)" />
                    <path d="M13 6l2.5 8L18 11l2.5 3L23 6" />
                    <path d="M18 11v20" />
                    <path d="M11 20h14" stroke="#D4AF37" />
                </svg>
            );

        case "blazer":
        case "jacket":
            return (
                <svg {...common}>
                    <path d="M13 7l5 4 5-4 6 4 2 12-4 1-1-7v12H10V17l-1 7-4-1 2-12 6-4Z" fill="rgba(212,175,55,0.12)" />
                    <path d="M13 7l2.5 9L18 12l2.5 4L23 7" />
                    <path d="M18 12v17" />
                    <circle cx="19.8" cy="20" r="0.8" fill={color} />
                    <circle cx="19.8" cy="24" r="0.8" fill={color} />
                </svg>
            );

        case "dress_shirt":
            return (
                <svg {...common}>
                    <path d="M13 7l5 3 5-3 6 4 2 12-4 1-1-7v13H10V17l-1 7-4-1 2-12 6-4Z" fill="rgba(212,175,55,0.1)" />
                    <path d="M13 7l2.5 4.5L18 10l2.5 1.5L23 7" />
                    <path d="M18 10v20" />
                    <circle cx="18" cy="15" r="0.6" fill={color} />
                    <circle cx="18" cy="20" r="0.6" fill={color} />
                    <circle cx="18" cy="25" r="0.6" fill={color} />
                </svg>
            );

        case "polo":
            return (
                <svg {...common}>
                    <path d="M13 7l5 2.5L23 7l6 4-2.5 6-3-1.2V29H12.5V15.8l-3 1.2L7 11l6-4Z" fill="rgba(212,175,55,0.1)" />
                    <path d="M13.5 7l2 3.5L18 9.5l2.5 1 2-3.5" />
                    <path d="M18 9.5v6.5" />
                </svg>
            );

        case "turtleneck":
            return (
                <svg {...common}>
                    <rect x="14.5" y="5.5" width="7" height="4" rx="1" />
                    <path d="M14.5 9.5L7 13l-2 10 4 1 1.5-6.5V30h15V17.5L27 24l4-1-2-10-7.5-3.5" fill="rgba(212,175,55,0.1)" />
                </svg>
            );

        case "sweater":
            return (
                <svg {...common}>
                    <path d="M13.5 7.5c1.5 2 7.5 2 9 0L29 11l2 12-4 1-1.5-7V29H10.5V17L9 24l-4-1 2-12 6.5-3.5Z" fill="rgba(212,175,55,0.12)" />
                    <path d="M10.5 26.5h15" strokeOpacity="0.6" />
                </svg>
            );

        case "crop_top":
        case "blouse":
            return (
                <svg {...common}>
                    <path d="M13 8c1.5 2.5 8.5 2.5 10 0l6 3.5-2.5 5.5-3-1v8.5H12.5V16l-3 1L7 11.5 13 8Z" fill="rgba(212,175,55,0.12)" />
                </svg>
            );

        case "tank":
            return (
                <svg {...common}>
                    <path d="M12.5 7h2.5c.8 2.8 5.2 2.8 6 0h2.5l.5 7.5c-1 2-1 4 0 6V29H12V20.5c1-2 1-4 0-6L12.5 7Z" fill="rgba(212,175,55,0.1)" />
                </svg>
            );

        case "tee":
            return (
                <svg {...common}>
                    <path d="M13.5 7.5c1.5 2.2 7.5 2.2 9 0L29 11l-2.5 5.5-3-1V29H12.5V15.5l-3 1L7 11l6.5-3.5Z" fill="rgba(212,175,55,0.1)" />
                </svg>
            );

        case "joggers":
            return (
                <svg {...common}>
                    <path d="M11 7h14l1.5 18-1 4h-4.5l-.5-4-2.5-10-2.5 10-.5 4h-4.5l-1-4L11 7Z" fill="rgba(212,175,55,0.12)" />
                    <path d="M11 10.5h14" />
                    <path d="M16.5 10.5l-.5 3.5M19.5 10.5l.5 3.5" stroke="#D4AF37" />
                    <path d="M10.8 25.5h4.2M21 25.5h4.2" />
                </svg>
            );

        case "jeans":
            return (
                <svg {...common}>
                    <path d="M11 7h14l2 22h-6l-3-13-3 13H9L11 7Z" fill="rgba(212,175,55,0.12)" />
                    <path d="M11 10.5h14" />
                    <path d="M11.5 13c2 0 3.2-1 3.5-2.5M24.5 13c-2 0-3.2-1-3.5-2.5" strokeOpacity="0.65" />
                    <path d="M18 7v6" />
                </svg>
            );

        case "trousers":
        case "leggings":
            return (
                <svg {...common}>
                    <path d="M11.5 7h13l1.8 22h-5.8L18 15.5 15.5 29H9.7L11.5 7Z" fill="rgba(212,175,55,0.1)" />
                    <path d="M11.5 10.5h13" />
                    <path d="M14 14l-.8 12M22 14l.8 12" strokeOpacity="0.4" />
                </svg>
            );

        case "shorts":
            return (
                <svg {...common}>
                    <path d="M10.5 9h15l2 13h-6.5l-3-5.5-3 5.5H8.5l2-13Z" fill="rgba(212,175,55,0.12)" />
                    <path d="M10.5 12h15" />
                </svg>
            );

        case "skirt":
            return (
                <svg {...common}>
                    <path d="M12.5 8h11l4.5 19H8l4.5-19Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M12 11h12" />
                    <path d="M15.5 11l-1.5 16M20.5 11l1.5 16" strokeOpacity="0.45" />
                </svg>
            );

        case "dress":
        case "jumpsuit":
            return (
                <svg {...common}>
                    <path d="M13 6.5c1.5 2 8.5 2 10 0l2 7.5-3 2 4.5 13.5H9.5L14 16l-3-2 2-7.5Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M13.5 16h9" stroke="#D4AF37" />
                </svg>
            );

        case "suit":
            return (
                <svg {...common}>
                    <path d="M12 6l6 4 6-4 5 4v11h-3v9H10v-9H7V10l5-4Z" fill="rgba(212,175,55,0.12)" />
                    <path d="M18 10v20M14 6l4 9 4-9" />
                </svg>
            );

        case "loafers":
            return (
                <svg {...common}>
                    <path d="M7 22c0-2.5 1-5 2.5-6l4.5 2.5c2 .8 4.5.3 6.5-1l8.5 3.8c1.5.7 2 1.8 1.8 3.2-.2 1.2-1.2 1.5-2.8 1.5H9c-1.2 0-2-.8-2-2v-2Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M14 18.5c1.5 1 4 1 5.5 0" stroke="#D4AF37" />
                    <path d="M7 24.5h23.5" />
                </svg>
            );

        case "sneakers":
            return (
                <svg {...common}>
                    <path d="M7 21.5l1.5-6.5 4.5 2c2 .5 4-.5 5-2.5l8 5c2 .8 3.5 1.8 3.5 3.5v2H7v-3.5Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M7 24.5h22.5" />
                    <path d="M17.5 16.5l2 1.2M19.5 18l2 1.2" stroke="#D4AF37" />
                </svg>
            );

        case "boots":
            return (
                <svg {...common}>
                    <path d="M11 7h8.5v11.5l7.5 2.8c1.5.6 2 1.6 2 3.2V27H10.5V7H11Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M10.5 25.5H29" />
                    <path d="M10.5 27v2h5v-2" />
                </svg>
            );

        case "heels":
            return (
                <svg {...common}>
                    <path d="M7 14l4.5 6.5c2 2.5 5 3.5 9.5 3.5h8.5c.8 0 1-.8.2-1.5L22 18l-5 1.5L10.5 12 7 14Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M9.5 18.5V28M15 24h14" />
                </svg>
            );

        case "sandals":
            return (
                <svg {...common}>
                    <path d="M6.5 24.5h22c1 0 1.5-.8 1.5-1.5s-.8-1.5-2-1.5H8c-1 0-1.5.7-1.5 1.5v1.5Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M12 21.5c1.5-3.5 5-4 7-1" />
                </svg>
            );

        case "tie":
            return (
                <svg {...common}>
                    <path d="M15 6h6l-1.5 4h-3L15 6Z" fill="rgba(212,175,55,0.16)" />
                    <path d="M16.5 10L14 25l4 5 4-5-2.5-15" fill="rgba(212,175,55,0.12)" />
                </svg>
            );

        case "scarf":
            return (
                <svg {...common}>
                    <path d="M11 10c0-2 3-3.5 7-3.5s7 1.5 7 3.5c0 2.5-2.5 4-7 4s-7-1.5-7-4Z" fill="rgba(212,175,55,0.14)" />
                    <path d="M13 13.5v15l3.5-2 2.5 2V14" />
                    <path d="M21 13.5v11l3-1.5V12.5" />
                </svg>
            );

        case "belt":
            return (
                <svg {...common}>
                    <rect x="5" y="15" width="26" height="6" rx="2" fill="rgba(212,175,55,0.12)" />
                    <rect x="14" y="13.5" width="7" height="9" rx="1.5" stroke="#D4AF37" />
                    <path d="M17.5 18h2.5" stroke="#D4AF37" />
                </svg>
            );

        case "socks":
            return (
                <svg {...common}>
                    <path d="M14 7h7v11l5 4.5c1.2 1.1 1 3-.3 4-1.2 1-3 .8-4.2-.3L14 19.5V7Z" fill="rgba(212,175,55,0.12)" />
                    <path d="M14 10.5h7" stroke="#D4AF37" />
                </svg>
            );

        case "bag":
        default:
            return (
                <svg {...common}>
                    <path d="M13 13v-2.5a5 5 0 0 1 10 0V13" />
                    <rect x="8" y="13" width="20" height="15" rx="3" fill="rgba(212,175,55,0.14)" />
                    <path d="M8 18.5h20" stroke="#D4AF37" strokeOpacity="0.6" />
                </svg>
            );
    }
}
