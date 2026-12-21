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

function OutfitCardsGrid({ items }) {
    return (
        <motion.div className={styles.outfitGrid} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {items.map((item, i) => (
                <motion.div
                    key={item.id}
                    className={styles.outfitCard}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                >
                    <div className={styles.itemIcon}>
                        {item.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.image_url} alt={item.name} className={styles.itemImg} />
                        ) : (
                            <WardrobeIcon category={item.category} name={item.name} size={32} color="#FAF9F6" />
                        )}
                    </div>
                    <p className={styles.itemName}>
                        {item.colorLabel ? `${item.colorLabel} ` : ""}
                        {item.name}
                    </p>
                </motion.div>
            ))}
        </motion.div>
    );
}

export default function OutfitResult({
    weather,
    event,
    onEventChange,
    items,
    alternateItems = [],
    loading,
    formulaName,
    weatherGuidance,
    howToWear = [],
    onResetVibe,
    onStartOver,
}) {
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
                    <p className={styles.vibeLabel}>Today&apos;s Ready-to-Wear Look</p>
                    <h3 className={styles.formulaTitle}>{formulaName}</h3>
                </div>
            )}

            {/* Primary Outfit Combination */}
            {loading ? (
                <div className={styles.loading}>
                    <Loader2 className={styles.spinner} size={28} />
                    <p>Putting your outfit together...</p>
                </div>
            ) : items.length === 0 ? (
                <div className={styles.empty}>
                    <p>No pieces matched in your closet yet.</p>
                    <p style={{ opacity: 0.6, fontSize: "0.85rem" }}>
                        Add a few tops, bottoms, and shoes — or shop the curated picks below.
                    </p>
                </div>
            ) : (
                <>
                    <OutfitCardsGrid items={items} />

                    {/* Alternate Outfit Combo if available */}
                    {alternateItems.length > 0 && (
                        <div className={styles.altSection}>
                            <p className={styles.altLabel}>Option 2 · Alternate Combo</p>
                            <OutfitCardsGrid items={alternateItems} />
                        </div>
                    )}
                </>
            )}

            {/* Weather-Driven Layering Callout */}
            {weatherGuidance && (
                <motion.div
                    className={styles.reasoning}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 }}
                >
                    <p className={styles.reasoningLabel}>
                        <CloudSun size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
                        {weatherGuidance.badge}
                    </p>
                    <p className={styles.reasoningText}>{weatherGuidance.text}</p>
                </motion.div>
            )}

            {/* Plain-English How to Wear It */}
            {howToWear.length > 0 && (
                <div className={styles.checklist}>
                    <p className={styles.checklistLabel}>How to Wear It</p>
                    {howToWear.map((tip, idx) => (
                        <div key={idx} className={styles.checkItem}>
                            <div className={styles.checkIcon}>✓</div>
                            <p>{tip}</p>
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
