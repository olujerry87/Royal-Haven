"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Check, Search, Wand2 } from "lucide-react";
import WardrobeIcon from "./WardrobeIcon";
import styles from "./ClosetBuilder.module.css";

function getItemGroup(category = "", name = "") {
    const text = `${category} ${name}`.toLowerCase();
    if (/oxford shirt|dress shirt|button|denim shirt|flannel/.test(text)) return "tops";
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
    if (/(belt|scarf|hat|cap|beanie|fedora|tie|bag|gele|jewelry|sock|durag)/.test(text) || ["accessory", "hat", "scarf"].includes(category)) {
        return "accessories";
    }
    return "tops";
}

const FILTER_TABS = [
    { id: "all", label: "All" },
    { id: "tops", label: "Tops" },
    { id: "bottoms", label: "Bottoms" },
    { id: "outerwear", label: "Coats & Layers" },
    { id: "shoes", label: "Shoes" },
    { id: "full", label: "Dresses & Suits" },
    { id: "accessories", label: "Headwear & Extras" },
];

export const TONE_FAMILIES = [
    { id: "black_charcoal", label: "Black & Charcoal", shades: "black, dark grey, washed black", hex: "#1F2024" },
    { id: "white_cream",    label: "White & Cream",    shades: "white, ivory, off-white, cream", hex: "#F4F1EA" },
    { id: "earth_neutrals", label: "Earth & Neutrals", shades: "khaki, tan, beige, brown, olive", hex: "#A67B5B" },
    { id: "blues_denim",    label: "Blues & Denim",    shades: "navy, sky blue, cobalt, indigo", hex: "#2D5A88" },
    { id: "warm_bold",      label: "Warm & Bold",      shades: "reds, pinks, burgundy, orange, yellow", hex: "#C83E37" },
    { id: "cool_jewel",     label: "Cool & Jewel",     shades: "greens, purples, teal, lavender", hex: "#3B7A57" },
];

export default function ClosetBuilder({
    items,
    closetIds,
    itemColors,
    onToggle,
    onColorChange,
    onQuickFill,
    onDone,
    loading,
}) {
    const [activeTab, setActiveTab] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [activeToneInfo, setActiveToneInfo] = useState(null);

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            const matchesTab = activeTab === "all" || getItemGroup(item.category, item.name) === activeTab;
            const matchesQuery = !searchQuery.trim() || item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
            return matchesTab && matchesQuery;
        });
    }, [items, activeTab, searchQuery]);

    const selectedItems = useMemo(
        () => items.filter((i) => closetIds.has(i.id)),
        [items, closetIds]
    );

    // Count each selected color tone as a distinct piece in the closet
    const totalPiecesCount = useMemo(() => {
        return selectedItems.reduce((sum, item) => {
            const cols = itemColors?.[item.id] || [];
            return sum + Math.max(1, cols.length);
        }, 0);
    }, [selectedItems, itemColors]);

    if (loading) {
        return (
            <div className={styles.loading}>
                <div className={styles.spinner} />
                <p>Loading your wardrobe...</p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <motion.h3 className={styles.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                Tap What You Own
            </motion.h3>
            <p className={styles.subtitle}>
                Tap your pieces below, then select all the color families you own for each item.
            </p>

            {/* Quick-Fill Essentials Bar */}
            {onQuickFill && (
                <div className={styles.quickFillRow}>
                    <button type="button" className={styles.quickFillBtn} onClick={onQuickFill}>
                        <Wand2 size={14} /> Quick-Fill Starter Essentials
                    </button>
                </div>
            )}

            {/* Search & Category Filter Tabs */}
            <div className={styles.controls}>
                <div className={styles.searchBox}>
                    <Search size={15} className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search (e.g. durag, blazer, joggers, loafers)..."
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
                    const selectedToneIds = itemColors?.[item.id] || [];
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
                                    <WardrobeIcon
                                        category={item.category}
                                        name={item.name}
                                        size={30}
                                        color={owned ? "#D4AF37" : "#FAF9F6"}
                                    />
                                )}
                            </div>
                            <span className={styles.itemName}>{item.name}</span>
                            {selectedToneIds.length > 0 && (
                                <span className={styles.itemColorStack} aria-label={`${selectedToneIds.length} colors selected`}>
                                    {selectedToneIds.map((tid) => {
                                        const tone = TONE_FAMILIES.find((t) => t.id === tid);
                                        if (!tone) return null;
                                        return (
                                            <span
                                                key={tid}
                                                className={styles.itemColorDot}
                                                style={{ backgroundColor: tone.hex }}
                                                title={tone.label}
                                            />
                                        );
                                    })}
                                </span>
                            )}
                            <span className={styles.badge}>
                                {owned ? <Check size={14} /> : <Plus size={14} />}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Multi-Select 6 Universal Tone Families */}
            {selectedItems.length > 0 && onColorChange && (
                <div className={styles.inlineColors}>
                    <div className={styles.toneHeaderRow}>
                        <p className={styles.inlineColorsLabel}>
                            Tap all color families you own per item (multi-select)
                        </p>
                        <p className={styles.toneLiveHint}>
                            {activeToneInfo
                                ? <><b>{activeToneInfo.label}</b> — {activeToneInfo.shades}</>
                                : "Hover or tap any dot to preview its color family"}
                        </p>
                    </div>
                    <div className={styles.inlineColorsList}>
                        {selectedItems.map((item) => {
                            const selectedCols = itemColors?.[item.id] || [];
                            return (
                                <div key={item.id} className={styles.inlineColorRow}>
                                    <span className={styles.inlineColorName}>
                                        {item.name}
                                        {selectedCols.length > 1 && (
                                            <em className={styles.multiBadge}>{selectedCols.length}</em>
                                        )}
                                    </span>
                                    <div className={styles.inlineSwatches}>
                                        {TONE_FAMILIES.map((tone) => {
                                            const isSelected = selectedCols.includes(tone.id);
                                            return (
                                                <button
                                                    key={tone.id}
                                                    type="button"
                                                    title={`${tone.label} (${tone.shades})`}
                                                    aria-label={`${item.name} — ${tone.label}`}
                                                    className={`${styles.miniSwatch} ${isSelected ? styles.miniSwatchActive : ""}`}
                                                    style={{ backgroundColor: tone.hex }}
                                                    onMouseEnter={() => setActiveToneInfo(tone)}
                                                    onFocus={() => setActiveToneInfo(tone)}
                                                    onClick={() => {
                                                        setActiveToneInfo(tone);
                                                        onColorChange(item.id, tone.id);
                                                    }}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Sticky Footer Action Bar */}
            <div className={styles.stickyFooter}>
                <span className={styles.selectedCount}>
                    {totalPiecesCount} {totalPiecesCount === 1 ? "piece" : "pieces"} in closet
                </span>
                <motion.button
                    type="button"
                    className={styles.doneBtn}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onDone}
                >
                    Choose Occasion ({totalPiecesCount}) →
                </motion.button>
            </div>
        </div>
    );
}
