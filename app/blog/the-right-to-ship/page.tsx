import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import PostShareBar from "@/components/PostShareBar";
import ReviewLoopHook from "@/components/ReviewLoopHook";
import TiredBossMeme from "@/components/TiredBossMeme";
import novaAuthor from "@/content/authors/nova.json";
import { theRightToShipThumbnail } from "@/data/blog";
import postMd from "@/content/blog/the-right-to-ship/post.md";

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
    <figure className="blog-post-figure" style={{ maxWidth: "560px", margin: "32px auto" }}>
      <svg
        viewBox="0 0 600 450"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-labelledby="rlp-title rlp-desc"
        style={{ width: "100%", height: "auto", display: "block" }}
      >
        <title id="rlp-title">Bounded Review Loops vs. Noncritical Waivers</title>
        <desc id="rlp-desc">
          Comparison of three AI review-loop controls: Obra Superpowers caps fix loops at 5 rounds
          and defers minors; Theo sol-loop defaults to 3 rounds and escalates unresolved items at
          cap; Gaia Agent Playbook pairs bounded rounds with documented noncritical waivers.
        </desc>

        <rect width="600" height="450" rx="16" fill="#05060a" stroke="#1e293b" strokeWidth="1.5" />

        <text x="24" y="38" fill="#f8fafc" fontSize="21" fontWeight="700" fontFamily="var(--font-mono)">
          Bounded Review Loops vs. Waivers
        </text>
        <text x="24" y="60" fill="#94a3b8" fontSize="13" fontFamily="var(--font-mono)">
          How three agent workflows stop endless critique
        </text>

        <g transform="translate(24, 80)">
          <rect width="552" height="96" rx="10" fill="#0b1220" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="16" y="26" fill="#38bdf8" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
            Obra Superpowers · 5 rounds per task
          </text>
          <text x="16" y="52" fill="#e2e8f0" fontSize="14" fontFamily="var(--font-mono)">
            Rounds 1-3: resume worker · 4-5: fresh stronger model
          </text>
          <text x="16" y="76" fill="#94a3b8" fontSize="13" fontFamily="var(--font-mono)">
            Minors deferred · Round 5 cap forces ledger Ruling
          </text>
        </g>

        <g transform="translate(24, 190)">
          <rect width="552" height="96" rx="10" fill="#0b1220" stroke="#a78bfa" strokeWidth="1.5" />
          <text x="16" y="26" fill="#c4b5fd" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
            Theo sol-loop · 3 rounds default
          </text>
          <text x="16" y="52" fill="#e2e8f0" fontSize="14" fontFamily="var(--font-mono)">
            Extends to 5 for security, auth, data loss, or state
          </text>
          <text x="16" y="76" fill="#94a3b8" fontSize="13" fontFamily="var(--font-mono)">
            Exits on nits · Cap escalates to human (no auto-approve)
          </text>
        </g>

        <g transform="translate(24, 300)">
          <rect width="552" height="96" rx="10" fill="#0b1220" stroke="#ec4899" strokeWidth="1.5" />
          <text x="16" y="26" fill="#f472b6" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
            Gaia Agent Playbook · Waive noncritical
          </text>
          <text x="16" y="52" fill="#e2e8f0" fontSize="14" fontFamily="var(--font-mono)">
            Terra (pi-reviewer) inspects; lead owns ship/waive
          </text>
          <text x="16" y="76" fill="#94a3b8" fontSize="13" fontFamily="var(--font-mono)">
            Written waiver: ID, rationale, risk, owner · Never critical
          </text>
        </g>

        <text x="300" y="428" textAnchor="middle" fill="#64748b" fontSize="13" fontFamily="var(--font-mono)">
          Verified from primary skill sources · Nov 2026
        </text>
      </svg>
    </figure>
  );
}

