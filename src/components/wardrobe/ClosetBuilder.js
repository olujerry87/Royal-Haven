"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Check, Search, Sparkles } from "lucide-react";
import styles from "./ClosetBuilder.module.css";

const CATEGORY_EMOJIS = {
    shirt: "👕", blouse: "👚", crop_top: "👚",
    sweater: "🧶", athletic: "🎽",
    trousers: "👖", jeans: "👖", shorts: "🩳",
    skirt: "👗", jumpsuit: "🩱", suit: "👔",
    dress: "👗", coat: "🧥", jacket: "🧥", blazer: "🧥",
    hat: "🧢", shoes: "👟", accessory: "👜",
    scarf: "🧣", underwear: "🩲", socks: "🧦",
};

function getItemGroup(category = "", name = "") {
    const text = `${category} ${name}`.toLowerCase();
    if (/(jean|trouser|slack|chino|pant|jogger|legging|short|skirt|culotte|palazzo)/.test(text) || ["trousers", "jeans", "shorts", "skirt"].includes(category)) {
        return "bottoms";
    }
    if (/(sneaker|trainer|loaf|oxford|brogue|boot|heel|pump|stiletto|mule|sandal|flat|shoe)/.test(text) || category === "shoes") {
        return "shoes";
    }
    if (/(blazer|trench|coat|jacket|cardigan|hoodie|kimono|vest|overcoat)/.test(text) || ["blazer", "coat", "jacket", "sweater"].includes(category)) {
        return "outerwear";
    }
    if (/(dress|gown|jumpsuit|romper|suit|tuxedo)/.test(text) || ["dress", "jumpsuit", "suit"].includes(category)) {
        return "full";
    }
    if (/(belt|scarf|hat|cap|beanie|fedora|tie|bag|gele|jewelry|sock)/.test(text) || ["accessory", "hat", "scarf"].includes(category)) {
        return "accessories";
    }
    return "tops";
}

function getIcon(category, name) {
    if (!name) return CATEGORY_EMOJIS[category] || "👕";
    const lower = name.toLowerCase();

    // Check bottoms BEFORE "boot" (fixes "Bootcut jeans" showing boot emoji)
    if (/(jean|trouser|slack|chino|jogger|sweatpant|track pant|legging|palazzo|culotte)/.test(lower)) return "👖";
    if (/short/.test(lower)) return "🩳";
    if (/skirt/.test(lower)) return "👗";

    if (/sneaker|trainer/.test(lower)) return "👟";
    if (/sandal|slide|espadrille/.test(lower)) return "👡";
    if (/loafer|oxford|brogue|monk/.test(lower)) return "👞";
    if (/stiletto|pump|heel|mule/.test(lower)) return "👠";
    if (/boot/.test(lower)) return "👢";

    if (/beanie|trapper/.test(lower)) return "🧢";
    if (/fedora|top hat|homburg/.test(lower)) return "🎩";
    if (/baseball|snapback/.test(lower)) return "🧢";
    if (/visor|sun hat/.test(lower)) return "👒";

    if (/tie|cravat|ascot/.test(lower)) return "👔";
    if (/scarf/.test(lower)) return "🧣";
    if (/jumpsuit|romper|dungaree/.test(lower)) return "🩱";
    if (/suit|tuxedo/.test(lower)) return "🕴️";
    if (/blazer|coat|jacket|trench/.test(lower)) return "🧥";
    if (/blouse|crop|camisole/.test(lower)) return "👚";

    return CATEGORY_EMOJIS[category] || "👕";
}

const FILTER_TABS = [
    { id: "all", label: "All" },
    { id: "tops", label: "Tops" },
    { id: "bottoms", label: "Bottoms" },
    { id: "outerwear", label: "Layers" },
    { id: "shoes", label: "Shoes" },
    { id: "full", label: "Dresses & Suits" },
    { id: "accessories", label: "Accessories" },
];

export default function ClosetBuilder({ items, closetIds, onToggle, onDone, loading }) {
    const [activeTab, setActiveTab] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [copiedId, setCopiedId] = useState(null);

    const capsuleStats = useMemo(() => {
        let tops = 0, bottoms = 0, shoes = 0;
        items.forEach((item) => {
            if (!closetIds.has(item.id)) return;
            const grp = getItemGroup(item.category, item.name);
            if (grp === "tops") tops++;
            else if (grp === "bottoms") bottoms++;
            else if (grp === "shoes") shoes++;
        });
        const outfits = tops * bottoms * Math.max(1, shoes);
        return { tops, bottoms, shoes, outfits };
    }, [items, closetIds]);

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            const matchesTab = activeTab === "all" || getItemGroup(item.category, item.name) === activeTab;
            const matchesQuery = !searchQuery.trim() || item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
            return matchesTab && matchesQuery;
        });
    }, [items, activeTab, searchQuery]);

    if (loading) {
        return (
            <div className={styles.loading}>
                <div className={styles.spinner} />
                <p>Building your starter closet...</p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <motion.h3 className={styles.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                Your Digital Closet
            </motion.h3>
            <p className={styles.subtitle}>
                Pick what you own (or aim for the <b>3-3-3 Capsule</b>: 3 tops, 3 bottoms, 3 shoes for 27+ outfits).
            </p>

            {/* 3-3-3 Capsule Progress Bar */}
            <div className={styles.capsuleTracker}>
                <span className={styles.capsulePill}>Tops: <b>{capsuleStats.tops}/3</b></span>
                <span className={styles.capsulePill}>Bottoms: <b>{capsuleStats.bottoms}/3</b></span>
                <span className={styles.capsulePill}>Shoes: <b>{capsuleStats.shoes}/3</b></span>
                <span className={styles.capsuleOutfits}>
                    <Sparkles size={13} /> {capsuleStats.outfits} {capsuleStats.outfits === 1 ? "Outfit" : "Outfits"} Ready
                </span>
            </div>

            {/* Search & Category Filter Tabs */}
            <div className={styles.controls}>
                <div className={styles.searchBox}>
                    <Search size={15} className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search items (e.g. blazer, loafers, midi skirt)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className={styles.tabs}>
                    {FILTER_TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabActive : ""}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className={styles.grid}>
                {filteredItems.map((item) => {
                    const owned = closetIds.has(item.id);
                    const isCopied = copiedId === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            className={`${styles.item} ${owned ? styles.owned : styles.notOwned}`}
                            onClick={() => onToggle(item.id, owned)}
                        >
                            <div className={styles.iconWrap}>
                                {item.image_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={item.image_url} alt={item.name} className={styles.itemImg} />
                                ) : (
                                    <span className={styles.placeholder}>{getIcon(item.category, item.name)}</span>
                                )}
                            </div>
                            <span
                                className={styles.itemName}
                                title="Click to copy item name"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigator.clipboard?.writeText(item.name);
                                    setCopiedId(item.id);
                                    setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1000);
                                }}
                            >
                                {isCopied ? "✓ Copied" : item.name}
                            </span>
                            <span className={styles.badge}>
                                {owned ? <Check size={14} /> : <Plus size={14} />}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Sticky Footer Action Bar */}
            <div className={styles.stickyFooter}>
                <span className={styles.selectedCount}>
                    {closetIds.size} {closetIds.size === 1 ? "item" : "items"} selected
                </span>
                <motion.button
                    className={styles.doneBtn}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onDone}
                >
                    Style My Colors ({closetIds.size}) →
                </motion.button>
            </div>
        </div>
    );
}
