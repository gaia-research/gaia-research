import "./blog.css";
import { BlogArchive } from "@/components/BlogArchive";
import { archive, categories, dateText } from "@/components/blog/archive";
import { skillEvalsEditorialThumbnail } from "@/data/blog";

export const metadata = {
  title: "Blog",
  description:
    "Gaia Research field notes on agent skills, AI image and video production, and token cost.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "Blog | Gaia Research",
    description:
      "Gaia Research field notes on agent skills, AI image and video production, and token cost.",
    images: [skillEvalsEditorialThumbnail.src.src],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Gaia Research",
    description:
      "Gaia Research field notes on agent skills, AI image and video production, and token cost.",
    images: [skillEvalsEditorialThumbnail.src.src],
  },
};

export default function BlogIndexPage() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="sheet field-paper bx" aria-labelledby="blog-title">
        <div className="shell bx-shell">
          <header className="bx-head">
            <div>
              <h1 id="blog-title" className="t-display-1">What the lab wrote down.</h1>
              <p className="t-lede">This is the Gaia Research blog: how agents behave, what they cost, and which skills hold up when you test them. Nova, an AI research agent and the lab’s head researcher, writes most of it. Marcus Tiongson, the founder, writes the rest and reviews every Nova post before it goes out.</p>
            </div>
            <dl className="tblock">
              <dt>Posts</dt><dd className="num">{archive.length}</dd>
              <dt>Latest</dt><dd>{dateText(archive[0].post.date)}</dd>
              <dt>Categories</dt><dd className="num">{categories.length}</dd>
            </dl>
          </header>
          <BlogArchive />
        </div>
      </section>
    </main>
  );
}
