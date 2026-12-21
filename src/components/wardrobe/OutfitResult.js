"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    Loader2, Droplets, Wind, MapPin, RefreshCcw, RotateCcw, Sparkles
} from "lucide-react";
import styles from "./OutfitResult.module.css";

const CATEGORY_EMOJIS = {
    shirt: "👕", blouse: "👚", crop_top: "👚",
    sweater: "🧶", athletic: "🎽",
    trousers: "👖", jeans: "👖", shorts: "🩳",
    skirt: "👗", jumpsuit: "🩱", suit: "👔",
    dress: "👗", coat: "🧥", jacket: "🧥", blazer: "🧥",
    hat: "🧢", shoes: "👟", accessory: "👜",
    scarf: "🧣", underwear: "🩲", socks: "🧦",
};

function getIcon(category, name) {
    if (!name) return CATEGORY_EMOJIS[category] || "👕";
    const lower = name.toLowerCase();

    if (/(jean|trouser|slack|chino|jogger|sweatpant|track pant|legging|palazzo|culotte)/.test(lower)) return "👖";
    if (/short/.test(lower)) return "🩳";
    if (/skirt/.test(lower)) return "👗";

    if (/sneaker|trainer/.test(lower)) return "👟";
    if (/sandal|slide|espadrille/.test(lower)) return "👡";
    if (/loafer|oxford|brogue|monk/.test(lower)) return "👞";
    if (/stiletto|pump|heel|mule/.test(lower)) return "👠";
    if (/boot/.test(lower)) return "👢";

    if (/beanie|trapper|baseball|snapback/.test(lower)) return "🧢";
    if (/fedora|top hat|homburg/.test(lower)) return "🎩";
    if (/visor|sun hat/.test(lower)) return "👒";
    if (/tie|cravat|ascot/.test(lower)) return "👔";
    if (/scarf/.test(lower)) return "🧣";
    if (/jumpsuit|romper|dungaree/.test(lower)) return "🩱";
    if (/suit|tuxedo/.test(lower)) return "🕴️";
    if (/blazer|coat|jacket|trench/.test(lower)) return "🧥";
    if (/blouse|crop|camisole/.test(lower)) return "👚";

    return CATEGORY_EMOJIS[category] || "👕";
}

const EVENTS = [
    { id: "work", label: "Work" },
    { id: "event", label: "Event" },
    { id: "casual", label: "Casual" },
    { id: "date", label: "Date" },
    { id: "gym", label: "Active" },
];

