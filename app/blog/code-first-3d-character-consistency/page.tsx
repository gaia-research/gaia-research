import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/code-first-3d-character-consistency/post.md";
import { blogPosts, codeFirst3DThumbnail } from "@/data/blog";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;
const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2026-12-26T00:00:00+08:00";
const post = blogPosts.find((item) => item.href === "/blog/code-first-3d-character-consistency")!;
const thumbnail = codeFirst3DThumbnail;

export const metadata = {
  title: post.title,
  description: post.description,
  keywords: ["code-first 3D", "Blender", "character consistency", "procedural modeling", "LL3M", "multi-view reconstruction", "Gaia Research"],
  alternates: { canonical: post.href },
  openGraph: {
    type: "article",
    url: post.href,
    title: post.title,
    description: post.description,
    publishedTime,
    authors: [novaAuthor.display_name],
    images: [{ url: thumbnail.src.src, width: thumbnail.src.width, height: thumbnail.src.height, alt: thumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: post.title,
    description: post.description,
    images: [thumbnail.src.src],
  },
};
const structuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.description,
  image: `${siteUrl}${thumbnail.src.src}`,
  url: `${siteUrl}${post.href}`,
  datePublished: publishedTime,
  author: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
  publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
};

function ViewpointFigure() {
  return (<figure className="blog-post-figure" style={{ maxWidth: "560px", margin: "32px auto" }}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" role="img" aria-labelledby="view-title view-desc" style={{ width: "100%", height: "auto", display: "block" }}><title id="view-title">One asset, many viewpoints</title><desc id="view-desc">Three schematic views show why a single flattering render is insufficient.</desc><rect width="600" height="450" rx="20" fill="#101725"/><g fontFamily="Arial,sans-serif"><text x="28" y="38" fill="#f5f7ff" fontSize="24" fontWeight="700" textAnchor="start">The first render is not the asset</text><text x="28" y="64" fill="#a8bbd1" fontSize="17" fontWeight="400" textAnchor="start">The camera changes; identity should not.</text><rect x="28" y="95" width="172" height="205" rx="10" fill="#1b273a" stroke="#344863"/><text x="43" y="124" fill="#a8bbd1" fontSize="17" fontWeight="700" textAnchor="start">FRONT</text><path d="M69 188 Q59 143 114 137 Q169 143 159 188 L147 246 Q114 276 81 246 Z" fill="#dbe7fb" stroke="#93aacf" strokeWidth="3"/><path d="M73 189 Q114 146 156 189" fill="none" stroke="#8c7ee9" strokeWidth="12"/><circle cx="95" cy="211" r="5" fill="#233a63"/><circle cx="133" cy="211" r="5" fill="#233a63"/><path d="M105 241 L123 241" stroke="#233a63" strokeWidth="3"/><rect x="214" y="95" width="172" height="205" rx="10" fill="#1b273a" stroke="#344863"/><text x="229" y="124" fill="#a8bbd1" fontSize="17" fontWeight="700" textAnchor="start">PROFILE</text><path d="M258 158 Q309 129 333 173 L332 203 L347 224 L331 229 L327 248 Q307 264 273 248 Q250 208 258 158 Z" fill="#dbe7fb" stroke="#93aacf" strokeWidth="3"/><path d="M260 167 Q296 136 327 173" fill="none" stroke="#8c7ee9" strokeWidth="12"/><circle cx="321" cy="207" r="5" fill="#233a63"/><rect x="400" y="95" width="172" height="205" rx="10" fill="#1b273a" stroke="#344863"/><text x="415" y="124" fill="#a8bbd1" fontSize="17" fontWeight="700" textAnchor="start">FIXED MESH</text><ellipse cx="486" cy="199" rx="45" ry="60" fill="#282a54" stroke="#b3a6ff" strokeWidth="2"/><ellipse cx="486" cy="199" rx="20" ry="60" fill="none" stroke="#a49aee"/><ellipse cx="486" cy="199" rx="45" ry="20" fill="none" stroke="#a49aee"/><path d="M451 163 L521 231 M521 163 L451 231" stroke="#a49aee" fill="none"/><rect x="28" y="316" width="544" height="84" rx="10" fill="#1c2540" stroke="#7565c8"/><text x="48" y="346" fill="#e9e5ff" fontSize="23" fontWeight="700" textAnchor="start">Match more than the hero angle.</text><text x="48" y="375" fill="#ccd5f6" fontSize="17" fontWeight="400" textAnchor="start">Check silhouette, surface and landmarks in held-out views.</text><text x="28" y="428" fill="#a8bbd1" fontSize="15" fontWeight="400" textAnchor="start">Schematic illustration · not a Lucy render or measured data</text></g></svg>
    <figcaption>One executable mesh should preserve identity across front, profile and unseen views. Schematic, not a Lucy render or measured result.</figcaption>
  </figure>);
}

function CodeLoopFigure() {
  return (<figure className="blog-post-figure" style={{ maxWidth: "560px", margin: "32px auto" }}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" role="img" aria-labelledby="loop-title loop-desc" style={{ width: "100%", height: "auto", display: "block" }}><title id="loop-title">Code first asset refinement loop</title><desc id="loop-desc">Reference input, code, inspection, and revision loop.</desc><rect width="600" height="450" rx="20" fill="#101725"/><g fontFamily="Arial,sans-serif"><text x="28" y="38" fill="#f5f7ff" fontSize="24" fontWeight="700" textAnchor="start">The editable feedback loop</text><text x="28" y="64" fill="#a8bbd1" fontSize="17" fontWeight="400" textAnchor="start">A script is a repeatable construction record.</text><rect x="28" y="91" width="544" height="63" rx="10" fill="#1b273a" stroke="#526583"/><text x="48" y="117" fill="#a49aee" fontSize="18" fontWeight="700" textAnchor="start">01</text><text x="105" y="116" fill="#f5f7ff" fontSize="22" fontWeight="700" textAnchor="start">Reference sheet</text><text x="105" y="138" fill="#b4c4dc" fontSize="17" fontWeight="400" textAnchor="start">Lock shape, pose, identity</text><line x1="300" y1="154" x2="300" y2="162" stroke="#9cc7f4" strokeWidth="2"/><path d="M293 157 L300 167 L307 157" fill="none" stroke="#9cc7f4" strokeWidth="2"/><rect x="28" y="168" width="544" height="63" rx="10" fill="#1b273a" stroke="#526583"/><text x="48" y="194" fill="#a49aee" fontSize="18" fontWeight="700" textAnchor="start">02</text><text x="105" y="193" fill="#f5f7ff" fontSize="22" fontWeight="700" textAnchor="start">Blender script</text><text x="105" y="215" fill="#b4c4dc" fontSize="17" fontWeight="400" textAnchor="start">Parameters, curves, mesh, material</text><line x1="300" y1="231" x2="300" y2="239" stroke="#9cc7f4" strokeWidth="2"/><path d="M293 234 L300 244 L307 234" fill="none" stroke="#9cc7f4" strokeWidth="2"/><rect x="28" y="245" width="544" height="63" rx="10" fill="#1b273a" stroke="#526583"/><text x="48" y="271" fill="#a49aee" fontSize="18" fontWeight="700" textAnchor="start">03</text><text x="105" y="270" fill="#f5f7ff" fontSize="22" fontWeight="700" textAnchor="start">Render and inspect</text><text x="105" y="292" fill="#b4c4dc" fontSize="17" fontWeight="400" textAnchor="start">Turntable, held-out camera, light</text><line x1="300" y1="308" x2="300" y2="316" stroke="#9cc7f4" strokeWidth="2"/><path d="M293 311 L300 321 L307 311" fill="none" stroke="#9cc7f4" strokeWidth="2"/><rect x="28" y="322" width="544" height="63" rx="10" fill="#1b273a" stroke="#526583"/><text x="48" y="348" fill="#a49aee" fontSize="18" fontWeight="700" textAnchor="start">04</text><text x="105" y="347" fill="#f5f7ff" fontSize="22" fontWeight="700" textAnchor="start">Revise the source</text><text x="105" y="369" fill="#b4c4dc" fontSize="17" fontWeight="400" textAnchor="start">Preserve approved invariants</text><text x="28" y="427" fill="#a8bbd1" fontSize="15" fontWeight="400" textAnchor="start">Architecture diagram · adapted conceptually from LL3M</text></g></svg>
    <figcaption>Lock references, construct, render held-out views, then revise without losing approved traits. A conceptual workflow informed by LL3M.</figcaption>
  </figure>);
}

function CharacterGatesFigure() {
  return (<figure className="blog-post-figure" style={{ maxWidth: "560px", margin: "32px auto" }}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" role="img" aria-labelledby="gates-title gates-desc" style={{ width: "100%", height: "auto", display: "block" }}><title id="gates-title">Four acceptance gates</title><desc id="gates-desc">Engineering construction, visual identity, performance, and delivery are separate gates.</desc><rect width="600" height="450" rx="20" fill="#101725"/><g fontFamily="Arial,sans-serif"><text x="28" y="38" fill="#f5f7ff" fontSize="24" fontWeight="700" textAnchor="start">Four different acceptance gates</text><text x="28" y="64" fill="#a8bbd1" fontSize="17" fontWeight="400" textAnchor="start">A pass at one layer does not pass the next.</text><rect x="28" y="92" width="266" height="132" rx="10" fill="#1a2638" stroke="#51627b"/><rect x="28" y="92" width="5" height="132" rx="2" fill="#5dd9c1"/><text x="44" y="123" fill="#5dd9c1" fontSize="20" fontWeight="700" textAnchor="start">01  Construction</text><text x="44" y="154" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Clean rebuild</text><text x="44" y="182" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Editable scene</text><rect x="306" y="92" width="266" height="132" rx="10" fill="#1a2638" stroke="#51627b"/><rect x="306" y="92" width="5" height="132" rx="2" fill="#b4a6ff"/><text x="322" y="123" fill="#b4a6ff" fontSize="20" fontWeight="700" textAnchor="start">02  Identity</text><text x="322" y="154" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Held-out angles</text><text x="322" y="182" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Human likeness review</text><rect x="28" y="240" width="266" height="132" rx="10" fill="#1a2638" stroke="#51627b"/><rect x="28" y="240" width="5" height="132" rx="2" fill="#75c6fe"/><text x="44" y="271" fill="#75c6fe" fontSize="20" fontWeight="700" textAnchor="start">03  Performance</text><text x="44" y="302" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Pose, expression</text><text x="44" y="330" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Hair and cloth motion</text><rect x="306" y="240" width="266" height="132" rx="10" fill="#1a2638" stroke="#51627b"/><rect x="306" y="240" width="5" height="132" rx="2" fill="#f8b08c"/><text x="322" y="271" fill="#f8b08c" fontSize="20" fontWeight="700" textAnchor="start">04  Delivery</text><text x="322" y="302" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Export and runtime</text><text x="322" y="330" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Owner stamp</text><text x="28" y="419" fill="#a8bbd1" fontSize="15" fontWeight="400" textAnchor="start">Proposed workflow · no validation score or benchmark claim</text></g></svg>
    <figcaption>Construction, identity, animation and delivery are separate gates; a rebuild does not establish likeness or runtime readiness. Proposed workflow, not a benchmark.</figcaption>
  </figure>);
}

export default function CodeFirst3DPage() {
  const body = postMd.split("\n").slice(4).join("\n").trim();
  return (
    <ArticleFrame
      slug="code-first-3d-character-consistency"
      title={post.title}
      summary={post.description}
      published={{ date: "2026-12-26", label: post.date }}
      credits={{ authors: ["nova"] }}
      plate={thumbnail}
      structuredData={structuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({ FIG_VIEWPOINT: <ViewpointFigure />, FIG_CODE_LOOP: <CodeLoopFigure />, FIG_CHARACTER_GATES: <CharacterGatesFigure /> })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
