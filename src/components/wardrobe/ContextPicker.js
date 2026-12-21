"use client";

import { useState } from "react";
import { MapPin, Briefcase, Coffee, Heart, Dumbbell, Sparkles, Crown } from "lucide-react";
import styles from "./ContextPicker.module.css";

const EVENTS = [
    { id: "work",   label: "Work",   sub: "Tailored & sharp",        icon: Briefcase, color: "#D4AF37" },
    { id: "event",  label: "Event",  sub: "Gala, wedding & Gele",    icon: Crown,     color: "#C8A2C8" },
    { id: "casual", label: "Casual", sub: "Elevated daily uniform",  icon: Coffee,    color: "#8E8E93" },
    { id: "date",   label: "Date",   sub: "Soft & magnetic",         icon: Heart,     color: "#FF3B30" },
    { id: "gym",    label: "Active", sub: "Breathable & sleek",      icon: Dumbbell,  color: "#30D158" },
];

export default function ContextPicker({ weather, onEventSelect, onCitySearch, loading }) {
    const [cityInput, setCityInput] = useState("");

    const handleSearch = (e) => {
        e.preventDefault();
        if (cityInput.trim()) {
            onCitySearch(cityInput.trim());
            setCityInput("");
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Sparkles size={24} className={styles.icon} />
                <h2>I&apos;m wearing this today for...</h2>
                <p>Select your occasion and local climate — we&apos;ll pair your pieces, Ewa glam, and Gele.</p>
            </div>

            {/* Weather Confirmation */}
            <div className={styles.weatherCard}>
                <div className={styles.location}>
                    <MapPin size={16} />
                    <span>{weather?.cityName || "Ottawa, Canada"}</span>
                </div>
                {weather?.cityNotFound && (
                    <p style={{ fontSize: "0.75rem", color: "#F4C430", margin: 0 }}>
                        Couldn&apos;t find that city — showing Ottawa, Canada instead.
                    </p>
                )}
                <div className={styles.temp}>
                    <span className={styles.degree}>{weather?.temp ?? 18}°C</span>
                    <span className={styles.condition}>
                        {weather?.emoji || "☀️"} {weather?.conditionLabel || "Clear Skies"}
                    </span>
                    {weather?.temp_max != null && weather?.temp_min != null && (
                        <span className={styles.highLow}>H:{weather.temp_max}° L:{weather.temp_min}°</span>
                    )}
                </div>

                <form onSubmit={handleSearch} className={styles.searchForm}>
                    <input
                        type="text"
                        placeholder="Search city (e.g. Toronto)..."
                        value={cityInput}
                        onChange={(e) => setCityInput(e.target.value)}
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? "..." : "Search"}
                    </button>
                </form>
            </div>

            {/* Occasion Selection */}
            <div className={styles.eventGrid}>
                {EVENTS.map((event) => {
                    const Icon = event.icon;
                    return (
                        <button
                            key={event.id}
                            type="button"
                            className={styles.eventCard}
                            onClick={() => onEventSelect(event.id)}
                            style={{ "--brand-color": event.color }}
                        >
                            <div className={styles.eventIcon}>
                                <Icon size={26} />
                            </div>
                            <span>{event.label}</span>
                            <small style={{ fontSize: "0.7rem", opacity: 0.55 }}>{event.sub}</small>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