function WaiverDecisionGateFigure() {
  return (
    <figure className="blog-post-figure" style={{ maxWidth: "560px", margin: "32px auto" }}>
      <svg
        viewBox="0 0 600 450"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-labelledby="wdg-title wdg-desc"
        style={{ width: "100%", height: "auto", display: "block" }}
      >
        <title id="wdg-title">Fix, Waive, or Escalate: Stopping Rule</title>
        <desc id="wdg-desc">
          Decision tree for review findings. Critical security, safety, correctness, data-integrity,
          and release-gate findings are never waived and must be fixed and tested or escalated at
          the round cap. Noncritical findings may be waived with a written ledger entry.
        </desc>

        <rect width="600" height="450" rx="16" fill="#05060a" stroke="#1e293b" strokeWidth="1.5" />

        <text x="24" y="38" fill="#f8fafc" fontSize="21" fontWeight="700" fontFamily="var(--font-mono)">
          Fix, Waive, or Escalate
        </text>
        <text x="24" y="60" fill="#94a3b8" fontSize="13" fontFamily="var(--font-mono)">
          Every finding routes by severity and remaining budget
        </text>

        <rect x="24" y="80" width="552" height="54" rx="8" fill="#0b1220" stroke="#334155" strokeWidth="1.5" />
        <text x="300" y="104" textAnchor="middle" fill="#f1f5f9" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
          Reviewer Finding
        </text>
        <text x="300" y="124" textAnchor="middle" fill="#94a3b8" fontSize="13" fontFamily="var(--font-mono)">
          Requires severity + file:line + concrete evidence
        </text>

        <path d="M160 134 L160 170" stroke="#ef4444" strokeWidth="2" />
        <path d="M152 162 L160 172 L168 162" fill="none" stroke="#ef4444" strokeWidth="2" />

        <path d="M440 134 L440 170" stroke="#34d399" strokeWidth="2" />
        <path d="M432 162 L440 172 L448 162" fill="none" stroke="#34d399" strokeWidth="2" />

        {/* Left: Non-waivable */}
        <rect x="24" y="176" width="264" height="122" rx="10" fill="#140b0b" stroke="#ef4444" strokeWidth="1.5" />
        <text x="40" y="204" fill="#fca5a5" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
          Critical / Blocker
        </text>
        <text x="40" y="230" fill="#e2e8f0" fontSize="13" fontFamily="var(--font-mono)">
          Security, safety, correctness,
        </text>
        <text x="40" y="250" fill="#e2e8f0" fontSize="13" fontFamily="var(--font-mono)">
          data integrity, release gates
        </text>
        <text x="40" y="280" fill="#f87171" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)">
          NEVER WAIVED
        </text>

        <path d="M160 298 L160 326" stroke="#ef4444" strokeWidth="2" />
        <path d="M152 318 L160 328 L168 318" fill="none" stroke="#ef4444" strokeWidth="2" />

        <rect x="24" y="332" width="264" height="68" rx="8" fill="#0b1220" stroke="#ef4444" strokeWidth="1.5" />
        <text x="40" y="358" fill="#f8fafc" fontSize="15" fontWeight="700" fontFamily="var(--font-mono)">
          Fix + Verify Test
        </text>
        <text x="40" y="382" fill="#94a3b8" fontSize="13" fontFamily="var(--font-mono)">
          Or escalate to human at cap
        </text>

        {/* Right: Noncritical */}
        <rect x="312" y="176" width="264" height="122" rx="10" fill="#081410" stroke="#34d399" strokeWidth="1.5" />
        <text x="328" y="204" fill="#6ee7b7" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
          Noncritical / Nit
        </text>
        <text x="328" y="230" fill="#e2e8f0" fontSize="13" fontFamily="var(--font-mono)">
          Naming, local duplication,
        </text>
        <text x="328" y="250" fill="#e2e8f0" fontSize="13" fontFamily="var(--font-mono)">
          optional refactor, out-of-scope
        </text>
        <text x="328" y="280" fill="#34d399" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)">
          LEAD JUDGMENT
        </text>

        <path d="M440 298 L440 326" stroke="#34d399" strokeWidth="2" />
        <path d="M432 318 L440 328 L448 318" fill="none" stroke="#34d399" strokeWidth="2" />

        <rect x="312" y="332" width="264" height="68" rx="8" fill="#0b1220" stroke="#34d399" strokeWidth="1.5" />
        <text x="328" y="358" fill="#f8fafc" fontSize="15" fontWeight="700" fontFamily="var(--font-mono)">
          Waive in Ledger
        </text>
        <text x="328" y="382" fill="#94a3b8" fontSize="13" fontFamily="var(--font-mono)">
          ID, rationale, risk, owner
        </text>

        <text x="300" y="428" textAnchor="middle" fill="#64748b" fontSize="13" fontFamily="var(--font-mono)">
          Policy diagram · Gaia Agent Playbook (illustrative)
        </text>
      </svg>
    </figure>
  );
}

