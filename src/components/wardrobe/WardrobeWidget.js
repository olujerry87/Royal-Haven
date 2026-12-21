"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import IdentityPicker from "./IdentityPicker";
import ClosetBuilder from "./ClosetBuilder";
import ContextPicker from "./ContextPicker";
import OutfitResult from "./OutfitResult";
import NudgeCard from "./NudgeCard";
import styles from "./WardrobeWidget.module.css";

function getWardrobeId() {
    if (typeof window === "undefined") return null;
    let id = localStorage.getItem("wardrobe_id");
    if (!id) {
        try {
            id = crypto.randomUUID();
        } catch {
            id = "xxxx-xxxx-4xxx-yxxx-xxxx".replace(/[xy]/g, (c) => {
                const r = (Math.random() * 16) | 0;
                const v = c === "x" ? r : (r & 0x3) | 0x8;
                return v.toString(16);
            });
        }
        localStorage.setItem("wardrobe_id", id);
    }
    return id;
}

const SCREENS = ["profile", "closet", "context", "outfit"];

const slide = {
    initial: { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -24 },
    transition: { duration: 0.28 },
};

export default function WardrobeWidget() {
    const [screen, setScreen] = useState("profile");
    const [wardrobeId, setWardrobeId] = useState(null);
    const [gender, setGender] = useState(null);
    const [vibe, setVibe] = useState("minimalist");
    const [weather, setWeather] = useState(null);
    const [event, setEvent] = useState("casual");
    const [items, setItems] = useState([]);
    const [closetIds, setClosetIds] = useState(new Set());
    const [itemColors, setItemColors] = useState({});
    const [recommendation, setRecommendation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [recLoading, setRecLoading] = useState(false);
    const [cityLoading, setCityLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    const fetchWeather = async (lat, lon, city = null) => {
        try {
            const params = city
                ? `city=${encodeURIComponent(city)}`
                : `lat=${lat}&lon=${lon}`;
            const res = await fetch(`/api/wardrobe/weather?${params}`, { cache: "no-store" });
            const data = await res.json();
            setWeather(data);
            return data;
        } catch {
            const fallback = { temp: 2, feels_like: -1, temp_max: 3, temp_min: -3, condition: "cloudy", conditionLabel: "Cloudy", emoji: "☁️", cityName: "Ottawa, Canada" };
            setWeather(fallback);
            return fallback;
        }
    };

    useEffect(() => {
        const id = getWardrobeId();
        setWardrobeId(id);
        fetchWeather(null, null, "Ottawa");
        setMounted(true);
    }, []);

    if (!mounted) return <div className={styles.loadingWidget}>Loading Your Stylist...</div>;

    const fetchItems = async (id, filterGender) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/wardrobe/init?wardrobe_id=${id}`);
            const data = await res.json();
            const filtered = data.templates?.filter((item) => {
                const tags = item.weather_tags || [];
                return tags.includes("unisex") || tags.includes(filterGender);
            }) || [];
            setItems(filtered);
            setClosetIds(new Set(data.closetIds || []));
        } catch (err) {
            console.error("Init failed", err);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileComplete = (selectedGender, selectedVibe) => {
        setGender(selectedGender);
        setVibe(selectedVibe);
        localStorage.setItem("wardrobe_gender", selectedGender);
        localStorage.setItem("wardrobe_vibe", selectedVibe);

        const storedId = localStorage.getItem("wardrobe_id") || getWardrobeId();
        setWardrobeId(storedId);
        setScreen("closet");
        fetchItems(storedId, selectedGender);
    };

    const handleToggle = async (templateId, currentlyOwned) => {
        const action = currentlyOwned ? "remove" : "add";
        setClosetIds((prev) => {
            const next = new Set(prev);
            action === "add" ? next.add(templateId) : next.delete(templateId);
            return next;
        });
        await fetch("/api/wardrobe/closet", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ wardrobe_id: wardrobeId, template_id: templateId, action }),
        });
    };

    // 1-click Starter Essentials fill to eliminate decision fatigue
    const handleQuickFill = async () => {
        if (!items.length || !wardrobeId) return;
        const pickMatches = (regex, count) =>
            items.filter((i) => regex.test(`${i.category} ${i.name}`.toLowerCase())).slice(0, count);

        const starter = [
            ...pickMatches(/tee|shirt|blouse|turtleneck/, 2),
            ...pickMatches(/jean|chino|slack|trouser|skirt/, 2),
            ...pickMatches(/blazer|overcoat|coat|jacket|hoodie/, 1),
            ...pickMatches(/loafer|sneaker|boot|heel/, 2),
        ];

        const uniqueStarter = [...new Map(starter.map((i) => [i.id, i])).values()];
        const toAdd = uniqueStarter.filter((i) => !closetIds.has(i.id));

        setClosetIds((prev) => {
            const next = new Set(prev);
            uniqueStarter.forEach((i) => next.add(i.id));
            return next;
        });

        await Promise.all(
            toAdd.map((item) =>
                fetch("/api/wardrobe/closet", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ wardrobe_id: wardrobeId, template_id: item.id, action: "add" }),
                })
            )
        );
    };

    const handleColorChange = (itemId, colorId) => {
        setItemColors((prev) => {
            const current = prev[itemId] || [];
            if (current.includes(colorId)) {
                return { ...prev, [itemId]: [] };
            }
            return { ...prev, [itemId]: [colorId] };
        });
    };

    const fetchRecommendation = async (overrideEvent = event, overrideWeather = weather) => {
        if (!overrideWeather || !wardrobeId) return;
        setRecLoading(true);
        try {
            const res = await fetch("/api/wardrobe/recommend", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    wardrobe_id: wardrobeId,
                    weather: overrideWeather,
                    event: overrideEvent,
                    gender,
                    vibe,
                    itemColors,
                }),
            });
            const data = await res.json();
            setRecommendation(data);
        } catch (err) {
            console.error(err);
        } finally {
            setRecLoading(false);
        }
    };

    const handleCitySearch = async (city) => {
        setCityLoading(true);
        const newWeather = await fetchWeather(null, null, city);
        setCityLoading(false);
        if (screen === "outfit" && wardrobeId) {
            fetchRecommendation(event, newWeather);
        }
    };

    const handleContextComplete = (selectedEvent) => {
        setEvent(selectedEvent);
        setScreen("outfit");
        fetchRecommendation(selectedEvent);
    };

    const handleEventChange = (newEvent) => {
        setEvent(newEvent);
        fetchRecommendation(newEvent);
    };

    const handleResetVibe = () => {
        setRecommendation(null);
        setScreen("profile");
    };

    const handleStartOver = () => {
        localStorage.removeItem("wardrobe_gender");
        localStorage.removeItem("wardrobe_vibe");
        localStorage.removeItem("wardrobe_id");
        setGender(null);
        setVibe("minimalist");
        setRecommendation(null);
        setItems([]);
        setClosetIds(new Set());
        setItemColors({});
        setScreen("profile");
        setWardrobeId(getWardrobeId());
    };

    return (
        <div className={styles.widget}>
            {/* Streamlined 4-Step Progress Indicator */}
            <div className={styles.steps}>
                {SCREENS.map((s, i) => (
                    <span
                        key={s}
                        className={`${styles.step} ${screen === s ? styles.activeStep : ""} ${SCREENS.indexOf(screen) > i ? styles.doneStep : ""}`}
                    />
                ))}
            </div>

            <AnimatePresence mode="wait">
                {screen === "profile" && (
                    <motion.div key="profile" {...slide}>
                        <IdentityPicker onSelect={handleProfileComplete} />
                    </motion.div>
                )}

                {screen === "closet" && (
                    <motion.div key="closet" {...slide}>
                        <ClosetBuilder
                            items={items}
                            closetIds={closetIds}
                            itemColors={itemColors}
                            onToggle={handleToggle}
                            onColorChange={handleColorChange}
                            onQuickFill={handleQuickFill}
                            onDone={() => setScreen("context")}
                            loading={loading}
                        />
                    </motion.div>
                )}

                {screen === "context" && (
                    <motion.div key="context" {...slide}>
                        <ContextPicker
                            weather={weather}
                            onEventSelect={handleContextComplete}
                            onCitySearch={handleCitySearch}
                            loading={cityLoading}
                        />
                    </motion.div>
                )}

                {screen === "outfit" && (
                    <motion.div key="outfit" {...slide}>
                        <OutfitResult
                            weather={weather}
                            event={event}
                            onEventChange={handleEventChange}
                            items={recommendation?.matchedItems || []}
                            alternateItems={recommendation?.alternateItems || []}
                            formulaName={recommendation?.formulaName || null}
                            weatherGuidance={recommendation?.weatherGuidance || null}
                            howToWear={recommendation?.howToWear || []}
                            loading={recLoading}
                            onResetVibe={handleResetVibe}
                            onStartOver={handleStartOver}
                        />
                        {(recommendation?.missingCategory || recommendation?.ecosystemCurations) && (
                            <NudgeCard
                                missingCategory={recommendation.missingCategory}
                                product={recommendation.nudgeProduct}
                                ecosystemCurations={recommendation.ecosystemCurations}
                            />
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
