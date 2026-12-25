// The tables behind the labs, live and planned: columns, row-level security policies,
// the SQL that creates each one and a snippet that uses it.

export interface SchemaSpec {
  id: string;
  title: string;
  status: "ACT" | "VRF" | "PRP" | "REV";
  statusText: string;
  category: "Telemetry" | "Analytics" | "Ledger" | "Auth (Planned)" | "Verification (Planned)" | "Realtime (Planned)";
  authMode: "secret" | "publishable" | "user" | "none";
  migrationFile: string;
  description: string;
  sql: string;
  tsSnippet: string;
  columns: Array<{ name: string; type: string; constraints: string; description: string }>;
  rlsPolicies: Array<{ name: string; role: string; action: string; definition: string }>;
  enabled: boolean;
}

export const SCHEMAS: SchemaSpec[] = [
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
