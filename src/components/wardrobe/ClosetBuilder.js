"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Check, Search, Wand2 } from "lucide-react";
import WardrobeIcon from "./WardrobeIcon";
import styles from "./ClosetBuilder.module.css";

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

const QUICK_COLORS = [
    { id: "black", hex: "#1A1A1A", label: "Black" },
    { id: "white", hex: "#F5F5F5", label: "White" },
    { id: "earth", hex: "#8B5A2B", label: "Brown/Camel" },
    { id: "navy",  hex: "#1E3A5F", label: "Navy" },
    { id: "grey",  hex: "#808080", label: "Grey" },
    { id: "blue",  hex: "#64B5F6", label: "Ice Blue" },
    { id: "red",   hex: "#D32F2F", label: "Red" },
    { id: "green", hex: "#388E3C", label: "Green" },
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
                Scan by silhouette and tap the pieces in your closet — or auto-fill essentials to jump straight to outfits.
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
                    const activeColorId = (itemColors?.[item.id] || [])[0];
                    const activeColorHex = QUICK_COLORS.find((c) => c.id === activeColorId)?.hex;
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
                            {activeColorHex && (
                                <span
                                    className={styles.itemColorDot}
                                    style={{ backgroundColor: activeColorHex }}
                                    title={`Color: ${activeColorId}`}
                                />
                            )}
                            <span className={styles.badge}>
                                {owned ? <Check size={14} /> : <Plus size={14} />}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Optional Inline Color Strip for Selected Items */}
            {selectedItems.length > 0 && onColorChange && (
                <div className={styles.inlineColors}>
                    <p className={styles.inlineColorsLabel}>Optional: Tap a color for your picked pieces</p>
                    <div className={styles.inlineColorsList}>
                        {selectedItems.slice(0, 6).map((item) => {
                            const selectedCol = (itemColors?.[item.id] || [])[0];
                            return (
                                <div key={item.id} className={styles.inlineColorRow}>
                                    <span className={styles.inlineColorName}>{item.name}</span>
                                    <div className={styles.inlineSwatches}>
                                        {QUICK_COLORS.map((c) => (
                                            <button
                                                key={c.id}
                                                type="button"
                                                title={c.label}
                                                className={`${styles.miniSwatch} ${selectedCol === c.id ? styles.miniSwatchActive : ""}`}
                                                style={{ backgroundColor: c.hex }}
                                                onClick={() => onColorChange(item.id, c.id)}
                                            />
                                        ))}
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
                    {closetIds.size} {closetIds.size === 1 ? "piece" : "pieces"} in closet
                </span>
                <motion.button
                    type="button"
                    className={styles.doneBtn}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onDone}
                >
                    Choose Occasion ({closetIds.size}) →
                </motion.button>
            </div>
        </div>
    );
}
