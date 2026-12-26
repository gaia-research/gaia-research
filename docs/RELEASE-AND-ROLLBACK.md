# Release and rollback plan

What a merge to `main` publishes in this repo, in what order, and how to go back.
Written from the workflows and `wrangler.jsonc` as of 2026-12-26; if this page and they disagree, they win.

## What publishes, and when

| Surface | Trigger | What users see |
|---|---|---|
| research.gaiaskilltree.com | Any merge to `main` | Cloudflare builds and deploys the `gaia-research` Worker (check: *Workers Builds: gaia-research*). It does not wait for `website-ci`. The build also copies every prerendered page into the static assets, and the Worker answers from those copies. |
| gaia-research.github.io/gaia-research | The same merge | A legacy GitHub Pages build of the repo root is still switched on. |
| Craft skill data | Daily `craft-registry-resync` | Only a PR. It goes live when someone merges it. |

This repo publishes nothing to npm or PyPI.

The craft data comes from `gaia-skill-tree` `main`, so release that repo first, then merge the resync PR here.

## Before merging to `main`

1. `website-ci` is green on the PR. After the merge it is too late: the deploy does not wait for it.
2. If the change touches pages, `open-next.config.ts`, the `build` script or `scripts/cache-pages.mjs`, run the page check on the PR's Cloudflare preview deployment: `node scripts/check-site.mjs <preview address>`. `website-ci` does not cover this: it checks a few pages on a Next.js server, which has no Cloudflare CPU limit.
3. Write down the current `main` commit and the active Worker version in the Cloudflare dashboard.
4. Note whether the change writes to KV (`CRAFT_KV`) or Vectorize (`gaia-craft-skills`). A code rollback does not touch either.

## After merging

1. *Workers Builds: gaia-research* is green on the merge commit.
2. `node scripts/check-site.mjs https://research.gaiaskilltree.com` ends with "All … pages loaded." It requests every page in the sitemap, one at a time and at most five a second, and exits 1 if any fails. If pages fail, go back first and look for the cause after.

## How to go back

| What went wrong | Undo | Fully undone? |
|---|---|---|
| Site is broken now | Cloudflare dashboard, Worker `gaia-research`, Deployments, roll back to the version you wrote down (or `npx wrangler rollback <version id>`) | Yes, for code and pages |
| After that rollback | Revert the merge in a PR to `main`. Without this, the next merge deploys the bad change again. | Yes |
| Bad craft data | Revert the resync PR, and close any new resync PR until `gaia-skill-tree` is fixed | Yes, for the files in `data/craft/` |

### How far back is safe

Do not go back past `6e72eacc` (#390, 2026-12-26). Every version before it has no page cache, so the Worker renders each page again on every visit and pages fail with Cloudflare error 1102. In the test on preview deployments described in #390, 300 of 560 requests failed on #388, 511 of 800 on the site before the redesign, and none of 2,550 on #390. That rules out `9a2a3e4c` and #389, the first revert of the redesign.

To take the redesign back out, revert its pages but keep `open-next.config.ts`, the `build` script in `package.json` and `scripts/cache-pages.mjs`, then run the page check on the preview before merging.

## What cannot be undone

- **KV and Vectorize contents.** A Worker rollback leaves them as they are. Bad entries have to be overwritten or deleted, so take a copy before a change that rewrites them.
- **Reverted merges.** Git treats the reverted commits as already merged. To ship them again, revert the revert first.
