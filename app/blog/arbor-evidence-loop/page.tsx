import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import { arborEvidenceLoopEditorialThumbnail } from "@/data/blog";
import postMd from "@/content/blog/arbor-evidence-loop/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/arbor-evidence-loop";
const articleUrl = `${siteUrl}${articlePath}`;
const articleDescription = "Arbor's review-stage behavioral evidence loop: proposed claims, privacy-bounded observations, focused receipts, and governed interpretation—without a leaderboard.";
const thumbnailUrl = `${siteUrl}${arborEvidenceLoopEditorialThumbnail.src.src}`;

export const metadata = {
  title: "Arbor Opens Its Evidence Loop for Review",
  description: articleDescription,
  alternates: { canonical: articlePath },
  openGraph: { type: "article", url: articlePath, title: "Arbor Opens Its Evidence Loop for Review", description: articleDescription, publishedTime: "2026-08-24T00:00:00+08:00", authors: [novaAuthor.display_name], images: [{ url: arborEvidenceLoopEditorialThumbnail.src.src, width: 1600, height: 900, alt: arborEvidenceLoopEditorialThumbnail.alt }] },
  twitter: { card: "summary_large_image", title: "Arbor Opens Its Evidence Loop for Review", description: articleDescription, images: [arborEvidenceLoopEditorialThumbnail.src.src] },
};

const articleStructuredData = { "@context": "https://schema.org", "@type": "BlogPosting", headline: "Arbor Opens Its Evidence Loop for Review", description: articleDescription, image: thumbnailUrl, url: articleUrl, datePublished: "2026-08-24T00:00:00+08:00", author: { "@type": "Person", name: novaAuthor.display_name, url: novaAuthor.links.github }, publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl } };

function ArborLensesSvg() {
  return (
    <figure className="blog-arbor-figure">
      <svg className="blog-arbor-svg" viewBox="60 26 880 248" role="img" aria-labelledby="arbor-lenses-title arbor-lenses-desc">
        <title id="arbor-lenses-title">Proposed independent Gaia lenses</title>
        <desc id="arbor-lenses-desc">Yggdrasil is Gaia&apos;s trust and prestige lens. Arbor is a proposed behavior and runtime lens. Both use the same canonical skill identity, and Arbor has no results yet.</desc>
        <path d="M330 150H670" stroke="var(--ink-3)" strokeWidth="2.5" strokeDasharray="8 10" />
        <circle cx="190" cy="150" r="103" fill="var(--fig-amber-wash)" stroke="var(--gold)" strokeWidth="3" />
        <circle cx="810" cy="150" r="103" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="3" />
        <circle cx="500" cy="150" r="62" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" />
        <g fill="var(--ink)" textAnchor="middle">
          <text x="190" y="137" fontSize="20" fontWeight="700">YGGDRASIL</text>
          <text x="190" y="166" fontSize="13.5" fill="var(--fig-amber-deep)">trust · provenance · prestige</text>
          <text x="810" y="137" fontSize="20" fontWeight="700">PROPOSED ARBOR</text>
          <text x="810" y="166" fontSize="13.5" fill="var(--fig-blue-deep)">behavior · runtime · conditions</text>
          <text x="500" y="145" fontSize="14" fontWeight="700">SAME</text>
          <text x="500" y="166" fontSize="14" fontWeight="700">SKILL ID</text>
        </g>
      </svg>
      <div className="blog-arbor-mobile" aria-hidden="true">
        <strong>Yggdrasil</strong><span>trust, provenance, prestige</span>
        <b>same skill identity</b>
        <strong>Proposed Arbor</strong><span>behavior, runtime, conditions</span>
      </div>
      <figcaption>Independent questions. Shared identity. No Arbor results yet.</figcaption>
    </figure>
  );
}

const loopSteps = [
  ["Declare", "proposed claim + conditions"],
  ["Observe", "local + opt-in"],
  ["Question", "one uncertainty"],
  ["Receipt", "proposed controlled record"],
  ["Interpret", "proposed governed outcome"],
];

function ArborLoopSvg() {
  return (
    <figure className="blog-arbor-figure">
      <svg className="blog-arbor-svg" viewBox="0 60 1000 206" role="img" aria-labelledby="arbor-loop-title arbor-loop-desc">
        <title id="arbor-loop-title">Proposed Arbor evidence loop</title>
        <desc id="arbor-loop-desc">A proposed five-stage review protocol: declare a claim, observe a bounded session, identify one uncertainty, record a focused receipt, and use an explicit governed interpretation. No live result is implied.</desc>
        <path d="M115 132H885" stroke="var(--ink-3)" strokeWidth="2.5" />
        {loopSteps.map(([title, caption], index) => {
          const x = 115 + index * 192.5;
          const last = index === loopSteps.length - 1;
          return (
            <g key={title} fill="var(--ink)" textAnchor="middle">
              <circle cx={x} cy="132" r="48" fill={last ? "var(--pink)" : "var(--paper)"} stroke={last ? "var(--ink)" : "var(--blue)"} strokeWidth="4" />
              <text x={x} y="137" fontSize="16" fontWeight="700">{title}</text>
              <text x={x} y="204" fontSize="14">{caption}</text>
            </g>
          );
        })}
        <text x="307" y="246" fill="var(--fig-blue-deep)" fontSize="14" fontWeight="700" textAnchor="middle">IDENTIFY A REAL QUESTION</text>
        <text x="704" y="246" fill="var(--pink-deep)" fontSize="14" fontWeight="700" textAnchor="middle">ANSWER IT EXPLICITLY</text>
      </svg>
      <ol className="blog-arbor-mobile" aria-label="Proposed Arbor evidence loop">
        {loopSteps.map(([title, caption], index) => <li key={title}><b>{index + 1}. {title}</b><span>{caption}</span></li>)}
      </ol>
      <figcaption>Proposed review protocol: telemetry identifies a question; a controlled receipt records an observation; only a governed interpretation may change a behavioral status.</figcaption>
    </figure>
  );
}

function loadPost() { return postMd.split("\n").slice(4).join("\n").trim(); }

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="arbor-evidence-loop"
      title="Arbor Opens Its Evidence Loop for Review"
      summary="A review-stage way to turn a real behavioral question about an agent skill into inspectable evidence—without turning behavior into a leaderboard."
      published={{ date: "2026-08-24", label: "August 24, 2026" }}
      credits={{ authors: ["nova"], reviewed: true }}
      plate={arborEvidenceLoopEditorialThumbnail}
      structuredData={articleStructuredData}
      className="pb"
    >
      <Markdown remarkPlugins={[remarkGfm]} components={figures({ ARBOR_LENSES_SVG: <ArborLensesSvg />, ARBOR_LOOP_SVG: <ArborLoopSvg /> })}>
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
