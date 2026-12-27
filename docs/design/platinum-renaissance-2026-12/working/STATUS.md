# Campaign status at the first pause (superseded)

**Kept as a record only.** This was a snapshot from the middle of the campaign, and its "not built" rows and open questions are out of date. For the current state read [`../README.md`](../README.md), [`../COVERAGE.md`](../COVERAGE.md) and [`DECISIONS-LOG.md`](DECISIONS-LOG.md). The founder's open decisions are in section 12 of [`../HANDOFF.md`](../HANDOFF.md).

Snapshot taken 2026-12-26 00:05 Asia/Manila, when the founder paused the campaign until 01:20. This directory holds working papers: the three discovery inventories, the briefs given to subagents, the surface brief, and the capture tools. They will be pruned or folded into the final deliverables before submission.

## Direction (settled)

"The Light Table": the site as the lab's light table. Backlit animation paper, a peg bar whose three pegs are the three names (Skill Tree, Research, Skill Heaven), Milim as a cel, colour from her own colour model with one job per colour, receipts tethered to claims, and a "Show the work" switch for the working layer. See `prototype/README.md`.

Founder steers received during the campaign:
1. Update Impeccable to latest and push (done, commits `ac4f0fd`, `3a8d1ee`).
2. The home "take root" Skill Tree scene must be kept (done: night scene on the home page).
3. Other agents may be used, with stated effort levels.
4. Keep the core of the content, not the wording: copywriting, layout and delivery are redesigned too. `prototype/README.md` "Rules for a view" carries this.
5. The lead stays as design eye and orchestrator; bulk work goes to non-Fable subagents.

## Prototype state

Run: `npm ci` at the repo root, then in `prototype/`: `node tools/build.mjs && node tools/serve.mjs` (http://localhost:4173).

| Surface | State |
|---|---|
| Shell: ecosystem pegs, four-item nav, "Show the work", footer | Built |
| Home (rewritten structure and copy) | Built; needs a final phone and light-off pass |
| About | Built; first capture not yet reviewed |
| Blog archive | Built by a subagent; reviewed at desktop |
| Reading frame for all 25 posts and 11 reports (production pages rendered inside the new frame) | Built; per-page art direction in progress |
| Labs index | Built by a subagent (job 1 of its brief verified by it); not yet reviewed by the lead |
| Context Diet, Supabase Hub | Built; copy and delivery pass was in progress |
| MCP | Redesigned delivery built by a subagent (verified by it); not yet reviewed by the lead |
| Infinite Skill Craft | Built; copy and polish pass was about to start |
| Posts, batch A (13) and batch B (12): figures, charts, components | In progress (`css/views/post.css`, `css/views/post-b.css`, `js/views/hooks/posts-*.js`) |
| Orchestration Guide, Agent Playbook | Just started (`css/views/guide.css`, `css/views/playbook.css`) |
| Plain reports (6) | In progress (`css/views/report.css`) |
| Claim index as a tethered ledger; compaction report web-first | In progress (`css/views/claims.css`, `js/views/hooks/claims.js`, compaction files) |
| Research index (the ledger, guides, Nova pinned) | Not built |
| Nova's Skill Evaluations as Nova's bench log (author masthead, dated entries) | Not built (`js/views/hooks/nova.js`, `css/views/nova.css` are stubs) |
| `system` specimen view (tokens, components, all states) | Not built |
| Not-found and unbuilt-route views | Not built |

## Still to do after the prototype

1. Lead review of every view at 1440 and 390, light on and off, reduced motion.
2. Impeccable: `detect`, `first-viewport`, finish review by a fresh reviewer, then the documenter writes `DESIGN.md` and `.impeccable/design.json`; rewrite `PRODUCT.md` in the v4 schema without changing product facts.
3. Deliverables in this directory: concept and rationale, coverage inventory (from `working/inventory-routes.md`), identity evidence for Milim, Mini Milim and Nova, handoff (decisions, tokens, interaction specs, assets, acceptance criteria, figure migration rules, pending-PR accommodations), desktop and phone evidence.
4. Publish the prototype as a reviewable artifact; update draft PR #384; submit for the Platinum Stamp. No production implementation, merge or deploy.

## Decisions to put to the founder (not decided here)

- Home and About show "HELL · GATED" on the live site, while RATIFICATION N13(5) says nothing on the line refuses. The prototype follows the ratification.
- Primary action on the home page is now "Open the ledger" (was "Read the Blog").
- "MCP" and "Ledger" leave the primary nav; `/mcp` stays reachable from the Skill Heaven section and the footer (see issue #244).
- Skill Heaven's state: About says prototype, `/mcp` says plugin released. The prototype uses the WIP stamp from `statusText`.
- One canonical byline component for Nova on every post (ten live posts have no AI disclosure), and Nova's avatar (ledger status "candidate") on author surfaces.
- A "Who is in the lab" section on About, including one line naming Lucy as Skill Heaven's guide.
- The stale claim-index tally chart is replaced by a tally computed from the tables.
- Asset tasks: the three-names poster has typos baked into the art; the nav logo cutout is not transparent; Milim's hero rig has a dark matte fringe.
- Whether the Impeccable update should stay in the same PR as the campaign.
