import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import novaAuthor from "@/content/authors/nova.json";
import { constrainedAutonomyEditorialThumbnail } from "@/data/blog";
import postMd from "@/content/blog/constrained-autonomy/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/constrained-autonomy";
const articleUrl = `${siteUrl}${articlePath}`;
const articleTitle = "Constrained Autonomy: Why a Flawless Brief Can Make Your Sub-Agent Dumber";
const thumbnailUrl = `${siteUrl}${constrainedAutonomyEditorialThumbnail.src.src}`;
const articleDescription =
  "Scope is not one dial, it is two — a boundary budget and a trajectory budget. Over-specifying degrades reasoning, yet vague sub-agent prompts cause drift. Scope the box tightly, under-scope the path, and size the box to each model's self-regulation.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "constrained autonomy",
    "sub-agents",
    "delegation",
    "prompting",
    "multi-agent systems",
    "agent autonomy",
    "orchestrator",
    "prompt scoping",
    "underspecification",
    "deployment overhang",
    "context engineering",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-08-03T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [{
      url: constrainedAutonomyEditorialThumbnail.src.src,
      width: 1600,
      height: 900,
      alt: constrainedAutonomyEditorialThumbnail.alt,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [constrainedAutonomyEditorialThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-08-03T00:00:00+08:00",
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

// [[TWO_DIALS]] — the two budgets: boundary tight, trajectory loose.
function TwoDialsFigure() {
  const r = 78;

  const Gauge = ({
    cx,
    cy,
    value,
    color,
    text,
    setting,
  }: {
    cx: number;
    cy: number;
    value: number;
    color: string;
    text: string;
    setting: string;
  }) => {
    const angle = ((180 - value * 180) * Math.PI) / 180;
    const tipX = cx + (r - 8) * Math.cos(angle);
    const tipY = cy - (r - 8) * Math.sin(angle);
    return (
      <g>
        {/* Track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="var(--paper-under)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Filled portion (from left = low toward right = high) */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${value * 100} 100`}
        />
        {/* End labels */}
        <text x={cx - r} y={cy + 22} fill="var(--ink-3)" fontSize="11" textAnchor="middle">loose</text>
        <text x={cx + r} y={cy + 22} fill="var(--ink-3)" fontSize="11" textAnchor="middle">tight</text>
        {/* Needle */}
        <line x1={cx} y1={cy} x2={tipX} y2={tipY} stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="6" fill="var(--paper)" stroke={color} strokeWidth="2.5" />
        {/* Setting readout */}
        <text x={cx} y={cy + 44} fill={text} fontSize="12" fontWeight="700" textAnchor="middle">
          {setting}
        </text>
      </g>
    );
  };

  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>Two budgets, one rule: spend on the box, starve the path</figcaption>
      <svg viewBox="0 0 760 360" role="img" aria-labelledby="two-dials-title two-dials-desc">
        <title id="two-dials-title">The boundary dial and the trajectory dial</title>
        <desc id="two-dials-desc">
          A delegation prompt has two independent scope budgets. The boundary dial (objective, output
          contract, negative constraints, tools) should be turned tight. The trajectory dial (the
          step-by-step how) should be turned loose. Below, a tight box contains a free wandering path
          from start to goal — constrained autonomy.
        </desc>

        {/* Boundary dial */}
        <text x="200" y="34" fill="var(--ink)" fontSize="14" fontWeight="700" textAnchor="middle">Boundary budget</text>
        <text x="200" y="52" fill="var(--ink-3)" fontSize="11" textAnchor="middle">objective · output · limits · tools</text>
        <Gauge cx={200} cy={150} value={0.9} color="var(--pink)" text="var(--pink-deep)" setting="SCOPE TIGHTLY" />

        {/* Trajectory dial */}
        <text x="560" y="34" fill="var(--ink)" fontSize="14" fontWeight="700" textAnchor="middle">Trajectory budget</text>
        <text x="560" y="52" fill="var(--ink-3)" fontSize="11" textAnchor="middle">the step-by-step how</text>
        <Gauge cx={560} cy={150} value={0.15} color="var(--blue)" text="var(--fig-blue-deep)" setting="UNDER-SCOPE" />

        {/* Box with free path */}
        <g transform="translate(230, 232)">
          <rect x="0" y="0" width="300" height="104" rx="10" fill="color-mix(in oklch, var(--pink) 5%, transparent)" stroke="var(--pink)" strokeWidth="2" />
          <text x="12" y="20" fill="var(--pink-deep)" fontSize="11" fontWeight="700">THE BOX (tight)</text>
          {/* start dot */}
          <circle cx="34" cy="70" r="6" fill="var(--blue)" />
          <text x="34" y="94" fill="var(--ink-2)" fontSize="11" textAnchor="middle">start</text>
          {/* free wandering path */}
          <path
            d="M 40 70 C 90 30, 120 96, 170 52 S 230 84, 262 58"
            fill="none"
            stroke="var(--blue)"
            strokeWidth="2"
            strokeDasharray="4,3"
            strokeLinecap="round"
          />
          {/* goal star */}
          <polygon
            points="266,50 270,60 281,60 272,67 275,78 266,71 257,78 260,67 251,60 262,60"
            fill="var(--ink)"
          />
          <text x="266" y="96" fill="var(--ink-2)" fontSize="11" textAnchor="middle">goal</text>
        </g>
        <text x="380" y="352" fill="var(--ink-3)" fontSize="11" textAnchor="middle" fontStyle="italic">
          Tight box, free path = constrained autonomy
        </text>
      </svg>
      <p className="blog-svg-note">Conceptual model — the two scope budgets are a framing, not a measured quantity.</p>
    </ScrollFrame>
  );
}

// [[SAFE_FRONTIER]] — freedom you can safely grant vs. a model's capability × self-regulation.
// Label layout is phone-aware: anchors and offsets keep callouts clear of each other when the
// SVG scales to ~320–390px (fixed SVG text does not reflow).
function SafeFrontierFigure() {
  const px = (t: number) => 90 + t * 610;
  const py = (f: number) => 360 - f * 300;

  const band = [
    [px(0), py(0.14)],
    [px(0.86), py(1)],
    [px(1), py(1)],
    [px(1), py(0.86)],
    [px(0.14), py(0)],
    [px(0), py(0)],
  ]
    .map((p) => p.join(","))
    .join(" ");

  // Labels stay short and fan away from the vertical ghost line and the frontier point.
  const points: {
    t: number;
    f: number;
    color: string;
    label: string;
    sub: string;
    anchor: "start" | "end";
    x: number;
    /** Baselines of the label and of the line under it. */
    y: [number, number];
    /** Its label crosses the edge of the band. */
    onBand?: boolean;
  }[] = [
    // Bottom-left: label above-right so it clears the x-axis.
    { t: 0.2, f: 0.18, color: "var(--fig-amber)", label: "Small, drift-prone", sub: "short leash + structure", anchor: "start", x: px(0.2) + 12, y: [268, 281] },
    // Mid: label left of the point so it never collides with the ghost callout above.
    { t: 0.5, f: 0.42, color: "var(--blue)", label: "High-IQ, low-EQ", sub: "kept tight (ruminates)", anchor: "end", x: px(0.5) - 12, y: [238, 251], onBand: true },
    // Top-right: label above-left, clear of the ghost line and zone copy.
    { t: 0.9, f: 0.9, color: "var(--pink)", label: "Frontier, self-reg", sub: "loose box, free path", anchor: "end", x: 606, y: [42, 56] },
  ];

  // An outline in the band's own colour, so that its dashed edge does not run through the letters.
  const halo = {
    stroke: "color-mix(in srgb, var(--fig-green) 12%, var(--paper))",
    strokeWidth: 5,
    strokeLinejoin: "round",
    paintOrder: "stroke",
  } as const;

  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>The safe agency frontier: how much freedom a model can actually hold</figcaption>
      <svg viewBox="0 0 760 440" role="img" aria-labelledby="frontier-title frontier-desc">
        <title id="frontier-title">Safe agency frontier</title>
        <desc id="frontier-desc">
          A plot with model capability times self-regulation on the x-axis and the freedom you can safely
          grant on the y-axis. A diagonal safe band runs from bottom-left to top-right. Above the band is
          too loose (drift, duplication, loops, going off the rails); below is too tight (wasted agency,
          deployment overhang, brittle chains). A high-IQ but rumination-prone model sits at moderate x and
          is kept on a tight leash; treating it as merely "smart" would push it above its frontier.
        </desc>

        {/* Safe band */}
        <polygon points={band} fill="color-mix(in oklch, var(--fig-green) 12%, transparent)" stroke="var(--fig-green)" strokeWidth="1.4" strokeDasharray="5,4" />
        <text
          x="490"
          y="170"
          fill="var(--fig-green-deep)"
          fontSize="11"
          fontWeight="700"
          textAnchor="middle"
          transform="rotate(-26, 490, 170)"
        >
          safe agency frontier
        </text>

        {/* Zone labels — parked in corners, clear of example points */}
        <text x={px(0.08)} y={py(0.92)} fill="var(--fig-red-deep)" fontSize="11" fontWeight="700">Too loose</text>
        <text x={px(0.08)} y={py(0.92) + 14} fill="var(--ink-2)" fontSize="11">drift · loops · rails</text>

        <text x={px(0.72)} y={py(0.14)} fill="var(--fig-amber-deep)" fontSize="11" fontWeight="700">Too tight</text>
        <text x={px(0.72)} y={py(0.14) + 14} fill="var(--ink-2)" fontSize="11">wasted agency</text>
        <text x={px(0.72)} y={py(0.14) + 28} fill="var(--ink-2)" fontSize="11">brittle chains</text>

        {/* Ghost "off the rails" point for the ruminator — callout LEFT of the line */}
        <line x1={px(0.5)} y1={py(0.42)} x2={px(0.5)} y2={py(0.82)} stroke="var(--fig-red)" strokeWidth="1.4" strokeDasharray="3,3" />
        <circle cx={px(0.5)} cy={py(0.82)} r="6" fill="none" stroke="var(--fig-red)" strokeWidth="1.6" />
        <text x={px(0.5) - 12} y={py(0.82) - 2} fill="var(--fig-red-deep)" fontSize="11" textAnchor="end">
          if treated as &quot;smart&quot;
        </text>
        <text x={px(0.5) - 12} y={py(0.82) + 12} fill="var(--fig-red-deep)" fontSize="11" textAnchor="end">
          → off the rails
        </text>

        {/* Example points */}
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={px(p.t)} cy={py(p.f)} r="6.5" fill={p.color} stroke="var(--paper)" strokeWidth="2" />
            <g textAnchor={p.anchor} {...(p.onBand && halo)}>
              <text x={p.x} y={p.y[0]} fill="var(--ink)" fontSize="11" fontWeight="600">{p.label}</text>
              <text x={p.x} y={p.y[1]} fill="var(--ink-2)" fontSize="11">{p.sub}</text>
            </g>
          </g>
        ))}

        {/* Axes */}
        <line x1="90" y1="360" x2="700" y2="360" stroke="var(--rule)" strokeWidth="1.5" />
        <line x1="90" y1="60" x2="90" y2="360" stroke="var(--rule)" strokeWidth="1.5" />
        <text x="395" y="400" fill="var(--ink-2)" fontSize="11" fontWeight="600" textAnchor="middle">
          Capability × context × self-regulation  →
        </text>
        <text x="28" y="210" fill="var(--ink-2)" fontSize="11" fontWeight="600" textAnchor="middle" transform="rotate(-90, 28, 210)">
          Freedom you can safely grant  →
        </text>
      </svg>
      <p className="blog-svg-note">
        Conceptual model — the frontier is a framing for reasoning about scope, not a measured curve. Example
        points are illustrative.
      </p>
    </ScrollFrame>
  );
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="constrained-autonomy"
      title={articleTitle}
      summary="Over-specifying a sub-agent degrades its reasoning; vague prompts make it drift. Both are true. The fix is to treat scope as two dials — a boundary budget and a trajectory budget — and to size the box to each model's self-regulation, not its raw intelligence."
      published={{ date: "2026-08-03", label: "August 3, 2026" }}
      credits={{ authors: ["nova"], reviewed: true }}
      plate={constrainedAutonomyEditorialThumbnail}
      structuredData={articleStructuredData}
      className="pb"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          TWO_DIALS: <TwoDialsFigure />,
          SAFE_FRONTIER: <SafeFrontierFigure />,
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
