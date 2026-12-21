"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Sparkles, Crown, ShoppingBag, Palette } from "lucide-react";
import styles from "./NudgeCard.module.css";

export default function NudgeCard({ missingCategory, product, ecosystemCurations }) {
    if (!missingCategory && !ecosystemCurations) return null;

    const price = product?.prices?.regular_price
        ? `$${(product.prices.regular_price / 100).toFixed(2)}`
        : product?.price
        ? `$${product.price}`
        : null;

    const img = product?.images?.[0]?.src || null;
    const name = product?.name || (missingCategory ? missingCategory.replace(/_/g, " ") : "Wura Signature Piece");
    const slug = product?.slug || "";

    const ADVICE_MAP = {
        blazer: "A well-tailored blazer ties the silhouette together, giving you that Royal authority.",
        trenchcoat: "The trench is the ultimate layering piece for weather shifts — functional yet sharp.",
        loafers: "Switching to a loafer elevates straight-leg denim and trousers into an effortless daily uniform.",
        dress_shoes: "A crisp pair of dress shoes anchors this executive formula.",
        sneakers: "A clean minimalist sneaker keeps the look modern, grounded, and ready for movement.",
        ankle_boots: "Boots add sleek structure and weather protection for cooler days.",
        hoodie: "A structured layer adds street-heritage edge to your minimalist base.",
    };

    const advice = missingCategory
        ? (ADVICE_MAP[missingCategory] || `Adding a quality ${missingCategory.replace(/_/g, " ")} completes the Third Piece balance.`)
        : "Complete your look across the Royal Haven ecosystem — Wura pieces, Ewa glam, and Gele.";

    return (
        <motion.div
            className={styles.nudge}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
        >
            <div className={styles.header}>
                <p className={styles.tagline}>Complete Your Look · Royal Haven Ecosystem</p>
                <h4 className={styles.advice}>&ldquo;{advice}&rdquo;</h4>
            </div>

            {/* WooCommerce Product Match if available */}
            {product && (
                <div className={styles.productSection}>
                    <p className={styles.suggestionLabel}>Suggested Wura Piece:</p>
                    <div className={styles.card}>
                        {img && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt={name} className={styles.productImg} />
                        )}
                        <div className={styles.info}>
                            <p className={styles.category}>{missingCategory?.replace(/_/g, " ")}</p>
                            <h5 className={styles.productName}>{name}</h5>
                            {price && <p className={styles.price}>{price}</p>}
                        </div>
                        {slug && (
                            <Link href={`/shop/${slug}`} className={styles.miniCta}>
                                View Item
                            </Link>
                        )}
                    </div>
                </div>
            )}

            {/* Ecosystem Cross-Sell Grid: Wura Pieces, Ewa Makeup, Matching Gele */}
            {ecosystemCurations && (
                <div className={styles.ecoGrid}>
                    {ecosystemCurations.accessory && (
                        <div className={styles.ecoCard}>
                            <div className={styles.ecoTop}>
                                <ShoppingBag size={16} className={styles.ecoIcon} />
                                <span className={styles.ecoLabel}>Wura &amp; Accessories</span>
                            </div>
                            <h5 className={styles.ecoTitle}>{ecosystemCurations.accessory.title}</h5>
                            <p className={styles.ecoDesc}>{ecosystemCurations.accessory.detail}</p>
                            <Link href={ecosystemCurations.accessory.href} className={styles.ecoLink}>
                                {ecosystemCurations.accessory.cta} →
                            </Link>
                        </div>
                    )}

                    {ecosystemCurations.makeup && (
                        <div className={styles.ecoCard}>
                            <div className={styles.ecoTop}>
                                <Palette size={16} className={styles.ecoIcon} />
                                <span className={styles.ecoLabel}>Makeup by Ewa</span>
                            </div>
                            <h5 className={styles.ecoTitle}>{ecosystemCurations.makeup.title}</h5>
                            <p className={styles.ecoDesc}>{ecosystemCurations.makeup.detail}</p>
                            <Link href={ecosystemCurations.makeup.href} className={styles.ecoLink}>
                                {ecosystemCurations.makeup.cta} →
                            </Link>
                        </div>
                    )}

                    {ecosystemCurations.gele && (
                        <div className={styles.ecoCard}>
                            <div className={styles.ecoTop}>
                                <Crown size={16} className={styles.ecoIcon} />
                                <span className={styles.ecoLabel}>Matching Gele</span>
                            </div>
                            <h5 className={styles.ecoTitle}>{ecosystemCurations.gele.title}</h5>
                            <p className={styles.ecoDesc}>{ecosystemCurations.gele.detail}</p>
                            <Link href={ecosystemCurations.gele.href} className={styles.ecoLink}>
                                {ecosystemCurations.gele.cta} →
                            </Link>
                        </div>
                    )}
                </div>
            )}

            <div className={styles.bookRow}>
                <Link href="/services/book" className={styles.bookBtn}>
                    <Sparkles size={14} /> Book Full Ewa Styling Session
                </Link>
            </div>
        </motion.div>
    );
}
