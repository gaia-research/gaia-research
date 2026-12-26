"use client";

import { useState, type ReactNode } from "react";
import type { SupabaseHealthResponse } from "@/app/labs/supabase/api/health/route";
import { CopyButton } from "@/components/CopyButton";
import { Icon } from "@/components/Icon";

/** "failed" means that the check itself did not answer, which says nothing about the database. */
type Check = "idle" | "checking" | "failed" | SupabaseHealthResponse;

type Report = { stamp: string; word: string; log: string };

function report(check: Check): Report {
  if (check === "idle") return { stamp: "pln", word: "Not checked", log: "No check has run yet." };
  if (check === "checking") return { stamp: "wip", word: "Checking", log: "Asking the database…" };
  if (check === "failed") return { stamp: "off", word: "No answer", log: "The health check itself didn’t answer, so this says nothing about the database. Try again." };
  if (check.status === "ONLINE") return { stamp: "vrf", word: "Online", log: "All the live tables and triggers are answering." };
  if (check.status === "DEGRADED") return { stamp: "rev", word: "Degraded", log: "The database answered, but at least one table returned an error. It’s marked above." };
  return {
    stamp: "off",
    word: "Offline",
    log: check.env.hasServiceClient
      ? "None of the live tables answered. Their errors are marked above."
      : "The Supabase client couldn’t start. Set SUPABASE_SECRET_KEY and SUPABASE_URL on the server, then check again.",
  };
}

const TABLES: { key: string; label: ReactNode }[] = [
  { key: "craft_stats", label: <>Fusions in <code>craft_stats</code></> },
  { key: "craft_fusion_events", label: <>Rows in <code>craft_<wbr />fusion_<wbr />events</code></> },
  { key: "submissions", label: <>Rows in <code>submissions</code></> },
];

async function askHealth(): Promise<SupabaseHealthResponse | "failed"> {
  try {
    const response = await fetch("/labs/supabase/api/health", { cache: "no-store" });
    if (!response.ok) return "failed";
    const answer = (await response.json()) as Partial<SupabaseHealthResponse> | null;
    return answer?.status && answer.env && answer.tables ? (answer as SupabaseHealthResponse) : "failed";
  } catch {
    return "failed";
  }
}

export function SupabaseHealth() {
  const [check, setCheck] = useState<Check>("idle");
  const [rawOpen, setRawOpen] = useState(false);
  const data = typeof check === "object" ? check : null;
  const { stamp, word, log } = report(check);

  async function run() {
    setCheck("checking");
    setCheck(await askHealth());
  }

  /** A reading, or why there is none. */
  const read = (value: (d: SupabaseHealthResponse) => ReactNode): ReactNode => {
    if (data) return value(data);
    if (check === "checking") return <><span className="skeleton" aria-hidden="true" /><span className="sr-only">Checking</span></>;
    return <span className="is-none">{check === "failed" ? "Unknown" : "Not checked"}</span>;
  };

  return (
    <>
      <div className="sbl-controls">
        <button type="button" className="btn btn-primary" onClick={run} disabled={check === "checking"}>
          <Icon name="play" /> <span>{check === "checking" ? "Checking…" : check === "idle" ? "Run the health check" : "Check again"}</span>
        </button>
      </div>

      <div className="sbl-health" data-blank={check === "idle"}>
        <div className="sbl-row">
          <p className="sbl-press">
            {/* Keyed, so that each new answer is stamped afresh. */}
            <span key={word} className="stamp" data-s={stamp} data-pressed={data !== null || check === "failed"}><span className="sr-only">Status: </span><b>{word}</b></span>
          </p>
          <dl className="sbl-metrics">
            <Metric label="Response time">{read((d) => <>{`${d.latencyMs} `}<i>ms</i></>)}</Metric>
            <Metric label="Service key">{read((d) => (d.env.supabaseSecretKeyConfigured ? "Configured" : <span className="is-err">Missing</span>))}</Metric>
            {TABLES.map(({ key, label }) => (
              <Metric key={key} label={label} note={data?.tables[key]?.error}>
                {read((d) => (d.tables[key]?.accessible ? (d.tables[key].count ?? 0).toLocaleString("en-US") : <span className="is-err">Error</span>))}
              </Metric>
            ))}
          </dl>
        </div>
      </div>

      <div className="sbl-log">
        <p role="status">{log}</p>
        {data && (
          <button type="button" className="sbl-textbtn" aria-expanded={rawOpen} aria-controls="sbl-raw" onClick={() => setRawOpen(!rawOpen)}>
            {rawOpen ? "Hide the raw JSON" : "Show the raw JSON"}
          </button>
        )}
      </div>
      <div id="sbl-raw" className="code-block" hidden={!data || !rawOpen}>
        {data && <RawJson json={JSON.stringify(data, null, 2)} />}
      </div>
    </>
  );
}

function Metric({ label, note, children }: { label: ReactNode; note?: string | null; children: ReactNode }) {
  return <div className="sbl-metric"><dt>{label}</dt><dd>{children}{note && <small>{note}</small>}</dd></div>;
}

function RawJson({ json }: { json: string }) {
  return (
    <>
      <div className="code-block-head"><span>What the route returned</span><CopyButton text={json} aria-label="Copy the raw JSON" /></div>
      <pre tabIndex={0} role="region" aria-label="Raw JSON"><code>{json}</code></pre>
    </>
  );
}
