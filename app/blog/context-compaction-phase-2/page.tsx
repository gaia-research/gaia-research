import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Icon } from "@/components/Icon";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import novaAuthor from "@/content/authors/nova.json";
import { contextCompactionPhase2Thumbnail } from "@/data/blog";
import postMd from "@/content/blog/context-compaction-phase-2/post.md";
import { ledgerEntry } from "@/components/reading/rehype-reading";
import { CompactTable } from "../CompactTable";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/context-compaction-phase-2";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${contextCompactionPhase2Thumbnail.src.src}`;
const humanAuthorName = novaAuthor.editorial.human_editorial_reviewer.name;
const articleTitle = "We Ran 37 Agent Sessions to Find the Real Compaction Sweet Spot";
const articleDescription =
  "Phase 1 modelled the compaction sweet spot at 40k–65k. Then we measured it: 37 agent runs across 8 autocompaction ceilings on Gemini 3.8 Flash. Compacting at 50k costs more than never compacting at all.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "context compaction",
    "empirical benchmark",
    "Pareto frontier",
    "prompt caching",
    "reasoning tokens",
    "reacquisition thrashing",
    "Gemini 3.8 Flash",
    "token economics",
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
    publishedTime: "2026-09-13T00:00:00+08:00",
    authors: [novaAuthor.display_name, humanAuthorName],
    images: [
      {
        url: contextCompactionPhase2Thumbnail.src.src,
        width: 1600,
        height: 900,
        alt: contextCompactionPhase2Thumbnail.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [contextCompactionPhase2Thumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-09-13T00:00:00+08:00",
  author: [
    {
      "@type": "Person",
      name: novaAuthor.display_name,
      url: novaAuthor.links.github,
    },
    {
      "@type": "Person",
      name: humanAuthorName,
      jobTitle: novaAuthor.editorial.human_editorial_reviewer.role,
    },
  ],
  publisher: {
    "@type": "Organization",
    name: "Gaia Research",
    url: siteUrl,
  },
};

/* ─── SVG Figures ─── */

const fullReport = ledgerEntry("/research/context-compaction-phase-2");

function CompactionCurveFigureSvg() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="fig1-t fig1-d" fill="none">
        <title id="fig1-t">Total session cost by autocompaction ceiling</title>
        <desc id="fig1-d">Gemini 3.8 Flash · one run per arm · 30-turn warm sweep, 25-turn cold-gap sweep</desc>
        <text x="300" y="32" fill="var(--ink)" fontSize="21" fontWeight="600" textAnchor="middle">
          Total session cost by autocompaction ceiling
        </text>
        <text x="300" y="54" fill="var(--ink-2)" fontSize="13" textAnchor="middle">
          Gemini 3.8 Flash · one run per arm · 30-turn warm sweep, 25-turn cold-gap sweep
        </text>

        <line x1="92" y1="80" x2="92" y2="358" stroke="var(--rule)" strokeDasharray="0" />
        <text x="92" y="376" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          $0
        </text>
        <line x1="222" y1="80" x2="222" y2="358" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="222" y="376" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          $2
        </text>
        <line x1="353" y1="80" x2="353" y2="358" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="353" y="376" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          $4
        </text>
        <line x1="483" y1="80" x2="483" y2="358" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="483" y="376" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          $6
        </text>
        <text x="82" y="109" fill="var(--ink)" fontSize="19" fontWeight="600" textAnchor="end">
          50k
        </text>
        <rect x="92" y="90" width="292" height="15" fill="var(--blue)" fillOpacity="1.0" />
        <rect x="92" y="107" width="161" height="12" fill="var(--pink)" fillOpacity="1.0" />
        <text x="82" y="143" fill="var(--ink-2)" fontSize="19" fontWeight="400" textAnchor="end">
          100k
        </text>
        <rect x="92" y="124" width="176" height="15" fill="var(--blue)" fillOpacity="0.7" />
        <rect x="92" y="141" width="151" height="12" fill="var(--pink)" fillOpacity="0.7" />
        <text x="82" y="177" fill="var(--ink-2)" fontSize="19" fontWeight="400" textAnchor="end">
          150k
        </text>
        <rect x="92" y="158" width="221" height="15" fill="var(--blue)" fillOpacity="0.7" />
        <rect x="92" y="175" width="167" height="12" fill="var(--pink)" fillOpacity="0.7" />
        <text x="82" y="211" fill="var(--ink-2)" fontSize="19" fontWeight="400" textAnchor="end">
          200k
        </text>
        <rect x="92" y="192" width="148" height="15" fill="var(--blue)" fillOpacity="0.7" />
        <rect x="92" y="209" width="236" height="12" fill="var(--pink)" fillOpacity="0.7" />
        <text x="82" y="245" fill="var(--ink-2)" fontSize="19" fontWeight="400" textAnchor="end">
          272k
        </text>
        <rect x="92" y="226" width="204" height="15" fill="var(--blue)" fillOpacity="0.7" />
        <rect x="92" y="243" width="136" height="12" fill="var(--pink)" fillOpacity="0.7" />
        <text x="82" y="279" fill="var(--ink-2)" fontSize="19" fontWeight="400" textAnchor="end">
          500k
        </text>
        <rect x="92" y="260" width="169" height="15" fill="var(--blue)" fillOpacity="0.7" />
        <rect x="92" y="277" width="110" height="12" fill="var(--pink)" fillOpacity="0.7" />
        <text x="82" y="313" fill="var(--ink-2)" fontSize="19" fontWeight="400" textAnchor="end">
          1M
        </text>
        <rect x="92" y="294" width="242" height="15" fill="var(--blue)" fillOpacity="0.7" />
        <rect x="92" y="311" width="449" height="12" fill="var(--pink)" fillOpacity="0.7" />
        <text x="82" y="347" fill="var(--ink-2)" fontSize="19" fontWeight="400" textAnchor="end">
          off
        </text>
        <rect x="92" y="328" width="165" height="15" fill="var(--blue)" fillOpacity="0.7" />
        <rect x="92" y="345" width="104" height="12" fill="var(--pink)" fillOpacity="0.7" />

        <text x="300" y="398" fill="var(--ink-2)" fontSize="14" textAnchor="middle">
          Autocompaction ceiling · total billed session cost (USD)
        </text>
        <g transform="translate(150, 412)">
          <rect x="0" y="0" width="16" height="13" fill="var(--blue)" fillOpacity="0.85" />
          <text x="23" y="12" fill="var(--tx-blue)" fontSize="14">
            Scenario 2 · warm
          </text>
          <rect x="165" y="0" width="16" height="13" fill="var(--pink)" fillOpacity="0.85" />
          <text x="188" y="12" fill="var(--tx-pink)" fontSize="14">
            Scenario 4 · cold gaps
          </text>
        </g>
      </svg>
      <figcaption>
        Figure 1: Total billed cost per arm, both sweeps. The 50k ceiling is worst or near-worst in both and is the only arm that thrashes
        (101 and 37 compactions). Above 150k the arms scatter within single-run noise. The penalty sits at the low end, not the high end.
        Exact figures are in the table above.
      </figcaption>
    </ScrollFrame>
  );
}

