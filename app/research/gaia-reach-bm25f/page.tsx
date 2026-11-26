import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import ledger from "@/content/reports/gaia-reach-bm25f/ledger.json";
import PaperViewer from "@/components/PaperViewer";
import "./reach.css";

export const metadata = {
  title: "When Does a GPU Help BM25F Skill Retrieval? | Gaia Research",
  description:
    "A tuned CPU against one, two and three GPUs for the Reach ranker under concurrent AI agents: pre-registered comparisons, a verified claim ledger, and the full manuscript.",
  alternates: { canonical: "/research/gaia-reach-bm25f" },
};

export const dynamic = "force-static";
export const revalidate = false;

const PDF = "/reports/gaia-reach-bm25f/gaia-reach-bm25f-manuscript.pdf";
const HTML = "/reports/gaia-reach-bm25f/gaia-reach-bm25f-manuscript.html";
const REPO = "https://github.com/gaia-research/gaia-reach-bm25f-public";
const LEDGER = "/research/gaia-reach-bm25f/ledger";

const claims = ledger.claims;
const verified = claims.filter((c) => c.status === "VERIFIED").length;
const commit = ledger.pin.commit;

export default function GaiaReachBm25fPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="report-page">
        <header className="report-head">
          <p className="signal"><span /> RESEARCH · PAPER · PARALLEL COMPUTING</p>
          <h1>When does a GPU help<br />BM25F skill retrieval?</h1>
          <p className="report-sub">
            A tuned CPU against one, two and three GPUs for the Reach ranker under concurrent AI
            agents. Hypotheses and verdict rules were registered before the jobs ran, and unresolved
            and negative results are reported as such.
          </p>
          <dl className="report-meta">
            <div><dt>Author</dt><dd>Marcus Rafael B. Tiongson</dd></div>
            <div><dt>Manuscript</dt><dd>Revision 6 · 26 November 2026</dd></div>
            <div><dt>Pinned source</dt><dd><code>{commit.slice(0, 7)}</code> · <code>{ledger.pin.branch}</code></dd></div>
            <div><dt>Hardware</dt><dd>One RTX A6000 node of a shared university cluster</dd></div>
            <div><dt>Ledger</dt><dd><span className="chip vrf">{verified} OF {claims.length} CLAIMS VERIFIED</span></dd></div>
          </dl>
          <div className="report-links">
            <Link href={LEDGER}>Verified claim ledger →</Link>
            <Link href="/blog/gaia-reach-bm25f">Read the blog post →</Link>
            <a href={PDF} target="_blank" rel="noreferrer">Manuscript PDF ↓</a>
            <a href={HTML} target="_blank" rel="noreferrer">Manuscript HTML ↗</a>
            <a href={REPO} target="_blank" rel="noreferrer">Code and data ↗</a>
            <Link href="/research">← Research index</Link>
          </div>
        </header>

        <article className="report-body reach-paper">
          <PaperViewer
            src={PDF}
            htmlHref={HTML}
            title="Manuscript, revision 6, 26 November 2026"
            downloadName="Tiongson-2026-GPU-BM25F-skill-retrieval-rev6.pdf"
          />
        </article>

        <footer className="report-foot">
          <p>A declared gap is first-class evidence. A silent one is a defect.</p>
          <Link className="button secondary" href={LEDGER}>Open the claim ledger <span>→</span></Link>
        </footer>
      </main>
      <SiteFooter />
    </>
  );
}
