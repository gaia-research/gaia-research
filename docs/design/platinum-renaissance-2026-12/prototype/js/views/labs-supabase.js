// Supabase hub ( /labs/supabase ). The console from
// components/labs/supabase/SupabaseConsole.tsx: a health row, a schema table with
// its inspector, and two commands. The health query lives in a server route
// (app/labs/supabase/api/health/route.ts), so the prototype sends nothing: it
// says so, and shows the other states with samples that are marked as samples.
import { esc, icon } from "../lib.js";

// Copied from SupabaseConsole.tsx without edits.
const SCHEMAS = [
  {
    id: "craft_stats",
    title: "craft_stats",
    status: "VRF",
    statusText: "LIVE & VERIFIED",
    category: "Analytics",
    authMode: "secret",
    migrationFile: "supabase/migrations/0003_craft_stats.sql",
    description: "High-performance aggregated stats table updated atomically via trigger on fusion insert. Powers live fusion traffic counter.",
    enabled: true,
    sql: `-- Migration: 0003_craft_stats.sql
create table if not exists public.craft_stats (
  key   text primary key,
  value bigint not null default 0
);

insert into craft_stats (key, value) values ('total_fusions', 0) on conflict do nothing;
insert into craft_stats (key, value) values ('cache_hits', 0) on conflict do nothing;

create or replace function increment_craft_stats()
returns trigger language plpgsql as $$
begin
  update craft_stats set value = value + 1 where key = 'total_fusions';
  if NEW.cache_hit then
    update craft_stats set value = value + 1 where key = 'cache_hits';
  end if;
  return NEW;
end;
$$;

create trigger on_fusion_insert
after insert on public.craft_fusion_events
for each row execute function increment_craft_stats();

alter table public.craft_stats enable row level security;
create policy "anon select craft_stats" on public.craft_stats
  for select to anon, authenticated using (true);`,
    tsSnippet: `import { getSupabaseServiceClient } from "@/lib/supabase/server";

// Reads total_fusions counter atomically
const sb = getSupabaseServiceClient();
const { data, error } = await sb
  .from("craft_stats")
  .select("value")
  .eq("key", "total_fusions")
  .maybeSingle();

const totalFusions = data?.value ?? 0;`,
    columns: [
      { name: "key", type: "text", constraints: "PRIMARY KEY", description: "Unique counter identifier ('total_fusions', 'cache_hits')" },
      { name: "value", type: "bigint", constraints: "NOT NULL DEFAULT 0", description: "Atomic integer total" },
    ],
    rlsPolicies: [
      { name: "anon select craft_stats", role: "anon, authenticated", action: "SELECT", definition: "using (true)" },
    ],
  },
  {
    id: "craft_fusion_events",
    title: "craft_fusion_events",
    status: "VRF",
    statusText: "LIVE & VERIFIED",
    category: "Telemetry",
    authMode: "secret",
    migrationFile: "supabase/migrations/0002_craft_fusion_events.sql",
    description: "Privacy-preserving telemetry stream logging every Infinite Skill Craft fusion attempt (tier, cache-hit, pair_key).",
    enabled: true,
    sql: `-- Migration: 0002_craft_fusion_events.sql
create table if not exists public.craft_fusion_events (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  tier        text not null check (tier in ('canonical', 'easteregg', 'emergent')),
  cache_hit   boolean not null,
  pair_key    text not null check (char_length(pair_key) <= 128)
);

create index if not exists craft_fusion_events_created_idx
  on public.craft_fusion_events (created_at desc);

-- RLS enabled with zero policies = publishable key has NO access.
-- Only Cloudflare Worker with SUPABASE_SECRET_KEY can insert.
alter table public.craft_fusion_events enable row level security;`,
    tsSnippet: `import { getSupabaseServiceClient } from "@/lib/supabase/server";

// Fire-and-forget fusion telemetry event
const sb = getSupabaseServiceClient();
await sb.from("craft_fusion_events").insert({
  tier: "canonical",
  cache_hit: false,
  pair_key: "prompt+code",
});`,
    columns: [
      { name: "id", type: "uuid", constraints: "PRIMARY KEY DEFAULT gen_random_uuid()", description: "Unique event ID" },
      { name: "created_at", type: "timestamptz", constraints: "NOT NULL DEFAULT now()", description: "Event timestamp" },
      { name: "tier", type: "text", constraints: "CHECK (canonical/easteregg/emergent)", description: "Result tier classification" },
      { name: "cache_hit", type: "boolean", constraints: "NOT NULL", description: "Whether result was served from cache" },
      { name: "pair_key", type: "text", constraints: "CHECK (char_length <= 128)", description: "Order-independent sorted pair key" },
    ],
    rlsPolicies: [
      { name: "No public policies", role: "none", action: "ALL", definition: "Denied by default under RLS; secret key access only" },
    ],
  },
  {
    id: "submissions",
    title: "submissions",
    status: "ACT",
    statusText: "LIVE & ACTIVE",
    category: "Ledger",
    authMode: "publishable",
    migrationFile: "supabase/migrations/0001_submissions.sql",
    description: "Universal lab submission ledger storing benchmark results, Context Diet prompt reductions, and skill evidence.",
    enabled: true,
    sql: `-- Migration: 0001_submissions.sql
create table if not exists public.submissions (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (char_length(kind) <= 40),
  created_at    timestamptz not null default now(),
  reduction_pct numeric(5,2),
  handle        text check (handle is null or char_length(handle) <= 32),
  payload       jsonb not null
);

alter table public.submissions enable row level security;

create policy "anon insert" on public.submissions
  for insert to anon with check (true);

create policy "anon select" on public.submissions
  for select to anon using (true);`,
    tsSnippet: `import { createClient } from "@supabase/supabase-js";

// Public submission using publishable key
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
const { data, error } = await sb.from("submissions").insert({
  kind: "context-diet",
  reduction_pct: 42.50,
  handle: "milim_scout",
  payload: { originalTokens: 1000, compressedTokens: 575 },
});`,
    columns: [
      { name: "id", type: "uuid", constraints: "PRIMARY KEY DEFAULT gen_random_uuid()", description: "Submission ID" },
      { name: "kind", type: "text", constraints: "NOT NULL", description: "Submission kind (e.g. 'context-diet', 'gsb-bench')" },
      { name: "created_at", type: "timestamptz", constraints: "NOT NULL DEFAULT now()", description: "Submission timestamp" },
      { name: "reduction_pct", type: "numeric(5,2)", constraints: "INDEXED", description: "Promoted sorting metric for leaderboards" },
      { name: "handle", type: "text", constraints: "CHECK (length <= 32)", description: "Optional contributor handle" },
      { name: "payload", type: "jsonb", constraints: "NOT NULL", description: "Structured JSON submission body" },
    ],
    rlsPolicies: [
      { name: "anon insert", role: "anon", action: "INSERT", definition: "with check (true)" },
      { name: "anon select", role: "anon", action: "SELECT", definition: "using (true)" },
    ],
  },
  {
    id: "user_profiles",
    title: "user_profiles",
    status: "PRP",
    statusText: "PLANNED (DISABLED)",
    category: "Auth (Planned)",
    authMode: "user",
    migrationFile: "supabase/migrations/0004_user_profiles.sql (Proposed)",
    description: "GitHub OAuth identity mapping for verified contributor badges, research karma, and lab submission ownership.",
    enabled: false,
    sql: `-- Migration: 0004_user_profiles.sql (PLANNED / DISABLED)
create table if not exists public.user_profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  github_handle text unique not null,
  avatar_url    text,
  role          text not null default 'researcher' check (role in ('researcher', 'maintainer', 'core')),
  created_at    timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

create policy "Users can read all profiles" on public.user_profiles
  for select to authenticated using (true);

create policy "Users can update own profile" on public.user_profiles
  for update to authenticated using (auth.uid() = id);`,
    tsSnippet: `import { withSupabase } from "@supabase/server";

// Authenticated GitHub OAuth user endpoint
export default {
  fetch: withSupabase({ auth: "user" }, async (_req, ctx) => {
    const { data } = await ctx.supabase.from("user_profiles").select("*").single();
    return Response.json(data);
  }),
};`,
    columns: [
      { name: "id", type: "uuid", constraints: "PRIMARY KEY FK auth.users(id)", description: "Supabase Auth user UUID" },
      { name: "github_handle", type: "text", constraints: "UNIQUE NOT NULL", description: "GitHub username" },
      { name: "avatar_url", type: "text", constraints: "NULLABLE", description: "Profile avatar image URL" },
      { name: "role", type: "text", constraints: "DEFAULT 'researcher'", description: "Role within Gaia research ecosystem" },
    ],
    rlsPolicies: [
      { name: "Users can read all profiles", role: "authenticated", action: "SELECT", definition: "using (true)" },
      { name: "Users can update own profile", role: "authenticated", action: "UPDATE", definition: "using (auth.uid() = id)" },
    ],
  },
  {
    id: "benchmark_leaderboards",
    title: "benchmark_leaderboards",
    status: "PRP",
    statusText: "PLANNED (DISABLED)",
    category: "Verification (Planned)",
    authMode: "publishable",
    migrationFile: "supabase/migrations/0005_benchmark_leaderboards.sql (Proposed)",
    description: "Cryptographically verified benchmark leaderboard records with SHA256 container verification.",
    enabled: false,
    sql: `-- Migration: 0005_benchmark_leaderboards.sql (PLANNED / DISABLED)
create table if not exists public.benchmark_leaderboards (
  id            uuid primary key default gen_random_uuid(),
  benchmark_id  text not null,
  model_name    text not null,
  overall_score numeric(5,4) not null,
  container_sha text not null check (container_sha ~ '^sha256:[a-f0-9]{64}$'),
  verified_at   timestamptz not null default now()
);

alter table public.benchmark_leaderboards enable row level security;
create policy "Public read benchmark leaderboards" on public.benchmark_leaderboards
  for select to anon, authenticated using (true);`,
    tsSnippet: `// Query top benchmark submissions
const { data } = await supabase
  .from("benchmark_leaderboards")
  .select("*")
  .order("overall_score", { ascending: false })
  .limit(10);`,
    columns: [
      { name: "id", type: "uuid", constraints: "PRIMARY KEY", description: "Entry ID" },
      { name: "benchmark_id", type: "text", constraints: "NOT NULL", description: "Benchmark ID (e.g. GSB-v1)" },
      { name: "overall_score", type: "numeric(5,4)", constraints: "NOT NULL", description: "Weighted aggregate score (0.0000 - 1.0000)" },
      { name: "container_sha", type: "text", constraints: "CHECK ^sha256:[a-f0-9]{64}$", description: "Cryptographic runtime container hash" },
    ],
    rlsPolicies: [
      { name: "Public read benchmark leaderboards", role: "anon, authenticated", action: "SELECT", definition: "using (true)" },
    ],
  },
  {
    id: "realtime_telemetry_broadcast",
    title: "realtime_telemetry_broadcast",
    status: "PRP",
    statusText: "PLANNED (DISABLED)",
    category: "Realtime (Planned)",
    authMode: "publishable",
    migrationFile: "Supabase Realtime Channel (Proposed)",
    description: "WebSocket streaming channel for live fusion visualizers and real-time laboratory activity feeds.",
    enabled: false,
    sql: `-- Supabase Realtime Publication (PLANNED / DISABLED)
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;
alter publication supabase_realtime add table public.craft_fusion_events;`,
    tsSnippet: `// Browser WebSocket subscription to fusion stream
const channel = supabase
  .channel("craft_events_stream")
  .on("postgres_changes", { event: "INSERT", schema: "public", table: "craft_fusion_events" }, payload => {
    console.log("New fusion live event:", payload.new);
  })
  .subscribe();`,
    columns: [
      { name: "channel", type: "string", constraints: "craft_events_stream", description: "Realtime broadcast topic" },
      { name: "event_type", type: "string", constraints: "postgres_changes (INSERT)", description: "Postgres change data capture filter" },
    ],
    rlsPolicies: [
      { name: "Realtime subscription policy", role: "anon", action: "LISTEN", definition: "Topic craft_events_stream" },
    ],
  },
];

