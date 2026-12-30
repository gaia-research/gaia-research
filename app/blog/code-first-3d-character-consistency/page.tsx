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
const publishedTime = "2026-12-30T00:00:00+08:00";
const modifiedTime = "2026-12-30T00:00:00+08:00";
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
    modifiedTime,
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
  dateModified: modifiedTime,
  author: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
  publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
};

const caseAsset = "/assets/lucy-3d-field-note/";
function LucyPlate({ name, width, height, alt, caption, narrow = false }: {
  name: string; width: number; height: number; alt: string; caption: string; narrow?: boolean;
}) {
  const src = caseAsset + name + ".webp";
  return (
    <figure className="blog-post-illustration" style={narrow ? { maxWidth: "28rem", marginInline: "auto" } : undefined}>
      <a href={src} aria-label={"Open full-size plate: " + alt}>
        <img src={src} width={width} height={height} loading="lazy" decoding="async" alt={alt} style={{ width: "100%", height: "auto" }} />
      </a>
      <figcaption>{caption} <a href={src}>View full size.</a></figcaption>
    </figure>
  );
}

function LucyTurntable() {
  return (
    <figure className="blog-post-illustration">
      <video controls playsInline preload="none" poster={caseAsset + "c19-poster.webp"}
        width={540} height={662}
        aria-label="Silent six-second turntable of the experimental C19 Lucy head"
        style={{ display: "block", maxWidth: "100%", height: "auto", marginInline: "auto", borderRadius: "var(--r-sheet)" }}>
        <source src={caseAsset + "c19-turntable.mp4"} type="video/mp4" />
        <a href={caseAsset + "c19-turntable.mp4"}>Download the silent turntable.</a>
      </video>
      <figcaption>
        <strong>Experimental C19, 6 seconds, silent.</strong> Painted features change with the camera; this is not a likeness stamp or a fixed-material test.
        {" "}<a href={caseAsset + "c19-angles.webp"}>Inspect the 15-angle contact sheet.</a>
        {" "}<a href={caseAsset + "c19-turntable.mp4"}>Open the video.</a>
      </figcaption>
    </figure>
  );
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
      published={{ date: "2026-12-30", label: post.date }}
      credits={{ authors: ["nova"] }}
      plate={thumbnail}
      structuredData={structuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          FIG_LUCY_REFERENCE: <LucyPlate name="approved-reference" width={1500} height={721}
            alt="Approved R02 illustrations of Lucy from the front, three-quarter view and profile, with pale prismatic hair, blue eyes and a navy collar."
            caption="The target: approved R02 artwork, not a 3D render. The face, fringe and silhouette are the identity we are trying to preserve." />,
          FIG_CODE_LOOP: <CodeLoopFigure />,
          FIG_EARLY_ITERATIONS: <LucyPlate name="early-iterations" width={1376} height={2200}
            alt="Four rows show the approved R02 illustrations, then actual C14, C16 and C17 prototype heads, each from three angles."
            caption="Development archive: approved R02 (top), followed by C14, C16 and C17. Look at the silhouette and the face, not just the material. None of the three models received final likeness approval." />,
          FIG_C19_COMPARISON: <LucyPlate name="c19-comparison" width={1440} height={1042}
            alt="Approved A01 face on the left and experimental C19 rendering on the right; the hair highlights and eye shape are much closer."
            caption="Left: approved A01 painting. Right: experimental C19. A stronger single-view resemblance is not the same as a character who holds up when rotated." />,
          FIG_C19_TURNTABLE: <LucyTurntable />,
          FIG_C20_BODY: <LucyPlate name="c20-body" width={1600} height={1600}
            alt="Eight full-body renders of C20 from successive camera angles, with the same navy uniform, body and prismatic hair."
            caption="C20 fixed full-body study, eight angles. An actual prototype render sheet, not an approved finished figure." />,
          FIG_HEAVEN_TARGET: <LucyPlate name="approved-heaven" width={880} height={1175} narrow
            alt="Approved Heaven B painting of Lucy in an expressive airborne pose, with flowing pale hair, light effects and blue uniform."
            caption="Owner-selected Heaven B painting (v7). It illustrates the expressive target for motion and lighting; it is a painting, not evidence of the quality of C22." />,
          FIG_CHARACTER_GATES: <CharacterGatesFigure />,
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
