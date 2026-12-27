import Link from "next/link";
import { Fragment } from "react";
import "./research.css";
import { GoLink } from "@/components/GoLink";
import { Icon } from "@/components/Icon";
import { StampKey } from "@/components/Stamp";
import { ResearchLedger } from "@/components/research/ResearchLedger";
import { items, stampKeys, statuses, statusName, withStatus } from "@/components/research/ledger";

export const metadata = {
  title: "Research",
  description:
    "Gaia Research publications, postmortems, and open research plans for evidence-first agent work.",
};

export default function ResearchIndexPage() {
  return (
    <main id="main" className="rx" tabIndex={-1}>
      <section className="sheet field-paper" aria-labelledby="research-title">
        <div className="shell rx-shell">
          <header className="rx-head">
            <div>
              <h1 id="research-title" className="t-display-1">Research, with receipts.</h1>
              <p className="t-lede">Everything the lab is studying is filed here: benchmarks, postmortems, guides and plans, with the evidence behind each finding. Unfinished work is filed too, and its stamp says so.</p>
            </div>
            <dl className="tblock" aria-label="The ledger, counted">
              <dt>Studies</dt><dd className="num">{items.length}</dd>
              {statuses.map((status) => (
                <Fragment key={status}><dt>{status}</dt><dd className="num">{withStatus(items, status).length} {statusName(status)}</dd></Fragment>
              ))}
            </dl>
          </header>
          <ResearchLedger />
        </div>
      </section>

      <section className="sheet field-check" aria-labelledby="rx-read-title">
        <div className="shell sheet-pad rx-read">
          <h2 id="rx-read-title" className="t-display-2">How to read a stamp.</h2>
          <div>
            <ul className="rx-read-lines">
              <li><StampKey keys={stampKeys} /></li>
              <li>A stamp is a claim about progress. It is not a claim about importance.</li>
              <li>Open any entry for its method and its receipts.</li>
              <li>The Hell Heaven numbers have an index of their own. It names the record behind each one, and says so where there is none.</li>
            </ul>
            <div className="rx-read-links">
              <Link className="btn btn-ink" href="/research/hh-benchmark/claims" prefetch={false}>Open the claim index <Icon name="arrow" /></Link>
              <GoLink href="/blog">Read the blog</GoLink>
              <GoLink href="/#directives">House rules</GoLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