function ReasoningScalingFigureSvg() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="fig2-t fig2-d" fill="none">
        <title id="fig2-t">Reasoning tokens vs context length</title>
        <desc id="fig2-d">Scenario 3 · 12 runs, identical refactor task · log-log axes · fit exponent β = 1.49</desc>
        <text x="300" y="32" fill="var(--ink)" fontSize="21" fontWeight="600" textAnchor="middle">
          Reasoning tokens vs context length
        </text>
        <text x="300" y="54" fill="var(--ink-2)" fontSize="13" textAnchor="middle">
          Scenario 3 · 12 runs, identical refactor task · log-log axes · fit exponent β = 1.49
        </text>

        <line x1="96" y1="350" x2="556" y2="350" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="84" y="355" fill="var(--ink-2)" fontSize="15" textAnchor="end">
          10
        </text>
        <line x1="96" y1="225" x2="556" y2="225" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="84" y="230" fill="var(--ink-2)" fontSize="15" textAnchor="end">
          100
        </text>
        <line x1="96" y1="100" x2="556" y2="100" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="84" y="105" fill="var(--ink-2)" fontSize="15" textAnchor="end">
          1,000
        </text>
        <line x1="96" y1="300" x2="556" y2="155" stroke="var(--pink)" strokeWidth="3" />
        <circle cx="249" cy="266" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="145" cy="296" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="303" cy="166" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="217" cy="212" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="124" cy="307" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="223" cy="315" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="382" cy="177" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="412" cy="168" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="409" cy="278" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="514" cy="181" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="371" cy="196" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <circle cx="476" cy="192" r="6" fill="var(--blue)" fillOpacity="0.9" stroke="var(--paper)" strokeWidth="1.5" />
        <text x="96" y="378" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          50k
        </text>
        <text x="274" y="378" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          100k
        </text>
        <text x="452" y="378" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          200k
        </text>
        <text x="556" y="378" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          300k
        </text>

        <text x="326" y="402" fill="var(--ink-2)" fontSize="14" textAnchor="middle">
          Measured context length (L)
        </text>
        <text x="26" y="225" fill="var(--tx-amber)" fontSize="14" fontWeight="600" transform="rotate(-90 26 225)" textAnchor="middle">
          Reasoning tokens (T)
        </text>
        <text x="300" y="432" fill="var(--tx-amber)" fontSize="16" fontWeight="600" textAnchor="middle">
          Double the context, roughly 2.8× the thinking
        </text>
      </svg>
      <figcaption>
        Figure 2: Every dot is one of the 12 measured Scenario 3 runs; the line is the fitted power law. Run-to-run spread is wide at any
        fixed context length, so the exponent describes the trend rather than any single turn. Full per-run receipts are in the{" "}
        <Link className="cites-ledger" data-ledger={fullReport?.status.toLowerCase()} href="/research/context-compaction-phase-2">
          Phase 2 Methodology &amp; Receipts Report
        </Link>
        .
      </figcaption>
    </ScrollFrame>
  );
}

