"use client";

import { motion } from "framer-motion";
import { Loader2, Droplets, Wind, MapPin, RefreshCcw, RotateCcw, CloudSun } from "lucide-react";
import WardrobeIcon from "./WardrobeIcon";
import styles from "./OutfitResult.module.css";

const EVENTS = [
    { id: "work", label: "Work" },
    { id: "event", label: "Event" },
    { id: "casual", label: "Casual" },
    { id: "date", label: "Date" },
    { id: "gym", label: "Active" },
];

const TONE_HEX = {
    black_charcoal: "#1F2024",
    white_cream: "#F4F1EA",
    earth_neutrals: "#A67B5B",
    blues_denim: "#2D5A88",
    warm_bold: "#C83E37",
    cool_jewel: "#3B7A57",
};

function OutfitCardsGrid({ items }) {
    return (
        <motion.div className={styles.outfitGrid} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {items.map((item, i) => (
                <motion.div
                    key={item.colorId ? `${item.id}-${item.colorId}` : `${item.id}-${i}`}
                    className={styles.outfitCard}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                >
                    <div className={styles.itemIcon}>
                        {item.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.image_url} alt={item.name} className={styles.itemImg} />
                        ) : (
                            <WardrobeIcon category={item.category} name={item.name} size={32} color="#FAF9F6" />
                        )}
                    </div>
                    <p className={styles.itemName}>{item.name}</p>
                    {item.colorLabel && (
                        <span className={styles.itemTonePill}>
                            <span
                                className={styles.itemToneDot}
                                style={{ backgroundColor: TONE_HEX[item.colorId] || "#D4AF37" }}
                            />
                            {item.colorLabel}
                        </span>
                    )}
                </motion.div>
            ))}
        </motion.div>
    );
}

export default function OutfitResult({
    weather,
    event,
    onEventChange,
    outfits = [],
    items = [],
    loading,
    formulaName,
    weatherGuidance,
    onResetVibe,
    onStartOver,
}) {
    const displayOutfits =
        outfits.length > 0
            ? outfits
            : items.length > 0
            ? [{ header: "OUTFIT 1 OF 1 • TODAY'S LOOK", items, whyItWorks: null, howToWear: [] }]
            : [];

    return (
        <div className={styles.container}>
            {/* Live Weather Panel */}
            <div className={styles.weatherPanel}>
                <div className={styles.weatherMain}>
                    <span className={styles.weatherEmoji}>{weather?.emoji || "☁️"}</span>
                    <div>
                        <p className={styles.weatherTemp}>{weather?.temp ?? "--"}°C</p>
                        <p className={styles.conditionLabel}>{weather?.conditionLabel || "Cloudy"}</p>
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

            {/* Ready-to-Wear Look Title */}
            {formulaName && (
                <div className={styles.formulaHeader}>
                    <p className={styles.vibeLabel}>Today&apos;s Ready-to-Wear Looks</p>
                    <h3 className={styles.formulaTitle}>{formulaName}</h3>
                </div>
            )}

            {/* Weather-Driven Layering Callout */}
            {weatherGuidance && (
                <motion.div
                    className={styles.reasoning}
                    style={{ marginTop: 0, marginBottom: "1.75rem" }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <p className={styles.reasoningLabel}>
                        <CloudSun size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
                        {weatherGuidance.badge}
                    </p>
                    <p className={styles.reasoningText}>{weatherGuidance.text}</p>
                </motion.div>
            )}

            {/* Outfit Suggestions (2–3 Distinct Combinations) */}
            {loading ? (
                <div className={styles.loading}>
                    <Loader2 className={styles.spinner} size={28} />
                    <p>Putting your outfits together...</p>
                </div>
            ) : displayOutfits.length === 0 ? (
                <div className={styles.empty}>
                    <p>No pieces matched in your closet yet.</p>
                    <p style={{ opacity: 0.6, fontSize: "0.85rem" }}>
                        Add a few tops, bottoms, and shoes — or shop the curated picks below.
                    </p>
                </div>
            ) : (
                <div className={styles.outfitsList}>
                    {displayOutfits.map((outfit, idx) => (
                        <div key={idx} className={styles.outfitBlock}>
                            <p className={styles.outfitBlockHeader}>{outfit.header}</p>
                            <OutfitCardsGrid items={outfit.items} />

                            {outfit.whyItWorks && (
                                <p className={styles.whyItWorks}>
                                    <b>Why This Works:</b> {outfit.whyItWorks}
                                </p>
                            )}

                            {outfit.howToWear && outfit.howToWear.length > 0 && (
                                <div className={styles.checklist} style={{ marginTop: "1rem" }}>
                                    <p className={styles.checklistLabel}>How to Wear It</p>
                                    {outfit.howToWear.map((tip, tIdx) => (
                                        <div key={tIdx} className={styles.checkItem}>
                                            <div className={styles.checkIcon}>✓</div>
                                            <p>{tip}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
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
                    <RefreshCcw size={16} /> Change Mood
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
