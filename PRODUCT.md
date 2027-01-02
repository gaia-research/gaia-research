# Product

<!-- impeccable:product-schema 1 -->

> Decisions live in [`founder/RATIFICATION.md`](founder/RATIFICATION.md) and vocabulary in [`founder/LEXICON.md`](founder/LEXICON.md). Where this file disagrees with either, they win. The visual system is in [`DESIGN.md`](DESIGN.md). Statements marked *(inferred)* were read from the repository and have not been confirmed by the founder.

## Platform

web

## Users

**Primary:** AI agent developers, model builders and open-source contributors looking for verification, safety benchmarks and capability registries. They are builders who trust hard evidence and want to escape boring corporate documentation.

**Secondary:** Researchers and evaluators who audit capability protocols and contribute new benchmark fusions to the ledger.

**Tertiary:** Tech leads and partners who need robust, verified agent integrations.

**How it should feel:** like entering a high-energy research sanctuary where breakthrough science meets joy. Visitors should feel the excitement of pioneering new agent boundaries, in craft that refuses to be boring.

## Product Purpose

Gaia Research is the open research collective behind the Gaia Skill Tree. It defines, verifies and pushes the limits of AI agent capabilities.

The website is the lab's public portal. It has three jobs:

1. **The research ledger:** publications, specs and open-science papers, each with a stated status.
2. **Project gateways:** links to the Skill Tree, the community bot and the evaluation frameworks.
3. **Mascot directives:** updates, safety guidelines and developer invitations hosted by Milim.

Success means the site becomes the highest-energy reference point in the AI agent ecosystem, and shows that rigorous science and delightful design go together.

## Positioning

Gaia is an open capability control system for AI agents, told as three names. Gaia Research measures what capabilities cost and whether they work. The Gaia Skill Tree records which are trusted, on what evidence and by whom. Gaia Skill Heaven decides what enters a session. The roles are separate so that the part making runtime decisions does not grade its own homework (`app/about/page.tsx`).

*(Inferred)* What a neighbouring product could not truthfully copy: the lab publishes its method and receipts with each result, and records what did not work with the same rigour as what did.

## Operating Context

- The site is a Next.js App Router application, deployed to Cloudflare at `https://research.gaiaskilltree.com`.
- Research flows one way: `gaia-research`, then `marketing-tasks`, then `gaia-skill-tree`. Nothing from this repository is committed directly to `gaia-skill-tree`, which owns the canonical registry and its schemas. The benchmark submission schemas are owned by this repository.
- The Skill Heaven product code lives in the separate `gaia-research/gaia-skill-heaven` repository. Research, benchmarks, the capability matrix and this site stay here.
- Visitors arrive to read a study or post, check a claim, try a lab, or copy a skill's install command. *(Inferred from the routes.)*

## Capabilities and Constraints

- **Content:** a research ledger, a blog, field manuals, benchmark reports with claim ledgers, and installable skills. Lists, statuses and links come from `data/*.ts`.
- **Labs:** Context Diet, Infinite Skill Craft and Supabase Hub. Context Diet is Lab 001 and Benchmark 001, the first flagship lab.
- **What labs send:** text pasted into Context Diet is analysed in the browser. Its GitHub scan sends the repository address to the server, and a leaderboard entry sends the submitted result. Infinite Skill Craft sends the pair of skill names being fused.
- **Page companion:** Milim's small companion, with Gaia the dragon, is part of the product and appears on every page (`app/layout.tsx`). It can be dragged, moved by keyboard, resized, tucked away and brought back. On the home page the hero Milim hands over to it.
- **Statuses:** the ledger's status words are defined in `statusText` in `data/research.ts`. No surface invents one.
- **Platform decisions (July 2026):** GitHub OAuth and Supabase. Sign-in is not in the live site yet.
- **Social channels:** Twitter/X, Reddit and GitHub only. Discord is not a production call to action, footer link or icon.
- **Skill Heaven copy:** there is one line of seven rungs, `zero · low · med · high · xhigh · max · ultra`. No rung carries a count, nothing on the line refuses, per-skill Heaven and Hell stamps are not built, and the entropy curve is not shown as a result (RATIFICATION N13).

**Undecided:** the name of the optional Gaia Ecosystem mod (RATIFICATION D14).

## Brand Commitments

- **Names:** Gaia Research, Gaia Skill Tree, Gaia Skill Heaven.
- **Milim** is Gaia Research's lab mascot and Chief Capability Scout, and hosts the site. She is not the Skill Heaven persona (RATIFICATION N7). Her character design is fixed by `MILIM.md` in `marketing-tasks`.
- **Lucy** (first name Lucia) is the Skill Heaven persona. No surname is ratified (N7).
- **Nova** is the lab's AI Head Researcher and an official writer. Nova is always disclosed as an AI research agent and is never presented as a human author. The founder, Marcus Tiongson, is Nova's human editorial reviewer and approves the final version before publication (`docs/authorship/nova-editorial-authority.md`).
- **Claims discipline:** evidence first. No claim ships ahead of its benchmark, a benchmark's baseline is the lab's own no-skill run, and verified negative findings are published as first-class results (RATIFICATION B2, B4).
- **Open method:** every publication and benchmark links to its open-source repository or dataset.
- **Personality:** Joy. Rigor. Spark.
- **Voice:** High-Energy Academic, meaning scientific structure delivered with playful confidence. Milim's own lines are hers and may tease. Labels, data tables and claims stay objective and precise.
- **Originality:** characters and commissioned art are original, never direct copies of existing characters.
- **It must not read as** a boring corporate whitepaper, a generic SaaS dashboard, minimalism too faint to read, or a stuffy academic page.
- **Reference:** Nous Research, as a developer-first gateway that cuts straight to code and papers.

## Evidence on Hand

- The ledger, skills and their statuses: `data/research.ts`. Posts: `data/blog.ts` and `app/blog/`.
- Studies with data and receipts: `content/reports/`, including `hh-benchmark/`, `ci-churn/` and `context-compaction-phase-2/`.
- Measured harness behaviour, version-pinned and dated: `docs/labs/harness-capability-matrix.md`.
- Benchmark code and run ledger: `scripts/hell-heaven-bench/`.
- Author records: `content/authors/`. Approved art and its provenance: `content/assets/asset-ledger.json`.
- **Not on hand, and not to be invented:** a measured entropy curve, because the benchmark behind it is not built (RATIFICATION N13). Customer testimonials, adoption figures and press quotes were not found in the repository either *(inferred from a search)*.

## Product Principles

1. **Evidence before claims.** Say what was measured, how, and what is still unknown.
2. **Absolute transparency.** A reader can always reach the source, the method and the author.
3. **Science is fun.** Data is dense and accurate, and the way it is presented is still enjoyable.
4. **Let people try it.** Labs run in the browser without a sign-up, and interactions feel alive and responsive.
5. **One job per product.** Measuring, recording and deciding stay separate, and each page says which one it belongs to.

## Accessibility & Inclusion

- WCAG AA contrast for all text against its background.
- `prefers-reduced-motion` is respected for layout transitions and status effects.
- Semantic markup, so screen readers can move through research listings and indexes.
