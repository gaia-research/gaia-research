import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import { dontMakeTheModelThinkHarderThumbnail } from "@/data/blog";
import postMd from "@/content/blog/dont-make-the-model-think-harder/post.md";
import {
  FigureEffortSpectrum,
  FigureWhatsMissing,
  FigureTwoEngines,
  FigureToolsVsThinking,
  FigureSweetSpotCurve,
  FigureEscalationLadder,
  FigureThreeAgents,
  FigureSummaryLoop,
} from "./figures";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/dont-make-the-model-think-harder";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${dontMakeTheModelThinkHarderThumbnail.src.src}`;
const articleTitle = "Don’t Make the Model Think Harder Than the Problem";
const articleSubtitle = "Reasoning Effort Is a Search Budget, Not an Intelligence Slider";
const articleDescription =
  "Reasoning effort is an exploratory search budget across frozen weights rather than an intelligence slider. The triad of facts, inference, and confidence, Sutton's Bitter Lesson in agents, and the Minimum Sufficient Deliberation sweet spot.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "Reasoning Effort",
    "Test-Time Compute",
    "Search Budget",
    "Claude Code",
    "Agent Design",
    "The Bitter Lesson",
    "Overthinking",
    "Minimum Sufficient Deliberation",
    "Gaia Research",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-09-04T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [
      {
        url: dontMakeTheModelThinkHarderThumbnail.src.src,
        width: 1600,
        height: 900,
        alt: dontMakeTheModelThinkHarderThumbnail.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [dontMakeTheModelThinkHarderThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-09-04T00:00:00+08:00",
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
  // Strip H1 title & byline — the header below renders them.
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="dont-make-the-model-think-harder"
      title={articleTitle}
      summary={articleSubtitle}
      published={{ date: "2026-09-04", label: "September 04, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={dontMakeTheModelThinkHarderThumbnail}
      structuredData={articleStructuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          FIGURE_EFFORT_SPECTRUM: <FigureEffortSpectrum />,
          FIGURE_WHATS_MISSING: <FigureWhatsMissing />,
          FIGURE_TWO_ENGINES: <FigureTwoEngines />,
          FIGURE_TOOLS_VS_THINKING: <FigureToolsVsThinking />,
          FIGURE_SWEET_SPOT_CURVE: <FigureSweetSpotCurve />,
          FIGURE_ESCALATION_LADDER: <FigureEscalationLadder />,
          FIGURE_THREE_AGENTS: <FigureThreeAgents />,
          FIGURE_SUMMARY_LOOP: <FigureSummaryLoop />,
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
