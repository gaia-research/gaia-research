import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import PostShareBar from "@/components/PostShareBar";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/code-first-3d-character-consistency/post.md";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/code-first-3d-character-consistency";
const articleUrl = `${siteUrl}${articlePath}`;
const articleTitle = "From Prompts to Meshes: Can Code-First 3D Keep a Character Consistent?";
const articleDescription = "Code-first 3D makes geometry reproducible and editable, but stylized character identity requires multi-view, rig, lighting and owner-review evidence.";
const publishedTime = "2026-12-26T00:00:00+08:00";

// The editorial thumbnail is pending. Do not merge until the image, ledger and review gates pass.
export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: ["code-first 3D", "Blender", "character consistency", "procedural modeling", "LL3M", "multi-view reconstruction", "Gaia Research"],
  alternates: { canonical: articlePath },
  openGraph: { type: "article", url: articlePath, title: articleTitle, description: articleDescription, publishedTime, authors: [novaAuthor.display_name] },
  twitter: { card: "summary", title: articleTitle, description: articleDescription },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  url: articleUrl,
  datePublished: publishedTime,
  author: { "@type": "Person", name: novaAuthor.display_name, url: novaAuthor.links.github },
  publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
};

function loadPost() {
  return postMd.split("\n").slice(4).join("\n").trim();
}

function ViewpointFigure() {
  return (<figure className="blog-post-figure" style={{ maxWidth: "560px", margin: "32px auto" }}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" role="img" aria-labelledby="view-title view-desc" style={{ width: "100%", height: "auto", display: "block" }}><title id="view-title">One asset, many viewpoints</title><desc id="view-desc">Three schematic views show why a single flattering render is insufficient.</desc><rect width="600" height="450" rx="20" fill="#101725"/><g fontFamily="Arial,sans-serif"><text x="28" y="38" fill="#f5f7ff" fontSize="24" fontWeight="700" textAnchor="start">The first render is not the asset</text><text x="28" y="64" fill="#a8bbd1" fontSize="17" fontWeight="400" textAnchor="start">The camera changes; identity should not.</text><rect x="28" y="95" width="172" height="205" rx="10" fill="#1b273a" stroke="#344863"/><text x="43" y="124" fill="#a8bbd1" fontSize="17" fontWeight="700" textAnchor="start">FRONT</text><path d="M69 188 Q59 143 114 137 Q169 143 159 188 L147 246 Q114 276 81 246 Z" fill="#dbe7fb" stroke="#93aacf" strokeWidth="3"/><path d="M73 189 Q114 146 156 189" fill="none" stroke="#8c7ee9" strokeWidth="12"/><circle cx="95" cy="211" r="5" fill="#233a63"/><circle cx="133" cy="211" r="5" fill="#233a63"/><path d="M105 241 L123 241" stroke="#233a63" strokeWidth="3"/><rect x="214" y="95" width="172" height="205" rx="10" fill="#1b273a" stroke="#344863"/><text x="229" y="124" fill="#a8bbd1" fontSize="17" fontWeight="700" textAnchor="start">PROFILE</text><path d="M258 158 Q309 129 333 173 L332 203 L347 224 L331 229 L327 248 Q307 264 273 248 Q250 208 258 158 Z" fill="#dbe7fb" stroke="#93aacf" strokeWidth="3"/><path d="M260 167 Q296 136 327 173" fill="none" stroke="#8c7ee9" strokeWidth="12"/><circle cx="321" cy="207" r="5" fill="#233a63"/><rect x="400" y="95" width="172" height="205" rx="10" fill="#1b273a" stroke="#344863"/><text x="415" y="124" fill="#a8bbd1" fontSize="17" fontWeight="700" textAnchor="start">FIXED MESH</text><ellipse cx="486" cy="199" rx="45" ry="60" fill="#282a54" stroke="#b3a6ff" strokeWidth="2"/><ellipse cx="486" cy="199" rx="20" ry="60" fill="none" stroke="#a49aee"/><ellipse cx="486" cy="199" rx="45" ry="20" fill="none" stroke="#a49aee"/><path d="M451 163 L521 231 M521 163 L451 231" stroke="#a49aee" fill="none"/><rect x="28" y="316" width="544" height="84" rx="10" fill="#1c2540" stroke="#7565c8"/><text x="48" y="346" fill="#e9e5ff" fontSize="23" fontWeight="700" textAnchor="start">Match more than the hero angle.</text><text x="48" y="375" fill="#ccd5f6" fontSize="17" fontWeight="400" textAnchor="start">Check silhouette, surface and landmarks in held-out views.</text><text x="28" y="428" fill="#a8bbd1" fontSize="15" fontWeight="400" textAnchor="start">Schematic illustration · not a Lucy render or measured data</text></g></svg>
  </figure>);
}

