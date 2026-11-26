import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import ledger from "@/content/reports/gaia-reach-bm25f/ledger.json";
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
const REPO = "https://github.com/gaia-research/gaia-reach-bm25f";
const LEDGER = "/research/gaia-reach-bm25f/ledger";

const claims = ledger.claims;
const verified = claims.filter((c) => c.status === "VERIFIED").length;
const commit = ledger.pin.commit;

function Claim({ id }: { id: string }) {
  const c = claims.find((x) => x.id === id);
  if (!c || c.status !== "VERIFIED") throw new Error(`Ledger claim ${id} is not verified`);
  return (
    <li>
      <p>{c.wording}</p>
      <p className="reach-ref">
        <a href={`${LEDGER}#${c.id}`}>{c.id}</a> · {c.location}
      </p>
    </li>
  );
}

function Claims({ ids }: { ids: string[] }) {
  return (
    <ul className="reach-claims">
      {ids.map((id) => (
        <Claim key={id} id={id} />
      ))}
    </ul>
  );
}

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
            <div><dt>Pinned source</dt><dd><code>{commit.slice(0, 7)}</code> · <code>m6/final-report</code></dd></div>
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

        <article className="report-body reach-body">
          <h2 id="question">The question</h2>
          <p>
            Reach is the retrieval layer of Gaia Skill Heaven: it ranks skill records with
            field-weighted BM25F and then applies a decision layer that admits every record within a
            relevance band of the best one. The study asks when moving that computation to one or
            more GPUs pays, when it does not, and why, across registry size, batch size, host
            threads, query class, GPU count and the number of concurrent clients.
          </p>
          <p>
            The study did not assume the GPU would win. The decision record of the project fixes
            outcome neutrality as a rule: evidence that the CPU is better at small sizes counts as a
            result, not as a failure.
          </p>

          <h2 id="design">How the comparisons are built</h2>
          <p>
            A comparison of a CPU with a GPU is easy to bias, usually in favour of the GPU. Most of
            the design is a guard against that.
          </p>
          <ul>
            <li><strong>A tuned, multithreaded CPU baseline.</strong> An inverted index that scores only the postings a query touches, one query per OpenMP thread, with the loop schedule tuned. It is not a transcription of the GPU algorithm.</li>
            <li><strong>The same number of host threads on both sides.</strong> The GPU pipeline also runs on host threads: it packs the queries, waits for the device and takes the final decision on the CPU.</li>
            <li><strong>Exact agreement with the reference before any timing.</strong> Every binary must reproduce the decisions of the unmodified Reach reference exactly, with 64-bit scores inside a fixed tolerance, before a timing from it counts.</li>
            <li><strong>Three nested registries</strong> of 300, 1,000 and 10,000 records, so that a change in speed between sizes comes from size and not from different records.</li>
            <li><strong>A tie band and rules written before the jobs.</strong> A win needs an advantage of at least 10% in every round, and a result inside the band is a tie.</li>
            <li><strong>Ratios formed inside one allocation.</strong> The cluster node is shared and its speed varies between sessions, so numbers from different stages are never pooled.</li>
          </ul>
          <p>
            The implementations are a sequential C++ port, an OpenMP port, two CUDA kernel designs
            and a query-sharded multi-GPU launcher. The GPU pipeline is a hybrid: the device scores
            and reduces, the host decides. A separate extension puts the same kernels behind one
            persistent shared service driven by 1 to 128 simulated closed-loop clients, so that
            batch size becomes an outcome of load and batching policy.
          </p>

          <h2 id="process">What was run</h2>
          <Claims ids={["GR-001", "GR-002", "GR-003"]} />

          <h2 id="winners">Who wins on pre-assembled batches</h2>
          <p>
            Stage M6 compared the CPU and one, two and three GPUs side by side within the same
            allocations, with six host threads per contender. The findings below are scoped to the
            mixed query stream unless a query class is named.
          </p>
          <Claims ids={["GR-010", "GR-014", "GR-011", "GR-013", "GR-015", "GR-017", "GR-016"]} />

          <h2 id="one-gpu">When one GPU overtakes the CPU</h2>
          <Claims ids={["GR-018", "GR-019", "GR-024"]} />

          <h2 id="agents">Under concurrent agents</h2>
          <Claims ids={["GR-020", "GR-021", "GR-022", "GR-023"]} />

          <h2 id="mechanism">What explains it, and what does not</h2>
          <Claims ids={["GR-042", "GR-043", "GR-046", "GR-033", "GR-044"]} />
          <p>
            Hardware counters were not permitted on the cluster, so occupancy and memory-hierarchy
            explanations remain theoretical. No universal switching threshold is proposed.
          </p>

          <h2 id="hypotheses">Registered hypotheses</h2>
          <Claims ids={["GR-004", "GR-030", "GR-031", "GR-032"]} />
          <p>
            Unresolved means that the registered cells did not all reach resolved verdicts; it is
            evidence neither for nor against the prediction. The falsified H6.7 is reported as
            falsified: waiting for a full batch raised the sustained throughput of the cheap short
            queries as it did for the others.
          </p>

          <h2 id="earlier">Earlier stages, and why they are kept apart</h2>
          <p>
            Stages M2 to M4 and the concurrent-agent extension (M4-AC) were measured in other
            allocations and, for the extension and stage M6, by other programs or estimators. Their
            timings are never pooled with stage M6.
          </p>
          <Claims ids={["GR-045", "GR-040", "GR-041"]} />

          <h2 id="limits">Limits stated by the paper</h2>
          <ul>
            <li>The planned comparison that would have linked the stage M6 service to the earlier extension was never measured. Every link between a stage M6 service result and the extension is withdrawn (<a href={`${LEDGER}#GR-034`}>GR-034</a>).</li>
            <li>The three-GPU winner holds on the mixed stream at 10,000 records and 1,024 queries per batch; the paper proposes no universal switching threshold.</li>
            <li>Under concurrency the service threads were preempted on the shared node in many cells, and most CPU-against-GPU comparisons there are unresolved, not ties.</li>
            <li>Nine of the fifteen registered tests are unresolved; one cost-aware sharding policy was slower than plain interleaving and its cause was not isolated.</li>
            <li>No review, external or internal, was an independent experimental replication: reviewers reproduced tables from the committed evidence and did not re-run the binaries on other hardware.</li>
          </ul>
          <p>
            Two entries of the <Link href={LEDGER}>ledger</Link> are marked unverified and two
            statements are kept as scope notes; none of them is used on this page as a result.
          </p>

          <h2 id="attribution">Attribution and the use of AI tools</h2>
          <p>
            Following the attribution statement of the manuscript: the research idea, the scope
            decisions, the authorisation of each stage and its resource ceiling, and the choice of
            reviewers are human decisions recorded in the project decision log. The implementation
            was written and the experiments were run by AI coding agents under human direction,
            primarily Claude (Anthropic), Antigravity models (Gemini) and OpenAI models, and the
            stage-by-stage account of which model did what is in the paper and its contribution
            ledger. Revisions of the manuscript were drafted by Claude agents from the accepted
            evidence. One person is named on the manuscript.
          </p>
          <p>
            Reviews were checkpoints, not replications. Several checkpoints, including the
            fact-check of the manuscript, were closed by the judgement of the agent that wrote or
            led the work, and some reviewers shared a vendor with the writing agents; the paper
            records each verdict as given. The model shares of output tokens in the paper&apos;s
            contribution ledger were not re-derived here (<a href={`${LEDGER}#GR-060`}>GR-060</a>).
          </p>

          <h2 id="paper">The manuscript</h2>
          <p className="reach-embed-note">
            Full text, 128 pages; the main text ends on page 40 and the rest is appendices. If the
            viewer does not load, open the <a href={PDF} target="_blank" rel="noreferrer">PDF</a> or
            the <a href={HTML} target="_blank" rel="noreferrer">HTML</a> directly.
          </p>
          <iframe className="reach-embed" src={PDF} title="Manuscript PDF, revision 6" loading="lazy" />

          <h2 id="provenance">Code, data and reproducibility</h2>
          <p>
            The code, data manifests, evidence bundles and manuscript source are in{" "}
            <a href={REPO} target="_blank" rel="noreferrer">gaia-research/gaia-reach-bm25f</a>. The
            repository is being prepared for public release, so the link may not resolve until then.
            The paper states that regenerating the results needs no GPU and no cluster: its{" "}
            <code>make tables</code> target rebuilds every accepted table from the committed
            evidence bundles and compares each with the committed copy. Raw job archives are kept
            outside the repository with their SHA-256 hashes recorded in it.
          </p>
          <p>
            Every figure on this page is quoted from the manuscript at commit{" "}
            <code>{commit.slice(0, 7)}</code> and re-derived in the{" "}
            <Link href={LEDGER}>ledger</Link>; nothing here is a new measurement.
          </p>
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
