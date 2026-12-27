import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { VideoFacade } from "@/components/reading/VideoFacade";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import { ReviewLoopHook } from "@/components/ReviewLoopHook";
import { TiredBossMeme } from "@/components/TiredBossMeme";
import novaAuthor from "@/content/authors/nova.json";
import { theRightToShipThumbnail } from "@/data/blog";
import postMd from "@/content/blog/the-right-to-ship/post.md";
import { WideTable } from "../CompactTable";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/the-right-to-ship";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${theRightToShipThumbnail.src.src}`;
const articleTitle = "The Right to Ship: Breaking the Endless AI Review Loop";
const articleDescription =
  "Bounded review budgets limit the cost of iteration; orchestrator-authorized noncritical waivers decide whether another pass is worth doing. Neither permits waiving critical security, safety, correctness, or release gates.";
const publishedTime = "2026-11-28T00:00:00+08:00";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "AI code review",
    "review loops",
    "sol-loop",
    "Obra Superpowers",
    "agent governance",
    "noncritical waivers",
    "Gaia Agent Playbook",
    "Gaia Research",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime,
    authors: [novaAuthor.display_name],
    images: [
      {
        url: theRightToShipThumbnail.src.src,
        width: 1600,
        height: 900,
        alt: theRightToShipThumbnail.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [theRightToShipThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: publishedTime,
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
  // Strip H1 title & byline; the header below renders them.
  return postMd.split("\n").slice(4).join("\n").trim();
}

function ReviewLoopPatternsFigure() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="rlp-title rlp-desc">
        <title id="rlp-title">Bounded Review Loops vs. Noncritical Waivers</title>
        <desc id="rlp-desc">
          Comparison of three AI review-loop controls: Obra Superpowers caps fix loops at 5 rounds and defers minors; Theo sol-loop defaults
          to 3 rounds and escalates unresolved items at cap; Gaia Agent Playbook pairs bounded rounds with documented noncritical waivers.
        </desc>

        <text x="24" y="38" fill="var(--ink)" fontSize="21" fontWeight="700">
          Bounded Review Loops vs. Waivers
        </text>
        <text x="24" y="60" fill="var(--ink-2)" fontSize="13">
          How three agent workflows stop endless critique
        </text>

        <g transform="translate(24, 80)">
          <rect width="552" height="96" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
          <text x="16" y="26" fill="var(--tx-blue)" fontSize="16" fontWeight="700">
            Obra Superpowers · 5 rounds per task
          </text>
          <text x="16" y="52" fill="var(--ink)" fontSize="14">
            Rounds 1-3: resume worker · 4-5: fresh stronger model
          </text>
          <text x="16" y="76" fill="var(--ink-2)" fontSize="13">
            Minors deferred · Round 5 cap forces ledger Ruling
          </text>
        </g>

        <g transform="translate(24, 190)">
          <rect width="552" height="96" rx="10" fill="var(--paper)" stroke="var(--ink-2)" strokeWidth="1.5" />
          <text x="16" y="26" fill="var(--tx-pink)" fontSize="16" fontWeight="700">
            Theo sol-loop · 3 rounds default
          </text>
          <text x="16" y="52" fill="var(--ink)" fontSize="14">
            Extends to 5 for security, auth, data loss, or state
          </text>
          <text x="16" y="76" fill="var(--ink-2)" fontSize="13">
            Exits on nits · Cap escalates to human (no auto-approve)
          </text>
        </g>

        <g transform="translate(24, 300)">
          <rect width="552" height="96" rx="10" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
          <text x="16" y="26" fill="var(--tx-pink)" fontSize="16" fontWeight="700">
            Gaia Agent Playbook · Waive noncritical
          </text>
          <text x="16" y="52" fill="var(--ink)" fontSize="14">
            Terra (pi-reviewer) inspects; lead owns ship/waive
          </text>
          <text x="16" y="76" fill="var(--ink-2)" fontSize="13">
            Written waiver: ID, rationale, risk, owner · Never critical
          </text>
        </g>

        <text x="300" y="428" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Verified from primary skill sources · Nov 2026
        </text>
      </svg>
    </ScrollFrame>
  );
}