export default function OutfitResult({
    weather,
    event,
    onEventChange,
    items,
    loading,
    reasoning,
    formulaName,
    stylistAdvice,
    matchRate,
    balanceScore,
    capsuleStats,
    stylingTips,
    colorPalette,
    onResetVibe,
    onStartOver,
}) {
    const [copiedId, setCopiedId] = useState(null);

    return (
        <div className={styles.container}>
            {/* Rich Weather Panel */}
            <div className={styles.weatherPanel}>
                <div className={styles.weatherMain}>
                    <span className={styles.weatherEmoji}>{weather?.emoji || "☀️"}</span>
                    <div>
                        <p className={styles.weatherTemp}>{weather?.temp ?? "--"}°C</p>
                        <p className={styles.conditionLabel}>{weather?.conditionLabel || "Clear Skies"}</p>
                    </div>
                </div>
                <div className={styles.weatherMeta}>
                    {weather?.cityName && (
                        <span className={styles.metaChip}>
                            <MapPin size={12} /> {weather.cityName}
                        </span>
                    )}
                    {weather?.feels_like != null && (
                        <span className={styles.metaChip}>
                            Feels like {weather.feels_like}°C
                        </span>
                    )}
                    {weather?.temp_min != null && weather?.temp_max != null && (
                        <span className={styles.metaChip}>
                            H:{weather.temp_max}° / L:{weather.temp_min}°
                        </span>
                    )}
                    {weather?.humidity != null && (
                        <span className={styles.metaChip}>
                            <Droplets size={12} /> {weather.humidity}% Humidity
                        </span>
                    )}
                    {weather?.windspeed != null && (
                        <span className={styles.metaChip}>
                            <Wind size={12} /> {weather.windspeed} km/h Wind
                        </span>
                    )}
                </div>
            </div>

            {/* Occasion Switcher */}
            <div className={styles.eventToggle}>
                {EVENTS.map((ev) => (
                    <button
                        key={ev.id}
                        type="button"
                        className={`${styles.eventBtn} ${event === ev.id ? styles.active : ""}`}
                        onClick={() => onEventChange(ev.id)}
                    >
                        {ev.label}
                    </button>
                ))}
            </div>

            {/* Formula Header */}
            {formulaName && (
                <div className={styles.formulaHeader}>
                    <p className={styles.vibeLabel}>Royal Haven Stylist Blueprint</p>
                    <h3 className={styles.formulaTitle}>{formulaName}</h3>
                    {stylistAdvice && <p className={styles.stylistAdvice}>&ldquo;{stylistAdvice}&rdquo;</p>}

                    {colorPalette && (
                        <div className={styles.paletteWrap}>
                            <div className={styles.palette}>
                                <div className={styles.swatch} style={{ background: colorPalette.primary }} title="60% Dominant" />
                                <div className={styles.swatch} style={{ background: colorPalette.secondary }} title="30% Secondary" />
                                <div className={styles.swatch} style={{ background: colorPalette.accent }} title="10% Accent" />
                                <span className={styles.paletteName}>{colorPalette.name}</span>
                            </div>
                            <span className={styles.paletteRule}>60% Base · 30% Secondary · 10% Pop</span>
                        </div>
                    )}

                    <div className={styles.metricsRow}>
                        <div className={styles.matchBarContainer}>
                            <div className={styles.matchBarLabel}>
                                Closet Readiness <span>{matchRate}%</span>
                            </div>
                            <div className={styles.matchBar}>
                                <motion.div
                                    className={styles.matchFill}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${matchRate}%` }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                />
                            </div>
                        </div>

                        {balanceScore != null && (
                            <div className={styles.balancePill}>
                                <Sparkles size={13} />
                                <span>7-Point Balance: <b>{balanceScore}/7</b> (Target 6–8)</span>
                            </div>
                        )}
                    </div>

                    {capsuleStats && (
                        <p className={styles.capsuleSummary}>
                            3-3-3 Capsule: {capsuleStats.tops} Tops · {capsuleStats.bottoms} Bottoms · {capsuleStats.shoes} Shoes → <b>{capsuleStats.possibleOutfits} outfits unlocked</b>
                        </p>
                    )}
                </div>
            )}

            {/* Outfit Items */}
            {loading ? (
                <div className={styles.loading}>
                    <Loader2 className={styles.spinner} size={28} />
                    <p>Styling your look...</p>
                </div>
            ) : items.length === 0 ? (
                <div className={styles.empty}>
                    <p>No items matched in your closet for this occasion yet.</p>
                    <p style={{ opacity: 0.6, fontSize: "0.85rem" }}>
                        Add a top, bottom, and pair of shoes — or explore the Royal Haven curations below.
                    </p>
                </div>
            ) : (
                <motion.div className={styles.outfitGrid} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {items.map((item, i) => (
                        <motion.div
                            key={item.id}
                            className={styles.outfitCard}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.08 }}
                        >
                            <div className={styles.itemIcon}>
                                {item.image_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={item.image_url} alt={item.name} className={styles.itemImg} />
                                ) : (
                                    <span style={{ fontSize: "24px", lineHeight: 1 }}>
                                        {getIcon(item.category, item.name)}
                                    </span>
                                )}
                            </div>
                            <p
                                className={styles.itemName}
                                title="Click to copy item name"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    navigator.clipboard?.writeText(item.name);
                                    setCopiedId(item.id);
                                    setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1000);
                                }}
                            >
                                {copiedId === item.id ? "✓ Copied" : item.name}
                            </p>
                        </motion.div>
                    ))}
                </motion.div>
            )}

            {/* Strategic Breakdown */}
            {reasoning && (
                <motion.div
                    className={styles.reasoning}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25 }}
                >
                    <p className={styles.reasoningLabel}>Strategic Breakdown</p>
                    <div
                        className={styles.reasoningText}
                        dangerouslySetInnerHTML={{
                            __html: reasoning.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br/>"),
                        }}
                    />
                </motion.div>
            )}

            {/* Styling Checklist */}
            {stylingTips && stylingTips.length > 0 && (
                <div className={styles.checklist}>
                    <p className={styles.checklistLabel}>Stylist Protocol Checklist</p>
                    {stylingTips.map((tip, idx) => (
                        <div key={idx} className={styles.checkItem}>
                            <div className={styles.checkIcon}>✓</div>
                            <p dangerouslySetInnerHTML={{ __html: tip.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>") }} />
                        </div>
                    ))}
                </div>
            )}

            {/* Footer Actions */}
            <div className={styles.footerActions}>
                <motion.button
                    type="button"
                    className={`${styles.actionBtn} ${styles.vibeBtn}`}
                    onClick={onResetVibe}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <RefreshCcw size={16} /> Change Aesthetic
                </motion.button>
                <motion.button
                    type="button"
                    className={`${styles.actionBtn} ${styles.startOverBtn}`}
                    onClick={onStartOver}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <RotateCcw size={16} /> Start Over
                </motion.button>
            </div>
        </div>
    );
}
