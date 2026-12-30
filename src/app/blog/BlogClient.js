"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import BlogNewsletterCard from "@/components/blog/BlogNewsletterCard";
import styles from "./page.module.css";

function formatDate(dateStr) {
    try {
        return new Date(dateStr).toLocaleDateString("en-CA", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return "";
    }
}

export default function BlogClient({ posts = [] }) {
    const [activeCategory, setActiveCategory] = useState("All");

    const categories = useMemo(() => {
        const set = new Set(["All"]);
        posts.forEach((p) => {
            if (p.category) set.add(p.category);
        });
        return Array.from(set);
    }, [posts]);

    const filteredPosts = useMemo(() => {
        if (activeCategory === "All") return posts;
        return posts.filter((p) => p.category === activeCategory);
    }, [posts, activeCategory]);

    const featuredPost = filteredPosts[0] || null;
    const gridPosts = filteredPosts.slice(1);

    return (
        <main className={styles.main}>
            {/* Hero Header */}
            <header className={styles.hero}>
                <div className={styles.heroInner}>
                    <span className={styles.kicker}>The Royal Haven Journal</span>
                    <h1 className={styles.heroTitle}>Stories, Trends &amp; Seasonal Offers</h1>
                    <p className={styles.heroSubtitle}>
                        Reflections on indigenous fashion, styling formulas, Ewa beauty notes, and limited-batch drops from our studio in Canada.
                    </p>
                </div>
            </header>

            <div className={styles.container}>
                {/* Category Filter Pills */}
                {categories.length > 1 && (
                    <nav className={styles.filters} aria-label="Filter articles by topic">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                className={`${styles.filterBtn} ${activeCategory === cat ? styles.filterActive : ""}`}
                                onClick={() => setActiveCategory(cat)}
                            >
                                {cat}
                            </button>
                        ))}
                    </nav>
                )}

                {/* Featured Post Card */}
                {featuredPost && (
                    <article className={styles.featuredCard}>
                        <Link href={`/blog/${featuredPost.slug}`} className={styles.featuredImgWrap}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={featuredPost.image} alt={featuredPost.title} className={styles.featuredImg} />
                        </Link>
                        <div className={styles.featuredBody}>
                            <div className={styles.metaRow}>
                                <span className={styles.catBadge}>{featuredPost.category}</span>
                                <span className={styles.metaItem}>
                                    <Calendar size={13} /> {formatDate(featuredPost.date)}
                                </span>
                                <span className={styles.metaItem}>
                                    <Clock size={13} /> {featuredPost.readTime}
                                </span>
                            </div>
                            <h2 className={styles.featuredTitle}>
                                <Link href={`/blog/${featuredPost.slug}`}>{featuredPost.title}</Link>
                            </h2>
                            <p className={styles.featuredExcerpt}>{featuredPost.excerpt}</p>
                            <Link href={`/blog/${featuredPost.slug}`} className={styles.readMore}>
                                Read Featured Story <ArrowRight size={15} />
                            </Link>
                        </div>
                    </article>
                )}

                {/* Article Grid */}
                {gridPosts.length > 0 && (
                    <section className={styles.grid} aria-label="More Journal Articles">
                        {gridPosts.map((post) => (
                            <article key={post.id} className={styles.card}>
                                <Link href={`/blog/${post.slug}`} className={styles.cardImgWrap}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={post.image} alt={post.title} className={styles.cardImg} />
                                </Link>
                                <div className={styles.cardBody}>
                                    <div className={styles.metaRow}>
                                        <span className={styles.catBadge}>{post.category}</span>
                                        <span className={styles.metaItem}>{formatDate(post.date)}</span>
                                    </div>
                                    <h3 className={styles.cardTitle}>
                                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                                    </h3>
                                    <p className={styles.cardExcerpt}>{post.excerpt}</p>
                                    <Link href={`/blog/${post.slug}`} className={styles.readMore}>
                                        Read Article <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </section>
                )}

                {/* Routine Email Digest Signup */}
                <div className={styles.newsletterWrap}>
                    <BlogNewsletterCard source="blog_page" />
                </div>
            </div>
        </main>
    );
}