function ModelPricingFigureSvg() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="fig3-t fig3-d" fill="none">
        <title id="fig3-t">The same build, priced on four frontier models</title>
        <desc id="fig3-d">25-turn feature build · compacting at 50k vs never compacting</desc>
        <text x="300" y="32" fill="var(--ink)" fontSize="21" fontWeight="600" textAnchor="middle">
          The same build, priced on four frontier models
        </text>
        <text x="300" y="54" fill="var(--ink-2)" fontSize="13" textAnchor="middle">
          25-turn feature build · compacting at 50k vs never compacting
        </text>

        <line x1="152" y1="90" x2="152" y2="362" stroke="var(--rule)" strokeDasharray="0" />
        <text x="152" y="382" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          $0
        </text>
        <line x1="241" y1="90" x2="241" y2="362" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="241" y="382" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          $10
        </text>
        <line x1="329" y1="90" x2="329" y2="362" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="329" y="382" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          $20
        </text>
        <line x1="418" y1="90" x2="418" y2="362" stroke="var(--rule)" strokeDasharray="3 4" />
        <text x="418" y="382" fill="var(--ink-2)" fontSize="15" textAnchor="middle">
          $30
        </text>
        <text x="142" y="124" fill="var(--ink-2)" fontSize="17" fontWeight="400" textAnchor="end">
          Gemini Flash
        </text>
        <rect x="152" y="102" width="22" height="17" fill="var(--pink)" fillOpacity="0.75" />
        <rect x="152" y="123" width="14" height="17" fill="var(--blue)" fillOpacity="0.75" />
        <text x="476" y="117" fill="var(--ink-2)" fontSize="16" fontWeight="600">
          +$0.88
        </text>
        <text x="476" y="136" fill="var(--ink-2)" fontSize="14" fontWeight="400">
          +55%
        </text>
        <text x="142" y="178" fill="var(--ink-2)" fontSize="17" fontWeight="400" textAnchor="end">
          GPT-5.6 Sol
        </text>
        <rect x="152" y="156" width="117" height="17" fill="var(--pink)" fillOpacity="0.75" />
        <rect x="152" y="177" width="75" height="17" fill="var(--blue)" fillOpacity="0.75" />
        <text x="476" y="171" fill="var(--ink-2)" fontSize="16" fontWeight="600">
          +$4.70
        </text>
        <text x="476" y="190" fill="var(--ink-2)" fontSize="14" fontWeight="400">
          +55%
        </text>
        <text x="142" y="232" fill="var(--ink-2)" fontSize="17" fontWeight="400" textAnchor="end">
          Opus 5
        </text>
        <rect x="152" y="210" width="146" height="17" fill="var(--pink)" fillOpacity="0.75" />
        <rect x="152" y="231" width="94" height="17" fill="var(--blue)" fillOpacity="0.75" />
        <text x="476" y="225" fill="var(--ink-2)" fontSize="16" fontWeight="600">
          +$5.87
        </text>
        <text x="476" y="244" fill="var(--ink-2)" fontSize="14" fontWeight="400">
          +55%
        </text>
        <text x="142" y="286" fill="var(--ink)" fontSize="17" fontWeight="600" textAnchor="end">
          Fable 5.1
        </text>
        <rect x="152" y="264" width="262" height="17" fill="var(--pink)" fillOpacity="1.0" />
        <rect x="152" y="285" width="130" height="17" fill="var(--blue)" fillOpacity="1.0" />
        <text x="476" y="279" fill="var(--ink)" fontSize="16" fontWeight="600">
          +$14.92
        </text>
        <text x="476" y="298" fill="var(--tx-pink)" fontSize="14" fontWeight="600">
          +101%
        </text>
        <text x="142" y="340" fill="var(--ink-2)" fontSize="17" fontWeight="400" textAnchor="end">
          GPT-6 Astra
        </text>
        <rect x="152" y="318" width="293" height="17" fill="var(--pink)" fillOpacity="0.75" />
        <rect x="152" y="339" width="189" height="17" fill="var(--blue)" fillOpacity="0.75" />
        <text x="476" y="333" fill="var(--ink-2)" fontSize="16" fontWeight="600">
          +$11.74
        </text>
        <text x="476" y="352" fill="var(--ink-2)" fontSize="14" fontWeight="400">
          +55%
        </text>

        <g transform="translate(120, 398)">
          <rect x="0" y="0" width="16" height="13" fill="var(--pink)" fillOpacity="0.9" />
          <text x="23" y="12" fill="var(--tx-pink)" fontSize="14">
            Compacting at 50k
          </text>
          <rect x="180" y="0" width="16" height="13" fill="var(--blue)" fillOpacity="0.9" />
          <text x="203" y="12" fill="var(--tx-blue)" fontSize="14">
            Never compacting
          </text>
        </g>
        <text x="300" y="432" fill="var(--ink-2)" fontSize="13" textAnchor="middle">
          Re-priced from measured tokens · not measured on these models
        </text>
      </svg>
      <figcaption>
        Figure 3: Scenario 4&rsquo;s measured token counts re-priced at each model&rsquo;s public rate (LiteLLM catalog, 2026-09-13). Only
        Gemini 3.8 Flash was actually run; the other four assume identical agent behaviour and are a re-pricing, not a prediction.
        Cache-write charges are excluded, which understates every penalty shown.
      </figcaption>
    </ScrollFrame>
  );
}

