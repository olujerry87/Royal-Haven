import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { getBlogPostBySlug, getBlogPosts, formatPostDate } from "@/lib/blog";
import BlogNewsletterCard from "@/components/blog/BlogNewsletterCard";
import styles from "./article.module.css";

export const revalidate = 300;

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const post = await getBlogPostBySlug(slug);
    if (!post) {
        return { title: "Article Not Found | Royal Haven" };
    }
    return {
        title: `${post.title} | Royal Haven Journal`,
        description: post.excerpt,
    };
}

export default async function BlogArticlePage({ params }) {
    const { slug } = await params;
    const post = await getBlogPostBySlug(slug);
    if (!post) notFound();

    const allPosts = await getBlogPosts({ limit: 6 });
    const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 2);

    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <Link href="/blog" className={styles.backLink}>
                    <ArrowLeft size={15} /> Back to Journal
                </Link>

                <article className={styles.article}>
                    <header className={styles.header}>
                        <span className={styles.catBadge}>{post.category}</span>
                        <h1 className={styles.title}>{post.title}</h1>
                        <div className={styles.metaRow}>
                            <span><User size={14} /> {post.author}</span>
                            <span><Calendar size={14} /> {formatPostDate(post.date)}</span>
                            <span><Clock size={14} /> {post.readTime}</span>
                        </div>
                    </header>

                    {post.image && (
                        <div className={styles.heroImgWrap}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={post.image} alt={post.title} className={styles.heroImg} />
                        </div>
                    )}

                    <div
                        className={styles.content}
                        dangerouslySetInnerHTML={{ __html: post.content }}
                    />
                </article>

                {related.length > 0 && (
                    <section className={styles.related} aria-label="More Stories">
                        <h2 className={styles.relatedHeading}>More From the Journal</h2>
                        <div className={styles.relatedGrid}>
                            {related.map((r) => (
                                <Link key={r.id} href={`/blog/${r.slug}`} className={styles.relatedCard}>
                                    <span className={styles.catBadge}>{r.category}</span>
                                    <h3>{r.title}</h3>
                                    <p>{r.excerpt}</p>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                <div className={styles.newsletterWrap}>
                    <BlogNewsletterCard
                        source="blog_article"
                        title="Never Miss a Drop, Trend or Offer"
                        subtitle="Subscribe for routine emails featuring new Royal Haven articles, seasonal styling guides, and subscriber-only offers."
                    />
                </div>
            </div>
        </main>
    );
}