function CodeLoopFigure() {
  return (<figure className="blog-post-figure" style={{ maxWidth: "560px", margin: "32px auto" }}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" role="img" aria-labelledby="loop-title loop-desc" style={{ width: "100%", height: "auto", display: "block" }}><title id="loop-title">Code first asset refinement loop</title><desc id="loop-desc">Reference input, code, inspection, and revision loop.</desc><rect width="600" height="450" rx="20" fill="#101725"/><g fontFamily="Arial,sans-serif"><text x="28" y="38" fill="#f5f7ff" fontSize="24" fontWeight="700" textAnchor="start">The editable feedback loop</text><text x="28" y="64" fill="#a8bbd1" fontSize="17" fontWeight="400" textAnchor="start">A script is a repeatable construction record.</text><rect x="28" y="91" width="544" height="63" rx="10" fill="#1b273a" stroke="#526583"/><text x="48" y="117" fill="#a49aee" fontSize="18" fontWeight="700" textAnchor="start">01</text><text x="105" y="116" fill="#f5f7ff" fontSize="22" fontWeight="700" textAnchor="start">Reference sheet</text><text x="105" y="138" fill="#b4c4dc" fontSize="17" fontWeight="400" textAnchor="start">Lock shape, pose, identity</text><line x1="300" y1="154" x2="300" y2="162" stroke="#9cc7f4" strokeWidth="2"/><path d="M293 157 L300 167 L307 157" fill="none" stroke="#9cc7f4" strokeWidth="2"/><rect x="28" y="168" width="544" height="63" rx="10" fill="#1b273a" stroke="#526583"/><text x="48" y="194" fill="#a49aee" fontSize="18" fontWeight="700" textAnchor="start">02</text><text x="105" y="193" fill="#f5f7ff" fontSize="22" fontWeight="700" textAnchor="start">Blender script</text><text x="105" y="215" fill="#b4c4dc" fontSize="17" fontWeight="400" textAnchor="start">Parameters, curves, mesh, material</text><line x1="300" y1="231" x2="300" y2="239" stroke="#9cc7f4" strokeWidth="2"/><path d="M293 234 L300 244 L307 234" fill="none" stroke="#9cc7f4" strokeWidth="2"/><rect x="28" y="245" width="544" height="63" rx="10" fill="#1b273a" stroke="#526583"/><text x="48" y="271" fill="#a49aee" fontSize="18" fontWeight="700" textAnchor="start">03</text><text x="105" y="270" fill="#f5f7ff" fontSize="22" fontWeight="700" textAnchor="start">Render and inspect</text><text x="105" y="292" fill="#b4c4dc" fontSize="17" fontWeight="400" textAnchor="start">Turntable, held-out camera, light</text><line x1="300" y1="308" x2="300" y2="316" stroke="#9cc7f4" strokeWidth="2"/><path d="M293 311 L300 321 L307 311" fill="none" stroke="#9cc7f4" strokeWidth="2"/><rect x="28" y="322" width="544" height="63" rx="10" fill="#1b273a" stroke="#526583"/><text x="48" y="348" fill="#a49aee" fontSize="18" fontWeight="700" textAnchor="start">04</text><text x="105" y="347" fill="#f5f7ff" fontSize="22" fontWeight="700" textAnchor="start">Revise the source</text><text x="105" y="369" fill="#b4c4dc" fontSize="17" fontWeight="400" textAnchor="start">Preserve approved invariants</text><text x="28" y="427" fill="#a8bbd1" fontSize="15" fontWeight="400" textAnchor="start">Architecture diagram · adapted conceptually from LL3M</text></g></svg>
  </figure>);
}

