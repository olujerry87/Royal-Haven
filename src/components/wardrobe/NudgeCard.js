"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Sparkles, Crown, ShoppingBag, Palette, ArrowRight } from "lucide-react";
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

    const missingLabel = missingCategory ? missingCategory.replace(/_/g, " ") : null;

    return (
        <motion.div
            className={styles.nudge}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
        >
            <div className={styles.header}>
                <p className={styles.tagline}>Elevate Your Look</p>
                <h4 className={styles.advice}>
                    {missingLabel
                        ? `Missing a ${missingLabel}? Upgrade your rotation with Royal Haven.`
                        : "Finish your outfit with Wura pieces, Ewa glam, and Gele."}
                </h4>
            </div>

            {/* Primary Shopping CTA Banner */}
            <div className={styles.primaryShopBanner}>
                <div>
                    <p className={styles.shopBannerTitle}>
                        {missingLabel ? `Shop ${missingLabel}s & Tailored Layers` : "Explore the Wura Collection"}
                    </p>
                    <p className={styles.shopBannerSub}>
                        Handcrafted indigenous fashion designed to mix effortlessly with your closet.
                    </p>
                </div>
                <Link href="/shop" className={styles.primaryShopBtn}>
                    <ShoppingBag size={16} /> Shop Wura Now <ArrowRight size={15} />
                </Link>
            </div>

            {/* WooCommerce Product Match if available */}
            {product && (
                <div className={styles.productSection}>
                    <p className={styles.suggestionLabel}>Recommended Piece for This Look:</p>
                    <div className={styles.card}>
                        {img && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt={name} className={styles.productImg} />
                        )}
                        <div className={styles.info}>
                            <p className={styles.category}>{missingLabel}</p>
                            <h5 className={styles.productName}>{name}</h5>
                            {price && <p className={styles.price}>{price}</p>}
                        </div>
                        {slug && (
                            <Link href={`/shop/${slug}`} className={styles.miniCta}>
                                Shop Item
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
                                <span className={styles.ecoLabel}>Wardrobe Upgrade</span>
                            </div>
                            <h5 className={styles.ecoTitle}>{ecosystemCurations.accessory.title}</h5>
                            <p className={styles.ecoDesc}>{ecosystemCurations.accessory.detail}</p>
                            <Link href={ecosystemCurations.accessory.href} className={styles.ecoBtn}>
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
                            <Link href={ecosystemCurations.makeup.href} className={styles.ecoBtn}>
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
                            <Link href={ecosystemCurations.gele.href} className={styles.ecoBtn}>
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