function WaiverDecisionGateFigure() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="wdg-title wdg-desc">
        <title id="wdg-title">Fix, Waive, or Escalate: Stopping Rule</title>
        <desc id="wdg-desc">
          Decision tree for review findings. Critical security, safety, correctness, data-integrity, and release-gate findings are never
          waived and must be fixed and tested or escalated at the round cap. Noncritical findings may be waived with a written ledger entry.
        </desc>

        <text x="24" y="38" fill="var(--ink)" fontSize="21" fontWeight="700">
          Fix, Waive, or Escalate
        </text>
        <text x="24" y="60" fill="var(--ink-2)" fontSize="13">
          Every finding routes by severity and remaining budget
        </text>

        <rect x="24" y="80" width="552" height="54" rx="8" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.5" />
        <text x="300" y="104" textAnchor="middle" fill="var(--ink)" fontSize="16" fontWeight="700">
          Reviewer Finding
        </text>
        <text x="300" y="124" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Requires severity + file:line + concrete evidence
        </text>

        <path d="M160 134 L160 170" stroke="var(--fig-red)" strokeWidth="2" />
        <path d="M152 162 L160 172 L168 162" fill="none" stroke="var(--fig-red)" strokeWidth="2" />

        <path d="M440 134 L440 170" stroke="var(--fig-green)" strokeWidth="2" />
        <path d="M432 162 L440 172 L448 162" fill="none" stroke="var(--fig-green)" strokeWidth="2" />

        {/* Left: Non-waivable */}
        <rect x="24" y="176" width="264" height="122" rx="10" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="1.5" />
        <text x="40" y="204" fill="var(--fig-red-deep)" fontSize="16" fontWeight="700">
          Critical / Blocker
        </text>
        <text x="40" y="230" fill="var(--ink)" fontSize="13">
          Security, safety, correctness,
        </text>
        <text x="40" y="250" fill="var(--ink)" fontSize="13">
          data integrity, release gates
        </text>
        <text x="40" y="280" fill="var(--fig-red-deep)" fontSize="14" fontWeight="700">
          NEVER WAIVED
        </text>

        <path d="M160 298 L160 326" stroke="var(--fig-red)" strokeWidth="2" />
        <path d="M152 318 L160 328 L168 318" fill="none" stroke="var(--fig-red)" strokeWidth="2" />

        <rect x="24" y="332" width="264" height="68" rx="8" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="1.5" />
        <text x="40" y="358" fill="var(--ink)" fontSize="15" fontWeight="700">
          Fix + Verify Test
        </text>
        <text x="40" y="382" fill="var(--ink-2)" fontSize="13">
          Or escalate to human at cap
        </text>

        {/* Right: Noncritical */}
        <rect x="312" y="176" width="264" height="122" rx="10" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.5" />
        <text x="328" y="204" fill="var(--tx-green)" fontSize="16" fontWeight="700">
          Noncritical / Nit
        </text>
        <text x="328" y="230" fill="var(--ink)" fontSize="13">
          Naming, local duplication,
        </text>
        <text x="328" y="250" fill="var(--ink)" fontSize="13">
          optional refactor, out-of-scope
        </text>
        <text x="328" y="280" fill="var(--tx-green)" fontSize="14" fontWeight="700">
          LEAD JUDGMENT
        </text>

        <path d="M440 298 L440 326" stroke="var(--fig-green)" strokeWidth="2" />
        <path d="M432 318 L440 328 L448 318" fill="none" stroke="var(--fig-green)" strokeWidth="2" />

        <rect x="312" y="332" width="264" height="68" rx="8" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.5" />
        <text x="328" y="358" fill="var(--ink)" fontSize="15" fontWeight="700">
          Waive in Ledger
        </text>
        <text x="328" y="382" fill="var(--ink-2)" fontSize="13">
          ID, rationale, risk, owner
        </text>

        <text x="300" y="428" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Policy diagram · Gaia Agent Playbook (illustrative)
        </text>
      </svg>
    </ScrollFrame>
  );
}

function YoutubeEmbed() {
  return (
    <figure className="blog-video">
      <VideoFacade src="https://www.youtube-nocookie.com/embed/5Bmp9cz1JN8" title="These 3 skills changed my life" />
      <figcaption>Theo Browne walks through the tstack skills including sol-loop (starting around 03:48).</figcaption>
    </figure>
  );
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="the-right-to-ship"
      title={articleTitle}
      summary="Bounded review budgets limit the cost of iteration; documented noncritical waivers protect your right to ship without waiving critical safeguards."
      published={{ date: "2026-11-28", label: "November 28, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={theRightToShipThumbnail}
      structuredData={articleStructuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          ...figures({
            ANIMATED_REVIEW_LOOP: <ReviewLoopHook />,
            TIRED_BOSS_MEME: <TiredBossMeme />,
            FIG_REVIEW_LOOP_PATTERNS: <ReviewLoopPatternsFigure />,
            FIG_WAIVER_DECISION_GATE: <WaiverDecisionGateFigure />,
            YOUTUBE_EMBED: <YoutubeEmbed />,
          }),
          table: WideTable,
        }}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