// ── Health: samples in the route's own response shape ────────────────────────
// Round numbers and a year-2000 timestamp on purpose. None of this was measured.

const SAMPLE_TIME = "2000-01-01T00:00:00.000Z";
const env = (ok) => ({ supabaseUrlConfigured: ok, supabaseSecretKeyConfigured: ok, hasServiceClient: ok });
const okStats = { name: "craft_stats", accessible: true, details: { total_fusions: 1000, cache_hits: 500 }, count: 1000 };
const okEvents = { name: "craft_fusion_events", accessible: true, count: 1000 };

const SAMPLES = {
  online: {
    status: "ONLINE", timestamp: SAMPLE_TIME, latencyMs: 100, env: env(true),
    tables: { craft_stats: okStats, craft_fusion_events: okEvents, submissions: { name: "submissions", accessible: true, count: 100 } },
    message: "All live Supabase tables and triggers are accessible and operational.",
  },
  degraded: {
    status: "DEGRADED", timestamp: SAMPLE_TIME, latencyMs: 100, env: env(true),
    tables: { craft_stats: okStats, craft_fusion_events: okEvents, submissions: { name: "submissions", accessible: false, error: "sample error message" } },
    message: "Some Supabase tables returned errors during query.",
  },
  offline: {
    status: "OFFLINE", timestamp: SAMPLE_TIME, latencyMs: 0, env: env(false),
    tables: {
      craft_stats: { name: "craft_stats", accessible: false, error: "ServiceClient unavailable (SUPABASE_SECRET_KEY missing)" },
      craft_fusion_events: { name: "craft_fusion_events", accessible: false, error: "ServiceClient unavailable" },
      submissions: { name: "submissions", accessible: false, error: "ServiceClient unavailable" },
    },
    message: "Supabase service client could not be initialized. Missing SUPABASE_SECRET_KEY or SUPABASE_URL.",
  },
  failed: {
    status: "OFFLINE", timestamp: SAMPLE_TIME, latencyMs: 0, env: env(false), tables: {},
    message: "Failed to contact diagnostic endpoint",
  },
};

