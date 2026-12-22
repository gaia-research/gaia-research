# Release and rollback plan

What a merge to `main` publishes in this repo, in what order, and how to go back.
Written from the workflows and `wrangler.jsonc` as of 2026-12-22; if this page and they disagree, they win.

## What publishes, and when

| Surface | Trigger | What users see |
|---|---|---|
| research.gaiaskilltree.com | Any merge to `main` | Cloudflare builds and deploys the `gaia-research` Worker (check: *Workers Builds: gaia-research*). It does not wait for `website-ci`. |
| gaia-research.github.io/gaia-research | The same merge | A legacy GitHub Pages build of the repo root is still switched on. |
| Craft skill data | Daily `craft-registry-resync` | Only a PR. It goes live when someone merges it. |

This repo publishes nothing to npm or PyPI.

The craft data comes from `gaia-skill-tree` `main`, so release that repo first, then merge the resync PR here.

## Before merging to `main`

1. `website-ci` is green on the PR. After the merge it is too late: the deploy does not wait for it.
2. Write down the current `main` commit and the active Worker version in the Cloudflare dashboard.
3. Note whether the change writes to KV (`CRAFT_KV`) or Vectorize (`gaia-craft-skills`). A code rollback does not touch either.

## After merging

1. *Workers Builds: gaia-research* is green on the merge commit.
2. The landing page and any page you changed load.

## How to go back

| What went wrong | Undo | Fully undone? |
|---|---|---|
| Site is broken now | Cloudflare dashboard, Worker `gaia-research`, Deployments, roll back to the version you wrote down (or `npx wrangler rollback <version id>`) | Yes, for code and pages |
| After that rollback | Revert the merge in a PR to `main`. Without this, the next merge deploys the bad change again. | Yes |
| Bad craft data | Revert the resync PR, and close any new resync PR until `gaia-skill-tree` is fixed | Yes, for the files in `data/craft/` |

## What cannot be undone

- **KV and Vectorize contents.** A Worker rollback leaves them as they are. Bad entries have to be overwritten or deleted, so take a copy before a change that rewrites them.
- **Reverted merges.** Git treats the reverted commits as already merged. To ship them again, revert the revert first.
