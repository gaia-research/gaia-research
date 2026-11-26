import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import ledger from "@/content/reports/gaia-reach-bm25f/ledger.json";
import "../reach.css";

export const metadata = {
  title: "Gaia Reach claim ledger: every number and the record behind it | Gaia Research",
  description:
    "Claim-by-claim ledger for the Gaia Reach BM25F manuscript: exact wording, pinned source, location, how each number was re-derived, and status. Unverified claims are marked and kept out of the conclusions.",
  alternates: { canonical: "/research/gaia-reach-bm25f/ledger" },
};

export const dynamic = "force-static";
export const revalidate = false;

const REPO = "https://github.com/gaia-research/gaia-reach-bm25f";
const { pin, claims } = ledger;
const count = (s: string) => claims.filter((c) => c.status === s).length;
const groups = Array.from(new Set(claims.map((c) => c.group)));

const chip = (s: string) =>
  s === "VERIFIED" ? "chip vrf" : s === "UNVERIFIED" ? "chip reach-chip-un" : "chip reach-chip-txt";

export default function GaiaReachLedgerPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="report-page">
        <header className="report-head">
          <p className="signal"><span /> RESEARCH · LEDGER · CLAIM INDEX</p>
          <h1>Claim ledger</h1>
          <p className="report-sub">
            Every number the Gaia Reach pages state, with its exact wording in the manuscript, the
            record it was re-derived from, and a status. A claim that could not be re-derived is
            marked so and kept out of the conclusions.
          </p>
          <dl className="report-meta">
            <div><dt>Verified</dt><dd><span className="chip vrf">{count("VERIFIED")}</span></dd></div>
            <div><dt>Text only</dt><dd><span className="chip reach-chip-txt">{count("TEXT-ONLY")}</span></dd></div>
            <div><dt>Unverified</dt><dd><span className="chip reach-chip-un">{count("UNVERIFIED")}</span></dd></div>
            <div><dt>Discrepant</dt><dd><span className="chip">{count("DISCREPANT")}</span></dd></div>
            <div><dt>Pinned source</dt><dd><code>{pin.commit.slice(0, 7)}</code></dd></div>
          </dl>
          <div className="report-links">
            <Link href="/research/gaia-reach-bm25f">← The research page</Link>
            <Link href="/blog/gaia-reach-bm25f">The blog post →</Link>
            <a href="/reports/gaia-reach-bm25f/gaia-reach-bm25f-manuscript.pdf" target="_blank" rel="noreferrer">Manuscript PDF ↓</a>
            <a href={REPO} target="_blank" rel="noreferrer">Code and data ↗</a>
          </div>
        </header>

        <article className="report-body reach-wide">
          <h2 id="method">How a claim is checked</h2>
          <p>
            Each entry quotes a sentence of the built manuscript. The ledger script confirms that the
            sentence occurs verbatim in the pinned HTML, then re-derives every number in it from the
            raw analysis records with its own arithmetic, not with the manuscript&apos;s build code.
            Rounded values are compared at the precision the manuscript states. The script is{" "}
            <code>scripts/gaia-reach-ledger/build_ledger.py</code> in this repository and writes the
            data this page renders.
          </p>
          <div className="report-table-wrap">
            <table>
              <thead><tr><th>Status</th><th>Meaning</th></tr></thead>
              <tbody>
                {Object.entries(ledger.status_vocabulary).map(([k, v]) => (
                  <tr key={k}><td><span className={chip(k)}>{k}</span></td><td>{v}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Reviewer: {ledger.reviewer}. A VERIFIED status means the numbers match the record. It
            does not mean the experiment was replicated; the paper states that no review was an
            independent replication.
          </p>

          <h2 id="pin">The pinned source</h2>
          <div className="report-table-wrap">
            <table className="ledger-pin">
              <tbody>
                <tr><th scope="row">Repository</th><td><a href={pin.repository} target="_blank" rel="noreferrer">{pin.repository}</a> (not yet public; the link will resolve at release)</td></tr>
                <tr><th scope="row">Branch · commit</th><td>{pin.branch} · {pin.commit}</td></tr>
                <tr><th scope="row">Manuscript</th><td>{pin.manuscript} · sha256 {pin.manuscript_sha256}</td></tr>
                <tr><th scope="row">Analysis record</th><td>{pin.analysis} · sha256 {pin.analysis_sha256}</td></tr>
                <tr><th scope="row">Stage M2 to M4 data</th><td>{pin.m5_data} · sha256 {pin.m5_data_sha256}</td></tr>
              </tbody>
            </table>
          </div>

          {groups.map((g) => (
            <section key={g}>
              <h2>{g}</h2>
              <div className="report-table-wrap">
                <table>
                  <thead>
                    <tr><th>ID</th><th>Claim, exact wording</th><th>Where</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {claims.filter((c) => c.group === g).map((c) => (
                      <tr key={c.id} id={c.id} className="ledger-row">
                        <td>{c.id}</td>
                        <td>
                          <blockquote>{c.wording}</blockquote>
                          {c.checks.length > 0 && (
                            <details className="ledger-checks">
                              <summary>Re-derivation ({c.checks.filter((k) => k.pass).length} of {c.checks.length} checks match)</summary>
                              {c.method && <p>{c.method}</p>}
                              <ul>
                                {c.checks.map((k, i) => (
                                  <li key={i} className={k.pass ? "ok" : "bad"}>
                                    {k.check}: observed {String(k.observed)}, stated {String(k.stated)}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          )}
                          {c.caveat && <p className="ledger-caveat">Caveat: {c.caveat}</p>}
                        </td>
                        <td>{c.location}<br /><span className="ledger-caveat">{c.source}</span></td>
                        <td><span className={chip(c.status)}>{c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          <h2 id="history">Correction and update history</h2>
          <ul>
            <li><strong>2026-11-26, ledger created.</strong> Built against manuscript revision 6 at commit <code>{pin.commit.slice(0, 7)}</code>. Three drafted quotations did not match the manuscript text on the first run and were corrected to the manuscript wording; no numeric check failed, and no claim was dropped or loosened to pass.</li>
            <li><strong>Manuscript, revision 5 to 6.</strong> Revision 5 added the multifactor stage M6 to revision 4 of 23 November 2026. Revision 6 applied the review of revision 5: a framework table of every variable that was changed, the reasons for the design of the comparisons, a stage-by-stage reproduction account, a shorter account of the stage M6 winners, and simpler use of the repository.</li>
            <li><strong>Withdrawn by the paper itself.</strong> The planned comparison of the stage M6 service build with the earlier extension was never measured; every link between a stage M6 service result and the extension is withdrawn (<a href="#GR-034">GR-034</a>). Hypothesis H6.7 was falsified (<a href="#GR-023">GR-023</a>).</li>
          </ul>
          <p>
            Changes to this ledger are recorded here, with the commit that made them. Publication
            commit and review receipt: pending editorial approval.
          </p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
