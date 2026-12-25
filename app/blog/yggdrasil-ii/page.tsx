import type { StaticImageData } from "next/image";
import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Icon } from "@/components/Icon";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { plainText } from "@/components/reading/prose";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import novaAuthor from "@/content/authors/nova.json";
import { yggdrasilIiThumbnail } from "@/data/blog";
import postMd from "@/content/blog/yggdrasil-ii/post.md";
import rankSuite4 from "@/assets/generated/yggdrasil-ii-ranks/rank-suite-4-extra.webp";
import rankSuite5 from "@/assets/generated/yggdrasil-ii-ranks/rank-suite-5-ultimate.webp";
import rankSuite6 from "@/assets/generated/yggdrasil-ii-ranks/rank-suite-6-apex.webp";
import rankUnique4 from "@/assets/generated/yggdrasil-ii-ranks/rank-unique-4.webp";
import rankUnique5 from "@/assets/generated/yggdrasil-ii-ranks/rank-unique-5-ultimate.webp";
import rankUnique6 from "@/assets/generated/yggdrasil-ii-ranks/rank-unique-6-impossible.webp";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/yggdrasil-ii";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${yggdrasilIiThumbnail.src.src}`;
const articleDescription =
  "Yggdrasil II rebuilds the Gaia Skill Tree around simpler structure and weighted evidence: four node types collapse to two, a branch view is computed from the graph, and Trust Magnitude replaces a popularity gate.";

export const metadata = {
  title: "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute — Gaia Research",
  description: articleDescription,
  keywords: [
    "Yggdrasil II",
    "Gaia Skill Tree",
    "skill taxonomy",
    "Trust Magnitude",
    "derived fields",
    "schema design",
    "agent skills",
    "Gaia Research",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute",
    description: articleDescription,
    publishedTime: "2026-07-27T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [{ url: yggdrasilIiThumbnail.src.src, width: 1600, height: 900, alt: yggdrasilIiThumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute",
    description: articleDescription,
    images: [yggdrasilIiThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute",
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-07-27T00:00:00+08:00",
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

function BranchDerivationFlowchart() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>
        Figure 1. branch = f(suiteComponents present?, rank) — evaluated at read time, stored nowhere.
      </figcaption>
      <svg viewBox="0 0 640 210" role="img" aria-label="Branch derivation decision flow">
        <defs>
          <marker id="ygg-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="var(--blue)" />
          </marker>
        </defs>

        {/* Decision 1: suiteComponents? */}
        <rect x="20" y="80" width="150" height="60" rx="6" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="95" y="106" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="bold">suiteComponents</text>
        <text x="95" y="124" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="11">present?</text>

        {/* yes -> suite */}
        <path d="M 170,95 L 250,55" stroke="var(--blue)" strokeWidth="2" markerEnd="url(#ygg-arrow)" />
        <text x="200" y="62" textAnchor="middle" fill="var(--ink-2)" fontSize="10.5">yes</text>
        <rect x="250" y="30" width="150" height="50" rx="6" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.5" />
        <text x="325" y="52" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="13" fontWeight="bold">suite</text>
        <text x="325" y="69" textAnchor="middle" fill="var(--ink-3)" fontSize="10.5">any rank</text>

        {/* no -> rank check */}
        <path d="M 170,125 L 250,150" stroke="var(--blue)" strokeWidth="2" markerEnd="url(#ygg-arrow)" />
        <text x="200" y="150" textAnchor="middle" fill="var(--ink-2)" fontSize="10.5">no</text>
        <rect x="250" y="120" width="150" height="60" rx="6" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="325" y="146" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="bold">rank</text>
        <text x="325" y="164" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="11">&ge; 4?</text>

        {/* rank<4 -> standard */}
        <path d="M 400,135 L 480,55" stroke="var(--blue)" strokeWidth="2" markerEnd="url(#ygg-arrow)" />
        <text x="424" y="88" textAnchor="middle" fill="var(--ink-2)" fontSize="10.5">1&ndash;3</text>
        <rect x="480" y="30" width="140" height="50" rx="6" fill="var(--paper)" stroke="var(--ink-2)" strokeWidth="1.5" />
        <text x="550" y="52" textAnchor="middle" fill="var(--ink-2)" fontSize="13" fontWeight="bold">standard</text>
        <text x="550" y="69" textAnchor="middle" fill="var(--ink-3)" fontSize="10.5">rank 1&ndash;3</text>

        {/* rank>=4 -> unique */}
        <path d="M 400,165 L 480,150" stroke="var(--blue)" strokeWidth="2" markerEnd="url(#ygg-arrow)" />
        <text x="452" y="172" textAnchor="middle" fill="var(--ink-2)" fontSize="10.5">&ge; 4</text>
        <rect x="480" y="120" width="140" height="50" rx="6" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.5" />
        <text x="550" y="142" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="13" fontWeight="bold">unique</text>
        <text x="550" y="159" textAnchor="middle" fill="var(--ink-3)" fontSize="10.5">climbed alone</text>
      </svg>
      <p className="blog-svg-note">
        Two inputs, three branches, no stored copy. <code>suiteComponents</code> presence is checked first, then rank. The same function runs on every read, so the site and the registry can never disagree about a skill&apos;s branch.
      </p>
    </ScrollFrame>
  );
}

function TrustGradeChart() {
  // Live distribution across 249 named skills (verified against the registry):
  // S=4, A=42, B=56, C=76, ungraded=71.
  const bars = [
    { label: "S", count: 4, fill: "var(--fig-amber)", text: "var(--fig-amber-deep)" },
    { label: "A", count: 42, fill: "var(--blue)", text: "var(--fig-blue-deep)" },
    { label: "B", count: 56, fill: "var(--blue)", text: "var(--fig-blue-deep)" },
    { label: "C", count: 76, fill: "var(--pink)", text: "var(--pink-deep)" },
    { label: "ungraded", count: 71, fill: "var(--ink-3)", text: "var(--ink-3)" },
  ];
  const max = 76;
  const chartTop = 30;
  const baseline = 175;
  const usable = baseline - chartTop; // 145px for the tallest bar
  const slotWidth = 116;
  const barWidth = 54;
  const xStart = 70;

  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>
        Figure 2. Trust Magnitude grade distribution across 249 named skills (live registry).
      </figcaption>
      <svg viewBox="0 0 640 210" role="img" aria-label="Trust grade distribution across 249 named skills">
        {/* baseline */}
        <line x1="50" y1={baseline} x2="620" y2={baseline} stroke="var(--rule)" />

        {bars.map((b, i) => {
          const h = Math.round((b.count / max) * usable);
          const x = xStart + i * slotWidth;
          const y = baseline - h;
          return (
            <g key={b.label}>
              <rect x={x} y={y} width={barWidth} height={h} rx="3" fill={b.fill} opacity={b.label === "ungraded" ? 0.7 : 0.9} />
              <text x={x + barWidth / 2} y={y - 7} textAnchor="middle" fill={b.text} fontSize="13" fontWeight="bold">{b.count}</text>
              <text x={x + barWidth / 2} y={baseline + 18} textAnchor="middle" fill="var(--ink-2)" fontSize="11">{b.label}</text>
            </g>
          );
        })}
      </svg>
      <p className="blog-svg-note">
        S is scarce by design: it requires TM &ge; 250 <em>and</em> at least three distinct evidence types, one of which cannot be self-produced. Only four skills clear it. No 6&#9733; Apex or Unique Impossible has been reached yet.
      </p>
    </ScrollFrame>
  );
}

