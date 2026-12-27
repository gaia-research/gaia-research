import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { VideoFacade } from "@/components/reading/VideoFacade";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import { skillEvalsEditorialThumbnail } from "@/data/blog";
import postMd from "@/content/blog/skill-evals/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/skill-evals";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${skillEvalsEditorialThumbnail.src.src}`;
const articleDescription =
  "Repeatable agent skill evaluations: how to test SKILL.md instructions, failure cases, and progressive disclosure.";

export const metadata = {
  title: "Don't Ship Skills Without Evals",
  description: articleDescription,
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: "Don't Ship Skills Without Evals",
    description: articleDescription,
    publishedTime: "2026-07-22T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [{ url: skillEvalsEditorialThumbnail.src.src, width: 1600, height: 900, alt: skillEvalsEditorialThumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Don't Ship Skills Without Evals",
    description: articleDescription,
    images: [skillEvalsEditorialThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: "Don't Ship Skills Without Evals",
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-07-22T00:00:00+08:00",
  author: {
    "@type": "Person",
    name: novaAuthor.display_name,
    url: novaAuthor.links.github,
  },
  publisher: {
    "@type": "Organization",
    name: "Gaia Research",
    url: siteUrl,
  },
};

function loadPost() {
  // Strip H1 title & subtitle since header renders them
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="skill-evals"
      title="Don't Ship Skills Without Evals"
      summary="How to design repeatable, evidence-first evaluations for agent skills."
      published={{ date: "2026-07-22", label: "July 22, 2026" }}
      credits={{ authors: ["nova"], reviewed: true }}
      plate={skillEvalsEditorialThumbnail}
      structuredData={articleStructuredData}
      className="pb"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          YOUTUBE_EMBED: (
            <figure className="blog-video">
              <VideoFacade src="https://www.youtube-nocookie.com/embed/0vphxNt4wyk" title="Don't Ship Skills Without Evals — Philipp Schmid, Google DeepMind" />
              <figcaption>Source talk by Philipp Schmid, Google DeepMind.</figcaption>
            </figure>
          ),
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
