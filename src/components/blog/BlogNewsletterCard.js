"use client";

import { useState } from "react";
import { Sparkles, CheckCircle2 } from "lucide-react";
import styles from "./BlogNewsletterCard.module.css";

export default function BlogNewsletterCard({
    source = "blog_page",
    title = "Get Trends, Offers & Featured Stories",
    subtitle = "Join the Royal Haven Journal for monthly style trends, early drop access, exclusive offers, and Ewa beauty tips — zero spam, unsubscribe anytime.",
}) {
    const [firstName, setFirstName] = useState("");
    const [email, setEmail] = useState("");
    const [consent, setConsent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim() || !consent) {
            setStatus({ ok: false, msg: "Please enter your email and confirm consent to receive updates." });
            return;
        }
        setLoading(true);
        setStatus(null);
        try {
            const res = await fetch("/api/email/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email.trim(),
                    firstName: firstName.trim(),
                    consent: true,
                    source,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not subscribe right now.");
            localStorage.setItem("rh_subscriber_email", email.trim().toLowerCase());
            localStorage.setItem("rh_marketing_consent", "true");
            setFirstName("");
            setEmail("");
            setStatus({ ok: true, msg: "You're in! Watch your inbox for our welcome gift (10% off) & monthly Journal." });
        } catch (err) {
            setStatus({ ok: false, msg: err.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className={styles.card} aria-label="Journal Newsletter Signup">
            <div className={styles.badge}>
                <Sparkles size={13} /> Royal Haven Routine Dispatch
            </div>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.subtitle}>{subtitle}</p>

            {status?.ok ? (
                <div className={styles.successBox}>
                    <CheckCircle2 size={20} />
                    <span>{status.msg}</span>
                </div>
            ) : (
                <form className={styles.form} onSubmit={handleSubmit}>
                    <div className={styles.row}>
                        <input
                            type="text"
                            placeholder="First name (optional)"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className={styles.input}
                            aria-label="First name"
                        />
                        <input
                            type="email"
                            placeholder="Your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={styles.input}
                            required
                            aria-label="Email address"
                        />
                        <button type="submit" disabled={loading} className={styles.button}>
                            {loading ? "Joining..." : "Subscribe"}
                        </button>
                    </div>
                    <label className={styles.consent}>
                        <input
                            type="checkbox"
                            checked={consent}
                            onChange={(e) => setConsent(e.target.checked)}
                        />
                        <span>I agree to receive Royal Haven blog updates, style trends, and site offers by email.</span>
                    </label>
                    {status && !status.ok && <p className={styles.errorMsg}>{status.msg}</p>}
                </form>
            )}
        </section>
    );
}