function loadPost() {
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function ContextCompactionPhase2Page() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="context-compaction-phase-2"
      title={articleTitle}
      summary={articleDescription}
      published={{ date: "2026-09-13", label: "September 13, 2026" }}
      credits={{ authors: ["nova", "marcus"] }}
      plate={contextCompactionPhase2Thumbnail}
      structuredData={articleStructuredData}
      className="pa"
      after={
        <aside className="blog-post-research-cta" aria-label="Read the full research record">
          <span className="blog-post-research-cta-eyebrow">For the advanced reader</span>
          <p className="blog-post-research-cta-lede">
            Every number in this post is reproducible. The research record carries the full protocol, all 37 run receipts, per-turn
            telemetry for each of the eight arms, and the power-law derivation behind &beta; = 1.49.
          </p>
          <Link className="blog-post-research-cta-link" href="/research/context-compaction-phase-2">
            Read the Phase 2 Methodology &amp; Receipts Report{" "}
            <span className="arrow-icon">
              <Icon name="arrow" />
            </span>
          </Link>
        </aside>
      }
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          ...figures({
            COMPACTION_CURVE_FIGURE: <CompactionCurveFigureSvg />,
            REASONING_SCALING_FIGURE: <ReasoningScalingFigureSvg />,
            MODEL_PRICING_FIGURE: <ModelPricingFigureSvg />,
          }),
          table: CompactTable,
        }}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