const STAMP = { ONLINE: "vrf", DEGRADED: "rev", OFFLINE: "off", "PINGING...": "wip", UNKNOWN: "pln", "NOT REACHABLE": "pln" };
const word = (s) => s.charAt(0) + s.slice(1).toLowerCase();
// Long identifiers and paths may wrap after an underscore or a slash, never mid-word.
const breakable = (name) => esc(name).replace(/[_/]/g, "$&<wbr>");
const statusStamp = (s) => `<span class="stamp" data-s="${s.status.toLowerCase()}"><b>${s.status}</b> ${s.enabled ? "Live" : "Planned"}</span>`;

const copyButton = (text, label, after = "") =>
  `<button type="button" data-copy="${esc(text)}" aria-label="${esc(label)}">${icon("copy")}<span><span data-copy-label>Copy</span>${after}</span></button>`;

export default async function init(root) {
  const $ = (s) => root.querySelector(s);
  const slot = (n) => $(`[data-slot="${n}"]`);

  // ── Health row ────────────────────────────────────────────────────────────
  let timer = 0;
  let rawOpen = false;
  let view = { status: "UNKNOWN", log: "No query sent yet." }; // idle

  const metric = (label, value, note = "") => `<div class="sbl-metric"><dt>${label}</dt><dd>${value}${note ? `<small>${esc(note)}</small>` : ""}</dd></div>`;

  const renderHealth = () => {
    const { status, log, data, loading, sample } = view;
    const wait = `<span class="skeleton" aria-hidden="true"></span><span class="sr-only">Checking</span>`;
    const none = `<span class="is-none">Not queried</span>`;
    const pick = (fn) => (loading ? wait : data ? fn(data) : none);
    const count = (key) => pick((d) => (d.tables[key]?.accessible ? (d.tables[key].count ?? 0).toLocaleString("en-US") : `<span class="is-err">ERR</span>`));
    const err = (key) => (data && !loading ? data.tables[key]?.error ?? "" : "");

    slot("health").dataset.sample = String(Boolean(sample));
    slot("health").innerHTML = `
      ${sample ? `<p class="sbl-sample"><b>Synthetic sample data.</b> These values are made up to show this state. Nothing was queried.</p>` : ""}
      <div class="sbl-row">
        <dl class="sbl-metrics">
          ${metric("Diagnostic Latency", pick((d) => `${d.latencyMs} <i>ms</i>`))}
          ${metric("Service Key Config", pick((d) => (d.env.supabaseSecretKeyConfigured ? "Configured" : `<span class="is-err">Missing</span>`)))}
          ${metric("craft_stats (fusions)", count("craft_stats"), err("craft_stats"))}
          ${metric("fusion_events rows", count("craft_fusion_events"), err("craft_fusion_events"))}
          ${metric("submissions rows", count("submissions"), err("submissions"))}
        </dl>
        <p class="sbl-press"><span class="stamp" data-s="${STAMP[status]}" data-pressed="${!loading && status !== "UNKNOWN"}"><span>Status:</span> <b>${word(status)}</b></span></p>
      </div>`;
    slot("log").textContent = log;
    const run = $('[data-act="run"]');
    run.disabled = Boolean(loading);
    slot("run-label").textContent = loading ? "Checking..." : "Run diagnostic query";

    const toggle = $('[data-act="raw"]');
    toggle.disabled = !data;
    const open = rawOpen && Boolean(data);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.firstElementChild.textContent = open ? "Hide Raw JSON" : "View Raw JSON Payload";
    const raw = $("#sbl-raw");
    raw.hidden = !open;
    if (open) {
      const json = JSON.stringify(data, null, 2);
      raw.innerHTML = `<div class="code-block-head"><span>Synthetic sample payload</span>${copyButton(json, "Copy the raw JSON payload")}</div><pre tabindex="0" role="region" aria-label="Raw JSON payload" data-ovf-ok><code>${esc(json)}</code></pre>`;
    }
  };

  const runQuery = () => {
    clearTimeout(timer);
    const mode = $("#sbl-state").value;
    if (mode === "live") {
      view = {
        status: "NOT REACHABLE",
        log: "Not reachable from the prototype. This query is answered by a server route (GET /labs/supabase/api/health) and the prototype is static files, so no request was sent.",
      };
      return renderHealth();
    }
    view = { status: "PINGING...", log: "Initializing query...", loading: true, sample: true };
    renderHealth();
    if (mode === "checking") return;
    timer = setTimeout(() => {
      const data = SAMPLES[mode];
      view = { status: data.status, log: data.message, data, sample: true };
      renderHealth();
    }, 900);
  };

  $('[data-act="run"]').addEventListener("click", runQuery);
  $("#sbl-state").addEventListener("change", runQuery);
  $('[data-act="raw"]').addEventListener("click", () => { rawOpen = !rawOpen; renderHealth(); });
  renderHealth();

  // ── Schemas ───────────────────────────────────────────────────────────────
  const live = SCHEMAS.filter((s) => s.enabled).length;
  slot("audit").textContent = `${live} live, ${SCHEMAS.length - live} planned`;
  slot("schemas").innerHTML = SCHEMAS.map(
    (s) => `
    <tr data-id="${s.id}" data-enabled="${s.enabled}">
      <th scope="row"><code>${breakable(s.title)}</code></th>
      <td data-label="Category">${esc(s.category)}</td>
      <td data-label="Auth mode"><code>auth: '${esc(s.authMode)}'</code></td>
      <td data-label="Status">${statusStamp(s)}</td>
      <td data-label="Migration source"><code>${breakable(s.migrationFile)}</code></td>
      <td><button type="button" class="sbl-inspect" aria-controls="sbl-inspector"><span></span>${icon("arrow")}<span class="sr-only"> ${esc(s.title)}</span></button></td>
    </tr>`,
  ).join("");

  const inspector = slot("inspector");
  const select = (id, byUser) => {
    const s = SCHEMAS.find((x) => x.id === id) ?? SCHEMAS[0];
    slot("schemas").querySelectorAll("tr").forEach((tr) => {
      const on = tr.dataset.id === s.id;
      tr.dataset.on = String(on);
      const b = tr.querySelector("button");
      b.setAttribute("aria-pressed", String(on));
      b.firstElementChild.textContent = on ? "Inspecting" : "Inspect";
    });
    inspector.dataset.enabled = String(s.enabled);
    inspector.innerHTML = `
      <header class="sbl-inspector-head">
        <div>
          <h3 id="sbl-inspector-title" class="t-display-3">${breakable(s.title)}</h3>
          <p class="t-read">${esc(s.description)}</p>
        </div>
        <div class="sbl-inspector-side">
          <span class="stamp" data-s="${s.status.toLowerCase()}">${esc(word(s.statusText))}</span>
          <dl class="tblock"><dt>Auth requirement</dt><dd><code>auth: '${esc(s.authMode)}'</code></dd></dl>
        </div>
      </header>

      <h4 id="sbl-cols" class="sbl-h4">Schema columns &amp; constraints</h4>
      <div class="table-scroll" tabindex="0" role="region" aria-labelledby="sbl-cols">
        <table class="sheet-table sbl-table" aria-labelledby="sbl-cols">
          <thead><tr><th scope="col">Column</th><th scope="col">Data type</th><th scope="col">Constraints</th><th scope="col">Description</th></tr></thead>
          <tbody>${s.columns.map((c) => `<tr><th scope="row"><code>${esc(c.name)}</code></th><td data-label="Data type"><code class="is-type">${esc(c.type)}</code></td><td data-label="Constraints"><code>${esc(c.constraints)}</code></td><td data-label="Description">${esc(c.description)}</td></tr>`).join("")}</tbody>
        </table>
      </div>

      <h4 id="sbl-rls" class="sbl-h4">Row Level Security (RLS) policies</h4>
      <div class="table-scroll" tabindex="0" role="region" aria-labelledby="sbl-rls">
        <table class="sheet-table sbl-table" aria-labelledby="sbl-rls">
          <thead><tr><th scope="col">Policy name</th><th scope="col">Target role</th><th scope="col">Action</th><th scope="col">SQL definition</th></tr></thead>
          <tbody>${s.rlsPolicies.map((p) => `<tr><th scope="row">${breakable(p.name)}</th><td data-label="Target role"><code>${esc(p.role)}</code></td><td data-label="Action"><code class="is-type">${esc(p.action)}</code></td><td data-label="SQL definition"><code>${esc(p.definition)}</code></td></tr>`).join("")}</tbody>
        </table>
      </div>

      <div class="sbl-code">
        <div>
          <h4 id="sbl-sql" class="sbl-h4">Postgres migration DDL</h4>
          <div class="code-block">
            <div class="code-block-head"><code>${breakable(s.migrationFile)}</code>${copyButton(s.sql, `Copy SQL for ${s.title}`, " SQL")}</div>
            <pre tabindex="0" role="region" aria-labelledby="sbl-sql" data-ovf-ok><code>${esc(s.sql)}</code></pre>
          </div>
        </div>
        <div>
          <h4 id="sbl-ts" class="sbl-h4">Server integration code snippet</h4>
          <div class="code-block">
            <div class="code-block-head"><code>@supabase/server</code>${copyButton(s.tsSnippet, `Copy snippet for ${s.title}`, " snippet")}</div>
            <pre tabindex="0" role="region" aria-labelledby="sbl-ts" data-ovf-ok><code>${esc(s.tsSnippet)}</code></pre>
          </div>
        </div>
      </div>
      <a class="go sbl-back" href="#sbl-sampler"><span>All schemas</span></a>`;
    if (!byUser) return;
    slot("announce").textContent = `Inspecting ${s.title}`;
    // On a phone the inspector starts below the whole list, so bring it up.
    if (window.matchMedia("(max-width: 760px)").matches) inspector.scrollIntoView({ block: "start" });
  };
  slot("schemas").addEventListener("click", (e) => {
    const tr = e.target.closest("tr");
    if (tr && !window.getSelection().toString()) select(tr.dataset.id, true);
  });
  select(SCHEMAS[0].id, false);

  // ── Commands: shown and copied as the live console does ───────────────────
  slot("cli").innerHTML = [
    { title: "Push Migrations to Database", show: "npx supabase db push", copy: "npx supabase db push" },
    { title: "Validate Submission Schemas", show: "npx tsx scripts/validate-submissions.ts", copy: "npx tsx scripts/validate-submissions.ts content/templates/gsb-submission.json" },
  ]
    .map((c) => `<div><h3 class="sbl-h4">${c.title}</h3><div class="cmd"><code>${c.show}</code>${copyButton(c.copy, `Copy command: ${c.copy}`)}</div></div>`)
    .join("");

  return () => clearTimeout(timer);
}
