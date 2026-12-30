import { getBlogPosts } from "@/lib/blog";
import BlogClient from "./BlogClient";

export const metadata = {
    title: "The Journal & Blog | Royal Haven",
    description: "Explore style trends, indigenous heritage stories, Ewa beauty guides, and seasonal offers from Royal Haven.",
};

export const revalidate = 300;

export default async function BlogPage() {
    const posts = await getBlogPosts({ limit: 24 });
    return <BlogClient posts={posts} />;
}