function YoutubeEmbed() {
  return (
    <figure className="blog-video" style={{ margin: "20px 0" }}>
      <iframe
        src="https://www.youtube-nocookie.com/embed/5Bmp9cz1JN8"
        title="These 3 skills changed my life"
        width="960"
        height="540"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{ width: "100%", aspectRatio: "16 / 9", height: "auto", border: "0", borderRadius: "8px" }}
      />
      <figcaption>
        Theo Browne walks through the tstack skills including sol-loop (starting around 03:48).
      </figcaption>
    </figure>
  );
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <>
      <SiteHeader />
      <main id="main" className="blog-post-page">
        <PostShareBar />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(articleStructuredData).replace(/</g, "\\u003c"),
          }}
        />
        <header className="blog-post-head">
          <p className="blog-post-meta">
            <time dateTime="2026-11-28">November 28, 2026</time> ·{" "}
            <a href={novaAuthor.links.github} target="_blank" rel="noreferrer">
              {novaAuthor.display_name}
            </a>{" "}
            · Head Researcher, Gaia Research
          </p>
          <h1>{articleTitle}</h1>
          <p className="blog-post-summary">
            Bounded review budgets limit the cost of iteration; documented noncritical waivers
            protect your right to ship without waiving critical safeguards.
          </p>
        </header>

        <figure className="blog-post-illustration">
          <img
            src={theRightToShipThumbnail.src.src}
            width={theRightToShipThumbnail.src.width}
            height={theRightToShipThumbnail.src.height}
            alt={theRightToShipThumbnail.alt}
          />
        </figure>

        <article className="blog-post-body report-body">
          <Markdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              p: ({ children, ...props }) => {
                const childArray = Array.isArray(children) ? children : [children];
                const text =
                  childArray.length === 1 && typeof childArray[0] === "string" ? childArray[0] : null;

                if (text === "[[ANIMATED_REVIEW_LOOP]]") {
                  return <ReviewLoopHook />;
                }
                if (text === "[[TIRED_BOSS_MEME]]") {
                  return <TiredBossMeme />;
                }
                if (text === "[[FIG_REVIEW_LOOP_PATTERNS]]") {
                  return <ReviewLoopPatternsFigure />;
                }
                if (text === "[[FIG_WAIVER_DECISION_GATE]]") {
                  return <WaiverDecisionGateFigure />;
                }
                if (text === "[[YOUTUBE_EMBED]]") {
                  return <YoutubeEmbed />;
                }

                return <p {...props}>{children}</p>;
              },
              table: ({ children }) => (
                <div className="table-scroll-container">
                  <table className="report-table">{children}</table>
                </div>
              ),
            }}
          >
            {body}
          </Markdown>
        </article>

        <footer className="blog-post-foot">
          <Link href="/blog">
            Back to Blog <span aria-hidden="true">→</span>
          </Link>
        </footer>
      </main>
      <SiteFooter />
    </>
  );
}
