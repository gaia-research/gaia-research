# Handoff: five-rule audit remediation (finding F1, currency parsed as inline math)

Date: 2026-12-06. Audit issue: gaia-research/gaia-research#350. Umbrella: gaia-research/gaia-skill-tree#2668.

## Findings addressed

**F1 (rule 5, local gap, material).** Two research pages rendered report
Markdown with default `remark-math`, so single-dollar currency was parsed as
inline math and KaTeX replaced the dollar signs and prose. The same defect had
already been fixed page by page for the reflex post (#271/#273) and the
orchestration guide (#308).

Reproduced before the fix:
- `curl https://research.gaiaskilltree.com/research/ci-churn` (production, run during this task) shows `<annotation encoding="application/x-tex">3.60–`.
- Parsing the two report files with unified + remark-parse + remark-gfm + remark-math defaults gave 3 `inlineMath` nodes for `content/reports/agent-role-intelligence.md` (`0.75/`, `2.00/`, and the sentence beginning `0.1947 and the honest sentence is: ...`) and 1 for `content/reports/ci-churn/postmortem.md` (`3.60–`). With `singleDollarTextMath: false` both gave 0 and no display math was lost (the reports contain none).

## Implementation

- `app/research/agent-role-intelligence/page.tsx` and `app/research/ci-churn/page.tsx` now pass `remarkPlugins={reflexPostRemarkPlugins}` (imported from `@/lib/blog/reflex-post-remark-plugins`) instead of `[remarkGfm, remarkMath]`. The now-unused `remark-gfm`/`remark-math` imports were removed from both pages.
- `lib/blog/reflex-post-remark-plugins.ts`: only the comment changed, to say the list is shared. The export name was kept so the reflex post import is untouched.
- `lib/blog/reflex-post-remark-plugins.test.ts` (existing file) gained, per page: a source check that the page uses the shared list and does not import `remark-math` directly, and a parse of the page's report with the shared list asserting zero `inlineMath` nodes.
- The orchestration guide was not touched (it keeps its inline `singleDollarTextMath: false`; open PR #329 and #342 areas avoided).

## Validation evidence

- `npx vitest run lib/blog/reflex-post-remark-plugins.test.ts`: exit 0, 5 passed (1 existing + 4 new).
- Negative check: with the two page edits stashed (pages back on default `remarkMath`), the same file reports 2 failed | 3 passed, the two failures being the "uses the shared plugin list" cases. The parse cases pass in that state because they test the plugin list, not the page; the source check is what binds each page to it.
- `npx vitest run`: 32 files, 308 tests passed.
- `npx tsc --noEmit`: exit 0.
- `npx tsx scripts/lexicon/check-lexicon.ts`: "lexicon clean — 84 terms, 58 files scanned, 0 new findings".
- `npm run build:next`: exit 0.

## Real-usage exercise

After the build, `next start -p 3011` and `curl` of the three pages:
- `/research/agent-role-intelligence`: 0 `class="katex"` spans, no `x-tex` annotations; HTML contains the literal `$0.1947 and the honest sentence` and `$0.75/$3.75`.
- `/research/ci-churn`: 0 katex spans, no annotations; HTML contains `~$3.60–$4.00`.
- `/research/orchestration-guide` (control): still 39 katex spans with its real formulas (`C_{\text{verified}}`, `\mathbb{E}[...]`), i.e. display and explicit math unchanged there.
- `scripts/visual-audit.mjs` with `PW_PATH=/opt/node-tools/node_modules/playwright/index.js` and `PAGES=/research/agent-role-intelligence,/research/ci-churn`: 12 checks (6 widths, 320 to 1280 px, per page), 0 issues. Screenshots are in the gitignored `scripts/.visual-audit/after/`; I did not inspect them visually beyond the script's overflow and HTTP checks.

## Findings not addressed

None. The reflex post output was not re-rendered separately; its plugin list is unchanged.

## Limitations

- Production still serves the old output until this is merged and deployed; the deployed result was not verified (no deploy authority).
- No before-fix browser render of the two pages was captured; the "before" evidence is the production HTML annotations and the parse counts above.
- The test cannot detect a future third page using default `remarkMath`; it covers the two named pages only.

## Owner decisions

- Whether to rename `reflexPostRemarkPlugins` to a neutral name now that three consumers share it (kept to avoid touching the reflex post import).
- Whether the orchestration guide should also import the shared list (left alone because of open PR #329).

Independent review: pending (separate reviewer, recorded by campaign lead).