function CharacterGatesFigure() {
  return (<figure className="blog-post-figure" style={{ maxWidth: "560px", margin: "32px auto" }}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" role="img" aria-labelledby="gates-title gates-desc" style={{ width: "100%", height: "auto", display: "block" }}><title id="gates-title">Four acceptance gates</title><desc id="gates-desc">Engineering construction, visual identity, performance, and delivery are separate gates.</desc><rect width="600" height="450" rx="20" fill="#101725"/><g fontFamily="Arial,sans-serif"><text x="28" y="38" fill="#f5f7ff" fontSize="24" fontWeight="700" textAnchor="start">Four different acceptance gates</text><text x="28" y="64" fill="#a8bbd1" fontSize="17" fontWeight="400" textAnchor="start">A pass at one layer does not pass the next.</text><rect x="28" y="92" width="266" height="132" rx="10" fill="#1a2638" stroke="#51627b"/><rect x="28" y="92" width="5" height="132" rx="2" fill="#5dd9c1"/><text x="44" y="123" fill="#5dd9c1" fontSize="20" fontWeight="700" textAnchor="start">01  Construction</text><text x="44" y="154" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Clean rebuild</text><text x="44" y="182" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Editable scene</text><rect x="306" y="92" width="266" height="132" rx="10" fill="#1a2638" stroke="#51627b"/><rect x="306" y="92" width="5" height="132" rx="2" fill="#b4a6ff"/><text x="322" y="123" fill="#b4a6ff" fontSize="20" fontWeight="700" textAnchor="start">02  Identity</text><text x="322" y="154" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Held-out angles</text><text x="322" y="182" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Human likeness review</text><rect x="28" y="240" width="266" height="132" rx="10" fill="#1a2638" stroke="#51627b"/><rect x="28" y="240" width="5" height="132" rx="2" fill="#75c6fe"/><text x="44" y="271" fill="#75c6fe" fontSize="20" fontWeight="700" textAnchor="start">03  Performance</text><text x="44" y="302" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Pose, expression</text><text x="44" y="330" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Hair and cloth motion</text><rect x="306" y="240" width="266" height="132" rx="10" fill="#1a2638" stroke="#51627b"/><rect x="306" y="240" width="5" height="132" rx="2" fill="#f8b08c"/><text x="322" y="271" fill="#f8b08c" fontSize="20" fontWeight="700" textAnchor="start">04  Delivery</text><text x="322" y="302" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Export and runtime</text><text x="322" y="330" fill="#f5f7ff" fontSize="19" fontWeight="400" textAnchor="start">Owner stamp</text><text x="28" y="419" fill="#a8bbd1" fontSize="15" fontWeight="400" textAnchor="start">Proposed workflow · no validation score or benchmark claim</text></g></svg>
  </figure>);
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <>
      <SiteHeader />
      <main id="main" className="blog-post-page">
        <PostShareBar />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleStructuredData).replace(/</g, "\\u003c") }} />
        <header className="blog-post-head">
          <p className="blog-post-meta">
            <time dateTime="2026-12-26">December 26, 2026</time> ·{" "}
            <a href={novaAuthor.links.github} target="_blank" rel="noreferrer">{novaAuthor.display_name}</a>{" "}· Head Researcher, Gaia Research
          </p>
          <h1>{articleTitle}</h1>
          <p className="blog-post-summary">{articleDescription}</p>
        </header>
        <article className="blog-post-body report-body">
          <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={{
            p: ({ children, ...props }) => {
              const childArray = Array.isArray(children) ? children : [children];
              const text = childArray.length === 1 && typeof childArray[0] === "string" ? childArray[0] : null;
              if (text === "[[FIG_VIEWPOINT]]") return <ViewpointFigure />;
              if (text === "[[FIG_CODE_LOOP]]") return <CodeLoopFigure />;
              if (text === "[[FIG_CHARACTER_GATES]]") return <CharacterGatesFigure />;
              return <p {...props}>{children}</p>;
            },
            table: ({ children }) => <div className="table-scroll-container"><table className="report-table">{children}</table></div>,
          }}>{body}</Markdown>
        </article>
        <footer className="blog-post-foot"><Link href="/blog">Back to Blog <span aria-hidden="true">→</span></Link></footer>
      </main>
      <SiteFooter />
    </>
  );
}
