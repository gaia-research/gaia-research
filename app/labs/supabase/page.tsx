/**
 * app/labs/supabase/page.tsx
 *
 * Supabase Hub: a console for the people who maintain the lab's database. Health
 * first, then the schemas, live and planned, then the two commands they need.
 */

import CopyCommand from "@/components/CopyCommand";
import { SCHEMAS } from "@/components/labs/supabase/schemas";
import { SupabaseHealth } from "@/components/labs/supabase/SupabaseHealth";
import { SupabaseSchemas } from "@/components/labs/supabase/SupabaseSchemas";
import "./supabase.css";

export const metadata = {
  title: "Supabase Integration Hub · Gaia Labs",
  description:
    "Internal developer dashboard and schema inspector for Gaia Research Supabase telemetry, analytics, and benchmark ledger integrations.",
};

const LIVE = SCHEMAS.filter((s) => s.enabled).length;

const COMMANDS = [
  { title: "Push migrations to the database", command: "npx supabase db push" },
  { title: "Validate a submission against its schema", command: "npx tsx scripts/validate-submissions.ts content/templates/gsb-submission.json" },
];

export default function SupabaseLabPage() {
  return (
    <main id="main" tabIndex={-1} className="sbl sheet field-paper">
      <div className="shell sbl-shell">
        <section aria-labelledby="sbl-title">
          <header className="sbl-top">
            <div className="sbl-name"><h1 id="sbl-title" className="t-display-2">Supabase Hub</h1><span className="stamp" data-s="rev">Internal dev tool</span></div>
            <p className="t-read">This is the console we use to see whether the lab’s database is answering, what is in it and who may read it. It’s built for the people who maintain Gaia Research. Anyone can look, and nothing on this page can change the data.</p>
          </header>
          <SupabaseHealth />
        </section>

        <section id="sbl-sampler" className="sbl-section" aria-labelledby="sbl-sampler-title">
          <header className="sbl-head">
            <div>
              <h2 id="sbl-sampler-title" className="t-display-3">What’s in the database</h2>
              <p className="t-read">Pick a schema to see its columns, its row-level security policies, the SQL that creates it and a snippet that uses it. The planned ones are proposals and are switched off.</p>
            </div>
            <dl className="tblock"><dt>Live</dt><dd className="num">{LIVE}</dd><dt>Planned</dt><dd className="num">{SCHEMAS.length - LIVE}</dd></dl>
          </header>
          <SupabaseSchemas />
        </section>

        <section className="sbl-section" aria-labelledby="sbl-cli-title">
          <h2 id="sbl-cli-title" className="t-display-3">Two commands you’ll need</h2>
          <div className="sbl-cli">
            {COMMANDS.map(({ title, command }) => (
              <div key={command}><h3 className="sbl-h4">{title}</h3><CopyCommand command={command} label={`Copy command: ${command}`} /></div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
