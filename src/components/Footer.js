"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Instagram, Facebook, Mail } from "lucide-react";
import styles from "./Footer.module.css";
import { SITE_MEDIA } from "@/config/media";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
    const { t } = useLanguage();
    const [nlEmail, setNlEmail] = useState("");
    const [nlConsent, setNlConsent] = useState(false);
    const [nlStatus, setNlStatus] = useState(null);
    const [nlLoading, setNlLoading] = useState(false);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        if (!nlEmail.trim() || !nlConsent) {
            setNlStatus({ ok: false, msg: "Please enter your email and check the consent box." });
            return;
        }
        setNlLoading(true);
        setNlStatus(null);
        try {
            const res = await fetch("/api/email/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: nlEmail.trim(), consent: true, source: "footer_newsletter" }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Subscription failed");
            localStorage.setItem("rh_subscriber_email", nlEmail.trim().toLowerCase());
            localStorage.setItem("rh_marketing_consent", "true");
            setNlEmail("");
            setNlStatus({ ok: true, msg: "✨ Welcome to Royal Haven! Check your inbox for 10% off." });
        } catch (err) {
            setNlStatus({ ok: false, msg: err.message });
        } finally {
            setNlLoading(false);
        }
    };

    return (
        <footer className={styles.footer}>
            {/* Three-layer dynamic sliding waves — 3-period SVG tiles with independent speeds */}
            <div className={styles.waveWrapper}>
                {/* Ghost layer — most transparent, tallest crests, slow */}
                <svg
                    className={styles.waveSvgDeep}
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 4320 180"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        fill="rgba(11,11,11,0.22)"
                        d="M0,40 C360,40 360,120 720,120 C1080,120 1080,40 1440,40 C1800,40 1800,120 2160,120 C2520,120 2520,40 2880,40 C3240,40 3240,120 3600,120 C3960,120 3960,40 4320,40 L4320,180 L0,180 Z"
                    />
                </svg>
                {/* Mid layer — semi-transparent, medium height, offset phase (trough first) */}
                <svg
                    className={styles.waveSvgBack}
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 4320 180"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        fill="rgba(11,11,11,0.52)"
                        d="M0,145 C360,145 360,55 720,55 C1080,55 1080,145 1440,145 C1800,145 1800,55 2160,55 C2520,55 2520,145 2880,145 C3240,145 3240,55 3600,55 C3960,55 3960,145 4320,145 L4320,180 L0,180 Z"
                    />
                </svg>
                {/* Front layer — solid footer color, lowest crests, fastest, single smooth wave per period */}
                <svg
                    className={styles.waveSvgFront}
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 4320 180"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        fill="#0b0b0b"
                        d="M0,75 C360,75 360,135 720,135 C1080,135 1080,75 1440,75 C1800,75 1800,135 2160,135 C2520,135 2520,75 2880,75 C3240,75 3240,135 3600,135 C3960,135 3960,75 4320,75 L4320,180 L0,180 Z"
                    />
                </svg>
            </div>
            <div className={styles.container}>
                <div className={styles.grid}>
                    {/* Brand Column */}
                    <div className={styles.column}>
                        <div className={styles.brandWrapper}>
                            <Image
                                src={SITE_MEDIA.logos.footer}
                                alt="Wura & Ewa"
                                width={315}
                                height={60}
                                className={styles.logo}
                            />
                        </div>
                        <p className={styles.tagline}>
                            {t("footer.tagline", "Where heritage meets modern luxury. Fashion & Artistry redefined.")}
                        </p>
                        {/* Miniature Proportional Canada flag matching user attachment */}
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 640 480"
                            width="54"
                            height="40"
                            role="img"
                            aria-label="Canadian flag"
                            style={{ marginTop: '0.8rem', display: 'block', opacity: 0.85, border: '1px solid rgba(255, 255, 255, 0.25)' }}
                        >
                            {/* White flag background */}
                            <rect width="640" height="480" fill="var(--off-white)" />
                            {/* Left black stripe */}
                            <rect x="0" y="0" width="160" height="480" fill="#0b0b0b" />
                            {/* Right black stripe */}
                            <rect x="480" y="0" width="160" height="480" fill="#0b0b0b" />
                            {/* Official 11-point maple leaf in black */}
                            <path
                                fill="#0b0b0b"
                                d="M201 232l-13.3 4.4 61.4 54c4.7 13.7-1.6 17.8-5.6 25l66.6-8.4-1.6 67 13.9-.3-3.1-66.6 66.7 8c-4.1-8.7-7.8-13.3-4-27.2l61.3-51-10.7-4c-8.8-6.8 3.8-32.6 5.6-48.9 0 0-35.7 12.3-38 5.8l-9.2-17.5-32.6 35.8c-3.5.9-5-.5-5.9-3.5l15-74.8-23.8 13.4q-3.2 1.3-5.2-2.2l-23-46-23.6 47.8q-2.8 2.5-5 .7L264 130.8l13.7 74.1c-1.1 3-3.7 3.8-6.7 2.2l-31.2-35.3c-4 6.5-6.8 17.1-12.2 19.5s-23.5-4.5-35.6-7c4.2 14.8 17 39.6 9 47.7"
                            />
                        </svg>
                    </div>

                    {/* Explore Column */}
                    <div className={styles.column}>
                        <h4>{t("footer.explore", "Explore")}</h4>
                        <Link href="/shop" className={styles.link}>{t("nav.shop", "Shop Wura")}</Link>
                        <Link href="/services" className={styles.link}>{t("nav.services", "Book Ewa")}</Link>
                        <Link href="/about" className={styles.link}>{t("nav.heritage", "Our Heritage")}</Link>
                        <Link href="/blog" className={styles.link}>{t("nav.blog", "Blog")}</Link>
                        <Link href="/gift-card" className={styles.link}>{t("nav.giftCards", "Gift Cards")}</Link>
                    </div>

                    {/* Support Column */}
                    <div className={styles.column}>
                        <h4>{t("footer.support", "Support")}</h4>
                        <Link href="/services/book" className={styles.link}>{t("footer.contactUs", "Contact Us")}</Link>
                        <Link href="/shipping" className={styles.link}>{t("footer.shippingReturns", "Shipping & Returns")}</Link>
                        <Link href="/#faq" className={styles.link}>{t("footer.faq", "FAQ")}</Link>
                    </div>

                    {/* Legal Column */}
                    <div className={styles.column}>
                        <h4>{t("footer.legal", "Legal")}</h4>
                        <Link href="/accessibility" className={styles.link}>{t("footer.accessibility", "Accessibility")}</Link>
                        <Link href="/terms" className={styles.link}>{t("footer.terms", "Terms of Use")}</Link>
                        <Link href="/privacy" className={styles.link}>{t("footer.privacy", "Privacy Policy")}</Link>
                    </div>

                    {/* Social/Newsletter Column */}
                    <div className={styles.column}>
                        <h4>{t("footer.connect", "Connect")}</h4>
                        <div className={styles.socials}>
                            <a 
                                href={process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/royal_haven?igsh=MXZhM3MwdnpyOXZoYQ=="} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                aria-label="Follow us on Instagram"
                            >
                                <Instagram size={20} />
                            </a>
                            <a 
                                href={process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/share/1DQbZ7qejd/?mibextid=wwXIfr"} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                aria-label="Follow us on Facebook"
                            >
                                <Facebook size={20} />
                            </a>
                            <a href="mailto:royalhaven@bezaleelgroup.ca" aria-label="Send us an Email"><Mail size={20} /></a>
                        </div>
                        <div style={{ marginTop: '0.5rem', marginBottom: '1.5rem', fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)' }}>
                            <p>royalhaven@bezaleelgroup.ca</p>
                            <p>+1 (613) 286-0661</p>
                        </div>
                        <div className={styles.newsletter}>
                            <p>{t("footer.newsletterText", "Subscribe for exclusive updates.")}</p>
                            <form className={styles.form} onSubmit={handleSubscribe}>
                                <label htmlFor="newsletter-email" className="sr-only">Email Address</label>
                                <input 
                                    type="email" 
                                    id="newsletter-email"
                                    value={nlEmail}
                                    onChange={(e) => setNlEmail(e.target.value)}
                                    placeholder={t("footer.newsletterPlaceholder", "Your email")} 
                                    className={styles.input}
                                    required
                                />
                                <button type="submit" className={styles.btn} disabled={nlLoading} aria-label="Subscribe to newsletter">
                                    {nlLoading ? "..." : t("footer.newsletterButton", "Join")}
                                </button>
                            </form>
                            <label style={{ display: "flex", alignItems: "flex-start", gap: "0.45rem", marginTop: "0.6rem", fontSize: "0.72rem", color: "rgba(255,255,255,0.7)", cursor: "pointer", lineHeight: 1.35 }}>
                                <input
                                    type="checkbox"
                                    checked={nlConsent}
                                    onChange={(e) => setNlConsent(e.target.checked)}
                                    style={{ marginTop: "2px" }}
                                />
                                <span>I agree to receive Royal Haven style updates &amp; offers.</span>
                            </label>
                            {nlStatus && (
                                <p style={{ marginTop: "0.5rem", fontSize: "0.75rem", color: nlStatus.ok ? "#D4AF37" : "#FF8A80" }}>
                                    {nlStatus.msg}
                                </p>
                            )}
                        </div>
                    </div>
                </div>


                <div className={styles.bottom}>
                    <p className={styles.scripture}>
                        "She is clothed with strength and dignity; she can laugh at the days to come." — Proverbs 31:25
                    </p>
                    <p className={styles.scripture}>
                        "Finally, brothers and sisters, whatever is true, whatever is noble, whatever is right, whatever is pure, whatever is lovely, whatever is admirable—if anything is excellent or praiseworthy—think about such things." — Philippians 4:8
                    </p>
                    <br />
                    <p style={{ color: 'var(--gold)', opacity: 0.85, fontSize: '0.85rem' }}>
                        &copy; {new Date().getFullYear()} MidasMark. All rights reserved. | a Bezaleel Group Subsidiary
                    </p>
                </div>
            </div>
        </footer>
    );
}
