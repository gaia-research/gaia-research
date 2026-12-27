import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import marcusAuthor from "@/content/authors/marcus.json";
import { ruminationIndexEditorialThumbnail } from "@/data/blog";
import postMd from "@/content/blog/rumination-index/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/rumination-index";
const articleUrl = `${siteUrl}${articlePath}`;
const articleTitle = "Opus 5 vs. Fable 5: Rumination, Overthinking, and the Hidden Cost of Being Half the Price";
const thumbnailUrl = `${siteUrl}${ruminationIndexEditorialThumbnail.src.src}`;
const articleDescription =
  "Opus 5 is half the price of Fable 5. The difference is not capability — it is rumination. Opus 5 overthinks; Fable 5 commits and course-corrects.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "rumination",
    "model behavior",
    "psychology",
    "Opus 5",
    "Fable 5",
    "agentic EQ",
    "overthinking",
    "BIS",
    "BAS",
    "context engineering",
    "prompting",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-08-01T00:00:00+08:00",
    authors: [marcusAuthor.display_name],
    images: [{
      url: ruminationIndexEditorialThumbnail.src.src,
      width: 1600,
      height: 900,
      alt: ruminationIndexEditorialThumbnail.alt,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [ruminationIndexEditorialThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-08-01T00:00:00+08:00",
  author: {
    "@type": "Person",
    name: marcusAuthor.display_name,
    url: marcusAuthor.links.github,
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

const signals = [
  { title: "Repeated tool calls", desc: "Same or paraphrased call within short window", tone: "pink" },
  { title: "Context re-ingestion", desc: "Tokens spent re-reading already-processed blocks", tone: "red" },
  { title: "Self-confirmation spiral", desc: "\"Let me verify\" → \"Let me double-check\"", tone: "blue" },
  { title: "Decision latency", desc: "Gap between sufficient info and first action", tone: "blue" },
] as const;

const TONES = {
  pink: { line: "var(--pink)", text: "var(--pink-deep)" },
  red: { line: "var(--fig-red)", text: "var(--fig-red-deep)" },
  blue: { line: "var(--blue)", text: "var(--fig-blue-deep)" },
};

// One icon per signal, in the same order, on a 24 by 24 box.
const signalIcons = [
  <>
    <path d="M 7 12 A 5 5 0 1 1 12 17" fill="none" strokeWidth="1.8" strokeLinecap="round" />
    <polygon points="10,17 14,19 13,15" stroke="none" />
  </>,
  <>
    <rect x="6" y="6" width="12" height="6" rx="1.5" fill="none" strokeWidth="1.4" />
    <path d="M 12 12 L 12 17 L 16 17" fill="none" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <polygon points="14,15 18,17 14,19" stroke="none" />
  </>,
  <>
    <path d="M 6 16 C 5 8, 14 6, 17 11 C 19 15, 14 19, 10 16" fill="none" strokeWidth="1.6" strokeLinecap="round" />
    <polygon points="12,14 8,16 11,18" stroke="none" />
  </>,
  <>
    <circle cx="12" cy="12" r="7" fill="none" strokeWidth="1.4" />
    <polyline points="12 8 12 12 15 12" fill="none" strokeWidth="1.5" strokeLinecap="round" />
  </>,
];

/** One box in a card's row; its words are centred. */
function Step({ x, width, label, line, text, weight, fill = "var(--paper)", chip }: {
  x: number;
  width: number;
  label: string;
  line?: string;
  text?: string;
  weight?: number;
  fill?: string;
  /** Lower than the boxes around it. */
  chip?: boolean;
}) {
  return (
    <>
      <rect x={x} y={chip ? 4 : 2} width={width} height={chip ? 18 : 22} rx={chip ? 3 : 4} fill={fill} stroke={line ?? "var(--fig-rule-strong)"} strokeWidth={line && !chip ? 1.4 : 1} />
      <text x={x + width / 2} y="16" fill={text ?? "var(--ink-2)"} fontSize="11" fontWeight={weight} textAnchor="middle">{label}</text>
    </>
  );
}

const arrow = (tone: keyof typeof TONES) => `url(#rumination-arrow-${tone})`;

// What each signal looks like in a log, in the same order.
const signalRows = [
  <>
    <Step x={0} width={50} label="Tool A" />
    <line x1="50" y1="13" x2="68" y2="13" stroke="var(--fig-rule-strong)" strokeWidth="1.2" markerEnd={arrow("pink")} />
    <Step x={68} width={50} label="Tool B" />
    <line x1="118" y1="13" x2="136" y2="13" stroke="var(--fig-rule-strong)" strokeWidth="1.2" markerEnd={arrow("pink")} />
    <Step x={136} width={54} label="Tool A'" line="var(--pink)" text="var(--pink-deep)" weight={600} />
    <path d="M 190 13 C 206 0, 206 28, 190 28 L 25 28 L 25 25" fill="none" stroke="var(--pink)" strokeWidth="1.2" strokeDasharray="3,2" markerEnd={arrow("pink")} />
    <text x="212" y="16" fill="var(--pink-deep)" fontSize="11" fontWeight="600">repeat</text>
  </>,
  <>
    <Step x={0} width={92} label="Context (128k)" />
    <line x1="92" y1="13" x2="110" y2="13" stroke="var(--fig-rule-strong)" strokeWidth="1.2" markerEnd={arrow("red")} />
    <Step x={110} width={100} label="Re-read context" line="var(--fig-red)" text="var(--ink)" />
    <Step x={218} width={86} label="+4.2k tokens" line="var(--fig-red)" text="var(--fig-red-deep)" weight={700} fill="color-mix(in oklch, var(--fig-red) 12%, transparent)" chip />
  </>,
  <>
    <Step x={0} width={62} label="Result ✓" />
    <line x1="62" y1="13" x2="80" y2="13" stroke="var(--fig-rule-strong)" strokeWidth="1.2" strokeDasharray="3,2" />
    <Step x={80} width={112} label={"\"Let me check...\""} line="var(--blue)" text="var(--fig-blue-deep)" weight={600} />
    <path d="M 192 13 C 208 2, 208 28, 192 28 L 136 28 L 136 25" fill="none" stroke="var(--blue)" strokeWidth="1.2" markerEnd={arrow("blue")} />
    <text x="212" y="16" fill="var(--fig-blue-deep)" fontSize="11" fontWeight="600">loop</text>
  </>,
  <>
    <Step x={0} width={72} label="Info Ready" />
    <line x1="72" y1="13" x2="88" y2="13" stroke="var(--blue)" strokeWidth="1.2" strokeDasharray="3,2" />
    <Step x={88} width={72} label="4.2s delay" line="var(--blue)" text="var(--fig-blue-deep)" weight={700} chip />
    <line x1="160" y1="13" x2="176" y2="13" stroke="var(--blue)" strokeWidth="1.2" strokeDasharray="3,2" />
    <Step x={176} width={82} label="First Action" line="var(--blue)" weight={600} />
  </>,
];

function RuminationSignalsFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>Four observable signals of agentic rumination in harness logs</figcaption>
      <svg viewBox="0 0 780 300" role="img" aria-labelledby="rumination-signals-title rumination-signals-desc">
        <title id="rumination-signals-title">Rumination signals</title>
        <desc id="rumination-signals-desc">
          Four behavioral signatures of rumination visible in harness logs without model cooperation:
          repeated tool calls, context re-ingestion, self-confirmation spirals, and decision latency.
        </desc>
        <defs>
          {Object.entries(TONES).map(([tone, { line }]) => (
            <marker key={tone} id={`rumination-arrow-${tone}`} viewBox="0 0 8 6" refX="8" refY="3" markerWidth="7" markerHeight="5" orient="auto">
              <path d="M0,0 L8,3 L0,6 Z" fill={line} />
            </marker>
          ))}
        </defs>
        {signals.map(({ title, desc, tone }, i) => {
          const { line } = TONES[tone];
          return (
            <g key={title} transform={`translate(${20 + (i % 2) * 380}, ${20 + Math.floor(i / 2) * 140})`}>
              <rect width="360" height="120" rx="10" fill="var(--paper-under)" stroke={line} strokeWidth="1.25" />
              <text x="18" y="26" fill="var(--ink)" fontSize="13" fontWeight="600">{title}</text>
              <g transform="translate(320, 12)" fill={line} stroke={line}>
                <circle cx="12" cy="12" r="13" fill="var(--paper)" strokeWidth="1.5" />
                {signalIcons[i]}
              </g>
              <text x="18" y="45" fill="var(--ink-2)" fontSize="11.5">{desc}</text>
              <line x1="18" y1="57" x2="342" y2="57" stroke="var(--rule)" />
              <g transform="translate(18, 70)">{signalRows[i]}</g>
            </g>
          );
        })}
      </svg>
      <p className="blog-svg-note">Conceptual framework — no measured data. Signals are proposed for future validation.</p>
    </ScrollFrame>
  );
}

function BisBasFigure() {
  const barY = 110;
  const opusX = 148;   // high-BIS marker: ~13.75% of 640 bar (x = 60 + 88 = 148)
  const fableX = 430;  // near-neutral / mild-BAS: ~57.8% of 640 bar (x = 60 + 370 = 430)

  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>BIS/BAS calibration: the proposed EQ axis for agentic behavior</figcaption>
      <svg viewBox="0 0 760 260" role="img" aria-labelledby="bis-bas-title bis-bas-desc">
        <title id="bis-bas-title">BIS and BAS calibration spectrum</title>
        <desc id="bis-bas-desc">
          A single spectrum from Behavioral Inhibition System (verify, error-avoidance, rumination risk)
          through neutral to Behavioral Activation System (act, explore, course-correct, rumination risk low).
          Opus 5 calibrates toward the high-BIS end; Fable 5 lands near neutral with a mild BAS lean —
          decisive when context is sufficient, but its safety self-critique tempers pure activation.
        </desc>
        <defs>
          <linearGradient id="rumination-spectrum" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--blue)" />
            <stop offset="50%" stopColor="var(--fig-rule-strong)" />
            <stop offset="100%" stopColor="var(--pink)" />
          </linearGradient>
          <linearGradient id="rumination-spectrum-glow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--blue)" stopOpacity="0.08" />
            <stop offset="50%" stopColor="var(--blue)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--pink)" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Title block */}
        <text x="380" y="36" fill="var(--ink)" fontSize="15" fontWeight="700" textAnchor="middle">
          Behavioral Calibration Spectrum
        </text>
        <text x="380" y="54" fill="var(--ink-3)" fontSize="11.5" textAnchor="middle">
          Inhibition ←—— → Activation
        </text>

        {/* Glow beneath bar */}
        <rect x="60" y={barY + 2} width="640" height="18" rx="9" fill="url(#rumination-spectrum-glow)" />

        {/* Spectrum bar */}
        <rect x="60" y={barY} width="640" height="16" rx="8" fill="var(--paper-under)" />
        <rect x="60" y={barY} width="640" height="16" rx="8" fill="url(#rumination-spectrum)" />

        {/* Neutral midpoint tick */}
        <line x1="380" y1={barY - 4} x2="380" y2={barY + 20} stroke="var(--fig-rule-strong)" strokeWidth="1" strokeDasharray="2,2" />

        {/* End & Midpoint Labels */}
        <text x="60" y={barY - 12} fill="var(--fig-blue-deep)" fontSize="12" fontWeight="600" textAnchor="start">
          BIS · Verify
        </text>
        <text x="700" y={barY - 12} fill="var(--pink-deep)" fontSize="12" fontWeight="600" textAnchor="end">
          BAS · Act
        </text>
        <text x="60" y={barY + 34} fill="var(--ink-3)" fontSize="11" textAnchor="start">
          Re-verify
        </text>
        <text x="380" y={barY + 34} fill="var(--ink-3)" fontSize="11" textAnchor="middle">
          Neutral
        </text>
        <text x="700" y={barY + 34} fill="var(--ink-3)" fontSize="11" textAnchor="end">
          Course-correct
        </text>

        {/* Opus 5 marker (high-BIS) */}
        <line x1={opusX} y1={barY - 32} x2={opusX} y2={barY + 24} stroke="var(--blue)" strokeWidth="1.5" />
        <rect x={opusX - 32} y={barY - 48} width="64" height="22" rx="11" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.8" />
        <text x={opusX} y={barY - 33} fill="var(--fig-blue-deep)" fontSize="11" fontWeight="700" textAnchor="middle">
          Opus 5
        </text>
        <circle cx={opusX} cy={barY + 8} r="5" fill="var(--blue)" stroke="var(--paper)" strokeWidth="2" />

        {/* Fable 5 marker (near-neutral / mild BAS) */}
        <line x1={fableX} y1={barY - 32} x2={fableX} y2={barY + 24} stroke="var(--pink)" strokeWidth="1.5" />
        <rect x={fableX - 38} y={barY - 48} width="76" height="22" rx="11" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.8" />
        <text x={fableX} y={barY - 33} fill="var(--pink-deep)" fontSize="11" fontWeight="700" textAnchor="middle">
          Fable 5
        </text>
        <circle cx={fableX} cy={barY + 8} r="5" fill="var(--pink)" stroke="var(--paper)" strokeWidth="2" />

        {/* Behavioral outcome profile cards */}
        <g transform="translate(0, 180)">
          <rect x="60" y="0" width="310" height="54" rx="8" fill="var(--paper-under)" stroke="var(--blue)" strokeWidth="1.25" />
          <text x="80" y="22" fill="var(--ink)" fontSize="12" fontWeight="600">Opus 5 Profile</text>
          <text x="80" y="40" fill="var(--ink-2)" fontSize="11">High BIS: re-verifies · loops · stalls</text>

          <rect x="390" y="0" width="310" height="54" rx="8" fill="var(--paper-under)" stroke="var(--pink)" strokeWidth="1.25" />
          <text x="410" y="22" fill="var(--ink)" fontSize="12" fontWeight="600">Fable 5 Profile</text>
          <text x="410" y="40" fill="var(--ink-2)" fontSize="11">Near-neutral, mild BAS: commits · self-critiques · moves</text>
        </g>
      </svg>
      <p className="blog-svg-note">Illustrative framework from reinforcement sensitivity theory; applied to model behavior, not measured.</p>
    </ScrollFrame>
  );
}

function EconomicsGapFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>The Overthinking Tax: Headline token discount vs. real-world task run savings</figcaption>
      <svg viewBox="0 0 760 220" role="img" aria-labelledby="econ-gap-title econ-gap-desc">
        <title id="econ-gap-title">Headline price cut vs actual task savings</title>
        <desc id="econ-gap-desc">
          While Opus 5 has a 50 percent headline token price discount over Fable 5, real-world task run savings erode to roughly 20 percent due to rumination and fix-bloat.
        </desc>

        {/* Headline Price Cut Bar */}
        <g transform="translate(60, 35)">
          <text x="0" y="16" fill="var(--ink-2)" fontSize="12" fontWeight="600">Headline Token Price</text>
          <rect x="0" y="26" width="300" height="32" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" strokeWidth="1" />
          <rect x="0" y="26" width="150" height="32" rx="6" fill="var(--blue)" />
          <text x="75" y="46" fill="var(--paper)" fontSize="11" fontWeight="800" textAnchor="middle">-50% per token</text>
          <text x="160" y="46" fill="var(--ink-3)" fontSize="11">$5 / $25 per M tokens</text>
        </g>

        {/* Real Task-Run Savings Bar */}
        <g transform="translate(60, 115)">
          <text x="0" y="16" fill="var(--ink-2)" fontSize="12" fontWeight="600">Real Task-Run Cost (In Harness)</text>
          <rect x="0" y="26" width="300" height="32" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" strokeWidth="1" />
          <rect x="0" y="26" width="235" height="32" rx="6" fill="var(--pink)" />
          <text x="117" y="46" fill="var(--ink)" fontSize="11" fontWeight="800" textAnchor="middle">~20% Actual Savings</text>
          <text x="300" y="74" fill="var(--ink-3)" fontSize="11" textAnchor="end">Wall-clock & tokens</text>
        </g>

        {/* Overthinking Tax Gap Card */}
        <g transform="translate(420, 35)">
          <rect x="0" y="0" width="280" height="144" rx="10" fill="var(--paper-under)" stroke="var(--fig-red)" strokeWidth="1.2" />
          <text x="20" y="30" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">THE OVERTHINKING TAX (+30%)</text>
          <line x1="20" y1="42" x2="260" y2="42" stroke="var(--rule)" strokeWidth="1" />

          <text x="20" y="64" fill="var(--ink-2)" fontSize="11">• 2.1x token re-ingestion</text>
          <text x="20" y="86" fill="var(--ink-2)" fontSize="11">• Redundant self-verification loops</text>
          <text x="20" y="108" fill="var(--ink-2)" fontSize="11">• Code nitpicking & fix-bloat</text>
          <text x="20" y="128" fill="var(--ink-2)" fontSize="11" fontStyle="italic">Erodes half-price token advantages</text>
        </g>
      </svg>
      <p className="blog-svg-note">Observed harness behavior across agent execution trials; task-level economics vs. raw token pricing.</p>
    </ScrollFrame>
  );
}

function ReasoningEffortFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>The Reasoning Effort Paradox: Task success peaks at Medium effort; Max effort spikes rumination</figcaption>
      <svg viewBox="0 0 760 230" role="img" aria-labelledby="effort-title effort-desc">
        <title id="effort-title">Reasoning effort dial vs task success</title>
        <desc id="effort-desc">
          Task completion efficiency peaks at medium reasoning effort. Cranking reasoning to Max causes overthinking, fix-bloat, and increased latency without accuracy gains.
        </desc>

        {/* Axes */}
        <line x1="80" y1="170" x2="680" y2="170" stroke="var(--rule)" strokeWidth="1.5" />
        <line x1="80" y1="30" x2="80" y2="170" stroke="var(--rule)" strokeWidth="1.5" />

        {/* Axis Labels */}
        <text x="380" y="206" fill="var(--ink-2)" fontSize="11" fontWeight="600" textAnchor="middle">Reasoning Effort Setting (Thinking Depth)</text>
        <text x="40" y="100" fill="var(--ink-2)" fontSize="11" fontWeight="600" textAnchor="middle" transform="rotate(-90, 40, 100)">Task Efficiency / Success</text>

        {/* Effort Level Ticks */}
        <text x="160" y="188" fill="var(--ink-3)" fontSize="11" textAnchor="middle">Low Effort</text>
        <text x="380" y="188" fill="var(--fig-blue-deep)" fontSize="11" fontWeight="700" textAnchor="middle">Medium Effort (Optimal)</text>
        <text x="600" y="188" fill="var(--pink-deep)" fontSize="11" fontWeight="700" textAnchor="middle">Max Effort (Rumination Risk)</text>

        {/* Curve Area Fill */}
        <path d="M 120 150 Q 380 40 600 130 L 600 170 L 120 170 Z" fill="color-mix(in oklch, var(--blue) 6%, transparent)" />

        {/* Curve Path */}
        <path d="M 120 150 Q 380 40 600 130" fill="none" stroke="var(--blue)" strokeWidth="3" />

        {/* Peak Dot (Medium) */}
        <circle cx="380" cy="58" r="6" fill="var(--blue)" stroke="var(--paper)" strokeWidth="2" />
        <rect x="310" y="24" width="140" height="24" rx="4" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.2" />
        <text x="380" y="40" fill="var(--fig-blue-deep)" fontSize="11" fontWeight="700" textAnchor="middle">Peak Task Efficiency</text>

        {/* Drop Callout (Max) */}
        <circle cx="600" cy="130" r="6" fill="var(--pink)" stroke="var(--paper)" strokeWidth="2" />
        <rect x="510" y="24" width="170" height="44" rx="6" fill="var(--paper-under)" stroke="var(--pink)" strokeWidth="1.2" />
        <text x="595" y="42" fill="var(--pink-deep)" fontSize="11" fontWeight="700" textAnchor="middle">Overthinking Tax</text>
        <text x="595" y="58" fill="var(--ink-2)" fontSize="11" textAnchor="middle">Fix-bloat & self-loops</text>
        <line x1="595" y1="68" x2="600" y2="124" stroke="var(--pink)" strokeWidth="1" strokeDasharray="2,2" />
      </svg>
      <p className="blog-svg-note">Effort-to-performance dynamic observed across developer benchmarks and extended reasoning evaluations.</p>
    </ScrollFrame>
  );
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="rumination-index"
      title={articleTitle}
      summary="Opus 5 costs roughly half of Fable 5 per token, but the difference is behavior, not capability. Opus 5 tends to re-verify context while Fable 5 moves faster. A proposed Rumination Index links this pattern to existing psych constructs."
      published={{ date: "2026-08-01", label: "August 1, 2026" }}
      credits={{ authors: ["marcus"] }}
      plate={ruminationIndexEditorialThumbnail}
      structuredData={articleStructuredData}
      className="pb"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          RUMINATION_SIGNALS: <RuminationSignalsFigure />,
          BIS_BAS: <BisBasFigure />,
          ECONOMICS_GAP: <EconomicsGapFigure />,
          REASONING_EFFORT: <ReasoningEffortFigure />,
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
