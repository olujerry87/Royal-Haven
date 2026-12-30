"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Mail, Send, Eye, Lock, Calendar, Users, ExternalLink,
    RefreshCw, CheckCircle2, AlertCircle, Smartphone, Monitor, Clock
} from "lucide-react";
import styles from "./page.module.css";

const WP_POSTS_URL = "https://royalhavencms.bezaleelgroup.ca/wp-admin/edit.php";

export default function EmailStudioClient() {
    const [secret, setSecret] = useState("");
    const [authedSecret, setAuthedSecret] = useState("");
    const [authError, setAuthError] = useState("");
    const [loading, setLoading] = useState(false);

    const [statusData, setStatusData] = useState(null);
    const [previewHtml, setPreviewHtml] = useState("");
    const [previewSubject, setPreviewSubject] = useState("");
    const [previewMode, setPreviewMode] = useState("desktop");

    // Campaign draft fields
    const [postSlug, setPostSlug] = useState("");
    const [subject, setSubject] = useState("✨ Royal Haven Dispatch: New Trends & Special Offer 👑");
    const [headline, setHeadline] = useState("This Month at Royal Haven ✨");
    const [subHeading, setSubHeading] = useState("Style trends, featured Journal stories, and curated site offers.");
    const [offerTitle, setOfferTitle] = useState("10% Off Your Order + Free Shipping Over $150");
    const [offerText, setOfferText] = useState("Discover small-batch Àṣọ-Òkè, Ankara & Àdìrẹ silhouettes crafted in Canada.");
    const [promoCode, setPromoCode] = useState("FIRST10");
    const [offerUrl, setOfferUrl] = useState("https://royalhaven.bezaleelgroup.ca/shop");
    const [includeMorePosts, setIncludeMorePosts] = useState(true);
    const [testEmail, setTestEmail] = useState("royalhaven@bezaleelgroup.ca");

    const [actionMsg, setActionMsg] = useState(null);
    const [sending, setSending] = useState(false);

    const fetchStatus = async (keyToUse) => {
        setLoading(true);
        setAuthError("");
        try {
            const res = await fetch("/api/email/admin-status", {
                headers: { "x-rh-secret": keyToUse },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Invalid admin secret.");
            setStatusData(data);
            setAuthedSecret(keyToUse);
            if (!postSlug && data.posts?.[0]?.slug) {
                setPostSlug(data.posts[0].slug);
            }
            // Load initial live preview
            await loadPreview(keyToUse, {
                postSlug: postSlug || data.posts?.[0]?.slug || "none",
                subject,
                headline,
                subHeading,
                offerTitle,
                offerText,
                promoCode,
                offerUrl,
                includeMorePosts,
            });
        } catch (err) {
            setAuthError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const loadPreview = async (key = authedSecret, overrides = null) => {
        setActionMsg(null);
        try {
            const payload = overrides || {
                postSlug,
                subject,
                headline,
                subHeading,
                offerTitle,
                offerText,
                promoCode,
                offerUrl,
                includeMorePosts,
            };
            const res = await fetch("/api/email/send-digest", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-rh-secret": key,
                },
                body: JSON.stringify({ ...payload, previewOnly: true }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not render preview.");
            setPreviewHtml(data.html);
            setPreviewSubject(data.subject);
        } catch (err) {
            setActionMsg({ ok: false, text: err.message });
        }
    };

    const sendCampaign = async ({ isTest }) => {
        if (isTest && !testEmail.trim()) {
            setActionMsg({ ok: false, text: "Enter a test email address first." });
            return;
        }
        if (!isTest) {
            const count = statusData?.subscriberCount ?? 0;
            const ok = window.confirm(
                `Send this email right now to ${count} consented subscriber(s)?`
            );
            if (!ok) return;
        }

        setSending(true);
        setActionMsg(null);
        try {
            const res = await fetch("/api/email/send-digest", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-rh-secret": authedSecret,
                },
                body: JSON.stringify({
                    postSlug,
                    subject,
                    headline,
                    subHeading,
                    offerTitle,
                    offerText,
                    promoCode,
                    offerUrl,
                    includeMorePosts,
                    testEmail: isTest ? testEmail.trim() : null,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Send failed.");
            if (isTest) {
                setActionMsg({
                    ok: data.sentCount > 0,
                    text: data.sentCount > 0
                        ? `Test email sent to ${testEmail.trim()}!`
                        : "Request accepted, but no email provider is configured yet (see docs/EMAIL-SETUP.md).",
                });
            } else {
                setActionMsg({
                    ok: true,
                    text: `Broadcast complete: sent to ${data.sentCount} / ${data.totalRecipients} subscriber(s).`,
                });
                fetchStatus(authedSecret);
            }
        } catch (err) {
            setActionMsg({ ok: false, text: err.message });
        } finally {
            setSending(false);
        }
    };

    const handleUnlock = (e) => {
        e.preventDefault();
        if (!secret.trim()) return;
        fetchStatus(secret.trim());
    };

    if (!authedSecret || !statusData) {
        return (
            <main className={styles.main}>
                <div className={styles.lockCard}>
                    <div className={styles.lockIcon}><Lock size={24} /></div>
                    <h1>Royal Haven Email &amp; Blog Studio</h1>
                    <p>
                        Enter your <code>RH_EMAIL_SECRET</code> (or <code>REVALIDATE_SECRET</code>) to manage monthly dispatches, draft special emails, and view subscribers.
                    </p>
                    <form onSubmit={handleUnlock} className={styles.lockForm}>
                        <input
                            type="password"
                            value={secret}
                            onChange={(e) => setSecret(e.target.value)}
                            placeholder="Enter admin secret..."
                            className={styles.input}
                            required
                        />
                        <button type="submit" disabled={loading} className={styles.goldBtn}>
                            {loading ? "Checking..." : "Unlock Studio"}
                        </button>
                    </form>
                    {authError && <p className={styles.errorText}>{authError}</p>}
                </div>
            </main>
        );
    }

    const nextDateLabel = new Date(statusData.nextMonthlyDigest).toLocaleString("en-CA", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
    }) + " UTC";

    return (
        <main className={styles.main}>
            <div className={styles.container}>
                {/* Header */}
                <header className={styles.header}>
                    <div>
                        <span className={styles.kicker}>Royal Haven Admin</span>
                        <h1 className={styles.title}>Email &amp; Blog Studio</h1>
                        <p className={styles.subtitle}>
                            Automatic routine digest runs <strong>once a month</strong> (1st at 15:00 UTC). Draft and send special offers or featured stories here anytime.
                        </p>
                    </div>
                    <div className={styles.headerActions}>
                        <Link href="/blog" className={styles.outlineBtn}>
                            View Live Blog <ExternalLink size={14} />
                        </Link>
                        <a href={WP_POSTS_URL} target="_blank" rel="noopener noreferrer" className={styles.goldBtn}>
                            Write Post in WordPress <ExternalLink size={14} />
                        </a>
                        <button type="button" onClick={() => fetchStatus(authedSecret)} className={styles.iconBtn} title="Refresh stats">
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </header>

                {!statusData.schemaReady && (
                    <div className={styles.warnBanner}>
                        <AlertCircle size={18} />
                        <span>
                            Supabase email tables aren&apos;t set up yet ({statusData.schemaNote}). Run <code>docs/supabase-email-schema.sql</code> in Supabase SQL Editor.
                        </span>
                    </div>
                )}

                {/* Stats Row */}
                <section className={styles.statsGrid}>
                    <div className={styles.statCard}>
                        <Users size={20} className={styles.statIcon} />
                        <div>
                            <p className={styles.statLabel}>Consented Subscribers</p>
                            <p className={styles.statValue}>{statusData.subscriberCount}</p>
                        </div>
                    </div>
                    <div className={styles.statCard}>
                        <Calendar size={20} className={styles.statIcon} />
                        <div>
                            <p className={styles.statLabel}>Next Monthly Auto-Send</p>
                            <p className={styles.statValueSm}>{nextDateLabel}</p>
                        </div>
                    </div>
                    <div className={styles.statCard}>
                        <Clock size={20} className={styles.statIcon} />
                        <div>
                            <p className={styles.statLabel}>Pending Automations</p>
                            <p className={styles.statValue}>{statusData.pendingAutomations.length}</p>
                        </div>
                    </div>
                    <div className={styles.statCard}>
                        <Mail size={20} className={styles.statIcon} />
                        <div>
                            <p className={styles.statLabel}>Sending Provider</p>
                            <p className={styles.statValueSm}>{statusData.provider}</p>
                        </div>
                    </div>
                </section>

                {/* Composer + Live Preview */}
                <section className={styles.studioGrid}>
                    <div className={styles.composerCard}>
                        <h2 className={styles.sectionTitle}>Draft Special Email (On Request)</h2>

                        <label className={styles.field}>
                            <span>Email Subject (emojis welcome)</span>
                            <input className={styles.input} value={subject} onChange={(e) => setSubject(e.target.value)} />
                        </label>

                        <label className={styles.field}>
                            <span>Heading Inside Email</span>
                            <input className={styles.input} value={headline} onChange={(e) => setHeadline(e.target.value)} />
                        </label>

                        <label className={styles.field}>
                            <span>Sub-heading / Preheader</span>
                            <input className={styles.input} value={subHeading} onChange={(e) => setSubHeading(e.target.value)} />
                        </label>

                        <label className={styles.field}>
                            <span>Featured Blog Post</span>
                            <select className={styles.input} value={postSlug} onChange={(e) => setPostSlug(e.target.value)}>
                                <option value="none">— No Featured Post (Offer Only) —</option>
                                {statusData.posts.map((p) => (
                                    <option key={p.id} value={p.slug}>
                                        [{p.category}] {p.title}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className={styles.checkRow}>
                            <input
                                type="checkbox"
                                checked={includeMorePosts}
                                onChange={(e) => setIncludeMorePosts(e.target.checked)}
                            />
                            <span>Include &ldquo;More Trends &amp; Stories&rdquo; section</span>
                        </label>

                        <hr className={styles.divider} />

                        <label className={styles.field}>
                            <span>Featured Offer Title (leave blank to hide)</span>
                            <input className={styles.input} value={offerTitle} onChange={(e) => setOfferTitle(e.target.value)} />
                        </label>

                        <label className={styles.field}>
                            <span>Offer Details</span>
                            <textarea rows={2} className={styles.input} value={offerText} onChange={(e) => setOfferText(e.target.value)} />
                        </label>

                        <div className={styles.twoCol}>
                            <label className={styles.field}>
                                <span>Promo Code</span>
                                <input className={styles.input} value={promoCode} onChange={(e) => setPromoCode(e.target.value)} />
                            </label>
                            <label className={styles.field}>
                                <span>Offer Button Link</span>
                                <input className={styles.input} value={offerUrl} onChange={(e) => setOfferUrl(e.target.value)} />
                            </label>
                        </div>

                        <div className={styles.btnRow}>
                            <button type="button" onClick={() => loadPreview()} className={styles.outlineBtn}>
                                <Eye size={15} /> Refresh Preview
                            </button>
                        </div>

                        <hr className={styles.divider} />

                        <div className={styles.testRow}>
                            <input
                                type="email"
                                className={styles.input}
                                value={testEmail}
                                onChange={(e) => setTestEmail(e.target.value)}
                                placeholder="your-email@example.com"
                            />
                            <button type="button" disabled={sending} onClick={() => sendCampaign({ isTest: true })} className={styles.outlineBtn}>
                                <Send size={14} /> Send Test
                            </button>
                        </div>

                        <button
                            type="button"
                            disabled={sending || statusData.subscriberCount === 0}
                            onClick={() => sendCampaign({ isTest: false })}
                            className={styles.broadcastBtn}
                        >
                            <Send size={15} /> Send Now to {statusData.subscriberCount} Subscriber(s)
                        </button>

                        {actionMsg && (
                            <p className={actionMsg.ok ? styles.okMsg : styles.errorText}>
                                {actionMsg.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                                <span>{actionMsg.text}</span>
                            </p>
                        )}
                    </div>

                    {/* Live Preview Pane */}
                    <div className={styles.previewCard}>
                        <div className={styles.previewBar}>
                            <div>
                                <p className={styles.previewLabel}>Live Preview</p>
                                <p className={styles.previewSubj}>{previewSubject || subject}</p>
                            </div>
                            <div className={styles.deviceToggle}>
                                <button
                                    type="button"
                                    className={previewMode === "desktop" ? styles.devActive : ""}
                                    onClick={() => setPreviewMode("desktop")}
                                    title="Desktop view"
                                >
                                    <Monitor size={15} />
                                </button>
                                <button
                                    type="button"
                                    className={previewMode === "mobile" ? styles.devActive : ""}
                                    onClick={() => setPreviewMode("mobile")}
                                    title="Mobile view"
                                >
                                    <Smartphone size={15} />
                                </button>
                            </div>
                        </div>
                        <div className={styles.iframeWrap}>
                            <iframe
                                title="Email Preview"
                                srcDoc={previewHtml}
                                className={previewMode === "mobile" ? styles.iframeMobile : styles.iframeDesktop}
                            />
                        </div>
                    </div>
                </section>

                {/* Campaign History & Pending Queue */}
                <section className={styles.tablesGrid}>
                    <div className={styles.tableCard}>
                        <h3 className={styles.sectionTitle}>Sent Campaigns History</h3>
                        {statusData.recentCampaigns.length === 0 ? (
                            <p className={styles.emptyText}>No campaigns sent yet.</p>
                        ) : (
                            <ul className={styles.list}>
                                {statusData.recentCampaigns.map((c) => (
                                    <li key={c.id} className={styles.listItem}>
                                        <div>
                                            <strong>{c.subject}</strong>
                                            <span>{c.campaign_type} · {new Date(c.sent_at).toLocaleDateString("en-CA")}</span>
                                        </div>
                                        <span className={styles.pill}>{c.recipients_count} sent</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className={styles.tableCard}>
                        <h3 className={styles.sectionTitle}>Queued Automations</h3>
                        {statusData.pendingAutomations.length === 0 ? (
                            <p className={styles.emptyText}>No abandoned-cart, browse, or restock emails queued right now.</p>
                        ) : (
                            <ul className={styles.list}>
                                {statusData.pendingAutomations.map((a) => (
                                    <li key={a.id} className={styles.listItem}>
                                        <div>
                                            <strong>{a.email}</strong>
                                            <span>{a.event_type} · Due {new Date(a.scheduled_for).toLocaleString("en-CA")}</span>
                                        </div>
                                        <span className={styles.pill}>pending</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}