const branches: { label: string; tiers: { image: StaticImageData; name: string; note: string }[] }[] = [
  {
    label: "Suite",
    tiers: [
      { image: rankSuite4, name: "4★ Extra", note: "dwarf star" },
      { image: rankSuite5, name: "5★ Ultimate", note: "burning sun" },
      { image: rankSuite6, name: "6★ Apex", note: "supernova" },
    ],
  },
  {
    label: "Unique",
    tiers: [
      { image: rankUnique4, name: "4★ Unique", note: "rooted void" },
      { image: rankUnique5, name: "5★ Unique Ultimate", note: "accretion ring" },
      { image: rankUnique6, name: "6★ Unique Impossible", note: "singularity" },
    ],
  },
];

function RankLadderFigure() {
  return (
    <figure className="blog-figure blog-figure-ranks">
      <figcaption>
        Figure 3. Gaia Skill Tree&apos;s owned rank language. Suite emits outward (gold); Unique collapses inward (amethyst→ember) across the Ascension Overdrive medallion family.
      </figcaption>
      <div className="rank-ladder">
        {branches.map(({ label, tiers }) => (
          <div key={label} className="rank-ladder-row">
            <p className="rank-ladder-branch">{label}</p>
            <div className="rank-ladder-tiers">
              {tiers.map(({ image, name, note }) => (
                <figure key={name} className="rank-ladder-tier">
                  <img src={image.src} width={image.width} height={image.height} alt={`${label} branch, ${name} medallion`} loading="lazy" />
                  <figcaption>
                    <span className="rank-ladder-rank">{name}</span>
                    <span className="rank-ladder-note">{note}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="blog-svg-note">
        These rank motifs are owned by Gaia Skill Tree. Both branches share one antique medallion chassis: rank sets the color, while the derived branch sets the cosmology.
      </p>
    </figure>
  );
}

const components: Components = {
  ...figures({
    BRANCH_DERIVATION_FLOWCHART: <BranchDerivationFlowchart />,
    TRUST_GRADE_CHART: <TrustGradeChart />,
    RANK_LADDER: <RankLadderFigure />,
  }),
  // The margin rail lists the sections on wide screens; this list is for the others.
  h3: ({ node: _node, ...props }) => <h3 className={plainText(props.children) === "In this post" ? "in-post-toc" : undefined} {...props} />,
};

function loadPost() {
  // Slices the h1 title line, blank line, byline, and blank line (indices 0–3)
  // so the page <h1> renders from metadata, not duplicated from the markdown.
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="yggdrasil-ii"
      title="Yggdrasil II: The Skill Tree Stops Storing What It Can Compute"
      summary={
        <>
          <a href="https://gaiaskilltree.com" target="_blank" rel="noreferrer" className="blog-post-product-link">Gaia Skill Tree</a>{" "}
          maps what AI agents can do, who demonstrated it, and what evidence supports it. Yggdrasil II makes that record simpler.
        </>
      }
      published={{ date: "2026-07-27", label: "July 27, 2026" }}
      credits={{ authors: ["nova"], reviewed: true }}
      plate={yggdrasilIiThumbnail}
      structuredData={articleStructuredData}
      className="pb"
      before={
        <aside className="blog-post-rule" aria-label="Yggdrasil II governing rule">
          <span>Yggdrasil II rule</span>
          <strong>Store the evidence. Compute the view.</strong>
        </aside>
      }
      foot={<Link href="/blog"><span className="arrow-icon"><Icon name="back" /></span> Back to Blog</Link>}
    >
      <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={components}>{body}</Markdown>
    </ArticleFrame>
  );
}
