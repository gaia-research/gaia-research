import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import novaAuthor from "@/content/authors/nova.json";
import { contextCompactionCurveThumbnail } from "@/data/blog";
import postMd from "@/content/blog/context-compaction-curve/post.md";
import { CompactTable } from "../CompactTable";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/context-compaction-curve";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${contextCompactionCurveThumbnail.src.src}`;
const articleTitle = "The Context Compaction Curve";
const articleDescription =
  "You're at 100k tokens cold. Compact now or keep going? The cache-TTL economics, fresh-session alternatives, and the rule of thumb that should replace gut feel.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "context compaction",
    "token economics",
    "prompt caching TTL",
    "cache cold return",
    "reasoning tokens",
    "LLM cost optimization",
    "Claude Code",
    "agent context management",
    "Gaia Research",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-09-08T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [{ url: contextCompactionCurveThumbnail.src.src, width: 1600, height: 900, alt: contextCompactionCurveThumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [contextCompactionCurveThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-09-08T00:00:00+08:00",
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

/* ─── SVG Figures ─── */

function CompactionCurveSvg() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure is-wide" cue={false}>
      {/* Desktop & Tablet: Wide dual-panel */}
      <div className="blog-svg-desktop">
        <svg viewBox="0 0 960 480" role="img" aria-labelledby="curve-desk-title curve-desk-desc">
          <title id="curve-desk-title">The Context Compaction Curve — Cost per Turn vs. Context Length</title>
          <desc id="curve-desk-desc">
            Dual-panel chart. Left: turn cost rising with context length, showing a steep red cache-miss line and a shallow blue cache-hit
            line, with a green sweet-spot band at 40k–65k and an amber callout at the 100k cold-return scenario. Right: reasoning token
            count inflating super-linearly with context length.
          </desc>

          {/* ── Panel A: Cache Cost per Turn ── */}
          <text x="250" y="36" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="700">
            Cache Cost per Turn vs. Context Length
          </text>

          {/* Axes */}
          <line x1="80" y1="60" x2="80" y2="400" stroke="var(--rule)" strokeWidth="1.5" />
          <line x1="80" y1="400" x2="440" y2="400" stroke="var(--rule)" strokeWidth="1.5" />
          {/* X axis labels — 0 to 250k */}
          <text x="80" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            0
          </text>
          <text x="152" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            50k
          </text>
          <text x="224" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            100k
          </text>
          <text x="296" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            150k
          </text>
          <text x="368" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            200k
          </text>
          <text x="440" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            250k
          </text>
          <text x="260" y="441" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            Context Length (tokens)
          </text>
          {/* Y axis label */}
          <text x="25" y="230" fill="var(--ink-2)" fontSize="11" textAnchor="middle" transform="rotate(-90, 25, 230)">
            Cost per Turn ($)
          </text>
          {/* Y axis ticks */}
          <text x="70" y="400" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            $0
          </text>
          <text x="70" y="315" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            $0.20
          </text>
          <text x="70" y="230" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            $0.40
          </text>
          <text x="70" y="145" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            $0.60
          </text>
          <text x="70" y="65" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            $0.80
          </text>

          {/* Sweet Spot Zone (green band 40k–65k) */}
          <rect x="138" y="60" width="36" height="340" fill="var(--fig-green)" fillOpacity="0.12" />
          <line x1="138" y1="60" x2="138" y2="400" stroke="var(--fig-green)" strokeWidth="1" strokeDasharray="4,3" strokeOpacity="0.5" />
          <line x1="174" y1="60" x2="174" y2="400" stroke="var(--fig-green)" strokeWidth="1" strokeDasharray="4,3" strokeOpacity="0.5" />
          <text x="156" y="55" fill="var(--tx-green)" fontSize="10.6" textAnchor="middle" fontWeight="600">
            SWEET SPOT
          </text>

          {/* Cache miss line (red) — linear growth with context size */}
          <path
            d="M 80 395 C 120 388, 150 372, 180 355 C 220 325, 260 290, 300 250 C 340 210, 380 170, 440 110"
            fill="none"
            stroke="var(--fig-red)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Cache hit line (blue) — shallow slope */}
          <path
            d="M 80 395 C 120 392, 150 387, 180 380 C 220 368, 260 355, 300 340 C 340 322, 380 305, 440 275"
            fill="none"
            stroke="var(--blue)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* 100k cold-return callout */}
          <circle cx="224" cy="290" r="5" fill="none" stroke="var(--fig-amber)" strokeWidth="2" />
          <text x="234" y="283" fill="var(--tx-amber)" fontSize="10.6" fontWeight="600">
            ← 100k cold
          </text>
          <text x="234" y="296" fill="var(--tx-amber)" fontSize="10.6">
            $0.39/miss
          </text>

          {/* Legend */}
          <line x1="100" y1="454" x2="125" y2="454" stroke="var(--fig-red)" strokeWidth="2.5" />
          <text x="130" y="458" fill="var(--fig-red-deep)" fontSize="10.6">
            Cache Miss (1.25× write, Δt &gt; 5 min)
          </text>
          <line x1="342" y1="454" x2="367" y2="454" stroke="var(--blue)" strokeWidth="2.5" />
          <text x="372" y="458" fill="var(--tx-blue)" fontSize="10.6">
            Cache Hit (0.10× read, Δt &lt; 5 min)
          </text>

          {/* ── Panel B: Reasoning Token Inflation ── */}
          <text x="720" y="36" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="700">
            Reasoning Tokens vs. Context Length
          </text>

          {/* Axes */}
          <line x1="540" y1="60" x2="540" y2="400" stroke="var(--rule)" strokeWidth="1.5" />
          <line x1="540" y1="400" x2="900" y2="400" stroke="var(--rule)" strokeWidth="1.5" />
          {/* X axis labels — 0 to 250k */}
          <text x="540" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            0
          </text>
          <text x="612" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            50k
          </text>
          <text x="684" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            100k
          </text>
          <text x="756" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            150k
          </text>
          <text x="828" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            200k
          </text>
          <text x="900" y="425" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            250k
          </text>
          <text x="720" y="441" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            Context Length (tokens)
          </text>
          {/* Y axis label */}
          <text x="505" y="230" fill="var(--ink-2)" fontSize="11" textAnchor="middle" transform="rotate(-90, 505, 230)">
            Thinking Tokens / Turn
          </text>
          {/* Y axis ticks */}
          <text x="530" y="400" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            0
          </text>
          <text x="530" y="315" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            2k
          </text>
          <text x="530" y="230" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            4k
          </text>
          <text x="530" y="145" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            6k
          </text>
          <text x="530" y="65" fill="var(--ink-2)" fontSize="10.6" textAnchor="end">
            8k
          </text>

          {/* Sweet spot zone on panel B */}
          <rect x="580" y="60" width="36" height="340" fill="var(--fig-green)" fillOpacity="0.12" />

          {/* Thinking tokens curve (amber) — super-linear growth */}
          <path
            d="M 540 388 C 580 382, 620 368, 660 340 C 700 305, 740 260, 780 200 C 820 140, 860 95, 900 75"
            fill="none"
            stroke="var(--pink)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Reference points */}
          <circle cx="612" cy="375" r="4" fill="var(--pink)" />
          <text x="617" y="370" fill="var(--tx-amber)" fontSize="10.6">
            ~1.5k
          </text>
          <circle cx="684" cy="310" r="4" fill="var(--pink)" />
          <text x="689" y="305" fill="var(--tx-amber)" fontSize="10.6">
            ~4k
          </text>
          <circle cx="900" cy="75" r="4" fill="var(--pink)" />
          <text x="875" y="68" fill="var(--tx-amber)" fontSize="10.6">
            ~8k
          </text>

          {/* Legend */}
          <line x1="600" y1="454" x2="625" y2="454" stroke="var(--pink)" strokeWidth="2.5" />
          <text x="630" y="458" fill="var(--tx-amber)" fontSize="10.6">
            Thinking Tokens (billed as output)
          </text>

          {/* Provenance */}
          <text x="480" y="475" textAnchor="middle" fill="var(--ink-2)" fontSize="10.6">
            Model-derived from published pricing · not measured data
          </text>
        </svg>
      </div>

      {/* Mobile: Stacked vertical panels */}
      <div className="blog-svg-mobile">
        <svg viewBox="0 0 420 900" role="img" aria-labelledby="curve-mob-title curve-mob-desc">
          <title id="curve-mob-title">The Context Compaction Curve — Mobile View</title>
          <desc id="curve-mob-desc">
            Stacked vertical chart. Top panel: cache cost per turn vs. context length with cache-miss and cache-hit lines, sweet-spot band,
            and 100k cold-return callout. Bottom panel: reasoning token inflation.
          </desc>

          {/* ── Panel A (top half) ── */}
          <text x="210" y="36" textAnchor="middle" fill="var(--ink)" fontSize="15" fontWeight="700">
            Cache Cost per Turn vs. Context
          </text>

          <line x1="60" y1="60" x2="60" y2="370" stroke="var(--rule)" strokeWidth="1.5" />
          <line x1="60" y1="370" x2="390" y2="370" stroke="var(--rule)" strokeWidth="1.5" />

          {/* X labels — 0 to 250k */}
          <text x="60" y="390" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            0
          </text>
          <text x="126" y="390" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            50k
          </text>
          <text x="192" y="390" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            100k
          </text>
          <text x="258" y="390" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            150k
          </text>
          <text x="324" y="390" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            200k
          </text>
          <text x="390" y="390" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            250k
          </text>
          <text x="225" y="415" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            Context Length (tokens)
          </text>

          {/* Y labels */}
          <text x="50" y="370" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            $0
          </text>
          <text x="50" y="290" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            $0.20
          </text>
          <text x="50" y="215" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            $0.40
          </text>
          <text x="50" y="140" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            $0.60
          </text>
          <text x="50" y="65" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            $0.80
          </text>

          {/* Sweet spot band */}
          <rect x="113" y="60" width="30" height="310" fill="var(--fig-green)" fillOpacity="0.12" />
          <text x="128" y="55" fill="var(--tx-green)" fontSize="12" textAnchor="middle" fontWeight="600">
            SWEET SPOT
          </text>

          {/* Cache miss (red) — linear */}
          <path
            d="M 60 365 C 100 355, 130 340, 160 318 C 200 285, 240 250, 280 215 C 320 180, 360 145, 390 115"
            fill="none"
            stroke="var(--fig-red)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Cache hit (blue) — shallow */}
          <path
            d="M 60 365 C 100 362, 130 355, 160 345 C 200 330, 240 315, 280 298 C 320 280, 360 262, 390 245"
            fill="none"
            stroke="var(--blue)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* 100k cold callout */}
          <circle cx="192" cy="250" r="5" fill="none" stroke="var(--fig-amber)" strokeWidth="2" />
          <text x="200" y="245" fill="var(--tx-amber)" fontSize="12" fontWeight="600">
            ← 100k cold
          </text>

          {/* Legend */}
          <line x1="70" y1="432" x2="95" y2="432" stroke="var(--fig-red)" strokeWidth="2.5" />
          <text x="100" y="436" fill="var(--fig-red-deep)" fontSize="12">
            Cache Miss (1.25× write)
          </text>
          <line x1="70" y1="450" x2="95" y2="450" stroke="var(--blue)" strokeWidth="2.5" />
          <text x="100" y="454" fill="var(--tx-blue)" fontSize="12">
            Cache Hit (0.10× read)
          </text>

          {/* ── Panel B (bottom half) ── */}
          <text x="210" y="505" textAnchor="middle" fill="var(--ink)" fontSize="15" fontWeight="700">
            Reasoning Tokens vs. Context
          </text>

          <line x1="60" y1="530" x2="60" y2="820" stroke="var(--rule)" strokeWidth="1.5" />
          <line x1="60" y1="820" x2="390" y2="820" stroke="var(--rule)" strokeWidth="1.5" />

          {/* X labels — 0 to 250k */}
          <text x="60" y="840" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            0
          </text>
          <text x="126" y="840" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            50k
          </text>
          <text x="192" y="840" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            100k
          </text>
          <text x="258" y="840" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            150k
          </text>
          <text x="324" y="840" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            200k
          </text>
          <text x="390" y="840" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            250k
          </text>
          <text x="225" y="865" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
            Context Length (tokens)
          </text>

          {/* Y labels */}
          <text x="50" y="820" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            0
          </text>
          <text x="50" y="745" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            2k
          </text>
          <text x="50" y="675" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            4k
          </text>
          <text x="50" y="603" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            6k
          </text>
          <text x="50" y="535" fill="var(--ink-2)" fontSize="12" textAnchor="end">
            8k
          </text>

          {/* Sweet spot on panel B */}
          <rect x="113" y="530" width="30" height="290" fill="var(--fig-green)" fillOpacity="0.12" />

          {/* Thinking tokens curve (amber) */}
          <path
            d="M 60 810 C 100 802, 130 790, 160 770 C 200 738, 240 695, 280 640 C 320 580, 360 540, 390 530"
            fill="none"
            stroke="var(--pink)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Reference dots */}
          <circle cx="126" cy="792" r="4" fill="var(--pink)" />
          <text x="132" y="788" fill="var(--tx-amber)" fontSize="12">
            ~1.5k
          </text>
          <circle cx="192" cy="735" r="4" fill="var(--pink)" />
          <text x="198" y="731" fill="var(--tx-amber)" fontSize="12">
            ~4k
          </text>

          {/* Legend */}
          <line x1="70" y1="878" x2="95" y2="878" stroke="var(--pink)" strokeWidth="2.5" />
          <text x="100" y="882" fill="var(--tx-amber)" fontSize="12">
            Thinking Tokens (billed as output)
          </text>

          {/* Provenance */}
          <text x="210" y="898" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
            Model-derived from published pricing · not measured data
          </text>
        </svg>
      </div>
      <figcaption>
        The Compaction Curve: cache cost and reasoning tokens both rise with context length. The sweet spot at 40k–65k balances cache-miss
        blast radius against reacquisition thrashing. All figures from published pricing.
      </figcaption>
    </ScrollFrame>
  );
}

function loadPost() {
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function ContextCompactionCurvePage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="context-compaction-curve"
      title={articleTitle}
      summary={
        <>
          You&apos;re at 100k tokens cold. Compact now or keep going? The cache-TTL economics, fresh-session alternatives, and the rule of
          thumb that should replace gut feel.
        </>
      }
      published={{ date: "2026-09-08", label: "September 08, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={contextCompactionCurveThumbnail}
      structuredData={articleStructuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[[remarkGfm, { singleTilde: false }], remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          ...figures({
            COMPACTION_CURVE: <CompactionCurveSvg />,
          }),
          table: CompactTable,
        }}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
