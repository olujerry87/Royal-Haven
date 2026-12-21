"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Venus, Mars, Sparkles } from "lucide-react";
import styles from "./IdentityPicker.module.css";

const VIBES = [
    { id: "minimalist", label: "Clean & Minimal", desc: "Effortless, crisp, timeless" },
    { id: "street",     label: "Street & Edge",   desc: "Relaxed, bold, expressive" },
    { id: "formal",     label: "Sharp & Tailored", desc: "Polished, structured, regal" },
];

export default function IdentityPicker({ onSelect }) {
    const [selectedGender, setSelectedGender] = useState(null);
    const [selectedVibe, setSelectedVibe] = useState(null);

    const handleGender = (g) => {
        setSelectedGender(g);
        if (selectedVibe) onSelect(g, selectedVibe);
    };

    const handleVibe = (v) => {
        setSelectedVibe(v);
        if (selectedGender) onSelect(selectedGender, v);
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Sparkles size={24} className={styles.icon} />
                <h2>Let&apos;s Style Your Day</h2>
                <p>Pick your fit and mood — takes 5 seconds, no sign-up needed.</p>
            </div>

            {/* Step 1A: Fit */}
            <p className={styles.sectionLabel}>1. Who are we styling?</p>
            <div className={styles.selectionGrid}>
                <motion.button
                    type="button"
                    className={`${styles.optionCard} ${selectedGender === "female" ? styles.selectedCard : ""}`}
                    whileHover={{ scale: 1.03, borderColor: "var(--gold)" }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleGender("female")}
                >
                    <div className={styles.iconCircle}>
                        <Venus size={32} strokeWidth={1.5} />
                    </div>
                    <span>Female</span>
                </motion.button>

                <motion.button
                    type="button"
                    className={`${styles.optionCard} ${selectedGender === "male" ? styles.selectedCard : ""}`}
                    whileHover={{ scale: 1.03, borderColor: "var(--gold)" }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleGender("male")}
                >
                    <div className={styles.iconCircle}>
                        <Mars size={32} strokeWidth={1.5} />
                    </div>
                    <span>Male / Unisex</span>
                </motion.button>
            </div>

            {/* Step 1B: Style Mood */}
            <p className={styles.sectionLabel}>2. Pick your mood</p>
            <div className={styles.vibeGrid}>
                {VIBES.map((v) => (
                    <button
                        key={v.id}
                        type="button"
                        className={`${styles.vibeCard} ${selectedVibe === v.id ? styles.selectedCard : ""}`}
                        onClick={() => handleVibe(v.id)}
                    >
                        <strong>{v.label}</strong>
                        <small>{v.desc}</small>
                    </button>
                ))}
            </div>
        </div>
    );
}
